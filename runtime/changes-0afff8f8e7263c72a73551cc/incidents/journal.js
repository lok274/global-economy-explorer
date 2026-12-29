import { POLICY, MAX_EVENTS, MAX_BYTES, SERVICES, PRIORITIES, priority, high, timestamp } from "./policy.js";
const need=(ok,msg)=>{if(!ok)throw Error(msg)};
const exact=(o,k)=>o!==null&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).length===k.length&&k.every(x=>Object.hasOwn(o,x));
const str=(s,max=1200)=>typeof s==='string'&&s.trim()===s&&s.length>0&&s.length<=max&&!/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(s);
const sha=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const commit=x=>x===null||typeof x==='string'&&/^[a-f0-9]{40}$/.test(x);
const positive=x=>x===null||Number.isSafeInteger(x)&&x>0;
const own=(o,k)=>Object.hasOwn(o,k);
const entity=(p,n)=>p+'-'+String(n).padStart(4,'0');
const note=d=>need(str(d.note),'需提供原因或證據說明');
function evidenceShape(r){
 need(exact(r,['kind','key','digest','sourceCommit','observedAt','runId','attempt','snapshotId','status'])&&sha(r.digest)&&commit(r.sourceCommit)&&timestamp(r.observedAt)&&positive(r.runId)&&positive(r.attempt),'無效證據參考');
 if(r.kind==='monitor')need(typeof r.key==='string'&&/^MON:[a-z][a-z0-9._-]{0,99}$/.test(r.key)&&['fail','warn','unknown'].includes(r.status)&&r.snapshotId===null&&(r.runId===null)===(r.attempt===null)&&(!r.runId||r.sourceCommit),'無效監控訊號');
 else if(r.kind==='recovery')need(r.key==='RECOVERY:checkpoint'||r.key==='RECOVERY:restore'||r.key==='RECOVERY:rehearsal','無效演練訊號');
 else throw Error('未知證據種類');
 if(r.kind==='recovery')need(typeof r.snapshotId==='string'&&/^snapshot-[a-f0-9]{64}$/.test(r.snapshotId)&&r.runId===null&&r.attempt===null&&['within-target','outside-target','unknown','reference-only'].includes(r.status)&&((r.key==='RECOVERY:rehearsal')===(r.status==='reference-only')),'無效演練參考');
 return r;
}
function replay(events){
 need(Array.isArray(events)&&events.length<=MAX_EVENTS,'事件數超限');
 need(new TextEncoder().encode(JSON.stringify({schemaVersion:'1.0.0',policyVersion:POLICY,events,sha256:'0'.repeat(64)},null,2)+'\n').length<=MAX_BYTES,'私人日誌大小超限');
 const incidents=new Map(),problems=new Map(),actions=new Map(),evidence=new Set();
 const get=(map,k)=>{need(typeof k==='string'&&map.has(k),'找不到目標記錄');return map.get(k)};
 let previous=null;
 for(let i=0;i<events.length;i++){
  const e=events[i];need(exact(e,['seq','at','type','data'])&&e.seq===i+1&&timestamp(e.at)&&(!previous||e.at>=previous),'事件序列或 UTC 時間不合法');previous=e.at;
  const d=e.data,t=e.type;const fields=(...k)=>need(exact(d,k),'事件欄位不符：'+t);
  if(t==='incident.create'){
   fields('title','summary','service','owner','impact','urgency','detectedAt');
   need(str(d.title,160)&&str(d.summary)&&SERVICES.includes(d.service)&&str(d.owner,80)&&timestamp(d.detectedAt)&&d.detectedAt<=e.at,'事故登記資料不合法');
   const p=priority(d.impact,d.urgency),id=entity('INC',e.seq);incidents.set(id,{id,title:d.title,summary:d.summary,service:d.service,owner:d.owner,impact:d.impact,urgency:d.urgency,priority:p,highestPriority:p,detectedAt:d.detectedAt,createdAt:e.at,status:'open',ackAt:null,resolvedAt:null,closedAt:null,problemId:null,evidence:[]});
  }else if(t==='problem.create'){
   fields('title','summary','owner');need(str(d.title,160)&&str(d.summary)&&str(d.owner,80),'問題登記資料不合法');const id=entity('PRB',e.seq);problems.set(id,{id,title:d.title,summary:d.summary,owner:d.owner,status:'analysing',rca:null,incidentIds:[],actionIds:[],closedAt:null});
  }else if(t==='problem.link'){
   fields('id','incidentId','note');note(d);const p=get(problems,d.id),x=get(incidents,d.incidentId);need(p.status==='analysing'&&!x.problemId&&x.status!=='closed','只能連結未結案且未連結的事故');p.incidentIds.push(x.id);x.problemId=p.id;
  }else if(t==='incident.triage'){
   fields('id','owner','impact','urgency','note');note(d);const x=get(incidents,d.id);need(['open','investigating','mitigated'].includes(x.status)&&str(d.owner,80),'無法重評已解決事故');
   const p=priority(d.impact,d.urgency);Object.assign(x,{owner:d.owner,impact:d.impact,urgency:d.urgency,priority:p,highestPriority:high(x.highestPriority,p)});
  }else if(t.startsWith('incident.')){
   fields('id','note');note(d);const x=get(incidents,d.id);
   if(t==='incident.ack'){need(x.status==='open','只能確認待處理事故');x.status='investigating';x.ackAt=e.at}
   else if(t==='incident.mitigate'){need(x.status==='investigating','只能緩解調查中事故');x.status='mitigated'}
   else if(t==='incident.resolve'){need(['investigating','mitigated'].includes(x.status)&&x.ackAt,'需先確認與調查事故');x.status='resolved';x.resolvedAt=e.at}
   else if(t==='incident.close'){need(x.status==='resolved','需先記錄解決證據');if(['P1','P2'].includes(x.highestPriority))need(x.problemId&&get(problems,x.problemId).status==='closed','P1/P2 曾經達到高優先級的事故須先完成連結問題及改善驗證');x.status='closed';x.closedAt=e.at}
   else if(t==='incident.reopen'){need(['resolved','closed'].includes(x.status),'只能重開已解決或結案事故');if(x.problemId)need(get(problems,x.problemId).status==='analysing','請先重開相關問題');x.status='investigating';x.resolvedAt=null;x.closedAt=null}
   else throw Error('未知事故操作');
  }else if(t==='problem.rca'){
   fields('id','cause','note');note(d);const p=get(problems,d.id);need(p.status==='analysing'&&str(d.cause),'需在分析中記錄根本原因');p.rca={cause:d.cause,evidence:d.note,at:e.at};
  }else if(t==='problem.close'||t==='problem.reopen'){
   fields('id','note');note(d);const p=get(problems,d.id);
   if(t==='problem.close'){need(p.status==='analysing'&&p.rca&&p.incidentIds.length&&p.actionIds.some(a=>get(actions,a).currentCycle)&&p.actionIds.filter(a=>get(actions,a).currentCycle).every(a=>get(actions,a).status==='verified')&&p.incidentIds.every(id=>['resolved','closed'].includes(get(incidents,id).status)),'須有根本原因、已解決關聯事故及所有改善措施驗證才能結案');p.status='closed';p.closedAt=e.at}
   else {need(p.status==='closed','只能重開已結案問題');p.status='analysing';p.closedAt=null;p.rca=null;/* new analysis and new verification cycle */for(const id of p.actionIds){const a=get(actions,id);a.currentCycle=false} }
  }else if(t==='action.add'){
   fields('id','title','owner','dueAt');const p=get(problems,d.id);need(p.status==='analysing'&&str(d.title,160)&&str(d.owner,80)&&timestamp(d.dueAt)&&d.dueAt>=e.at,'措施資料或期限不合法');const id=entity('ACT',e.seq);actions.set(id,{id,problemId:p.id,title:d.title,owner:d.owner,dueAt:d.dueAt,status:'open',currentCycle:true,completedAt:null,verifiedAt:null});p.actionIds.push(id);
  }else if(t==='action.done'||t==='action.verify'){
   fields('id','note');note(d);const a=get(actions,d.id),p=get(problems,a.problemId);need(p.status==='analysing'&&a.currentCycle,'無法改動舊週期或已結案措施');
   if(t==='action.done'){need(a.status==='open','只能完成待處理措施');a.status='done';a.completedAt=e.at}
   else {need(a.status==='done','需先提供完成證據');a.status='verified';a.verifiedAt=e.at}
  }else if(t==='evidence.attach'){
   fields('id','reference','note');note(d);const x=get(incidents,d.id),r=evidenceShape(d.reference);need(x.status!=='closed'&&r.observedAt<=e.at,'證據時間或事故狀態不合法');
   const key=r.kind+':'+r.key+':'+r.digest;need(!evidence.has(key),'此訊號／參考已登記');evidence.add(key);x.evidence.push(r);
  }else throw Error('未知事件種類');
 }
 // Reopened problem must have a newly verified current-cycle action.
 return {incidents:[...incidents.values()],problems:[...problems.values()],actions:[...actions.values()],eventCount:events.length,lastAt:previous};
}
function appendEvent(events,type,data,at=new Date().toISOString()){
 const next=[...events,{seq:events.length+1,at,type,data:structuredClone(data)}];replay(next);return next;
}
async function digestText(s,digest=globalThis.crypto?.subtle){need(digest,'Web Crypto SHA-256 required');return Array.from(new Uint8Array(await digest.digest('SHA-256',new TextEncoder().encode(s))),b=>b.toString(16).padStart(2,'0')).join('')}
async function seal(events,{digest}={}){
 replay(events);const body={schemaVersion:'1.0.0',policyVersion:POLICY,events};return {...body,sha256:await digestText(JSON.stringify(body),digest)};
}
async function validateJournal(j,{digest}={}){
 need(exact(j,['schemaVersion','policyVersion','events','sha256'])&&j.schemaVersion==='1.0.0'&&j.policyVersion===POLICY&&sha(j.sha256),'事故工作記錄結構不符');
 const state=replay(j.events),expected=await seal(j.events,{digest});need(j.sha256===expected.sha256,'事故日誌 SHA-256 不符');return state;
}
function verifyPrefix(prior,current){need(prior.events.length<=current.events.length&&prior.events.every((e,i)=>JSON.stringify(e)===JSON.stringify(current.events[i])),'日誌歷史非追加式');return true}
function responseMetrics(state,asOf){
 need(timestamp(asOf),'Invalid assessment time');
 const delta=(a,b)=>Date.parse(b)-Date.parse(a),measure=(start,end,target)=>{const ms=delta(start,end||asOf);return {minutes:ms<0||end&&end>asOf?null:Math.round(ms/600)/100,result:ms<0||end&&end>asOf?'unknown':ms>target*60000?'outside-target':end?'within-target':'pending'}};
 const rows=state.incidents.map(x=>{const p=PRIORITIES.find(p=>p.id===x.highestPriority);return {id:x.id,priority:x.priority,targetPriority:p.id,ack:measure(x.detectedAt,x.ackAt,p.ackMinutes),resolve:measure(x.detectedAt,x.resolvedAt,p.resolveMinutes),status:x.status}});
 return {asOf,active:state.incidents.filter(x=>!['resolved','closed'].includes(x.status)).length,problems:state.problems.filter(p=>p.status!=='closed').length,overdueActions:state.actions.filter(a=>a.currentCycle&&a.status!=='verified'&&a.dueAt<asOf).length,rows};
}
export { replay, appendEvent, seal, validateJournal, verifyPrefix, responseMetrics, digestText, evidenceShape };
