import { appEnvironment } from "../../config/environment.js";
import { researchRepository } from "../../data/repository.js";
import { comparisonFingerprintMaterial, CSV_EXPORT_SCHEMA_VERSION } from "../../data/csv-export.js";
import { alignComparisonSeries } from "./comparison.js";
import { createResearchFragment, parseResearchLink, currentResearchReference } from "./research-link.js";

const RECEIPT_KIND='gese-comparison-result-receipt',MAX_RECEIPT_BYTES=16*1024;
const RECEIPT_PROFILE='m03-csv-1.0.0-minus-export-time-app-scope';
const need=(ok,message)=>{if(!ok)throw Error(message)};
const exact=(v,keys)=>v!==null&&typeof v==='object'&&!Array.isArray(v)&&Object.getPrototypeOf(v)===Object.prototype&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k));
const sha=v=>typeof v==='string'&&/^[a-f0-9]{64}$/.test(v);
const bytes=s=>new TextEncoder().encode(s);
const serialize=v=>JSON.stringify(v,null,2)+'\n';
async function digest(s){
  need(globalThis.crypto?.subtle,'安全雜湊不可用；請使用 HTTPS 或 localhost。');
  return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes(s))),b=>b.toString(16).padStart(2,'0')).join('');
}
const kinds={reported:['reported_comparison','diagnostic'],estimate:['estimate_diagnostic'],forecast:['forecast_diagnostic'],illustrative:['illustrative']};
function canonicalResult(r,query){
  const keys=['profile','exportKind','validCount','tableSha256','rows'];
  need(exact(r,keys)&&r.profile===RECEIPT_PROFILE&&kinds[query.dataMode].includes(r.exportKind)&&Number.isSafeInteger(r.validCount)&&r.validCount>=0&&r.validCount<=query.ids.length&&(r.exportKind!=='reported_comparison'||r.validCount===query.ids.length&&query.yearMode!=='latest')&&sha(r.tableSha256),'結果指紋格式或契約無效。');
  need(Array.isArray(r.rows)&&r.rows.length===query.ids.length&&r.rows.every((row,i)=>exact(row,['economyId','sha256'])&&row.economyId===query.ids[i]&&sha(row.sha256)),'結果逐列指紋、順序或對象無效。');
  return {profile:r.profile,exportKind:r.exportKind,validCount:r.validCount,tableSha256:r.tableSha256,rows:r.rows.map(row=>({economyId:row.economyId,sha256:row.sha256}))};
}
function canonicalBody(input,{environment=appEnvironment,reference=currentResearchReference()}={}){
  need(typeof input.researchLink==='string','缺少研究連結。');
  const descriptor=parseResearchLink(input.researchLink,{environment,reference});
  need(input.researchLink===descriptor.fragment,'收據必須包含原始標準研究片段，而非外部網址。');
  const createdAt=input.createdAt;
  need(typeof createdAt==='string'&&/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(createdAt)&&!Number.isNaN(Date.parse(createdAt))&&new Date(createdAt).toISOString()===createdAt,'收據日期格式無效。');
  return {body:{kind:RECEIPT_KIND,schemaVersion:1,createdAt,researchLink:descriptor.fragment,result:canonicalResult(input.result,descriptor.query)},descriptor};
}
async function fingerprintQuery(query){
  // Query is always parsed or emitted using Stage 30's canonical typed contract before reaching here.
  need(CSV_EXPORT_SCHEMA_VERSION==='1.0.0','目前 CSV projection 版本未獲此收據契約支援。');
  await researchRepository.prepareComparisonData(query.dataMode);
  const result=alignComparisonSeries(query.ids,query.indicator,query.yearMode,query.manualYear,query.dataMode,{cache:false});
  const publication=query.dataMode==='illustrative'?undefined:researchRepository.evidence.publication();
  const material=comparisonFingerprintMaterial(result,researchRepository.catalog.sourceDirectory(),{publication});
  const rows=await Promise.all(material.rows.map(async r=>({economyId:r.economyId,sha256:await digest(r.table)})));
  return canonicalResult({profile:RECEIPT_PROFILE,exportKind:result.exportKind,validCount:result.validCount,tableSha256:await digest(material.table),rows},query);
}
async function createComparisonReceipt(query,{environment=appEnvironment,reference=currentResearchReference(),createdAt=new Date().toISOString()}={}){
  const researchLink=createResearchFragment(query,{environment,reference});
  const descriptor=parseResearchLink(researchLink,{environment,reference});
  const result=await fingerprintQuery(descriptor.query);
  const {body}=canonicalBody({researchLink,createdAt,result},{environment,reference});
  const text=serialize({...body,sha256:await digest(JSON.stringify(body))});
  need(bytes(text).length<=MAX_RECEIPT_BYTES,'收據超出 16 KiB。');return text;
}
async function parseComparisonReceiptBytes(input,options={}){
  need(input instanceof Uint8Array&&input.byteLength<=MAX_RECEIPT_BYTES,'收據超出 16 KiB 或格式無效。');
  let text;try{text=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(input)}catch{throw Error('收據不是有效 UTF-8。')}
  return {text,parsed:await parseComparisonReceipt(text,options)};
}
async function parseComparisonReceipt(text,options={}){
  need(typeof text==='string'&&bytes(text).length<=MAX_RECEIPT_BYTES,'收據超出 16 KiB 或格式無效。');
  let parsed;try{parsed=JSON.parse(text)}catch{throw Error('收據不是有效 JSON。')}
  need(exact(parsed,['kind','schemaVersion','createdAt','researchLink','result','sha256'])&&parsed.kind===RECEIPT_KIND&&parsed.schemaVersion===1&&sha(parsed.sha256),'不支援的收據格式或版本。');
  const {body,descriptor}=canonicalBody(parsed,options);
  need(parsed.sha256===await digest(JSON.stringify(body)),'收據 SHA-256 完整性核對失敗。');
  need(text===serialize({...body,sha256:parsed.sha256}),'收據非標準格式、含重複欄位或已編輯。');
  // Integrity is not an attestation; untrusted row hashes are never used as data.
  return {body,descriptor};
}
async function verifyComparisonReceipt(text,{acceptVersionDifference=false,...options}={}){
  const {body,descriptor}=await parseComparisonReceipt(text,options);
  need(!descriptor.differences.length||acceptVersionDifference,'來源版本不同；請明確確認以目前版本重新核對。');
  const existing=body.result,current=await fingerprintQuery(descriptor.query);
  const differingRows=existing.rows.filter((row,i)=>row.sha256!==current.rows[i].sha256).map(row=>row.economyId);
  const summaryMatches=existing.exportKind===current.exportKind&&existing.validCount===current.validCount;
  const tableMatches=existing.tableSha256===current.tableSha256;
  const projectionMatches=tableMatches&&summaryMatches&&!differingRows.length;
  const referencesMatch=!descriptor.differences.length;
  return {status:projectionMatches?(referencesMatch?'match':'projection_match_reference_changed'):'different',referencesMatch,referenceDifferences:descriptor.differences,tableMatches,summaryMatches,differingRows,currentKind:current.exportKind,currentValidCount:current.validCount,currentTableSha256:current.tableSha256};
}
export {MAX_RECEIPT_BYTES,RECEIPT_PROFILE,createComparisonReceipt,parseComparisonReceipt,parseComparisonReceiptBytes,verifyComparisonReceipt};
