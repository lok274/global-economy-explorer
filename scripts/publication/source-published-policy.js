// Stage 60. Draft v2 policy: reference-only observations, no activation, no publication writes.
// The historic v1 policy, validator, ledger serialization and comparison modes remain untouched.
const fs=require('node:fs'),path=require('node:path'),p=require('./pipeline'),{requireOk:ok,sha256}=require('../review/packet');
const machine=require('./machine-engine'),proof=require('./source-proof'),pins=require('./evidence-qualification-registry.json');
const VERSION='2.0.0',MODE='source_published',ID='wdi-source-published-reference-2',MODES=['reported','estimate','forecast'];
const SCHEMA='schemas/contracts/evidence-bundle/2.0.0.schema.json',REGISTRY='schemas/contracts/registry.json';
const exact=(o,ks)=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).length===ks.length&&ks.every(k=>Object.hasOwn(o,k));
const same=(a,b)=>p.hash(a)===p.hash(b),sha=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const LABEL='來源已刊載・觀測值狀態未標明（不等於實績）';
const BOUNDARY=Object.freeze({referenceOnly:true,comparisonAllowed:false,rankingAllowed:false,aggregationAllowed:false,csvAllowed:false,researchRetrievalAllowed:false,publicationAllowed:false,deploymentAllowed:false});
const QUALIFIED_PERIODS=Object.freeze(['IDN','IND','JPN','SGP','ZAF']);
const RULES=Object.freeze({id:ID,contractVersion:VERSION,source:'WDI dataset 2',batchId:pins.batchId,manifestSha256:pins.manifestSha256,sourceVersion:pins.sourceVersion,series:'NY.GDP.MKTP.CD',year:2024,sourceStatus:'',mode:MODE,qualifiedPeriodEconomies:QUALIFIED_PERIODS,
 // A context declaration is not a proof that all third-party material may be redistributed.
 // Only a later reviewed code/policy revision can register a version-specific permission.
 rightsPolicy:'require-existing-machine-verified-exact-rights-proof-and-series-terms',scopePolicy:'exact-pilot-country-period-context-nonaggregate-reference-only',boundary:BOUNDARY});
