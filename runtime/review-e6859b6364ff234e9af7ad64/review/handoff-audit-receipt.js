// Stage 45: a receipt describes a verified selection, never delivery or human review.
import {QUALITY_POLICY_VERSION} from '../data/quality-review.js';
import {isCurrentFollowupAudit} from './followup-manifest.js';
import {createConflictHandoff} from './conflict-followup.js';
const KIND='gese-wdi-handoff-audit-receipt',VERSION='1.0.0',MAX_RECEIPT_BYTES=128*1024;
const verified=new WeakMap(),need=(ok,msg)=>{if(!ok)throw Error(msg)},cancelled=signal=>need(!signal?.aborted,'審計收據操作已取消');
const freeze=o=>{if(o&&typeof o==='object'&&!Object.isFrozen(o)){Object.values(o).forEach(freeze);Object.freeze(o)}return o};
const same=(a,b)=>a===null||typeof a!=='object'?a===b:Array.isArray(a)?Array.isArray(b)&&a.length===b.length&&a.every((v,i)=>same(v,b[i])):b!==null&&typeof b==='object'&&!Array.isArray(b)&&Object.getPrototypeOf(b)===Object.prototype&&Object.keys(a).length===Object.keys(b).length&&Object.keys(a).every(k=>Object.hasOwn(b,k)&&same(a[k],b[k]));
function receiptEligibility(model,environment,scope,result,proof,plan,certificate,audit){
 if(!isCurrentFollowupAudit(model,environment,scope,result,proof,plan,certificate,audit))return {eligible:false,reason:'須先執行當次已核驗計劃的交接覆蓋審計。'};
 if(audit.invalid||audit.unexpected||!audit.matched)return {eligible:false,reason:'須至少一個精確配對，且無無效或不符清單，才可核發收據或修補缺漏。'};
 return {eligible:true,reason:'可匯出所選交接審計收據；不是交付或覆核完成證明。'};
}
async function createHandoffAuditReceipt(model,environment,scope,result,proof,plan,certificate,audit,{signal}={}){
 cancelled(signal);const e=receiptEligibility(model,environment,scope,result,proof,plan,certificate,audit);need(e.eligible,e.reason);
 const body={kind:KIND,schemaVersion:VERSION,qualityPolicyVersion:QUALITY_POLICY_VERSION,environment,batchId:scope.batchId,manifestSha256:scope.manifestSha256,sourceVersion:scope.sourceVersion,collectionSha256:scope.collectionSha256,reconciliationSha256:proof.sha256,planManifestSha256:certificate.manifest.sha256,
 expectedGroups:audit.expectedGroups,expectedRecords:audit.expectedRecords,matched:audit.matched,missing:audit.missing,duplicates:audit.duplicates,unexpected:0,invalid:0,matchedRecords:audit.matchedRecords,missingRecords:audit.missingRecords,complete:audit.complete,inputs:audit.inputs,groups:audit.groups,identityVerified:false,approvedForFormalUse:false};
 need(globalThis.crypto?.subtle,'SHA-256 不可用');const sha256=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(body)))),n=>n.toString(16).padStart(2,'0')).join('');cancelled(signal);
 const receipt=freeze({...body,sha256});need(new TextEncoder().encode(JSON.stringify(receipt)+'\n').byteLength<=MAX_RECEIPT_BYTES,'審計收據超過 128 KiB');return receipt;
}
async function verifyHandoffAuditReceipt(model,environment,scope,result,proof,plan,certificate,audit,file,{signal}={}){
 cancelled(signal);const e=receiptEligibility(model,environment,scope,result,proof,plan,certificate,audit);need(e.eligible,e.reason);
 need(file&&Number.isSafeInteger(file.size)&&file.size>0&&file.size<=MAX_RECEIPT_BYTES,'只接受 128 KiB 內的交接審計收據 JSON');
 let bytes;try{bytes=await file.arrayBuffer()}catch{cancelled(signal);throw Error('不能讀取審計收據')}
 cancelled(signal);need(bytes instanceof ArrayBuffer&&bytes.byteLength===file.size,'審計收據大小不符');let value;
 try{value=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes))}catch{throw Error('無效 UTF-8 審計收據 JSON')}
 const expected=await createHandoffAuditReceipt(model,environment,scope,result,proof,plan,certificate,audit,{signal});cancelled(signal);
 need(same(expected,value),'審計收據與本次原件重演不符（包括輸入次序、分組、計數及 SHA-256）');
 const token=freeze({receipt:expected,missingGroups:expected.groups.filter(g=>g.status==='missing').map(g=>g.number),identityVerified:false,approvedForFormalUse:false});
 verified.set(token,{model,environment,scope,result,proof,plan,certificate,audit});return token;
}
function repairEligibility(model,environment,scope,result,proof,plan,certificate,audit,token){
 const b=verified.get(token);
 if(!b||b.model!==model||b.environment!==environment||b.scope!==scope||b.result!==result||b.proof!==proof||b.plan!==plan||b.certificate!==certificate||b.audit!==audit||!receiptEligibility(model,environment,scope,result,proof,plan,certificate,audit).eligible)return {eligible:false,reason:'須先重新核驗當次交接審計收據。'};
 if(!token.missingGroups.length)return {eligible:false,reason:'本次選取已完整配對，沒有缺漏分組。'};
 return {eligible:true,reason:'只可重新下載已核驗收據中的缺漏分組。'};
}
async function createMissingHandoff(model,environment,scope,result,proof,plan,certificate,audit,token,number,{signal}={}){
 cancelled(signal);const e=repairEligibility(model,environment,scope,result,proof,plan,certificate,audit,token);need(e.eligible,e.reason);
 need(Number.isSafeInteger(number)&&token.missingGroups.includes(number),'只可選取本次缺漏分組');
 const expected=token.receipt.groups.find(g=>g.number===number&&g.status==='missing');
 const handoff=await createConflictHandoff(model,environment,scope,result,proof,plan,number);cancelled(signal);
 need(expected&&handoff.sha256===expected.sha256&&handoff.observationIds.length===expected.records,'重建清單與原計劃指紋不符');return handoff;
}
export {KIND,VERSION,MAX_RECEIPT_BYTES,receiptEligibility,createHandoffAuditReceipt,verifyHandoffAuditReceipt,repairEligibility,createMissingHandoff};
