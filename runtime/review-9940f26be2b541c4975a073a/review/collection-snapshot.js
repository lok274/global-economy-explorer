// Stage 40: portable canonical collection of validated selections, not a report or authority.
import { QUALITY_POLICY_VERSION } from "../data/quality-review.js";
import { validateReviewPlan,MAX_PLAN_BYTES } from "./plan-model.js";
import { isVerifiedAuditFor,verifiedAuditWorklists,reconcileWorklists,MIN_AUDIT_FILES,MAX_AUDIT_FILES } from "./worklist-audit-model.js";
const SNAPSHOT_KIND='gese-wdi-worklist-collection',SNAPSHOT_VERSION='1.0.0',MAX_SNAPSHOT_BYTES=2*1024*1024;
const keys=['kind','schemaVersion','qualityPolicyVersion','environment','batchId','manifestSha256','sourceVersion','worklists','sha256'];
const need=(ok,message)=>{if(!ok)throw Error(message)};
const exact=(v,ks)=>v!==null&&typeof v==='object'&&!Array.isArray(v)&&Object.getPrototypeOf(v)===Object.prototype&&Object.keys(v).length===ks.length&&ks.every(k=>Object.hasOwn(v,k));
const sha=v=>typeof v==='string'&&/^[a-f0-9]{64}$/.test(v);
const bytes=v=>new TextEncoder().encode(JSON.stringify(v)).byteLength;
const checkCancelled=signal=>{if(signal?.aborted)throw Error('快照操作已取消；收集已變更。')};
function snapshotEligibility(model,environment,audit){
  if(!isVerifiedAuditFor(model,environment,audit))return {eligible:false,reason:'請先執行目前收集的核對。'};
  if(!audit.comparisonAvailable||!audit.allInputsValid)return {eligible:false,reason:'至少兩份不同有效清單且沒有無效檔案，才可匯出集合快照。'};
  return {eligible:true,reason:'可匯出已驗證清單集合，不含覆核決定或發布授權。'};
}
function body(model,environment,worklists){
  need(['production','preview','development'].includes(environment),'無效快照環境');
  need(Array.isArray(worklists)&&worklists.length>=MIN_AUDIT_FILES&&worklists.length<=MAX_AUDIT_FILES,'集合須包含 2–80 份交接清單');
  need(new Set(worklists.map(w=>w.sha256)).size>=2,'集合須包含至少兩份不同有效清單');
  return {kind:SNAPSHOT_KIND,schemaVersion:SNAPSHOT_VERSION,qualityPolicyVersion:QUALITY_POLICY_VERSION,environment,...model.key,worklists};
}
async function digest(value){
  need(globalThis.crypto?.subtle,'SHA-256 不可用；請使用 HTTPS 或 localhost。');
  return Array.from(new Uint8Array(await globalThis.crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(value)))),n=>n.toString(16).padStart(2,'0')).join('');
}
async function seal(model,environment,worklists){
  const b=body(model,environment,worklists),value={...b,sha256:await digest(b)};
  need(bytes(value)+1<=MAX_SNAPSHOT_BYTES,'集合快照超過 2 MiB');return value;
}
async function createCollectionSnapshot(model,environment,audit){
  const status=snapshotEligibility(model,environment,audit);need(status.eligible,status.reason);
  return seal(model,environment,verifiedAuditWorklists(model,environment,audit));
}
async function validateCollectionSnapshot(model,environment,value,{signal}={}){
  checkCancelled(signal);
  need(exact(value,keys)&&value.kind===SNAPSHOT_KIND&&value.schemaVersion===SNAPSHOT_VERSION&&value.qualityPolicyVersion===QUALITY_POLICY_VERSION&&sha(value.sha256),'無效集合快照格式或政策版本（不是覆核封包）');
  need(value.environment===environment&&value.batchId===model.key.batchId&&value.manifestSha256===model.key.manifestSha256&&value.sourceVersion===model.key.sourceVersion,'集合快照環境／批次／快照版本不符');
  need(Array.isArray(value.worklists)&&value.worklists.length>=MIN_AUDIT_FILES&&value.worklists.length<=MAX_AUDIT_FILES,'集合須包含 2–80 份交接清單');
  const worklists=[];
  for(const member of value.worklists){
    checkCancelled(signal);need(bytes(member)<=MAX_PLAN_BYTES,'集合內單份交接清單超過 16 KiB');
    const verified=await validateReviewPlan(model,environment,member);checkCancelled(signal);
    worklists.push(Object.freeze({...verified,observationIds:Object.freeze(verified.observationIds)}));
  }
  const expected=await seal(model,environment,Object.freeze(worklists));checkCancelled(signal);
  need(expected.sha256===value.sha256,'集合快照 SHA-256 不符');return Object.freeze(expected);
}
async function readCollectionSnapshot(model,environment,file,{signal}={}){
  checkCancelled(signal);
  need(file&&Number.isSafeInteger(file.size)&&file.size>0&&file.size<=MAX_SNAPSHOT_BYTES,'只接受 2 MiB 內的集合快照 JSON');
  const data=await file.arrayBuffer();checkCancelled(signal);need(data.byteLength===file.size&&data.byteLength<=MAX_SNAPSHOT_BYTES,'集合快照檔案大小不符');
  let value;try{value=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(data))}catch{throw Error('無效 UTF-8 JSON')}
  const snapshot=await validateCollectionSnapshot(model,environment,value,{signal});
  const files=Object.freeze(snapshot.worklists.map(w=>new Blob([JSON.stringify(w)],{type:'application/json'})));
  // Preview is freshly computed from canonical member bytes, never imported coverage claims.
  const audit=await reconcileWorklists(model,environment,files,{signal});checkCancelled(signal);
  need(audit.allInputsValid&&audit.comparisonAvailable,'集合成員無法重新核對');
  return Object.freeze({snapshot,files,audit});
}
export {SNAPSHOT_KIND,SNAPSHOT_VERSION,MAX_SNAPSHOT_BYTES,snapshotEligibility,createCollectionSnapshot,validateCollectionSnapshot,readCollectionSnapshot};
