// Stage 53B: bounded, provider-neutral AI review evidence. No credentials, model calls,
// identity claims, network fetches or publication side effects. The task is replayable.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {readModel,requireOk:ok,sha256,gitBlobSha}=require('../review/packet');
const {assertPublicText}=require('../security/credential-check');
const {hash,empty}=require('./pipeline');
const POLICY='wdi-ai-review-1',KIND='gese-ai-review-response',REVIEW_KIND='github-ai-evidence-pr',BATCH='WDI-CORE-921E25BD81C51A40EC453299';
const ECONOMIES=Object.freeze(['BRA','CHN','DEU','EUU','HKG','IDN','IND','JPN','MEX','SAU','SGP','USA','ZAF']);
const TRUST_PATH=path.join(__dirname,'ai-review-trust.json');
const MAX=512*1024,REPO='lok274/global-economy-explorer';
const object=(x,keys)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).length===keys.length&&keys.every(k=>Object.hasOwn(x,k));
const text=(s,min,max)=>typeof s==='string'&&s.trim()===s&&s.length>=min&&s.length<=max&&!/[\u0000-\u001f\u007f]/.test(s);
const sha=s=>typeof s==='string'&&/^[a-f0-9]{64}$/.test(s);
const gitSha=s=>typeof s==='string'&&/^[a-f0-9]{40}$/.test(s);
const user=u=>['User','Bot'].includes(u?.type)&&Number.isSafeInteger(u.id)&&u.id>0&&typeof u.login==='string';
const pathOk=s=>typeof s==='string'&&/^review-submissions\/[A-Za-z0-9][A-Za-z0-9._-]{0,159}_ai\.json$/.test(s);
const utc=s=>typeof s==='string'&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString()===s;
function refOk(s){
 if(!text(s,12,500))return false;
 try{const u=new URL(s);return u.protocol==='https:'&&!u.username&&!u.password&&!u.port&&
 (u.hostname==='worldbank.org'||u.hostname.endsWith('.worldbank.org')||u.hostname==='github.com'&&u.pathname.startsWith('/'+REPO+'/blob/'));}catch{return false}
}
function label(agent){return 'AI (provider/model self-reported): '+agent.provider+' / '+agent.model}
async function buildTask(){
 const model=await readModel(BATCH);
 const ids=model.rows.filter(o=>o.indicatorId==='gdp_nominal'&&o.year===2024&&o.status==='reported'&&ECONOMIES.includes(o.economyId)).map(o=>o.id).sort();
 ok(ids.length===13,'Exact 13-record pilot is unavailable');
 const rehearsal=await require('./rehearsal').buildRehearsal({batchId:BATCH,selection:{ids},state:{activeId:null,ledger:{transactions:[]},bundle:empty()}});
 const w=await require('./evidence-acceptance').buildWorksheet(rehearsal);
 // Omit mutable acceptance build scope/local review status so historic packets remain replayable.
 const task={kind:'gese-ai-review-task',policy:POLICY,batchId:BATCH,manifestSha256:model.key.manifestSha256,sourceVersion:model.key.sourceVersion,retrievedAtUtc:model.retrievedAtUtc,
  source:w.source,checks:{source:w.checklist.source.map(c=>({id:c.id,label:c.label})),row:w.checklist.row.map(c=>({id:c.id,label:c.label}))},
  rows:w.rows.map(({localDecision,independentEvidenceStatus,...r})=>r),
  requirements:['Use a separate agent/session not involved in preparing data. Do not assume preparer judgments are correct.','Read pinned source files from the registered repository and actual official references; compare raw and normalized values independently. A live revision is not the frozen snapshot.','Check every item. Mark uncertain or fail whenever actual evidence is insufficient; never invent an official reference or approve for completion.','Blank obs_status does not establish reported status. Check fiscal period for IND and historical membership/overlap for EUU.','Each check needs an actual public HTTPS World Bank or exact repository blob reference and a specific reason. No secrets or private notes.','Return only the response JSON; no GitHub identity claims, credentials, approval or deployment. Identity and independent execution are not machine-attested.']};
 return {task:{...task,taskSha256:hash(task)},model};
}
function responseTemplate(task){
 const checks=arr=>Object.fromEntries(arr.map(c=>[c.id,{outcome:'uncertain',reference:'',note:''}]));
 return {kind:KIND,policy:POLICY,taskSha256:task.taskSha256,agent:{provider:'',model:'',runId:''},completedAtUtc:'',source:checks(task.checks.source),rows:task.rows.map(r=>({observationId:r.observationId,observationSha256:r.observationSha256,rawValue:r.primary.value,normalizedValue:r.normalized.value,checks:checks(task.checks.row)}))};
}
function validateChecks(actual,expected){
 ok(object(actual,expected.map(x=>x.id)),'Missing, duplicate or unexpected check keys');
 for(const c of Object.values(actual)){
  ok(object(c,['outcome','reference','note'])&&['pass','uncertain','fail'].includes(c.outcome)&&text(c.note,20,600),'Invalid evidence check; each requires specific reasoning');
  ok(c.outcome==='pass'?refOk(c.reference):c.reference===''||refOk(c.reference),'Evidence must use an approved public HTTPS reference');
  assertPublicText(c.note);assertPublicText(c.reference);
 }
 return Object.values(actual).every(c=>c.outcome==='pass');
}
function note(checks){return Object.entries(checks).map(([k,c])=>k+': '+c.note+(c.reference?' ['+c.reference+']':'')).join('；')}
function loadTrust(){
 const r=JSON.parse(fs.readFileSync(TRUST_PATH,'utf8'));
 ok(object(r,['policy','agents'])&&r.policy===POLICY&&Array.isArray(r.agents)&&r.agents.length<=20,'Invalid AI agent trust registry');
 const seen=new Set();
 for(const a of r.agents){
  ok(object(a,['id','provider','model','publicKey','enabled'])&&text(a.id,1,64)&&/^[a-z0-9-]+$/.test(a.id)&&!seen.has(a.id)&&typeof a.enabled==='boolean'&&text(a.provider,1,100)&&text(a.model,1,100)&&typeof a.publicKey==='string'&&a.publicKey.length<=256,'Invalid AI trust entry');
  seen.add(a.id);const key=crypto.createPublicKey(a.publicKey);ok(key.asymmetricKeyType==='ed25519','AI signer key must be Ed25519');
 }
 return r;
}
function signBytes(v){return Buffer.from('GESE signed AI review v1\0'+hash(v),'utf8')}
function verifySignature(v,registry=loadTrust(),live=true){
 const {signature,...body}=v;
 ok(object(signature,['signerId','value'])&&typeof signature.value==='string'&&/^[A-Za-z0-9+/]{86}==$/.test(signature.value),'Missing or malformed signed AI response');
 const a=registry.agents.find(x=>x.id===signature.signerId);
 ok(a&&(!live||a.enabled)&&a.provider===v.agent.provider&&a.model===v.agent.model,'AI signer is not registered/enabled for this model');
 ok(crypto.verify(null,signBytes(body),crypto.createPublicKey(a.publicKey),Buffer.from(signature.value,'base64')),'Invalid AI response signature');
 return {signerId:a.id,publicKeySha256:sha256(crypto.createPublicKey(a.publicKey).export({type:'spki',format:'der'}))};
}
function signResponse(v,signerId,key){
 ok(!Object.hasOwn(v,'signature')&&key.asymmetricKeyType==='ed25519'&&text(signerId,1,64),'Invalid unsigned response or signing key');
 return {...v,signature:{signerId,value:crypto.sign(null,signBytes(v),key).toString('base64')}};
}
async function validateAiPacket(bytes,now=new Date(),{registry,requireSigned=false,live=true}={}){
 ok(Buffer.isBuffer(bytes)&&bytes.length>0&&bytes.length<=MAX&&Number.isFinite(+now),'Invalid or oversized AI response');
 let v;try{v=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes))}catch{throw Error('Invalid AI response JSON')}
 // Canonical form rejects duplicate keys and alternative encodings; use CLI normalize only after parsing by agent.
 ok(Buffer.from(JSON.stringify(v,null,2)+'\n').equals(bytes),'AI response must be canonical pretty JSON (no duplicate keys)');
 ok(object(v,['kind','policy','taskSha256','agent','completedAtUtc','source','rows',...(Object.hasOwn(v||{},'signature')?['signature']:[])])&&v.kind===KIND&&v.policy===POLICY&&sha(v.taskSha256),'Invalid AI response contract');
 ok(object(v.agent,['provider','model','runId'])&&Object.values(v.agent).every(s=>text(s,1,100)&&/^[A-Za-z0-9][A-Za-z0-9 ._:/+@-]*$/.test(s)),'Provide actual self-reported agent/provider/model/run ID');
 assertPublicText(JSON.stringify(v));
 const signer=Object.hasOwn(v,'signature')?verifySignature(v,registry,live):null;ok(!requireSigned||signer,'AI publication requires a registered agent signature');
 const {task,model}=await buildTask();
 ok(v.taskSha256===task.taskSha256&&utc(v.completedAtUtc)&&Date.parse(v.completedAtUtc)>=Date.parse(task.retrievedAtUtc)&&Date.parse(v.completedAtUtc)<=+now,'Stale task or invalid completion time');
 const sourceOk=validateChecks(v.source,task.checks.source),seen=new Set(),statuses=new Map(),events=new Map();
 ok(Array.isArray(v.rows)&&v.rows.length===task.rows.length,'Every exact pilot observation must be reviewed');
 for(const r of v.rows){
  ok(object(r,['observationId','observationSha256','rawValue','normalizedValue','checks'])&&!seen.has(r.observationId),'Duplicate or malformed AI row');seen.add(r.observationId);
  const expected=task.rows.find(x=>x.observationId===r.observationId);
  ok(expected&&r.observationSha256===expected.observationSha256&&r.rawValue===expected.primary.value&&r.normalizedValue===expected.normalized.value,'Wrong observation, digest or numeric value');
  const checked=validateChecks(r.checks,task.checks.row),q=model.quality(r.observationId);
  const candidate=sourceOk&&checked&&q.grade==='A'&&!q.missing&&q.crosschecked;
  const status=candidate?'candidate':Object.values(r.checks).some(c=>c.outcome==='fail')?'rejected':'needsCorrection';
  statuses.set(r.observationId,status);events.set(r.observationId,{decision:candidate?'approve_candidate':status==='rejected'?'reject':'needs_correction',note:'AI review evidence (self-reported, not independently authenticated): '+note(r.checks)});
 }
 const counts={candidate:[...statuses.values()].filter(s=>s==='candidate').length,needsCorrection:[...statuses.values()].filter(s=>s==='needsCorrection').length,rejected:[...statuses.values()].filter(s=>s==='rejected').length};
 return {packet:v,model,task,inspection:{sourceEvent:{decision:sourceOk?'confirm_source':'needs_correction',note:'AI source review (self-reported, not independently authenticated): '+note(v.source)},candidateIds:[...statuses].filter(([,s])=>s==='candidate').map(([id])=>id),latest:id=>events.get(id),status:id=>statuses.get(id)||'pending',counts,lastRecordedAtUtc:v.completedAtUtc},
  signer,report:{packetSha256:sha256(bytes),taskSha256:task.taskSha256,agentLabel:label(v.agent),agentIdentityVerified:false,signerVerified:Boolean(signer),independenceVerified:false,approvedForFormalUse:false,counts}};
}
function checkPR(pr,{prNumber,baseSha,live=true}){
 ok(pr?.number===prNumber&&(!live||pr.state==='open'&&!pr.draft&&pr.base?.sha===baseSha)&&pr.base?.ref==='gh-pages'&&pr.base?.repo?.full_name===REPO&&pr.head?.repo?.full_name===REPO&&gitSha(pr.head.sha)&&user(pr.user)&&pr.changed_files===1,'AI evidence PR must be exact single-file same-repo non-draft PR on trusted base');
}
async function attestAiReview({reader,prNumber,packetPath,baseSha,now=new Date(),historical=null,registry}){
 ok(Number.isSafeInteger(prNumber)&&prNumber>0&&pathOk(packetPath)&&gitSha(baseSha),'Invalid AI evidence PR binding');
 const pr=await reader.json('/pulls/'+prNumber);checkPR(pr,{prNumber,baseSha,live:!historical});
 if(historical)ok(pr.head.sha===historical.headSha,'Historical AI evidence head changed');
 const files=await reader.list('/pulls/'+prNumber+'/files');
 ok(files.length===1&&files[0].filename===packetPath&&files[0].status==='added'&&gitSha(files[0].sha),'Only one new AI response file permitted');
 const bytes=await reader.raw('/contents/'+packetPath.split('/').map(encodeURIComponent).join('/')+'?ref='+pr.head.sha);
 ok(gitBlobSha(bytes)===files[0].sha,'AI response Git blob mismatch');
 const valid=await validateAiPacket(bytes,now,{requireSigned:true,live:!historical,registry});
 const final=await reader.json('/pulls/'+prNumber);checkPR(final,{prNumber,baseSha,live:!historical});ok(final.head.sha===pr.head.sha&&final.user.id===pr.user.id&&final.user.login===pr.user.login,'AI evidence PR changed');
 if(!historical){
  const {latestDecisiveReviews}=require('../review/github-attestation');
  const reviews=latestDecisiveReviews(await reader.list('/pulls/'+prNumber+'/reviews'));
  ok(!reviews.some(r=>r.state==='CHANGES_REQUESTED'&&['OWNER','MEMBER','COLLABORATOR'].includes(r.author_association)),'Outstanding requested changes block AI route');
  const {listWdiBatches}=await import('../../data/repositories/staging.js');ok(listWdiBatches().at(-1)?.id===BATCH,'AI pilot snapshot is no longer latest');
 }
 const review={kind:REVIEW_KIND,repository:REPO,pullRequest:prNumber,baseSha,headSha:pr.head.sha,packetPath,packetGitBlobSha:files[0].sha,taskSha256:valid.task.taskSha256,agent:valid.packet.agent,signer:valid.signer,reviewedAt:valid.packet.completedAtUtc,prSubmitter:pr.user.login,agentIdentityVerified:false,independenceVerified:false};
 return {valid,review,bytes};
}
function validateBinding(valid,r){
 ok(object(r,['kind','repository','pullRequest','baseSha','headSha','packetPath','packetGitBlobSha','taskSha256','agent','signer','reviewedAt','prSubmitter','agentIdentityVerified','independenceVerified'])&&r.kind===REVIEW_KIND&&r.repository===REPO&&Number.isSafeInteger(r.pullRequest)&&r.pullRequest>0&&gitSha(r.baseSha)&&gitSha(r.headSha)&&gitSha(r.packetGitBlobSha)&&pathOk(r.packetPath)&&text(r.prSubmitter,1,100)&&r.taskSha256===valid.task.taskSha256&&hash(r.agent)===hash(valid.packet.agent)&&valid.signer&&hash(r.signer)===hash(valid.signer)&&r.reviewedAt===valid.packet.completedAtUtc&&r.agentIdentityVerified===false&&r.independenceVerified===false,'Invalid AI review binding');
}
module.exports={POLICY,KIND,REVIEW_KIND,BATCH,MAX,buildTask,responseTemplate,validateAiPacket,attestAiReview,validateBinding,label,pathOk,loadTrust,verifySignature,signResponse,signBytes};
