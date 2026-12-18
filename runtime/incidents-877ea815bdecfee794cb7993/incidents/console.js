import { ACCEPTANCE_RELEASE_ID } from "../data/acceptance-release.js";
import { POLICY, MAX_BYTES, SERVICES, PRIORITIES, STATES, OPERATIONS } from "./policy.js";
import { replay, appendEvent, seal, validateJournal, verifyPrefix, responseMetrics } from "./journal.js";
import { monitoringReferences, recoveryReferences } from "./evidence.js";
import { MAX_MANIFEST, MAX_REPORT } from "../recovery/policy.js";
async function readLocal(file,limit,{canonical=false}={}){
 if(!file||!Number.isSafeInteger(file.size)||file.size<1||file.size>limit)throw Error('檔案缺漏或超出大小限制');
 const bytes=await file.arrayBuffer();if(bytes.byteLength!==file.size)throw Error('檔案大小不符');
 const raw=new TextDecoder('utf-8',{fatal:true}).decode(bytes),data=JSON.parse(raw);
 if(canonical&&JSON.stringify(data,null,2)+'\n'!==raw)throw Error('請使用原始正規化 JSON 日誌');
 return data;
}
const labels={website:'網站',data:'資料',pipeline:'工作流程',security:'安全',configuration:'設定',recovery:'復原',other:'其他'};
const resultText={pending:'待完成',unknown:'未知','within-target':'在目標內','outside-target':'超出目標'};
function mountIncidentConsole(doc,{digest,clock=()=>new Date().toISOString(),download=(blob,name)=>{const url=URL.createObjectURL(blob),a=doc.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)},confirmReset=()=>globalThis.confirm?.('清除目前記憶體工作區？尚未匯出內容將遺失。')===true}={}){
 const get=id=>doc.getElementById(id),txt=(id,v)=>{get(id).textContent=String(v)},v=id=>get(id).value.trim();
 const node=(tag,value)=>{const e=doc.createElement(tag);if(value!==undefined)e.textContent=String(value);return e};
 const row=vs=>{const tr=node('tr');for(const value of vs)tr.appendChild(node('td',value));return tr};
 const options=(id,choices)=>{const select=get(id),old=select.value;select.replaceChildren(...choices.map(([key,label])=>{const n=node('option',label);n.value=key;return n}));if(choices.some(([k])=>k===old))select.value=old;else select.value=choices[0]?.[0]||''};
 let events=[],refs=[],version=0,signalVersion=0;
 const feedback=s=>txt('journal-feedback',s);
 function updateTargets(){
  const s=replay(events),t=v('operation'),kind=t.split('.')[0];let candidates=kind==='problem'||t==='action.add'?s.problems:kind==='action'?s.actions:s.incidents;
  options('target',candidates.map(x=>[x.id,x.id+' · '+x.title+' · '+(STATES[x.status]||x.status)]));
  options('related',s.incidents.map(x=>[x.id,x.id+' · '+x.title]));options('ref-select',refs.map((r,i)=>[String(i),r.key+' · '+r.status+' · '+r.observedAt]));
  for(const [id,visible] of [['related-wrap',t==='problem.link'],['cause-wrap',t==='problem.rca'||t==='action.add'],['owner-wrap',t==='incident.triage'||t==='action.add'],['triage-wrap',t==='incident.triage'],['due-wrap',t==='action.add'],['ref-wrap',t==='evidence.attach'],['note-wrap',t!=='action.add']])get(id).hidden=!visible;
 }
 function render(){
  const s=replay(events),metrics=responseMetrics(s,clock()),filter=v('filter').toLowerCase(),match=x=>!filter||[x.id,x.title,x.owner,x.status].some(q=>String(q).toLowerCase().includes(filter));
  txt('count-active',metrics.active);txt('count-problems',metrics.problems);txt('count-overdue',metrics.overdueActions);txt('event-count',s.eventCount);
  get('incident-list').replaceChildren(...s.incidents.filter(match).map(x=>{const k=metrics.rows.find(r=>r.id===x.id);return row([x.id,x.title,labels[x.service],x.priority+'（目標 '+x.highestPriority+'）',STATES[x.status],x.owner,x.problemId||'—',x.evidence.length,resultText[k.ack.result]+' / '+resultText[k.resolve.result]])}));
  get('problem-list').replaceChildren(...s.problems.filter(match).map(p=>row([p.id,p.title,STATES[p.status],p.owner,p.incidentIds.join(', ')||'—',p.rca?p.rca.cause:'未記錄',p.actionIds.length])));
  get('action-list').replaceChildren(...s.actions.filter(match).map(a=>row([a.id,a.problemId,a.title,a.owner,a.dueAt,STATES[a.status],a.currentCycle?'目前':'歷史'])));
  get('timeline').replaceChildren(...events.slice().reverse().map(e=>row([e.seq,e.at,e.type,JSON.stringify(e.data)])));
  updateTargets();
 }
 function add(t,d){const next=appendEvent(events,t,d,clock());events=next;version++;render();feedback('已追加事件 '+events.length+'（只在本機記憶體；請定期下載私人日誌）')}
 function attempt(fn){try{fn()}catch(e){feedback('拒絕操作：'+e.message)}}
 function submit(id,fn){get(id).addEventListener('submit',e=>{e.preventDefault();attempt(fn)})}
 txt('scope',ACCEPTANCE_RELEASE_ID);txt('policy',POLICY);
 options('incident-service',SERVICES.map(x=>[x,labels[x]]));options('operation',OPERATIONS);
 for(const id of ['incident-impact','incident-urgency','op-impact','op-urgency']){options(id,[[1,'1 — 最高'],[2,'2 — 高'],[3,'3 — 中'],[4,'4 — 低']].map(([a,b])=>[String(a),b]));get(id).value='3'}
 get('detected').value=clock();get('due').value=new Date(Date.parse(clock())+86400000).toISOString();
 get('target-list').replaceChildren(...PRIORITIES.map(p=>row([p.id,p.label,p.ackMinutes+' 分鐘',p.resolveMinutes+' 分鐘'])));
 submit('incident-form',()=>add('incident.create',{title:v('incident-title'),summary:v('incident-summary'),service:v('incident-service'),owner:v('incident-owner'),impact:Number(v('incident-impact')),urgency:Number(v('incident-urgency')),detectedAt:v('detected')}));
 submit('problem-form',()=>add('problem.create',{title:v('problem-title'),summary:v('problem-summary'),owner:v('problem-owner')}));
 submit('operation-form',()=>{
  const t=v('operation'),id=v('target'),note=v('note');let data={id,note};
  if(t==='problem.link')data={id,incidentId:v('related'),note};
  if(t==='problem.rca')data={id,cause:v('cause'),note};
  if(t==='incident.triage')data={id,owner:v('op-owner'),impact:Number(v('op-impact')),urgency:Number(v('op-urgency')),note};
  if(t==='action.add')data={id,title:v('cause'),owner:v('op-owner'),dueAt:v('due')};
  if(t==='evidence.attach'){const k=v('ref-select');if(k===''||!refs[Number(k)])throw Error('先匯入並選取證據參考');data={id,reference:refs[Number(k)],note}}
  add(t,data);get('note').value='';
 });
 get('operation').addEventListener('change',updateTargets);get('filter').addEventListener('input',render);get('refresh').addEventListener('click',render);
 get('clear').addEventListener('click',()=>{if(events.length&&!confirmReset())return;version++;signalVersion++;events=[];refs=[];get('workspace-file').value='';get('monitor-file').value='';get('manifest-file').value='';get('recovery-file').value='';txt('signal-feedback','');render();feedback('已清空本機記憶體')});
 get('import').addEventListener('click',async()=>{
  const token=++version;feedback('核對本機日誌…');
  try{const j=await readLocal(get('workspace-file').files?.[0],MAX_BYTES,{canonical:true});await validateJournal(j,{digest});if(token!==version)return;verifyPrefix({events},j);events=j.events;render();feedback('日誌結構、指紋及追加歷史一致；未核驗身分') }catch(e){if(token===version)feedback('拒絕匯入：'+e.message)}
 });
 get('export').addEventListener('click',async()=>{
  const token=version;try{const sealed=await seal(events,{digest}),raw=JSON.stringify(sealed,null,2)+'\n',blob=new Blob([raw],{type:'application/json'});if(blob.size>MAX_BYTES)throw Error('日誌超出匯出限制');if(token!==version)return;download(blob,'incident-workspace-private.json');feedback('已要求下載私人日誌；請勿提交至公開儲存庫')}catch(e){feedback('無法匯出：'+e.message)}
 });
 const changeSignals=()=>{signalVersion++;refs=[];updateTargets();txt('signal-feedback','')};
 for(const id of ['monitor-file','manifest-file','recovery-file'])get(id).addEventListener('change',changeSignals);
 get('load-monitor').addEventListener('click',async()=>{const token=++signalVersion;refs=[];updateTargets();try{const r=await monitoringReferences(await readLocal(get('monitor-file').files?.[0],MAX_BYTES),{digest});if(token!==signalVersion)return;refs=r;updateTargets();txt('signal-feedback',r.length+' 個監控訊號；沒有自動建立事故，請選擇附加參考。')}catch(e){if(token===signalVersion)txt('signal-feedback','拒絕匯入：'+e.message)}});
 get('load-recovery').addEventListener('click',async()=>{const token=++signalVersion;refs=[];updateTargets();try{const m=await readLocal(get('manifest-file').files?.[0],MAX_MANIFEST),r=await readLocal(get('recovery-file').files?.[0],MAX_REPORT),list=await recoveryReferences(m,r,{digest});if(token!==signalVersion)return;refs=list;updateTargets();txt('signal-feedback',list.length+' 個演練參考；不是正式服務復原證據。')}catch(e){if(token===signalVersion)txt('signal-feedback','拒絕匯入：'+e.message)}});
 render();
}
if(typeof document!=='undefined')mountIncidentConsole(document);
export { readLocal, mountIncidentConsole };
