// Stage 46: evidence of selected coverage improvement only, not delivery or adjudication.
import {replayFollowupAuditSelection,hashAuditValue,sameAuditValue as same,freezeAuditValue as freeze} from './followup-manifest.js';
import {receiptEligibility,createHandoffAuditReceipt,verifyHandoffAuditReceipt,MAX_RECEIPT_BYTES} from './handoff-audit-receipt.js';
const KIND='gese-wdi-remediation-progress',VERSION='1.0.0',MAX_PROGRESS_BYTES=128*1024;
const need=(ok,msg)=>{if(!ok)throw Error(msg)},cancel=signal=>need(!signal?.aborted,'修補核驗已取消');
async function read(file,max,signal){
 cancel(signal);need(file&&Number.isSafeInteger(file.size)&&file.size>0&&file.size<=max,'只接受 128 KiB 內的 JSON');
 let bytes;try{bytes=await file.arrayBuffer()}catch{cancel(signal);throw Error('不能讀取修補核驗檔案')}
 cancel(signal);need(bytes instanceof ArrayBuffer&&bytes.byteLength===file.size,'修補核驗檔案大小不符');
 try{return {bytes,value:JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes))}}catch{throw Error('無效 UTF-8 修補核驗 JSON')}
}
async function createRemediationProgress(model,environment,scope,result,proof,plan,certificate,audit,priorFile,{signal}={}){
 cancel(signal);const args=[model,environment,scope,result,proof,plan,certificate],e=receiptEligibility(...args,audit);need(e.eligible,e.reason);
 const {bytes,value}=await read(priorFile,MAX_RECEIPT_BYTES,signal);
 need(value?.kind==='gese-wdi-handoff-audit-receipt'&&Array.isArray(value.inputs)&&value.inputs.length>=1&&value.inputs.length<=80,'須選取有效的原 Stage 45 審計收據');
 // Only use the untrusted input list to locate candidate original files, never as evidence.
 const priorAudit=await replayFollowupAuditSelection(...args,audit,value.inputs.map(x=>x?.sha256),{signal});
 const {receipt:before}=await verifyHandoffAuditReceipt(...args,priorAudit,new Blob([bytes]),{signal});
 const after=await createHandoffAuditReceipt(...args,audit,{signal});
 need(!before.complete&&after.matched>before.matched,'須有原缺漏分組新增精確配對；重複或完整原收據不構成修補進度');
 const groups=before.groups.map((g,i)=>{const next=after.groups[i];need(g.number===next.number&&g.sha256===next.sha256&&g.records===next.records&&(g.status!=='matched'||next.status==='matched'),'修補前後分組不符或覆蓋倒退');return {number:g.number,records:g.records,sha256:g.sha256,status:g.status==='matched'?'retained':next.status==='matched'?'added':'missing'}});
 const added=groups.filter(g=>g.status==='added'),missing=groups.filter(g=>g.status==='missing');
 const body={kind:KIND,schemaVersion:VERSION,qualityPolicyVersion:after.qualityPolicyVersion,environment,batchId:after.batchId,manifestSha256:after.manifestSha256,sourceVersion:after.sourceVersion,collectionSha256:after.collectionSha256,reconciliationSha256:after.reconciliationSha256,planManifestSha256:after.planManifestSha256,beforeReceiptSha256:before.sha256,afterReceiptSha256:after.sha256,expectedGroups:after.expectedGroups,expectedRecords:after.expectedRecords,beforeGroups:before.matched,beforeRecords:before.matchedRecords,beforeInputs:before.inputs.length,afterGroups:after.matched,afterRecords:after.matchedRecords,afterInputs:after.inputs.length,addedGroups:added.length,addedRecords:added.reduce((n,g)=>n+g.records,0),missingGroups:missing.length,missingRecords:after.missingRecords,complete:after.complete,groups,identityVerified:false,approvedForFormalUse:false};
 const sha256=await hashAuditValue(body);cancel(signal);
 const report=freeze({...body,sha256});need(new TextEncoder().encode(JSON.stringify(report)+'\n').byteLength<=MAX_PROGRESS_BYTES,'修補進度報告超過 128 KiB');return report;
}
async function verifyRemediationProgress(model,environment,scope,result,proof,plan,certificate,audit,priorFile,reportFile,{signal}={}){
 const {value}=await read(reportFile,MAX_PROGRESS_BYTES,signal);
 const expected=await createRemediationProgress(model,environment,scope,result,proof,plan,certificate,audit,priorFile,{signal});cancel(signal);
 need(same(expected,value),'修補進度報告與前後原件重演不符');return expected;
}
export {KIND,VERSION,MAX_PROGRESS_BYTES,createRemediationProgress,verifyRemediationProgress};
