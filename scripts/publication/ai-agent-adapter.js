// Reference server-side adapter. Deploy in the independent agent's environment.
// It never manufactures evidence: the injected reviewer must actually review.
const crypto=require('node:crypto');
const {PROTOCOL,REPO,proof,encode}=require('./ai-automation');
const {signResponse,MAX}=require('./ai-review');
const {requireOk:ok}=require('../review/packet');
function createAgent({id,provider,model,privateKey,reviewer}){
 ok(privateKey?.asymmetricKeyType==='ed25519'&&typeof reviewer==='function','Independent reviewer and Ed25519 key required');
 const entry={id,provider,model,publicKey:crypto.createPublicKey(privateKey).export({type:'spki',format:'pem'}),enabled:true};
 const used=new Set();
 return async req=>{
  ok(req?.protocol===PROTOCOL&&req.repository===REPO&&req.agentId===id&&/^[a-f0-9]{40}$/.test(req.baseSha)&&/^[a-f0-9]{64}$/.test(req.nonce)&&!used.has(req.nonce),'Invalid or repeated agent challenge');
  ok(used.size<10000,'Agent replay cache full; restart under controlled supervision');
  used.add(req.nonce);
  if(req.operation==='enroll')return {entry,proof:proof(req,entry,privateKey)};
  ok(req.operation==='review'&&req.task?.rows?.length===13&&req.responseTemplate?.taskSha256===req.task.taskSha256&&encode(req).length<=MAX,'Invalid bounded review task');
  // Call a real independent reviewer with only public evidence and a pinned trusted ref.
  // The callback must return actual decisions; no fallback or fabricated pass.
  const decisions=await reviewer({repository:req.repository,baseSha:req.baseSha,task:req.task,responseTemplate:req.responseTemplate});
  ok(decisions&&typeof decisions.runId==='string'&&decisions.source&&Array.isArray(decisions.rows),'Independent reviewer returned no decisions');
  const packet=signResponse({...req.responseTemplate,agent:{provider,model,runId:decisions.runId},completedAtUtc:new Date().toISOString(),source:decisions.source,rows:decisions.rows},id,privateKey);
  return {packet,proof:proof(req,packet,privateKey)};
 };
}
function createHandler({agent,token}){
 ok(typeof token==='string'&&token.length>=16&&typeof agent==='function','Set a private agent endpoint token');
 return async(req,res)=>{
  const end=(status,v)=>{res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(encode(v))};
  try{
   const actual=Buffer.from(req.headers.authorization||''),expected=Buffer.from('Bearer '+token);
   if(actual.length!==expected.length||!crypto.timingSafeEqual(actual,expected))return end(401,{error:'unauthorized'});
   if(req.method!=='POST'||req.url!=='/ai-review')return end(404,{error:'not found'});
   let n=0;const chunks=[];for await(const chunk of req){n+=chunk.length;if(n>MAX){req.destroy();return}chunks.push(chunk)}
   const bytes=Buffer.concat(chunks),v=JSON.parse(bytes.toString('utf8'));ok(encode(v).equals(bytes),'Noncanonical request');
   const result=encode(await agent(v));ok(result.length<=1024*1024,'Oversized agent result');
   res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(result);
  }catch{if(!res.headersSent)end(400,{error:'agent request blocked'});else res.destroy()}
 };
}
module.exports={createAgent,createHandler};
