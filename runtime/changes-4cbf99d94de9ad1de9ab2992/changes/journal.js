import { POLICY, CHECKS, need, exact, sha, commit, validateReport } from "./impact.js";
import { digestText, validateJournal as validateIncidentJournal } from "../incidents/journal.js";
const MAX_EVENTS=500,MAX_BYTES=2*1024*1024;
const str=(v,m=1200)=>typeof v==='string'&&v.length>0&&v.length<=m&&v.trim()===v&&!/[\u0000-\u001f\u007f]/.test(v);
const actor=v=>str(v,80)&&/^[A-Za-z0-9_.-]+$/.test(v);
const timestamp=v=>typeof v==='string'&&/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString()===v;
const TYPES=['standard','normal','emergency'];
async function planReference(report,{digest}={}){
 const r=await validateReport(report,{digest});need(!r.impact.protectedChanges.length,'受保護歷史不可變更');
 return {reportId:r.reportId,scope:r.scope,indexSha256:r.indexSha256,origin:r.origin,baseCommit:r.baseCommit,headCommit:r.headCommit,risk:r.impact.risk,affectedPages:r.impact.affectedPages,requiredChecks:r.impact.requiredChecks};
}
async function incidentReference(j,id,{digest}={}){
 const state=await validateIncidentJournal(j,{digest});need(state.incidents.some(x=>x.id===id),'事故不存在');return {id,journalSha256:j.sha256};
}
function refShape(p){
 need(exact(p,['reportId','scope','indexSha256','origin','baseCommit','headCommit','risk','affectedPages','requiredChecks'])&&sha(p.reportId)&&sha(p.indexSha256)&&typeof p.scope==='string'&&/^scope-[a-f0-9]{16}$/.test(p.scope)&&['low','medium','high'].includes(p.risk)&&Array.isArray(p.affectedPages)&&p.affectedPages.length<=100&&p.affectedPages.every(x=>typeof x==='string'&&/^[a-z0-9-]+\.html$/.test(x))&&new Set(p.affectedPages).size===p.affectedPages.length&&Array.isArray(p.requiredChecks)&&p.requiredChecks.every(x=>CHECKS.includes(x))&&new Set(p.requiredChecks).size===p.requiredChecks.length&&p.requiredChecks.includes('tests')&&p.requiredChecks.includes('rollback'),'變更計劃參考不合法');
 need(p.origin==='manual'&&p.baseCommit===null&&p.headCommit===null||p.origin==='git-diff'&&commit(p.baseCommit)&&commit(p.headCommit)&&p.baseCommit!==p.headCommit,'來源參考不合法');
}
function replay(events){
 need(Array.isArray(events)&&events.length<=MAX_EVENTS&&new TextEncoder().encode(JSON.stringify({schemaVersion:'1.0.0',policyVersion:POLICY,events,sha256:'0'.repeat(64)},null,2)+'\n').length<=MAX_BYTES,'日誌容量超限');
 const changes=new Map();let last=null;
 for(const [i,e] of events.entries()){
  need(exact(e,['seq','at','type','data'])&&e.seq===i+1&&timestamp(e.at)&&(!last||e.at>=last),'事件順序或時間無效');last=e.at;
  const d=e.data,t=e.type,fields=(...keys)=>need(exact(d,keys),'事件欄位不符');
  if(t==='create'){
   fields('title','requester','kind','reason');need(str(d.title,160)&&actor(d.requester)&&TYPES.includes(d.kind)&&str(d.reason),'變更登記不合法');
   const id='CHG-'+String(e.seq).padStart(4,'0');changes.set(id,{id,...d,status:'draft',revision:0,plan:null,reviewer:null,incident:null});continue;
  }
  need(d&&changes.has(d.id),'找不到變更');const c=changes.get(d.id);
  if(t==='plan'){
   fields('id','reference','testPlan','rollbackPlan','window','incident');need(['draft','rejected'].includes(c.status)&&str(d.testPlan)&&str(d.rollbackPlan)&&str(d.window,160),'僅草稿或拒絕可修訂完整計劃');refShape(d.reference);
   need(d.incident===null||exact(d.incident,['id','journalSha256'])&&/^INC-\d{4}$/.test(d.incident.id)&&sha(d.incident.journalSha256),'事故參考無效');
   need(c.kind!=='standard'||d.reference.risk==='low','標準變更只適用低風險；須另建一般或緊急變更');
   Object.assign(c,{status:'draft',plan:structuredClone(d),revision:c.revision+1,reviewer:null,incident:d.incident});
  }else if(t==='submit'){fields('id');need(c.status==='draft'&&c.plan,'缺少完整計劃');c.status='review';
  }else if(t==='review'){fields('id','reviewer','decision','note');need(c.status==='review'&&actor(d.reviewer)&&d.reviewer.toLowerCase()!==c.requester.toLowerCase()&&['approve','reject'].includes(d.decision)&&str(d.note),'需獨立覆核代號、決定及理由');c.reviewer=d.reviewer;c.status=d.decision==='approve'?'approved':'rejected';
  }else if(t==='precheck'||t==='postcheck'){
   fields('id','checks','note');need(c.status===(t==='precheck'?'approved':'implemented')&&str(d.note)&&exact(d.checks,c.plan.reference.requiredChecks)&&Object.values(d.checks).every(v=>['pass','fail'].includes(v)),'須完成所有指定檢查並提供證據說明');
   const passed=Object.values(d.checks).every(x=>x==='pass');c.status=t==='precheck'?(passed?'ready':'rejected'):(passed?'verified':'rollback-required');
  }else if(t==='implement'){fields('id','note');need(c.status==='ready'&&str(d.note),'尚未完成前置驗證');c.status='implemented';
  }else if(t==='rollback'){fields('id','note');need(['implemented','rollback-required'].includes(c.status)&&str(d.note),'需實施記錄及回滾／修復證據');c.status='rollback-recorded';
  }else if(t==='verify-rollback'){fields('id','note');need(c.status==='rollback-recorded'&&str(d.note),'須先記錄回滾再獨立驗證');c.status='recovered';
  }else if(t==='cancel'){fields('id','note');need(['draft','review','rejected','approved','ready'].includes(c.status)&&str(d.note),'已實施者不可取消');c.status='cancelled';
  }else if(t==='close'){fields('id','note');need(['verified','recovered'].includes(c.status)&&str(d.note),'未完成事後或回滾驗證');c.status='closed';
  }else throw Error('未知操作');
 }
 return [...changes.values()];
}
function append(events,type,data,at=new Date().toISOString()){const next=[...events,{seq:events.length+1,at,type,data:structuredClone(data)}];replay(next);return next}
async function seal(events,{digest}={}){replay(events);const body={schemaVersion:'1.0.0',policyVersion:POLICY,events};return {...body,sha256:await digestText(JSON.stringify(body),digest)}}
async function validateJournal(j,{digest}={}){need(exact(j,['schemaVersion','policyVersion','events','sha256'])&&j.schemaVersion==='1.0.0'&&j.policyVersion===POLICY&&sha(j.sha256),'日誌格式不符');const state=replay(j.events);need((await seal(j.events,{digest})).sha256===j.sha256,'日誌指紋不符');return state}
function verifyPrefix(current,next){need(current.length<=next.length&&current.every((e,i)=>JSON.stringify(e)===JSON.stringify(next[i])),'禁止覆寫／刪除已有記錄')}
export { MAX_EVENTS, MAX_BYTES, TYPES, planReference, incidentReference, replay, append, seal, validateJournal, verifyPrefix };
