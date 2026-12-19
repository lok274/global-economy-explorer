// Stage 53C: HTTPS integration. External agent owns its signing key; GitHub
// credentials are never sent to the agent. No route updates gh-pages or merges PRs.
const crypto=require('node:crypto'),fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {execFileSync}=require('node:child_process');
const a=require('./ai-review'),{root,requireOk:ok,gitBlobSha,sha256}=require('../review/packet');
const {assertPublicText}=require('../security/credential-check');
const {makeGitHubReader}=require('../review/github-attestation');
const REPO='lok274/global-economy-explorer',PROTOCOL='gese-ai-agent-https-1',REG='scripts/publication/ai-review-trust.json',LIMIT=1024*1024;
const keys=(v,k)=>v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===k.length&&k.every(x=>Object.hasOwn(v,x));
const sha40=v=>typeof v==='string'&&/^[a-f0-9]{40}$/.test(v);
const hex64=v=>typeof v==='string'&&/^[a-f0-9]{64}$/.test(v);
const ident=v=>typeof v==='string'&&/^[a-z0-9-]{1,64}$/.test(v);
const label=v=>typeof v==='string'&&/^[A-Za-z0-9][A-Za-z0-9 ._:/+@-]{0,99}$/.test(v);
const encode=v=>Buffer.from(JSON.stringify(v,null,2)+'\n');
function endpoint(value){
 let u;try{u=new URL(value)}catch{throw Error('Configure a valid external HTTPS endpoint')}
 ok(u.protocol==='https:'&&!u.username&&!u.password&&!u.hash&&!u.search&&u.hostname!=='localhost'&&!u.hostname.endsWith('.localhost')&&!/^[\d.]+$/.test(u.hostname)&&!u.hostname.includes(':'),'External HTTPS endpoint must use a named host, no credentials or query');
 return u.href;
}
function tokenOk(s){return typeof s==='string'&&s.length>=16&&s.length<=4096&&!/\s/.test(s)}
function config(env){
 const c={endpoint:endpoint(env.AI_REVIEW_ENDPOINT),agentToken:env.AI_REVIEW_ENDPOINT_TOKEN,githubToken:env.AI_REVIEW_GITHUB_TOKEN,agentId:env.AI_REVIEW_AGENT_ID,provider:env.AI_REVIEW_PROVIDER,model:env.AI_REVIEW_MODEL,pin:env.AI_REVIEW_KEY_SHA256||null,prepare:env.AI_REVIEW_PREPARE==='1'};
 ok(tokenOk(c.agentToken)&&tokenOk(c.githubToken)&&c.agentToken!==c.githubToken,'Use separate agent and GitHub credentials in environment');
 ok(ident(c.agentId)&&label(c.provider)&&label(c.model)&&(!c.pin||hex64(c.pin)),'Configure exact agent ID/provider/model and optional public-key fingerprint');
 return c;
}
async function request(url,{method='GET',headers={},body,max=LIMIT,timeout=30000,fetcher=fetch,allow404=false,empty=false}={}){
 let r;try{r=await fetcher(url,{method,headers,body,redirect:'error',signal:AbortSignal.timeout(timeout)})}catch{throw Error('HTTPS request failed or timed out')}
 if(allow404&&r.status===404)return null;
 ok(r.ok,'HTTPS request rejected: HTTP '+r.status);
 if(empty){ok(r.status===204,'Unexpected dispatch response');return null}
 ok(r.body,'Empty HTTPS response');const reader=r.body.getReader(),chunks=[];let n=0;
 try{for(;;){const {done,value}=await reader.read();if(done)break;n+=value.length;ok(n<=max,'HTTPS response exceeds bound');chunks.push(Buffer.from(value))}}finally{await reader.cancel().catch(()=>{})}
 const bytes=Buffer.concat(chunks);let v;try{v=JSON.parse(new TextDecoder('utf8',{fatal:true}).decode(bytes))}catch{throw Error('Invalid HTTPS JSON')}
 // Requests from external agent must be canonical to detect duplicate JSON keys.
 return {v,bytes};
}
function challenge(operation,baseSha,agentId,extra={}){
 ok(['enroll','review'].includes(operation)&&sha40(baseSha)&&ident(agentId),'Invalid challenge');
 return {protocol:PROTOCOL,operation,repository:REPO,baseSha,agentId,nonce:crypto.randomBytes(32).toString('hex'),...extra};
}
function proofBytes(req,payload){return Buffer.from('GESE HTTPS agent v1\0'+sha256(encode({request:req,payload})))}
function proof(req,payload,key){
 ok(key.asymmetricKeyType==='ed25519','Agent signing key must be Ed25519');
 return crypto.sign(null,proofBytes(req,payload),key).toString('base64');
}
function verifyProof(req,payload,sig,key){
 ok(typeof sig==='string'&&/^[A-Za-z0-9+/]{86}==$/.test(sig)&&crypto.verify(null,proofBytes(req,payload),key,Buffer.from(sig,'base64')),'Invalid or replayed agent challenge proof');
}
function verifyEnrollment(req,response,c){
 ok(keys(response,['entry','proof']),'Invalid enrollment envelope');
 const e=response.entry;
 ok(keys(e,['id','provider','model','publicKey','enabled'])&&e.id===c.agentId&&e.provider===c.provider&&e.model===c.model&&e.enabled===true&&typeof e.publicKey==='string'&&e.publicKey.length<=256,'Unexpected agent identity or enrollment fields');
 const key=crypto.createPublicKey(e.publicKey);ok(key.asymmetricKeyType==='ed25519'&&key.export({type:'spki',format:'pem'})===e.publicKey,'Invalid canonical Ed25519 public key');
 const fingerprint=sha256(key.export({type:'spki',format:'der'}));ok(!c.pin||c.pin===fingerprint,'Agent public key pin mismatch');
 verifyProof(req,e,response.proof,key);return {entry:e,fingerprint};
}
function checkRegistry(registry,entry){
 const old=registry.agents.find(x=>x.id===entry.id);
 if(old){ok(old.enabled&&['id','provider','model','publicKey','enabled'].every(k=>old[k]===entry[k]),'Agent disabled or registered identity/key differs; never auto-rotate');return true}
 ok(registry.agents.length<20&&!registry.agents.some(x=>x.publicKey===entry.publicKey),'Registry full or key already belongs to another agent');return false;
}
async function send(req,c,fetcher){
 const body=encode(req);ok(body.length<=a.MAX,'Outbound task exceeds bound');assertPublicText(body.toString());
 const {v,bytes}=await request(c.endpoint,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json',Authorization:'Bearer '+c.agentToken},body,fetcher,timeout:300000,max:LIMIT});
 ok(encode(v).equals(bytes),'Agent response must be canonical JSON without duplicate keys');
 ok(!bytes.toString('utf8').includes(c.agentToken)&&!bytes.toString('utf8').includes(c.githubToken),'Agent response contains a configured credential');return v;
}
async function review(req,response,registry,start,now=new Date()){
 ok(keys(response,['packet','proof']),'Invalid review envelope');
 const entry=registry.agents.find(x=>x.id===req.agentId);ok(entry?.enabled,'Agent is not registered/enabled');
 verifyProof(req,response.packet,response.proof,crypto.createPublicKey(entry.publicKey));
 const bytes=encode(response.packet);const valid=await a.validateAiPacket(bytes,now,{registry,requireSigned:true});
 ok(valid.signer.signerId===req.agentId&&valid.task.taskSha256===req.task.taskSha256,'Signed result does not match requested agent/task');
 ok(Date.parse(valid.packet.completedAtUtc)>=+start-120000,'Agent review predates this request');
 return {bytes,valid,allPassed:valid.inspection.candidateIds.length===13};
}
function github(token,fetcher=fetch){
 const origin='https://api.github.com/repos/'+REPO;
 const headers={Accept:'application/vnd.github+json',Authorization:'Bearer '+token,'X-GitHub-Api-Version':'2022-11-28','Content-Type':'application/json'};
 async function api(route,method='GET',payload,options={}){
  ok(typeof route==='string'&&route.startsWith('/')&&!/[\r\n]/.test(route),'Invalid GitHub API route');
  const r=await request(origin+route,{method,headers,body:payload===undefined?undefined:JSON.stringify(payload),fetcher,max:16*1024*1024,...options});return r?.v??null;
 }
 return {api,reader:makeGitHubReader({repo:REPO,token,fetcher}),base:async()=>{const x=await api('/git/ref/heads/gh-pages');ok(sha40(x?.object?.sha),'Invalid trusted base');return x.object.sha}};
}
function git(dir,args){return execFileSync('git',['-c','core.hooksPath=/dev/null',...args],{cwd:dir,encoding:'utf8',maxBuffer:16*1024*1024,timeout:120000}).trim()}
function trustedCheckout(base,dir=root){
 ok(sha40(base)&&git(dir,['rev-parse','HEAD'])===base&&!git(dir,['status','--porcelain','--untracked-files=all']),'Run from a clean checkout of exact current gh-pages');
}
function registrationChanges(base,entry,dir=root){
 trustedCheckout(base,dir);
 const d=fs.mkdtempSync(path.join(os.tmpdir(),'gese-enrollment-')),work=path.join(d,'checkout');let added=false;
 try{
  git(dir,['worktree','add','--detach',work,base]);added=true;
  const file=path.join(work,REG),current=JSON.parse(fs.readFileSync(file,'utf8'));
  ok(!checkRegistry(current,entry),'Agent already registered');current.agents.push(entry);
  fs.writeFileSync(file,JSON.stringify(current,null,2)+'\n');
  // Child processes receive NONE of the external/GitHub credentials.
  const env=Object.fromEntries(Object.entries(process.env).filter(([k])=>['PATH','HOME','USERPROFILE','SYSTEMROOT','TEMP','TMP','LANG','LC_ALL'].includes(k)));
  for(const args of [['scripts/acceptance-release.js','--write'],['scripts/runtime-release.js','--write'],['scripts/run-tests.js']]){
   try{execFileSync(process.execPath,args,{cwd:work,env,stdio:'pipe',timeout:240000,maxBuffer:16*1024*1024})}catch{throw Error('Registration regeneration or full validation failed')}
  }
  const modified=git(work,['diff','--name-only','--diff-filter=ACMRTUXB','-z']).split('\0').filter(Boolean);
  ok(!git(work,['diff','--name-only','--diff-filter=D']),'Registration cannot delete files');
  const untracked=git(work,['ls-files','--others','--exclude-standard','-z']).split('\0').filter(Boolean);
  const changes=[];
  for(const p of modified){
   if(p!==REG&&p!=='data/acceptance-release.js'){
    ok(/^[a-z-]+\.html$/.test(p),'Unexpected registration modification');
    const old=git(work,['show',base+':'+p]),fresh=fs.readFileSync(path.join(work,p),'utf8').trimEnd(),pattern=/\.\/runtime\/[a-z]+-[a-f0-9]{24}\//g;
    ok(old.replace(pattern,'./runtime/VERSION/')===fresh.replace(pattern,'./runtime/VERSION/')&&old.split('\n').filter((x,i)=>x!==fresh.split('\n')[i]).length===1,'Registration may change only a runtime URL');
   }
   changes.push({path:p,bytes:fs.readFileSync(path.join(work,p))});
  }
  for(const p of untracked){ok(/^runtime\/[a-z]+-[a-f0-9]{24}\/[A-Za-z0-9_./-]+\.js$/.test(p)&&!p.includes('..'),'Unexpected new enrollment file');changes.push({path:p,bytes:fs.readFileSync(path.join(work,p))})}
  ok(changes.some(x=>x.path===REG)&&changes.length<=1200,'Invalid registration change set');return changes;
 }finally{if(added)git(dir,['worktree','remove','--force',work]);fs.rmSync(d,{recursive:true,force:true})}
}
function branchName(kind,base,id,digest){return 'ai-auto-'+kind+'-'+sha256(Buffer.from(base+'\0'+id+'\0'+digest)).slice(0,32)}
async function findPR(gh,branch,base,draft){
 const found=await gh.api('/pulls?state=open&base=gh-pages&head=lok274:'+branch+'&per_page=2');
 ok(Array.isArray(found)&&found.length<=1,'Ambiguous existing automation PR');
 if(!found.length)return null;
 const p=found[0];ok(p.base?.sha===base&&p.base?.ref==='gh-pages'&&p.head?.ref===branch&&p.head?.repo?.full_name===REPO&&p.base?.repo?.full_name===REPO&&p.draft===draft&&Number.isSafeInteger(p.number),'Existing automation PR differs from expected binding');return p;
}
async function publish(gh,{base,branch,changes,draft,title,body}){
 ok(/^ai-auto-(enroll|review)-[a-f0-9]{32}$/.test(branch)&&sha40(base)&&changes.length>0&&changes.length<=1200,'Invalid isolated branch');
 ok(await gh.base()===base,'Trusted base moved; rerun with fresh checkout');
 const old=await findPR(gh,branch,base,draft);if(old)return {pr:old,reused:true};
 const parent=await gh.api('/git/commits/'+base);ok(sha40(parent?.tree?.sha),'Missing base tree');
 const known=await gh.api('/git/trees/'+parent.tree.sha+'?recursive=1');
 ok(known?.truncated===false&&Array.isArray(known.tree)&&known.tree.length<=50000,'Base tree unavailable or truncated');
 const blobs=new Set(known.tree.filter(x=>x.type==='blob').map(x=>x.sha)),existing=new Map(known.tree.map(x=>[x.path,x]));
 const tree=[];
 for(const c of changes){
  ok(typeof c.path==='string'&&/^[A-Za-z0-9_./-]+$/.test(c.path)&&!c.path.includes('..')&&Buffer.isBuffer(c.bytes)&&c.bytes.length<=2*1024*1024,'Invalid candidate change');
  ok(!tree.some(x=>x.path===c.path),'Duplicate candidate path');
  if(!draft)ok(changes.length===1&&a.pathOk(c.path)&&!existing.has(c.path),'Evidence PR must add exactly one packet');
  else ok(c.path===REG||c.path==='data/acceptance-release.js'||/^[a-z-]+\.html$/.test(c.path)||(/^runtime\//.test(c.path)&&!existing.has(c.path)),'Forbidden enrollment path');
  assertPublicText(c.bytes.toString('utf8'));const sha=gitBlobSha(c.bytes);
  if(!blobs.has(sha)){const b=await gh.api('/git/blobs','POST',{content:c.bytes.toString('base64'),encoding:'base64'});ok(b?.sha===sha,'GitHub blob digest mismatch');blobs.add(sha)}
  tree.push({path:c.path,mode:'100644',type:'blob',sha});
 }
 const t=await gh.api('/git/trees','POST',{base_tree:parent.tree.sha,tree});ok(sha40(t?.sha),'Invalid GitHub candidate tree');
 // Recover an orphaned branch only when its exact parent and tree match.
 let ref=await gh.api('/git/ref/heads/'+branch,'GET',undefined,{allow404:true}),head;
 if(ref){head=ref.object?.sha;ok(sha40(head),'Invalid existing branch');const commit=await gh.api('/git/commits/'+head);ok(commit.tree?.sha===t.sha&&commit.parents?.length===1&&commit.parents[0].sha===base,'Existing branch differs; never overwrite')}
 else{const commit=await gh.api('/git/commits','POST',{message:title,tree:t.sha,parents:[base]});head=commit?.sha;ok(sha40(head),'Invalid candidate commit');ok(await gh.base()===base,'Trusted base moved before branch creation');const created=await gh.api('/git/refs','POST',{ref:'refs/heads/'+branch,sha:head});ok(created?.object?.sha===head,'Candidate branch mismatch')}
 ok(await gh.base()===base,'Trusted base moved before PR creation');
 const pr=await gh.api('/pulls','POST',{title,body,head:branch,base:'gh-pages',draft,maintainer_can_modify:false});
 ok(pr?.head?.sha===head&&pr?.base?.sha===base&&pr.draft===draft&&Number.isSafeInteger(pr.number),'Created PR binding mismatch');
 return {pr,reused:false};
}
async function run(c,{fetcher=fetch,gh=github(c.githubToken,fetcher),checkout=trustedCheckout,buildRegistration=registrationChanges}={}){
 const base=await gh.base();checkout(base);
 const req=challenge('enroll',base,c.agentId),{entry,fingerprint}=verifyEnrollment(req,await send(req,c,fetcher),c);
 const registry=a.loadTrust();
 if(!checkRegistry(registry,entry)){
  const branch=branchName('enroll',base,entry.id,fingerprint),prior=await findPR(gh,branch,base,true);
  const result=prior?{pr:prior,reused:true}:await publish(gh,{base,branch,changes:buildRegistration(base,entry),draft:true,title:'Register independent AI review key',body:'HTTPS challenge signature verified. Registration candidate only; trust changes require protected branch integration. No research data changes.'});
  return {status:'registration-draft',pr:result.pr.number,signerId:entry.id,publicKeySha256:fingerprint,registered:false,publicationAllowed:false};
 }
 const pipeline=require('./pipeline'),state=await pipeline.replay(JSON.parse(fs.readFileSync(path.join(root,'data/publication-ledger.json'),'utf8')),new Date());
 if(state.activeId||state.ledger?.transactions?.length)return {status:'blocked-not-genesis',publicationAllowed:false};
 const {task}=await a.buildTask(),branch=branchName('review',base,entry.id,task.taskSha256),packetPath='review-submissions/'+branch+'_ai.json';
 const reader=gh.reader;
 const prior=await findPR(gh,branch,base,false);
 if(prior){const attest=await a.attestAiReview({reader,prNumber:prior.number,packetPath,baseSha:base});ok(attest.valid.inspection.candidateIds.length===13,'Existing evidence is incomplete');return {status:'review-pr-exists',pr:prior.number,signerVerified:true,counts:attest.valid.report.counts,publicationAllowed:false}}
 const start=new Date(),r=challenge('review',base,entry.id,{task,responseTemplate:a.responseTemplate(task)});
 const result=await review(r,await send(r,c,fetcher),registry,start);
 if(!result.allPassed)return {status:'review-blocked',...result.valid.report,publicationAllowed:false};
 const p=await publish(gh,{base,branch,changes:[{path:packetPath,bytes:result.bytes}],draft:false,title:'Independent signed AI evidence for WDI pilot',body:'All 13 pilot observations passed packet validation. Agent identity and substantive independence remain self-reported. Evidence only; no formal publication.'});
 const verified=await a.attestAiReview({reader,prNumber:p.pr.number,packetPath,baseSha:base});ok(verified.valid.inspection.candidateIds.length===13,'Remote evidence incomplete');
 if(c.prepare&&!p.reused){ok(await gh.base()===base,'Trusted base moved before preparation');await gh.api('/actions/workflows/wdi-publication.yml/dispatches','POST',{ref:'gh-pages',inputs:{operation:'ai-prepare',pr_number:String(p.pr.number),packet_path:packetPath,reason:'Independent AI signed pilot evidence; candidate preparation only'}},{empty:true})}
 return {status:'review-pr-created',pr:p.pr.number,prepareRequested:c.prepare&&!p.reused,...verified.valid.report,publicationAllowed:false};
}
module.exports={PROTOCOL,REPO,config,endpoint,challenge,proof,verifyProof,verifyEnrollment,checkRegistry,send,review,github,registrationChanges,branchName,publish,run,encode};
