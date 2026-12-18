// Stage 36: portable work selection only. No observation values, review decisions or authority.
import { QUALITY_POLICY_VERSION } from "../data/quality-review.js";
const PLAN_KIND='gese-wdi-review-worklist',PLAN_VERSION='1.0.0',MAX_PLAN_ROWS=30,MAX_PLAN_BYTES=16*1024;
const ENVIRONMENTS=['production','preview','development'];
const STATUSES=['pending','stale','candidate','confirmedMissing','needsCorrection','rejected'];
const keys=['kind','schemaVersion','qualityPolicyVersion','environment','batchId','manifestSha256','sourceVersion','observationIds','sha256'];
const need=(ok,message)=>{if(!ok)throw Error(message)};
const exact=(v,ks)=>v!==null&&typeof v==='object'&&!Array.isArray(v)&&Object.getPrototypeOf(v)===Object.prototype&&Object.keys(v).length===ks.length&&ks.every(k=>Object.hasOwn(v,k));
const sha=v=>typeof v==='string'&&/^[a-f0-9]{64}$/.test(v);
function checkedIds(model,ids,{allowEmpty=false}={}){
  need(Array.isArray(ids)&&ids.length<=(MAX_PLAN_ROWS)&&(allowEmpty||ids.length>0)&&new Set(ids).size===ids.length&&ids.every(id=>typeof id==='string'&&model.quality(id)),'清單必須包含同一批次的唯一觀測識別碼（最多 30 筆）');
  return [...ids].sort();
}
function addPlanRows(model,current,additional){
  const old=checkedIds(model,current,{allowEmpty:true});
  // Never truncate a filtered selection; duplicates across existing and new selection are deduplicated.
  const more=checkedIds(model,additional,{allowEmpty:true}),next=[...new Set([...old,...more])].sort();
  need(next.length<=MAX_PLAN_ROWS,'加入後將超過 30 筆；請縮窄篩選或先移除記錄。');
  return next;
}
function planProgress(model,ids,statusOf=()=> 'pending'){
  const rows=checkedIds(model,ids,{allowEmpty:true}).map(id=>{
    const q=model.quality(id),o=q.observation,localStatus=statusOf(id);
    need(STATUSES.includes(localStatus),'未知本機覆核狀態');
    return {id,economyId:o.economyId,seriesCode:o.seriesCode,year:o.year,grade:q.grade,localStatus,crosschecked:q.crosschecked,missing:q.missing,mapping:q.mapping};
  });
  const counts=Object.fromEntries(STATUSES.map(s=>[s,rows.filter(r=>r.localStatus===s).length]));
  const next=rows.find(r=>r.localStatus==='stale')||rows.find(r=>r.localStatus==='pending')||null;
  return {rows,counts,total:rows.length,recorded:rows.length-counts.pending-counts.stale,mappingMissing:rows.filter(r=>!r.mapping).length,nextId:next?.id||null,
    identityVerified:false,approvedForFormalUse:false};
}
function body(model,environment,ids){
  need(ENVIRONMENTS.includes(environment),'無效工作清單環境');
  return {kind:PLAN_KIND,schemaVersion:PLAN_VERSION,qualityPolicyVersion:QUALITY_POLICY_VERSION,environment,...model.key,observationIds:checkedIds(model,ids)};
}
async function digest(body){
  need(globalThis.crypto?.subtle,'SHA-256 不可用；請使用 HTTPS 或 localhost。');
  return Array.from(new Uint8Array(await globalThis.crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(body)))),n=>n.toString(16).padStart(2,'0')).join('');
}
async function createReviewPlan(model,environment,ids){
  const b=body(model,environment,ids);return {...b,sha256:await digest(b)};
}
async function validateReviewPlan(model,environment,value){
  need(exact(value,keys)&&value.kind===PLAN_KIND&&value.schemaVersion===PLAN_VERSION&&value.qualityPolicyVersion===QUALITY_POLICY_VERSION&&sha(value.sha256),'無效工作清單格式或政策版本（不是覆核封包）');
  need(value.environment===environment&&value.batchId===model.key.batchId&&value.manifestSha256===model.key.manifestSha256&&value.sourceVersion===model.key.sourceVersion,'工作清單環境／批次／快照版本不符');
  const expected=await createReviewPlan(model,environment,value.observationIds);
  need(JSON.stringify(value.observationIds)===JSON.stringify(expected.observationIds)&&value.sha256===expected.sha256,'工作清單排序或 SHA-256 不符');
  return expected;
}
async function readReviewPlan(model,environment,file){
  need(file&&Number.isSafeInteger(file.size)&&file.size>0&&file.size<=MAX_PLAN_BYTES,'只接受 16 KiB 內的工作清單 JSON');
  const bytes=await file.arrayBuffer();need(bytes.byteLength===file.size&&bytes.byteLength<=MAX_PLAN_BYTES,'檔案大小不符');
  let value;try{value=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes))}catch{throw Error('無效 UTF-8 JSON')}
  return validateReviewPlan(model,environment,value);
}
export { PLAN_KIND,PLAN_VERSION,MAX_PLAN_ROWS,MAX_PLAN_BYTES,addPlanRows,planProgress,createReviewPlan,validateReviewPlan,readReviewPlan };
