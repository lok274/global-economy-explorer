// Stage 42: scoped, read-only reconciliation of unattributed Stage 41 claims.
import { QUALITY_POLICY_VERSION } from "../data/quality-review.js";
import { readFindingsReport,summarizeFindings,MAX_BYTES } from "./findings-model.js";
const KIND='gese-wdi-findings-reconciliation',VERSION='1.0.0',MIN_FILES=2,MAX_FILES=8,MAX_EXPORT_BYTES=2*1024*1024,PAGE_SIZE=25;
const CLASSES=Object.freeze({pending:'未見聲稱',single:'單一報告聲稱',agreement:'聲稱一致',partial:'部分一致',conflict:'狀態衝突'});
const verified=new WeakMap(),need=(ok,msg)=>{if(!ok)throw Error(msg)},cmp=(a,b)=>a<b?-1:a>b?1:0;
const cancelled=signal=>need(!signal?.aborted,'交叉核對已取消');
const canonical=JSON.stringify;
function deepFreeze(o){if(o&&typeof o==='object'&&!Object.isFrozen(o)){for(const v of Object.values(o))deepFreeze(v);Object.freeze(o)}return o}
function checkSelection(files){need(Array.isArray(files)&&files.length>=MIN_FILES&&files.length<=MAX_FILES,'每次須選取 2–8 份覆核結果');return Object.freeze([...files])}
function groupRow(row,entries){
  const claims=[...entries.values()].sort((a,b)=>cmp(canonical(a.claim),canonical(b.claim)));
  const slots=[...new Set(claims.flatMap(c=>c.slots))].sort((a,b)=>a-b);
  const states=[...new Set(claims.map(c=>c.claim.state))].sort(),reasons=[...new Set(claims.map(c=>c.claim.reason))].sort();
  const classification=claims.length===0?'pending':states.length>1?'conflict':claims.length>1?'partial':slots.length>1?'agreement':'single';
  return {row,classification,slots,claims,states,reasons,needsEvidence:states.includes('needsEvidence')};
}
async function reconcileFindingsReports(scope,files,{signal}={}){
  // Authentic Stage 41 scope only; never accept a supplied scope-shaped object or user report summary.
  summarizeFindings(scope,[]);const selected=checkSelection(files),inputs=[],seen=new Map(),byId=new Map();
  let mentions=0;
  for(let i=0;i<selected.length;i++){
    cancelled(signal);const slot=i+1,file=selected[i];let report;
    try{report=await readFindingsReport(scope,file,{signal})}catch{
      cancelled(signal);inputs.push({slot,status:'invalid',sha256:null,records:null,duplicateOf:null,reason:'無效格式、範圍、證據指紋、大小或讀取失敗'});continue;
    }
    cancelled(signal);
    if(seen.has(report.sha256)){inputs.push({slot,status:'duplicate',sha256:report.sha256,records:report.claims.length,duplicateOf:seen.get(report.sha256),reason:'完全重複；不重複計算'});continue}
    seen.set(report.sha256,slot);
    inputs.push({slot,status:'verified',sha256:report.sha256,records:report.claims.length,duplicateOf:null,reason:'完整性及同一集合核對通過；非身份認證'});
    for(const claim of report.claims){
      if(!byId.has(claim.observationId))byId.set(claim.observationId,new Map());
      const group=byId.get(claim.observationId),key=canonical(claim);
      if(!group.has(key))group.set(key,{claim,slots:[]});
      group.get(key).slots.push(slot);mentions++;
    }
  }
  cancelled(signal);const rows=scope.rows.map(row=>groupRow(row,byId.get(row.id)||new Map()));
  const counts=Object.fromEntries(Object.keys(CLASSES).map(k=>[k,0]));
  let evidenceNeeded=0,uniqueClaims=0;
  for(const r of rows){counts[r.classification]++;if(r.needsEvidence)evidenceNeeded++;uniqueClaims+=r.claims.length}
  const invalid=inputs.filter(i=>i.status==='invalid').length,duplicates=inputs.filter(i=>i.status==='duplicate').length;
  const result=deepFreeze({environment:scope.environment,batchId:scope.batchId,manifestSha256:scope.manifestSha256,sourceVersion:scope.sourceVersion,collectionSha256:scope.collectionSha256,
    inputs,distinctValid:seen.size,duplicates,invalid,comparisonAvailable:seen.size>=2,allInputsValid:invalid===0,counts,selected:rows.length,batchTotal:scope.batchTotal,unlisted:scope.batchTotal-rows.length,
    recorded:rows.length-counts.pending,evidenceNeeded,uniqueClaims,mentions,repeatedClaims:mentions-uniqueClaims,rows,identityVerified:false,approvedForFormalUse:false});
  verified.set(result,scope);return result;
}
function findingsReconciliationEligibility(scope,result){
  if(!scope||verified.get(result)!==scope)return {eligible:false,reason:'請先執行本次收集的覆核報告核對。'};
  if(!result.comparisonAvailable||!result.allInputsValid)return {eligible:false,reason:'至少兩份不同有效報告且沒有無效輸入，才可下載交叉核對報告。'};
  return {eligible:true,reason:'可下載未認證聲稱的交叉核對摘要。'};
}
function reconciliationRows(result,{classification='',economyId='',seriesCode='',year='',evidenceOnly=false,offset=0}={}){
  need(verified.has(result)&&(!classification||Object.hasOwn(CLASSES,classification))&&typeof economyId==='string'&&typeof seriesCode==='string'&&typeof year==='string'&&typeof evidenceOnly==='boolean'&&Number.isSafeInteger(offset)&&offset>=0,'無效報告篩選');
  const matching=result.rows.filter(r=>(!classification||r.classification===classification)&&(!economyId||r.row.economyId===economyId)&&(!seriesCode||r.row.seriesCode===seriesCode)&&(!year||String(r.row.year)===year)&&(!evidenceOnly||r.needsEvidence));
  const start=Math.min(Math.floor(offset/PAGE_SIZE)*PAGE_SIZE,Math.max(0,Math.floor((matching.length-1)/PAGE_SIZE)*PAGE_SIZE));
  return {total:matching.length,offset:start,rows:matching.slice(start,start+PAGE_SIZE)};
}
async function createReconciliationReport(scope,result){
  const eligibility=findingsReconciliationEligibility(scope,result);need(eligibility.eligible,eligibility.reason);
  // Compact derived summary; original Stage 41 reports are required to replay the exact claim combinations.
  const body={kind:KIND,schemaVersion:VERSION,qualityPolicyVersion:QUALITY_POLICY_VERSION,environment:scope.environment,batchId:scope.batchId,manifestSha256:scope.manifestSha256,sourceVersion:scope.sourceVersion,collectionSha256:scope.collectionSha256,
    inputs:result.inputs.map(({slot,status,sha256,records,duplicateOf})=>({slot,status,sha256,records,duplicateOf})),
    counts:result.counts,selected:result.selected,batchTotal:result.batchTotal,unlisted:result.unlisted,recorded:result.recorded,evidenceNeeded:result.evidenceNeeded,uniqueClaims:result.uniqueClaims,mentions:result.mentions,repeatedClaims:result.repeatedClaims,
    rows:result.rows.map(r=>({observationId:r.row.id,evidenceSha256:r.row.evidenceSha256,classification:r.classification,slots:r.slots,distinctClaims:r.claims.length,states:r.states,reasons:r.reasons,needsEvidence:r.needsEvidence})),
    identityVerified:false,approvedForFormalUse:false};
  const data=new TextEncoder().encode(canonical(body));need(data.byteLength+80<=MAX_EXPORT_BYTES,'交叉核對摘要超過 2 MiB');need(globalThis.crypto?.subtle,'SHA-256 不可用');
  return deepFreeze({...body,sha256:Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data)),n=>n.toString(16).padStart(2,'0')).join('')});
}
export {KIND,VERSION,MIN_FILES,MAX_FILES,MAX_BYTES,MAX_EXPORT_BYTES,PAGE_SIZE,CLASSES,checkSelection,reconcileFindingsReports,reconciliationRows,findingsReconciliationEligibility,createReconciliationReport};
