// Stage 58: deterministic qualification of exact captured source declarations and formal eligibility.
// No new publication policy, no raw upload, no acceptance of evidence verdicts from a caller.
const {hash}=require('./pipeline'),{sha256,requireOk:ok}=require('../review/packet');
const acquisition=require('./source-acquisition'),machine=require('./machine-engine');
const registry=require('./evidence-qualification-registry.json');
const transport=require('./source-acquisition-transport');
const eq=(a,b)=>hash(a)===hash(b),has=(v,k)=>Object.hasOwn(v,k);
const exact=(v,ks)=>v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===ks.length&&ks.every(k=>has(v,k));
const count=values=>Object.fromEntries([...new Set(values)].sort().map(k=>[k,values.filter(v=>v===k).length]));
const validSha=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const MODES=['reported','estimate','forecast'];
const LICENSE='CC BY-4.0',LICENSE_URL='https://datacatalog.worldbank.org/public-licenses#cc-by';
const UNIT_RULES=Object.freeze({
 'current US$':{rawUnit:'美元',unit:'十億美元',currency:'USD',factor:1e-9,transformation:'multiply'},
 '%':{rawUnit:'%',unit:'%',currency:null,factor:1,transformation:'identity'},
 '% of total labor force':{rawUnit:'%',unit:'%',currency:null,factor:1,transformation:'identity'}
});
// Extract only verified, exact variable metadata fields; no fuzzy parsing, HTML execution or inferred row status.
function readFields(doc,concept,id){
 const fields=acquisition.metadataFields(doc,concept,id),result=Object.create(null);
 for(const field of fields){
  const m=/^\/source\/0\/concept\/(\d+)\/variable\/(\d+)\/metatype\/(\d+)\/value$/.exec(field.jsonPointer);
  ok(m,'Unexpected source metadata pointer');
  const value=doc.source[0].concept[Number(m[1])].variable[Number(m[2])].metatype[Number(m[3])].value;
  ok(typeof value==='string'&&hash(value)===field.valueSha256,'Metadata field evidence mismatch');
  result[field.metatype]={value,sha256:field.valueSha256,pointer:field.jsonPointer};
 }
 return result;
}
function seriesEvidence(rule,registered,capture,fields,applicable){
 const available=Boolean(capture?.code==='OK'),matched=Boolean(applicable&&rule&&available&&capture.sha256===rule.captureSha256&&registered.metadataSha256===rule.indicatorMetadataSha256&&hash(registered.organization)===rule.sourceOrganizationSha256);
 const f=k=>fields?.[k]?.value;
 const identity=matched&&f('Dataset')==='WB_WDI'&&f('IndicatorName')===rule.indicatorName&&f('Source')===registered.organization;
 const license=Boolean(identity&&f('License_Type')===LICENSE&&f('License_URL')===LICENSE_URL);
 const range=/^(\d{4})-(\d{4})$/.exec(f('Referenceperiod')??'');
 const scope=Boolean(identity&&f('Periodicity')==='Annual'&&f('Unitofmeasure')===rule.unit&&f('Referenceperiod')===rule.referencePeriod&&range&&+range[1]<=+range[2]&&UNIT_RULES[rule.unit]);
 const references={};for(const k of ['Dataset','IndicatorName','Source','License_Type','License_URL','Periodicity','Unitofmeasure','Referenceperiod']){
  if(identity&&fields[k])references[k]={jsonPointer:fields[k].pointer,valueSha256:fields[k].sha256};
 }
 return {code:registered.code,captureSha256:capture?.sha256??null,frozenMetadataSha256:registered.metadataSha256,
  evidenceState:identity?'recognized-exact-source-declaration':!applicable?'registry-or-source-anchor-unmatched':available?'unregistered-or-mismatched-metadata':'source-metadata-unavailable',
  licenseDeclared:license,license:license?LICENSE:null,licenseUrl:license?LICENSE_URL:null,sourceAttributionCorroborated:Boolean(identity),
  scopeDeclared:scope,unit:scope?rule.unit:null,referencePeriod:scope?rule.referencePeriod:null,references};
}
function unitScope(series,o){
 if(!series.scopeDeclared)return 'series-scope-unqualified';
 const u=UNIT_RULES[series.unit],range=series.referencePeriod.split('-').map(Number);
 return o.year>=range[0]&&o.year<=range[1]&&o.frequency==='年度'&&o.unit===u.unit&&o.rawUnit===u.rawUnit&&o.currency===u.currency&&o.transformation?.factor===u.factor&&o.transformation?.kind===u.transformation?'annual-unit-and-reference-range-corroborated':'declared-series-scope-conflict';
}
function periodEvidence(rule,capture,fields,applicable,periodDoc,o){
 // Narrow initial policy: only the 2024 nominal-GDP pilot, not all years or indicators.
 if(o.seriesCode!=='NY.GDP.MKTP.CD'||o.year!==2024)return {state:'outside-pilot-period-rule',expected:null,noteSha256:null};
 if(!rule||!applicable||capture?.code!=='OK'||capture.sha256!==registry.country.captureSha256||!periodDoc||fields?.SpecialNotes?.sha256!==rule.noteSha256)return {state:'exact-period-source-unresolved',expected:null,noteSha256:null};
 const note=fields.SpecialNotes.value;
 if(rule.mode==='aggregate'&&note==='European Union aggregate.')return {state:'aggregate-context-corroborated-membership-unresolved',expected:null,noteSha256:rule.noteSha256};
 const calendar=rule.mode==='calendar'&&note.includes('reporting period for national accounts data: CY.');
 const fiscal=rule.mode==='fiscal-march'&&note.includes('fiscal year-based (fiscal year-end: March 31)');
 if(!calendar&&!fiscal)return {state:'exact-period-source-unresolved',expected:null,noteSha256:null};
 const year=o.year,expected=calendar?{basis:'calendar',start:year+'-01-01',end:year+'-12-31'}:{basis:'fiscal',start:year+'-04-01',end:(year+1)+'-03-31'};
 const match=o.periodBasis===expected.basis&&o.periodStart===expected.start&&o.periodEnd===expected.end;
 return {state:match?'country-period-context-corroborated':'declared-country-period-conflict',expected,noteSha256:rule.noteSha256};
}
function assessRow(a,b,series,o,period,termsRecognized){
 // Stage 55 remains authoritative: contextual evidence can never substitute for its exact rights/scope proofs.
 const frozen=b.exactFrozenBinding===true;
 const blockers=a.blockers.slice();
 if(!frozen)blockers.push('current-exact-source-binding-incomplete');
 const unitState=frozen?unitScope(series,o):'source-binding-unqualified';
 if(unitState==='declared-series-scope-conflict')blockers.push('qualified-series-scope-conflict');
 if(period.state==='declared-country-period-conflict')blockers.push('qualified-country-period-conflict');
 const exactRights=validSha(a.rightsProofSha256)&&!a.blockers.includes('source-rights-evidence-not-pinned');
 const exactScope=validSha(a.scopeProofSha256)&&!a.blockers.includes('exact-period-scope-evidence-not-pinned');
 const classified=MODES.includes(a.classification);
 if(!classified&&!blockers.some(x=>x==='source-null-not-publishable'||x.endsWith('status-unspecified')))blockers.push('authoritative-row-status-unresolved');
 if(!exactRights&&!blockers.includes('source-rights-evidence-not-pinned'))blockers.push('source-rights-evidence-not-pinned');
 if(!exactScope&&!blockers.includes('exact-period-scope-evidence-not-pinned'))blockers.push('exact-period-scope-evidence-not-pinned');
 if(!a.eligible&&!blockers.length)blockers.push('legacy-publication-gate-blocked');
 const eligible=frozen&&classified&&exactRights&&exactScope&&a.eligible&&blockers.length===0;
 return {id:a.id,economyId:o.economyId,seriesCode:o.seriesCode,year:o.year,grade:a.grade,classification:a.classification,sourceStatus:a.sourceStatus,
  exactFrozenBinding:frozen,rawRecordSha256:a.rawRecordSha256,secondRecordSha256:a.secondRecordSha256,observationSha256:a.observationSha256,citationSha256:a.citationSha256,
  rowStatusQualified:frozen&&classified,licenseDeclarationQualified:frozen&&series.licenseDeclared,attributionCorroborated:frozen&&series.sourceAttributionCorroborated,
  currentLicenseTermsRecognized:frozen&&termsRecognized,rightsKey:a.rightsKey,rightsProofSha256:a.rightsProofSha256,rightsGate:exactRights?'exact-policy-proof-qualified':'version-specific-publication-proof-required',
  seriesScopeState:unitState,countryPeriod:period,scopeKey:a.scopeKey,scopeProofSha256:a.scopeProofSha256,scopeGate:exactScope?'exact-policy-proof-qualified':'exact-row-period-scope-proof-required',
  legacyEligible:a.eligible,eligible,blockers:[...new Set(blockers)]};
}
// The helpdesk shell contains volatile bytes. Recognize only the exact, bounded article block,
 // never arbitrary extracted text, HTML execution, or an alternate URL. Context only.
