// Stage 66: version-bound declaration evidence and a private release-readiness report.
// No grant importer, policy mutator, publishing command or browser consumer.
const {execFileSync}=require('node:child_process');
const p=require('./pipeline'),io=require('./private-candidate'),transport=require('./source-acquisition-transport');
const acquisition=require('./source-acquisition'),qualification=require('./evidence-qualification'),multi=require('./multi-reference-engine');
const {readFields}=qualification,{requireOk:ok}=require('../review/packet');
const reg=require('./series-rights-registry.json'),previous=require('./series-policy-registry.json'),docs=require('./evidence-qualification-registry.json');
const contracts=require('../../schemas/contracts/registry.json'),{BOUNDARY}=require('./source-published-policy');
const PIN='bb038c21882ec93b74f21cea9bdb87cdf2464fd87b5166f483c5a335eeea4876';
const KIND='gese-series-rights-bundle',POLICY=reg.id,hash=p.hash,same=(a,b)=>hash(a)===hash(b);
const codes=Object.keys(reg.series);
const digest=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const time=x=>typeof x==='string'&&Number.isFinite(Date.parse(x))&&new Date(x).toISOString()===x;
const count=xs=>Object.fromEntries([...new Set(xs)].sort().map(x=>[x,xs.filter(v=>v===x).length]));

async function context(){
 ok(hash(reg)===PIN&&reg.state==='qualification-only'&&hash(previous)===reg.priorPolicySha256&&
    hash(docs)===previous.qualificationRegistrySha256&&hash(contracts)===reg.contractRegistrySha256&&
    reg.sourceVersion===previous.sourceVersion&&reg.manifestSha256===previous.manifestSha256&&
    reg.referenceLedgerSha256===previous.referenceLedgerSha256&&reg.legacyLedgerSha256===previous.legacyLedgerSha256&&
    codes.length===2&&codes.every(code=>reg.series[code].rightsKey===previous.series[code].rightsKey&&
      previous.series[code].referenceRule==='reference-preview'&&reg.series[code].permissions.length===0),
    'Unregistered rights policy, contract or source');
 const lifecycle=await require('../contract-lifecycle').validateRegistry(contracts);
 ok(lifecycle.active==='2.0.0'&&lifecycle.states.get('3.0.0')==='draft','Stage 66 requires the registered draft contract');
 const base=await acquisition.plan('all');
 ok(base.sourceVersion===reg.sourceVersion&&base.manifestSha256===reg.manifestSha256,'Frozen source acquisition changed');
 const ids=['source-before',...codes.flatMap(c=>['series:'+c,'country-series:'+c,'license:'+c]),
  ...reg.terms,...reg.exceptionContext,'source-after'];
 const requests=ids.map(id=>{
  const r=base.requests.find(x=>x.id===id);ok(r,'Missing fixed source endpoint');
  const code=id.split(':')[1];
  const pin=id.startsWith('source-')?reg.sourceAnchorSha256:id.startsWith('series:')?docs.series[code].captureSha256:
   id.startsWith('country-series:')?previous.series[code].combinedMetadataSha256:docs.documents[id]?.captureSha256??null;
  return {...r,expectedSha256:pin};
 });
 const body={kind:'gese-series-rights-plan',format:1,policy:POLICY,registrySha256:PIN,
  stage65Base:reg.stage65Base,sourceVersion:reg.sourceVersion,manifestSha256:reg.manifestSha256,
  requests,limits:transport.POLICY,publicationAllowed:false,deploymentAllowed:false};
 return {...body,planSha256:hash(body)};
}
async function plan(){return context()}

// Decode and bind the entire capture set, including unsuccessful diagnostics.
function captureMap(plan,captures){
 ok(Array.isArray(captures)&&captures.length===plan.requests.length,'Incomplete rights captures');
 let total=0;
 return new Map(plan.requests.map((req,i)=>{
  const c=captures[i],decoded=transport.decode(req,c);
  total+=c.byteLength;ok(total<=transport.POLICY.maxTotalBytes,'Rights capture budget exceeded');
  return [req.id,{req,c,decoded,state:c.code==='OK'?(req.expectedSha256===null?'unregistered-document':
    req.expectedSha256===c.sha256?'exact-registered-bytes':'changed-bytes'):'unavailable'}];
 }));
}

