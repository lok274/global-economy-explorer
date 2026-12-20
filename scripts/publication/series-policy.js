// Stage 64. Replay Stage 63 locally, then apply series-specific rules to a private preview.
// No arbitrary URLs, supplied verdicts, live data writes or contract activation.
const {hash,json}=require('./pipeline');
const {requireOk:ok}=require('../review/packet');
const io=require('./private-candidate'), expansion=require('./expansion-qualification');
const machine=require('./machine-engine'), qualification=require('./evidence-qualification');
const documents=require('./evidence-qualification-registry.json');
const rules=require('./series-policy-registry.json');
const PIN='4b8a15f4cb15ee9e9348888304c5fd30f99498bd4d323cb92f5b561c57073b15';
const POLICY='reference-publication-2';
const closed=Object.freeze({publicationAllowed:false,deploymentAllowed:false});
const tally=keys=>Object.fromEntries([...new Set(keys)].sort().map(k=>[k,keys.filter(v=>v===k).length]));

function checkPlan(plan){
 const keys=['batchId','manifestSha256','year','sourceVersion','machineAuditSha256',
  'qualificationRegistrySha256','referenceLedgerSha256','referenceReleaseId','legacyLedgerSha256'];
 ok(hash(rules)===PIN&&rules.policy===POLICY&&hash(documents)===rules.qualificationRegistrySha256,
  'Unregistered series policy or document registry');
 ok(plan.policy==='wdi-expansion-qualification-1'&&keys.every(k=>plan[k]===rules[k]),
  'Frozen source or prior publication history changed');
}

// Only invoked with a reconstructed acquisition. Its bytes, order and digests have been rechecked.
function combinedMetadata(acquisition,code){
 const rule=rules.series[code],series=documents.series[code];
 const capture=acquisition.captures.find(c=>c.id==='country-series:'+code);
 if(capture?.code!=='OK'||capture.sha256!==rule.combinedMetadataSha256)return null;
 const doc=JSON.parse(Buffer.from(capture.bodyBase64,'base64').toString('utf8'));
 const f=qualification.readFields(doc,'Series',code);
 if(f.Dataset?.value!=='WB_WDI'||f.IndicatorName?.value!==series.indicatorName||
    f.Topic?.value!==rule.topic||f.Source?.sha256!==series.sourceOrganizationSha256||
    f.License_Type?.value!=='CC BY-4.0'||f.License_URL?.value!=='https://datacatalog.worldbank.org/public-licenses#cc-by'||
    f.Periodicity?.value!=='Annual'||f.Unitofmeasure?.value!==series.unit||f.Referenceperiod?.value!==series.referencePeriod||
    (f.Limitationsandexceptions?.sha256??null)!==rule.limitationsSha256||
    (f.DataQuality?.sha256??null)!==rule.dataQualitySha256)return null;
 const notes=new Map();
 if(rule.periodRule==='national-accounts'){
  for(const id of Object.keys(rules.nationalAccounts)){
   notes.set(id,qualification.readFields(doc,'Country',id).SpecialNotes);
  }
 }else if(rule.periodRule==='ilo-country-series'){
  const key=rule.exception.variable;
  notes.set(key,qualification.readFields(doc,'Country-Series',key)['Country-Series']);
 }
 return {notes,topicPointer:f.Topic.pointer,topicSha256:f.Topic.sha256,captureSha256:capture.sha256};
}

function resolvePeriod(row,observation,metadata,periodGuidance){
 const {seriesCode:code,economyId:id}=row,rule=rules.series[code];
 const unresolved=reason=>({state:reason,proof:null});
 if(id==='EUU'||observation.membershipSetId!==null)return unresolved('aggregate-membership-and-overlap-required');
 if(!metadata||metadata.captureSha256!==rule.combinedMetadataSha256||metadata.topicSha256!==hash(rule.topic)||
    !row.exact||row.year!==rules.year||observation.year!==rules.year||observation.indicatorId!==rule.indicatorId||
    observation.seriesCode!==code||observation.economyId!==id)return unresolved('period-source-unverified');
 let pin,variable,concept;
 if(rule.periodRule==='national-accounts'){
  pin=rules.nationalAccounts[id];
  if(!pin)return unresolved('exact-period-required');
  if(!periodGuidance||row.countryNote?.captureSha256!==documents.country.captureSha256||
     row.countryNote?.valueSha256!==pin.noteSha256)return unresolved('period-source-unverified');
  concept='Country';variable=id;
 }else if(rule.periodRule==='ilo-country-series'&&id===rule.exception.economyId){
  // ILO-modelled unemployment has its own explicit calendar-year note. National accounts do not apply.
  pin=rule.exception;concept='Country-Series';variable=pin.variable;
 }else return unresolved('exact-period-required');
 const field=metadata.notes.get(variable);
 if(field?.sha256!==pin.noteSha256)return unresolved('period-source-unverified');
 const {basis,start,end}=pin.period;
 if(basis!==observation.periodBasis||start!==observation.periodStart||end!==observation.periodEnd)
  return unresolved('registered-period-conflict');
 const proof={seriesCode:code,economyId:id,year:rules.year,period:structuredClone(pin.period),scopeKey:row.scopeKey,
  rule:rule.periodRule,combinedMetadataSha256:metadata.captureSha256,topicPointer:metadata.topicPointer,
  topicSha256:metadata.topicSha256,concept,variable,notePointer:field.pointer,noteSha256:field.sha256,
  countryNote:concept==='Country'?row.countryNote:null,
  articleSha256:concept==='Country'?documents.documents.periods.articleSha256:null};
 return {state:'period-matched',proof};
}

