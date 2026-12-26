// Stage 57: read-only operations summary. No polling, credentials or durable state.
import { MONITORING_BASELINE } from "../data/monitoring-baseline.js";
import { POLICY,ageHours,snapshotChecks,reportStatus } from "./rules.js";
import { getRuns,runUrl,latestPages,explorerSource } from "./github.js";

const tones={pass:'green',warn:'amber',fail:'red',unknown:'neutral'};
const integrityIds=['etl.integrity','quality.grid','schema.contract','citation.integrity','publication.integrity'];

function summarizeBaseline(b,now=new Date()){
 const q=b?.batch;
 if(!q)return {source:'沒有可用的登記快照',integrity:'未驗證',tone:'unknown',detail:'無法確認部署基線。'};
 const checks=snapshotChecks(b,now),selected=checks.filter(c=>integrityIds.includes(c.id));
 const result=selected.length===integrityIds.length?reportStatus(selected):'unknown';
 const freshness=checks.find(c=>c.id==='freshness.retrieval');
 return {
  source:'World Bank WDI · 來源標示更新 '+q.sourceLastUpdated+' · 快照擷取 '+q.retrievedAtUtc+' · '+q.firstYear+'–'+q.lastYear+' 年；'+q.total+' 格中 '+q.missing+' 格缺值。',
  freshness:freshness?.status==='warn'?'快照需重新檢查':freshness?.status==='pass'?'已登記快照':'快照時間未驗證',
  freshnessTone:freshness?.status==='warn'?'warn':freshness?.status==='pass'?'pass':'unknown',
  integrity:result==='pass'?'部署基線通過':result==='fail'?'部署基線異常':'部署基線待查',
  tone:result,
  detail:'格點 '+q.total+' / '+q.expected+'；歷史引證 '+b.citations.linked+' / '+b.citations.observations+'。WDI 正式交易 '+b.publication.transactions+' 筆；正式發布仍暫停。這是部署時基線，不是即時逐檔核證。'
 };
}

function summarizeRun(run,{daily=false,now=new Date()}={}){
 if(!run||!Number.isSafeInteger(run.id)||run.id<=0||!(/^[0-9a-f]{40}$/).test(run.sha??'')||ageHours(run.updatedAt,now)===null||ageHours(run.createdAt,now)===null||Date.parse(run.createdAt)>Date.parse(run.updatedAt))
  return {label:'未驗證',tone:'unknown',detail:'沒有可核實的執行紀錄。'};
 const detail='GitHub 執行 #'+run.id+' · 更新 '+run.updatedAt+' · 提交 '+run.sha.slice(0,12)+'。';
 let result={label:'未驗證',tone:'unknown'};
 if(['queued','in_progress','requested','waiting','pending'].includes(run.status))result={label:'執行中／排隊',tone:'unknown'};
 else if(run.status==='completed'){
  if(['failure','timed_out','action_required','startup_failure'].includes(run.conclusion))result={label:'執行失敗／待處理',tone:'fail'};
  else if(run.conclusion==='success')result=daily&&ageHours(run.updatedAt,now)>POLICY.heartbeatHours?{label:'監察紀錄較舊',tone:'warn'}:{label:'最近執行成功',tone:'pass'};
  else result={label:'執行未確認成功',tone:'unknown'};
 }
 return {...result,detail:detail+(daily&&ageHours(run.updatedAt,now)>POLICY.heartbeatHours?' 距離最近更新超過 36 小時。':''),url:runUrl(run.id)};
}

// Fortnightly snapshot, with one extra day for collection and publication.
function summarizeExplorer(m,now){
 const age=ageHours(m?.fetchedAt,now),validDate=/^\d{4}-\d{2}-\d{2}$/.test(m?.updated);
 if(m?.mode!=='snapshot'||m.schema!==1||age===null||new Date(m.fetchedAt).toISOString()!==m.fetchedAt||
   !validDate||!Number.isFinite(Date.parse(m.updated))||new Date(m.updated).toISOString().slice(0,10)!==m.updated||
   m.updated>m.fetchedAt.slice(0,10)||!(/^[a-f0-9]{64}$/).test(m.version)||
   m.economies!==170||m.indicators!==112||m.first!==1960||m.last!==Number(m.fetchedAt.slice(0,4)))
  return {tone:'unknown',label:'未驗證',detail:'沒有可核實的本站探索快照。'};
 const stale=age>15*24;
 return {tone:stale?'warn':'pass',label:stale?'擷取已超過 15 天':'已讀取快照標記',
  detail:m.economies+' 個經濟體 × '+m.indicators+' 項指標 · WDI 更新 '+m.updated+' · 擷取 '+m.fetchedAt+' · 版本 '+m.version.slice(0,12)+'。'};
}

