// Stage 38: partition only the gaps of an authentic in-memory Stage 37 selection audit.
import { isVerifiedAuditFor } from "./worklist-audit-model.js";
import { createReviewPlan,MAX_PLAN_ROWS } from "./plan-model.js";
const GROUP_SIZES=Object.freeze([10,20,MAX_PLAN_ROWS]),GRADES=Object.freeze(['A','B','C']);
const need=(ok,msg)=>{if(!ok)throw Error(msg)};
const plans=new WeakMap();
function gapEligibility(model,environment,audit){
  if(!isVerifiedAuditFor(model,environment,audit))return {eligible:false,reason:'請先核對目前批次及環境的交接清單。'};
  if(!audit.comparisonAvailable||!audit.allInputsValid)return {eligible:false,reason:'必須至少兩份不同有效清單，且沒有無效檔案，才可規劃缺口。'};
  return {eligible:true,reason:'僅限本次所選有效清單；未列入不代表尚未覆核或未被分配。'};
}
function createGapPlan(model,environment,audit,{seriesCode='',grade='',size=MAX_PLAN_ROWS}={}){
  const eligibility=gapEligibility(model,environment,audit);need(eligibility.eligible,eligibility.reason);
  need(typeof seriesCode==='string'&&(!seriesCode||audit.series.some(s=>s.seriesCode===seriesCode))&&typeof grade==='string'&&(!grade||GRADES.includes(grade))&&GROUP_SIZES.includes(size),'無效缺口規劃條件');
  // Stable exact ID order, independent of the input file order. No hidden priority or local review state.
  const rows=audit.rows.filter(r=>r.slots.length===0&&(!seriesCode||r.seriesCode===seriesCode)&&(!grade||r.grade===grade));
  const groups=[];
  for(let start=0;start<rows.length;start+=size){
    const groupRows=rows.slice(start,start+size),observationIds=Object.freeze(groupRows.map(r=>r.id));
    groups.push(Object.freeze({number:groups.length+1,observationIds,rows:Object.freeze(groupRows)}));
  }
  const plan=Object.freeze({batchId:audit.batchId,manifestSha256:audit.manifestSha256,sourceVersion:audit.sourceVersion,environment,
    seriesCode,grade,size,auditUnlisted:audit.unlisted,selected:rows.length,outsideFilter:audit.unlisted-rows.length,
    groups:Object.freeze(groups),coverageScope:'selected-distinct-verified-worklists-only',identityVerified:false,approvedForFormalUse:false});
  plans.set(plan,{model,environment,audit});return plan;
}
async function createGapHandoff(model,environment,audit,plan,number){
  const key=plans.get(plan);need(key&&key.model===model&&key.environment===environment&&key.audit===audit&&gapEligibility(model,environment,audit).eligible,'缺口規劃已失效；請重新核對及規劃。');
  need(Number.isSafeInteger(number)&&number>=1&&number<=plan.groups.length,'請選擇有效的規劃分組');
  // Export the ordinary Stage 36 contract only. No purported review, assignment or audit provenance in the artifact.
  return createReviewPlan(model,environment,plan.groups[number-1].observationIds);
}
export { GROUP_SIZES,GRADES,gapEligibility,createGapPlan,createGapHandoff };
