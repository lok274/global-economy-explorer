// No API key, signer private key, task, or model output is printed or stored.
// Run only from trusted clean gh-pages, with explicit base binding.
const crypto=require('node:crypto');
const q=require('./publication/ai-queue'),o=require('./publication/openai-review');
const {requireOk:ok}=require('./review/packet');
function config(env,j){
 ok(env.OPENAI_REVIEW_ENABLED==='true'&&env.OPENAI_REVIEW_BASE_SHA===j.binding.baseSha,'Disabled or stale operator-approved base');
 const apiKey=env.OPENAI_API_KEY,rawKey=env.OPENAI_REVIEW_SIGNING_KEY,model=env.OPENAI_REVIEW_MODEL;
 ok(j.entry.provider===o.PROVIDER&&j.entry.model===model&&/^gpt-[a-z0-9.-]{1,75}$/.test(model),'Separate enrolled OpenAI model required');
 ok(typeof apiKey==='string'&&apiKey.length>=16&&apiKey.length<=4096&&!/\s/.test(apiKey)&&typeof rawKey==='string'&&rawKey.length<=4096,'Missing OpenAI credential or signer');
 const key=crypto.createPrivateKey(rawKey);
 ok(key.asymmetricKeyType==='ed25519'&&crypto.createPublicKey(key).export({type:'spki',format:'pem'})===crypto.createPublicKey(j.entry.publicKey).export({type:'spki',format:'pem'}),'Signing key does not match enrolled OpenAI runner');
 return {apiKey,key,model,secrets:[env.AI_QUEUE_GITHUB_TOKEN,rawKey]};
}
async function run(io,j,env,reviewer=o.review){
 const c=config(env,j); // Check all settings before creating a task or claiming a lease.
 await q.enqueue(io,j);
 const outcome=await q.worker(io,j,c.key,ctx=>reviewer(ctx,c),{prepare:false});
 return {state:outcome.state,jobId:j.id,attempt:outcome.attempt,counts:outcome.counts,pr:outcome.pr,publicationAllowed:false,independenceVerified:false};
}
async function main(args,env=process.env){
 ok(args.length===0&&env.OPENAI_REVIEW_ENABLED==='true','OpenAI review disabled');
 const io=q.github(env.AI_QUEUE_GITHUB_TOKEN),j=await q.context(io,env.OPENAI_REVIEW_AGENT_ID);
 return run(io,j,env);
}
if(require.main===module)main(process.argv.slice(2)).then(x=>console.log(JSON.stringify(x,null,2))).catch(()=>{console.error('OpenAI review stopped. Check trusted base, enrollment, credentials, lease, limits and API access privately. No merge or publication attempted.');process.exitCode=1});
module.exports={config,run,main};
