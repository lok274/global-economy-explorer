// Stage 59: exact WDI pilot citations and dimensional cross-checks, not a new publication policy.
const {hash}=require('./pipeline'),{requireOk:ok}=require('../review/packet');
const acquisition=require('./source-acquisition'),qualification=require('./evidence-qualification'),machine=require('./machine-engine'),quality=require('./machine-quality'),policy=require('./machine-policy'),transport=require('./source-acquisition-transport');
const CODE='NY.GDP.MKTP.CD',YEAR=2024,ID='wdi-pilot-source-proof-1';
const eq=(a,b)=>hash(a)===hash(b),count=a=>Object.fromEntries([...new Set(a)].sort().map(k=>[k,a.filter(v=>v===k).length]));
const STATUS_DOC=policy.STATUS_DOCUMENT;
const DIMENSIONS_DOC='https://datahelpdesk.worldbank.org/knowledgebase/articles/1886686-advanced-data-api-queries';
async function context(){
 const base=await acquisition.plan('pilot'),{evidence,audit}=await machine.registered(base.batchId,'pilot');
 const rows=evidence.rows.slice().sort((a,b)=>a.economyId.localeCompare(b.economyId,'en'));
 ok(rows.length===13&&new Set(rows.map(r=>r.economyId)).size===13&&rows.every(r=>r.seriesCode===CODE&&r.year===YEAR&&/^[A-Z]{3}$/.test(r.economyId)),'Unexpected GDP pilot selection');
 const requests=[base.requests[0],...rows.map(r=>{
  const url='https://api.worldbank.org/v2/country/'+r.economyId+'/indicator/'+CODE+'?source=2&date='+YEAR+'&format=json&footnote=y';
  ok(r.citation.url===url,'Registered direct citation mismatch');
  return {id:'citation:'+r.economyId,kind:'json',url,expectedSha256:null};
 }),{id:'dimensions',kind:'json',url:'https://api.worldbank.org/v2/sources/2/country/'+rows.map(r=>r.economyId).join(';')+'/series/'+CODE+'/time/YR'+YEAR+'/data?format=json&per_page=50',expectedSha256:null},base.requests.at(-1)];
 const body={kind:'gese-source-proof-plan',format:1,policy:ID,selection:'pilot',batchId:base.batchId,manifestSha256:base.manifestSha256,sourceVersion:base.sourceVersion,sourceLastUpdated:base.sourceLastUpdated,machineAuditSha256:audit.auditSha256,statusDocument:STATUS_DOC,dimensionsDocument:DIMENSIONS_DOC,requests,limits:transport.POLICY,publicationAllowed:false};
 return {plan:{...body,planSha256:hash(body)},rows,audit,evidence};
}
async function plan(){return (await context()).plan}
function direct(doc,row,plan){
 try{
  ok(doc?.[0]&&Number(doc[0].page)===1&&doc[1]?.length===1,'Direct citation must contain exactly one row');
  const {record,pointer}=quality.uniqueRecord(doc,{code:CODE},{id:row.observationId,economyId:row.economyId,year:YEAR},plan);
  const recordSha256=hash(record);
  return {recordSha256,jsonPointer:pointer,sourceStatus:record.obs_status,match:recordSha256===row.primary.recordSha256&&record.value===row.primary.value&&record.obs_status===row.primary.obsStatus&&Object.hasOwn(record,'footnote')&&record.footnote===row.primary.footnote};
 }catch{return null}
}
function dimensions(doc,rows,plan){
 // Only the documented data endpoint's exact dimension identifiers and values; never infer observation status.
 if(!doc||Number(doc.page)!==1||Number(doc.pages)!==1||Number(doc.total)!==rows.length||doc.lastupdated!==plan.sourceLastUpdated||doc.source?.id!=='2'||!Array.isArray(doc.source.data)||doc.source.data.length!==rows.length)return null;
 const result=new Map(),expected=new Map(rows.map(r=>[r.economyId,r]));
 for(const [i,r] of doc.source.data.entries()){
  if(!Array.isArray(r?.variable)||r.variable.length!==3||!(r.value===null||typeof r.value==='number'&&Number.isFinite(r.value)))return null;
  const d=new Map(r.variable.map(x=>[x?.concept,x?.id])),id=d.get('Country');
  if(d.size!==3||!expected.has(id)||result.has(id)||d.get('Series')!==CODE||d.get('Time')!=='YR'+YEAR)return null;
  result.set(id,{recordSha256:hash(r),jsonPointer:'/source/data/'+i,match:r.value===expected.get(id).primary.value});
 }
 return result;
}
function status(value,flag,exact){
 if(!exact)return 'unverified-source-row';
 if(value===null)return 'missing';
 if(typeof value!=='number'||!Number.isFinite(value))return 'unverified-source-row';
 if(flag==='F')return 'explicit-forecast';
 if(flag==='')return 'source-published-status-unspecified';
 return 'unrecognized-source-status';
}
const refs=(products,keys)=>Object.fromEntries(keys.filter(k=>products?.references?.[k]).map(k=>[k,products.references[k]]));
function candidates(q,product,documents,country,exact){
 const rights=exact&&q.licenseDeclarationQualified&&q.attributionCorroborated&&q.currentLicenseTermsRecognized;
 const period=exact&&q.seriesScopeState==='annual-unit-and-reference-range-corroborated'&&q.countryPeriod.state==='country-period-context-corroborated';
 return {
  rights:{key:q.rightsKey,state:rights?'exact-key-license-context-bound':'license-context-unresolved',formalProofSha256:q.rightsProofSha256,
   evidence:rights?{seriesCaptureSha256:product.captureSha256,seriesMetadataSha256:product.frozenMetadataSha256,metadataFields:refs(product,['Dataset','IndicatorName','Source','License_Type','License_URL']),documents:documents.filter(d=>['dataset-terms','data-licenses'].includes(d.id)).map(d=>({id:d.id,url:d.url,sha256:d.captureSha256}))}:null,
   requirement:'Version-specific redistribution permission and original attribution; distributor license context alone is not formal permission.'},
  scope:{key:q.scopeKey,state:period?'exact-key-period-context-bound':exact?q.countryPeriod.state:'source-row-unbound',formalProofSha256:q.scopeProofSha256,
   evidence:period?{seriesCaptureSha256:product.captureSha256,metadataFields:refs(product,['Periodicity','Unitofmeasure','Referenceperiod']),countryCaptureSha256:country?.sha256??null,period:q.countryPeriod.expected,noteSha256:q.countryPeriod.noteSha256,documents:documents.filter(d=>d.id==='periods').map(d=>({id:d.id,url:d.url,sha256:d.captureSha256,articleSha256:d.articleSha256}))}:null,
   requirement:'Exact period and economic scope proof; fiscal and aggregate rules remain restricted by publication policy.'}
 };
}
async function build(ctx,input,captures,capturedAtUtc){
 const {plan,rows,audit}=ctx;
 ok(typeof capturedAtUtc==='string'&&Number.isFinite(Date.parse(capturedAtUtc))&&new Date(capturedAtUtc).toISOString()===capturedAtUtc,'Invalid capture timestamp');
 // Recompute all Stage 57/58 evidence from captured bytes, never accept a prior report or caller verdict.
 const q=await qualification.qualify(input,'pilot');
 ok(q.batchId===plan.batchId&&q.manifestSha256===plan.manifestSha256&&q.machineAuditSha256===audit.auditSha256,'Qualification binding mismatch');
 ok(Array.isArray(captures)&&captures.length===plan.requests.length,'Incomplete pilot captures');
 let total=0;const caps=new Map(),endpoints=[];
 for(const [i,req] of plan.requests.entries()){
  const c=captures[i],decoded=transport.decode(req,c);total+=c.byteLength;ok(total<=transport.POLICY.maxTotalBytes,'Pilot capture total exceeds limit');
  caps.set(req.id,{c,doc:decoded?.doc??null});
  endpoints.push({id:req.id,code:c.code,sha256:c.sha256,expectedSha256:req.expectedSha256});
 }
 const anchors=['source-before','source-after'].every(id=>{const ep=endpoints.find(e=>e.id===id);return ep.code==='OK'&&ep.sha256===ep.expectedSha256});
 const dim=dimensions(caps.get('dimensions').doc,rows,plan),qrows=new Map(q.rows.map(r=>[r.id,r])),aRows=new Map(audit.rows.map(r=>[r.id,r])),country=input.captures.find(c=>c.id==='country'),product=q.series.find(s=>s.code===CODE);
 const reportRows=rows.map(r=>{
  const id=r.observationId,qr=qrows.get(id),a=aRows.get(id),c=caps.get('citation:'+r.economyId),d=direct(c.doc,r,plan),v=dim?.get(r.economyId)??null;
  ok(qr&&a&&qr.rawRecordSha256===r.primary.recordSha256&&qr.citationSha256===r.citation.sha256,'Row proof identity mismatch');
  const exact=anchors&&qr.exactFrozenBinding&&d?.match===true&&v?.match===true;
  const classification=status(r.primary.value,r.primary.obsStatus,exact),proof=candidates(qr,product,q.documentEvidence,country,exact);
  const blockers=[...qr.blockers];
  if(!anchors)blockers.push('direct-source-version-unconfirmed');
  if(d?.match!==true)blockers.push('direct-citation-not-exact');
  if(v?.match!==true)blockers.push('dimensional-value-not-exact');
  if(!qr.exactFrozenBinding)blockers.push('prior-qualification-not-exact');
  const eligible=exact&&qr.eligible&&a.eligible&&classification==='explicit-forecast'&&blockers.length===0;
  return {id,economyId:r.economyId,year:YEAR,seriesCode:CODE,citationUrl:r.citation.url,citationSha256:r.citation.sha256,rawRecordSha256:a.rawRecordSha256,secondRecordSha256:a.secondRecordSha256,observationSha256:a.observationSha256,
   directCaptureSha256:c.c.sha256,direct:d,dimensionalCaptureSha256:caps.get('dimensions').c.sha256,dimensions:v,exact,classification,formalClassification:a.classification,...proof,eligible,blockers:[...new Set(blockers)]};
 });
 // Deduplicate series-level registration work, never assume that shared rights imply exact row scope.
 const queue={rights:[...new Set(reportRows.filter(r=>r.rights.formalProofSha256===null||r.blockers.includes('source-rights-evidence-not-pinned')).map(r=>r.rights.key))].sort().map(key=>({key,rows:reportRows.filter(r=>r.rights.key===key).map(r=>r.id),states:[...new Set(reportRows.filter(r=>r.rights.key===key).map(r=>r.rights.state))].sort()})),scope:reportRows.filter(r=>r.scope.formalProofSha256===null).map(r=>({key:r.scope.key,id:r.id,state:r.scope.state})),status:reportRows.filter(r=>r.formalClassification==='unspecified').map(r=>({id:r.id,state:r.classification}))};
 const summary={selected:reportRows.length,endpoints:endpoints.length,successfulEndpoints:endpoints.filter(e=>e.code==='OK').length,directExact:reportRows.filter(r=>r.direct?.match).length,dimensionalExact:reportRows.filter(r=>r.dimensions?.match).length,exactRows:reportRows.filter(r=>r.exact).length,statusCounts:count(reportRows.map(r=>r.classification)),rightsContextBound:reportRows.filter(r=>r.rights.state==='exact-key-license-context-bound').length,periodContextBound:reportRows.filter(r=>r.scope.state==='exact-key-period-context-bound').length,rightsRequests:queue.rights.length,scopeRequests:queue.scope.length,statusRequests:queue.status.length,eligible:reportRows.filter(r=>r.eligible).length};
 const body={kind:'gese-source-proof-report',format:1,policy:ID,planSha256:plan.planSha256,qualificationSha256:q.reportSha256,registrySha256:q.registrySha256,sourceVersion:plan.sourceVersion,sourceAnchors:{match:anchors,before:endpoints[0].sha256,after:endpoints.at(-1).sha256},summary,endpoints,rows:reportRows,queue,blockerCounts:count(reportRows.flatMap(r=>r.blockers)),selectionReady:reportRows.every(r=>r.eligible),publicationAllowed:false,deploymentAllowed:false};
 const report={...body,reportSha256:hash(body)};
 const bundle={kind:'gese-source-proof-bundle',format:1,plan,capturedAtUtc,provenance:'local-https-capture-offline-replay-is-not-origin-authentication',acquisition:input,captures,report,publicationAllowed:false,deploymentAllowed:false};
 return {...bundle,bundleSha256:hash(bundle)};
}
async function acquire(input,options={}){
 const ctx=await context();await qualification.qualify(input,'pilot'); // validate before any network request
 const capturedAtUtc=new Date().toISOString(),captures=await transport.capture(ctx.plan.requests,options);
 return build(ctx,input,captures,capturedAtUtc);
}
async function verify(bundle){
 ok(bundle?.kind==='gese-source-proof-bundle'&&bundle.format===1,'Invalid source proof bundle');
 const ctx=await context();ok(eq(bundle.plan,ctx.plan),'Source proof plan stale or tampered');
 const rebuilt=await build(ctx,bundle.acquisition,bundle.captures,bundle.capturedAtUtc);
 ok(eq(bundle,rebuilt),'Source proof bundle stale, tampered, or incomplete');return rebuilt;
}
module.exports={plan,acquire,verify,status,direct,dimensions,candidates};
