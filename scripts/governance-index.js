// Read-only projection for the public governance console. No approval, ETL or publication writes.
const fs=require('node:fs'),path=require('node:path');
const {root,sha256,readModel,requireOk:ok,validateSubmissions}=require('./review/packet');
const p=require('./publication/pipeline'),etl=require('./etl/wdi');
const target='data/governance-index.js',overviewTarget='data/governance/overview.js',json=p.json;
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
  if(isPromote){for(const id of nextRows.keys())history.add(id)}
  const added=p.rows(next).filter(o=>!prevRows.has(o.id)),removed=p.rows(prior).filter(o=>!nextRows.has(o.id));
  for(const [action,records] of [['added',added],['removed',removed]])for(const o of records){if(!trail.has(o.id))trail.set(o.id,[]);trail.get(o.id).push({id:t.id,kind:plan.kind,action})}
  const rowDetail=({id,economyId,indicatorId,year,status,value,frequency,periodEnd})=>({
   id,economyId,indicatorId,year,status,value,
   ...(frequency==='季度'?{quarter:Number(periodEnd.slice(5,7))/3}:{})
  });
  const changes=plan.changes??added.map(o=>({...rowDetail(o),previousValue:null,replaces:null}));
  const details={releaseId:t.id,kind:plan.kind,previousReleaseId:plan.previousReleaseId,targetReleaseId:plan.targetReleaseId??null,
   changes:isPromote?changes:[],restored:isPromote?[]:added.map(rowDetail),
   removed:isPromote?[]:removed.map(rowDetail),comparisonMappings:p.mappings(next)};
  const body=json(details),digest=sha256(body),rel='data/governance/releases/'+t.id+'-'+digest.slice(0,16)+'.json';
  ok(/^data\/governance\/releases\/release-[a-f0-9]{24}-[a-f0-9]{16}\.json$/.test(rel),'Invalid release detail path');
  files[rel]=body;
  const r={id:t.id,sequence:i+1,kind:plan.kind,date:plan.publicationDate,previousReleaseId:plan.previousReleaseId,targetReleaseId:plan.targetReleaseId??null,
    reason:plan.reason??(isPromote?'匯入已核驗的來源觀測':'回復歷史資料快照'),batchId:plan.batchId??null,baseSha:plan.baseSha,
    planSha256:t.planSha256??p.hash(plan),snapshotSha256:plan.snapshotSha256,evidence:plan.evidenceKey?{key:plan.evidenceKey,sha256:plan.evidenceSha256,policy:t.policy}:null,
    counts:p.counts(next),added:added.length,removed:removed.length,revised:isPromote?changes.filter(c=>c.replaces).length:0,
    review:plan.review?({login:plan.review.reviewerLogin,pr:plan.review.pullRequest,reviewId:plan.review.reviewId,approvedAt:plan.review.approvedAt,headSha:plan.review.headSha,packetSha256:plan.packetSha256}):null,
    authorization:a?{login:a.login,pr:a.prNumber,commentId:a.commentId,authorizedAt:a.authorizedAt}:null,detail:{path:rel,sha256:digest}};
  releases.push(r);
  if(r.review)addEvent(t.id+':review','review',r.review.approvedAt,r.review.login,t.id,r.review.kind==='ai'?'封存之已登記簽署鍵 AI 證據（非真人身分核驗）':'封存之獨立 GitHub PR 覆核證明','ledger');
  if(a)addEvent(t.id+':authorization','authorization',a.authorizedAt,r.authorization.login,t.id,'封存之維護者授權證明','ledger');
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
  formal:{sources:state.bundle.sources.length,citations:state.bundle.citations.length,claims:state.bundle.claims.length,mappings:p.mappings(state.bundle).length,
   sourceImports:p.rows(state.bundle).filter(o=>state.bundle.sources.some(s=>s.id===o.sourceRef&&s.catalogId!=='S1')).length},
  localVerification:{replayedTransactions:releases.length,validatedBatches:batches.length,validatedSubmissions:submissions.length,remoteAuthority:'not-checked-by-this-projection'},
  batches,releases,submissions:submissions.map(({decisions,...s})=>s),
  events:events.sort((a,b)=>b.date.localeCompare(a.date)||a.id.localeCompare(b.id))};
 ok(active.size===snapshot.formal.sourceImports+batches.reduce((n,b)=>n+b.activeIds.length,0),'Active rows are not attributable to registered batch');
 const body='// Generated read-only governance projection. No live approval or remote authority claims.\nconst GOVERNANCE_INDEX = '+json(snapshot).trimEnd()+';\nexport { GOVERNANCE_INDEX };\n';
 ok(Buffer.byteLength(body)<=8*1024*1024,'Governance index exceeds 8 MiB; partition it before release');
 files[target]=body;return {snapshot,files};
}
async function build(){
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
 const result=projection(state,batchInputs,submissions);
 const {PUBLICATION_STATE}=require('../data/publication-state.js');
 const summary=require('./series-runtime').governanceSummary(PUBLICATION_STATE,result.snapshot);
 result.files[overviewTarget]='// Generated from the verified publication state and governance history.\nconst GOVERNANCE_SUMMARY = Object.freeze('+json(summary).trimEnd()+');\nexport { GOVERNANCE_SUMMARY };\n';
 return result;
}
async function main(){
 const writing=process.argv.includes('--write');
 const {snapshot,files}=await build();
 for(const [rel,body] of Object.entries(files)){
  if(writing){fs.mkdirSync(path.dirname(full(rel)),{recursive:true});if(rel!==target&&rel!==overviewTarget&&fs.existsSync(full(rel)))ok(read(rel).toString('utf8')===body,'Immutable release projection differs '+rel);else fs.writeFileSync(full(rel),body)}
  else ok(fs.existsSync(full(rel))&&read(rel).toString('utf8')===body,'Stale governance projection '+rel+'; regenerate with node scripts/governance-index.js --write');
 }
 console.log('Governance projection verified: '+snapshot.batches.length+' immutable batches, '+snapshot.submissions.length+' unverified submitted packets, '+snapshot.releases.length+' replayed releases. Remote authority is NOT verified by this projection.');
}
if(require.main===module)main().catch(e=>{console.error(e.message);process.exitCode=1});
module.exports={projection,build};