// Only these four v1 restrictions have a distinct check below for the private reference lane.
const replaced=new Set(['blank-status-unspecified','source-rights-evidence-not-pinned',
 'exact-period-scope-evidence-not-pinned','non-calendar-period-not-supported-v1']);
function assess(row,audit,draft,metadata,periodGuidance,rightsContext){
 const {id,seriesCode:code,economyId,priorReference}=row,rule=rules.series[code],o=draft.observation;
 ok(draft.id===id&&o.id===id&&audit.id===id&&row.scopeKey===audit.scopeKey&&row.rightsKey===audit.rightsKey&&
    audit.rightsKey===rule.rightsKey&&row.rawRecordSha256===audit.rawRecordSha256&&
    row.citationSha256===audit.citationSha256&&hash(draft.citation)===audit.citationSha256&&
    hash(o)===audit.observationSha256,'Series row identity mismatch');
 const blockers=audit.blockers.filter(b=>!replaced.has(b));
 if(!row.exact||row.observation?.match!==true||row.dimension?.match!==true||audit.grade!=='A'||
    !Number.isFinite(o.rawValue)||o.missingReason!==null)blockers.push('exact-source-and-quality-required');
 if(row.sourceStatus!==''||audit.sourceStatus!==''||row.classification!=='source-published-status-unspecified')
  blockers.push('blank-source-status-required');
 if(!metadata||row.blockers.includes('series-unit-context-not-reproduced'))blockers.push('series-metadata-required');
 const period=resolvePeriod(row,o,metadata,periodGuidance);
 if(!period.proof)blockers.push(period.state);
 if(!rightsContext||!row.rightsContext)blockers.push('source-and-attribution-context-required');
 if(!priorReference&&rule.referenceRule!=='reference-preview')blockers.push(rule.referenceRule);
 if(rule.referenceRule==='reference-preview'&&!(o.rawUnit==='%'&&o.unit==='%'&&o.currency===null&&
    o.value===o.rawValue&&o.transformation.kind==='identity'&&o.transformation.factor===1))
  blockers.push('percent-transformation-required');
 const candidate=!priorReference&&blockers.length===0;
 return {id,seriesCode:code,economyId,priorReference,sourceStatus:row.sourceStatus,classification:row.classification,
  period,scopeKey:row.scopeKey,rightsKey:row.rightsKey,rawRecordSha256:row.rawRecordSha256,
  observationSha256:audit.observationSha256,citationSha256:row.citationSha256,
  scopeContextSha256:period.proof?hash(period.proof):null,
  rightsContextSha256:row.rightsContext&&rightsContext?hash(rightsContext):null,
  blockers:[...new Set(blockers)],candidate,formalEligible:false,newReferenceEligible:false};
}

