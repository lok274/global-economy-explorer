// Stage 43: verify a historical summary against the exact current Stage 42 replay.
// Only an authenticated in-memory replay can supply follow-up observations.
import { createReconciliationReport,findingsReconciliationEligibility,MAX_EXPORT_BYTES } from './findings-reconciliation.js';
import { createReviewPlan,MAX_PLAN_ROWS } from './plan-model.js';
const GROUP_SIZES=Object.freeze([10,20,MAX_PLAN_ROWS]);
const MODES=Object.freeze({all:'全部建議再覆核',conflict:'狀態衝突',partial:'部分一致',evidence:'需要證據'});
const proofs=new WeakMap(),plans=new WeakMap(),need=(ok,msg)=>{if(!ok)throw Error(msg)};
const cancelled=signal=>need(!signal?.aborted,'摘要核驗已取消');
// Compare only along the bounded, locally generated expected structure. Object key order
// and whitespace are irrelevant; array order, types, fields and all digests are exact.
function same(expected,actual){
 if(expected===null||typeof expected!=='object')return expected===actual;
 if(Array.isArray(expected))return Array.isArray(actual)&&expected.length===actual.length&&expected.every((v,i)=>same(v,actual[i]));
 return actual!==null&&typeof actual==='object'&&!Array.isArray(actual)&&Object.getPrototypeOf(actual)===Object.prototype&&Object.keys(expected).length===Object.keys(actual).length&&Object.keys(expected).every(k=>Object.hasOwn(actual,k)&&same(expected[k],actual[k]));
}
const needsFollowup=r=>r.classification==='conflict'||r.classification==='partial'||r.needsEvidence;
const matches=(r,mode)=>mode==='all'||(mode==='evidence'?r.needsEvidence:r.classification===mode);
async function verifyReconciliationReplay(scope,result,file,{signal}={}){
 cancelled(signal);const eligibility=findingsReconciliationEligibility(scope,result);need(eligibility.eligible,eligibility.reason);
 need(file&&Number.isSafeInteger(file.size)&&file.size>0&&file.size<=MAX_EXPORT_BYTES,'只接受 2 MiB 內的 Stage 42 核對摘要 JSON');
 let bytes;try{bytes=await file.arrayBuffer()}catch{cancelled(signal);throw Error('無法讀取核對摘要')}
 cancelled(signal);need(bytes instanceof ArrayBuffer&&bytes.byteLength===file.size&&bytes.byteLength<=MAX_EXPORT_BYTES,'摘要檔案大小不符');
 let value;try{value=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes))}catch{throw Error('無效 UTF-8 摘要 JSON')}
 const expected=await createReconciliationReport(scope,result);cancelled(signal);
 need(same(expected,value),'摘要與本次原件重演不符（包括版本、輸入次序、所有欄位或 SHA-256）');
 const eligible=result.rows.filter(needsFollowup),proof=Object.freeze({sha256:expected.sha256,selected:result.selected,eligible:eligible.length,conflict:result.counts.conflict,partial:result.counts.partial,evidenceNeeded:result.evidenceNeeded,identityVerified:false,approvedForFormalUse:false});
 proofs.set(proof,{scope,result});return proof;
}
function followupEligibility(scope,result,proof){
 const bound=proofs.get(proof);
 if(!findingsReconciliationEligibility(scope,result).eligible||!bound||bound.scope!==scope||bound.result!==result)return {eligible:false,reason:'須先以本次原件重演核驗 Stage 42 摘要。'};
 return {eligible:true,reason:'摘要與原件重演完全一致；可規劃再覆核，不代表正式核准。'};
}
function createConflictFollowupPlan(scope,result,proof,{mode='all',size=MAX_PLAN_ROWS}={}){
 const state=followupEligibility(scope,result,proof);need(state.eligible,state.reason);
 need(typeof mode==='string'&&Object.hasOwn(MODES,mode)&&GROUP_SIZES.includes(size),'無效再覆核規劃條件');
 const rows=result.rows.filter(r=>needsFollowup(r)&&matches(r,mode)).sort((a,b)=>a.row.id<b.row.id?-1:a.row.id>b.row.id?1:0),groups=[];
 for(let i=0;i<rows.length;i+=size){const part=Object.freeze(rows.slice(i,i+size));groups.push(Object.freeze({number:groups.length+1,rows:part,observationIds:Object.freeze(part.map(r=>r.row.id))}))}
 const plan=Object.freeze({sourceSha256:proof.sha256,collectionSha256:scope.collectionSha256,mode,size,eligible:proof.eligible,selected:rows.length,outsideFilter:proof.eligible-rows.length,groups:Object.freeze(groups),identityVerified:false,approvedForFormalUse:false});
 plans.set(plan,{scope,result,proof});return plan;
}
async function createConflictHandoff(model,environment,scope,result,proof,plan,number){
 const bound=plans.get(plan);need(bound&&bound.scope===scope&&bound.result===result&&bound.proof===proof&&followupEligibility(scope,result,proof).eligible,'再覆核規劃已失效；請重新核驗及規劃。');
 need(environment===scope.environment&&['batchId','manifestSha256','sourceVersion'].every(k=>model?.key?.[k]===scope[k]),'交接環境／批次／快照版本不符');
 need(Number.isSafeInteger(number)&&number>=1&&number<=plan.groups.length,'請選擇有效的再覆核分組');
 // Stage 36's unchanged handoff carries no claim, decision, identity or new authority.
 return createReviewPlan(model,environment,plan.groups[number-1].observationIds);
}
export {GROUP_SIZES,MODES,verifyReconciliationReplay,followupEligibility,createConflictFollowupPlan,createConflictHandoff};
