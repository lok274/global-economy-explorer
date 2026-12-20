// Synthetic historical compatibility test fixture only. Not a release path.
// Trusted Node-only publication engine. No staging dependency in deployed readers.
const fs=require('node:fs'),path=require('node:path');
const {root,sha256,gitBlobSha,requireOk:ok,validatePacket}=require('../../scripts/review/packet');
const {isReviewerPermission,isAuthorizerPermission}=require('../../scripts/security/access');
const {assertPublicText}=require('../../scripts/security/credential-check');
const POLICY='wdi-publication-1',AI_POLICY='wdi-publication-ai-1',REPO='lok274/global-economy-explorer',MODES=['reported','estimate','forecast'];
const empty=()=>({schemaVersion:'1.0.0',sources:[],citations:[],claims:[],observations:{reported:[],estimate:[],forecast:[]}});
const json=v=>JSON.stringify(v,null,2)+'\n';
const canonical=v=>v===null||typeof v!=='object'?JSON.stringify(v):Array.isArray(v)?'['+v.map(canonical).join(',')+']':'{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+canonical(v[k])).join(',')+'}';
const hash=v=>sha256(canonical(v)),equal=(a,b)=>canonical(a)===canonical(b);
const rows=b=>MODES.flatMap(mode=>b.observations[mode]);
const sorted=a=>a.slice().sort((x,y)=>x.id<y.id?-1:x.id>y.id?1:0);
const date=s=>new Date(s).toISOString().slice(0,10);
const validSha=s=>typeof s==='string'&&/^[a-f0-9]{40}$/.test(s);
const goodId=n=>Number.isSafeInteger(n)&&n>0;
const isUser=u=>u?.type==='User'&&goodId(u.id)&&typeof u.login==='string';
const sameLogin=(a,b)=>typeof a==='string'&&typeof b==='string'&&a.toLowerCase()===b.toLowerCase();
const revisionKey=o=>canonical([o.economyId,o.indicatorId,o.status,o.year]);
const scope=o=>canonical([o.definitionId,o.seriesCode,o.periodStart,o.periodEnd,o.periodBasis,o.unit,o.scale,o.priceBasis,o.currency,o.baseYear,o.seasonalAdjustment,o.annualized,o.frequency,o.scopeKey,o.geographyScope,o.populationScope,o.sectorScope,o.methodologyId,o.membershipSetId]);
function mappings(bundle){
 const map=new Map();
 for(const o of rows(bundle)){
  const s=bundle.sources.find(s=>s.id===o.sourceRef);
  ok(s,'Missing active source');
  const m={indicatorId:o.indicatorId,sourceId:s.catalogId,seriesCode:o.seriesCode,methodologyId:o.methodologyId,scopeKey:o.scopeKey};
  map.set(canonical(m),m);
 }
 return [...map.entries()].sort(([a],[b])=>a<b?-1:a>b?1:0).map(([,m])=>m);
}
async function validateBundle(bundle){
 const {evidenceContext}=await import('../../data/evidence-contracts.js');
 const {compileVersionedEvidence}=await import('../../data/evidence-version-router.js');
 const c=evidenceContext(),indicators=Object.fromEntries(Object.entries(c.indicators).map(([id,v])=>[id,{...v,comparisonSeries:[]}]));
 for(const {indicatorId,...m} of mappings(bundle)){ok(indicators[indicatorId],'Unknown indicator');indicators[indicatorId].comparisonSeries.push(m)}
 const p=compileVersionedEvidence(bundle,{...c,indicators});
 ok(p.valid,'Formal evidence contract rejected: '+JSON.stringify(p.issues.slice(0,5)));
 ok(rows(p).length===rows(bundle).length&&p.sources.length===bundle.sources.length&&p.citations.length===bundle.citations.length&&p.claims.length===bundle.claims.length,'Nonpublished evidence in active snapshot');
 ok(bundle.claims.length===0&&bundle.sources.every(s=>s.catalogId==='S1'),'v1 supports only WDI observations, not claims or other providers');
 return p;
}
function stableReview(a){
 const {checkedAtUtc,...stable}=a;return stable;
}
function idsFor(inspection,selection){
 const approved=new Set(inspection.candidateIds);
 const ids=selection==='ALL_APPROVED_CANDIDATES'?[...approved]:typeof selection==='string'?selection.split(/[,\s]+/).filter(Boolean):selection;
 ok(Array.isArray(ids)&&ids.length>0&&ids.length<=715&&new Set(ids).size===ids.length,'Select unique nonempty candidate IDs (max 715)');
 ok(ids.every(id=>approved.has(id)),'Every selected row must have a current approve_candidate decision');
 return ids.slice().sort();
}
const aiReview=()=>false;
const reviewTime=r=>aiReview(r)?r.reviewedAt:r.approvedAt;
const reviewLabel=r=>r.reviewerLogin;
function released(record,review,note,day){
 return {...structuredClone(record),publicationStatus:'published',review:{reviewer:reviewLabel(review),reviewedAt:date(reviewTime(review)),evidenceNote:note},publishedAt:day};
}
function validateReviewBinding(valid,review){
 const {model,packet,inspection,report}=valid;
 ok(review.kind==='github-pr-review'&&review.repository===REPO&&goodId(review.pullRequest)&&validSha(review.baseSha)&&validSha(review.headSha)&&goodId(review.reviewId)&&goodId(review.reviewerId)&&typeof review.packetPath==='string'&&/^review-submissions\/[A-Za-z0-9][A-Za-z0-9._-]{0,159}\.json$/.test(review.packetPath),'Invalid review binding');
 ok(sameLogin(review.reviewerLogin,packet.reviewerLogin)&&!sameLogin(review.reviewerLogin,review.prSubmitter)&&!sameLogin(review.reviewerLogin,model.source.editor)&&isReviewerPermission(review.reviewerPermission),'Independent reviewer binding required');
 ok(Date.parse(review.approvedAt)>=Date.parse(inspection.lastRecordedAtUtc)&&report.packetSha256.length===64,'Review timestamp not valid');
}
async function previousRetrieval(source){
 const {listWdiBatches}=await import('../../data/repositories/staging.js');
 for(const entry of listWdiBatches()){
  const bytes=fs.readFileSync(path.join(root,'data/imports',entry.folder,'manifest.json'));
  ok(sha256(bytes)===entry.manifestSha256,'Previous source manifest hash mismatch');
  const m=JSON.parse(bytes);
  if(m.sourceVersion===source.version)return m.retrievedAtUtc||m.retrievedAt+'T00:00:00.000Z';
 }
 throw Error('Previous source has no pinned registered batch');
}
async function promotionPlan({previous,activeId,valid,review,selection,publicationDate,reason}){
 validateReviewBinding(valid,review);
 ok(typeof reason==='string'&&reason.trim()===reason&&reason.length>=8&&reason.length<=500,'Reason must be 8–500 characters');assertPublicText(reason);
 ok(/^\d{4}-\d\d-\d\d$/.test(publicationDate)&&date(publicationDate)===publicationDate&&publicationDate>=date(reviewTime(review)),'Invalid publication date');
 const ids=idsFor(valid.inspection,selection),bundle=structuredClone(previous),diff=[];
 // AI policy is intentionally limited to the entire fixed genesis pilot. Uncertain/fail blocks all automatic promotion.
 if(aiReview(review))ok(activeId===null&&rows(previous).length===0&&ids.length===13&&valid.task.rows.length===13&&ids.every(id=>valid.task.rows.some(r=>r.observationId===id)),'AI policy requires all 13 pilot records and GENESIS; no partial/revision release');
 const model=valid.model,source= model.source,sourceEvent=valid.inspection.sourceEvent;
 const priorTimes=new Map();
 ok(sourceEvent?.decision==='confirm_source','Source not confirmed');
 let activeSource=bundle.sources.find(s=>s.id===source.id);
 if(!activeSource){activeSource=released(source,review,sourceEvent.note,publicationDate);bundle.sources.push(activeSource)}
 else {
  // A source ID identifies one immutable original snapshot. Never rewrite its historic approval.
  const stripped=({publicationStatus,review,publishedAt,...rest})=>rest;
  ok(equal(stripped(activeSource),stripped(source)),'Existing source snapshot differs');
 }
 for(const id of ids){
  const q=model.quality(id),o=q.observation,event=valid.inspection.latest(id);
  ok(q.grade==='A'&&!q.missing&&q.crosschecked&&event?.decision==='approve_candidate','Unqualified row');
  ok(!rows(bundle).some(r=>r.id===id),'Observation already active: '+id);
  const matches=rows(bundle).filter(r=>revisionKey(r)===revisionKey(o));
  ok(matches.length<=1,'Ambiguous active observation');
  const prior=matches[0];
  if(prior){
   const ps=bundle.sources.find(s=>s.id===prior.sourceRef);
   ok(ps&&scope(prior)===scope(o)&&source.releaseDate>=ps.releaseDate&&source.retrievedAt>=ps.retrievedAt&&source.id!==ps.id,'Revision changes scope or downgrades source: '+id);
   if(!priorTimes.has(ps.id))priorTimes.set(ps.id,await previousRetrieval(ps));
   ok(Date.parse(model.retrievedAtUtc)>Date.parse(priorTimes.get(ps.id)),'Revision must use a strictly later pinned retrieval: '+id);

   ok(!bundle.claims.some(c=>c.observationIds.includes(prior.id)),'Revision would invalidate active claim');
   bundle.observations[prior.status]=bundle.observations[prior.status].filter(r=>r.id!==prior.id);
   bundle.citations=bundle.citations.filter(c=>!prior.citationIds.includes(c.id));
  }
  ok(o.citationIds.length===1&&o.citationIds[0]===q.citation.id,'Unexpected citation count');
  bundle.citations.push(released(q.citation,review,event.note,publicationDate));
  bundle.observations[o.status].push(released(o,review,event.note,publicationDate));
  diff.push({id,replaces:prior?.id||null,economyId:o.economyId,indicatorId:o.indicatorId,year:o.year,status:o.status,value:o.value,previousValue:prior?.value??null,sourceRef:o.sourceRef});
 }
 bundle.sources=sorted(bundle.sources.filter(s=>bundle.citations.some(c=>c.sourceRef===s.id)));
 bundle.citations=sorted(bundle.citations);for(const mode of MODES)bundle.observations[mode]=sorted(bundle.observations[mode]);
 await validateBundle(bundle);
 const plan={policy:aiReview(review)?AI_POLICY:POLICY,kind:'promote',baseSha:review.baseSha,previousReleaseId:activeId,previousSnapshotSha256:hash(previous),publicationDate,reason,review,batchId:model.key.batchId,manifestSha256:model.key.manifestSha256,packetSha256:valid.report.packetSha256,selectedIds:ids,changes:diff,comparisonMappings:mappings(bundle),snapshotSha256:hash(bundle),counts:counts(bundle)};
 return {plan,bundle,planSha256:hash(plan)};
}
function counts(bundle){return Object.fromEntries(MODES.map(m=>[m,bundle.observations[m].length]))}
async function rollbackPlan({previous,activeId,target,targetId,baseSha,prNumber,publicationDate,reason}){
 ok(activeId&&activeId!==targetId&&hash(previous)!==hash(target),'Rollback requires a different historic snapshot');
 ok(validSha(baseSha)&&goodId(prNumber)&&typeof reason==='string'&&reason===reason.trim()&&reason.length>=8&&reason.length<=500,'Invalid rollback request');assertPublicText(reason);
 ok(/^\d{4}-\d\d-\d\d$/.test(publicationDate)&&date(publicationDate)===publicationDate,'Invalid rollback date');
 await validateBundle(target);
 const plan={policy:POLICY,kind:'rollback',baseSha,previousReleaseId:activeId,previousSnapshotSha256:hash(previous),publicationDate,reason,authorizationPR:prNumber,targetReleaseId:targetId,removedIds:rows(previous).filter(o=>!rows(target).some(t=>t.id===o.id)).map(o=>o.id).sort(),restoredIds:rows(target).filter(o=>!rows(previous).some(t=>t.id===o.id)).map(o=>o.id).sort(),comparisonMappings:mappings(target),snapshotSha256:hash(target),counts:counts(target)};
 return {plan,bundle:target,planSha256:hash(plan)};
}
const phrase=p=>p.plan.policy===AI_POLICY?'AI POLICY CANDIDATE '+p.planSha256:'AUTHORIZE WDI '+(p.plan.kind==='rollback'?'ROLLBACK ':'PUBLICATION ')+p.planSha256;
function authPR(p){return p.kind==='promote'?p.review.pullRequest:p.authorizationPR}
function checkReceipt(result,auth){
 const p=result.plan;
 ok(auth?.kind==='github-maintainer-comment'&&goodId(auth.commentId)&&goodId(auth.userId)&&typeof auth.login==='string'&&isAuthorizerPermission(auth.permission)&&auth.prNumber===authPR(p)&&auth.body===phrase(result)&&date(auth.authorizedAt)===p.publicationDate,'Invalid release authorization receipt');
 if(p.kind==='promote')ok(auth.userId!==p.review.reviewerId&&!sameLogin(auth.login,p.review.reviewerLogin)&&Date.parse(auth.authorizedAt)>=Date.parse(p.review.approvedAt),'Non-independent release authorization');
}
const releaseId=(result,auth)=>'release-'+hash({planSha256:result.planSha256,authorization:auth}).slice(0,24);
function transaction(result,auth,packetBytes){
 checkReceipt(result,auth);
 return {id:releaseId(result,auth),plan:result.plan,planSha256:result.planSha256,authorization:auth,packetBase64:packetBytes?packetBytes.toString('base64'):null};
}
async function replay(ledger,now=new Date(),{aiRegistry}={}){
 ok(ledger?.schemaVersion==='1.0.0'&&Array.isArray(ledger.transactions)&&ledger.transactions.length<=1000&&Buffer.byteLength(json(ledger))<=32*1024*1024,'Invalid or oversized release ledger (32 MiB limit)');
 let previous=empty(),activeId=null;const history=new Map([[null,previous]]);
 for(const t of ledger.transactions){
  const p=t.plan;ok((p?.policy===POLICY)&&p.previousReleaseId===activeId&&p.previousSnapshotSha256===hash(previous)&&p.publicationDate<=date(now),'Invalid transaction chain');
  let fresh;
  if(p.kind==='promote'){
   ok(typeof t.packetBase64==='string'&&t.packetBase64.length<=6*1024*1024,'Missing archived packet');
   const bytes=Buffer.from(t.packetBase64,'base64');
   ok(bytes.toString('base64')===t.packetBase64&&gitBlobSha(bytes)===p.review.packetGitBlobSha,'Archived packet blob mismatch');
   const valid=await validatePacket(bytes,new Date(p.review.approvedAt));
   ok((p.policy===AI_POLICY)===aiReview(p.review),'Review kind and release policy mismatch');
   fresh=await promotionPlan({previous,activeId,valid,review:p.review,selection:p.selectedIds,publicationDate:p.publicationDate,reason:p.reason});
  }else if(p.kind==='rollback'){
   ok(t.packetBase64===null&&history.has(p.targetReleaseId),'Rollback target is not historic');
   fresh=await rollbackPlan({previous,activeId,target:history.get(p.targetReleaseId),targetId:p.targetReleaseId,baseSha:p.baseSha,prNumber:p.authorizationPR,publicationDate:p.publicationDate,reason:p.reason});
  }else throw Error('Unknown transaction kind');
  checkReceipt(fresh,t.authorization);
  ok(equal(fresh.plan,p)&&fresh.planSha256===t.planSha256&&t.id===releaseId(fresh,t.authorization)&&!history.has(t.id),'Release ledger plan or hash mismatch');
  previous=fresh.bundle;activeId=t.id;history.set(activeId,previous);
 }
 return {bundle:previous,activeId,history,ledger};
}
function generated(state){
 const {bundle,activeId,ledger}=state,latest=ledger.transactions.at(-1),out={};
 out['data/publication-ledger.json']=json(ledger);
 out['data/evidence-registry.js']='// Generated from formal publication ledger. Do not edit manually.\nconst EVIDENCE_REGISTRY = Object.freeze('+json({sources:bundle.sources,citations:bundle.citations,claims:bundle.claims}).trim()+');\nexport { EVIDENCE_REGISTRY };\n';
 for(const mode of MODES){const key=mode.toUpperCase()+'_OBSERVATIONS';out['data/partitions/published/'+mode+'.js']='// Generated from formal publication ledger. Do not edit manually.\nconst '+key+' = Object.freeze('+json(bundle.observations[mode]).trim()+');\nexport { '+key+' };\n'}
 const releasedByBatch={};
 for(const o of rows(bundle)){const s=bundle.sources.find(s=>s.id===o.sourceRef);const matching=ledger.transactions.find(t=>t.plan.kind==='promote'&&t.plan.review&&t.plan.selectedIds.includes(o.id)&&t.plan.changes.some(ch=>ch.sourceRef===s.id&&ch.id===o.id));if(matching)releasedByBatch[matching.plan.batchId]=(releasedByBatch[matching.plan.batchId]||0)+1}
 out['data/publication-state.js']='// Generated from formal publication ledger; only active metadata, not staging or archives.\nconst PUBLICATION_STATE = Object.freeze('+json({activeReleaseId:activeId,publicationDate:latest?.plan.publicationDate||null,kind:latest?.plan.kind||null,snapshotSha256:hash(bundle),counts:counts(bundle),releasedByBatch}).trim()+');\nconst PUBLICATION_MAPPINGS = Object.freeze('+json(mappings(bundle)).trim()+');\nexport { PUBLICATION_STATE, PUBLICATION_MAPPINGS };\n';
 return out;
}

module.exports={...require('../../scripts/publication/pipeline'),promotionPlan,rollbackPlan,phrase,transaction,replay,generated};
