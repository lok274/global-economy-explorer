// First-release offline rehearsal; never calls livePlan, authorize, transaction, generated or apply.
// Real staged records are read through the existing pinned provider. No synthetic identities here.
const fs=require('node:fs'),path=require('node:path');
const {root,readModel,validatePacket,sha256,requireOk:ok}=require('../review/packet');
const publication=require('./pipeline');
const POLICY='wdi-first-release-rehearsal-v1',MAX_SELECTION=40,MAX_REPORT=512*1024;
const modes=['reported','estimate','forecast'];
const canonical=x=>JSON.stringify(x);
const exact=(o,keys)=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).length===keys.length&&keys.every(k=>Object.hasOwn(o,k));
const uniqueSorted=a=>[...new Set(a)].sort();
const countModes=rows=>Object.fromEntries(modes.map(m=>[m,rows.filter(x=>x.status===m).length]));
const machine=q=>q.grade==='A'&&!q.missing&&q.crosschecked;
const cohortKey=o=>[o.indicatorId,o.year,o.status].join('/');
async function catalog(batchId){
 const {listWdiBatches}=await import('../../data/repositories/staging.js');
 const model=await readModel(batchId),groups=new Map();
 for(const o of model.rows){
  const key=cohortKey(o),q=model.quality(o.id);
  if(!groups.has(key))groups.set(key,{key,total:0,A:0,B:0,C:0,machineEligible:0,fiscal:0,aggregate:0});
  const g=groups.get(key);g.total++;g[q.grade]++;if(machine(q))g.machineEligible++;if(o.periodBasis==='fiscal')g.fiscal++;if(o.membershipSetId)g.aggregate++;
 }
 return {policy:POLICY,status:'registered-draft-inventory-only',latestRegistered:batchId===listWdiBatches().at(-1)?.id,...model.key,counts:model.counts,cohorts:[...groups.values()].sort((a,b)=>a.key<b.key?-1:1)};
}
function idsFrom(model,selection){
 ok(selection&&typeof selection==='object','Explicit selection required');
 let ids;
 if(exact(selection,['cohort'])&&typeof selection.cohort==='string'&&/^[a-z0-9_]+\/\d{4}\/(?:reported|estimate|forecast)$/.test(selection.cohort)){
  ids=model.rows.filter(o=>cohortKey(o)===selection.cohort).map(o=>o.id);
 }else if(exact(selection,['ids'])&&Array.isArray(selection.ids)){
  ids=selection.ids;
 }else throw Error('Use an exact cohort or explicit observation IDs');
 ok(ids.length>0&&ids.length<=MAX_SELECTION&&ids.every(id=>typeof id==='string'&&id.length<=180)&&new Set(ids).size===ids.length,'Selection must contain 1–40 unique registered observations');
 ok(ids.every(id=>model.quality(id)),'Selection contains an unknown observation');
 return uniqueSorted(ids);
}
function mappingRows(model,rows){
 const map=new Map();
 for(const o of rows){const m={indicatorId:o.indicatorId,sourceId:model.source.catalogId,seriesCode:o.seriesCode,methodologyId:o.methodologyId,scopeKey:o.scopeKey};map.set(canonical(m),m)}
 return [...map.entries()].sort(([a],[b])=>a<b?-1:a>b?1:0).map(([,m])=>m);
}
async function buildRehearsal({batchId,selection,packetBytes=null,state}){
 const {SOURCE_CHECKS,ROW_CHECKS}=await import('../../data/quality-review.js');
 const {ACCEPTANCE_RELEASE_ID}=await import('../../data/acceptance-release.js');
 ok(state.activeId===null&&state.ledger.transactions.length===0&&publication.rows(state.bundle).length===0,'First-release rehearsal is genesis-only; use the existing reviewed revision/rollback workflow for later releases');
 const model=await readModel(batchId),ids=idsFrom(model,selection);
 let valid=null;
 if(packetBytes!==null){
  valid=await validatePacket(packetBytes);
  ok(valid.model.key.batchId===batchId&&valid.model.key.manifestSha256===model.key.manifestSha256,'Review packet does not bind to this exact registered batch');
 }
 const sourceDecision=valid?.inspection.sourceEvent?.decision||'pending';
 const selected=ids.map(id=>{
  const q=model.quality(id),o=q.observation,c=q.citation,status=valid?.inspection.status(id)||'pending';
  const issues=[];
  if(q.missing)issues.push('missing-source-value');
  if(!q.crosschecked)issues.push('second-retrieval-incomplete');
  if(sourceDecision!=='confirm_source')issues.push('source-review-incomplete');
  if(status!=='candidate')issues.push('row-review-'+status);
  // A missing formal mapping is not a machine error; actual pipeline proposes exact tuples after authorization.
  // Neither a local decision nor a proposed tuple grants authority.
  return {id,observation:o,citation:c,observationSha256:publication.hash(o),citationSha256:publication.hash(c),grade:q.grade,crosschecked:q.crosschecked,missing:q.missing,existingFormalMapping:q.mapping,qualityLimitations:q.blockers,localDecision:status,machineEligible:machine(q),locallyCandidate:machine(q)&&status==='candidate'&&sourceDecision==='confirm_source',blockingReasons:issues};
 });
 const eligible=selected.filter(x=>x.machineEligible).map(x=>x.observation),local=selected.filter(x=>x.locallyCandidate).map(x=>x.observation);
 const body={schemaVersion:'1.0.0',kind:'gese-first-release-rehearsal',policy:POLICY,sourceScope:ACCEPTANCE_RELEASE_ID,...model.key,retrievedAtUtc:model.retrievedAtUtc,source:model.source,sourceSha256:publication.hash(model.source),genesis:{transactionCount:0,activeReleaseId:null,snapshotSha256:publication.hash(state.bundle),ledgerSha256:publication.hash(state.ledger),formalCounts:publication.counts(state.bundle)},selection:{ids},reviewPacketSha256:valid?.report.packetSha256||null,sourceDecision,requiredReviewChecks:{source:SOURCE_CHECKS.map(([id,label])=>({id,label})),observation:ROW_CHECKS.map(([id,label])=>({id,label}))},rows:selected,projection:{selected:ids.length,machineEligible:eligible.length,locallyCandidate:local.length,blocked:ids.length-local.length,possibleCounts:countModes(eligible),localCandidateCounts:countModes(local),possibleComparisonMappings:mappingRows(model,eligible),localCandidateComparisonMappings:mappingRows(model,local)},authority:{state:'unattested-rehearsal-only',identityVerified:false,approvedForFormalUse:false,approvalRequired:true,independentMaintainerAuthorizationRequired:true,publicationAllowed:false},status:local.length===ids.length?'local-review-selection-complete-awaiting-remote-authority':'blocked-awaiting-review-or-correction'};
 return {...body,reportSha256:publication.hash(body)};
}
// The CLI/current-state interface never accepts a caller-supplied genesis. The pure project function is for regression tests.
async function rehearse(input){
 const {listWdiBatches}=await import('../../data/repositories/staging.js');
 ok(input.batchId===listWdiBatches().at(-1)?.id,'First-release rehearsal requires the latest registered batch');
 return buildRehearsal({...input,state:await publication.verifyReleaseGate()});
}
async function verifyWith(report,packetBytes,build){
 ok(report&&typeof report==='object'&&!Array.isArray(report)&&report.kind==='gese-first-release-rehearsal'&&report.policy===POLICY&&report.schemaVersion==='1.0.0','Not a first-release rehearsal');
 ok(report.selection&&exact(report.selection,['ids'])&&Array.isArray(report.selection.ids),'Invalid explicit selection');
 ok((report.reviewPacketSha256===null&&packetBytes===null)||(Buffer.isBuffer(packetBytes)&&sha256(packetBytes)===report.reviewPacketSha256),'Exact original local review packet required');
 const expected=await build({batchId:report.batchId,selection:report.selection,packetBytes});
 ok(canonical(report)===canonical(expected),'Rehearsal changed, stale or tampered; rebuild from current pinned inputs');
 return expected;
}
async function verifyReport(report,packetBytes=null){return verifyWith(report,packetBytes,rehearse)}
function summary(r){return {policy:r.policy,status:r.status,batchId:r.batchId,selected:r.projection.selected,machineEligible:r.projection.machineEligible,locallyCandidate:r.projection.locallyCandidate,blocked:r.projection.blocked,possibleCounts:r.projection.possibleCounts,reportSha256:r.reportSha256,publicationAllowed:false}}
module.exports={POLICY,MAX_SELECTION,MAX_REPORT,catalog,buildRehearsal,rehearse,verifyWith,verifyReport,summary};
