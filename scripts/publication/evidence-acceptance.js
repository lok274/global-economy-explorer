// Stage 52 independent raw-evidence inspection. Read-only, no approvals, no publication authority.
const fs=require('node:fs'),path=require('node:path');
const {root,sha256,requireOk:ok}=require('../review/packet');
const {verifyReport}=require('./rehearsal');
const {hash}=require('./pipeline');
const POLICY='wdi-first-release-evidence-acceptance-v1',MAX_WORKSHEET=1024*1024,MAX_RAW=8*1024*1024;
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
 if(second)ok(second.record.value===r.value&&second.record.obs_status===r.obs_status&&second.record.country.id===r.country.id,'Frozen independent retrieval mismatch: '+o.id);
 const suffix=manifest.sourceVersion+'.'+series.code+'.'+o.economyId+'.'+o.year;
 const url='https://api.worldbank.org/v2/country/'+o.economyId+'/indicator/'+series.code+'?source=2&date='+o.year+'&format=json&footnote=y';
 const reference=manifest.batchId+'/'+series.rawPath+' · '+o.economyId+' ('+r.country.id+') / '+o.year+' · sha256:'+series.rawSha256;
 ok(o.id==='OBS.'+suffix&&c.id==='CIT.'+suffix&&o.primaryCitationId===c.id&&o.citationIds.length===1&&o.citationIds[0]===c.id&&c.target.kind==='observation'&&c.target.id===o.id&&c.sourceRef===o.sourceRef&&c.locator.reference===reference&&c.locator.url===url&&c.locator.seriesCode===o.seriesCode&&c.locator.economyId===o.economyId&&c.locator.sourceEconomyCode===o.economyId&&c.locator.periodStart===o.periodStart&&c.locator.periodEnd===o.periodEnd,'Exact citation mismatch: '+o.id);
 ok(metadata.id===series.code&&metadata.source?.id==='2'&&typeof metadata.sourceOrganization==='string'&&metadata.sourceOrganization.length>0,'Series metadata/attribution mismatch');
 const unresolved=['source-rights-and-original-attribution','reference-period-and-scope','row-classification','independent-review-and-evidence-note'];
 if(r.obs_status==='')unresolved.push('api-status-blank-not-proof-of-reported');
 if(r.value===null)unresolved.push('source-null-not-publishable');
 if(!second)unresolved.push('second-retrieval-missing');
 if(o.periodBasis==='fiscal')unresolved.push('fiscal-period-special-review');
 if(o.membershipSetId)unresolved.push('aggregate-membership-and-overlap');
 if(o.status==='estimate')unresolved.push('estimate-mode-must-remain-separate');
 // Second API request does not request footnote=y. Do not claim independent footnote match.
 const footnoteStatus=second&&Object.hasOwn(second.record,'footnote')?second.record.footnote===r.footnote?'match':'different':'not-independently-returned';
 if(footnoteStatus!=='match')unresolved.push('footnote-not-independently-confirmed');
 return {observationId:o.id,economyId:o.economyId,indicatorId:o.indicatorId,seriesCode:o.seriesCode,year:o.year,proposedMode:o.status,grade:row.grade,
  primary:{path:series.rawPath,sha256:series.rawSha256,jsonPointer:primary.pointer,recordSha256:hash(r),sourceCountryCode:r.country.id,sourceCountryName:r.country.value,value:r.value,obsStatus:r.obs_status,footnote:r.footnote??null},
  second:second?{path:series.crosscheck.path,sha256:series.crosscheck.sha256,jsonPointer:second.pointer,recordSha256:hash(second.record),value:second.record.value,obsStatus:second.record.obs_status}:null,
  normalized:{value:o.value,rawUnit:o.rawUnit,unit:o.unit,factor:o.transformation.factor,transformation:o.transformation.kind,priceBasis:o.priceBasis,currency:o.currency},
  scope:{periodBasis:o.periodBasis,periodStart:o.periodStart,periodEnd:o.periodEnd,periodNote:o.periodNote,geographyScope:o.geographyScope,populationScope:o.populationScope,methodologyId:o.methodologyId,membershipSetId:o.membershipSetId,scopeKey:o.scopeKey},
  citation:{id:c.id,url,reference,sha256:row.citationSha256},observationSha256:row.observationSha256,
  machine:{exactRawRow:true,exactNormalization:true,exactCitation:true,sourceMetadataPinned:true,secondValueAndStatusMatch:Boolean(second),footnoteStatus},
  localDecision:row.localDecision,independentEvidenceStatus:'pending-human-review',unresolved};
}
async function buildWorksheet(report){
 const {listWdiBatches}=await import('../../data/repositories/staging.js');
 const {SOURCE_CHECKS,ROW_CHECKS}=await import('../../data/quality-review.js');
 const entry=listWdiBatches().find(x=>x.id===report.batchId);
 ok(entry&&entry.manifestSha256===report.manifestSha256&&Array.isArray(report.rows)&&report.rows.length>0&&report.rows.length<=40,'Rehearsal not bound to registered batch');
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
 const checklist={source:SOURCE_CHECKS.map(([id,label])=>({id,label,state:'requires-human-evidence'})),row:ROW_CHECKS.map(([id,label])=>({id,label,state:'requires-human-evidence'}))};
 const counts={selected:rows.length,exactRawRows:rows.filter(r=>r.machine.exactRawRow).length,exactNormalizations:rows.filter(r=>r.machine.exactNormalization).length,exactCitations:rows.filter(r=>r.machine.exactCitation).length,secondValueStatusMatched:rows.filter(r=>r.machine.secondValueAndStatusMatch).length,blankRawStatus:rows.filter(r=>r.primary.obsStatus==='').length,footnoteNotIndependentlyMatched:rows.filter(r=>r.machine.footnoteStatus!=='match').length,fiscal:rows.filter(r=>r.scope.periodBasis==='fiscal').length,aggregate:rows.filter(r=>Boolean(r.scope.membershipSetId)).length,missing:rows.filter(r=>r.primary.value===null).length,estimate:rows.filter(r=>r.proposedMode==='estimate').length,localCandidates:rows.filter(r=>r.localDecision==='candidate').length,independentReviewed:0,awaitingIndependentReview:rows.length};
 const body={schemaVersion:'1.0.0',kind:'gese-first-release-evidence-worksheet',policy:POLICY,stage51ReportSha256:report.reportSha256,sourceScope:report.sourceScope,batchId:report.batchId,manifestSha256:report.manifestSha256,sourceVersion:report.sourceVersion,localPacketSha256:report.reviewPacketSha256,selection:report.selection,
  source:{id:report.source.id,sourceMetadata:{path:manifest.sourceMetadataPath,sha256:manifest.sourceMetadataSha256,lastUpdated:metaSource.lastupdated,name:metaSource.name,code:metaSource.code},sourceMetadataAfter:after?{path:'metadata/source-after.json',sha256:manifest.sourceMetadataAfterSha256,lastUpdated:afterSource.lastupdated}:null,sourceVersionDate:manifest.sourceLastUpdated,sourceMetadataUrl:manifest.sourceMetadataUrl,termsUrl:manifest.sourceTermsUrl,declaredLicense:manifest.license,periodPolicyUrl:manifest.periodPolicyUrl,indiaMetadataUrl:manifest.indiaMetadataUrl,euMembershipEvidenceUrl:manifest.euMembershipEvidenceUrl,series:[...materials.values()].map(x=>({code:x.series.code,metadataPath:x.series.metadataPath,metadataSha256:x.series.metadataSha256,metadataUrl:x.series.metadataUrl,indicatorUrl:x.series.indicatorUrl,sourceOrganization:x.metadata.sourceOrganization,sourceNote:x.metadata.sourceNote}))},
  checklist,rows,counts,
  reviewBoundary:{machineVerification:'pinned-source-replay-only',identityVerified:false,independentReviewerVerified:false,publicationAllowed:false,authorizationRequired:true,secondRetrievalIsSameProvider:true},
  status:'awaiting-independent-human-evidence-review'};
 return {...body,worksheetSha256:hash(body)};
}
async function prepare(report,packetBytes=null){return buildWorksheet(await verifyReport(report,packetBytes))}
async function verifyWorksheet(report,worksheet,packetBytes=null){
 ok(worksheet?.kind==='gese-first-release-evidence-worksheet'&&worksheet.policy===POLICY,'Not a Stage 52 worksheet');
 const expected=await prepare(report,packetBytes);
 ok(canon(worksheet)===canon(expected),'Worksheet stale, incomplete or tampered; regenerate from exact Stage 51 report and inputs');
 return expected;
}
function summary(w){return {policy:w.policy,status:w.status,batchId:w.batchId,counts:w.counts,worksheetSha256:w.worksheetSha256,publicationAllowed:false}}
function reviewView(w){
 const line=x=>String(x??'null').replace(/[\r\n]/g,' ').replace(/\|/g,'／');
 const out=['# 只供獨立人工覆核：首批研究數據證據清單','待覆核、未發布；機器同源複查不代表獨立來源或真人批准。','批次：'+w.batchId,'Stage 51 SHA-256：'+w.stage51ReportSha256,'Stage 52 SHA-256：'+w.worksheetSha256,'\n## Source（真實來源確認）',...w.checklist.source.map(c=>'- [ ] '+c.label),'\n來源條款：'+w.source.termsUrl,'期間規則：'+w.source.periodPolicyUrl,'印度元資料：'+w.source.indiaMetadataUrl,'歐盟聚合來源：'+w.source.euMembershipEvidenceUrl];
 for(const s of w.source.series)out.push('\n系列 '+s.code+' · '+s.indicatorUrl,'原始機構：'+line(s.sourceOrganization),'元資料：'+s.metadataUrl);
 for(const r of w.rows){
  out.push('\n## '+r.economyId+' / '+r.year+' / '+r.seriesCode,'Observation ID: '+r.observationId,'原始值：'+line(r.primary.value)+' '+r.normalized.rawUnit+'；換算值：'+line(r.normalized.value)+' '+r.normalized.unit,'原始定位：'+r.primary.path+' '+r.primary.jsonPointer,'原始檔 SHA-256：'+r.primary.sha256,'第二次查詢定位：'+(r.second?r.second.path+' '+r.second.jsonPointer:'未完成'),'API 狀態：'+(r.primary.obsStatus||'空白，不能視為實績'),'擬定模式：'+r.proposedMode+'；期間：'+r.scope.periodStart+' 至 '+r.scope.periodEnd+'（'+r.scope.periodBasis+'，待確認）','聚合：'+(r.scope.membershipSetId||'非登記聚合'),'引證：'+r.citation.url,'未決事項：'+r.unresolved.join(', '),...w.checklist.row.map(c=>'- [ ] '+c.label),'覆核備註：（由真正覆核者填寫實際證據／理由）');
 }
 return out.join('\n')+'\n';
}
module.exports={POLICY,MAX_WORKSHEET,pinned,evidenceRow,buildWorksheet,prepare,verifyWorksheet,summary,reviewView};