function mountOperations(doc=globalThis.document,{loadRuns=getRuns,loadPages=latestPages,loadSource=explorerSource,now=()=>new Date(),baseline=MONITORING_BASELINE}={}){
 const get=id=>doc.getElementById(id),set=(id,value)=>{get(id).textContent=value};
 const chip=(id,label,tone)=>{const el=get(id);el.textContent=label;el.className='chip '+(tones[tone]??'neutral')};
 const summary=summarizeBaseline(baseline,now());
 set('source-detail',summary.source);chip('source-status',summary.freshness??'未驗證',summary.freshnessTone??'unknown');
 chip('integrity-status',summary.integrity,summary.tone);set('integrity-detail',summary.detail);
 let pending=false;
 function render(kind,result){
  chip(kind+'-status',result.label,result.tone);set(kind+'-detail',result.detail);
  const a=get(kind+'-run');a.hidden=!result.url;
  if(result.url)a.href=result.url;
  else a.removeAttribute('href');
 }
 async function refresh(){
  if(pending)return;
  pending=true;get('refresh-runs').disabled=true;
  set('refresh-state','正在讀取兩項公開 GitHub 工作流紀錄…');
  for(const k of ['monitor','ci'])render(k,{label:'查詢中',tone:'unknown',detail:'等待 GitHub 紀錄。'});
  const results=await Promise.allSettled([Promise.resolve().then(()=>loadRuns('monitor',{limit:1})),Promise.resolve().then(()=>loadRuns('publication',{limit:1}))]);
  let unavailable=0;
  for(const [i,k] of ['monitor','ci'].entries()){
   const result=results[i];
   if(result.status==='fulfilled'&&Array.isArray(result.value)){
    render(k,summarizeRun(result.value[0],{daily:k==='monitor',now:now()}));
   }else{
    unavailable++;render(k,{label:'未驗證',tone:'unknown',detail:'未能讀取 GitHub 紀錄；請使用工作流連結查閱。'});
   }
  }
  set('refresh-state',unavailable?'部分或全部工作流未能讀取。':'已查詢最近工作流紀錄；不代表當前部署或全部檢查均已通過。');
  pending=false;get('refresh-runs').disabled=false;
 }
 const inspect=get('check-pages');
 async function checkPages(){
  if(inspect.disabled)return;
  inspect.disabled=true;
  render('pages',{label:'查詢中',tone:'unknown',detail:'正在讀取 Pages 紀錄。'});
  chip('snapshot-status','查詢中','unknown');set('snapshot-detail','正在讀取探索快照。');
  try{
   const [p,s]=await Promise.allSettled([Promise.resolve().then(loadPages),Promise.resolve().then(loadSource)]);
   const {run,deployed,skipped}=p.value||{};
   const info=summarizeRun(run,{now:now()});
   if(info.tone==='pass'){
    info.label=deployed?'部署工作成功':skipped?'本次略過部署':'部署未驗證';
    if(!deployed)info.tone='unknown';
   }
   render('pages',info);
   const snapshot=summarizeExplorer(s.value,now());
   chip('snapshot-status',snapshot.label,snapshot.tone);set('snapshot-detail',snapshot.detail);
  }finally{inspect.disabled=false}
 }
 inspect.addEventListener('click',checkPages);
 get('refresh-runs').addEventListener('click',refresh);
 return {ready:refresh(),refresh,checkPages};
}

if(typeof document!=='undefined'&&document.getElementById('simple-operations'))mountOperations();
export {summarizeExplorer,summarizeBaseline,summarizeRun,mountOperations};
