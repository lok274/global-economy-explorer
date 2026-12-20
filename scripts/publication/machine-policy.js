// Deterministic source-specific policy: no external approvals or verdict inputs.
const fs=require('node:fs'),path=require('node:path'),{hash,root}=require('./pipeline'),{sha256,requireOk:ok}=require('../review/packet');
const POLICY_ID='wdi-machine-publication-1';
const STATUS_DOCUMENT='https://datahelpdesk.worldbank.org/knowledgebase/articles/1886674-new-features-and-enhancements-in-the-v2-api';
const TERMS_DOCUMENT='https://data.worldbank.org/summary-terms-of-use';
// F is the explicit documented forecast flag; no assumed reported/estimate mappings.
// No versioned rights/scope proofs are currently registered. Rules are code-owned, never CLI input.
const RULES=Object.freeze({id:POLICY_ID,source:'WDI API dataset 2',status:Object.freeze({F:'forecast'}),statusDocument:STATUS_DOCUMENT,termsDocument:TERMS_DOCUMENT,rights:Object.freeze([]),scope:Object.freeze([])});
const modes=['reported','estimate','forecast'];
function classify(value,flag){
 if(value===null)return 'missing';
 return typeof value==='number'&&Number.isFinite(value)&&flag==='F'?'forecast':'unspecified';
}
const rowScope=o=>hash([o.economyId,o.indicatorId,o.definitionId,o.seriesCode,o.year,o.periodStart,o.periodEnd,o.periodBasis,o.periodNote,o.geographyScope,o.populationScope,o.sectorScope,o.methodologyId,o.membershipSetId,o.scopeKey,o.unit,o.scale,o.priceBasis,o.currency,o.baseYear,o.frequency,o.seasonalAdjustment,o.annualized]);
function keysFor(e,r,d){
 const s=e.series.find(x=>x.code===r.seriesCode);
 return {rightsKey:hash([e.sourceVersion,e.manifestSha256,e.sourceMetadataSha256,e.sourceMetadataAfterSha256,e.termsUrl,s?.code,s?.metadataSha256,s?.organization]),scopeKey:hash([e.sourceVersion,e.manifestSha256,s?.metadataSha256,rowScope(d.observation)])};
}
const validProof=r=>r&&typeof r.documentUrl==='string'&&/^https:\/\/(?:[a-z0-9-]+\.)*worldbank\.org\//.test(r.documentUrl)&&/^[a-f0-9]{64}$/.test(r.documentSha256??'')&&typeof r.evidenceNote==='string'&&r.evidenceNote.length>0&&r.evidenceNote.length<=500;
function verifiedRules(){
 const base=path.join(root,'scripts/publication/policy-evidence');
 for(const rule of [...RULES.rights,...RULES.scope]){
  ok(validProof(rule)&&typeof rule.documentFile==='string'&&/^[a-z0-9][a-z0-9._-]{0,127}\.txt$/.test(rule.documentFile),'Invalid code-owned source proof');
  const file=path.join(base,rule.documentFile),stat=fs.lstatSync(file);
  ok(fs.realpathSync(file)===file&&stat.isFile()&&stat.size>0&&stat.size<=512*1024&&sha256(fs.readFileSync(file))===rule.documentSha256,'Source proof missing or hash mismatch');
 }
 return RULES;
}
function decision(e,r,d,rules=RULES){
 const classification=classify(r.primary.value,r.primary.obsStatus),k=keysFor(e,r,d),o=d.observation;
 const rights=rules.rights.find(x=>x.key===k.rightsKey&&x.redistribution==='permitted'&&validProof(x));
 const scope=rules.scope.find(x=>x.key===k.scopeKey&&x.exactPeriodAndScope===true&&validProof(x));
 const blockers=[];
 if(!r.machine.exactRawRow||!r.machine.exactNormalization||!r.machine.exactCitation||!r.machine.sourceMetadataPinned||r.observationSha256!==hash(o)||r.citation.sha256!==hash(d.citation))blockers.push('pinned-evidence-mismatch');
 if(!e.sourceMetadataAfterSha256)blockers.push('source-version-after-not-pinned');
 if(d.grade!=='A'||d.missing||!d.crosschecked||!r.machine.secondValueAndStatusMatch)blockers.push('quality-or-second-retrieval-incomplete');
 if(classification==='missing')blockers.push('source-null-not-publishable');
 else if(!modes.includes(classification))blockers.push(r.primary.obsStatus===''?'blank-status-unspecified':'unknown-status-unspecified');
 if(!rights||e.source.rights.status!=='permitted'||e.source.rights.termsUrl!==e.termsUrl)blockers.push('source-rights-evidence-not-pinned');
 if(!scope)blockers.push('exact-period-scope-evidence-not-pinned');
 if(o.periodBasis!=='calendar')blockers.push('non-calendar-period-not-supported-v1');
 if(o.membershipSetId!==null)blockers.push('aggregate-not-supported-v1');
 if(r.machine.footnoteStatus!=='match'&&!(r.machine.footnoteStatus==='not-independently-returned'&&r.primary.footnoteReturned&&r.primary.footnote===''))blockers.push('footnote-evidence-unresolved');
 return {id:r.observationId,classification,proposedMode:o.status,classificationChanged:modes.includes(classification)&&classification!==o.status,sourceStatus:r.primary.obsStatus,grade:d.grade,eligible:blockers.length===0,blockers,rawRecordSha256:r.primary.recordSha256,secondRecordSha256:r.second?.recordSha256??null,observationSha256:r.observationSha256,citationSha256:r.citation.sha256,rightsKey:k.rightsKey,scopeKey:k.scopeKey,rightsProofSha256:rights?.documentSha256??null,scopeProofSha256:scope?.documentSha256??null};
}
module.exports={POLICY_ID,RULES,STATUS_DOCUMENT,TERMS_DOCUMENT,classify,decision,keysFor,rowScope,verifiedRules};
