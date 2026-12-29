import {execFileSync} from 'node:child_process';
import {createRequire} from 'node:module';
import {pathToFileURL} from 'node:url';
import {cp,copyFile,lstat,mkdir,readFile,readdir,rename,rm,writeFile} from 'node:fs/promises';
import path from 'node:path';
import {validVersion,validateShard} from '../../review/wdi-snapshot.js';
import {rdPath,validateRDSupplement} from '../../review/rd-supplement.js';
import {growth,validateIndex,validateYear,value} from '../../review/benchmark-model.js';
import {verifyCache} from './collect.js';
import {writeLandArea} from './land-area.js';
import {publishResearchDevelopment} from './research-development.js';
import {writeBenchmarks} from './benchmarks.js';

const require=createRequire(import.meta.url);
const {repoFiles,scanPublicTree}=require('../security-framework.js');
const {root}=require('../site-manifest.js');
const git=(...args)=>execFileSync('git',args,{cwd:root,encoding:'utf8',maxBuffer:16*1024*1024}).trim();
const need=(ok,message)=>{if(!ok)throw Error(message)};

// The Pages artifact includes historical runtimes and generated datasets that
// are absent from the smaller CI release packages. Measure the actual tree.
async function pagesInventory(site){
 let pagesFiles=0,pagesBytes=0;
 for(const entry of await readdir(site,{recursive:true,withFileTypes:true})){
  if(entry.isDirectory())continue;
  need(entry.isFile(),'Unexpected non-file in Pages output');
  pagesFiles++;
  pagesBytes+=(await lstat(path.join(entry.parentPath,entry.name))).size;
 }
 need(pagesBytes<1_000_000_000,'Pages output exceeds the hosting envelope');
 return {pagesFiles,pagesBytes};
}

// Exercise emitted paths and browser validation contracts with real data
// before the atomic rename. No network, synthetic API or provider credentials.
async function smokePages(site,pointer,withPopulation){
 const read=async file=>JSON.parse(await readFile(path.join(site,file),'utf8'));
 const mode=await read('wdi-source.json');
 need(mode.mode==='snapshot'&&mode.version===pointer.version,'Pages pointer mismatch');
 const land=await read('wdi-land-area.json');
 need(land.version===pointer.version&&Object.keys(land.years).length,'Pages land layer mismatch');
 if(mode.rdSupplement){
  need(validVersion(mode.rdSupplement.version),'Invalid Pages supplement version');
  await validateRDSupplement(await read(rdPath(mode.rdSupplement.version)),mode.rdSupplement,pointer);
 }
 const ref={version:pointer.version,uis:mode.rdSupplement?.version??'none',last:pointer.last};
 const annual='wdi-benchmarks/'+ref.version+'/'+ref.uis+'/';
 const index=validateIndex(await read(annual+'index.json'),ref);
 const core=validateShard(await read('wdi-snapshots/'+ref.version+'/HKG/0.json'),pointer,'HKG',0);
 const sample=core.series[growth].findLast(([,v,status])=>v!==null&&status!=='F');
 const year=sample?.[0]??pointer.last;
 const data=validateYear(await read(annual+year+'.json'),index,year);
 need(value(data,growth,'HKG')===(sample?.[1]??null),'Pages GDP comparison differs from snapshot');
 if(withPopulation){
  const population=await read('population-source.json');
  need(validVersion(population.version)&&population.economies===pointer.economies,'Pages population pointer mismatch');
  const shard=await read('population-snapshots/'+population.version+'/HKG.json');
  need(shard.economy==='HKG'&&shard.years.length===population.last-population.first+1,'Pages population shard mismatch');
 }
 return {checkedYear:year,populationChecked:withPopulation};
}

async function assemblePages(commit,cache,out,population){
 need(/^[a-f0-9]{40}$/.test(commit)&&git('rev-parse','HEAD')===commit&&!git('status','--porcelain','--untracked-files=all'),'Require exact clean source checkout');
 const delta=require('../runtime-delta.js');
 const archive=delta.catalog(),generated=delta.verifyTree(archive,true);
 const series=require('../series-runtime.js');
 series.generation();
 const pointer=await verifyCache(cache,{forRelease:true});
 const files=repoFiles({base:root}).filter(file=>file==='.nojekyll'||!file.startsWith('scripts/wpp-snapshots/')&&!file.startsWith(delta.DIR)&&
  !file.split('/').some(segment=>segment.startsWith('.')));
 const scan=scanPublicTree({base:root,files});
 need(!scan.findings.length,'Pages source failed the public security scan');
 need(files.includes('wdi-source.json')&&files.includes('.nojekyll'),'Missing Pages source config');
 const work=out+'.partial';
 try{await lstat(out);throw Error('Pages output already exists')}
 catch(error){if(error.code!=='ENOENT')throw error}
 await mkdir(work);
 try{
  const runtimeRecords=[];
  let parent,bytes=0;
  for(const file of files){
   if(path.dirname(file)!==parent){parent=path.dirname(file);await mkdir(path.join(work,parent),{recursive:true})}
   const source=path.join(root,file),size=(await lstat(source)).size;
   bytes+=size;
   await copyFile(source,path.join(work,file));
   if(file.startsWith('series/'))series.decode(file,await readFile(path.join(work,file)));
   if(file.startsWith('runtime/')){
    const b=await readFile(path.join(work,file));
    runtimeRecords.push({path:file,bytes:b.length,sha256:delta.sha(b)});
   }
  }
  // Re-read the final static copies. A missing legacy URL, unexpected path
  // or changed byte must stop the build before the Pages artifact is sealed.
  const runtime=delta.verifyInventory(archive,runtimeRecords,true);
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
  const smoke=await smokePages(work,pointer,Boolean(population));
  const inventory=await pagesInventory(work);
  await rename(work,out);
  return {commit,...inventory,runtime,smoke,snapshot:pointer.version,sourceFiles:files.length,sourceBytes:bytes,populationBytes,benchmarkBytes,rdObservations:rd.observations??0};
 }finally{await rm(work,{recursive:true,force:true})}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href){
 const [commit,cache,out,population]=process.argv.slice(2);
 if(!out)throw Error('Use COMMIT VERIFIED_CACHE NEW_SITE_DIR [VERIFIED_POPULATION_CACHE]');
 assemblePages(commit,cache,out,population).then(report=>console.log(JSON.stringify(report))).catch(error=>{console.error(error.message);process.exitCode=1});
}

export {assemblePages,pagesInventory,smokePages};
