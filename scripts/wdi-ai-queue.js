// External trusted runner, one-shot commands for scheduler or local agent.
// No private key or API credential is passed in a command argument or logged.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const q=require('./publication/ai-queue'),a=require('./publication/ai-review');
const {readPrivate}=require('./wdi-release-rehearsal'),{checkedDirectory}=require('./wdi-closure-bundle');
const {requireOk:ok}=require('./review/packet');
const usage='Usage: enqueue | status | claim PRIVATE.bundle | submit PRIVATE.bundle RESPONSE.json | worker | recover';
function writeTicket(file,v){
 const p=path.resolve(file);ok(path.extname(p)==='.bundle','Ticket suffix must be .bundle');
 const target=path.join(checkedDirectory(path.dirname(p)),path.basename(p));
 const fd=fs.openSync(target,'wx',0o600);try{fs.writeFileSync(fd,q.encode(v));fs.fsyncSync(fd)}finally{fs.closeSync(fd)}
}
function key(){return crypto.createPrivateKey(readPrivate(process.env.AI_QUEUE_KEY_FILE,'.pem',4096))}
function report(s){return {state:s.state,jobId:s.jobId,attempt:s.attempt,expiresAt:s.lease?.expiresAt,counts:s.counts,publicationAllowed:false}}
async function main([cmd,...args]){
 ok(['enqueue','status','claim','submit','worker','recover'].includes(cmd)&&args.length===(cmd==='claim'?1:cmd==='submit'?2:0),usage);
 const io=q.github(process.env.AI_QUEUE_GITHUB_TOKEN),j=await q.context(io,process.env.AI_QUEUE_AGENT_ID);
 const prepare=process.env.AI_QUEUE_PREPARE==='1';
 if(cmd==='enqueue')return q.enqueue(io,j);
 if(cmd==='status')return report(await q.status(io,j));
 if(cmd==='recover')return q.reconcile(io,j,{prepare});
 if(cmd==='claim'){
  // Check private destination before consuming the lease.
  const file=path.resolve(args[0]);ok(path.extname(file)==='.bundle'&&!fs.existsSync(file),'Ticket must be a new .bundle file');
  checkedDirectory(path.dirname(file));const c=await q.claim(io,j,key());
  if(c.state==='claimed')writeTicket(file,c);return report({...c,attempt:c.claim?.attempt,lease:c.claim});
 }
 if(cmd==='submit'){
  const c=q.parse(readPrivate(args[0],'.bundle',a.MAX),a.MAX),packet=q.parse(readPrivate(args[1],'.json',a.MAX),a.MAX);
  ok(c.state==='claimed'&&c.jobId===j.id&&c.claim&&c.task?.taskSha256===j.binding.taskSha256,'Ticket does not match current task');
  const r=await q.finish(io,j,key(),c.claim,packet);
  return r.state==='passed'?q.reconcile(io,j,{prepare}):r;
 }
 // A trusted local adapter must actually call an independent model/workspace.
 // The file is configured by the operator and is never loaded from GitHub data.
 const p=path.resolve(process.env.AI_QUEUE_REVIEWER_MODULE||'');checkedDirectory(path.dirname(p));
 const st=fs.lstatSync(p);ok(st.isFile()&&!st.isSymbolicLink()&&path.extname(p)==='.cjs','Use a private trusted .cjs reviewer adapter');
 const reviewer=require(p);ok(typeof reviewer==='function','Reviewer module must export async function');
 return q.worker(io,j,key(),reviewer,{prepare});
}
if(require.main===module)Promise.resolve().then(()=>main(process.argv.slice(2))).then(v=>console.log(JSON.stringify(v,null,2))).catch(()=>{console.error('AI queue blocked. Check trusted base, credentials, key, lease and reviewer configuration privately. No merge/deploy attempted.');process.exitCode=1});
module.exports={main};
