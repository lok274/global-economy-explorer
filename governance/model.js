// Read-only view rules. Quality != review != release. No write capability.
// Used by the package builder and the history reader. A preview is never
// interchangeable with the complete, exportable audit log.
export function governanceOverview(index){
 const {schemaVersion,policyVersion,ledgerSha256,activeReleaseId,snapshotSha256,counts,localVerification,batches,submissions,releases,events}=index;
 if(!Array.isArray(releases)||releases.length!==localVerification.replayedTransactions||!Array.isArray(events))throw Error('治理歷史記錄不完整');
 return {schemaVersion,policyVersion,ledgerSha256,activeReleaseId,snapshotSha256,counts,localVerification,batches,submissions,recentEvents:events.slice(0,6)};
}
export function matchesPublication(index,state){
 return index.activeReleaseId===state.activeReleaseId&&index.snapshotSha256===state.snapshotSha256&&
  Object.keys(index.counts).length===Object.keys(state.counts).length&&
  Object.keys(index.counts).every(k=>index.counts[k]===state.counts[k]);
}
export async function verifyHistory(index,summary){
 const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(index)));
 const hex=Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('');
 if(hex!==summary.historySha256||JSON.stringify(governanceOverview(index))!==JSON.stringify(summary.overview))throw Error('治理歷史與總覽不符');
}
const REVIEW_RECHECK_DAYS=90;
const labels={pending:'無覆核證明',candidate:'擬核准（未驗證）',confirmedMissing:'確認缺失（未驗證）',needsCorrection:'待修正（未驗證）',rejected:'不建議發布（未驗證）',stale:'須重新覆核（未驗證）',active:'目前正式發布',historical:'曾發布／已不在目前版本',conflict:'封包決定不一致'};
function freshness(stamp,now=new Date(),days=REVIEW_RECHECK_DAYS){
 const past=Date.parse(stamp),t=+now;
 if(!Number.isFinite(past)||!Number.isFinite(t)||past>t)return {age:null,level:'unknown',label:'時間未能確認'};
 const age=Math.floor((t-past)/86400000);return {age,level:age>=days?'due':'current',label:age>=days?'建議重新擷取':'擷取檢查期內'};
}
function stateFor(batch,id,localStatus='pending'){
 const active=batch.activeIds.includes(id),historical=batch.historicalIds.includes(id);
 const packets=Object.hasOwn(batch.signals,id)?batch.signals[id]:[];
 const distinct=new Set(packets.map(p=>p.status));
 const state=active?'active':historical?'historical':distinct.size>1?'conflict':distinct.size===1?[...distinct][0]:localStatus;
 return {state,label:labels[state]||labels.pending,packets,localStatus,conflict:distinct.size>1||localStatus!=='pending'&&distinct.size===1&&!distinct.has(localStatus)};
}
function queueEntry(batch,q,localStatus='pending'){
 const state=stateFor(batch,q.observation.id,localStatus);return {...state,observation:q.observation,citation:q.citation,grade:q.grade,mapping:q.mapping,crosschecked:q.crosschecked,missing:q.missing,blockers:q.blockers};
}
function exceptions(row){
 const out=[];
 if(row.missing)out.push('missing');
 if(!row.crosschecked)out.push('crosscheck');
 if(!row.mapping)out.push('mapping');
 if(row.conflict||row.state==='conflict')out.push('conflict');
 if(['needsCorrection','rejected','stale'].includes(row.state)||['needsCorrection','rejected','stale'].includes(row.localStatus))out.push('decision');
 return out;
}
function filterQueue(rows,{search='',economy='',series='',grade='',state='',exception='',year=''}={}){
 const q=search.trim().toLowerCase();
 return rows.filter(r=>(!q||[r.observation.id,r.observation.economyId,r.observation.indicatorId,r.observation.seriesCode,r.observation.year,r.citation.id].some(v=>String(v).toLowerCase().includes(q)))&&(!economy||r.observation.economyId===economy)&&(!series||r.observation.seriesCode===series)&&(!year||String(r.observation.year)===year)&&(!grade||r.grade===grade)&&(!state||state===r.state||state==='local'&&r.localStatus!=='pending')&&(!exception||exceptions(r).includes(exception)));
}
function pageRows(rows,page=1,size=25){
 const pages=Math.max(1,Math.ceil(rows.length/size)),current=Math.max(1,Math.min(pages,Number.isInteger(page)?page:1));
 return {rows:rows.slice((current-1)*size,current*size),page:current,pages,total:rows.length};
}
function filterEvents(events,{type='',trust='',search=''}={}){
 const q=search.trim().toLowerCase();return events.filter(e=>(!type||e.type===type)&&(!trust||e.trust===trust)&&(!q||[e.reference,e.actor,e.detail,e.type].some(x=>String(x??'').toLowerCase().includes(q))));
}
async function readPinnedJson(ref,{fetcher=globalThis.fetch,digest=globalThis.crypto?.subtle}={}){
 if(!ref||!/^data\/(?:imports\/wdi-core-(?:001|[a-f0-9]{24})\/changes\.json|governance\/releases\/release-[a-f0-9]{24}-[a-f0-9]{16}\.json)$/.test(ref.path)||!/^[a-f0-9]{64}$/.test(ref.sha256)||!digest)throw Error('索引路徑或 SHA-256 不合法');
 const res=await fetcher(ref.path,{cache:'no-store'});if(!res.ok)throw Error('無法載入已登記的明細');
 const bytes=await res.arrayBuffer();if(bytes.byteLength>8*1024*1024)throw Error('明細超過 8 MiB');
 const hex=Array.from(new Uint8Array(await digest.digest('SHA-256',bytes)),n=>n.toString(16).padStart(2,'0')).join('');
 if(hex!==ref.sha256)throw Error('明細 SHA-256 不符；停止顯示');
 return JSON.parse(new TextDecoder().decode(bytes));
}
export {REVIEW_RECHECK_DAYS,labels,freshness,stateFor,queueEntry,exceptions,filterQueue,pageRows,filterEvents,readPinnedJson};
