// Stage 53D: GitHub-native asynchronous review, no inbound service or model SDK.
// Git refs are create-only coordination records. Never modify gh-pages, merge,
// execute untrusted PR code, or interpret agent output as instructions.
const crypto=require('node:crypto'),fs=require('node:fs'),path=require('node:path');
const {execFileSync}=require('node:child_process');
const a=require('./ai-review'),{root,sha256,gitBlobSha,requireOk:ok}=require('../review/packet');
const {assertPublicText}=require('../security/credential-check');
const {makeGitHubReader}=require('../review/github-attestation');
const REPO='lok274/global-economy-explorer',POLICY='gese-ai-queue-1',ATTEMPTS=3,LEASE_MS=60*60*1000,MAX=1024*1024;
const CLAIM_FILE='ai-queue/claim.json',RESULT_FILE='ai-queue/result.json';
const encode=v=>Buffer.from(JSON.stringify(v,null,2)+'\n');
const keys=(v,k)=>v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===k.length&&k.every(x=>Object.hasOwn(v,x));
const sha40=v=>typeof v==='string'&&/^[a-f0-9]{40}$/.test(v);
const hex64=v=>typeof v==='string'&&/^[a-f0-9]{64}$/.test(v);
const idOk=v=>typeof v==='string'&&/^[a-z0-9-]{1,64}$/.test(v);
const utc=v=>typeof v==='string'&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString()===v;
function parse(bytes,max=MAX){
 ok(Buffer.isBuffer(bytes)&&bytes.length>0&&bytes.length<=max,'Queue record exceeds bounds');
 let v;try{v=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes))}catch{throw Error('Malformed queue JSON')}
 ok(encode(v).equals(bytes),'Queue record must be canonical JSON');assertPublicText(bytes.toString());return v;
}
function job({baseSha,task,agentId,registry}){
 ok(sha40(baseSha)&&idOk(agentId)&&hex64(task.taskSha256)&&task.rows.length===13,'Invalid queue job');
 const entry=registry.agents.find(x=>x.id===agentId);ok(entry?.enabled,'Agent is not enabled in trusted registry');
 const binding={policy:POLICY,repository:REPO,baseSha,taskSha256:task.taskSha256,agentId};
 return {binding,id:sha256(encode(binding)),entry,task,registry};
}
function names(j,attempt){
 ok(hex64(j.id),'Invalid queue identity');
 const prefix='ai-queue/';
 return {job:prefix+'job-'+j.id,result:prefix+'result-'+j.id,evidence:'ai-evidence-'+j.id,claim:attempt===undefined?null:prefix+'claim-'+j.id+'-'+attempt,packetPath:'review-submissions/ai-queue-'+j.id+'_ai.json'};
}
function seal(body,key){
 ok(key?.asymmetricKeyType==='ed25519','Registered Ed25519 private key required');
 return {...body,signature:crypto.sign(null,Buffer.from('GESE queue v1\0'+sha256(encode(body))),key).toString('base64')};
}
function keyMatches(j,key){ok(key?.asymmetricKeyType==='ed25519'&&crypto.createPublicKey(key).export({type:'spki',format:'pem'})===crypto.createPublicKey(j.entry.publicKey).export({type:'spki',format:'pem'}),'Private key does not match enrolled agent')}
function checkSeal(v,j){
 const {signature,...body}=v;
 ok(typeof signature==='string'&&/^[A-Za-z0-9+/]{86}==$/.test(signature)&&crypto.verify(null,Buffer.from('GESE queue v1\0'+sha256(encode(body))),crypto.createPublicKey(j.entry.publicKey),Buffer.from(signature,'base64')),'Queue record signature invalid');
 ok(v.policy===POLICY&&v.jobId===j.id&&v.baseSha===j.binding.baseSha&&v.taskSha256===j.binding.taskSha256&&v.agentId===j.binding.agentId,'Queue record binding mismatch');
}
const bound=j=>({policy:POLICY,jobId:j.id,baseSha:j.binding.baseSha,taskSha256:j.binding.taskSha256,agentId:j.binding.agentId});
function makeClaim(j,attempt,key,now){
 keyMatches(j,key);ok(Number.isInteger(attempt)&&attempt>=1&&attempt<=ATTEMPTS&&Number.isFinite(+now),'Invalid claim attempt');
 return seal({kind:'claim',...bound(j),attempt,nonce:crypto.randomBytes(32).toString('hex'),issuedAt:now.toISOString(),expiresAt:new Date(+now+LEASE_MS).toISOString()},key);
}
function validateClaim(v,j,attempt,now){
 ok(keys(v,['kind','policy','jobId','baseSha','taskSha256','agentId','attempt','nonce','issuedAt','expiresAt','signature'])&&v.kind==='claim'&&v.attempt===attempt&&attempt>=1&&attempt<=ATTEMPTS&&hex64(v.nonce)&&utc(v.issuedAt)&&utc(v.expiresAt)&&Date.parse(v.expiresAt)-Date.parse(v.issuedAt)===LEASE_MS&&Date.parse(v.issuedAt)<=+now,'Invalid lease record');checkSeal(v,j);return v;
}
const countsOk=c=>keys(c,['candidate','needsCorrection','rejected'])&&Object.values(c).every(x=>Number.isInteger(x)&&x>=0&&x<=13)&&Object.values(c).reduce((s,x)=>s+x,0)===13;
async function validateResult(v,j,claim,now){
 ok(keys(v,['kind','policy','jobId','baseSha','taskSha256','agentId','attempt','claimSha256','finishedAt','status','counts','packet','signature'])&&v.kind==='result'&&v.attempt===claim.attempt&&v.claimSha256===sha256(encode(claim))&&utc(v.finishedAt)&&Date.parse(v.finishedAt)>=Date.parse(claim.issuedAt)&&Date.parse(v.finishedAt)<Date.parse(claim.expiresAt)&&Date.parse(v.finishedAt)<=+now&&countsOk(v.counts),'Invalid result or expired claim');
 checkSeal(v,j);
 if(v.status==='blocked'){ok(v.counts.candidate<13&&v.packet===null,'Blocked result must contain only aggregate counts');return {result:v,valid:null}}
 ok(v.status==='passed'&&v.counts.candidate===13&&v.packet,'Invalid terminal outcome');
 const valid=await a.validateAiPacket(encode(v.packet),now,{registry:j.registry,requireSigned:true});
 ok(valid.signer.signerId===j.binding.agentId&&valid.task.taskSha256===j.binding.taskSha256&&valid.inspection.candidateIds.length===13&&Date.parse(valid.packet.completedAtUtc)>=Date.parse(claim.issuedAt)&&Date.parse(valid.packet.completedAtUtc)<=Date.parse(v.finishedAt),'Result packet does not match live lease');
 return {result:v,valid};
}
async function status(io,j,now=new Date()){
 const n=names(j);await io.assertBase(j.binding.baseSha);
 const q=await io.ref(n.job);
 if(!q)return {state:'not-queued',jobId:j.id};
 ok(q===j.binding.baseSha,'Queue ref is not pinned to trusted base');
 const claims=[];let gap=false;
 for(let i=1;i<=ATTEMPTS;i++){
  const rec=await io.record(names(j,i).claim,CLAIM_FILE,j.binding.baseSha);
  if(!rec){gap=true;continue}
  ok(!gap,'Out-of-order queue claims');const c=validateClaim(rec,j,i,now);
  if(claims.length)ok(Date.parse(c.issuedAt)>=Date.parse(claims.at(-1).expiresAt),'Overlapping retry leases');
  claims.push(c);
 }
 const result=await io.record(n.result,RESULT_FILE,j.binding.baseSha);
 if(result){
  ok(Number.isInteger(result.attempt)&&claims[result.attempt-1],'Result lacks original claim');
  const terminal=await validateResult(result,j,claims[result.attempt-1],now);
  return {state:terminal.valid?'passed':'blocked',jobId:j.id,attempt:result.attempt,counts:result.counts,...terminal};
 }
 const last=claims.at(-1);
 if(last&&Date.parse(last.expiresAt)>+now)return {state:'leased',jobId:j.id,attempt:last.attempt,lease:last};
 if(claims.length===ATTEMPTS)return {state:'exhausted',jobId:j.id,attempt:ATTEMPTS};
 return {state:last?'retryable':'queued',jobId:j.id,attempt:claims.length+1};
}
async function enqueue(io,j){
 await io.assertBase(j.binding.baseSha);
 const n=names(j);const made=await io.createRef(n.job,j.binding.baseSha);
 ok(made.sha===j.binding.baseSha,'Existing queue ref differs from trusted base');
 return {state:'queued',jobId:j.id,created:made.created,publicationAllowed:false};
}
async function claim(io,j,key,clock=()=>new Date()){
 keyMatches(j,key);const s=await status(io,j,clock());
 if(!['queued','retryable'].includes(s.state))return {state:s.state,jobId:j.id};
 const c=makeClaim(j,s.attempt,key,clock());await io.assertBase(j.binding.baseSha);
 const made=await io.createRecord(names(j,s.attempt).claim,CLAIM_FILE,encode(c),j.binding.baseSha);
 // Only the creator may run the job; another worker cannot reuse an existing lease.
 if(!made.created)return {state:'claim-lost',jobId:j.id};
 const current=await status(io,j,clock());
 if(current.state!=='leased'||current.lease.nonce!==c.nonce)return {state:'claim-lost',jobId:j.id};
 return {state:'claimed',jobId:j.id,claim:c,task:j.task,responseTemplate:a.responseTemplate(j.task)};
}
async function finish(io,j,key,c,packet,clock=()=>new Date()){
 keyMatches(j,key);const before=await status(io,j,clock());
 ok(before.state==='leased'&&sha256(encode(before.lease))===sha256(encode(c)),'Claim not current, already completed or expired');
 const now=clock();ok(+now<Date.parse(c.expiresAt),'Claim expired');
 // Preserve actual worker decisions; only sign an unsigned validated Stage 53B packet.
 const unsigned=await a.validateAiPacket(encode(packet),now,{registry:j.registry});
 ok(!unsigned.signer&&packet.agent.provider===j.entry.provider&&packet.agent.model===j.entry.model&&Date.parse(packet.completedAtUtc)>=Date.parse(c.issuedAt),'Invalid worker identity or stale review response');
 const signed=a.signResponse(packet,j.binding.agentId,key);
 const valid=await a.validateAiPacket(encode(signed),clock(),{registry:j.registry,requireSigned:true});
 const passed=valid.inspection.candidateIds.length===13;
 const done=clock();ok(+done<Date.parse(c.expiresAt),'Claim expired during validation');
 const result=seal({kind:'result',...bound(j),attempt:c.attempt,claimSha256:sha256(encode(c)),finishedAt:done.toISOString(),status:passed?'passed':'blocked',counts:valid.report.counts,packet:passed?signed:null},key);
 await validateResult(result,j,c,done);await io.assertBase(j.binding.baseSha);
 const current=await status(io,j,clock());ok(current.state==='leased'&&current.lease.nonce===c.nonce,'Lease changed before terminal write');
 const made=await io.createRecord(names(j).result,RESULT_FILE,encode(result),j.binding.baseSha);
 // Winner is read from GitHub, never assumed from local decisions.
 const final=await status(io,j,clock());ok(['passed','blocked'].includes(final.state),'Terminal result unavailable');
 return {state:final.state,counts:final.counts,created:made.created,jobId:j.id,publicationAllowed:false};
}
async function reconcile(io,j,{prepare=false,clock=()=>new Date()}={}){
 const s=await status(io,j,clock());if(s.state!=='passed')return {state:s.state,jobId:j.id,counts:s.counts,publicationAllowed:false};
 const n=names(j),bytes=encode(s.result.packet);await io.assertBase(j.binding.baseSha);
 const p=await io.evidence(n.evidence,n.packetPath,bytes,j.binding.baseSha);
 const attest=await a.attestAiReview({reader:io.reader,prNumber:p.number,packetPath:n.packetPath,baseSha:j.binding.baseSha,now:clock(),registry:j.registry});
 ok(attest.valid.inspection.candidateIds.length===13&&attest.valid.signer.signerId===j.binding.agentId&&attest.bytes.equals(bytes),'Remote PR differs from terminal result');
 await io.assertBase(j.binding.baseSha);
 if(prepare&&p.created)await io.dispatch(p.number,n.packetPath);
 return {state:'review-pr',jobId:j.id,pr:p.number,counts:s.counts,signerVerified:true,independenceVerified:false,prepareRequested:prepare&&p.created,publicationAllowed:false};
}
async function worker(io,j,key,reviewer,{clock=()=>new Date(),prepare=false}={}){
 ok(typeof reviewer==='function','Configure a real independent reviewer callback');
 const c=await claim(io,j,key,clock);
 if(c.state==='passed')return reconcile(io,j,{clock,prepare});
 if(c.state!=='claimed')return {state:c.state,jobId:j.id,publicationAllowed:false};
 // Callback receives public pinned evidence plus template, no credentials or private key.
 const ms=Date.parse(c.claim.expiresAt)-+clock();ok(ms>0,'Lease already expired');
 const signal=AbortSignal.timeout(ms);
 const packet=await reviewer({repository:REPO,baseSha:j.binding.baseSha,task:c.task,responseTemplate:c.responseTemplate,signal});
 ok(!signal.aborted,'Worker lease expired');
 const result=await finish(io,j,key,c.claim,packet,clock);
 return result.state==='passed'?reconcile(io,j,{clock,prepare}):result;
}
function checkout(base){
 const run=args=>execFileSync('git',args,{cwd:root,encoding:'utf8',timeout:20000,maxBuffer:4*1024*1024}).trim();
 ok(run(['rev-parse','HEAD'])===base&&!run(['status','--porcelain','--untracked-files=all']),'Run from clean checkout of current trusted gh-pages');
}
async function context(io,agentId){
 const baseSha=await io.base();checkout(baseSha);
 const pipeline=require('./pipeline'),st=await pipeline.replay(JSON.parse(fs.readFileSync(path.join(root,'data/publication-ledger.json'),'utf8')),new Date());
 ok(!st.activeId&&st.ledger.transactions.length===0,'Queue supports first release GENESIS only');
 const {listWdiBatches}=await import('../../data/repositories/staging.js');ok(listWdiBatches().at(-1)?.id===a.BATCH,'Pilot no longer latest');
 const {task}=await a.buildTask();return job({baseSha,task,agentId,registry:a.loadTrust()});
}
// Fixed GitHub origin, bounded REST calls. No generic external destinations.
function github(token,fetcher=fetch){
 ok(typeof token==='string'&&token.length>=16&&token.length<=4096&&!/\s/.test(token),'GitHub credential required');
 const origin='https://api.github.com/repos/'+REPO;
 const headers={Authorization:'Bearer '+token,Accept:'application/vnd.github+json','Content-Type':'application/json','X-GitHub-Api-Version':'2022-11-28'};
 async function api(route,method='GET',body,opts={}){
  let r;try{r=await fetcher(origin+route,{method,headers,body:body===undefined?undefined:JSON.stringify(body),redirect:'error',signal:AbortSignal.timeout(30000)})}catch{throw Error('GitHub transport failed')}
  if(opts.missing&&r.status===404)return null;
  if(!r.ok){const e=Error('GitHub REST rejected: HTTP '+r.status);e.status=r.status;throw e}
  if(opts.empty){ok(r.status===204,'Unexpected workflow dispatch response');return null}
  ok(r.body,'Missing GitHub response');const stream=r.body.getReader(),parts=[];let length=0;
  try{for(;;){const {done,value}=await stream.read();if(done)break;length+=value.length;ok(length<=8*1024*1024,'GitHub response too large');parts.push(Buffer.from(value))}}finally{await stream.cancel().catch(()=>{})}
  return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(Buffer.concat(parts)));
 }
 const reader=makeGitHubReader({repo:REPO,token,fetcher});
 const branchOk=b=>typeof b==='string'&&/^(?:ai-queue\/(?:job|result)-[a-f0-9]{64}|ai-queue\/claim-[a-f0-9]{64}-[1-3]|ai-evidence-[a-f0-9]{64})$/.test(b);
 async function ref(b){
  ok(branchOk(b),'Forbidden queue ref');const r=await api('/git/ref/heads/'+b,'GET',undefined,{missing:true});
  if(!r)return null;ok(r.ref==='refs/heads/'+b&&r.object?.type==='commit'&&sha40(r.object.sha),'Invalid queue ref');return r.object.sha;
 }
 async function base(){const r=await api('/git/ref/heads/gh-pages');ok(r?.object?.type==='commit'&&sha40(r.object.sha),'Invalid trusted base');return r.object.sha}
 async function assertBase(s){ok(await base()===s,'Trusted gh-pages moved; refresh checkout and start new bound job')}
 async function createRef(b,sha){
  ok(branchOk(b)&&sha40(sha),'Invalid create-only queue ref');
  const old=await ref(b);if(old)return {created:false,sha:old};
  try{const r=await api('/git/refs','POST',{ref:'refs/heads/'+b,sha});ok(r?.ref==='refs/heads/'+b&&r?.object?.sha===sha,'Created ref mismatch');return {created:true,sha}}
  catch(e){const found=await ref(b);if(!found)throw e;return {created:found===sha,sha:found}}
 }
 async function artifact(b,p,parent){
  const h=await ref(b);if(!h)return null;
  const commit=await api('/git/commits/'+h);ok(commit.sha===h&&commit.parents?.length===1&&commit.parents[0].sha===parent,'Queue commit parent mismatch');
  const diff=await api('/compare/'+parent+'...'+h);ok(diff.ahead_by===1&&diff.behind_by===0&&diff.files?.length===1&&diff.files[0].filename===p&&diff.files[0].status==='added'&&sha40(diff.files[0].sha),'Queue commit is not exact single-file addition');
  const bytes=await reader.raw('/contents/'+p+'?ref='+h);
  ok(bytes.length<=MAX&&gitBlobSha(bytes)===diff.files[0].sha&&await ref(b)===h,'Queue artifact changed or blob mismatch');return {bytes,head:h};
 }
 async function createRecord(b,p,bytes,parent){
  ok(branchOk(b)&&sha40(parent)&&Buffer.isBuffer(bytes)&&bytes.length<=MAX&&(p===CLAIM_FILE&&b.includes('/claim-')||p===RESULT_FILE&&b.includes('/result-')||b.startsWith('ai-evidence-')&&a.pathOk(p)),'Forbidden queue artifact');
  const content=bytes.toString('utf8');assertPublicText(content);ok(!content.includes(token),'Queue content contains configured credential');
  await assertBase(parent);
  const old=await ref(b);if(old)return {created:false,sha:old};
  const c=await api('/git/commits/'+parent);ok(c.sha===parent&&sha40(c.tree?.sha),'Invalid Git base tree');
  const blob=await api('/git/blobs','POST',{content:bytes.toString('base64'),encoding:'base64'});ok(blob?.sha===gitBlobSha(bytes),'Blob digest mismatch');
  const tree=await api('/git/trees','POST',{base_tree:c.tree.sha,tree:[{path:p,mode:'100644',type:'blob',sha:blob.sha}]});ok(sha40(tree?.sha),'Invalid Git tree');
  const commit=await api('/git/commits','POST',{message:'Create isolated AI queue artifact',tree:tree.sha,parents:[parent]});ok(sha40(commit?.sha),'Invalid Git commit');
  await assertBase(parent);return createRef(b,commit.sha);
 }
 async function evidence(b,p,bytes,parent){
  await assertBase(parent);await createRecord(b,p,bytes,parent);
  const actual=await artifact(b,p,parent);ok(actual?.bytes.equals(bytes),'Evidence branch differs from terminal signed packet');
  const lookup=async()=>{const list=await api('/pulls?state=open&base=gh-pages&head=lok274:'+b+'&per_page=2');ok(Array.isArray(list)&&list.length<=1,'Ambiguous evidence PR');return list[0]||null};
  let pr=await lookup(),created=false;
  if(!pr){await assertBase(parent);try{pr=await api('/pulls','POST',{head:b,base:'gh-pages',title:'Independent AI review evidence — WDI pilot',body:'Signed queue result; evidence only. No official publication or deployment.',draft:false,maintainer_can_modify:false});created=true}catch(e){pr=await lookup();if(!pr)throw e}}
  ok(pr?.state==='open'&&!pr.draft&&pr.base?.ref==='gh-pages'&&pr.base?.sha===parent&&pr.base?.repo?.full_name===REPO&&pr.head?.repo?.full_name===REPO&&pr.head?.sha===actual.head&&pr.head?.ref===b&&Number.isSafeInteger(pr.number),'Evidence PR binding differs');
  return {number:pr.number,created};
 }
 return {reader,base,assertBase,ref,createRef,createRecord,record:async(b,p,parent)=>{const v=await artifact(b,p,parent);return v?parse(v.bytes):null},evidence,dispatch:async(number,p)=>{ok(Number.isSafeInteger(number)&&number>0&&a.pathOk(p),'Invalid preparation inputs');await api('/actions/workflows/wdi-publication.yml/dispatches','POST',{ref:'gh-pages',inputs:{operation:'ai-prepare',pr_number:String(number),packet_path:p,reason:'Signed independent AI queue evidence; candidate only'}},{empty:true})}};
}
module.exports={REPO,POLICY,ATTEMPTS,LEASE_MS,encode,parse,job,names,makeClaim,validateClaim,validateResult,enqueue,status,claim,finish,reconcile,worker,context,github};
