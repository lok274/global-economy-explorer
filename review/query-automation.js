// Main view only. Exact bounded query keys, no persistence or background polling.
import {querySpec} from './simple-query.js';
import {failureLabel,retryableGateway} from './query-transport.js';
import {rememberRecent} from './query-history.js';
export function queryCache(query,now=()=>new Date()){
 const current=new Map(),pending=new Map(),TTL=5*60*1000;
 return function read(input,reuse=false){
  const key=querySpec(input,now()).url,t=now().getTime(),entry=current.get(key);
  if(pending.has(key))return pending.get(key);
  if(reuse&&entry&&t>=entry.at&&t-entry.at<TTL){
   current.delete(key);current.set(key,entry);return Promise.resolve(entry.result);
  }
  current.delete(key);
  const work=Promise.resolve().then(()=>query(input)).then(result=>{
   const spec=querySpec(input,now());
   if(result.economy!==spec.economy||result.indicator!==spec.indicator||result.first!==spec.first||result.last!==spec.last)throw Error('查詢範圍不符');
   current.set(key,{result,at:now().getTime()});if(current.size>32)current.delete(current.keys().next().value);
   return result;
  }).finally(()=>pending.delete(key));
  pending.set(key,work);return work;
 }
}
export function primaryController({doc,controls,auto,valid,applyPeriod,query,now,loadResult,loadChart,pause=()=>new Promise(resolve=>setTimeout(resolve,1000))}){
 const [economy,indicator,period,from,to,,,button]=controls,$=id=>doc.getElementById(id),status=$('query-status'),section=$('query-result'),chart=$('query-chart');
 const read=queryCache(query,now);
 const input=()=>({economy:economy.value,indicator:indicator.value,from:from.value,to:to.value});
 const selection=()=>JSON.stringify([input(),period.value]);
 let last=null,request=0;
 return async function run(automatic){
  if(economy.disabled||!valid()||automatic&&(!auto?.checked||doc.visibilityState==='hidden'))return;
  if(period.value!=='custom')applyPeriod();
  const chosen=input(),mode=period.value,signature=selection();
  try{querySpec(chosen,now())}catch{status.textContent='請選擇有效年度（最多 40 年）。'+(last?' 下方為上一次查詢。':'');return}
  const id=++request;
  controls.forEach(c=>c.disabled=true);status.textContent='正在讀取世界銀行數據…';section.setAttribute('aria-busy','true');
  const active=()=>request===id&&signature===selection();
  try{
   const {renderResult}=await loadResult();
   if(!active())return;
   let result,retried=false;
   const mayRetry=()=>active()&&doc.visibilityState!=='hidden'&&(!automatic||auto?.checked);
   try{result=await read(chosen,automatic)}catch(error){
    if(!retryableGateway(error)||!mayRetry())throw error;
    status.textContent='來源暫時不可用；稍候重試一次…';
    await pause();
    if(!mayRetry())throw error;
    retried=true;result=await read(chosen,true);
   }
   if(!active())return;
   const latest=mode.startsWith('latest')&&mode,{unit,count}=renderResult(doc,result,latest);
   section.hidden=false;section.setAttribute('data-query-scope',signature);last=result;
   chart.hidden=true;chart.setAttribute('data-comparison-scope','');
   if(automatic)status.textContent+='（自動查詢；保留原擷取時間。）';
   if(retried)status.textContent+='（一次重試後讀取成功。）';
   if(count)rememberRecent(doc,chosen,mode);
   if(count)loadChart().then(m=>{
    if(active())m.renderChart(chart,result,unit,latest,{query:input=>read(input),automation:{enabled:()=>!!auto?.checked&&doc.visibilityState!=='hidden'&&active(),query:input=>read(input,true),smart:mode==='smart'}});
   }).catch(()=>{if(active()){chart.textContent='圖表未能載入。';chart.hidden=false}});
  }catch(error){
   if(active()){const label=failureLabel(error);status.textContent='查詢失敗：'+label+'；'+(label==='HTTP 429'?'來源限流，請稍後重試。':label==='來源驗證失敗'?'來源回應未通過核驗，請稍後重試。':'請稍後使用「查詢／更新數據」。')+(last?' 下方保留上一次成功查詢（不是本次更新）。':'')}
  }finally{controls.forEach(c=>c.disabled=false);button.disabled=!valid();section.setAttribute('aria-busy','false')}
 }
}
