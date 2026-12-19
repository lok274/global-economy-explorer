/* WDI machine quality and review-packet policy. No publication or identity authority.
 * All quality grades are derived from a validated and pinned staging snapshot.
 * Keep policy version immutable when changing decision semantics. */
import { compileVersionedEvidence } from "./evidence-version-router.js";

const REVIEW_SCHEMA_VERSION='1.0.0',QUALITY_POLICY_VERSION='wdi-quality-review-1';
const SOURCE_CHECKS=Object.freeze([
  ['sourceIdentity','官方來源、資料集、版本及原始檔'],
  ['sourceRights','授權、再使用及原始機構歸屬'],
  ['sourceMethod','指標元資料及統計方法限制']
].map(Object.freeze));
const ROW_CHECKS=Object.freeze([
  ['rawRecord','原始記錄、數值與明示缺失'],
  ['citation','精確引證、來源代碼及快照定位'],
  ['unitConversion','單位、尺度、價格基礎及轉換'],
  ['period','實際參考期間、年度標籤及財政年'],
  ['status','逐筆實績／估計／預測分類（不是只看 API 空白）'],
  ['scopeMethod','地理、母體、方法、聚合成員與可比性']
].map(Object.freeze));
const DECISIONS=Object.freeze({source:['confirm_source','needs_correction','reject'],observation:['approve_candidate','confirm_missing','needs_correction','reject']});
const GRADES=Object.freeze({A:'A · 有值、同源複查通過',B:'B · 有值、第二次查詢未完成',C:'C · 來源明示缺失'});
const required=(ok,msg)=>{if(!ok)throw Error(msg)};
const exactKeys=(o,keys)=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).length===keys.length&&keys.every(k=>Object.hasOwn(o,k));
const isLogin=s=>typeof s==='string'&&/^[A-Za-z0-9](?:[A-Za-z0-9-]{0,37}[A-Za-z0-9])?$/.test(s)&&!s.includes('--');
const utc=s=>typeof s==='string'&&/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString()===s;
const asUtc=date=>{required(date instanceof Date&&Number.isFinite(+date),'無效覆核時間');return date.toISOString()};
const checksFor=type=>type==='source'?SOURCE_CHECKS:type==='observation'?ROW_CHECKS:null;
const defaultChecks=type=>Object.fromEntries(checksFor(type).map(([k])=>[k,false]));
const packetKeys=['schemaVersion','policyVersion','status','batchId','manifestSha256','sourceVersion','reviewerLogin','createdAtUtc','events'];
const eventKeys=['sequence','targetType','targetId','decision','checks','note','recordedAtUtc'];
const MAX_EVENTS=4000,MAX_PACKET_BYTES=4*1024*1024;
function createQualityReviewModel({manifest,stage,context},entry){
  required(entry&&manifest.batchId===entry.id&&/^[a-f0-9]{64}$/.test(entry.manifestSha256),'待覆核批次或 manifest hash 不符');
  const b=stage.bundle,p=compileVersionedEvidence(b,context);
  required(p.valid&&!p.sources.length&&!p.citations.length&&!p.claims.length&&!Object.values(p.observations).flat().length,'品質評級只接受已驗證且未發布的契約');
  required(b.sources.length===1&&[...b.sources,...b.citations,...Object.values(b.observations).flat()].every(r=>r.publicationStatus==='draft'&&r.review===null&&r.publishedAt===null),'不接受已覆核或已發布資料');
  const source=b.sources[0];required(source.version===manifest.sourceVersion&&source.id==='SRC.'+manifest.sourceVersion,'來源及批次版本不符');
  const series=new Map(manifest.series.map(s=>[s.code,s]));
  const rows=Object.values(b.observations).flat(),byId=new Map(),citations=new Map(b.citations.map(c=>[c.id,c]));
  const bySeries=new Map(),counts={A:0,B:0,C:0,missing:0,crosschecked:0,mappingMissing:0};
  for(const o of rows){
    const conf=series.get(o.seriesCode),c=citations.get(o.primaryCitationId),ind=context.indicators[o.indicatorId];
    required(conf&&c&&c.target.id===o.id&&c.sourceRef===source.id&&!byId.has(o.id),'缺少逐筆引證或識別碼重複');
    const crosschecked=Boolean(conf.crosscheck),missing=o.value===null,grade=missing?'C':crosschecked?'A':'B';
    const mapping=Boolean(ind?.comparisonSeries?.some(m=>m.sourceId===source.catalogId&&m.seriesCode===o.seriesCode&&m.methodologyId===o.methodologyId&&m.scopeKey===o.scopeKey));
    const blockers=[];
    if(missing)blockers.push('來源缺失；只可確認缺失，不可提出數值發布');
    if(!crosschecked)blockers.push('尚未完成同來源第二次查詢');
    if(!mapping)blockers.push('正式比較系列／方法／範圍映射尚未核准');
    if(o.status==='reported')blockers.push('擬定 reported；逐筆實績／估計狀態須核對');
    if(o.status==='estimate')blockers.push('ILO 模型估計；不可改列實績');
    if(o.periodBasis==='fiscal')blockers.push('財政年期間須核對');
    if(o.membershipSetId)blockers.push('區域聚合成員範圍及權重須核對');
    const q=Object.freeze({observation:o,citation:c,grade,crosschecked,missing,mapping,blockers:Object.freeze(blockers)});
    byId.set(o.id,q);counts[grade]++;if(missing)counts.missing++;if(crosschecked)counts.crosschecked++;if(!mapping)counts.mappingMissing++;
    if(!bySeries.has(o.seriesCode))bySeries.set(o.seriesCode,{code:o.seriesCode,A:0,B:0,C:0,missing:0,crosschecked:0,mappingMissing:0,total:0});
    const s=bySeries.get(o.seriesCode);s[grade]++;s.total++;if(missing)s.missing++;if(crosschecked)s.crosschecked++;if(!mapping)s.mappingMissing++;
  }
  required(rows.length===stage.summary.records&&counts.crosschecked===stage.summary.machineRechecked&&counts.missing===stage.summary.missing,'品質評級與已驗證批次摘要不一致');
  const key=Object.freeze({batchId:manifest.batchId,manifestSha256:entry.manifestSha256,sourceVersion:manifest.sourceVersion});
  return Object.freeze({key,source,rows:Object.freeze(rows.slice()),quality:id=>byId.get(id),counts:Object.freeze({...counts,total:rows.length}),series:Object.freeze([...bySeries.values()].map(Object.freeze)),
    retrievedAtUtc:manifest.retrievedAtUtc||manifest.retrievedAt+'T00:00:00.000Z'});
}
function newReviewPacket(model,login,date=new Date()){
  required(isLogin(login),'請輸入有效 GitHub 帳戶名稱（不是密碼或電郵）');
  required(login.toLowerCase()!==String(model.source.editor).trim().toLowerCase(),'覆核者不能是編輯者');
  const stamp=asUtc(date);required(stamp>=model.retrievedAtUtc,'覆核不得早於擷取時間');
  return {schemaVersion:REVIEW_SCHEMA_VERSION,policyVersion:QUALITY_POLICY_VERSION,status:'local_unattested',...model.key,reviewerLogin:login.toLowerCase(),createdAtUtc:stamp,events:[]};
}
function validateEvent(model,event,sequence,previousTime,sourceEvent,now){
  required(exactKeys(event,eventKeys)&&event.sequence===sequence,'覆核事件欄位或順序錯誤');
  const type=event.targetType,defs=checksFor(type);required(defs&&DECISIONS[type].includes(event.decision),'無效覆核決定');
  required(exactKeys(event.checks,defs.map(([k])=>k))&&Object.values(event.checks).every(x=>typeof x==='boolean'),'覆核清單欄位不合格');
  required(typeof event.note==='string'&&event.note===event.note.trim()&&event.note.length>=8&&event.note.length<=1200,'請提供具體覆核證據或原因（8–1200 字元）');
  required(utc(event.recordedAtUtc)&&event.recordedAtUtc>=previousTime&&event.recordedAtUtc<=now,'覆核事件時間無效、倒序或在未來');
  const q=type==='observation'?model.quality(event.targetId):null;
  required(type==='source'?event.targetId===model.source.id:Boolean(q),'覆核目標不屬於本批次');
  const confirming=['confirm_source','approve_candidate','confirm_missing'].includes(event.decision);
  if(confirming)required(Object.values(event.checks).every(Boolean),'確認前須完成全部覆核清單');
  if(type==='observation'&&confirming){
    required(sourceEvent?.decision==='confirm_source','必須先確認本批次來源與使用權利');
    required(q.crosschecked,'第二次 API 查詢未完成，不可確認；請保留待修正');
    required(event.decision==='confirm_missing'?q.missing:!q.missing,'來源缺失不得批准為有值；有值也不得標為來源缺失');
  }
}
function inspectReviewPacket(model,packet,date=new Date()){
  const now=asUtc(date);
  required(exactKeys(packet,packetKeys)&&packet.schemaVersion===REVIEW_SCHEMA_VERSION&&packet.policyVersion===QUALITY_POLICY_VERSION&&packet.status==='local_unattested','覆核封包格式或未驗證狀態錯誤');
  required(Object.keys(model.key).every(k=>packet[k]===model.key[k]),'覆核封包不屬於本資料版本');
  required(isLogin(packet.reviewerLogin)&&packet.reviewerLogin===packet.reviewerLogin.toLowerCase()&&packet.reviewerLogin!==String(model.source.editor).trim().toLowerCase(),'覆核者欄位無效');
  required(utc(packet.createdAtUtc)&&packet.createdAtUtc>=model.retrievedAtUtc&&packet.createdAtUtc<=now,'覆核開始時間無效');
  required(Array.isArray(packet.events)&&packet.events.length<=MAX_EVENTS,'覆核事件太多或格式錯誤');
  required(new TextEncoder().encode(JSON.stringify(packet,null,2)+"\n").length<=MAX_PACKET_BYTES,'覆核封包超出 4 MiB');
  let sourceEvent=null,previousTime=packet.createdAtUtc;
  const latest=new Map();
  packet.events.forEach((e,i)=>{validateEvent(model,e,i+1,previousTime,sourceEvent,now);previousTime=e.recordedAtUtc;if(e.targetType==='source')sourceEvent=e;else latest.set(e.targetId,e)});
  const counts={pending:0,candidate:0,confirmedMissing:0,needsCorrection:0,rejected:0,stale:0,mappingBlocked:0,eligibleForHandoff:0};
  const statusById=new Map(),candidateIds=[];
  for(const o of model.rows){
    const e=latest.get(o.id);let status='pending';
    if(e){
      if(e.decision==='needs_correction')status='needsCorrection';
      else if(e.decision==='reject')status='rejected';
      else if(sourceEvent?.decision!=='confirm_source'||sourceEvent.sequence>=e.sequence)status='stale';
      else if(e.decision==='confirm_missing')status='confirmedMissing';
      else if(e.decision==='approve_candidate'){status='candidate';candidateIds.push(o.id);if(!model.quality(o.id).mapping)counts.mappingBlocked++;else counts.eligibleForHandoff++}
    }
    counts[status]++;statusById.set(o.id,status);
  }
  return {sourceEvent,latest:id=>latest.get(id)||null,status:id=>statusById.get(id)||'pending',counts:Object.freeze(counts),candidateIds:Object.freeze(candidateIds),lastRecordedAtUtc:previousTime,identityVerified:false,approvedForFormalUse:false};
}
function appendReviewEvent(model,packet,{targetType,targetId,decision,checks,note},date=new Date()){
  const snap=inspectReviewPacket(model,packet,date);
  required(packet.events.length<MAX_EVENTS,'此封包已達事件上限，請輸出及提交審查');
  const event={sequence:packet.events.length+1,targetType,targetId,decision,checks:{...checks},note:typeof note==='string'?note.trim():note,recordedAtUtc:asUtc(date)};
  validateEvent(model,event,event.sequence,snap.lastRecordedAtUtc,snap.sourceEvent,event.recordedAtUtc);
  const next={...packet,events:[...packet.events,event]};
  inspectReviewPacket(model,next,date);return next;
}
function reviewReport(model,packet,date=new Date()){
  const s=inspectReviewPacket(model,packet,date);
  return {policyVersion:QUALITY_POLICY_VERSION,...model.key,reviewerLogin:packet.reviewerLogin,identityVerified:false,approvedForFormalUse:false,reviewEvents:packet.events.length,sourceDecision:s.sourceEvent?.decision||'pending',
    quality:model.counts,decisions:s.counts,candidateObservationIds:s.candidateIds,
    blockers:['尚須核對真實 GitHub 獨立覆核者及指定提交版本','正式發布須另行授權、符合證據契約及核准比較映射',...(s.counts.mappingBlocked?['候選記錄缺少正式比較映射']:[])]};
}
export { REVIEW_SCHEMA_VERSION, QUALITY_POLICY_VERSION, SOURCE_CHECKS, ROW_CHECKS, DECISIONS, GRADES, MAX_PACKET_BYTES, defaultChecks, createQualityReviewModel, newReviewPacket, inspectReviewPacket, appendReviewEvent, reviewReport };