async function evaluate(verified){
 const {plan,acquisition,report}=verified;
 checkPlan(plan);
 const {audit,evidence}=await machine.registered(rules.batchId,'all');
 ok(audit.auditSha256===rules.machineAuditSha256,'Registered machine evidence changed');
 const audits=new Map(audit.rows.map(x=>[x.id,x])),drafts=new Map(evidence.drafts.map(x=>[x.id,x]));
 const periodDoc=acquisition.captures.find(x=>x.id==='periods');
 const guidance=acquisition.captures.find(x=>x.id==='country')?.sha256===documents.country.captureSha256&&
  report.countryMetadataExact&&report.periodDocumentRecognized&&periodDoc?.code==='OK'&&
  qualification.periodArticleSha(Buffer.from(periodDoc.bodyBase64,'base64'))===documents.documents.periods.articleSha256;
 const series=report.series.map(s=>{
  const code=s.code,rule=rules.series[code],declaration=documents.series[code];
  const metadata=combinedMetadata(acquisition,code);
  const rightsContext=metadata&&s.metadataExact&&s.rightsContext&&s.limitationsSha256===rule.limitationsSha256&&
   evidence.source.rights.status==='permitted'&&evidence.source.rights.termsUrl===evidence.termsUrl&&report.termsExact?
   {policy:POLICY,registrySha256:PIN,sourceVersion:plan.sourceVersion,seriesCode:code,rightsKey:rule.rightsKey,
    metadataSha256:declaration.captureSha256,attributionSha256:declaration.sourceOrganizationSha256,
    combinedMetadataSha256:metadata.captureSha256,limitationsSha256:rule.limitationsSha256,dataQualitySha256:rule.dataQualitySha256,
    termsSha256:documents.documents['dataset-terms'].captureSha256,licenseSha256:documents.documents['data-licenses'].captureSha256}:null;
  const rows=s.rows.map(row=>assess(row,audits.get(row.id),drafts.get(row.id),metadata,guidance,rightsContext));
  return {code,referenceRule:rule.referenceRule,rightsContext,rows};
 });
 const rows=series.flatMap(s=>s.rows),pending=rows.filter(r=>!r.priorReference),selected=pending.filter(r=>r.candidate);
 const prior=rows.filter(r=>r.priorReference);
 ok(rows.length===65&&pending.length===60&&prior.length===5,'Unexpected expansion population');
 const summary={selected:rows.length,existingReferences:prior.length,expansionRows:pending.length,
  additionalPeriods:pending.filter(r=>r.period.proof).length,
  periodsBySeries:tally(pending.filter(r=>r.period.proof).map(r=>r.seriesCode)),
  unresolvedPeriods:pending.filter(r=>!r.period.proof&&r.economyId!=='EUU').length,
  unresolvedAggregates:pending.filter(r=>r.economyId==='EUU').length,
  privateCandidates:selected.length,blocked:pending.length-selected.length,
  candidatesBySeries:tally(selected.map(r=>r.seriesCode)),newReferenceEligible:0,formalEligible:0};
 const body={kind:'gese-series-policy-report',format:1,policy:POLICY,registrySha256:PIN,
  previousPolicy:rules.previousPolicy,priorLedgerSha256:plan.referenceLedgerSha256,priorReleaseId:plan.referenceReleaseId,
  legacyLedgerSha256:plan.legacyLedgerSha256,expansionSha256:verified.bundleSha256,summary,series,
  blockerCounts:tally(pending.flatMap(r=>r.blockers)),
  unavailableAcquisitionEndpoints:acquisition.binding.endpoints.filter(e=>e.code!=='OK').map(e=>({id:e.id,code:e.code,httpStatus:e.httpStatus})),
  ...closed};
 return {...body,reportSha256:hash(body)};
}

function decisions(report){
 const rows=report.series.flatMap(s=>s.rows);
 const keys=['id','economyId','seriesCode','scopeKey','rightsKey','rawRecordSha256',
  'observationSha256','citationSha256','scopeContextSha256','rightsContextSha256'];
 if(rows.some(r=>r.priorReference&&r.blockers.length))return [];
 return rows.filter(r=>r.candidate).map(r=>Object.fromEntries(keys.map(k=>[k,r[k]])));
}
async function prepare(input){
 const verified=await expansion.verify(input);
 const report=await evaluate(verified),selected=decisions(report);
 const {policy,registrySha256,reportSha256,priorLedgerSha256}=report;
 // A diagnostic report survives drift. Partial or stale evidence cannot produce an append preview.
 const preview=selected.length===10?await require('./reference-preview').preview(selected,
  {policy,registrySha256,reportSha256,priorLedgerSha256}):null;
 const body={kind:'gese-series-policy-bundle',format:1,expansion:verified,report,preview,...closed};
 return {...body,bundleSha256:hash(body)};
}
async function verify(bundle){
 ok(bundle?.kind==='gese-series-policy-bundle'&&bundle.format===1,'Invalid private series policy bundle');
 const expected=await prepare(bundle.expansion);
 ok(hash(expected)===hash(bundle),'Series policy bundle stale, incomplete or tampered');
 return expected;
}
async function main(){
 const [cmd,...args]=process.argv.slice(2);
 let b;
 if(cmd==='--prepare'&&args.length===2){
  io.location(args[1]);b=await prepare(io.read(args[0]));io.write(args[1],b);
 }else if(cmd==='--verify'&&args.length===1)b=await verify(io.read(args[0]));
 else throw Error('Use --prepare PRIVATE_EXPANSION_JSON NEW_PRIVATE_JSON | --verify PRIVATE_JSON');
 const {successfulEndpoints,endpoints}=b.expansion.acquisition.binding.summary;
 console.log(json({policy:POLICY,status:b.preview?'complete-private-preview':'diagnostics-only',
  acquisition:{successfulEndpoints,endpoints},expansionEndpoints:b.expansion.report.summary.successfulEndpoints,summary:b.report.summary,blockerCounts:b.report.blockerCounts,
  previewTotal:b.preview?.totalCount??null,bundleSha256:b.bundleSha256,...closed}));
}
if(require.main===module)main().catch(e=>{console.error(e.message);process.exitCode=1});
module.exports={prepare,verify,checkPlan,resolvePeriod,assess};
