// Stage 33: inspect self-checksummed Stage 32 claims; never execute an imported query.
import { appEnvironment } from "../../config/environment.js";
import { createResearchFragment, parseResearchLink } from "./research-link.js";

const MAX_AUDIT_REPORT_BYTES=64*1024;
const STATUSES=['match','projection_match_reference_changed','different','unverified','invalid','foreign_environment','duplicate'];
const REFERENCE_KEYS=['scope','engine','release','snapshotSha256'];
const ELIGIBLE=STATUSES.slice(0,4);
const exact=(v,keys)=>v!==null&&typeof v==='object'&&!Array.isArray(v)&&Object.getPrototypeOf(v)===Object.prototype&&Object.keys(v).length===keys.length&&Object.keys(v).every((k,i)=>k===keys[i]);
const need=(ok)=>{if(!ok)throw Error('報告格式、欄位或內部統計不一致。')};
const sha=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const int=(x,a,b)=>Number.isSafeInteger(x)&&x>=a&&x<=b;
const bool=x=>typeof x==='boolean';
const encoder=new TextEncoder();
const kinds={reported:['reported_comparison','diagnostic'],estimate:['estimate_diagnostic'],forecast:['forecast_diagnostic'],illustrative:['illustrative']};
const validSummary=(q,k,n)=>kinds[q.dataMode].includes(k)&&int(n,0,q.ids.length)&&(k!=='reported_comparison'||n===q.ids.length&&q.yearMode!=='latest');
function validateReference(ref){
  need(exact(ref,REFERENCE_KEYS)&&typeof ref.scope==='string'&&/^scope-[a-f0-9]{16}$/.test(ref.scope)&&typeof ref.engine==='string'&&/^\d{1,4}(?:\.\d{1,4}){1,2}$/.test(ref.engine)&&(ref.release===null||typeof ref.release==='string'&&/^release-[a-f0-9]{24}$/.test(ref.release))&&sha(ref.snapshotSha256));
}
async function parseAuditReportBytes(bytes){
  if(!(bytes instanceof Uint8Array)||bytes.byteLength>MAX_AUDIT_REPORT_BYTES)throw Error('每份報告最多 64 KiB。');
  let raw,report;
  try{raw=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(bytes);report=JSON.parse(raw)}catch{throw Error('報告不是有效 UTF-8 JSON。')}
  need(exact(report,['kind','schemaVersion','checkedAt','environment','currentReference','evidenceTrust','summary','entries','sha256'])&&report.kind==='gese-comparison-batch-audit'&&report.schemaVersion===1&&sha(report.sha256));
  if(report.environment!==appEnvironment)throw Error('報告環境不同，不可跨正式、預覽或開發環境比較。');
  need(report.evidenceTrust==='unattested-current-table-recalculation-only'&&typeof report.checkedAt==='string'&&/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(report.checkedAt)&&Number.isFinite(Date.parse(report.checkedAt))&&new Date(report.checkedAt).toISOString()===report.checkedAt);
  validateReference(report.currentReference);
  const entries=report.entries;
  need(Array.isArray(entries)&&int(entries.length,2,8));
  const seen=new Set(),eligiblePositions=new Set(),counts=Object.fromEntries(STATUSES.map(s=>[s,0]));
  for(let i=0;i<entries.length;i++){
    const r=entries[i];
    need(r&&r.position===i+1&&STATUSES.includes(r.status));
    counts[r.status]++;
    if(!ELIGIBLE.includes(r.status)){
      need(r.status==='duplicate'?exact(r,['position','status','duplicateOf'])&&eligiblePositions.has(r.duplicateOf):exact(r,['position','status']));
      continue;
    }
    need(exact(r,['position','status','receiptSha256','query','sourceReference','referenceDifferences','claimedKind','claimedValidCount',...(r.status==='unverified'?[]:['verification'])])&&sha(r.receiptSha256)&&!seen.has(r.receiptSha256));
    seen.add(r.receiptSha256);eligiblePositions.add(r.position);
    validateReference(r.sourceReference);
    // Round-trip through the original public descriptor contract using the report's declared reference, not today's.
    let d;try{d=parseResearchLink(createResearchFragment(r.query,{reference:r.sourceReference}),{reference:report.currentReference})}catch{need(false)}
    need(same(d.query,r.query)&&same(d.reference,r.sourceReference)&&same(d.differences,r.referenceDifferences)&&validSummary(r.query,r.claimedKind,r.claimedValidCount));
    if(r.status==='unverified')continue;
    const v=r.verification;
    need(exact(v,['referencesMatch','tableMatches','summaryMatches','differingRows','currentKind','currentValidCount','currentTableSha256'])&&bool(v.referencesMatch)&&bool(v.tableMatches)&&bool(v.summaryMatches)&&sha(v.currentTableSha256)&&Array.isArray(v.differingRows)&&same(v.differingRows,r.query.ids.filter(id=>v.differingRows.includes(id)))&&validSummary(r.query,v.currentKind,v.currentValidCount));
    need(v.referencesMatch===!d.differences.length&&v.summaryMatches===(v.currentKind===r.claimedKind&&v.currentValidCount===r.claimedValidCount));
    const projection=v.tableMatches&&v.summaryMatches&&!v.differingRows.length;
    need(r.status===(projection?(v.referencesMatch?'match':'projection_match_reference_changed'):'different'));
  }
  const expected={selected:entries.length,recalculationAttempted:eligiblePositions.size,...counts};
  need(eligiblePositions.size>0&&same(report.summary,expected));
  need(raw===JSON.stringify(report,null,2)+'\n');
  if(!globalThis.crypto?.subtle)throw Error('安全雜湊不可用；請使用 HTTPS 或 localhost。');
  const {sha256,...body}=report;
  const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',encoder.encode(JSON.stringify(body)))),b=>b.toString(16).padStart(2,'0')).join('');
  if(hash!==sha256)throw Error('報告 SHA-256 完整性核對失敗。');
  return report;
}
const receiptMetadata=r=>[r.query,r.sourceReference,r.claimedKind,r.claimedValidCount];
function compareValidated(a,b){
  const left=a.entries.filter(r=>ELIGIBLE.includes(r.status)),right=b.entries.filter(r=>ELIGIBLE.includes(r.status));
  const lookup=new Map(right.map(r=>[r.receiptSha256,r]));
  const rows=left.map(r=>{
    const s=lookup.get(r.receiptSha256);
    if(!s)return {a:r,b:null,category:'only_a'};
    lookup.delete(r.receiptSha256);
    if(!same(receiptMetadata(r),receiptMetadata(s)))return {a:r,b:s,category:'conflicting_claims'};
    const fingerprintComparison=r.verification&&s.verification?(r.verification.currentTableSha256===s.verification.currentTableSha256?'same':'different'):'unavailable';
    return {a:r,b:s,category:'paired',statusChanged:r.status!==s.status,fingerprintComparison};
  });
  for(const s of lookup.values())rows.push({a:null,b:s,category:'only_b'});
  return {a,b,referenceDifferences:REFERENCE_KEYS.filter(k=>a.currentReference[k]!==b.currentReference[k]),rows};
}
async function compareAuditReports(aBytes,bBytes){
  // Snapshot both bytes synchronously before awaiting either proof.
  if(!(aBytes instanceof Uint8Array)||!(bBytes instanceof Uint8Array)||aBytes.byteLength>MAX_AUDIT_REPORT_BYTES||bBytes.byteLength>MAX_AUDIT_REPORT_BYTES)throw Error('每份報告最多 64 KiB。');
  const [a,b]=await Promise.all([parseAuditReportBytes(new Uint8Array(aBytes)),parseAuditReportBytes(new Uint8Array(bBytes))]);
  return compareValidated(a,b);
}
export {MAX_AUDIT_REPORT_BYTES,STATUSES,parseAuditReportBytes,compareAuditReports};