const retag=(r,v)=>({...structuredClone(r),schemaVersion:v});
function classify({value,flag,exactBinding}){
 if(!exactBinding||value!==null&&!(typeof value==='number'&&Number.isFinite(value)))return 'unverified';
 if(value===null)return 'missing';
 if(flag==='F')return 'forecast';
 return flag===''?MODE:'unspecified';
}
async function registeredDraft(){
 const reg=JSON.parse(fs.readFileSync(path.join(p.root,REGISTRY),'utf8')),entry=reg.versions.find(v=>v.version===VERSION);
 const state=await require('../contract-lifecycle').validateRegistry(reg);
 ok(entry&&['draft','active'].includes(state.states.get(VERSION))&&entry.schemaPath===SCHEMA&&entry.validatorSha256===sha256(fs.readFileSync(path.join(p.root,'data/evidence-contracts-v2.js')))&&entry.schemaSha256===sha256(fs.readFileSync(path.join(p.root,SCHEMA))),'Draft v2 contract registration or validator mismatch');
 return {version:VERSION,state:state.states.get(VERSION),schemaSha256:entry.schemaSha256,validatorSha256:entry.validatorSha256,registrySha256:p.hash(reg),activeVersion:state.active};
}
// Only legacy records are retagged on upgrade. There is no change in modes, values, citation IDs or status.
async function upgradeLegacy(bundle){
 await p.validateBundle(bundle);
 const migrated={schemaVersion:VERSION,sources:bundle.sources.map(r=>retag(r,VERSION)),citations:bundle.citations.map(r=>retag(r,VERSION)),claims:bundle.claims.map(r=>retag(r,VERSION)),
  observations:{...Object.fromEntries(MODES.map(k=>[k,bundle.observations[k].map(r=>retag(r,VERSION))])),[MODE]:[]}};
 const restored=await restoreLegacy(migrated);ok(same(bundle,restored),'Lossless legacy migration failed');return migrated;
}
async function restoreLegacy(bundle){
 ok(exact(bundle,['schemaVersion','sources','citations','claims','observations'])&&bundle.schemaVersion===VERSION&&exact(bundle.observations,[...MODES,MODE])&&Array.isArray(bundle.observations[MODE])&&!bundle.observations[MODE].length,'Cannot downgrade reference observations into legacy modes');
 const convert=rs=>{ok(Array.isArray(rs)&&rs.every(r=>r.schemaVersion===VERSION),'Mixed contract versions');return rs.map(r=>retag(r,'1.0.0'))};
 const legacy={schemaVersion:'1.0.0',sources:convert(bundle.sources),citations:convert(bundle.citations),claims:convert(bundle.claims),observations:Object.fromEntries(MODES.map(k=>[k,convert(bundle.observations[k])]))};
 await p.validateBundle(legacy);return legacy;
}
function rowDecision(e,r,d,s,a){
 const o=d.observation,exactBinding=s.exact===true&&s.rawRecordSha256===r.primary.recordSha256&&s.observationSha256===d.observationSha256&&s.citationSha256===d.citationSha256&&s.secondRecordSha256===r.second?.recordSha256&&s.rights.key===a.rightsKey&&s.scope.key===a.scopeKey;
 const pinned=e.batchId===RULES.batchId&&e.manifestSha256===RULES.manifestSha256&&e.sourceVersion===RULES.sourceVersion&&r.seriesCode===RULES.series&&r.year===RULES.year;
 const classification=classify({value:r.primary.value,flag:r.primary.obsStatus,exactBinding:pinned&&exactBinding});
 // Carry forward all v1 quality/identity blockers except the blank status and the explicitly replaced reference-period rules.
 const replaced=new Set(['blank-status-unspecified','exact-period-scope-evidence-not-pinned','non-calendar-period-not-supported-v1','aggregate-not-supported-v1']);
 const blockers=a.blockers.filter(b=>!replaced.has(b));
 if(!pinned||!exactBinding)blockers.push('exact-pilot-source-proof-required');
 if(classification!==MODE)blockers.push('source-published-blank-numeric-status-required');
 const period=s.scope.evidence?.period;
 const periodOk=pinned&&exactBinding&&QUALIFIED_PERIODS.includes(r.economyId)&&s.scope.state==='exact-key-period-context-bound'&&period&&period.basis===o.periodBasis&&period.start===o.periodStart&&period.end===o.periodEnd&&sha(s.scope.evidence.noteSha256)&&sha(s.scope.evidence.countryCaptureSha256)&&o.membershipSetId===null;
 if(!periodOk)blockers.push(o.membershipSetId!==null?'aggregate-membership-unresolved':'exact-reference-period-scope-unresolved');
 const rightsOk=pinned&&exactBinding&&s.rights.state==='exact-key-license-context-bound'&&sha(a.rightsProofSha256)&&s.rights.formalProofSha256===a.rightsProofSha256&&!a.blockers.includes('source-rights-evidence-not-pinned');
 if(!rightsOk)blockers.push('version-specific-redistribution-proof-required');
 const policyEligible=blockers.length===0&&periodOk&&rightsOk&&classification===MODE;
 return {id:r.observationId,economyId:r.economyId,classification,rawSourceStatus:r.primary.obsStatus,oldClassification:a.classification,exactBinding:pinned&&exactBinding,periodState:periodOk?'reference-period-qualified':o.membershipSetId!==null?'aggregate-membership-unresolved':'reference-period-unresolved',rightsState:rightsOk?'exact-redistribution-proof-qualified':'redistribution-proof-unresolved',rightsKey:a.rightsKey,scopeKey:a.scopeKey,rightsProofSha256:rightsOk?a.rightsProofSha256:null,scopeContextSha256:periodOk?p.hash(s.scope.evidence):null,rawRecordSha256:a.rawRecordSha256,observationSha256:a.observationSha256,citationSha256:a.citationSha256,policyEligible,blockers:[...new Set(blockers)],publicationAllowed:false};
}
function referenceRecord(d,s,decision,proofSha){
 // Original draft period is retained, not upgraded to "confirmed" merely by classification.
 const o=d.observation;
 return {...retag(o,VERSION),status:MODE,sourceStatus:'',originalDraftStatus:o.status,sourceProofSha256:proofSha,rawRecordSha256:decision.rawRecordSha256,registeredObservationSha256:decision.observationSha256,registeredCitationSha256:decision.citationSha256,rightsKey:decision.rightsKey,scopeProofKey:decision.scopeKey,periodQualification:decision.periodState,rightsQualification:decision.rightsState,rightsProofSha256:decision.rightsProofSha256,scopeContextSha256:decision.scopeContextSha256,usage:'reference_only',classificationLabel:LABEL};
}
// Structural/graph validator for the private draft preview. Never returns a formal legacy projection.
// The pinned prospective v2 compiler validates the graph. Reconstruct original draft bytes only
// to verify hashes; the original draft mode never becomes a public projection.
async function validateReferencePreview(bundle){
 ok(exact(bundle,['schemaVersion','sources','citations','claims','observations'])&&bundle.schemaVersion===VERSION&&exact(bundle.observations,[...MODES,MODE])&&MODES.every(m=>Array.isArray(bundle.observations[m])&&!bundle.observations[m].length)&&Array.isArray(bundle.claims)&&!bundle.claims.length&&Array.isArray(bundle.sources)&&bundle.sources.length<=1&&Array.isArray(bundle.citations)&&Array.isArray(bundle.observations[MODE])&&bundle.observations[MODE].length<=13,'Invalid isolated reference preview');
 const records=bundle.observations[MODE],extra=['sourceStatus','originalDraftStatus','sourceProofSha256','rawRecordSha256','registeredObservationSha256','registeredCitationSha256','rightsKey','scopeProofKey','periodQualification','rightsQualification','rightsProofSha256','scopeContextSha256','usage','classificationLabel'];
 const all=[...bundle.sources,...bundle.citations,...records];
 ok(all.every(r=>r.schemaVersion===VERSION&&r.publicationStatus==='draft'&&r.review===null&&r.publishedAt===null)&&new Set(all.map(r=>r.id)).size===all.length&&bundle.citations.length===records.length&&bundle.sources.length===(records.length?1:0),'Mixed, duplicate or non-draft reference records');
 const original=records.map(r=>{
  ok(r.status===MODE&&r.sourceStatus===''&&r.originalDraftStatus==='reported'&&r.usage==='reference_only'&&r.classificationLabel===LABEL&&r.seriesCode===RULES.series&&r.year===RULES.year&&Number.isFinite(r.rawValue)&&Number.isFinite(r.value)&&r.rawValue*1e-9===r.value&&r.transformation?.factor===1e-9&&r.currency==='USD'&&r.missingReason===null&&['reference-period-qualified','reference-period-unresolved','aggregate-membership-unresolved'].includes(r.periodQualification)&&['exact-redistribution-proof-qualified','redistribution-proof-unresolved'].includes(r.rightsQualification)&&extra.slice(2,8).every(k=>sha(r[k])),'Invalid source-published reference record');
  const proxy=retag(r,'1.0.0');for(const k of extra)delete proxy[k];proxy.status=r.originalDraftStatus;ok(p.hash(proxy)===r.registeredObservationSha256,'Reference differs from registered observation');return proxy;
 });
 const cited=bundle.citations.map(c=>retag(c,'1.0.0'));
 for(const [i,o] of original.entries()){const c=cited.find(x=>x.id===o.primaryCitationId);ok(c&&p.hash(c)===records[i].registeredCitationSha256,'Reference citation differs from registered citation');}
 const {compileEvidenceBundle,evidenceContext,evidenceJsonSchema}=await import('../../data/evidence-contracts-v2.js');
 ok(same(evidenceJsonSchema(),JSON.parse(fs.readFileSync(path.join(p.root,SCHEMA),'utf8'))),'Draft validator schema mismatch');
 const result=compileEvidenceBundle(bundle,evidenceContext());ok(result.valid&&[...MODES,MODE].every(m=>result.observations[m].length===0)&&!result.sources.length&&!result.citations.length,'Reference graph validation failed or legacy publication leaked');
 return {valid:true,referenceCount:records.length,legacyCounts:{reported:0,estimate:0,forecast:0},...BOUNDARY};
}
async function build(state,input){
 const contract=await registeredDraft(),verified=await proof.verify(input),{evidence:e,audit}=await machine.registered(verified.plan.batchId,'pilot');
 ok(e.batchId===RULES.batchId&&e.manifestSha256===RULES.manifestSha256&&e.sourceVersion===RULES.sourceVersion,'Pilot source out of draft policy scope');
 const prior=await upgradeLegacy(state.bundle),restored=await restoreLegacy(prior);
 const drafts=new Map(e.drafts.map(d=>[d.id,d])),srows=new Map(verified.report.rows.map(r=>[r.id,r])),audits=new Map(audit.rows.map(r=>[r.id,r]));
 const rows=e.rows.map(r=>rowDecision(e,r,drafts.get(r.observationId),srows.get(r.observationId),audits.get(r.observationId))).sort((a,b)=>a.id.localeCompare(b.id,'en'));
 const references=rows.filter(r=>r.classification===MODE).map(r=>referenceRecord(drafts.get(r.id),srows.get(r.id),r,verified.bundleSha256));
 const preview={schemaVersion:VERSION,sources:references.length?[retag(e.source,VERSION)]:[],citations:references.map(r=>retag(drafts.get(r.id).citation,VERSION)),claims:[],observations:{reported:[],estimate:[],forecast:[],[MODE]:references}};
 const validation=await validateReferencePreview(preview);
 const summary={selected:rows.length,sourcePublished:references.length,referencePeriodQualified:rows.filter(r=>r.periodState==='reference-period-qualified').length,rightsQualified:rows.filter(r=>r.rightsState==='exact-redistribution-proof-qualified').length,policyEligible:rows.filter(r=>r.policyEligible).length,blocked:rows.filter(r=>!r.policyEligible).length,formalPublished:0,legacyCounts:p.counts(state.bundle)};
 const report={kind:'gese-source-published-policy-migration',format:1,policy:ID,policySha256:p.hash(RULES),contract,sourceProofSha256:verified.bundleSha256,manifestSha256:e.manifestSha256,sourceVersion:e.sourceVersion,priorLedgerSha256:p.hash(state.ledger),priorSnapshotSha256:p.hash(state.bundle),upgradedLegacySha256:p.hash(prior),restoredLegacySha256:p.hash(restored),referencePreviewSha256:p.hash(preview),summary,rows,validation,selectionReady:rows.every(r=>r.policyEligible),activationAllowed:false,...BOUNDARY};
 const body={kind:'gese-source-published-migration-bundle',format:1,proof:input,legacyUpgrade:prior,referencePreview:preview,report,activationAllowed:false,...BOUNDARY};
 return {...body,bundleSha256:p.hash(body)};
}
async function prepare(input){return build(await p.verifyReleaseGate(),input)}
async function verify(bundle){ok(bundle?.kind==='gese-source-published-migration-bundle'&&bundle.format===1,'Invalid source-published migration bundle');const expected=await prepare(bundle.proof);ok(same(bundle,expected),'Source-published migration stale, tampered, or incomplete');return expected}
module.exports={VERSION,MODE,ID,RULES,BOUNDARY,LABEL,registeredDraft,classify,rowDecision,referenceRecord,upgradeLegacy,restoreLegacy,validateReferencePreview,prepare,verify};
