// Stage 67: exact observation lineage and provider-origin diagnostics.
// No free-text grant parser, external message sending, publication or data installation.
const {execFileSync}=require('node:child_process');
const p=require('./pipeline'),io=require('./private-candidate'),transport=require('./source-acquisition-transport');
const rights=require('./series-rights-qualification'),expansion=require('./expansion-qualification');
const acquisition=require('./source-acquisition'),machine=require('./machine-engine');
const reg=require('./observation-provider-registry.json'),rr=require('./series-rights-registry.json'),previous=require('./series-policy-registry.json');
const {requireOk:ok}=require('../review/packet'),{BOUNDARY}=require('./source-published-policy');
const PIN='1dda769b035edf28ff4d5978c15a10d1982847d80a85d5c6b1447702a97bf0b2';
const KIND='gese-observation-provider-bundle',hash=p.hash,same=(a,b)=>hash(a)===hash(b);
const count=xs=>Object.fromEntries([...new Set(xs)].sort().map(x=>[x,xs.filter(v=>v===x).length]));
const time=x=>typeof x==='string'&&Number.isFinite(Date.parse(x))&&new Date(x).toISOString()===x;
const digest=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const keys=(o,ks)=>o&&typeof o==='object'&&!Array.isArray(o)&&ks.every(k=>Object.hasOwn(o,k));
const unique=xs=>new Set(xs).size===xs.length;
const api='https://api.worldbank.org/v2/sources/2/';

async function plan(){
 ok(hash(reg)===PIN&&reg.state==='origin-diagnostics-only'&&hash(rr)===reg.rightsRegistrySha256&&
  reg.sourceVersion===rr.sourceVersion&&reg.manifestSha256===rr.manifestSha256&&reg.sourceAnchorSha256===rr.sourceAnchorSha256&&
  reg.referenceLedgerSha256===rr.referenceLedgerSha256&&reg.legacyLedgerSha256===rr.legacyLedgerSha256&&
  same(reg.series,Object.keys(rr.series))&&same(reg.economies,rr.economies)&&reg.year===previous.year,'Unregistered provider policy or source');
 const old=await expansion.plan(),all=await acquisition.plan('all');
 ok(old.sourceVersion===reg.sourceVersion&&old.manifestSha256===reg.manifestSha256&&old.sourceLastUpdated===reg.sourceLastUpdated&&
  old.referenceLedgerSha256===reg.referenceLedgerSha256&&old.legacyLedgerSha256===reg.legacyLedgerSha256,'Stage 66 source or ledgers changed');
 const find=(list,id)=>{const r=list.requests.find(x=>x.id===id);ok(r,'Missing fixed provider endpoint');return {...r}};
 const json=(id,url,expectedSha256=null)=>({id,url,expectedSha256,kind:'json'});
 const requests=[find(old,'source-before'),json('concepts',api+'concepts/metadata?format=json',reg.conceptsSha256),json('metatypes',api+'metatypes?format=json')];
 for(const code of reg.series){
  requests.push(find(old,'observations:'+code),find(old,'dimensions:'+code),
   {...find(all,'country-series:'+code),expectedSha256:previous.series[code].combinedMetadataSha256},
   json('year-metadata:'+code,api+'country/'+reg.economies.map(x=>x.toLowerCase()).join(';')+'/series/'+code+'/time/YR'+reg.year+'/metadata?format=json'));
 }
 requests.push(find(old,'source-after'));
 const body={kind:'gese-observation-provider-plan',format:1,policy:reg.id,registrySha256:PIN,stage66Base:reg.stage66Base,
  sourceVersion:reg.sourceVersion,manifestSha256:reg.manifestSha256,year:reg.year,requests,
  limits:transport.POLICY,publicationAllowed:false,deploymentAllowed:false};
 return {...body,planSha256:hash(body)};
}