// Exact public declaration fields are bound by original byte hash, series identity,
// field pointers, separate contributor attribution and statistical limitations.
function declaration(code,entry,combined){
 const product=docs.series[code],rule=previous.series[code];
 if(entry.state!=='exact-registered-bytes'||combined.state!=='exact-registered-bytes')return null;
 const fields=readFields(entry.decoded.doc,'Series',code),joint=readFields(combined.decoded.doc,'Series',code);
 const keys=['Dataset','IndicatorName','License_Type','License_URL','Source','Limitationsandexceptions','Periodicity','Unitofmeasure'];
 if(!keys.every(k=>fields[k]&&joint[k]&&fields[k].sha256===joint[k].sha256)||
  fields.Dataset.value!=='WB_WDI'||fields.IndicatorName.value!==product.indicatorName||
  fields.License_Type.value!==reg.license||fields.License_URL.value!==reg.licenseUrl||
  fields.Source.sha256!==product.sourceOrganizationSha256||fields.Limitationsandexceptions.sha256!==rule.limitationsSha256||
  fields.Periodicity.value!=='Annual'||fields.Unitofmeasure.value!=='%')return null;
 return {seriesCode:code,rightsKey:rule.rightsKey,sourceVersion:reg.sourceVersion,metadataSha256:entry.c.sha256,
  combinedMetadataSha256:combined.c.sha256,attributes:Object.fromEntries(keys.map(k=>[k,{
   seriesPointer:fields[k].pointer,combinedPointer:joint[k].pointer,valueSha256:fields[k].sha256
  }])),license:reg.license,licenseUrl:reg.licenseUrl,providerCategories:reg.series[code].providers};
}

