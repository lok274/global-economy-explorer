// Registered-source machine transactions and private candidate replay; no network or deployment.
const p=require('./pipeline'),{requireOk:ok}=require('../review/packet'),quality=require('./machine-quality'),policy=require('./machine-policy');
const MODES=['reported','estimate','forecast'],MAX_TX=100,MAX_BYTES=32*1024*1024;
const same=(a,b)=>p.hash(a)===p.hash(b),sort=a=>a.slice().sort((x,y)=>x.id<y.id?-1:x.id>y.id?1:0);
const exact=(x,ks)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).length===ks.length&&ks.every(k=>Object.hasOwn(x,k));
const sha=x=>typeof x==='string'&&/^[a-f0-9]{40}$/.test(x);
const validDate=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d;
const genesis=()=>{const bundle=p.empty();return {bundle,activeId:null,history:new Map([[null,bundle]]),ledger:{schemaVersion:'1.0.0',transactions:[]}}};
function auditEvidence(e,ruleSet=policy.verifiedRules()){
 ok(e.rows.length===e.drafts.length&&e.rows.length<=715&&e.rows.length>0,'Invalid evidence coverage');
 const drafts=new Map(e.drafts.map(d=>[d.id,d]));
 ok(drafts.size===e.rows.length&&new Set(e.rows.map(r=>r.observationId)).size===e.rows.length,'Duplicate evidence row');
 const rows=e.rows.map(r=>{const d=drafts.get(r.observationId);ok(d&&d.observation.id===r.observationId,'Missing exact draft');return policy.decision(e,r,d,ruleSet)}).sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0);
 const counts={selected:rows.length,eligible:rows.filter(r=>r.eligible).length,blocked:rows.filter(r=>!r.eligible).length,missing:rows.filter(r=>r.classification==='missing').length,unspecified:rows.filter(r=>r.classification==='unspecified').length,reported:rows.filter(r=>r.classification==='reported').length,estimate:rows.filter(r=>r.classification==='estimate').length,forecast:rows.filter(r=>r.classification==='forecast').length};
 const body={kind:'gese-machine-quality-audit',policy:policy.POLICY_ID,rulesSha256:p.hash(ruleSet),batchId:e.batchId,manifestSha256:e.manifestSha256,sourceVersion:e.sourceVersion,counts,rows,publicationAllowed:false};
 return {...body,auditSha256:p.hash(body)};
}
async function registered(batchId,selection){const evidence=await quality.registeredEvidence(batchId,selection);return {evidence,audit:auditEvidence(evidence)}}
async function latestBatch(){return (await import('../../data/repositories/staging.js')).listWdiBatches().at(-1).id}
async function audit(scope='pilot'){ok(['pilot','all'].includes(scope),'Use pilot or all');return (await registered(await latestBatch(),scope)).audit}
function header(state,baseSha,day){
 ok(sha(baseSha)&&validDate(day)&&day<=new Date().toISOString().slice(0,10),'Invalid exact base SHA or UTC publication date');
 ok(state.ledger.transactions.length<MAX_TX&&(!state.ledger.transactions.length||day>=state.ledger.transactions.at(-1).plan.publicationDate),'Transaction limit or date regression');
 return {policy:policy.POLICY_ID,baseSha,publicationDate:day,previousReleaseId:state.activeId,previousSnapshotSha256:p.hash(state.bundle)};
}
function receipt(plan){
 const authorization={kind:'machine-quality-policy',policy:policy.POLICY_ID,login:'Deterministic machine quality policy',authorizedAt:plan.publicationDate+'T00:00:00.000Z',auditSha256:plan.auditSha256??null};
 const planSha256=p.hash(plan);return {id:'release-'+p.hash({planSha256,authorization}).slice(0,24),plan,planSha256,authorization,packetBase64:null};
}
function released(record,date,auditSha256){
 // Contract v1 requires this review-shaped provenance field: a machine-policy label, not a person or AI.
 return {...structuredClone(record),publicationStatus:'published',review:{reviewer:'Machine quality policy '+policy.POLICY_ID,reviewedAt:date,evidenceNote:'Deterministic registered source replay; audit SHA-256 '+auditSha256+'; not independent review.'},publishedAt:date};
}
const logical=o=>JSON.stringify([o.economyId,o.indicatorId,o.year,o.status]);
const scope=o=>p.hash([o.definitionId,o.seriesCode,o.periodStart,o.periodEnd,o.periodBasis,o.unit,o.scale,o.priceBasis,o.currency,o.baseYear,o.seasonalAdjustment,o.annualized,o.frequency,o.scopeKey,o.geographyScope,o.populationScope,o.sectorScope,o.methodologyId,o.membershipSetId]);
// Pure builder for isolated fixture and registered-source replay. CLI never accepts audit/verdict inputs.
async function promote(state,e,audit,baseSha,day){
 const h=header(state,baseSha,day);
 ok(audit.policy===policy.POLICY_ID&&audit.batchId===e.batchId&&audit.manifestSha256===e.manifestSha256&&audit.rows.length===e.drafts.length&&audit.rows.every(r=>r.eligible)&&audit.counts.eligible===audit.rows.length&&audit.rows.length>0,'Incomplete machine eligibility; selection is atomic');
 ok(day>=e.source.retrievedAt&&day>=e.source.editedAt,'Publication predates source retrieval');
 const bundle=structuredClone(state.bundle),changes=[],drafts=new Map(e.drafts.map(d=>[d.id,d]));
 const existing=bundle.sources.find(s=>s.id===e.source.id);
 if(existing){const strip=({publicationStatus,review,publishedAt,...x})=>x;ok(same(strip(existing),strip(e.source)),'Existing source differs from registered source')}
 else bundle.sources.push(released(e.source,day,audit.auditSha256));
 for(const r of audit.rows){
  const d=drafts.get(r.id),original=d?.observation,c=d?.citation;
  ok(original&&c&&r.observationSha256===p.hash(original)&&r.citationSha256===p.hash(c)&&r.classification===policy.classify(original.rawValue,r.sourceStatus)&&MODES.includes(r.classification)&&Number.isFinite(original.value)&&original.sourceRef===e.source.id&&original.citationIds.length===1&&original.citationIds[0]===c.id,'Candidate does not bind exact eligible row');
  const o={...original,status:r.classification,qualityNotes:[...original.qualityNotes,'Machine classification: '+r.sourceStatus+' = '+r.classification+'; original draft mode '+original.status+'; official API observation-status documentation.']};
  ok(!p.rows(bundle).some(x=>x.id===o.id),'Observation already active: '+o.id);
  const matches=p.rows(bundle).filter(x=>logical(x)===logical(o));
  ok(matches.length<=1,'Duplicate active logical key');
  const prior=matches[0];
  if(prior){
   const old=bundle.sources.find(s=>s.id===prior.sourceRef);
   ok(old&&old.id!==e.source.id&&scope(prior)===scope(o)&&e.source.releaseDate>=old.releaseDate&&e.source.retrievedAt>old.retrievedAt,'Revision changes scope or is not strictly newer');
   ok(!bundle.claims.some(x=>x.observationIds.includes(prior.id)),'Revision would invalidate claim');
   bundle.observations[prior.status]=bundle.observations[prior.status].filter(x=>x.id!==prior.id);
   bundle.citations=bundle.citations.filter(x=>!prior.citationIds.includes(x.id));
  }
  bundle.observations[o.status].push(released(o,day,audit.auditSha256));bundle.citations.push(released(c,day,audit.auditSha256));
  changes.push({id:o.id,replaces:prior?.id??null,economyId:o.economyId,indicatorId:o.indicatorId,year:o.year,status:o.status,value:o.value,previousValue:prior?.value??null,sourceRef:o.sourceRef});
 }
 bundle.sources=sort(bundle.sources.filter(s=>bundle.citations.some(c=>c.sourceRef===s.id)));bundle.citations=sort(bundle.citations);for(const mode of MODES)bundle.observations[mode]=sort(bundle.observations[mode]);
 await p.validateBundle(bundle);
 const plan={...h,kind:'promote',reason:'Exact deterministic machine quality policy',batchId:e.batchId,manifestSha256:e.manifestSha256,auditSha256:audit.auditSha256,rulesSha256:audit.rulesSha256,selectedIds:audit.rows.map(r=>r.id),changes,comparisonMappings:p.mappings(bundle),snapshotSha256:p.hash(bundle),counts:p.counts(bundle)};
 return {transaction:receipt(plan),bundle};
}
async function rollback(state,targetId,baseSha,day){
 const h=header(state,baseSha,day),bundle=state.history.get(targetId);
 ok(state.activeId!==null&&state.activeId!==targetId&&bundle&&!same(state.bundle,bundle),'Invalid rollback target');
 await p.validateBundle(bundle);
 const plan={...h,kind:'rollback',reason:'Restore exact prior machine ledger snapshot',targetReleaseId:targetId,removedIds:p.rows(state.bundle).filter(o=>!p.rows(bundle).some(x=>x.id===o.id)).map(o=>o.id).sort(),restoredIds:p.rows(bundle).filter(o=>!p.rows(state.bundle).some(x=>x.id===o.id)).map(o=>o.id).sort(),comparisonMappings:p.mappings(bundle),snapshotSha256:p.hash(bundle),counts:p.counts(bundle)};
 return {transaction:receipt(plan),bundle};
}
function append(state,{transaction,bundle}){
 ok(!state.history.has(transaction.id),'Duplicate transaction ID');const history=new Map(state.history);history.set(transaction.id,bundle);
 return {bundle,activeId:transaction.id,history,ledger:{schemaVersion:'1.0.0',transactions:[...state.ledger.transactions,transaction]}};
}
async function replay(ledger){
 ok(exact(ledger,['schemaVersion','transactions'])&&ledger.schemaVersion==='1.0.0'&&Array.isArray(ledger.transactions)&&ledger.transactions.length<=MAX_TX&&Buffer.byteLength(JSON.stringify(ledger))<=MAX_BYTES,'Invalid machine ledger');
 let state=genesis();
 for(const t of ledger.transactions){
  const plan=t?.plan;ok(plan?.policy===policy.POLICY_ID&&['promote','rollback'].includes(plan.kind),'retired release policy is not accepted');
  let next;
  if(plan.kind==='promote'){
   ok(Array.isArray(plan.selectedIds)&&plan.selectedIds.length>0&&plan.selectedIds.length<=715,'Invalid selected IDs');
   const {evidence,audit}=await registered(plan.batchId,plan.selectedIds);
   next=await promote(state,evidence,audit,plan.baseSha,plan.publicationDate);
  }else next=await rollback(state,plan.targetReleaseId,plan.baseSha,plan.publicationDate);
  ok(same(t,next.transaction),'Machine transaction differs from deterministic reconstruction');state=append(state,next);
 }
 return state;
}
async function candidate(state,spec){
 ok(exact(spec,['kind','scope','baseSha','publicationDate','targetReleaseId'])&&['promote','rollback'].includes(spec.kind),'Invalid candidate request');
 header(state,spec.baseSha,spec.publicationDate);
 let report=null,next=null;
 if(spec.kind==='promote'){
  ok(['pilot','all'].includes(spec.scope)&&spec.targetReleaseId===null,'Invalid candidate scope');
  const {evidence,audit}=await registered(await latestBatch(),spec.scope);report=audit;
  if(audit.counts.eligible===audit.counts.selected)next=await promote(state,evidence,audit,spec.baseSha,spec.publicationDate);
 }else{ok(spec.scope===null,'Invalid rollback scope');next=await rollback(state,spec.targetReleaseId,spec.baseSha,spec.publicationDate)}
 const result=next?append(state,next):null;
 if(result){const verified=await replay(result.ledger);ok(same(verified.bundle,result.bundle)&&verified.activeId===result.activeId,'Candidate replay mismatch')}
 const body={kind:'gese-machine-publication-candidate',format:1,policy:policy.POLICY_ID,spec,priorLedgerSha256:p.hash(state.ledger),priorSnapshotSha256:p.hash(state.bundle),status:result?'verified-candidate':'blocked',audit:report,transaction:next?.transaction??null,files:result?p.generated(result):{},deploymentAllowed:false};
 return {...body,candidateSha256:p.hash(body)};
}
async function prepare(spec){return candidate(await p.verifyReleaseGate(),spec)}
async function verify(value){ok(value?.kind==='gese-machine-publication-candidate','Not a machine candidate');const expected=await prepare(value.spec);ok(same(value,expected),'Candidate stale, tampered, or incomplete');return expected}
module.exports={audit,registered,auditEvidence,genesis,promote,rollback,append,replay,candidate,prepare,verify,MAX_BYTES};
