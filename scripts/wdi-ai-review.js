// Provider-neutral handoff, no model/API calls. All private inputs and keys stay outside repo.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const a=require('./publication/ai-review'),{root,requireOk:ok}=require('./review/packet');
const {checkedDirectory}=require('./wdi-closure-bundle'),{readPrivate}=require('./wdi-release-rehearsal');
const usage='Usage: task PRIVATE.bundle | verify RESPONSE.json | sign RESPONSE.json SIGNER_ID PRIVATE.pem OUTPUT.json | keygen SIGNER_ID PROVIDER MODEL PRIVATE.pem';
function dest(file,ext){
 const p=path.resolve(file);ok(path.extname(p)===ext,'Wrong private file extension');
 return path.join(checkedDirectory(path.dirname(p)),path.basename(p));
}
function write(file,ext,value){
 const p=dest(file,ext);const fd=fs.openSync(p,'wx',0o600);try{fs.writeFileSync(fd,value);fs.fsyncSync(fd)}finally{fs.closeSync(fd)}
}
async function main([cmd,...args]){
 const now=new Date();
 if(cmd==='task'){
  ok(args.length===1,usage);const {task}=await a.buildTask();const body=JSON.stringify({task,responseTemplate:a.responseTemplate(task)},null,2)+'\n';
  ok(Buffer.byteLength(body)<=a.MAX,'Task exceeds bounds');write(args[0],'.bundle',body);return {taskSha256:task.taskSha256,selected:task.rows.length,publicationAllowed:false};
 }
 if(cmd==='keygen'){
  ok(args.length===4&&/^[a-z0-9-]{1,64}$/.test(args[0]),usage);
  const [id,provider,model,file]=args;const {privateKey,publicKey}=crypto.generateKeyPairSync('ed25519');
  write(file,'.pem',privateKey.export({type:'pkcs8',format:'pem'}));return {id,provider,model,publicKey:publicKey.export({type:'spki',format:'pem'}),enabled:true};
 }
 if(cmd==='verify'){
  ok(args.length===1,usage);const v=await a.validateAiPacket(readPrivate(args[0],'.json',a.MAX),now);
  return {...v.report,allPilotChecksPassed:v.inspection.candidateIds.length===13,automaticCandidateEligible:Boolean(v.signer)&&v.inspection.candidateIds.length===13,publicationAllowed:false};
 }
 if(cmd==='sign'){
  ok(args.length===4,usage);const [input,id,keyFile,output]=args;
  const v=await a.validateAiPacket(readPrivate(input,'.json',a.MAX),now);ok(!v.signer,'Already signed');
  const key=crypto.createPrivateKey(readPrivate(keyFile,'.pem',4096));const sealed=a.signResponse(v.packet,id,key);
  write(output,'.json',JSON.stringify(sealed,null,2)+'\n');return {taskSha256:v.task.taskSha256,signerId:id,signed:true,publicationAllowed:false};
 }
 throw Error(usage);
}
if(require.main===module)main(process.argv.slice(2)).then(x=>console.log(JSON.stringify(x,null,2))).catch(e=>{console.error('AI review blocked: '+(e?.code?'private file operation failed':e.message));process.exitCode=1});
module.exports={main};