async function build(candidate,pl,captures,capturedAtUtc){
 ok(time(capturedAtUtc),'Invalid rights capture timestamp');
 const rehearsal=await multi.verify(candidate,reg.stage65Base);
 ok(same(rehearsal.summary.counts,[5,15,5,15])&&rehearsal.summary.publishedReferences===5&&
    rehearsal.summary.unresolvedDrafts===10&&rehearsal.summary.snapshotRestored&&rehearsal.summary.publicHistoryUnchanged,
    'Complete Stage 65 rehearsal required');
 const cap=captureMap(pl,captures),old=rehearsal.source.expansion.acquisition;
 const oldMap=captureMap(pl,pl.requests.map(r=>{
  const i=old.plan.requests.findIndex(o=>o.id===r.id);
  ok(i>=0&&old.plan.requests[i].url===r.url,'Historical rights request changed');
  return old.captures[i];
 }));
 const anchorsExact=['source-before','source-after'].every(id=>cap.get(id).state==='exact-registered-bytes');
 const termsExact=reg.terms.every(id=>cap.get(id).state==='exact-registered-bytes');
 const oldAnchors= ['source-before','source-after',...reg.terms].every(id=>oldMap.get(id).state==='exact-registered-bytes');
 const prev=new Map(rehearsal.source.report.series.map(s=>[s.code,s]));
 const selected=rehearsal.source.preview.additions,observations=rehearsal.snapshot.observations.source_published;
 const all=selected.map(x=>x.id);
 ok(all.length===10&&new Set(all).size===10,'Incomplete rights cohort');
 const result=codes.map(code=>{
  const rule=reg.series[code],before=declaration(code,oldMap.get('series:'+code),oldMap.get('country-series:'+code));
  const current=declaration(code,cap.get('series:'+code),cap.get('country-series:'+code));
  const context=prev.get(code)?.rightsContext;
  ok(oldAnchors&&before&&context&&context.rightsKey===rule.rightsKey&&context.sourceVersion===reg.sourceVersion&&
    context.metadataSha256===before.metadataSha256&&context.combinedMetadataSha256===before.combinedMetadataSha256&&
    context.attributionSha256===before.attributes.Source.valueSha256&&context.limitationsSha256===before.attributes.Limitationsandexceptions.valueSha256,
    'Historical declaration binding failed');
  const bound=Boolean(anchorsExact&&termsExact&&current&&same(current,before));
  // An unregistered HTML document, even if it discusses CC BY, has no grant effect.
  const authority={sourceVersion:reg.sourceVersion,seriesCode:code,rightsKey:rule.rightsKey,
   declarationSha256:hash(before),recognizedTerms:reg.terms.map(id=>({id,url:pl.requests.find(r=>r.id===id).url,sha256:oldMap.get(id).c.sha256})),
   sourceAttributionSha256:before.attributes.Source.valueSha256,limitationsSha256:before.attributes.Limitationsandexceptions.valueSha256,
   providerCategories:rule.providers,registeredPermissions:rule.permissions.length};
  const declarationReceiptSha256=hash({policy:POLICY,registrySha256:PIN,...authority});
  const group=selected.filter(r=>r.seriesCode===code);
  ok(same(group.map(r=>r.economyId).sort(),reg.economies)&&group.length===5,'Incomplete series-specific cohort');
  const rows=group.map(a=>{
   const o=observations.find(o=>o.id===a.id);
   ok(a.rightsKey===rule.rightsKey&&a.rightsContextSha256===hash(context)&&digest(a.scopeContextSha256)&&
    o?.publicationStatus==='draft'&&o.publishedAt===null&&o.review===null&&o.rightsProofSha256===null&&
    o.rightsQualification==='redistribution-proof-unresolved'&&o.usage==='reference_only'&&o.sourceStatus===''&&
    o.scopeContextSha256===a.scopeContextSha256&&o.rightsKey===a.rightsKey&&o.registeredObservationSha256===a.observationSha256&&
    o.registeredCitationSha256===a.citationSha256&&o.rawRecordSha256===a.rawRecordSha256,'Stage 65 draft rights or identity changed');
   const binding={id:a.id,economyId:a.economyId,seriesCode:code,sourceVersion:a.sourceVersion,scopeKey:a.scopeKey,rightsKey:a.rightsKey,
    rawRecordSha256:a.rawRecordSha256,observationSha256:a.observationSha256,citationSha256:a.citationSha256,
    scopeContextSha256:a.scopeContextSha256,rightsContextSha256:a.rightsContextSha256,declarationReceiptSha256};
   return {...binding,bindingSha256:hash(binding),declarationQualified:true,recaptureMatched:bound,
    providerOrigin:'unresolved',rightsQualification:'redistribution-proof-unresolved',rightsProofSha256:null,
    blockers:[...(!bound?['current-source-declaration-not-reproduced']:[]),'exact-provider-origin-unresolved',
      'version-specific-redistribution-proof-unregistered','draft-contract-rejects-percentage-publication'],
    referenceEligible:false,formalEligible:false};
  });
  return {code,archivedDeclaration:before,declarationReceiptSha256,authority,recaptureMatched:bound,
   providerEvidence:rule.providers.map(provider=>({provider,coverage:'unresolved',permissionSha256:null})),rows};
 });
 const rows=result.flatMap(s=>s.rows),ordered=[...rows].map(r=>r.id).sort();
 ok(same(ordered,[...all].sort()),'Rights cohort differs from preview');
 const ledger=await require('./reference-engine').verifyGate(),legacy=await p.verifyReleaseGate();
 ok(hash(ledger.ledger)===reg.referenceLedgerSha256&&hash(legacy.ledger)===reg.legacyLedgerSha256,'Public ledger changed');
 const endpoints=[...cap.values()].map(({req,c,state})=>({id:req.id,url:req.url,expectedSha256:req.expectedSha256,
  sha256:c.sha256,state,code:c.code,httpStatus:c.httpStatus}));
 const summary={series:result.length,rows:rows.length,archivedDeclarations:result.length,
  recapturedDeclarations:result.filter(s=>s.recaptureMatched).length,exactProviderRows:0,qualifiedRedistributionRows:0,
  newReferenceEligible:rows.filter(r=>r.referenceEligible).length,formalEligible:0,existingReferences:5,
  endpointCounts:count(endpoints.map(e=>e.state)),blockerCounts:count(rows.flatMap(r=>r.blockers))};
 const readiness={activeContract:'2.0.0',draftContract:'3.0.0',sourceAnchorsRecaptured:anchorsExact,
  datasetTermsRecaptured:termsExact,allDeclarationsRecaptured:result.every(x=>x.recaptureMatched),
  registeredRedistributionProofs:0,providerOriginComplete:false,contractAcceptsPublishedPercentageRows:false,
  exactPriorLedger:true,exceptionDocumentContext:reg.exceptionContext.map(id=>({id,state:cap.get(id).state})),
  activationBlockers:[...(!anchorsExact?['source-version-not-reproduced']:[]),
   ...(!termsExact?['registered-terms-not-reproduced']:[]),...(!result.every(x=>x.recaptureMatched)?['incomplete-current-series-declarations']:[]),
   'exact-provider-origin-unresolved','version-specific-redistribution-proof-unregistered',
   'draft-validator-rejects-percentage-publication','contract-activation-not-registered'],
  activationReady:false,publicationReady:false};
 const report={kind:'gese-series-rights-report',format:1,policy:POLICY,registrySha256:PIN,
  stage65CandidateSha256:rehearsal.candidateSha256,referenceLedgerSha256:reg.referenceLedgerSha256,legacyLedgerSha256:reg.legacyLedgerSha256,
  summary,readiness,endpoints,series:result,
  evidenceQueue:result.map(s=>({seriesCode:s.code,sourceVersion:reg.sourceVersion,rightsKey:reg.series[s.code].rightsKey,
   declarationReceiptSha256:s.declarationReceiptSha256,rowBindings:s.rows.map(r=>({id:r.id,sha256:r.bindingSha256})),
   providerCategories:reg.series[s.code].providers,missing:['exact-row-provider-origin','version-specific-redistribution-permission-and-exceptions']})),
  ...BOUNDARY};
 const body={kind:KIND,format:1,plan:pl,source:rehearsal,captures,capturedAtUtc,
  provenance:'bounded-local-https-capture-not-origin-authentication',report:{...report,reportSha256:hash(report)},...BOUNDARY};
 return {...body,bundleSha256:hash(body)};
}

