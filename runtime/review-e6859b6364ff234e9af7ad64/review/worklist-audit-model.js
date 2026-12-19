// Stage 37: reconcile selected Stage 36 worklists only. This is not reviewer assignment or approval.
import { readReviewPlan,MAX_PLAN_BYTES } from "./plan-model.js";
import { MIN_AUDIT_FILES,MAX_AUDIT_FILES } from "./worklist-collection.js";
const AUDIT_PAGE_SIZE=25;
const need=(ok,msg)=>{if(!ok)throw Error(msg)};
// An audit is a frozen in-memory result of actual validated inputs, not an importable report.
const verifiedAudits=new WeakMap();
function freezeAudit(value){if(value&&typeof value==='object'){for(const child of Object.values(value))freezeAudit(child);Object.freeze(value)}return value}
function isVerifiedAuditFor(model,environment,result){const key=verifiedAudits.get(result);return !!key&&key.model===model&&key.environment===environment}
function verifiedAuditWorklists(model,environment,result){
  need(isVerifiedAuditFor(model,environment,result)&&result.allInputsValid&&result.comparisonAvailable,'快照須來自目前批次、至少兩份不同有效且無無效輸入的核對');
  return verifiedAudits.get(result).worklists;
}
function rowProjection(model,o,slots){
  const q=model.quality(o.id);
  need(q&&q.observation===o,'批次品質模型不符');
  return {id:o.id,economyId:o.economyId,seriesCode:o.seriesCode,year:o.year,grade:q.grade,slots:[...slots]};
}
function counts(rows){
  return {total:rows.length,covered:rows.filter(r=>r.slots.length>0).length,overlap:rows.filter(r=>r.slots.length>1).length,unlisted:rows.filter(r=>r.slots.length===0).length};
}
async function reconcileWorklists(model,environment,files,{signal}={}){
  need(Array.isArray(files)&&files.length>=MIN_AUDIT_FILES&&files.length<=MAX_AUDIT_FILES,'請收集 2–80 份交接清單');
  const inputs=[],seen=new Map(),membership=new Map(),worklists=[];let mentions=0;
  const checkCancelled=()=>{if(signal?.aborted)throw Error('核對已取消；收集已變更。')};
  for(let i=0;i<files.length;i++){
    checkCancelled();const slot=i+1;
    let plan;
    try{plan=await readReviewPlan(model,environment,files[i])}
    catch(e){checkCancelled();inputs.push({slot,status:'invalid',reason:e instanceof Error?e.message:'檔案未能核對',sha256:null,records:null,duplicateOf:null});continue}
    checkCancelled();worklists.push(freezeAudit(plan));if(seen.has(plan.sha256)){inputs.push({slot,status:'duplicate',reason:'相同內容指紋；不重複計算',sha256:plan.sha256,records:plan.observationIds.length,duplicateOf:seen.get(plan.sha256)});continue}
    seen.set(plan.sha256,slot);
    inputs.push({slot,status:'verified',reason:'格式、批次、環境和內容指紋一致；非正式授權',sha256:plan.sha256,records:plan.observationIds.length,duplicateOf:null});
    for(const id of plan.observationIds){if(!membership.has(id))membership.set(id,[]);membership.get(id).push(slot);mentions++}
  }
  checkCancelled();const rows=model.rows.map(o=>rowProjection(model,o,membership.get(o.id)||[])).sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0);
  const totals=counts(rows),invalid=inputs.filter(i=>i.status==='invalid').length,duplicates=inputs.filter(i=>i.status==='duplicate').length;
  const coverageStatus=seen.size<2?'insufficient':invalid>0?'partial':totals.unlisted===0?'complete':'gaps';
  // Denominator is the current pinned batch only, never a union across source versions.
  const result=freezeAudit({batchId:model.key.batchId,manifestSha256:model.key.manifestSha256,sourceVersion:model.key.sourceVersion,environment,inputs,
    distinctValid:seen.size,invalid,duplicates,allInputsValid:invalid===0,comparisonAvailable:seen.size>=2,mentions,
    repeatedMentions:mentions-totals.covered,...totals,coverageStatus,
    series:model.series.map(s=>({seriesCode:s.code,...counts(rows.filter(r=>r.seriesCode===s.code))})),
    qualities:['A','B','C'].map(grade=>({grade,...counts(rows.filter(r=>r.grade===grade))})),rows,
    coverageScope:'selected-distinct-verified-worklists-only',identityVerified:false,approvedForFormalUse:false});
  verifiedAudits.set(result,{model,environment,worklists:Object.freeze(worklists)});return result;
}
function auditRows(result,{status='overlap',seriesCode='',offset=0}={}){
  need(result&&Array.isArray(result.rows)&&['covered','overlap','unlisted'].includes(status)&&typeof seriesCode==='string'&&(!seriesCode||result.series.some(s=>s.seriesCode===seriesCode))&&Number.isSafeInteger(offset)&&offset>=0,'無效審計顯示條件');
  const matching=result.rows.filter(r=>(!seriesCode||r.seriesCode===seriesCode)&&(status==='covered'?r.slots.length>0:status==='overlap'?r.slots.length>1:r.slots.length===0));
  const maxOffset=Math.max(0,Math.floor((matching.length-1)/AUDIT_PAGE_SIZE)*AUDIT_PAGE_SIZE);
  const start=Math.min(Math.floor(offset/AUDIT_PAGE_SIZE)*AUDIT_PAGE_SIZE,maxOffset);
  return {total:matching.length,offset:start,rows:matching.slice(start,start+AUDIT_PAGE_SIZE)};
}
export { MIN_AUDIT_FILES,MAX_AUDIT_FILES,MAX_PLAN_BYTES,AUDIT_PAGE_SIZE,reconcileWorklists,auditRows,isVerifiedAuditFor,verifiedAuditWorklists };
