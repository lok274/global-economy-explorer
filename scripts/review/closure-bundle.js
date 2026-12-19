// Stage 48: local-only canonical evidence package; replay existing contracts, never approve or publish.
const {readModel}=require('./packet');
const KIND='gese-wdi-review-closure-bundle',VERSION='1.0.0',MiB=1024*1024,KiB=1024;
const MAX_BUNDLE_BYTES=24*MiB;
const limits=Object.freeze({collection:2*MiB,findingsReports:2*MiB,reconciliation:2*MiB,planManifest:128*KiB,priorReceipt:128*KiB,handoffs:16*KiB,progress:128*KiB});
const roles=Object.freeze(Object.keys(limits));
const environments=Object.freeze(['production','preview','development']);
const need=(condition,message)=>{if(!condition)throw Error(message)};
const exact=(v,k)=>v!==null&&typeof v==='object'&&!Array.isArray(v)&&Object.getPrototypeOf(v)===Object.prototype&&Object.keys(v).length===k.length&&k.every(key=>Object.hasOwn(v,key));
const byteSize=v=>Buffer.byteLength(JSON.stringify(v),'utf8');
const blob=v=>new Blob([JSON.stringify(v)],{type:'application/json'});
function parseJson(bytes,max){
 need(Buffer.isBuffer(bytes)&&bytes.length>0&&bytes.length<=max,'JSON file size outside allowed bound');
 try{return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes))}catch{throw Error('Invalid UTF-8 JSON')}
}
function enforceEvidenceBounds(evidence){
 need(exact(evidence,roles),'Invalid evidence roles');
 let total=0;
 for(const role of roles){
  const list=role==='findingsReports'||role==='handoffs';
  const values=list?evidence[role]:[evidence[role]];
  if(list)need(Array.isArray(values)&&values.length>=(role==='findingsReports'?2:1)&&values.length<=(role==='findingsReports'?8:80),'Invalid number of ordered evidence inputs');
  for(const v of values){
   need(v!==null&&typeof v==='object'&&!Array.isArray(v),'Evidence must be a JSON object');
   const bytes=byteSize(v);need(bytes>0&&bytes<=limits[role],'Evidence member exceeds size bound');total+=bytes;
   need(total<=MAX_BUNDLE_BYTES,'Evidence aggregate exceeds size bound');
  }
 }
}
async function createBundle(environment,evidence){
 need(environments.includes(environment),'Explicit environment required');
 enforceEvidenceBounds(evidence);
 // Never resolve source paths from evidence. readModel verifies a registered, pinned local snapshot.
 const model=await readModel(evidence.collection.batchId);
 const {validateCollectionSnapshot}=await import('../../review/collection-snapshot.js');
 const {openFindingsScope,validateFindingsReport}=await import('../../review/findings-model.js');
 const {reconcileFindingsReports,createReconciliationReport}=await import('../../review/findings-reconciliation.js');
 const {verifyReconciliationReplay,createConflictFollowupPlan}=await import('../../review/conflict-followup.js');
 const {verifyFollowupManifest,auditFollowupHandoffs,replayFollowupAuditSelection}=await import('../../review/followup-manifest.js');
 const {validateReviewPlan}=await import('../../review/plan-model.js');
 const {verifyHandoffAuditReceipt,createHandoffAuditReceipt}=await import('../../review/handoff-audit-receipt.js');
 const {verifyRemediationProgress}=await import('../../review/remediation-progress.js');
 const {digest,freeze}=await import('../../review/portable-json.js');
 // Canonical objects are rebuilt, never copied arbitrary original keys, raw bytes or file names.
 const collection=await validateCollectionSnapshot(model,environment,evidence.collection);
 const scope=await openFindingsScope(model,environment,blob(collection));
 const findingsReports=[];
 for(const v of evidence.findingsReports)findingsReports.push(await validateFindingsReport(scope,v));
 const result=await reconcileFindingsReports(scope,findingsReports.map(blob));
 const proof=await verifyReconciliationReplay(scope,result,blob(evidence.reconciliation));
 const reconciliation=await createReconciliationReport(scope,result);
 // The imported mode/size are selectors only; the exact manifest must replay.
 const plan=createConflictFollowupPlan(scope,result,proof,{mode:evidence.planManifest.mode,size:evidence.planManifest.size});
 const args=[model,environment,scope,result,proof,plan];
 const certificate=await verifyFollowupManifest(...args,blob(evidence.planManifest));
 const handoffs=[];
 for(const v of evidence.handoffs)handoffs.push(await validateReviewPlan(model,environment,v));
 const auditArgs=[...args,certificate];
 const audit=await auditFollowupHandoffs(...auditArgs,handoffs.map(blob));
 const progress=await verifyRemediationProgress(...auditArgs,audit,blob(evidence.priorReceipt),blob(evidence.progress));
 const priorAudit=await replayFollowupAuditSelection(...auditArgs,audit,evidence.priorReceipt.inputs.map(v=>v.sha256));
 const {receipt:priorReceipt}=await verifyHandoffAuditReceipt(...auditArgs,priorAudit,blob(evidence.priorReceipt));
 const afterReceipt=await createHandoffAuditReceipt(...auditArgs,audit);
 need(progress.beforeReceiptSha256===priorReceipt.sha256&&progress.afterReceiptSha256===afterReceipt.sha256,'Receipt chain mismatch');
 const body={kind:KIND,schemaVersion:VERSION,environment,...model.key,
  evidence:{collection,findingsReports,reconciliation,planManifest:certificate.manifest,priorReceipt,handoffs,progress},
  summary:{reportInputs:findingsReports.length,handoffInputs:handoffs.length,expectedGroups:progress.expectedGroups,expectedRecords:progress.expectedRecords,
   beforeGroups:progress.beforeGroups,beforeRecords:progress.beforeRecords,afterGroups:progress.afterGroups,afterRecords:progress.afterRecords,
   addedGroups:progress.addedGroups,addedRecords:progress.addedRecords,missingGroups:progress.missingGroups,missingRecords:progress.missingRecords,
   selectionCoverageComplete:progress.complete,beforeReceiptSha256:priorReceipt.sha256,afterReceiptSha256:afterReceipt.sha256,progressSha256:progress.sha256},
  identityVerified:false,approvedForFormalUse:false};
 const bundle=freeze({...body,sha256:await digest(body)});
 need(byteSize(bundle)+1<=MAX_BUNDLE_BYTES,'Closure bundle exceeds 24 MiB');return bundle;
}
async function verifyBundle(environment,value){
 need(environments.includes(environment),'Explicit environment required');
 need(exact(value,['kind','schemaVersion','environment','batchId','manifestSha256','sourceVersion','evidence','summary','identityVerified','approvedForFormalUse','sha256'])&&value.kind===KIND&&value.schemaVersion===VERSION&&value.environment===environment&&typeof value.sha256==='string'&&/^[a-f0-9]{64}$/.test(value.sha256)&&byteSize(value)<=MAX_BUNDLE_BYTES,'Invalid closure bundle format or environment');
 const expected=await createBundle(environment,value.evidence);
 const {same}=await import('../../review/portable-json.js');
 need(same(expected,value),'Closure bundle differs from exact original evidence replay');return expected;
}
function summary(bundle){
 return {kind:KIND,schemaVersion:VERSION,environment:bundle.environment,batchId:bundle.batchId,sha256:bundle.sha256,...bundle.summary,identityVerified:false,approvedForFormalUse:false,verification:'exact-evidence-replay-not-authentication'};
}
module.exports={KIND,VERSION,MAX_BUNDLE_BYTES,limits,roles,environments,parseJson,createBundle,verifyBundle,summary};
