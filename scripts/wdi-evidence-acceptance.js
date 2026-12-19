// Private read-only Stage 52 worksheet. No network, audit/reviewer/authorization writes.
const fs=require('node:fs'),path=require('node:path');
const {checkedDirectory}=require('./wdi-closure-bundle');
const {readPrivate}=require('./wdi-release-rehearsal');
const {packetLimit,requireOk:ok}=require('./review/packet');
const {MAX_REPORT}=require('./publication/rehearsal');
const {MAX_WORKSHEET,prepare,verifyWorksheet,summary,reviewView}=require('./publication/evidence-acceptance');
const usage='Usage: prepare --report PRIVATE.bundle --output PRIVATE.bundle [--packet PRIVATE.json] | verify|view --report PRIVATE.bundle --worksheet PRIVATE.bundle [--packet PRIVATE.json]';
function flags(argv){
 const [command,...rest]=argv,allowed=command==='prepare'?['--report','--output','--packet']:['verify','view'].includes(command)?['--report','--worksheet','--packet']:null;
 ok(allowed&&rest.length%2===0,usage);const f={command};
 for(let i=0;i<rest.length;i+=2){const k=rest[i],v=rest[i+1];ok(allowed.includes(k)&&!Object.hasOwn(f,k)&&typeof v==='string'&&v.length>0&&!v.startsWith('--'),usage);f[k]=v}
 ok(f['--report']&&(command==='prepare'?f['--output']:f['--worksheet']),usage);return f;
}
function jsonInput(file,limit,pretty=false){
 const b=readPrivate(file,'.bundle',limit);let value;
 try{value=JSON.parse(b.toString('utf8'))}catch{throw Error('Invalid private JSON')}
 ok(JSON.stringify(value,null,pretty?2:undefined)+'\n'===b.toString('utf8'),'Noncanonical private report');return value;
}
function outputPath(file){
 const p=path.resolve(file);ok(path.extname(p)==='.bundle','Use a private .bundle extension');
 return path.join(checkedDirectory(path.dirname(p)),path.basename(p));
}
async function main(argv){
 const f=flags(argv),packet=f['--packet']?readPrivate(f['--packet'],'.json',packetLimit):null,report=jsonInput(f['--report'],MAX_REPORT);
 if(f.command!=='prepare'){
  const w=await verifyWorksheet(report,jsonInput(f['--worksheet'],MAX_WORKSHEET,true),packet);
  return f.command==='view'?reviewView(w):summary(w);
 }
 const dest=outputPath(f['--output']);ok(!fs.existsSync(dest),'Output already exists');
 const w=await prepare(report,packet),data=JSON.stringify(w,null,2)+'\n';
 ok(Buffer.byteLength(data)<=MAX_WORKSHEET,'Worksheet exceeds 1 MiB');
 const fd=fs.openSync(dest,'wx',0o600);try{fs.writeFileSync(fd,data,'utf8');fs.fsyncSync(fd)}finally{fs.closeSync(fd)}
 return summary(w);
}
if(require.main===module)main(process.argv.slice(2)).then(r=>console.log(typeof r==='string'?r:JSON.stringify(r,null,2))).catch(e=>{console.error('Evidence acceptance blocked: '+(e?.code?'private file operation failed':e?.message||'validation failed'));process.exitCode=1});
module.exports={main,flags,jsonInput};
