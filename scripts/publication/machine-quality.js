// Deterministic pinned source replay; read-only, no network, no reviewer identity or publication authority.
const fs=require('node:fs'),path=require('node:path');
const {root,sha256,requireOk:ok}=require('../review/packet');
const {hash}=require('./pipeline');
const POLICY='wdi-machine-quality-1',MAX_WORKSHEET=1024*1024,MAX_RAW=8*1024*1024;
const canon=JSON.stringify;
const sha=s=>typeof s==='string'&&/^[a-f0-9]{64}$/.test(s);
function pinned(base,relative,digest){
 ok(typeof relative==='string'&&/^[A-Za-z0-9_.\/-]+$/.test(relative)&&relative.split('/').every(x=>x&&x!=='.'&&x!=='..')&&sha(digest),'Invalid frozen evidence path or digest');
 const file=path.resolve(base,relative),s=fs.lstatSync(file);
 ok(file.startsWith(base+path.sep)&&fs.realpathSync(file)===file&&s.isFile()&&!s.isSymbolicLink()&&s.size>0&&s.size<=MAX_RAW,'Unsafe or oversized frozen evidence');
 const b=fs.readFileSync(file);ok(b.length===s.size&&sha256(b)===digest,'Frozen evidence SHA-256 mismatch');
 try{return JSON.parse(b.toString('utf8'))}catch{throw Error('Frozen evidence is not JSON')}
}
function uniqueRecord(doc,series,o,manifest){
 ok(Array.isArray(doc)&&doc.length===2&&Array.isArray(doc[1])&&doc[0]?.sourceid==='2'&&doc[0]?.lastupdated===manifest.sourceLastUpdated&&Number(doc[0].pages)===1&&Number(doc[0].total)===doc[1].length,'Frozen series envelope mismatch');
 const matches=doc[1].map((r,index)=>({r,index})).filter(({r})=>r.indicator?.id===series.code&&r.countryiso3code===o.economyId&&r.date===String(o.year));
 ok(matches.length===1,'Exact source row is missing or ambiguous: '+o.id);
 const {r,index}=matches[0];
 ok(typeof r.country?.id==='string'&&typeof r.country.value==='string'&&typeof r.obs_status==='string'&&(r.value===null||typeof r.value==='number'&&Number.isFinite(r.value)),'Invalid frozen row fields');
 return {record:r,pointer:'/1/'+index};
}
function evidenceRow({manifest,series,raw,cross,metadata,row}){
 const o=row.observation,c=row.citation,primary=uniqueRecord(raw,series,o,manifest),second=cross?uniqueRecord(cross,series,o,manifest):null,r=primary.record;
 ok(r.value===o.rawValue&&o.rawUnit===series.rawUnit&&o.rawScale===series.rawUnit&&o.transformation.factor===series.factor&&o.transformation.kind===(series.factor===1?'identity':'multiply')&&o.value===(r.value===null?null:series.factor===1?r.value:r.value*series.factor),'Raw-to-normalized value or unit mismatch: '+o.id);
 if(second)ok(second.record.value===r.value&&second.record.obs_status===r.obs_status&&second.record.country.id===r.country.id,'Frozen second retrieval mismatch: '+o.id);
 const suffix=manifest.sourceVersion+'.'+series.code+'.'+o.economyId+'.'+o.year;
 const url='https://api.worldbank.org/v2/country/'+o.economyId+'/indicator/'+series.code+'?source=2&date='+o.year+'&format=json&footnote=y';
 const reference=manifest.batchId+'/'+series.rawPath+' · '+o.economyId+' ('+r.country.id+') / '+o.year+' · sha256:'+series.rawSha256;
 ok(o.id==='OBS.'+suffix&&c.id==='CIT.'+suffix&&o.primaryCitationId===c.id&&o.citationIds.length===1&&o.citationIds[0]===c.id&&c.target.kind==='observation'&&c.target.id===o.id&&c.sourceRef===o.sourceRef&&c.locator.reference===reference&&c.locator.url===url&&c.locator.seriesCode===o.seriesCode&&c.locator.economyId===o.economyId&&c.locator.sourceEconomyCode===o.economyId&&c.locator.periodStart===o.periodStart&&c.locator.periodEnd===o.periodEnd,'Exact citation mismatch: '+o.id);
 ok(metadata.id===series.code&&metadata.source?.id==='2'&&typeof metadata.sourceOrganization==='string'&&metadata.sourceOrganization.length>0,'Series metadata/attribution mismatch');
 const unresolved=['source-rights-and-original-attribution','reference-period-and-scope','row-classification'];
 if(r.obs_status==='')unresolved.push('api-status-blank-not-proof-of-reported');
 if(r.value===null)unresolved.push('source-null-not-publishable');
 if(!second)unresolved.push('second-retrieval-missing');
 if(o.periodBasis==='fiscal')unresolved.push('fiscal-period-special-review');
 if(o.membershipSetId)unresolved.push('aggregate-membership-and-overlap');
 if(o.status==='estimate')unresolved.push('estimate-mode-must-remain-separate');
 // Second API request does not request footnote=y. Do not claim independent footnote match.
 const footnoteStatus=second&&Object.hasOwn(second.record,'footnote')?second.record.footnote===r.footnote?'match':'different':'not-independently-returned';
 if(footnoteStatus!=='match')unresolved.push('footnote-not-confirmed-by-second-retrieval');
 return {observationId:o.id,economyId:o.economyId,indicatorId:o.indicatorId,seriesCode:o.seriesCode,year:o.year,proposedMode:o.status,grade:row.grade,
  primary:{path:series.rawPath,sha256:series.rawSha256,jsonPointer:primary.pointer,recordSha256:hash(r),sourceCountryCode:r.country.id,sourceCountryName:r.country.value,value:r.value,obsStatus:r.obs_status,footnote:r.footnote??null,footnoteReturned:Object.hasOwn(r,'footnote')},
  second:second?{path:series.crosscheck.path,sha256:series.crosscheck.sha256,jsonPointer:second.pointer,recordSha256:hash(second.record),value:second.record.value,obsStatus:second.record.obs_status}:null,
  normalized:{value:o.value,rawUnit:o.rawUnit,unit:o.unit,factor:o.transformation.factor,transformation:o.transformation.kind,priceBasis:o.priceBasis,currency:o.currency},
  scope:{periodBasis:o.periodBasis,periodStart:o.periodStart,periodEnd:o.periodEnd,periodNote:o.periodNote,geographyScope:o.geographyScope,populationScope:o.populationScope,methodologyId:o.methodologyId,membershipSetId:o.membershipSetId,scopeKey:o.scopeKey},
  citation:{id:c.id,url,reference,sha256:row.citationSha256},observationSha256:row.observationSha256,
  machine:{exactRawRow:true,exactNormalization:true,exactCitation:true,sourceMetadataPinned:true,secondValueAndStatusMatch:Boolean(second),footnoteStatus},
  unresolved};
}
async function buildAudit(report){
 const {listWdiBatches}=await import('../../data/repositories/staging.js');
 const entry=listWdiBatches().find(x=>x.id===report.batchId);
 ok(entry&&entry.manifestSha256===report.manifestSha256&&Array.isArray(report.rows)&&report.rows.length>0&&report.rows.length<=715,'Rehearsal not bound to registered batch');
 const base=path.join(root,'data/imports',entry.folder);
 ok(fs.realpathSync(base)===base,'Unsafe registered batch folder');
 const manifest=pinned(base,'manifest.json',entry.manifestSha256);
 ok(manifest.batchId===report.batchId&&manifest.sourceVersion===report.sourceVersion,'Registered manifest identity mismatch');
 const before=pinned(base,manifest.sourceMetadataPath,manifest.sourceMetadataSha256),after=manifest.sourceMetadataAfterSha256?pinned(base,'metadata/source-after.json',manifest.sourceMetadataAfterSha256):null;
 const metaSource=before?.[1]?.[0],afterSource=after?.[1]?.[0];
 ok(metaSource?.id==='2'&&metaSource.lastupdated===manifest.sourceLastUpdated&&(!after||afterSource?.id==='2'&&afterSource.lastupdated===metaSource.lastupdated),'Frozen source metadata version mismatch');
 const materials=new Map(),rows=[];
 for(const row of report.rows){
  const o=row.observation,series=manifest.series.find(s=>s.code===o.seriesCode&&s.indicatorId===o.indicatorId);
  ok(series&&o.status===series.proposedStatus,'Series or proposed status mismatch');
  if(!materials.has(series.code)){
   const metadata=pinned(base,series.metadataPath,series.metadataSha256)?.[1]?.[0];
   ok(metadata?.id===series.code&&metadata.source?.id==='2','Frozen indicator metadata mismatch');
   materials.set(series.code,{series,metadata,raw:pinned(base,series.rawPath,series.rawSha256),cross:series.crosscheck?pinned(base,series.crosscheck.path,series.crosscheck.sha256):null});
  }
  rows.push(evidenceRow({manifest,...materials.get(series.code),row}));
 }
 return {batchId:report.batchId,manifestSha256:report.manifestSha256,sourceVersion:report.sourceVersion,
 sourceMetadataSha256:manifest.sourceMetadataSha256,sourceMetadataAfterSha256:manifest.sourceMetadataAfterSha256??null,termsUrl:manifest.sourceTermsUrl,
 series:[...materials.values()].map(x=>({code:x.series.code,metadataSha256:x.series.metadataSha256,organization:x.metadata.sourceOrganization})),rows};
}
const ECONOMIES=['BRA','CHN','DEU','EUU','HKG','IDN','IND','JPN','MEX','SAU','SGP','USA','ZAF'];
async function audit(){
 const {listWdiBatches}=await import('../../data/repositories/staging.js');
 const {readModel}=require('../review/packet');
 const batchId=listWdiBatches().at(-1).id,model=await readModel(batchId);
 const ids=model.rows.filter(o=>o.indicatorId==='gdp_nominal'&&o.year===2024&&ECONOMIES.includes(o.economyId)).map(o=>o.id).sort();
 ok(ids.length===13,'Exact pilot coverage required');
 const w=await registeredEvidence(batchId,ids);
 const rows=w.rows.map(r=>({id:r.observationId,classification:r.primary.value===null?'missing':'unspecified',sourceStatus:r.primary.obsStatus,grade:r.grade,checks:r.machine,eligible:false,blockers:r.unresolved}));
 const body={policy:POLICY,batchId,manifestSha256:w.manifestSha256,sourceVersion:w.sourceVersion,counts:{selected:rows.length,rawMatched:rows.filter(r=>r.checks.exactRawRow).length,normalizationMatched:rows.filter(r=>r.checks.exactNormalization).length,citationMatched:rows.filter(r=>r.checks.exactCitation).length,secondValueStatusMatched:rows.filter(r=>r.checks.secondValueAndStatusMatch).length,blankStatus:rows.filter(r=>r.sourceStatus==='').length,eligible:0},rows,publicationAllowed:false};
 return {...body,auditSha256:hash(body)};
}
async function registeredEvidence(batchId,selection){
 const {readModel}=require('../review/packet'),model=await readModel(batchId);
 const ids=selection==='all'?model.rows.map(o=>o.id).sort():selection==='pilot'?model.rows.filter(o=>o.indicatorId==='gdp_nominal'&&o.year===2024&&ECONOMIES.includes(o.economyId)).map(o=>o.id).sort():selection;
 ok(Array.isArray(ids)&&ids.length>0&&ids.length<=715&&new Set(ids).size===ids.length&&ids.every(id=>typeof id==='string'&&model.quality(id)),'Invalid registered selection');
 if(selection==='pilot')ok(ids.length===13,'Exact pilot coverage required');
 const drafts=ids.slice().sort().map(id=>{const q=model.quality(id);return {id,observation:q.observation,citation:q.citation,observationSha256:hash(q.observation),citationSha256:hash(q.citation),grade:q.grade,crosschecked:q.crosschecked,missing:q.missing}});
 const evidence=await buildAudit({...model.key,rows:drafts});
 return {...evidence,source:model.source,retrievedAtUtc:model.retrievedAtUtc,drafts};
}
module.exports={audit,pinned,uniqueRecord,evidenceRow,registeredEvidence};