async function acquire(input,options={}){
 const pl=await context(),started=new Date().toISOString();
 // Reject forged or stale Stage 65 input before issuing network requests.
 const candidate=await multi.verify(input,reg.stage65Base);
 return build(candidate,pl,await transport.capture(pl.requests,options),started);
}
async function verify(bundle){
 ok(bundle?.kind===KIND&&bundle.format===1,'Invalid private rights bundle');
 const pl=await context();ok(same(pl,bundle.plan),'Rights plan stale or tampered');
 const rebuilt=await build(bundle.source,pl,bundle.captures,bundle.capturedAtUtc);
 ok(same(rebuilt,bundle),'Rights bundle incomplete or tampered');return rebuilt;
}
function revision(){
 const git=(...args)=>execFileSync('git',args,{cwd:p.root,encoding:'utf8'}).trim();
 ok(!git('status','--porcelain'),'Use a clean checkout for private qualification');
 return git('rev-parse','HEAD');
}
async function main(){
 const [cmd,...args]=process.argv.slice(2);
 if(cmd==='--plan'&&!args.length){console.log(p.json(await plan()));return}
 const create=cmd==='--acquire'&&args.length===2;
 ok(create||cmd==='--verify'&&args.length===1,'Use --plan | --acquire PRIVATE_STAGE65_JSON NEW_PRIVATE_JSON | --verify PRIVATE_JSON');
 if(create)io.location(args[1]);
 const rev=revision(),input=io.read(args[0]),b=await (create?acquire:verify)(input);
 ok(revision()===rev,'Checkout changed during qualification');
 if(create)io.write(args[1],b);
 console.log(p.json({status:'qualification-only',summary:b.report.summary,readiness:b.report.readiness,
  bundleSha256:b.bundleSha256,...BOUNDARY}));
}
if(require.main===module)main().catch(e=>{console.error(e instanceof SyntaxError?'Invalid private JSON':e.message);process.exitCode=1});
module.exports={plan,acquire,verify};
