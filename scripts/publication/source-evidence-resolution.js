// Stage 56: offline deterministic evidence resolution. Product semantics are not row status.
// This code cannot create a publication transaction, grant rights, or modify registered inputs.
const path=require('node:path'),{root,hash}=require('./pipeline'),{requireOk:ok}=require('../review/packet');
const machine=require('./machine-engine'),quality=require('./machine-quality');
const catalog=require('./source-evidence-catalog.json');
const exact=(v,keys)=>v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k));
const compare=(a,b)=>a<b?-1:a>b?1:0;
const groups=values=>Object.fromEntries([...new Set(values)].sort(compare).map(k=>[k,values.filter(v=>v===k).length]));
const references=['status','terms','thirdParty'];
// Only the code-owned catalog and exact pinned indicator metadata can resolve a product class.
// No live web response, private report, user-provided flag, or fuzzy name match is authoritative.
function product(series,metadata){
 const rule=catalog.series[series.code];
 ok(metadata?.id===series.code&&metadata.source?.id===catalog.dataset&&metadata.sourceOrganization===series.organization&&typeof metadata.name==='string','Series identity mismatch');
 const match=rule&&rule.metadataSha256===series.metadataSha256&&metadata.name===rule.title&&rule.organizationMarkers.every(x=>metadata.sourceOrganization.includes(x));
 return {code:series.code,metadataSha256:series.metadataSha256,title:metadata.name,organization:metadata.sourceOrganization,
  productClass:match?rule.productClass:'unresolved-product',productEvidence:match?'exact-frozen-indicator-metadata':'no-matching-versioned-rule',
  referenceIds:[...references,...(match?rule.references:[])],
  rightsHint:match&&rule.references.includes('iloIndicator')?'current-indicator-license-reference':'general-terms-reference',
  scopeHint:match&&rule.references.includes('iloScope')?'annual-frequency-reference':'exact-period-source-required'};
}
async function report(selection){
 ok(['pilot','all'].includes(selection),'Use pilot or all');
 const {listWdiBatches}=await import('../../data/repositories/staging.js');
 const entry=listWdiBatches().at(-1),{evidence:e,audit}=await machine.registered(entry.id,selection);
 ok(e.manifestSha256===entry.manifestSha256,'Registered manifest mismatch');
 const base=path.join(root,'data/imports',entry.folder),manifest=quality.pinned(base,'manifest.json',entry.manifestSha256);
 const series=e.series.map(s=>{
  const raw=manifest.series.find(x=>x.code===s.code);
  ok(raw&&raw.metadataSha256===s.metadataSha256,'Metadata binding mismatch');
  const doc=quality.pinned(base,raw.metadataPath,raw.metadataSha256);
  ok(Array.isArray(doc)&&Array.isArray(doc[1])&&doc[1].length===1,'Ambiguous indicator metadata');
  return product(s,doc[1][0]);
 }).sort((a,b)=>compare(a.code,b.code));
 const products=new Map(series.map(s=>[s.code,s])),raws=new Map(e.rows.map(r=>[r.observationId,r]));
 const rows=audit.rows.map(a=>{
  const r=raws.get(a.id),s=products.get(r?.seriesCode);
  ok(s&&r.primary.recordSha256===a.rawRecordSha256,'Audit row binding mismatch');
  // Carry the authoritative Stage 55 decision unchanged; future exact proofs must enter its policy.
  const requirements=[];
  if(a.classification==='unspecified')requirements.push('exact-version-country-year-row-status');
  if(a.blockers.includes('source-rights-evidence-not-pinned'))requirements.push('version-matched-redistribution-and-attribution-document');
  if(a.blockers.includes('exact-period-scope-evidence-not-pinned'))requirements.push('exact-country-year-reference-period-unit-scope-document');
  if(a.blockers.includes('aggregate-not-supported-v1'))requirements.push('versioned-aggregate-membership-and-overlap-policy');
  if(a.blockers.includes('non-calendar-period-not-supported-v1'))requirements.push('versioned-non-calendar-period-policy');
  if(a.blockers.includes('footnote-evidence-unresolved'))requirements.push('matching-source-footnote');
  if(a.blockers.includes('source-version-after-not-pinned'))requirements.push('matching-source-version-after-retrieval');
  if(a.blockers.includes('pinned-evidence-mismatch')||a.blockers.includes('quality-or-second-retrieval-incomplete'))requirements.push('repeat-exact-source-quality-replay');
  return {id:a.id,seriesCode:r.seriesCode,economyId:r.economyId,year:r.year,sourceStatus:a.sourceStatus,classification:a.classification,
   rowStatusEvidence:a.classification==='missing'?'source-null':a.classification==='forecast'?'documented-api-F':'unresolved',
   productClass:s.productClass,metadataSha256:s.metadataSha256,rawRecordSha256:a.rawRecordSha256,secondRecordSha256:a.secondRecordSha256,
   observationSha256:a.observationSha256,citationSha256:a.citationSha256,rightsKey:a.rightsKey,scopeKey:a.scopeKey,
   rightsProofSha256:a.rightsProofSha256,scopeProofSha256:a.scopeProofSha256,eligible:a.eligible,blockers:a.blockers,requirements};
 });
 const counts={...audit.counts,productClassified:rows.filter(r=>r.productClass!=='unresolved-product').length,
  modeledSeries:rows.filter(r=>r.productClass==='ilo-modeled-estimate-series').length,
  rowStatusResolved:rows.filter(r=>['reported','estimate','forecast'].includes(r.classification)).length,
  rightsProven:rows.filter(r=>r.rightsProofSha256!==null&&!r.blockers.includes('source-rights-evidence-not-pinned')).length,
  scopeProven:rows.filter(r=>r.scopeProofSha256!==null&&!r.blockers.includes('exact-period-scope-evidence-not-pinned')).length};
 const body={kind:'gese-source-evidence-resolution',format:1,policy:catalog.id,catalogSha256:hash(catalog),selection,batchId:e.batchId,manifestSha256:e.manifestSha256,
  sourceVersion:e.sourceVersion,sourceMetadataSha256:e.sourceMetadataSha256,sourceMetadataAfterSha256:e.sourceMetadataAfterSha256,
  machineAuditSha256:audit.auditSha256,referenceProvenance:'public-documentary-notes-not-frozen-source-proofs',references:catalog.references,series,counts,
  productCounts:groups(rows.map(r=>r.productClass)),requirementCounts:groups(rows.flatMap(r=>r.requirements)),blockerCounts:groups(rows.flatMap(r=>r.blockers)),
  rows,publicationAllowed:false,deploymentAllowed:false};
 return {...body,reportSha256:hash(body)};
}
async function verify(value){
 ok(value?.kind==='gese-source-evidence-resolution'&&['pilot','all'].includes(value.selection),'Invalid source evidence report');
 const rebuilt=await report(value.selection);
 ok(exact(value,Object.keys(rebuilt))&&hash(value)===hash(rebuilt),'Source evidence report stale, tampered, or incomplete');
 return rebuilt;
}
module.exports={report,verify,product};
