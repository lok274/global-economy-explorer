// Local-only observation status evidence. No GitHub writes or publication.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const s=require('./publication/observation-status'),a=require('./publication/ai-review');
const {readPrivate}=require('./wdi-release-rehearsal'),{checkedDirectory}=require('./wdi-closure-bundle');
const {requireOk:ok}=require('./review/packet');
const usage='Usage: audit | task PRIVATE.bundle | capture OFFICIAL_URL PRIVATE.bundle | sign RESPONSE.bundle SIGNER_ID PRIVATE.pem SIGNED.bundle | verify SIGNED.bundle | handoff SIGNED.bundle OUTPUT.bundle';
function write(file,v){
 const p=path.resolve(file);ok(path.extname(p)==='.bundle','Private .bundle extension required');
 const target=path.join(checkedDirectory(path.dirname(p)),path.basename(p)),bytes=s.encode(v);
 ok(bytes.length<=s.MAX,'Status bundle too large');
 const fd=fs.openSync(target,'wx',0o600);try{fs.writeFileSync(fd,bytes);fs.fsyncSync(fd)}finally{fs.closeSync(fd)}
}
async function main([cmd,...args]){
 const counts={audit:0,task:1,capture:2,sign:4,verify:1,handoff:2};ok(Object.hasOwn(counts,cmd)&&args.length===counts[cmd],usage);
 const now=new Date();
 if(cmd==='audit')return s.audit(await s.buildTask());
 if(cmd==='task'){const task=await s.buildTask();write(args[0],{task,responseTemplate:s.template(task)});return {statusTaskSha256:task.statusTaskSha256,selected:task.rows.length,publicationAllowed:false}}
 if(cmd==='capture'){const doc=await s.capture(args[0]);write(args[1],doc);return {sha256:doc.sha256,bytes:Buffer.byteLength(doc.text),sourceAuthenticityVerified:false,publicationAllowed:false}}
 const bytes=readPrivate(args[0],'.bundle',s.MAX);
 if(cmd==='sign'){
  const valid=await s.verify(bytes,now,{requireSigned:false});ok(!valid.signer,'Status response already signed');
  const key=crypto.createPrivateKey(readPrivate(args[2],'.pem',4096)),signed=s.sign(valid.packet,args[1],key);
  const result=await s.verify(s.encode(signed),now,{registry:a.loadTrust()});write(args[3],signed);return result.report;
 }
 const valid=await s.verify(bytes,now);
 if(cmd==='handoff'){write(args[1],s.suggestedChecks(valid));return {...valid.report,handoffCreated:true}}
 return valid.report;
}
if(require.main===module)Promise.resolve().then(()=>main(process.argv.slice(2))).then(v=>console.log(JSON.stringify(v,null,2))).catch(()=>{console.error('Observation status resolution blocked. Verify private bundle, frozen task, approved URL, evidence anchors, registered key and local configuration; no publication attempted.');process.exitCode=1});
module.exports={main};