function captures(pl,items){
 ok(Array.isArray(items)&&items.length===pl.requests.length,'Incomplete provider captures');
 let bytes=0;
 return new Map(pl.requests.map((r,i)=>{
  const c=items[i],decoded=transport.decode(r,c);bytes+=c.byteLength;
  ok(bytes<=transport.POLICY.maxTotalBytes,'Provider capture byte budget exceeded');
  return [r.id,{request:r,capture:c,doc:decoded?.doc??null,state:c.code!=='OK'?'unavailable':
   r.expectedSha256===null?'current-unregistered':c.sha256===r.expectedSha256?'exact-registered':'changed'}];
 }));
}

// Metadata concepts form a catalogue of interfaces, never a claim that a row has all fields.
function conceptsOf(doc){
 if(!keys(doc,['page','pages','source'])||doc.page!==1||doc.pages!==1||!Array.isArray(doc.source)||doc.source.length!==1||
    doc.source[0]?.id!=='2'||!Array.isArray(doc.source[0].concept)||doc.source[0].concept.length>32)return null;
 const list=doc.source[0].concept;
 if(!list.every(x=>keys(x,['id'])&&typeof x.id==='string'&&x.id.length<=128)||!unique(list.map(x=>x.id)))return null;
 return list;
}
function catalogue(entry,types){
 const a=conceptsOf(entry.doc),b=conceptsOf(types.doc);
 const matched=entry.state==='exact-registered'&&a&&same(a.map(x=>x.id),reg.concepts);
 const validTypes=b&&b.every(c=>Array.isArray(c.metatype)&&c.metatype.length<=128&&
   c.metatype.every(m=>keys(m,['id'])&&typeof m.id==='string'&&m.id.length<=128)&&unique(c.metatype.map(m=>m.id)));
 return {conceptState:matched?'recognized-catalogue':entry.state==='unavailable'?'unavailable':'unregistered-or-invalid',
  conceptIds:matched?a.map(x=>x.id):[],conceptSha256:entry.capture.sha256,
  metatypeState:types.state==='unavailable'?'unavailable':validTypes?'current-unregistered-catalogue':'invalid-or-incomplete',
  metatypeSha256:types.capture.sha256,
  metatypes:validTypes?b.map(c=>({concept:c.id,fields:c.metatype.map(m=>m.id)})):[]};
}

// Return only pointer/hash evidence from a complete shape. A current FootNote
// variable matches the exact economy/series/year or is explicitly left unbound.
function metadataFor(entry,code,economy){
 const unavailable={state:'unavailable',captureSha256:entry.capture.sha256,fields:[],otherScopes:[]};
 if(entry.state==='unavailable')return unavailable;
 const c=conceptsOf(entry.doc);
 if(!c||!c.every(x=>Array.isArray(x.variable)&&x.variable.length<=500&&
  x.variable.every(v=>keys(v,['id','metatype'])&&typeof v.id==='string'&&v.id.length<=256&&Array.isArray(v.metatype)&&
   v.metatype.length<=128&&v.metatype.every(m=>keys(m,['id','value'])&&typeof m.id==='string'&&m.id.length<=128&&
    typeof m.value==='string'&&m.value.length<=65536)&&unique(v.metatype.map(m=>m.id)))&&unique(x.variable.map(v=>v.id))))return {...unavailable,state:'invalid-or-incomplete'};
 const foot=c.find(x=>x.id==='FootNote'),ids=[economy+'~'+code+'~'+reg.year,economy+'~'+code+'~YR'+reg.year];
 const matches=foot?.variable.filter(v=>ids.includes(v.id))??[];
 const otherScopes=c.filter(x=>x.id!=='FootNote').map(x=>x.id);
 if(matches.length>1)return {...unavailable,state:'ambiguous-exact-variable',otherScopes};
 if(!matches.length)return {state:'no-exact-footnote-variable-in-response',captureSha256:entry.capture.sha256,fields:[],otherScopes};
 const v=matches[0],i=c.indexOf(foot),j=foot.variable.indexOf(v);
 const fields=v.metatype.map((m,k)=>({id:m.id,empty:m.value.trim()==='',sha256:hash(m.value),pointer:'/source/0/concept/'+i+'/variable/'+j+'/metatype/'+k+'/value'}));
 return {state:fields.some(x=>!x.empty)?'current-exact-footnote-context-unregistered':'exact-footnote-fields-blank',
  captureSha256:entry.capture.sha256,variable:v.id,fields,otherScopes};
}
function lookup(pl,items,id){
 const i=pl.requests.findIndex(r=>r.id===id);
 ok(i>=0&&items[i]?.code==='OK','Missing archived lineage evidence');
 const c=items[i];return {request:pl.requests[i],capture:c,doc:transport.decode(pl.requests[i],c).doc,state:'verified-prior-capture'};
}

