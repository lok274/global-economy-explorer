import { validateBaseline, readReport,CURRENT_POLICY } from "./engine.js";
import { SCENARIOS } from "./policy.js";
const fmt=n=>n==null?'—':n.toLocaleString('en-US'),kib=n=>n==null?'—':(n/1024).toFixed(1)+' KiB',mib=n=>n==null?'—':(n/1048576).toFixed(2)+' MiB';
const labels={initialJsBytes:'初始 JS (bytes)',mainInitialJsBytes:'主頁初始 JS (bytes)',newPageInitialJsBytes:'新頁初始 JS (bytes)',reachableJsBytes:'完整 JS (bytes)',cssBytes:'CSS (bytes)',htmlBytes:'HTML (bytes)',packageBytes:'套件 bytes',packageFiles:'檔案數'};
function mountPerformanceConsole(doc=globalThis.document){
 const $=id=>doc.getElementById(id),text=(id,v)=>{$(id).textContent=String(v)},rows=(id,items)=>{$(id).replaceChildren(...items.map(values=>{const tr=doc.createElement('tr');for(const value of values){const td=doc.createElement('td');td.textContent=String(value??'—');if(value==='通過')td.className='budget-pass';else if(value==='超標')td.className='budget-fail';tr.append(td)}return tr}))};
 let baseline,latest,report=null,busy=false;
 function render(){
  if(!baseline)return;const env=$('environment').value,b=baseline.packages.find(p=>p.environment===env)||baseline.packages[0],p=report?.packages.find(p=>p.environment===b.environment),cur=p?.pages.find(x=>x.page==='index.html'),old=b.pages.find(x=>x.page==='index.html');
  text('status',report?(report.budgetStatus==='pass'?'通過':'超標'):'未評估');text('initial',cur?kib(cur.initialJsBytes):kib(old.initialJsBytes)+' 基線');text('bytes',p?mib(p.capacity.packageBytes):mib(b.capacity.packageBytes)+' 基線');text('files',p?fmt(p.capacity.packageFiles):fmt(b.capacity.packageFiles)+' 基線');
  text('reference','固定基線 '+baseline.policyVersion+'：'+baseline.referenceCommit+' / '+baseline.sha256);text('source',p?'候選來源：'+(p.sourceCommit??'本機套件（沒有 Git SHA）')+' / '+p.sourceScope+'；未核實匯入者。':'尚未匯入候選報告。');
  rows('resources-list',(p?.pages??b.pages).map(v=>{const prev=b.pages.find(x=>x.page===v.page),candidate=p?v:null;return [v.page,kib(prev?.initialJsBytes),kib(candidate?.initialJsBytes),candidate&&prev?((candidate.initialJsBytes-prev.initialJsBytes)/Math.max(1,prev.initialJsBytes)*100).toFixed(1)+'%':'—',kib(v.reachableJsBytes),kib(v.cssBytes)+' / '+kib(v.htmlBytes),kib(v.initialJsGzipEstimate),v.largestResources.map(x=>x.path+' '+kib(x.bytes)).join('；')]}));
  rows('checks',(report?.checks??[]).filter(c=>c.environment===b.environment).map(c=>[c.page??'套件',labels[c.metric],fmt(c.actual),fmt(c.limit),c.status==='pass'?'通過':'超標']));
  rows('distribution',[['activeRuntime','目前 runtime'],['historicalRuntime','歷史 runtime'],['data','資料'],['other','其他']].map(([key,label])=>[label,mib(b.capacity[key+'Bytes'])+' / '+fmt(b.capacity[key+'Files']),p?mib(p.capacity[key+'Bytes'])+' / '+fmt(p.capacity[key+'Files']):'—']).concat([['內容去重估算',mib(b.capacity.uniqueContentBytes),mib(p?.capacity.uniqueContentBytes)]]));
  rows('forecast',report?['bytes','files'].map(key=>{const x=report.forecast[key],f=key==='bytes'?mib:fmt;return [key==='bytes'?'容量':'檔案數',f(x.current),f(x.delta),f(x.headroom),f(x.projectedAfterThree),x.positiveGrowthStepsToCeiling??'無正增長假設'] }):[]);
  rows('timings',report?report.workloads.map((w,i)=>[SCENARIOS[i].label,fmt(w.rows),fmt(w.verifiedOperations),[w.p50Us,w.p95Us,w.maxUs].map(n=>(n/1000).toFixed(2)).join(' / '),w.p95Us>SCENARIOS[i].advisoryP95Ms*1000?'警告':'提示範圍內']):[]);
 }
 const ready=validateBaseline({version:CURRENT_POLICY}).then(b=>{latest=baseline=b;render()}).catch(e=>text('feedback',e.message));
 $('environment').addEventListener('change',render);
 $('import').addEventListener('click',async()=>{if(busy)return;busy=true;try{await ready;if(!baseline)throw Error('基線核對失敗');const f=$('file').files?.[0];if(!f)throw Error('請選擇 JSON 報告');const next=await readReport(f);baseline=await validateBaseline({version:next.policyVersion});report=next;render();text('feedback','報告完整性已核對；來源身分仍未核實。');$('file').value=''}catch(e){text('feedback',e.message)}finally{busy=false}});
 $('clear').addEventListener('click',()=>{if(busy)return;report=null;baseline=latest;$('file').value='';render();text('feedback','已清空候選報告')});
 return {ready,state:()=>({baseline,report})};
}
if(typeof document!=='undefined')mountPerformanceConsole(document);
export { mountPerformanceConsole };
