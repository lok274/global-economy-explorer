// Stage 63: bounded 2024 research expansion diagnostics. No policy installer, public export or publication.
const {hash}=require('./pipeline'),p=require('./pipeline'),{requireOk:ok}=require('../review/packet');
const acquisition=require('./source-acquisition'),qualification=require('./evidence-qualification'),machine=require('./machine-engine'),reference=require('./reference-engine'),proof=require('./source-proof'),transport=require('./source-acquisition-transport'),io=require('./private-candidate');
const registry=require('./evidence-qualification-registry.json');
const YEAR=2024,POLICY='wdi-expansion-qualification-1';
const CODES=Object.freeze(['FP.CPI.TOTL.ZG','NV.SRV.TOTL.ZS','NY.GDP.MKTP.CD','NY.GDP.MKTP.KD.ZG','SL.UEM.TOTL.ZS']);
const COUNTRIES=Object.freeze(['BRA','CHN','DEU','EUU','HKG','IDN','IND','JPN','MEX','SAU','SGP','USA','ZAF']);
const same=(a,b)=>hash(a)===hash(b),count=values=>Object.fromEntries([...new Set(values)].sort().map(k=>[k,values.filter(v=>v===k).length]));
async function context(){
 const base=await acquisition.plan('all'),{evidence,audit}=await machine.registered(base.batchId,'all');
 const rows=evidence.rows.filter(r=>r.year===YEAR).sort((a,b)=>a.seriesCode.localeCompare(b.seriesCode,'en')||a.economyId.localeCompare(b.economyId,'en'));
 ok(rows.length===65&&new Set(rows.map(r=>r.observationId)).size===65&&CODES.every(code=>same(rows.filter(r=>r.seriesCode===code).map(r=>r.economyId),COUNTRIES)),'Exact expansion population changed');
 ok(base.batchId===registry.batchId&&base.manifestSha256===registry.manifestSha256&&base.sourceVersion===registry.sourceVersion,'Expansion source registration changed');
 const state=await reference.verifyGate(),legacy=await p.verifyReleaseGate(),active=reference.projection(state).rows.map(r=>r.id).sort();
 ok(active.every(id=>rows.some(r=>r.observationId===id)),'Reference lane outside expansion population');
 const requests=[base.requests[0]];
 const req=(id,url)=>({id,kind:'json',url,expectedSha256:null});
 for(const code of CODES){
  const joined=COUNTRIES.join(';');
  requests.push(req('observations:'+code,'https://api.worldbank.org/v2/country/'+joined+'/indicator/'+code+'?source=2&date='+YEAR+'&format=json&footnote=y&per_page=50'),
   req('dimensions:'+code,'https://api.worldbank.org/v2/sources/2/country/'+joined+'/series/'+code+'/time/YR'+YEAR+'/data?format=json&per_page=50'));
  requests.push(base.requests.find(r=>r.id==='series:'+code));
 }
 for(const id of ['country','dataset-terms','data-licenses','periods'])requests.push(base.requests.find(r=>r.id===id));
 requests.push(base.requests.at(-1));
 ok(requests.every(Boolean)&&requests.length===21,'Unexpected expansion request plan');
 const body={kind:'gese-expansion-plan',format:1,policy:POLICY,year:YEAR,batchId:base.batchId,manifestSha256:base.manifestSha256,sourceVersion:base.sourceVersion,sourceLastUpdated:base.sourceLastUpdated,machineAuditSha256:audit.auditSha256,qualificationRegistrySha256:hash(registry),
  referenceLedgerSha256:hash(state.ledger),referenceReleaseId:state.activeId,previouslyPublishedIds:active,legacyLedgerSha256:hash(legacy.ledger),requests,limits:transport.POLICY,publicationAllowed:false};
 return {plan:{...body,planSha256:hash(body)},rows};
}
async function plan(){return (await context()).plan}
// The entire envelope must be exact before any row can be used. Record mismatches remain per-row.
function observations(doc,rows,plan,code){
 if(!Array.isArray(doc)||doc.length!==2||Number(doc[0]?.page)!==1||Number(doc[0]?.pages)!==1||Number(doc[0]?.total)!==rows.length||doc[0]?.sourceid!=='2'||doc[0]?.lastupdated!==plan.sourceLastUpdated||!Array.isArray(doc[1])||doc[1].length!==rows.length)return null;
 const expected=new Map(rows.map(r=>[r.economyId,r])),out=new Map();
 for(const [i,r] of doc[1].entries()){
  const id=r?.countryiso3code,e=expected.get(id);
  if(!e||out.has(id)||r.indicator?.id!==code||r.date!==String(YEAR)||typeof r.obs_status!=='string'||!Object.hasOwn(r,'footnote')||!(r.value===null||typeof r.value==='number'&&Number.isFinite(r.value)))return null;
  const recordSha256=hash(r);out.set(id,{jsonPointer:'/1/'+i,recordSha256,match:recordSha256===e.primary.recordSha256&&r.value===e.primary.value&&r.obs_status===e.primary.obsStatus&&r.footnote===e.primary.footnote});
 }
 return out;
}
function dimensions(doc,rows,plan,code){
 if(!doc||Number(doc.page)!==1||Number(doc.pages)!==1||Number(doc.total)!==rows.length||doc.lastupdated!==plan.sourceLastUpdated||doc.source?.id!=='2'||!Array.isArray(doc.source.data)||doc.source.data.length!==rows.length)return null;
 const expected=new Map(rows.map(r=>[r.economyId,r])),out=new Map();
 for(const [i,r] of doc.source.data.entries()){
  if(!Array.isArray(r?.variable)||r.variable.length!==3||!(r.value===null||typeof r.value==='number'&&Number.isFinite(r.value)))return null;
  const d=new Map(r.variable.map(x=>[x?.concept,x?.id])),id=d.get('Country');
  if(d.size!==3||!expected.has(id)||out.has(id)||d.get('Series')!==code||d.get('Time')!=='YR'+YEAR)return null;
  out.set(id,{jsonPointer:'/source/data/'+i,recordSha256:hash(r),match:r.value===expected.get(id).primary.value});
 }
 return out;
}
function report(ctx,q,captures){
 const {plan,rows}=ctx;
 ok(q.selection==='all'&&q.batchId===plan.batchId&&q.manifestSha256===plan.manifestSha256&&q.sourceVersion===plan.sourceVersion&&q.machineAuditSha256===plan.machineAuditSha256&&q.registrySha256===plan.qualificationRegistrySha256,'Full source qualification binding mismatch');
 ok(Array.isArray(captures)&&captures.length===plan.requests.length,'Incomplete expansion captures');
 const cap=new Map();let total=0;
 for(const [i,req] of plan.requests.entries()){
  const c=captures[i],decoded=transport.decode(req,c);total+=c.byteLength;ok(total<=transport.POLICY.maxTotalBytes,'Expansion capture byte limit');cap.set(req.id,{c,decoded});
 }
 const match=(id,sha)=>cap.get(id)?.c.code==='OK'&&cap.get(id).c.sha256===sha;
 const anchors=['source-before','source-after'].every(id=>match(id,plan.requests.find(r=>r.id===id).expectedSha256));
 const terms=['dataset-terms','data-licenses'].every(id=>match(id,registry.documents[id].captureSha256));
 const countryExact=match('country',registry.country.captureSha256);
 const periods=match('periods',registry.documents.periods.captureSha256)||qualification.periodArticleSha(cap.get('periods').decoded?.bytes)===registry.documents.periods.articleSha256;
 const qrows=new Map(q.rows.map(r=>[r.id,r])),qseries=new Map(q.series.map(r=>[r.code,r]));
 const published=new Set(plan.previouslyPublishedIds),series=[];
 const countryDoc=cap.get('country').decoded?.doc;
 for(const code of CODES){
  const group=rows.filter(r=>r.seriesCode===code),o=observations(cap.get('observations:'+code).decoded?.doc,group,plan,code),d=dimensions(cap.get('dimensions:'+code).decoded?.doc,group,plan,code);
  const metadataExact=match('series:'+code,registry.series[code].captureSha256);
  const s=qseries.get(code);
  const field=qualification.readFields(cap.get('series:'+code).decoded?.doc,'Series',code);
  // Hash the limitations, but do not classify them or infer third-party redistribution rights.
  const rightsContext=Boolean(anchors&&metadataExact&&terms&&s?.licenseDeclared&&s.sourceAttributionCorroborated);
  const rr=group.map(r=>{
   const qr=qrows.get(r.observationId),a=o?.get(r.economyId)??null,b=d?.get(r.economyId)??null;
   ok(qr&&qr.rawRecordSha256===r.primary.recordSha256&&qr.citationSha256===r.citation.sha256,'Expansion row binding mismatch');
   const exact=anchors&&qr.exactFrozenBinding&&a?.match===true&&b?.match===true;
   const classification=proof.status(r.primary.value,r.primary.obsStatus,exact);
   const prior=published.has(r.observationId);
   const scope=exact&&countryExact&&periods?qr.countryPeriod.state:'exact-period-context-not-reproduced';
   const note=acquisition.metadataFields(countryDoc,'Country',r.economyId).find(f=>f.metatype==='SpecialNotes');
   const blockers=[];
   if(!exact)blockers.push('exact-source-row-not-reproduced');
   if(!rightsContext||!qr.currentLicenseTermsRecognized||!qr.licenseDeclarationQualified)blockers.push('license-attribution-context-not-reproduced');
   if(!metadataExact||qr.seriesScopeState!=='annual-unit-and-reference-range-corroborated')blockers.push('series-unit-context-not-reproduced');
   if(!prior){
    if(code!=='NY.GDP.MKTP.CD')blockers.push('series-specific-reference-policy-required');
    if(scope!=='country-period-context-corroborated')blockers.push(r.economyId==='EUU'?'aggregate-membership-and-overlap-proof-required':'exact-row-period-proof-required');
    blockers.push('reference-policy-scope-not-authorized');
   }
   if(classification==='missing')blockers.push('source-null-not-publishable');
   else if(classification!=='source-published-status-unspecified')blockers.push('source-status-not-reference-blank');
   return {id:r.observationId,economyId:r.economyId,seriesCode:code,year:YEAR,priorReference:prior,exact,classification,sourceStatus:r.primary.obsStatus,
    observation:a,dimension:b,rawRecordSha256:r.primary.recordSha256,citationSha256:r.citation.sha256,scopeKey:qr.scopeKey,rightsKey:qr.rightsKey,
    countryPeriodState:scope,countryNote:countryExact&&note?{captureSha256:cap.get('country').c.sha256,jsonPointer:note.jsonPointer,valueSha256:note.valueSha256}:null,
    rightsContext:rightsContext&&qr.licenseDeclarationQualified&&qr.currentLicenseTermsRecognized,formalEligible:false,newReferenceEligible:false,blockers};
  });
  series.push({code,metadataExact,rightsContext,limitationsSha256:metadataExact?field.Limitationsandexceptions?.sha256??null:null,rows:rr});
 }
 const all=series.flatMap(s=>s.rows),pending=all.filter(r=>!r.priorReference);
 const summary={selected:all.length,existingReferences:all.length-pending.length,expansionRows:pending.length,exactRows:all.filter(r=>r.exact).length,exactExpansionRows:pending.filter(r=>r.exact).length,
  qualifiedRightsContext:all.filter(r=>r.rightsContext).length,sourceStatusCounts:count(all.map(r=>r.classification)),periodContextCounts:count(all.map(r=>r.countryPeriodState)),newReferenceEligible:0,formalEligible:0,successfulEndpoints:captures.filter(c=>c.code==='OK').length,endpoints:captures.length};
 const queue={seriesPolicy:CODES.filter(code=>pending.some(r=>r.seriesCode===code&&code!=='NY.GDP.MKTP.CD')).map(code=>({code,ids:pending.filter(r=>r.seriesCode===code).map(r=>r.id)})),
  sourceRetry:all.filter(r=>!r.exact||!r.rightsContext).map(r=>r.id),period:pending.filter(r=>r.blockers.includes('exact-row-period-proof-required')).map(r=>({id:r.id,scopeKey:r.scopeKey})),
  aggregate:pending.filter(r=>r.blockers.includes('aggregate-membership-and-overlap-proof-required')).map(r=>({id:r.id,scopeKey:r.scopeKey})),status:pending.filter(r=>r.classification!=='source-published-status-unspecified').map(r=>({id:r.id,state:r.classification}))};
 const body={kind:'gese-expansion-report',format:1,policy:POLICY,planSha256:plan.planSha256,qualificationSha256:q.reportSha256,sourceAnchorsExact:anchors,termsExact:terms,countryMetadataExact:countryExact,periodDocumentRecognized:periods,summary,
  endpoints:captures.map(c=>({id:c.id,code:c.code,sha256:c.sha256})),series,queue,blockerCounts:count(pending.flatMap(r=>r.blockers)),publicationAllowed:false,deploymentAllowed:false};
 return {...body,reportSha256:hash(body)};
}
async function build(ctx,input,q,captures,capturedAtUtc){
 ok(typeof capturedAtUtc==='string'&&Number.isFinite(Date.parse(capturedAtUtc))&&new Date(capturedAtUtc).toISOString()===capturedAtUtc,'Invalid expansion timestamp');
 const body={kind:'gese-expansion-bundle',format:1,plan:ctx.plan,acquisition:input,captures,capturedAtUtc,provenance:'local-https-capture-offline-replay-is-not-origin-authentication',report:report(ctx,q,captures),publicationAllowed:false,deploymentAllowed:false};
 return {...body,bundleSha256:hash(body)};
}
async function qualify(input){ok(input?.plan?.selection==='all','Full Stage 57 acquisition required');return qualification.qualify(input,'all')}
async function acquire(input,options={}){
 const ctx=await context(),q=await qualify(input),capturedAtUtc=new Date().toISOString(),captures=await transport.capture(ctx.plan.requests,options);
 return build(ctx,input,q,captures,capturedAtUtc);
}
async function verify(bundle){
 ok(bundle?.kind==='gese-expansion-bundle'&&bundle.format===1,'Invalid expansion bundle');
 const ctx=await context();ok(same(bundle.plan,ctx.plan),'Expansion plan stale or tampered');
 const rebuilt=await build(ctx,bundle.acquisition,await qualify(bundle.acquisition),bundle.captures,bundle.capturedAtUtc);
 ok(same(bundle,rebuilt),'Expansion bundle stale, tampered or incomplete');return rebuilt;
}
async function main(){
 const [cmd,...args]=process.argv.slice(2);
 if(cmd==='--plan'&&!args.length){console.log(p.json(await plan()));return}
 let b;
 if(cmd==='--acquire'&&args.length===2){io.location(args[1]);b=await acquire(io.read(args[0]));io.write(args[1],b)}
 else if(cmd==='--verify'&&args.length===1)b=await verify(io.read(args[0]));
 else throw Error('Use --plan | --acquire FULL_ACQUISITION_JSON NEW_PRIVATE_JSON | --verify PRIVATE_JSON');
 console.log(p.json({status:'qualification-only-not-publication',summary:b.report.summary,blockerCounts:b.report.blockerCounts,bundleSha256:b.bundleSha256,publicationAllowed:false,deploymentAllowed:false}));
}
if(require.main===module)main().catch(e=>{console.error(e.message);process.exitCode=1});
module.exports={plan,acquire,verify,observations,dimensions};
