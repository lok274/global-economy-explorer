// Stage 34: cross-check original receipts against the claims in a local audit report.
// This deliberately does not call either the comparison engine or the batch replay service.
import {MAX_AUDIT_REPORT_BYTES,parseAuditReportBytes} from "./audit-report-review.js";
import {MAX_RECEIPT_BYTES,parseComparisonReceiptBytes} from "./comparison-receipt.js";

const MAX_CROSSCHECK_RECEIPTS=8,MAX_CROSSCHECK_RECEIPT_BYTES=MAX_CROSSCHECK_RECEIPTS*MAX_RECEIPT_BYTES;
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const encoder=new TextEncoder();
function validateCrosscheckSizes(reportSize,receiptSizes){
  if(!Number.isSafeInteger(reportSize)||reportSize<0||reportSize>MAX_AUDIT_REPORT_BYTES)throw Error('每份報告最多 64 KiB。');
  if(!Array.isArray(receiptSizes)||receiptSizes.length<1||receiptSizes.length>MAX_CROSSCHECK_RECEIPTS)throw Error('請選取 1 至 8 份原始收據。');
  if(!Array.from(receiptSizes).every(s=>Number.isSafeInteger(s)&&s>=0&&s<=MAX_RECEIPT_BYTES)||receiptSizes.reduce((a,b)=>a+b,0)>MAX_CROSSCHECK_RECEIPT_BYTES)throw Error('每份收據最多 16 KiB，合計最多 128 KiB。');
}
async function digest(text){
  if(!globalThis.crypto?.subtle)throw Error('安全雜湊不可用；請使用 HTTPS 或 localhost。');
  return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',encoder.encode(text))),b=>b.toString(16).padStart(2,'0')).join('');
}
async function crosscheckAuditReceipts(reportBytes,receiptBytes){
  if(!(reportBytes instanceof Uint8Array)||!Array.isArray(receiptBytes)||!Array.from(receiptBytes).every(b=>b instanceof Uint8Array))throw Error('請提供本機 JSON 檔案 bytes。');
  validateCrosscheckSizes(reportBytes.byteLength,receiptBytes.map(b=>b.byteLength));
  // Snapshot the complete bounded selection before awaiting validation.
  const reportSnapshot=new Uint8Array(reportBytes),snapshots=receiptBytes.map(b=>new Uint8Array(b));
  const report=await parseAuditReportBytes(reportSnapshot);
  const eligible=report.entries.filter(r=>Object.hasOwn(r,'receiptSha256')),lookup=new Map(eligible.map(r=>[r.receiptSha256,r])),seen=new Map(),matched=new Map(),files=[];
  for(let i=0;i<snapshots.length;i++){
    const position=i+1;
    let parsed;
    try{parsed=await parseComparisonReceiptBytes(snapshots[i],{reference:report.currentReference})}
    catch(e){
      files.push({position,status:typeof e?.message==='string'&&e.message.includes('連結環境不同')?'foreign_environment':'invalid'});
      continue;
    }
    const hash=await digest(parsed.text);
    if(seen.has(hash)){files.push({position,status:'duplicate',duplicateOf:seen.get(hash)});continue}
    seen.set(hash,position);
    const r=lookup.get(hash);
    if(!r){files.push({position,status:'extra'});continue}
    const {descriptor,body}=parsed.parsed,differences=[];
    if(!same(r.query,descriptor.query))differences.push('query');
    if(!same(r.sourceReference,descriptor.reference))differences.push('source_reference');
    if(!same(r.referenceDifferences,descriptor.differences))differences.push('reference_differences');
    if(r.claimedKind!==body.result.exportKind||r.claimedValidCount!==body.result.validCount)differences.push('receipt_summary');
    // We can compare the original receipt's claimed digest to the audit's claimed digest.
    // The audit omits current row hashes/raw data: their actual computation is not verifiable.
    if(r.verification&&r.verification.tableMatches!==(body.result.tableSha256===r.verification.currentTableSha256))differences.push('table_claim');
    const status=differences.length?'conflict':'linked';
    const record={position,status,reportPosition:r.position,differences};
    matched.set(hash,record);files.push(record);
  }
  const entries=eligible.map(r=>{
    const file=matched.get(r.receiptSha256);
    return {reportPosition:r.position,receiptPosition:file?.position??null,status:file?.status??'missing',
      reportedStatus:r.status,tableClaimCheck:!file||file.status==='conflict'?'not_confirmed':r.verification?'consistent_claims':'unavailable',differences:file?.differences??[]};
  });
  const count=(rows,k)=>rows.filter(r=>r.status===k).length;
  return {reportCheckedAt:report.checkedAt,environment:report.environment,reportReference:report.currentReference,
    summary:{reportSelected:report.summary.selected,reportEligible:eligible.length,excludedReportEntries:report.summary.selected-eligible.length,
      linked:count(entries,'linked'),conflict:count(entries,'conflict'),missing:count(entries,'missing'),
      selectedReceipts:files.length,extra:count(files,'extra'),duplicate:count(files,'duplicate'),invalid:count(files,'invalid'),foreignEnvironment:count(files,'foreign_environment')},
    entries,files};
}
export {MAX_CROSSCHECK_RECEIPTS,MAX_CROSSCHECK_RECEIPT_BYTES,validateCrosscheckSizes,crosscheckAuditReceipts};
