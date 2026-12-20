// Stage 32: bounded, read-only verification of locally selected Stage 31 receipts.
import { appEnvironment } from "../../config/environment.js";
import { currentResearchReference } from "./research-link.js";
import { MAX_RECEIPT_BYTES, parseComparisonReceiptBytes, verifyComparisonReceipt } from "./comparison-receipt.js";

const MAX_BATCH_FILES=8,MAX_BATCH_BYTES=MAX_BATCH_FILES*MAX_RECEIPT_BYTES;
const need=(ok,message)=>{if(!ok)throw Error(message)};
const encoder=new TextEncoder();
async function digest(text){
  need(globalThis.crypto?.subtle,'安全雜湊不可用；請使用 HTTPS 或 localhost。');
  return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',encoder.encode(text))),b=>b.toString(16).padStart(2,'0')).join('');
}
function validateBatchSizes(sizes){
  need(Array.isArray(sizes)&&sizes.length>=2&&sizes.length<=MAX_BATCH_FILES,'請選取 2 至 8 份收據。');
  need(Array.from(sizes).every(n=>Number.isSafeInteger(n)&&n>=0&&n<=MAX_RECEIPT_BYTES),'每份收據最多 16 KiB。');
  need(sizes.reduce((a,b)=>a+b,0)<=MAX_BATCH_BYTES,'批量收據總大小超出 128 KiB。');
}
async function inspect(inputs){
  need(Array.isArray(inputs)&&Array.from(inputs).every(b=>b instanceof Uint8Array),'批量輸入必須為本機檔案 bytes。');
  validateBatchSizes(inputs.map(b=>b.byteLength));
  need(globalThis.crypto?.subtle,'安全雜湊不可用；請使用 HTTPS 或 localhost。');
  // Copy every bounded input before the first await; a caller cannot replace bytes mid-inspection.
  const files=inputs.map(b=>new Uint8Array(b)),seen=new Map(),records=[];
  for(let i=0;i<files.length;i++){
    const position=i+1;
    let parsed;
    try{parsed=await parseComparisonReceiptBytes(files[i]);}
    catch(e){
      // Never expose names, raw file content, parser details or digests of rejected material.
      records.push({position,status:typeof e?.message==='string'&&e.message.includes('連結環境不同')?'foreign_environment':'invalid'});
      continue;
    }
    const {text,parsed:{descriptor,body}}=parsed;
    const sha256=await digest(text);
    if(seen.has(sha256)){
      records.push({position,status:'duplicate',duplicateOf:seen.get(sha256)});
      continue;
    }
    seen.set(sha256,position);
    records.push({position,status:descriptor.differences.length?'reference_changed':'ready',receiptSha256:sha256,
      query:descriptor.query,sourceReference:descriptor.reference,referenceDifferences:descriptor.differences,
      claimedKind:body.result.exportKind,claimedValidCount:body.result.validCount,text});
  }
  return records;
}
const eligible=r=>r.status==='ready'||r.status==='reference_changed';
const publicRecord=({text,...r})=>r;
async function previewReceiptBatch(inputs){
  const records=await inspect(inputs);
  return {entries:records.map(publicRecord),eligible:records.filter(eligible).length,requiresAcknowledgement:records.some(r=>r.status==='reference_changed')};
}
async function auditReceiptBatch(inputs,{acceptVersionDifference=false}={}){
  // Reparse and recheck checksums, bounds, environment and version gate on explicit execution.
  const records=await inspect(inputs);
  need(records.some(eligible),'沒有可重新計算的有效收據。');
  need(!records.some(r=>r.status==='reference_changed')||acceptVersionDifference===true,'來源版本不同；請明確確認以目前版本重新核對。');
  const entries=[];
  for(const r of records){
    if(!eligible(r)){entries.push(publicRecord(r));continue;}
    const item=publicRecord(r);
    try{
      const verification=await verifyComparisonReceipt(r.text,{acceptVersionDifference:acceptVersionDifference===true});
      entries.push({...item,status:verification.status,verification:{
        referencesMatch:verification.referencesMatch,tableMatches:verification.tableMatches,summaryMatches:verification.summaryMatches,
        differingRows:verification.differingRows,currentKind:verification.currentKind,currentValidCount:verification.currentValidCount,
        currentTableSha256:verification.currentTableSha256
      }});
    }catch{
      // Failures are not matches and can never promote an imported receipt to evidence.
      entries.push({...item,status:'unverified'});
    }
  }
  const statuses=['match','projection_match_reference_changed','different','unverified','invalid','foreign_environment','duplicate'];
  const counts=Object.fromEntries(statuses.map(s=>[s,entries.filter(r=>r.status===s).length]));
  const body={kind:'gese-comparison-batch-audit',schemaVersion:1,checkedAt:new Date().toISOString(),
    environment:appEnvironment,currentReference:currentResearchReference(),
    evidenceTrust:'unattested-current-table-recalculation-only',summary:{selected:entries.length,
      recalculationAttempted:records.filter(eligible).length,...counts},entries};
  // The checksum detects modifications to the report, not identity or trusted execution.
  return {...body,sha256:await digest(JSON.stringify(body))};
}
export { MAX_BATCH_FILES,MAX_BATCH_BYTES,validateBatchSizes,previewReceiptBatch,auditReceiptBatch };
