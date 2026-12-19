// Read-only Node CLI: probe official fixed endpoints, verify/replay bounded metadata, compare a later probe.
const fs=require('node:fs'),etl=require('./etl/wdi');
const {POLICY,need}=require('./monitoring/probe-policy');
const {probeWithDiagnostics}=require('./monitoring/source');
const {verifyDiagnostic,compareRecovery}=require('./monitoring/diagnostic-replay');
const usage='Usage: node scripts/wdi-source-diagnostics.js probe | verify <diagnostic.json> | recover <prior-diagnostic.json>';
function readReport(file){
 const pre=fs.lstatSync(file);
 need(pre.isFile()&&!pre.isSymbolicLink(),'Expected regular non-symlink diagnostic file');
 const fd=fs.openSync(file,fs.constants.O_RDONLY|(fs.constants.O_NOFOLLOW||0)|(fs.constants.O_NONBLOCK||0));
 try{
  const st=fs.fstatSync(fd);need(st.isFile()&&st.dev===pre.dev&&st.ino===pre.ino&&st.size>0&&st.size<=POLICY.maxReportBytes,'Diagnostic file size outside policy');
  const b=Buffer.alloc(st.size);let offset=0;
  while(offset<b.length){const n=fs.readSync(fd,b,offset,b.length-offset,null);need(n>0,'Diagnostic changed during read');offset+=n}
  const after=fs.fstatSync(fd),tail=Buffer.alloc(1);
  need(fs.readSync(fd,tail,0,1,null)===0&&after.size===st.size&&after.mtimeMs===st.mtimeMs&&after.ctimeMs===st.ctimeMs,'Diagnostic changed during read');
  try{return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(b))}catch{throw Error('Invalid diagnostic JSON')}
 }finally{fs.closeSync(fd)}
}
async function main(args){
 const [command,file]=args;
 need(command==='probe'&&args.length===1||['verify','recover'].includes(command)&&args.length===2&&typeof file==='string'&&file.length>0,usage);
 const entries=await etl.catalog(),latest=entries.at(-1);
 if(command==='verify'){
  const v=readReport(file),entry=entries.find(e=>e.id===v?.scope?.batchId);need(entry,'Diagnostic batch is not registered');
  const verified=verifyDiagnostic(etl.getRegistered(entry).manifest,v);
  return {output:{sha256:verified.sha256,scope:verified.scope,summary:verified.summary,evidenceTrust:verified.evidenceTrust},exitCode:0};
 }
 const {manifest}=etl.getRegistered(latest);
 const prior=command==='recover'?verifyDiagnostic(manifest,readReport(file)):null;
 if(prior)need(Date.parse(prior.completedAt)<=Date.now(),'Prior probe is from the future');
 const {diagnostic}=await probeWithDiagnostics(manifest);
 const recovery=prior?compareRecovery(manifest,prior,diagnostic):null;
 return {output:diagnostic,recovery,exitCode:diagnostic.summary.health==='HEALTHY'?0:1};
}
if(require.main===module)main(process.argv.slice(2)).then(r=>{
 console.log(JSON.stringify(r.output));if(r.recovery)console.error(JSON.stringify(r.recovery));process.exitCode=r.exitCode;
}).catch(e=>{console.error('Diagnostic refused: '+(e?.code?'private file operation failed':e?.message||'validation failed'));process.exitCode=1});
module.exports={readReport,main};
