import { MONITORING_BASELINE } from "../data/monitoring-baseline.js";
import { ACCEPTANCE_RELEASE_ID } from "../data/acceptance-release.js";
import { POLICY,snapshotChecks,alertsFor,monitorHeartbeat,validateReport,reportStatus } from "./rules.js";
import { getRuns,REPO,workflowUrl,runUrl } from "./github.js";
const b=MONITORING_BASELINE,$=id=>document.getElementById(id);
const statuses={pass:['通過','green'],warn:['警告','amber'],fail:['失敗','red'],unknown:['未驗證','neutral'],na:['不適用','neutral']};
const severity={critical:['Critical · 嚴重','red'],warning:['Warning · 待查','amber'],unverified:['Unverified · 未驗證','neutral']};
const names={overview:['監控總覽','掌握資料品質、擷取時效、工作流及待調查訊號。'],pipelines:['工作流及執行歷史','GitHub 監控、ETL 與機器品質驗證工作的可核實執行紀錄。'],sources:['來源、時效及契約','區分已登記資料基線、即時官方端點及來源版本。'],statistics:['統計異常偵測','可解釋統計規則，保留異常及缺值供研究。'],coverage:['覆蓋率與引證完整性','監察角度覆蓋倒退、逐筆引證結構及檢索測試。'],publication:['正式發布健康','驗證版本與分區完整性，而非自動晉升。'],alerts:['告警及事件管理','按證據範圍及嚴重程度處理監控訊號。'],objectives:['監控目標 SLO','可量度的操作目標及未驗證狀態。']};
const scopeState={monitor:null,etl:null,publication:null},runState={monitor:'尚未查詢',etl:'尚未查詢',publication:'尚未查詢'},requestIds={monitor:0,etl:0,publication:0};
let report=null,reportReadId=0,visibleAlerts=[],baselineChecks=[];
const fmt=v=>v===null||v===undefined?'—':typeof v==='number'?Number.isInteger(v)?v.toLocaleString('en-US'):v.toFixed(2):String(v);
function el(tag,text,cls){const e=document.createElement(tag);if(text!==undefined)e.textContent=String(text);if(cls)e.className=cls;return e}
function group(cls,...children){const e=el('div',undefined,cls);e.append(...children);return e}
function chip(pair){return el('span',pair[0],'chip '+pair[1])}
function link(text,href){const a=el('a',text);a.href=href;if(href.startsWith('https://')){a.target='_blank';a.rel='noopener noreferrer'}return a}
function empty(text){return el('div',text,'empty')}
function table(headers,rows,placeholder='沒有符合條件的紀錄'){
 if(!rows.length)return empty(placeholder);
 const t=el('table'),head=el('thead'),tr=el('tr');for(const h of headers){const th=el('th',h);th.scope='col';tr.append(th)}head.append(tr);
 const body=el('tbody');for(const row of rows){const rr=el('tr');for(const v of row){const td=el('td');if(v instanceof Node)td.append(v);else td.textContent=fmt(v);rr.append(td)}body.append(rr)}t.append(head,body);return group('table-wrap',t)
}
function kv(name,value){return group('kv-row',el('span',name),el('strong',fmt(value)))}
function metric(label,value,desc,tone=''){return group('metric '+tone,el('span',label),el('strong',fmt(value)),el('small',desc))}
function checkRows(checks){return checks.length?group('monitor-rows',...checks.map(c=>group('monitor-row',group('',el('strong',c.label),el('small',c.detail)),chip(statuses[c.status])))):empty('尚未有檢查結果')}
function checkTable(checks){return table(['檢查','狀態','詳情','數值／目標'],checks.map(c=>[c.label,chip(statuses[c.status]),c.detail,(c.value===null?'—':fmt(c.value))+(c.target===null?'':' / '+fmt(c.target))]))}
function selectCheck(id){return baselineChecks.find(c=>c.id===id)}
function remoteHeartbeat(){return scopeState.monitor?monitorHeartbeat(scopeState.monitor):{id:'pipeline.heartbeat',group:'pipeline',label:'監控執行間隔',status:'unknown',detail:runState.monitor,value:null,target:POLICY.heartbeatHours}}
function runChip(r){return r.status!=='completed'?chip(['執行中／排隊','neutral']):r.conclusion==='success'?chip(['成功','green']):r.conclusion==='failure'?chip(['失敗','red']):chip([r.conclusion||'未明示','neutral'])}
function view(){
 const route=Object.hasOwn(names,location.hash.slice(1))?location.hash.slice(1):'overview';
 for(const n of document.querySelectorAll('.view'))n.hidden=n.id!==route;
 for(const a of document.querySelectorAll('[data-view]')){if(a.dataset.view===route)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')}
 $('page-title').textContent=names[route][0];$('page-description').textContent=names[route][1];
 if(route==='pipelines'&&scopeState[$('workflow').value]===null&&runState[$('workflow').value]==='尚未查詢')loadRuns($('workflow').value);
}
function refreshBaseline(){
 baselineChecks=snapshotChecks(b);
 $('metrics').replaceChildren(metric('最新批次觀測',b.batch.total,'完整格點 '+b.batch.expected),metric('有值比例',fmt(100*b.batch.values/b.batch.total)+'%',b.batch.missing+' 筆來源缺失','green'),metric('覆蓋倒退／適用性變更',b.coverage.regressions.length,b.coverage.anchorCells+' 個固定基線格點'),metric('可測年度序列',b.anomalies.tested+' / '+b.anomalies.groups,b.anomalies.findings.length+' 個異常訊號'));
 $('global-notice').textContent='部署基線由已驗證快照生成 · '+b.batch.id+' · 原始來源更新 '+b.batch.sourceLastUpdated+'。遠端監控結果需另查工作流；本頁不代表即時來源正常。';
 $('check-overview').replaceChildren(checkRows(baselineChecks));
 $('alert-overview').replaceChildren(renderAlertRows(alertsFor(baselineChecks),'baseline'));
 $('source-detail').replaceChildren(kv('來源','World Bank WDI'),kv('最新登記批次',b.batch.id),kv('來源資料庫最後更新',b.batch.sourceLastUpdated),kv('快照擷取時間 (UTC)',b.batch.retrievedAtUtc),checkRows([selectCheck('freshness.retrieval')]));
 $('stats-detail').textContent=b.batch.lastYear+' 年對比前一年度；歷史中位數及 6 × 1.4826 × MAD，另設最低變動門檻（5 個百分點／ln(1.5)）。';
 $('stat-metrics').replaceChildren(metric('可測序列',b.anomalies.tested,'有足夠歷史'),metric('異常訊號',b.anomalies.findings.length,'僅供人工研究',b.anomalies.findings.length?'amber':'green'),metric('當期不可算',b.anomalies.missing,'缺值、不連續或無法計算'),metric('歷史不足',b.anomalies.insufficient,'不判定正常'));
 const c=b.coverage.counts,labels={not_started:'未建立',overview:'概覽',prototype:'原型',evidence_pending:'部分查核',reviewed:'完整覆核',not_applicable:'不適用'};
 $('coverage-summary').replaceChildren(kv('角度 × 研究對象',b.coverage.angles+' × '+b.coverage.economies+' = '+c.total),kv('固定基線格點',b.coverage.anchorCells),kv('基線 SHA-256',b.coverage.anchorSha256),group('coverage-counts',...Object.entries(labels).map(([k,v])=>group('',el('small',v),el('strong',c[k])))),checkRows([selectCheck('coverage.regression')]));
 $('coverage-table').replaceChildren(table(['角度／對象','原基線','現狀','差異'],b.coverage.regressions.map(x=>[x.key,labels[x.before],x.after===null?'移除':labels[x.after],x.kind]),'沒有低於固定基線的格點或適用性差異；並不代表全部角度已完成。'));
 $('citation-detail').replaceChildren(kv('已連結觀測（所有已登記版本）',b.citations.linked+' / '+b.citations.observations),checkRows([selectCheck('citation.integrity')]),el('p','不同快照的相同年份觀測分開統計；結構檢查不代表外部引證網址可用或文字已獨立查核。'));
 $('publication-detail').replaceChildren(kv('現行正式版本',b.publication.activeReleaseId||'尚無正式發布'),kv('正式 Observation',b.publication.total),kv('正式交易',b.publication.transactions),kv('快照 SHA-256',b.publication.snapshotSha256),el('p','正式資料為 0 不表示監控故障；此階段僅進行機器原始資料品質核驗，未啟用正式發布。'));
 renderAnomalies();renderRemote();renderReport();renderAlerts();
}
function renderAnomalies(){
 const q=$('anomaly-search').value.trim().toLowerCase(),rows=b.anomalies.findings.filter(a=>!q||a.key.toLowerCase().includes(q));
 $('stat-table').replaceChildren(table(['經濟體／指標','年份','當期變動','歷史中位數','偏離門檻','歷史樣本','血緣'],rows.map(a=>[a.key,a.year,fmt(a.current)+' '+a.unit,fmt(a.baseline),fmt(a.threshold),a.history,link('查看覆核','./wdi-review.html?review=1&batch='+encodeURIComponent(b.batch.id)+'&observation='+encodeURIComponent(a.observationId))]),q?'沒有符合搜尋的異常訊號':'此門檻下沒有檢出的異常訊號；不能證明統計數據正確。'));
}
async function loadRuns(kind){
 const id=++requestIds[kind];runState[kind]='正在查詢 GitHub…';renderRemote();
 try{const rows=await getRuns(kind);if(id!==requestIds[kind])return;scopeState[kind]=rows;runState[kind]='最近 '+rows.length+' 次（GH 公開 API） · '+new Date().toISOString()}
 catch(e){if(id!==requestIds[kind])return;scopeState[kind]=null;runState[kind]='未能讀取 GitHub 紀錄（'+e.message+'）；可直接前往工作流頁。'}
 renderRemote();renderAlerts();
}
function renderRemote(){
 const r=scopeState.monitor?.[0];
 $('run-overview').replaceChildren(el('p',runState.monitor),r?group('monitor-rows',group('monitor-row',group('',link('最近執行 #'+r.id,runUrl(r.id)),el('small',r.updatedAt+' · '+r.sha.slice(0,12))),runChip(r)),checkRows([remoteHeartbeat()])):empty('目前沒有可展示的遠端執行紀錄'),link('開啟監控工作流',workflowUrl('monitor')));
 const kind=$('workflow').value,filter=$('run-filter').value,records=scopeState[kind]||[];
 const matches=records.filter(x=>!filter||filter==='running'&&x.status!=='completed'||filter==='other'&&x.status==='completed'&&!['success','failure'].includes(x.conclusion)||['success','failure'].includes(filter)&&x.status==='completed'&&x.conclusion===filter);
 $('history-status').replaceChildren(el('p',runState[kind]),link('直接開啟 GitHub 工作流 ↗',workflowUrl(kind)));
 $('run-history').replaceChildren(table(['執行','結果','事件','更新時間 (UTC)','提交'],matches.map(x=>[link('#'+x.id,runUrl(x.id)),runChip(x),x.event,x.updatedAt,x.sha.slice(0,12)]),'沒有符合條件或可驗證的執行紀錄。'));
 renderObjectives();
}
function reportChecks(ids){return ids.map(id=>report?.checks.find(c=>c.id===id)||{id,label:({'source.availability':'WDI API 取得並解析回應','schema.live':'WDI 即時資料結構','freshness.upstream':'WDI 來源版本','publication.authority':'系統原始資料品質核驗','citation.m12':'研究助手檢索及逐筆引證測試'})[id]||id,status:'unknown',detail:'尚未匯入包含此項的工作流報告',value:null,target:null})}
function renderReport(){
 const info=report?'本機匯入報告（未核驗真偽） · '+report.completedAt+' · '+(report.commit||'本機未綁定提交'):'目前沒有匯入報告。';
 $('report-status').textContent=info;$('clear-report').disabled=!report;
 $('report-details').replaceChildren(report?group('',group('monitor-summary',chip(statuses[report.status]),el('span','檢查 '+report.checks.length+' 項；告警 '+report.alerts.length+' 項'),report.runId?link('核對所申報的 GitHub 執行 ↗',runUrl(report.runId)):el('span','本機報告')),checkTable(report.checks)):empty('下載並匯入一份實際 Actions artifact 報告以查看逐項結果。'));
 $('source-checks').replaceChildren(el('p',info),checkRows(reportChecks(['source.availability','schema.live','freshness.upstream'])));
 $('publication-checks').replaceChildren(checkRows([selectCheck('publication.integrity'),selectCheck('publication.coverage')]),el('p',info),checkRows(reportChecks(['publication.authority'])));
 $('citation-detail').querySelectorAll('.import-citation').forEach(n=>n.remove());
 $('citation-detail').append(group('import-citation',el('p',info),checkRows(reportChecks(['citation.m12']))));
 renderObjectives();
}
function renderAlertRows(alerts,scope){
 return table(['告警識別','等級','檢查／詳情','處理'],alerts.map(a=>{
  const search=REPO+'/issues?q='+encodeURIComponent('is:issue "'+a.id+'"'),draft=REPO+'/issues/new?title='+encodeURIComponent('['+a.id+'] '+a.label)+'&body='+encodeURIComponent('來源：'+scope+'\n請先核實監控結果、批次或 workflow run；記錄影響、根因、責任人及結案證據。');
  return [el('span',a.id,'mono'),chip(severity[a.severity]),group('',el('strong',a.label),el('small',a.detail)),group('alert-actions',link('搜尋事件',search),link('建立事件草稿 ↗',draft))];
 }),'此範圍沒有符合條件的告警；不代表所有遠端檢查已執行。')
}
function renderAlerts(){
 const scope=$('alert-scope').value,query=$('alert-search').value.toLowerCase(),filter=$('severity').value;
 const alerts=scope==='baseline'?alertsFor(baselineChecks):scope==='remote'?alertsFor([remoteHeartbeat()]):report?.alerts||[];
 visibleAlerts=alerts.filter(a=>(!filter||a.severity===filter)&&(!query||(a.id+' '+a.label+' '+a.detail).toLowerCase().includes(query)));
 $('alert-table').replaceChildren(renderAlertRows(visibleAlerts,scope));
 $('export-alerts').disabled=!visibleAlerts.length;
}
function renderObjectives(){
 const rows=[['擷取重新檢查',POLICY.freshDays+' 日內',selectCheck('freshness.retrieval')],['完整格點','100%',selectCheck('quality.grid')],['有值比例','≥ '+POLICY.completenessPct+'%',selectCheck('quality.values')],['同源複查','100%',selectCheck('quality.recheck')],['研究角度倒退','0 個',selectCheck('coverage.regression')],['逐筆引證連結','100%',selectCheck('citation.integrity')],['正式交易鏈','完整性通過',selectCheck('publication.integrity')],['監控執行間隔','≤ '+POLICY.heartbeatHours+' 小時',remoteHeartbeat()],['官方 API 探測','12 個固定端點（依現有 5 系列）',reportChecks(['source.availability'])[0]]];
 $('objectives-table').replaceChildren(table(['監控目標','目標','目前檢查','證據範圍'],rows.map(([name,target,c],i)=>[name,target,c?chip(statuses[c.status]):'—',i===7?'GitHub 執行紀錄':i===8?'匯入報告（未核驗）':'部署基線／本機時間'])));
}
$('refresh-runs').addEventListener('click',()=>loadRuns('monitor'));$('refresh-history').addEventListener('click',()=>loadRuns($('workflow').value));
$('workflow').addEventListener('change',()=>{renderRemote();if(scopeState[$('workflow').value]===null)loadRuns($('workflow').value)});$('run-filter').addEventListener('change',renderRemote);
$('report-file').addEventListener('change',async()=>{const seq=++reportReadId,f=$('report-file').files[0];if(!f)return;
 try{if(f.size>512*1024)throw Error('報告大小超過 512 KiB');const result=validateReport(JSON.parse(await f.text()));if(seq!==reportReadId)return;report=result;renderReport();renderAlerts()}
 catch(e){if(seq!==reportReadId)return;report=null;renderReport();renderAlerts();$('report-status').textContent='拒絕匯入：'+e.message}
});
$('clear-report').addEventListener('click',()=>{reportReadId++;report=null;$('report-file').value='';renderReport();renderAlerts()});
$('anomaly-search').addEventListener('input',renderAnomalies);
for(const id of ['alert-scope','severity'])$(id).addEventListener('change',renderAlerts);
$('alert-search').addEventListener('input',renderAlerts);
$('export-alerts').addEventListener('click',()=>{const bytes=new Blob([JSON.stringify({kind:'monitoring-signals-not-formal-data',scope:$('alert-scope').value,exportedAt:new Date().toISOString(),alerts:visibleAlerts},null,2)+'\n'],{type:'application/json'});const url=URL.createObjectURL(bytes),a=el('a');a.href=url;a.download='monitoring-alerts.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)});
$('version').textContent=POLICY.version+' · '+ACCEPTANCE_RELEASE_ID;
refreshBaseline();view();window.addEventListener('hashchange',view);
loadRuns('monitor');