function periodArticleSha(bytes){
 if(!Buffer.isBuffer(bytes)||bytes.length>transport.POLICY.maxResponseBytes)return null;
 const begin=Buffer.from('<section class="uvFaq typeset">'),end=Buffer.from('</section>');
 const start=bytes.indexOf(begin);if(start<0||bytes.indexOf(begin,start+begin.length)>=0)return null;
 const close=bytes.indexOf(end,start+begin.length);
 if(close<0||close+end.length-start>16384)return null;
 const inner=bytes.subarray(start+begin.length,close);if(inner.indexOf(Buffer.from('<section'))>=0)return null;
 return sha256(bytes.subarray(start,close+end.length));
}
async function qualify(input,selection){
 const verified=await acquisition.verify(input);
 ok(['pilot','all'].includes(selection)&&(verified.plan.selection==='all'||selection==='pilot'),'Selection is not covered by the acquisition bundle');
 const {evidence:e,audit}=await machine.registered(verified.plan.batchId,selection);
 ok(e.manifestSha256===verified.plan.manifestSha256&&e.sourceVersion===verified.plan.sourceVersion,'Registered qualification source mismatch');
 const applicable=registry.batchId===e.batchId&&registry.manifestSha256===e.manifestSha256&&registry.sourceVersion===e.sourceVersion&&registry.sourceLastUpdated===verified.plan.sourceLastUpdated&&verified.binding.version==='exact-frozen-anchors';
 const caps=new Map(verified.captures.map((c,i)=>[c.id,{capture:c,request:verified.plan.requests[i]}]));
 const capture=id=>caps.get(id)?.capture,parse=id=>{const x=caps.get(id);return x?transport.decode(x.request,x.capture)?.doc??null:null};
 const docEvidence=Object.entries(registry.documents).map(([id,r])=>{
  const x=caps.get(id),bound=Boolean(applicable&&x?.request.url===r.url&&x.capture.code==='OK'),matched=Boolean(bound&&x.capture.sha256===r.captureSha256);
  const articleSha=id==='periods'&&bound?periodArticleSha(transport.decode(x.request,x.capture)?.bytes):null;
  const articleMatched=Boolean(id==='periods'&&articleSha&&articleSha===r.articleSha256);
  return {id,url:r.url,captureSha256:x?.capture.sha256??null,expectedSha256:r.captureSha256,...(id==='periods'?{articleSha256:articleSha,expectedArticleSha256:r.articleSha256}:{}),state:matched?'recognized-current-document':articleMatched?'recognized-period-article-content-only':'unavailable-or-unrecognized-document'};
 });
 const recognized=id=>docEvidence.find(x=>x.id===id)?.state==='recognized-current-document';
 const termsRecognized=recognized('dataset-terms')&&recognized('data-licenses');
 const periodRecognized=recognized('periods')||docEvidence.find(d=>d.id==='periods')?.state==='recognized-period-article-content-only';
 const products=e.series.map(s=>seriesEvidence(registry.series[s.code],s,capture('series:'+s.code),readFields(parse('series:'+s.code),'Series',s.code),applicable)).sort((a,b)=>a.code<b.code?-1:a.code>b.code?1:0);
 const productMap=new Map(products.map(s=>[s.code,s])),bound=new Map(verified.binding.rows.map(r=>[r.id,r])),drafts=new Map(e.drafts.map(d=>[d.id,d])),country=parse('country'),countryFields=new Map();
 const rows=audit.rows.map(a=>{
  const b=bound.get(a.id),o=drafts.get(a.id)?.observation,s=productMap.get(o?.seriesCode);
  ok(b&&o&&s&&b.rightsKey===a.rightsKey&&b.scopeKey===a.scopeKey&&b.sourceStatus===a.sourceStatus&&b.classification===a.classification&&eq(b.blockers,a.blockers),'Acquisition and registered policy decisions differ');
  if(!countryFields.has(o.economyId))countryFields.set(o.economyId,readFields(country,'Country',o.economyId));
  const period=periodEvidence(registry.country.notes[o.economyId],capture('country'),countryFields.get(o.economyId),applicable&&b.exactFrozenBinding,periodRecognized,o);
  return assessRow(a,b,s,o,period,termsRecognized);
 });
 const summary={selected:rows.length,exactFrozenRows:rows.filter(r=>r.exactFrozenBinding).length,qualifiedLicenseDeclarations:rows.filter(r=>r.licenseDeclarationQualified).length,
  attributionCorroborated:rows.filter(r=>r.attributionCorroborated).length,recognizedCurrentTerms:rows.filter(r=>r.currentLicenseTermsRecognized).length,
  seriesScopeCorroborated:rows.filter(r=>r.seriesScopeState==='annual-unit-and-reference-range-corroborated').length,
  countryPeriodCorroborated:rows.filter(r=>r.countryPeriod.state==='country-period-context-corroborated').length,
  aggregateContextOnly:rows.filter(r=>r.countryPeriod.state==='aggregate-context-corroborated-membership-unresolved').length,
  rowStatusQualified:rows.filter(r=>r.rowStatusQualified).length,missing:rows.filter(r=>r.classification==='missing').length,unspecified:rows.filter(r=>r.classification==='unspecified').length,
  exactRightsQualified:rows.filter(r=>r.rightsGate==='exact-policy-proof-qualified').length,exactScopeQualified:rows.filter(r=>r.scopeGate==='exact-policy-proof-qualified').length,
  eligible:rows.filter(r=>r.eligible).length,blocked:rows.filter(r=>!r.eligible).length};
 const body={kind:'gese-evidence-qualification-report',format:1,policy:registry.id,registrySha256:hash(registry),registryApplicable:applicable,selection,acquisitionSelection:verified.plan.selection,acquisitionSha256:verified.bundleSha256,
  batchId:e.batchId,manifestSha256:e.manifestSha256,sourceVersion:e.sourceVersion,machineAuditSha256:audit.auditSha256,documentEvidence:docEvidence,series:products,summary,
  blockerCounts:count(rows.flatMap(r=>r.blockers)),countryPeriodCounts:count(rows.map(r=>r.countryPeriod.state)),
  selectionReady:rows.length>0&&rows.every(r=>r.eligible),rows,publicationAllowed:false,deploymentAllowed:false};
 return {...body,reportSha256:hash(body)};
}
async function prepare(input,selection){
 const report=await qualify(input,selection);
 const body={kind:'gese-evidence-qualification-bundle',format:1,acquisition:input,report,publicationAllowed:false,deploymentAllowed:false};
 return {...body,bundleSha256:hash(body)};
}
async function verify(value){
 ok(exact(value,['kind','format','acquisition','report','publicationAllowed','deploymentAllowed','bundleSha256'])&&value.kind==='gese-evidence-qualification-bundle'&&value.format===1&&['pilot','all'].includes(value.report?.selection),'Invalid qualification bundle');
 const rebuilt=await prepare(value.acquisition,value.report.selection);
 ok(eq(value,rebuilt),'Qualification bundle stale, tampered, or incomplete');
 return rebuilt;
}
async function live(selection,options={}){return prepare(await acquisition.acquire(selection,options),selection)}
module.exports={qualify,prepare,verify,live,readFields,seriesEvidence,unitScope,periodEvidence,periodArticleSha,assessRow};
