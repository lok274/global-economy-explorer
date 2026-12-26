import {execFileSync} from 'node:child_process';
import {createRequire} from 'node:module';
import {pathToFileURL} from 'node:url';
import {cp,copyFile,lstat,mkdir,readFile,rename,rm,writeFile} from 'node:fs/promises';
import path from 'node:path';
import {verifyCache} from './collect.js';
import {writeLandArea} from './land-area.js';
import {publishResearchDevelopment} from './research-development.js';
import {writeBenchmarks} from './benchmarks.js';

const require=createRequire(import.meta.url);
const {repoFiles,scanPublicTree}=require('../security-framework.js');
const {root}=require('../site-manifest.js');
const git=(...args)=>execFileSync('git',args,{cwd:root,encoding:'utf8',maxBuffer:16*1024*1024}).trim();
const need=(ok,message)=>{if(!ok)throw Error(message)};

async function assemblePages(commit,cache,out,population){
 need(/^[a-f0-9]{40}$/.test(commit)&&git('rev-parse','HEAD')===commit&&!git('status','--porcelain','--untracked-files=all'),'Require exact clean source checkout');
 const pointer=await verifyCache(cache);
 const files=repoFiles({base:root}).filter(file=>file==='.nojekyll'||!file.startsWith('scripts/wpp-snapshots/')&&
  !file.split('/').some(segment=>segment.startsWith('.')));
 const scan=scanPublicTree({base:root,files});
 need(!scan.findings.length,'Pages source failed the public security scan');
 need(files.includes('wdi-source.json')&&files.includes('.nojekyll'),'Missing Pages source config');
 const work=out+'.partial';
 try{await lstat(out);throw Error('Pages output already exists')}
 catch(error){if(error.code!=='ENOENT')throw error}
 await mkdir(work);
 try{
  let parent,bytes=0;
  for(const file of files){
   if(path.dirname(file)!==parent){parent=path.dirname(file);await mkdir(path.join(work,parent),{recursive:true})}
   const source=path.join(root,file),size=(await lstat(source)).size;
   bytes+=size;
   await copyFile(source,path.join(work,file));
  }
  await cp(cache,path.join(work,'wdi-snapshots'),{recursive:true,errorOnExist:true,force:false});
  const mapBytes=await writeLandArea(cache,pointer,work);
  const populationBytes=population?JSON.parse(execFileSync('python3',[
   path.join(root,'scripts/wpp-snapshots/collect.py'),'publish',population,work
  ],{encoding:'utf8'})).bytes:0;
  const reviewed=JSON.parse(await readFile(path.join(root,'docs/wdi-rd-review.json'),'utf8'));
  const rd=await publishResearchDevelopment(reviewed,cache,pointer,work);
  const benchmarkBytes=await writeBenchmarks(cache,pointer,work,rd.index);
  const mode=JSON.stringify({mode:'snapshot',...pointer,...(rd.index?{rdSupplement:rd.index}:{})})+'\n';
  await writeFile(path.join(work,'wdi-source.json'),mode);
  // verifyCache bounds the cache independently. Leave room under the provider's 1 GB site limit.
  need(bytes+mapBytes+populationBytes+rd.bytes+benchmarkBytes+256*1024*1024+Buffer.byteLength(mode)<1000*1000*1000,'Pages output exceeds the hosting envelope');
  await rename(work,out);
  return {commit,snapshot:pointer.version,sourceFiles:files.length,sourceBytes:bytes,populationBytes,benchmarkBytes,rdObservations:rd.observations??0};
 }finally{await rm(work,{recursive:true,force:true})}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href){
 const [commit,cache,out,population]=process.argv.slice(2);
 if(!out)throw Error('Use COMMIT VERIFIED_CACHE NEW_SITE_DIR [VERIFIED_POPULATION_CACHE]');
 assemblePages(commit,cache,out,population).then(report=>console.log(JSON.stringify(report))).catch(error=>{console.error(error.message);process.exitCode=1});
}

export {assemblePages};
