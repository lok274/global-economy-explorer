// Stage 44: reproduce the exact Stage 43 partition; audit files, never human completion.
import {QUALITY_POLICY_VERSION} from '../data/quality-review.js';
import {createConflictHandoff} from './conflict-followup.js';
import {readReviewPlan,MAX_PLAN_BYTES} from './plan-model.js';
const KIND='gese-wdi-followup-manifest',VERSION='1.0.0',MAX_MANIFEST_BYTES=128*1024,MAX_FILES=80;
const verified=new WeakMap(),audited=new WeakMap(),need=(ok,msg)=>{if(!ok)throw Error(msg)},cancelled=signal=>need(!signal?.aborted,'交接核對已取消');
const freeze=o=>{if(o&&typeof o==='object'&&!Object.isFrozen(o)){Object.values(o).forEach(freeze);Object.freeze(o)}return o};
const same=(a,b)=>a===null||typeof a!=='object'?a===b:Array.isArray(a)?Array.isArray(b)&&a.length===b.length&&a.every((v,i)=>same(v,b[i])):b!==null&&typeof b==='object'&&!Array.isArray(b)&&Object.getPrototypeOf(b)===Object.prototype&&Object.keys(a).length===Object.keys(b).length&&Object.keys(a).every(k=>Object.hasOwn(b,k)&&same(a[k],b[k]));
async function hashAuditValue(body){need(globalThis.crypto?.subtle,'SHA-256 不可用');return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(body)))),n=>n.toString(16).padStart(2,'0')).join('')}
async function createFollowupManifest(model,environment,scope,result,proof,plan,{signal}={}){
 cancelled(signal);need(plan?.groups?.length>0&&plan.groups.length<=MAX_FILES,'須先生成非空的再覆核分組（最多 80 組）');
 const groups=[];
 for(let i=1;i<=plan.groups.length;i++){
  cancelled(signal);const handoff=await createConflictHandoff(model,environment,scope,result,proof,plan,i);cancelled(signal);
  groups.push({number:i,records:handoff.observationIds.length,sha256:handoff.sha256});
 }
 const body={kind:KIND,schemaVersion:VERSION,qualityPolicyVersion:QUALITY_POLICY_VERSION,environment,batchId:scope.batchId,manifestSha256:scope.manifestSha256,sourceVersion:scope.sourceVersion,collectionSha256:scope.collectionSha256,reconciliationSha256:proof.sha256,mode:plan.mode,size:plan.size,eligible:plan.eligible,selected:plan.selected,outsideFilter:plan.outsideFilter,groups,identityVerified:false,approvedForFormalUse:false};
 const sha256=await hashAuditValue(body);cancelled(signal);
 const manifest=freeze({...body,sha256});need(new TextEncoder().encode(JSON.stringify(manifest)+'\n').byteLength<=MAX_MANIFEST_BYTES,'計劃憑證超過 128 KiB');return manifest;
}
async function verifyFollowupManifest(model,environment,scope,result,proof,plan,file,{signal}={}){
 cancelled(signal);need(file&&Number.isSafeInteger(file.size)&&file.size>0&&file.size<=MAX_MANIFEST_BYTES,'只接受 128 KiB 內的再覆核計劃憑證 JSON');
 let bytes;try{bytes=await file.arrayBuffer()}catch{cancelled(signal);throw Error('不能讀取計劃憑證')}
 cancelled(signal);need(bytes instanceof ArrayBuffer&&bytes.byteLength===file.size,'計劃憑證大小不符');let value;
 try{value=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes))}catch{throw Error('無效 UTF-8 計劃憑證 JSON')}
 const expected=await createFollowupManifest(model,environment,scope,result,proof,plan,{signal});cancelled(signal);
 need(same(expected,value),'計劃憑證與原件重演分組不符（包括條件、次序、內容及 SHA-256）');
 const certificate=freeze({manifest:expected,identityVerified:false,approvedForFormalUse:false});verified.set(certificate,{model,environment,scope,result,proof,plan});return certificate;
}
function checkHandoffSelection(files){need(Array.isArray(files)&&files.length>=1&&files.length<=MAX_FILES,'每次須選取 1–80 份交接清單');return Object.freeze([...files])}
async function auditFollowupHandoffs(model,environment,scope,result,proof,plan,certificate,files,{signal}={}){
 const binding=verified.get(certificate);need(binding&&binding.model===model&&binding.environment===environment&&binding.scope===scope&&binding.result===result&&binding.proof===proof&&binding.plan===plan,'須先重新核驗本次計劃憑證');
 cancelled(signal);const selected=checkHandoffSelection(files),manifest=certificate.manifest,expected=new Map(manifest.groups.map(g=>[g.sha256,g])),first=new Map(),slots=new Map(),inputs=[];
 for(let i=0;i<selected.length;i++){
  cancelled(signal);const slot=i+1;let handoff;try{handoff=await readReviewPlan(model,environment,selected[i])}catch{cancelled(signal);inputs.push({slot,status:'invalid',group:null,records:null,sha256:null,duplicateOf:null});continue}
  cancelled(signal);const group=expected.get(handoff.sha256),original=first.get(handoff.sha256)??null;
  if(original!==null){inputs.push({slot,status:'duplicate',group:group?.number??null,records:handoff.observationIds.length,sha256:handoff.sha256,duplicateOf:original});continue}
  first.set(handoff.sha256,slot);
  if(group)slots.set(group.number,slot);
  inputs.push({slot,status:group?'matched':'unexpected',group:group?.number??null,records:handoff.observationIds.length,sha256:handoff.sha256,duplicateOf:null});
 }
 cancelled(signal);const groups=manifest.groups.map(g=>({...g,slot:slots.get(g.number)??null,status:slots.has(g.number)?'matched':'missing'}));
 const matched=slots.size,missing=groups.length-matched,unexpected=inputs.filter(x=>x.status==='unexpected').length,invalid=inputs.filter(x=>x.status==='invalid').length,duplicates=inputs.filter(x=>x.status==='duplicate').length,matchedRecords=groups.filter(g=>g.status==='matched').reduce((a,g)=>a+g.records,0);
 const audit=freeze({manifestSha256:manifest.sha256,expectedGroups:groups.length,expectedRecords:manifest.selected,matched,missing,unexpected,invalid,duplicates,matchedRecords,missingRecords:manifest.selected-matchedRecords,complete:missing===0&&unexpected===0&&invalid===0,inputs,groups,identityVerified:false,approvedForFormalUse:false});
 audited.set(audit,{model,environment,scope,result,proof,plan,certificate,selected});return audit;
}
function isCurrentFollowupAudit(model,environment,scope,result,proof,plan,certificate,audit){
 const b=audited.get(audit);return Boolean(b&&b.model===model&&b.environment===environment&&b.scope===scope&&b.result===result&&b.proof===proof&&b.plan===plan&&b.certificate===certificate);
}
// Replay the prior selection using distinct actual file slots from the current clean audit.
async function replayFollowupAuditSelection(model,environment,scope,result,proof,plan,certificate,audit,digests,{signal}={}){
 cancelled(signal);need(isCurrentFollowupAudit(model,environment,scope,result,proof,plan,certificate,audit)&&!audit.invalid&&!audit.unexpected&&audit.matched,'須先執行有效的當次交接審計');
 need(Array.isArray(digests)&&digests.length>=1&&digests.length<=MAX_FILES&&digests.every(v=>typeof v==='string'&&/^[0-9a-f]{64}$/.test(v)),'原收據輸入指紋無效');
 const {selected}=audited.get(audit),available=new Map();
 for(const input of audit.inputs){if(!available.has(input.sha256))available.set(input.sha256,[]);available.get(input.sha256).push(input.slot-1)}
 const original=digests.map(d=>{const slots=available.get(d);need(slots?.length,'當次選取未保留原收據的完整輸入（含重複份數）');return selected[slots.shift()]});
 const prior=await auditFollowupHandoffs(model,environment,scope,result,proof,plan,certificate,original,{signal});cancelled(signal);
 need(!prior.invalid&&!prior.unexpected&&prior.inputs.every((v,i)=>v.sha256===digests[i]),'原交接清單重演指紋不符');return prior;
}
export {KIND,VERSION,MAX_MANIFEST_BYTES,MAX_FILES,MAX_PLAN_BYTES,createFollowupManifest,verifyFollowupManifest,checkHandoffSelection,auditFollowupHandoffs,isCurrentFollowupAudit,replayFollowupAuditSelection,hashAuditValue,same as sameAuditValue,freeze as freezeAuditValue};
