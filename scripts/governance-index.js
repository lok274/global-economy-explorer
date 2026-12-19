// Read-only projection for the public governance console. No approval, ETL or publication writes.
const fs=require('node:fs'),path=require('node:path');
const {root,sha256,readModel,validateSubmission,requireOk:ok,validateSubmissions}=require('./review/packet');
const p=require('./publication/pipeline'),etl=require('./etl/wdi');
const target='data/governance-index.js',json=p.json;
const full=rel=>path.join(root,rel),read=rel=>fs.readFileSync(full(rel));
const sorted=arr=>arr.slice().sort();
function projection(state,batchInputs,submissions){
 const active=new Set(p.rows(state.bundle).map(o=>o.id)),history=new Set(),trail=new Map();
 const files={},releases=[],events=[];
 const addEvent=(id,type,date,actor,reference,detail,trust)=>events.push({id,type,date,actor,reference,detail,trust});
 for(const [i,t] of state.ledger.transactions.entries()){
  const plan=t.plan,a=t.authorization,isPromote=plan.kind==='promote',prior=state.history.get(plan.previousReleaseId),next=state.history.get(t.id);
  ok(prior&&next,'Missing replayed release snapshot');
  const prevRows=new Map(p.rows(prior).map(o=>[o.id,o])),nextRows=new Map(p.rows(next).map(o=>[o.id,o]));
  if(isPromote){for(const id of plan.selectedIds){history.add(id)}}
  const added=p.rows(next).filter(o=>!prevRows.has(o.id)),removed=p.rows(prior).filter(o=>!nextRows.has(o.id));
  for(const [action,records] of [['added',added],['removed',removed]])for(const o of records){if(!trail.has(o.id))trail.set(o.id,[]);trail.get(o.id).push({id:t.id,kind:plan.kind,action})}
  const details={releaseId:t.id,kind:plan.kind,previousReleaseId:plan.previousReleaseId,targetReleaseId:plan.targetReleaseId??null,
   changes:isPromote?plan.changes:[],restored:isPromote?[]:added.map(o=>({id:o.id,economyId:o.economyId,indicatorId:o.indicatorId,year:o.year,status:o.status,value:o.value})),
   removed:isPromote?[]:removed.map(o=>({id:o.id,economyId:o.economyId,indicatorId:o.indicatorId,year:o.year,status:o.status,value:o.value})),
   comparisonMappings:plan.comparisonMappings};
  const body=json(details),digest=sha256(body),rel='data/governance/releases/'+t.id+'-'+digest.slice(0,16)+'.json';
  ok(/^data\/governance\/releases\/release-[a-f0-9]{24}-[a-f0-9]{16}\.json$/.test(rel),'Invalid release detail path');
  files[rel]=body;
  const r={id:t.id,sequence:i+1,kind:plan.kind,date:plan.publicationDate,previousReleaseId:plan.previousReleaseId,targetReleaseId:plan.targetReleaseId??null,
    reason:plan.reason,batchId:plan.batchId??null,baseSha:plan.baseSha,planSha256:t.planSha256,snapshotSha256:plan.snapshotSha256,
    counts:p.counts(next),added:added.length,removed:removed.length,revised:isPromote?plan.changes.filter(c=>c.replaces).length:0,
    review:isPromote?(p.aiReview(plan.review)?{kind:'ai',login:p.reviewLabel(plan.review),pr:plan.review.pullRequest,signerId:plan.review.signer.signerId,approvedAt:plan.review.reviewedAt,headSha:plan.review.headSha,packetSha256:plan.packetSha256}:{login:plan.review.reviewerLogin,pr:plan.review.pullRequest,reviewId:plan.review.reviewId,approvedAt:plan.review.approvedAt,headSha:plan.review.headSha,packetSha256:plan.packetSha256}):null,
    authorization:a.kind==='configured-ai-policy'?{kind:'ai',login:'Configured AI policy: '+a.signerId,pr:a.prNumber,authorizedAt:a.authorizedAt}:{login:a.login,pr:a.prNumber,commentId:a.commentId,authorizedAt:a.authorizedAt},detail:{path:rel,sha256:digest}};
  releases.push(r);
  if(r.review)addEvent(t.id+':review','review',r.review.approvedAt,r.review.login,t.id,r.review.kind==='ai'?'封存之已登記簽署鍵 AI 證據（非真人身分核驗）':'封存之獨立 GitHub PR 覆核證明','ledger');
  addEvent(t.id+':authorization','authorization',a.authorizedAt,r.authorization.login,t.id,r.authorization.kind==='ai'?'已設定 AI 政策自動通過（非真人批准）':'封存之維護者授權證明','ledger');
  addEvent(t.id+':transaction',isPromote?'promote':'rollback',plan.publicationDate,null,t.id,isPromote?'正式晉升交易':'歷史快照回滾交易','ledger');
 }
 const batches=batchInputs.map(({entry,manifest,model,revision})=>{
  const ids=model.rows.map(o=>o.id),idset=new Set(ids),signals=Object.create(null);
  for(const s of submissions.filter(s=>s.batchId===entry.id))for(const [id,status] of s.decisions){
   ok(idset.has(id),'Submission record out of batch');(signals[id]??=[]).push({packet:s.file,status});
  }
  const activeIds=ids.filter(id=>active.has(id)),historicalIds=ids.filter(id=>history.has(id)&&!active.has(id));
  const uncommitted=ids.filter(id=>!active.has(id)&&!history.has(id)&&!signals[id]).length;
  const candidateIds=ids.filter(id=>signals[id]?.some(s=>s.status==='candidate'));
  addEvent(entry.id+':retrieval','retrieval',model.retrievedAtUtc,manifest.editor,entry.id,'原始快照擷取（非登記／發布時間）','snapshot');
  return {id:entry.id,folder:entry.folder,manifestSha256:entry.manifestSha256,sourceVersion:model.key.sourceVersion,
   sourceId:model.source.id,publisher:model.source.publisher,sourceLastUpdated:manifest.sourceLastUpdated,retrievedAtUtc:model.retrievedAtUtc,
   firstYear:manifest.firstYear,lastYear:manifest.lastYear,economies:manifest.economyIds.length,series:model.series.map(q=>({...q,label:manifest.series.find(s=>s.code===q.code).label})),
   quality:model.counts,activeIds:sorted(activeIds),historicalIds:sorted(historicalIds),releaseTrail:Object.fromEntries(ids.filter(id=>trail.has(id)).map(id=>[id,trail.get(id)])),uncommitted,signals,unattestedCandidateCount:candidateIds.length,revision};
 });
 for(const s of submissions)addEvent('packet:'+s.file,'submission',s.lastRecordedAtUtc,s.reviewerLogin,s.file,s.kind==='ai'?'AI 簽署證據封包（非真人批准）':'封包最後記錄時間（身分及實際 PR 批准未核驗）','unattested');
 const snapshot={schemaVersion:'1.0.0',policyVersion:'governance-console-1',ledgerSha256:p.hash(state.ledger),
  activeReleaseId:state.activeId,snapshotSha256:p.hash(state.bundle),counts:p.counts(state.bundle),
  formal:{sources:state.bundle.sources.length,citations:state.bundle.citations.length,claims:state.bundle.claims.length,mappings:p.mappings(state.bundle).length},
  localVerification:{replayedTransactions:releases.length,validatedBatches:batches.length,validatedSubmissions:submissions.length,remoteAuthority:'not-checked-by-this-projection'},
  batches,releases,submissions:submissions.map(({decisions,...s})=>s),
  events:events.sort((a,b)=>b.date.localeCompare(a.date)||a.id.localeCompare(b.id))};
 ok(active.size===batches.reduce((n,b)=>n+b.activeIds.length,0),'Active rows are not attributable to registered batch');
 const body='// Generated read-only governance projection. No live approval or remote authority claims.\nconst GOVERNANCE_INDEX = '+json(snapshot).trimEnd()+';\nexport { GOVERNANCE_INDEX };\n';
 ok(Buffer.byteLength(body)<=8*1024*1024,'Governance index exceeds 8 MiB; partition it before release');
 files[target]=body;return {snapshot,files};
}
async function build({excludeSubmission=null}={}){
 const state=await p.verifyReleaseGate(),entries=await etl.catalog();
 await etl.verifyRegistered(entries);
 const batchInputs=[];
 for(const entry of entries){
  const {manifest}=etl.getRegistered(entry),model=await readModel(entry.id);
  let revision=null;
  if(manifest.etlVersion){
   const rel='data/imports/'+entry.folder+'/changes.json',bytes=read(rel),diff=JSON.parse(bytes);
   revision={baseline:diff.baseline,counts:diff.counts,metadataChanges:diff.metadataChanges,path:rel,sha256:sha256(bytes)};
  }
  batchInputs.push({entry,manifest,model,revision});
 }
 await validateSubmissions();
 const submissions=[];
 for(const file of fs.readdirSync(full('review-submissions')).sort()){
  if(file==='README.md'||file===excludeSubmission)continue;
  const v=await validateSubmission(read('review-submissions/'+file),file),decisions=[],ai=file.endsWith('_ai.json');
  for(const o of v.model.rows){const status=v.inspection.status(o.id);if(status!=='pending')decisions.push([o.id,status])}
  submissions.push({file,...(ai?{kind:'ai'}:{}),batchId:v.model.key.batchId,reviewerLogin:ai?v.report.agentLabel:v.packet.reviewerLogin,sha256:v.report.packetSha256,
   counts:v.inspection.counts,sourceDecision:ai?v.inspection.sourceEvent.decision:v.report.sourceDecision,lastRecordedAtUtc:v.inspection.lastRecordedAtUtc,decisions});
 }
 return projection(state,batchInputs,submissions);
}
async function main(){
 const writing=process.argv.includes('--write');
 let excludeSubmission=null;
 const prAt=process.argv.indexOf('--review-pr');
 if(prAt>=0){
  const base=process.argv[prAt+1];ok(!writing&&/^[a-f0-9]{40}$/.test(base||''),'Invalid review-only PR base');
  const diff=require('node:child_process').execFileSync('git',['diff','--name-status','--no-renames',base,'HEAD'],{cwd:root,encoding:'utf8'}).trim();
  const match=diff.match(/^A	review-submissions\/([A-Za-z0-9._-]+\.json)$/);
  if(match){excludeSubmission=match[1];console.log('Review-only PR: validating all submissions, excluding the unmerged packet from deployed projection comparison.')}
 }
 const {snapshot,files}=await build({excludeSubmission});
 for(const [rel,body] of Object.entries(files)){
  if(writing){fs.mkdirSync(path.dirname(full(rel)),{recursive:true});if(rel!==target&&fs.existsSync(full(rel)))ok(read(rel).toString('utf8')===body,'Immutable release projection differs '+rel);else fs.writeFileSync(full(rel),body)}
  else ok(fs.existsSync(full(rel))&&read(rel).toString('utf8')===body,'Stale governance projection '+rel+'; regenerate with node scripts/governance-index.js --write');
 }
 console.log('Governance projection verified: '+snapshot.batches.length+' immutable batches, '+snapshot.submissions.length+' unverified submitted packets, '+snapshot.releases.length+' replayed releases. Remote authority is NOT verified by this projection.');
}
if(require.main===module)main().catch(e=>{console.error(e.message);process.exitCode=1});
module.exports={projection,build};
