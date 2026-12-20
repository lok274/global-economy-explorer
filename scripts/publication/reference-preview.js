// Stage 64 private preview. Existing transactions still use the frozen GDP reader.
// The series-policy caller replays private captures to establish both context digests.
const p=require('./pipeline'),reference=require('./reference-engine'),machine=require('./machine-engine');
const {requireOk:ok}=require('../review/packet'),{LABEL,BOUNDARY}=require('./source-published-policy');
const source=require('./evidence-qualification-registry.json'),registry=require('./series-policy-registry.json');
const POLICY='reference-publication-2',PRIOR='REF.2378c8c5271ecac81d3cf6c8039e1da3';
const SERIES=new Map([['NV.SRV.TOTL.ZS','services_share'],['NY.GDP.MKTP.KD.ZG','gdp_growth']]);
const ECONOMIES=['IDN','IND','JPN','SGP','ZAF'];
const keys=['scopeKey','rightsKey','rawRecordSha256','observationSha256','citationSha256'];
const digest=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const exact=(o,fields)=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).length===fields.length&&fields.every(k=>Object.hasOwn(o,k));

function addition(d,a,row,s){
 const o=d.observation,code=o.seriesCode,rule=registry.series[code],period=registry.nationalAccounts[o.economyId].period;
 ok(row&&a&&o.id===row.id&&o.seriesCode===row.seriesCode&&o.economyId===row.economyId&&
    keys.every(k=>digest(a[k])&&a[k]===row[k])&&a.observationSha256===p.hash(o)&&a.citationSha256===p.hash(d.citation),
    'Preview differs from registered row, citation, scope or rights');
 ok(rule.referenceRule==='reference-preview'&&rule.rightsKey===row.rightsKey&&
    s?.metadataSha256===source.series[code].indicatorMetadataSha256&&p.hash(s.organization)===source.series[code].sourceOrganizationSha256,
    'Preview series attribution mismatch');
 ok(o.year===2024&&o.indicatorId===SERIES.get(code)&&o.membershipSetId===null&&rule.periodRule==='national-accounts'&&
    o.periodBasis===period.basis&&o.periodStart===period.start&&o.periodEnd===period.end,'Preview period or indicator mismatch');
 ok(o.unit==='%'&&o.rawUnit==='%'&&o.currency===null&&o.transformation.kind==='identity'&&o.transformation.factor===1&&
    Number.isFinite(o.value)&&o.rawValue===o.value&&o.missingReason===null,'Preview requires exact percentage values');
 // Only the four gaps addressed by the prospective reference policy can be present.
 const gaps=['blank-status-unspecified','source-rights-evidence-not-pinned','exact-period-scope-evidence-not-pinned'];
 if(period.basis==='fiscal')gaps.push('non-calendar-period-not-supported-v1');
 ok(a.grade==='A'&&a.sourceStatus===''&&a.classification==='unspecified'&&p.hash(a.blockers)===p.hash(gaps),
    'Preview quality or source status mismatch');
 return {...row,indicatorId:o.indicatorId,year:o.year,periodStart:o.periodStart,periodEnd:o.periodEnd,periodBasis:o.periodBasis,
  value:o.value,unit:o.unit,priceBasis:o.priceBasis,baseYear:o.baseYear,transformation:o.transformation,
  sourceStatus:a.sourceStatus,label:LABEL,usage:'reference_only',sourceVersion:source.sourceVersion,
  citationId:d.citation.id,locator:d.citation.locator,attribution:s.organization,
  license:'CC BY-4.0',licenseUrl:'https://datacatalog.worldbank.org/public-licenses#cc-by',termsUrl:source.documents['dataset-terms'].url};
}

async function preview(decisions,binding){
 ok(exact(binding,['policy','registrySha256','reportSha256','priorLedgerSha256'])&&binding.policy===POLICY&&
    binding.registrySha256===p.hash(registry)&&digest(binding.reportSha256)&&digest(binding.priorLedgerSha256),'Invalid preview binding');
 const size=SERIES.size*ECONOMIES.length;
 ok(Array.isArray(decisions)&&decisions.length===size&&decisions.every(row=>
  exact(row,['id','economyId','seriesCode','scopeContextSha256','rightsContextSha256',...keys])&&
  digest(row.scopeContextSha256)&&digest(row.rightsContextSha256)),'Complete preview cohort and evidence digests required');
 binding={...binding};
 const selected=new Map(decisions.map(row=>[row.id,{...row}]));
 ok(selected.size===size,'Duplicate preview row');

 const prior=await reference.verifyGate(),legacy=await p.verifyReleaseGate(),first=prior.ledger.transactions[0];
 ok(prior.ledger.transactions.length===1&&prior.activeId===PRIOR&&first.count===5&&first.plan.policy==='reference-publication-1'&&
    first.plan.registrySha256===p.hash(require('./reference-policy-registry.json'))&&binding.priorLedgerSha256===p.hash(prior.ledger)&&
    binding.priorLedgerSha256===registry.referenceLedgerSha256&&p.hash(legacy.ledger)===registry.legacyLedgerSha256,
    'Preview requires the original five-row reference ledger');
 const {evidence:e,audit}=await machine.registered(source.batchId,'all');
 ok(audit.auditSha256===registry.machineAuditSha256&&p.hash(source)===registry.qualificationRegistrySha256&&
    e.sourceVersion===source.sourceVersion&&e.manifestSha256===source.manifestSha256&&
    e.source.rights.status==='permitted'&&e.source.rights.termsUrl===e.termsUrl,'Preview source registration mismatch');
 const drafts=new Map(e.drafts.map(d=>[d.id,d])),audits=new Map(audit.rows.map(a=>[a.id,a]));
 const additions=[];
 for(const code of SERIES.keys()){
  const series=e.series.find(s=>s.code===code);
  for(const economy of ECONOMIES){
   const id=['OBS',source.sourceVersion,code,economy,2024].join('.');
   ok(selected.has(id)&&drafts.has(id)&&!first.plan.selectedIds.includes(id),'Missing or overlapping preview row');
   additions.push(addition(drafts.get(id),audits.get(id),selected.get(id),series));
  }
 }
 const body={kind:'gese-reference-append-preview',format:1,...binding,previousId:prior.activeId,
  priorSnapshotSha256:p.hash(prior.bundle),legacyLedgerSha256:p.hash(legacy.ledger),legacySnapshotSha256:p.hash(legacy.bundle),
  priorCount:first.count,addedCount:additions.length,totalCount:first.count+additions.length,additions,...BOUNDARY};
 return {...body,previewSha256:p.hash(body)};
}
module.exports={preview};