function obsEvidence(entry,dim,records,plan,code,economy){
 const a=expansion.observations(entry.doc,records,plan,code)?.get(economy);
 const d=expansion.dimensions(dim.doc,records,plan,code)?.get(economy);
 if(!a?.match||!d?.match)return null;
 const r=entry.doc[1][Number(a.jsonPointer.split('/').at(-1))];
 return {observationCaptureSha256:entry.capture.sha256,observationPointer:a.jsonPointer,rawRecordSha256:a.recordSha256,
  dimensionCaptureSha256:dim.capture.sha256,dimensionPointer:d.jsonPointer,dimensionRecordSha256:d.recordSha256,
  footnote:{state:r.footnote===''?'explicit-empty':r.footnote.trim()===''?'whitespace-only':'nonempty-context',
   pointer:a.jsonPointer+'/footnote',valueSha256:hash(r.footnote)},sourceStatus:r.obs_status};
}
function fieldEvidence(entry,concept,variable,field){
 const match=acquisition.metadataFields(entry.doc,concept,variable).find(f=>f.metatype===field);
 return match?{captureSha256:entry.capture.sha256,...match,scope:concept,variable}:null;
}

async function build(input,pl,items,capturedAtUtc){
 ok(time(capturedAtUtc),'Invalid provider capture timestamp');
 const verified=await rights.verify(input),report=verified.report,prior=verified.source.source.expansion,oldAcq=prior.acquisition;
 ok(verified.plan.registrySha256===reg.rightsRegistrySha256&&report.referenceLedgerSha256===reg.referenceLedgerSha256&&
  report.legacyLedgerSha256===reg.legacyLedgerSha256&&report.summary.rows===10&&report.summary.existingReferences===5&&
  report.summary.qualifiedRedistributionRows===0&&report.summary.newReferenceEligible===0&&report.readiness.activeContract==='2.0.0'&&
  report.readiness.draftContract==='3.0.0','Expected complete Stage 66 private rights report');
 const cap=captures(pl,items),anchors=['source-before','source-after'].every(k=>cap.get(k).state==='exact-registered');
 const catalog=catalogue(cap.get('concepts'),cap.get('metatypes'));
 const {evidence,audit}=await machine.registered(previous.batchId,'all');
 ok(audit.auditSha256===previous.machineAuditSha256&&evidence.manifestSha256===reg.manifestSha256&&evidence.sourceVersion===reg.sourceVersion,'Machine lineage changed');
 const rows=[],groups=[];
 for(const code of reg.series){
  const source=report.series.find(s=>s.code===code),records=evidence.rows.filter(r=>r.year===reg.year&&r.seriesCode===code);
  ok(source?.rows.length===5&&same(source.rows.map(r=>r.economyId).sort(),reg.economies)&&records.length===13,'Incomplete series provider cohort');
  const oldObs=lookup(prior.plan,prior.captures,'observations:'+code),oldDim=lookup(prior.plan,prior.captures,'dimensions:'+code);
  const oldMeta=lookup(oldAcq.plan,oldAcq.captures,'country-series:'+code),freshMeta=cap.get('country-series:'+code);
  const declared=fieldEvidence(oldMeta,'Series',code,'Source');
  ok(declared&&declared.captureSha256===source.archivedDeclaration.combinedMetadataSha256&&
    declared.valueSha256===source.authority.sourceAttributionSha256,'Archived series attribution differs');
  const g=[];
  for(const row of source.rows){
   const economy=row.economyId,id=['OBS',reg.sourceVersion,code,economy,reg.year].join('.');
   ok(row.id===id&&row.seriesCode===code&&row.rightsKey===rr.series[code].rightsKey&&
    row.sourceVersion===reg.sourceVersion&&digest(row.bindingSha256)&&row.providerOrigin==='unresolved'&&
    row.rightsQualification==='redistribution-proof-unresolved'&&row.rightsProofSha256===null&&!row.referenceEligible&&!row.formalEligible,
    'Stage 66 row binding or authority changed');
   const old=obsEvidence(oldObs,oldDim,records,prior.plan,code,economy);
   ok(old&&old.rawRecordSha256===row.rawRecordSha256&&old.sourceStatus==='','Archived observation or dimensional binding failed');
   const fresh=obsEvidence(cap.get('observations:'+code),cap.get('dimensions:'+code),records,prior.plan,code,economy);
   const freshBound=Boolean(anchors&&fresh&&fresh.rawRecordSha256===old.rawRecordSha256&&fresh.dimensionRecordSha256===old.dimensionRecordSha256&&fresh.sourceStatus==='');
   const exactMetadata=metadataFor(cap.get('year-metadata:'+code),code,economy);
   const countryNote=fieldEvidence(oldMeta,'Country',economy,'SpecialNotes');
   const seriesMatch=Boolean(freshMeta.state==='exact-registered'&&freshMeta.capture.sha256===oldMeta.capture.sha256);
   const observation={id,economyId:economy,seriesCode:code,year:reg.year,sourceVersion:reg.sourceVersion,rightsKey:row.rightsKey,
    stage66BindingSha256:row.bindingSha256,citationSha256:row.citationSha256,scopeContextSha256:row.scopeContextSha256,
    archived:old,fresh: freshBound?fresh:null,sourceReproduced:freshBound,seriesAttribution:declared,seriesMetadataReproduced:seriesMatch,
    countryNote,yearMetadata:exactMetadata,providerOrigin:'unresolved',rightsProofSha256:null,referenceEligible:false,formalEligible:false};
   const lineageReceiptSha256=hash({policy:reg.id,registrySha256:PIN,...observation});
   const blockers=[...(!freshBound?['observation-recapture-not-exact']:[]),
    ...(old.footnote.state==='explicit-empty'?['archived-observation-footnote-empty']:['archived-footnote-does-not-establish-provider']),
    ...(!seriesMatch?['series-metadata-not-reproduced']:[]),'year-metadata-'+exactMetadata.state,
    'exact-provider-origin-unresolved','version-specific-redistribution-proof-unregistered','draft-contract'];
   const entry={...observation,lineageReceiptSha256,blockers};
   rows.push(entry);g.push(entry);
  }
  groups.push({code,seriesAttribution:declared,providerCategories:rr.series[code].providers,
   rows:g.map(r=>r.id),matchedObservations:g.filter(r=>r.sourceReproduced).length,
   providerRows:0,rightsQualifiedRows:0});
 }
 ok(rows.length===10&&unique(rows.map(r=>r.id)),'Unexpected provider population');
 const ledger=await require('./reference-engine').verifyGate(),legacy=await p.verifyReleaseGate();
 ok(hash(ledger.ledger)===reg.referenceLedgerSha256&&hash(legacy.ledger)===reg.legacyLedgerSha256,'Public history changed');
 const endpoints=[...cap.values()].map(x=>({id:x.request.id,url:x.request.url,code:x.capture.code,httpStatus:x.capture.httpStatus,
  state:x.state,sha256:x.capture.sha256,expectedSha256:x.request.expectedSha256}));
 // The queue contains identities, digest links and precise questions, no raw values, grants or automatic submission.
 const requests=rows.map(r=>({id:r.id,sourceVersion:r.sourceVersion,seriesCode:r.seriesCode,economyId:r.economyId,year:r.year,
  lineageReceiptSha256:r.lineageReceiptSha256,rightsKey:r.rightsKey,
  locator:'https://api.worldbank.org/v2/country/'+r.economyId+'/indicator/'+r.seriesCode+'?source=2&date='+reg.year+'&format=json&footnote=y',
  contactContext:reg.officialReferences.helpdesk,
  requiredEvidence:['exact original provider and source release for the specified WDI record',
   'source record or official revision identifier and any compilation/estimation step',
   'applicable version-specific redistribution conditions and third-party limitations'],
  state:'evidence-required-not-submitted'}));
 const summary={selected:rows.length,archivedObservations:rows.length,archivedEmptyFootnotes:rows.filter(r=>r.archived.footnote.state==='explicit-empty').length,
  freshObservationMatches:rows.filter(r=>r.sourceReproduced).length,seriesMetadataMatches:groups.filter(g=>rows.filter(r=>r.seriesCode===g.code).every(r=>r.seriesMetadataReproduced)).length,
  exactProviderRows:0,redistributionQualifiedRows:0,referenceEligible:0,formalEligible:0,existingReferences:5,
  metadataStates:count(rows.map(r=>r.yearMetadata.state)),endpointStates:count(endpoints.map(e=>e.state)),blockerCounts:count(rows.flatMap(r=>r.blockers))};
 const result={kind:'gese-observation-provider-report',format:1,policy:reg.id,registrySha256:PIN,stage66BundleSha256:verified.bundleSha256,
  referenceLedgerSha256:reg.referenceLedgerSha256,legacyLedgerSha256:reg.legacyLedgerSha256,sourceAnchorsReproduced:anchors,catalogue:catalog,
  endpoints,summary,groups,rows,evidenceRequests:requests,activationReady:false,...BOUNDARY};
 const body={kind:KIND,format:1,plan:pl,source:verified,captures:items,capturedAtUtc,
  provenance:'bounded-local-capture-not-origin-authentication',report:{...result,reportSha256:hash(result)},...BOUNDARY};
 return {...body,bundleSha256:hash(body)};
}
async function acquire(input,options={}){
 const pl=await plan(),verified=await rights.verify(input),started=new Date().toISOString();
 return build(verified,pl,await transport.capture(pl.requests,options),started);
}
async function verify(bundle){
 ok(bundle?.kind===KIND&&bundle.format===1,'Invalid private observation provider bundle');
 const pl=await plan();ok(same(pl,bundle.plan),'Provider plan stale or tampered');
 const rebuilt=await build(bundle.source,pl,bundle.captures,bundle.capturedAtUtc);
 ok(same(rebuilt,bundle),'Provider bundle incomplete or tampered');return rebuilt;
}
function revision(){
 const git=(...args)=>execFileSync('git',args,{cwd:p.root,encoding:'utf8'}).trim();
 ok(!git('status','--porcelain'),'Use a clean checkout for private provider diagnosis');
 return git('rev-parse','HEAD');
}
async function main(){
 const [cmd,...args]=process.argv.slice(2);
 if(cmd==='--plan'&&!args.length){console.log(p.json(await plan()));return}
 const create=cmd==='--acquire'&&args.length===2;
 ok(create||cmd==='--verify'&&args.length===1,'Use --plan | --acquire PRIVATE_STAGE66_JSON NEW_PRIVATE_JSON | --verify PRIVATE_JSON');
 if(create)io.location(args[1]);
 const rev=revision(),input=io.read(args[0]),b=await (create?acquire:verify)(input);
 ok(revision()===rev,'Checkout changed during provider diagnosis');
 if(create)io.write(args[1],b);
 console.log(p.json({status:'origin-diagnostics-only',summary:b.report.summary,sourceAnchorsReproduced:b.report.sourceAnchorsReproduced,
  conceptState:b.report.catalogue.conceptState,metatypeState:b.report.catalogue.metatypeState,
  bundleSha256:b.bundleSha256,activationReady:false,...BOUNDARY}));
}
if(require.main===module)main().catch(e=>{console.error(e instanceof SyntaxError?'Invalid private JSON':e.message);process.exitCode=1});
module.exports={plan,acquire,verify,catalogue,metadataFor,obsEvidence};
