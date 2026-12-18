import { ACCEPTANCE_RELEASE_ID } from "../data/acceptance-release.js";
import { createReport, validateReport, MAX_BYTES as REPORT_BYTES } from "./impact.js";
import { append, replay, seal, validateJournal, verifyPrefix, planReference, incidentReference, MAX_BYTES } from "./journal.js";
const operations={plan:'建立／修訂計劃（使用目前報告）',submit:'提交覆核',review:'覆核決定',precheck:'前置驗證',implement:'記錄實施',postcheck:'事後驗證',rollback:'記錄回滾／修復','verify-rollback':'驗證回滾／修復',cancel:'取消',close:'結案及回顧'};
const states={draft:'草稿',review:'待覆核',rejected:'拒絕／前置未通過',approved:'已覆核',ready:'可記錄實施',implemented:'已記錄實施',verified:'事後驗證通過','rollback-required':'需回滾','rollback-recorded':'回滾待驗證',recovered:'回滾已驗證',cancelled:'取消',closed:'結案'};
const risks={low:'低',medium:'中',high:'高'};
const checks={tests:'測試及回歸',rollback:'回滾可行性／復原確認',security:'安全與資料分類',data:'資料／契約及完整性',deployment:'環境與發布', 'affected-pages':'受影響頁面驗證'};
async function loadJSON(file,max){if(!file||file.size<1||file.size>max)throw Error('請選擇符合大小上限的 JSON');const bytes=await file.arrayBuffer();if(bytes.byteLength!==file.size||bytes.byteLength>max)throw Error('檔案大小不符');return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes))}
function mountChangeConsole(doc=globalThis.document,{confirm=msg=>globalThis.confirm(msg),download=(name,obj)=>{const url=URL.createObjectURL(new Blob([JSON.stringify(obj,null,2)+'\n'],{type:'application/json'}));const a=doc.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}}={}){
 const $=id=>doc.getElementById(id),text=(id,v)=>{$(id).textContent=String(v)},val=id=>$(id).value.trim();let events=[],report=null,busy=false;
 const option=(value,label)=>{const o=doc.createElement('option');o.value=value;o.textContent=label;return o};
 const run=(feedback,fn)=>async e=>{e?.preventDefault();if(busy)return;busy=true;try{await fn();text(feedback,'完成。')}catch(err){text(feedback,err.message||'操作失敗')}finally{busy=false}};
 const rows=(id,data)=>{$(id).replaceChildren(...data.map(values=>{const tr=doc.createElement('tr');for(const v of values){const td=doc.createElement('td');td.textContent=String(v??'—');tr.append(td)}return tr}))};
 function fields(){
  const op=val('operation'),c=replay(events).find(x=>x.id===val('target'));$('plan-fields').hidden=op!=='plan';$('review-fields').hidden=op!=='review';$('note-field').hidden=['plan','submit'].includes(op);$('check-fields').hidden=!['precheck','postcheck'].includes(op);
  const controls=(c?.plan?.reference.requiredChecks||[]).map(code=>{const l=doc.createElement('label'),s=doc.createElement('select');l.textContent=checks[code];s.id='check-'+code;s.append(option('','未確認'),option('pass','通過'),option('fail','失敗'));l.append(s);return l});$('check-fields').replaceChildren(...controls);
 }
 function render(){
  const state=replay(events),old=val('target');text('active',state.filter(c=>!['closed','cancelled'].includes(c.status)).length);text('pending',state.filter(c=>c.status==='review').length);text('rollback-count',state.filter(c=>['rollback-required','rollback-recorded'].includes(c.status)).length);text('count',events.length);
  $('target').replaceChildren(...state.map(c=>option(c.id,c.id+' '+c.title)));if(state.some(c=>c.id===old))$('target').value=old;fields();
  rows('change-list',state.map(c=>[c.id,c.title,c.kind,c.requester,risks[c.plan?.reference.risk],c.revision,states[c.status],c.incident?.id]));
  rows('timeline',events.map(e=>[e.seq,e.at,e.type,e.data.id||'CHG-'+String(e.seq).padStart(4,'0'),e.data.note||e.data.title||(e.data.reference?'Report '+e.data.reference.reportId:'—')]));
 }
 function showReport(r){report=r;const i=r.impact;text('risk',risks[i.risk]);$('risk').dataset.level=i.risk;text('changed',i.changedCount);text('affected',i.affectedPages.length);text('blocked',i.protectedChanges.length);text('source',r.origin+' / '+r.reportId+(r.headCommit?' / '+r.headCommit:''));text('affected-pages',i.affectedPages.join(', ')||'無已知頁面');text('required',i.requiredChecks.map(c=>checks[c]).join('、'));text('unknown',i.unknownPaths.join('\n')||'無');text('protected',i.protectedChanges.join('\n')||'無')}
 function invalidateReport(){report=null;for(const id of ['risk','changed','affected','blocked','source','affected-pages','required','unknown','protected'])text(id,'—');$('risk').dataset.level=''}
 function add(type,data){events=append(events,type,data);render()}
 text('scope',ACCEPTANCE_RELEASE_ID);$('operation').replaceChildren(...Object.entries(operations).map(([v,l])=>option(v,l)));$('target').addEventListener('change',fields);$('operation').addEventListener('change',fields);
 $('analyze').addEventListener('click',run('impact-status',async()=>{invalidateReport();const records=val('paths').split(/\r?\n/).filter(Boolean).map(line=>{const m=line.match(/^([AMD]) ([^ ]+)$/);if(!m)throw Error('每行須為 A／M／D 空格相對路徑');return {path:m[2],status:m[1]}});showReport(await createReport(records))}));
 $('load-report').addEventListener('click',run('impact-status',async()=>{invalidateReport();showReport(await validateReport(await loadJSON($('report-file').files[0],REPORT_BYTES)))}));
 $('download-report').addEventListener('click',run('impact-status',()=>{if(!report)throw Error('先分析變更');download('impact.json',report)}));
 $('create-form').addEventListener('submit',run('operation-status',()=>{add('create',{title:val('title'),requester:val('requester'),kind:val('kind'),reason:val('reason')});$('create-form').reset()}));
 $('op-form').addEventListener('submit',run('operation-status',async()=>{const type=val('operation'),id=val('target'),note=val('note');let data={id,note};
  if(type==='plan'){if(!report)throw Error('先分析及核對目前報告');const file=$('incident-file').files[0],incidentId=val('incident-id');if(Boolean(file)!==Boolean(incidentId))throw Error('須一併提供事故 ID 和私人日誌');data={id,reference:await planReference(report),testPlan:val('test-plan'),rollbackPlan:val('rollback-plan'),window:val('window'),incident:file?await incidentReference(await loadJSON(file,MAX_BYTES),incidentId):null}}
  else if(type==='submit')data={id};
  else if(type==='review')data={id,reviewer:val('reviewer'),decision:val('decision'),note};
  else if(['precheck','postcheck'].includes(type)){const c=replay(events).find(x=>x.id===id);if(!c?.plan)throw Error('缺少計劃');data={id,checks:Object.fromEntries(c.plan.reference.requiredChecks.map(k=>[k,val('check-'+k)])),note}}
  add(type,data);$('note').value='';
 }));
 $('import').addEventListener('click',run('workspace-status',async()=>{const j=await loadJSON($('journal-file').files[0],MAX_BYTES);await validateJournal(j);verifyPrefix(events,j.events);events=structuredClone(j.events);render()}));
 $('export').addEventListener('click',run('workspace-status',async()=>download('change-workspace.json',await seal(events))));
 $('clear').addEventListener('click',run('workspace-status',()=>{if(confirm('清空本機日誌？未匯出記錄將遺失。')){events=[];report=null;invalidateReport();render()}else throw Error('已取消')}));
 render();return {state:()=>replay(events)};
}
if(typeof document!=='undefined')mountChangeConsole(document);
export { mountChangeConsole, loadJSON };
