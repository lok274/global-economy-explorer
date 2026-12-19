// Stage 41: local, unattributed research findings only; never a review packet or release authority.
import { QUALITY_POLICY_VERSION,ROW_CHECKS } from "../data/quality-review.js";
import { readCollectionSnapshot } from "./collection-snapshot.js";
const KIND='gese-wdi-review-findings',VERSION='1.0.0',MAX_BYTES=2*1024*1024,MAX_CLAIMS=3000,MAX_PER_ROW=4;
const STATES=Object.freeze({pending:'待覆核',verified:'人工聲稱一致',needsEvidence:'需要證據',disputed:'有爭議',deferred:'暫緩',conflict:'聲稱衝突'});
const REASONS=Object.freeze({verified:Object.freeze(['match']),needsEvidence:Object.freeze(['missingSource','missingCrosscheck','unclearMethod']),disputed:Object.freeze(['valueMismatch','citationMismatch','periodMismatch','scopeMismatch']),deferred:Object.freeze(['timeNeeded','awaitClarification'])});
const REASON_LABELS=Object.freeze({match:'已核對原始記錄及引證',missingSource:'原始證據不足',missingCrosscheck:'第二次查詢未完成',unclearMethod:'方法未明',valueMismatch:'數值或單位不符',citationMismatch:'引證不符',periodMismatch:'期間不符',scopeMismatch:'口徑或分類不符',timeNeeded:'需進一步核對',awaitClarification:'等待澄清'});
const CHECK_KEYS=Object.freeze(ROW_CHECKS.map(([k])=>k));
const scopes=new WeakMap(),need=(ok,msg)=>{if(!ok)throw Error(msg)},exact=(v,keys)=>v!==null&&typeof v==='object'&&!Array.isArray(v)&&Object.getPrototypeOf(v)===Object.prototype&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k));
const sha=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x),canonical=JSON.stringify,compare=(a,b)=>a<b?-1:a>b?1:0;
const cancelled=signal=>need(!signal?.aborted,'覆核操作已取消');
async function digest(value){need(globalThis.crypto?.subtle,'SHA-256 不可用');return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(canonical(value)))),n=>n.toString(16).padStart(2,'0')).join('')}
const size=v=>new TextEncoder().encode(canonical(v)+'\n').byteLength;
const scopeData=s=>{const d=scopes.get(s);need(d,'須先重新驗證 Stage 40 集合快照');return d};
async function openFindingsScope(model,environment,file,{signal}={}){
  const {snapshot,audit}=await readCollectionSnapshot(model,environment,file,{signal});cancelled(signal);
  const rows=await Promise.all(audit.rows.filter(r=>r.slots.length).map(async r=>{
    cancelled(signal);const q=model.quality(r.id);
    // Fingerprint exact pinned evidence, including its source and quality-policy version, not live API.
    const evidenceSha256=await digest({qualityPolicyVersion:QUALITY_POLICY_VERSION,...model.key,source:model.source,observation:q.observation,citation:q.citation});
    return Object.freeze({id:r.id,economyId:r.economyId,seriesCode:r.seriesCode,year:r.year,grade:r.grade,crosschecked:q.crosschecked,missing:q.missing,evidenceSha256});
  }));
  cancelled(signal);const scope=Object.freeze({environment,...model.key,collectionSha256:snapshot.sha256,batchTotal:audit.total,rows:Object.freeze(rows)});
  scopes.set(scope,new Map(rows.map(r=>[r.id,r])));return scope;
}
function checkedClaim(scope,value,{input=false}={}){
  const byId=scopeData(scope),keys=['observationId','state','reason','checks'];
  need(exact(value,input?keys:[...keys,'evidenceSha256']),'覆核聲稱欄位不符');
  const row=byId.get(value.observationId);need(row,'觀測未列入已驗證集合');
  need(Object.hasOwn(REASONS,value.state)&&REASONS[value.state].includes(value.reason),'覆核狀態或原因無效');
  need(exact(value.checks,CHECK_KEYS)&&CHECK_KEYS.every(k=>typeof value.checks[k]==='boolean'),'覆核核對項目無效');
  const checks=Object.freeze(Object.fromEntries(CHECK_KEYS.map(k=>[k,value.checks[k]])));
  if(value.state==='verified')need(row.crosschecked&&Object.values(checks).every(Boolean),'人工聲稱一致前須完成全部核對項目及同來源第二次查詢');
  need(input||(sha(value.evidenceSha256)&&value.evidenceSha256===row.evidenceSha256),'觀測證據 SHA-256 不符');
  return Object.freeze({observationId:row.id,state:value.state,reason:value.reason,checks,evidenceSha256:row.evidenceSha256});
}
function createFinding(scope,value){return checkedClaim(scope,value,{input:true})}
function mergeFindings(scope,...sets){
  scopeData(scope);need(sets.every(s=>Array.isArray(s)&&s.length<=MAX_CLAIMS),'覆核聲稱超出上限');
  const unique=new Map(),counts=new Map();
  for(const set of sets)for(const v of set){const c=checkedClaim(scope,v),key=canonical(c);if(unique.has(key))continue;
    const count=(counts.get(c.observationId)||0)+1;need(count<=MAX_PER_ROW,'同一觀測最多保留 4 個不同聲稱；未合併');counts.set(c.observationId,count);unique.set(key,c);need(unique.size<=MAX_CLAIMS,'超出 3000 個聲稱上限；未合併')}
  return Object.freeze([...unique.entries()].sort(([a],[b])=>compare(a,b)).map(([,v])=>v));
}
function summarizeFindings(scope,claims){
  const merged=mergeFindings(scope,claims),groups=new Map();for(const c of merged){if(!groups.has(c.observationId))groups.set(c.observationId,[]);groups.get(c.observationId).push(c)}
  const counts=Object.fromEntries(Object.keys(STATES).map(k=>[k,0])),rows=scope.rows.map(r=>{const entries=groups.get(r.id)||[],state=entries.length>1?'conflict':entries[0]?.state||'pending';counts[state]++;return {row:r,state,claims:entries}});
  return {rows,counts,total:rows.length,recorded:rows.length-counts.pending,claimCount:merged.length,unlisted:scope.batchTotal-rows.length,identityVerified:false,approvedForFormalUse:false};
}
function body(scope,claims){
  const checked=mergeFindings(scope,claims);need(checked.length>0,'尚未記錄任何覆核聲稱');
  const {environment,batchId,manifestSha256,sourceVersion,collectionSha256}=scope;
  return {kind:KIND,schemaVersion:VERSION,qualityPolicyVersion:QUALITY_POLICY_VERSION,environment,batchId,manifestSha256,sourceVersion,collectionSha256,claims:checked};
}
async function createFindingsReport(scope,claims){
  const b=body(scope,claims),report=Object.freeze({...b,sha256:await digest(b)});need(size(report)<=MAX_BYTES,'覆核結果超過 2 MiB');return report;
}
async function validateFindingsReport(scope,value){
  scopeData(scope);need(exact(value,['kind','schemaVersion','qualityPolicyVersion','environment','batchId','manifestSha256','sourceVersion','collectionSha256','claims','sha256'])&&value.kind===KIND&&value.schemaVersion===VERSION&&value.qualityPolicyVersion===QUALITY_POLICY_VERSION&&sha(value.sha256),'無效覆核結果格式或政策版本');
  need(['environment','batchId','manifestSha256','sourceVersion','collectionSha256'].every(k=>value[k]===scope[k]),'環境／批次／集合指紋不符');
  const expected=await createFindingsReport(scope,value.claims);need(value.sha256===expected.sha256&&canonical(value.claims)===canonical(expected.claims),'覆核結果排序、重複聲稱或 SHA-256 不符');return expected;
}
async function readFindingsReport(scope,file,{signal}={}){
  cancelled(signal);need(file&&Number.isSafeInteger(file.size)&&file.size>0&&file.size<=MAX_BYTES,'只接受 2 MiB 內的覆核結果 JSON');
  const data=await file.arrayBuffer();cancelled(signal);need(data.byteLength===file.size,'檔案大小不符');let value;
  try{value=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(data))}catch{throw Error('無效 UTF-8 JSON')}
  const report=await validateFindingsReport(scope,value);cancelled(signal);return report;
}
export {KIND,VERSION,MAX_BYTES,MAX_CLAIMS,MAX_PER_ROW,STATES,REASONS,REASON_LABELS,CHECK_KEYS,openFindingsScope,createFinding,mergeFindings,summarizeFindings,createFindingsReport,validateFindingsReport,readFindingsReport};
