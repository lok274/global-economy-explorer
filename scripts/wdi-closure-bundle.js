// Local-only CLI. Explicit environment, fixed source names, no network or repository writes.
const fs=require('node:fs'),path=require('node:path');
const {MAX_BUNDLE_BYTES,limits,environments,parseJson,createBundle,verifyBundle,summary}=require('./review/closure-bundle');
const repoRoot=fs.realpathSync(path.join(__dirname,'..'));
const fixed=Object.freeze({collection:'collection.json',reconciliation:'reconciliation.json',planManifest:'plan-manifest.json',priorReceipt:'prior-receipt.json',progress:'progress.json'});
const usage='Usage: node scripts/wdi-closure-bundle.js pack --environment preview --input-dir <private-dir> --output <outside-repo.bundle>\n       node scripts/wdi-closure-bundle.js verify --environment preview --bundle <outside-repo.bundle>';
const need=(condition,message)=>{if(!condition)throw Error(message)};
const under=(base,p)=>{const relative=path.relative(base,p);return relative===''||(!relative.startsWith('..'+path.sep)&&relative!=='..'&&!path.isAbsolute(relative))};
function checkedDirectory(dir){
 const real=fs.realpathSync(dir);need(fs.statSync(real).isDirectory()&&!under(repoRoot,real),'Use a private directory outside the public repository');
 for(let p=real;;p=path.dirname(p)){
  need(!fs.existsSync(path.join(p,'.git')),'Use a directory outside Git working trees');
  if(path.dirname(p)===p)break;
 }
 return real;
}
function loadFile(file,max){
 const pre=fs.lstatSync(file);need(pre.isFile()&&!pre.isSymbolicLink(),'Only regular, non-symlink files are accepted');
 const fd=fs.openSync(file,fs.constants.O_RDONLY|(fs.constants.O_NOFOLLOW||0)|(fs.constants.O_NONBLOCK||0));
 try{
  const stat=fs.fstatSync(fd);
  need(stat.isFile()&&stat.dev===pre.dev&&stat.ino===pre.ino&&Number.isSafeInteger(stat.size)&&stat.size>0&&stat.size<=max,'Invalid input file or size');
  const bytes=Buffer.alloc(stat.size);let offset=0;
  while(offset<bytes.length){const n=fs.readSync(fd,bytes,offset,bytes.length-offset,null);need(n>0,'Input file changed during read');offset+=n}
  const tail=Buffer.alloc(1);need(fs.readSync(fd,tail,0,1,null)===0,'Input file changed during read');
  const after=fs.fstatSync(fd);need(after.size===stat.size&&after.mtimeMs===stat.mtimeMs&&after.ctimeMs===stat.ctimeMs,'Input file changed during read');
  return parseJson(bytes,max);
 }finally{fs.closeSync(fd)}
}
function readDirectory(dir){
 dir=checkedDirectory(dir);
 const entries=fs.readdirSync(dir,{withFileTypes:true});
 need(entries.length<=93&&entries.every(x=>x.isFile()&&!x.isSymbolicLink()),'Input directory must contain only the prescribed regular files');
 const names=new Set(entries.map(x=>x.name));
 const evidence={};
 for(const [role,name] of Object.entries(fixed)){
  need(names.delete(name),'Missing required evidence file');evidence[role]=loadFile(path.join(dir,name),limits[role]);
 }
 for(const [role,prefix,min,max] of [['findingsReports','findings-',2,8],['handoffs','handoff-',1,80]]){
  const values=[];
  for(let i=1;i<=max;i++){
   const name=prefix+String(i).padStart(2,'0')+'.json';
   if(!names.delete(name))break;
   values.push(loadFile(path.join(dir,name),limits[role]));
  }
  need(values.length>=min,'Missing ordered evidence inputs');evidence[role]=values;
 }
 need(names.size===0,'Unexpected evidence file or gap in numbered sequence');return evidence;
}
function privateFile(file){
 const p=path.resolve(file);need(path.extname(p)==='.bundle','Use the private .bundle extension (JSON contents)');
 return path.join(checkedDirectory(path.dirname(p)),path.basename(p));
}
function outputBundle(file,bundle){
 const p=privateFile(file),data=JSON.stringify(bundle)+'\n';
 need(Buffer.byteLength(data)<=MAX_BUNDLE_BYTES,'Closure bundle exceeds 24 MiB');
 const fd=fs.openSync(p,'wx',0o600);
 try{fs.writeFileSync(fd,data,{encoding:'utf8'});fs.fsyncSync(fd)}
 finally{fs.closeSync(fd)}
}
function flags(argv){
 const [command,...rest]=argv,allowed=command==='pack'?['--environment','--input-dir','--output']:command==='verify'?['--environment','--bundle']:null;
 need(allowed&&rest.length===allowed.length*2,usage);
 const out={command};
 for(let i=0;i<rest.length;i+=2){const k=rest[i],v=rest[i+1];need(allowed.includes(k)&&!Object.hasOwn(out,k)&&typeof v==='string'&&v.length>0&&!v.startsWith('--'),usage);out[k]=v}
 need(allowed.every(k=>Object.hasOwn(out,k))&&environments.includes(out['--environment']),usage);return out;
}
async function main(argv){
 const f=flags(argv),environment=f['--environment'];
 if(f.command==='pack'){
  // Validate output destination before any costly replay; never overwrite.
  const p=privateFile(f['--output']);need(!fs.existsSync(p),'Output already exists');
  const bundle=await createBundle(environment,readDirectory(f['--input-dir']));
  outputBundle(p,bundle);return summary(bundle);
 }
 const bundle=await verifyBundle(environment,loadFile(privateFile(f['--bundle']),MAX_BUNDLE_BYTES));return summary(bundle);
}
if(require.main===module)main(process.argv.slice(2)).then(result=>console.log(JSON.stringify(result))).catch(error=>{
 // File-system errors may contain local path names. Never print them or source contents.
 console.error('Closure bundle refused: '+(error?.code?'private file operation failed':error?.message||'validation failed'));process.exitCode=1;
});
module.exports={main,flags,checkedDirectory,loadFile,readDirectory,outputBundle};
