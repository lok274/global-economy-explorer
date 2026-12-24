import {ECONOMIES,INDICATORS,fetchQuery,matches,normalize,periodYears,querySpec,searchKey} from './simple-query.js';
import {mountEconomyMap} from './economy-map.js';
import {REGIONS} from './economy-map-model.js';
import {queryCache} from './query-automation.js';
import {comparisonDOM,renderTrendPlot} from './comparison-ui.js';
import {trendChart} from './chart-presentation.js';
import {eligibleRows,renderResult} from './query-result.js';
import {failureLabel} from './query-transport.js';

const GROWTH='NY.GDP.MKTP.KD.ZG';
const METRICS=[['SP.POP.TOTL','人口'],['NY.GDP.PCAP.CD','人均 GDP'],[GROWTH,'實質 GDP 增長率']];
const PERIODS=[['smart','最近 10 年（含今年）'],['5','最近 5 個完整年份'],['10','最近 10 個完整年份'],['20','最近 20 個完整年份'],['custom','自訂年份']];
const MAX_ECONOMIES=5;
const metricNumber=new Intl.NumberFormat('zh-Hant',{maximumFractionDigits:2});
const inputFor=({economy,indicator,first,last})=>({economy,indicator,from:String(first),to:String(last)});

function mountExplorer(doc=document,{query=fetchQuery,now=()=>new Date(),loadChart=()=>import('./query-chart.js')}={}){
 const $=id=>doc.getElementById(id),{html,select,btn,source}=comparisonDOM(doc);
 const controls=$('explorer-controls'),trend=$('explorer-trend'),status=$('explorer-status'),metrics=$('explorer-metrics');
 const result=$('query-result'),chart=$('query-chart'),comparisonHost=$('explorer-comparison'),compareStatus=$('explorer-compare-status');
 const read=queryCache(query,now),pinned=new Set();
 let economy='',chosenIndicator=GROWTH,timer,revision=0,comparisonRevision=0,loading=false,queued=null;

 const chartPanel=html('div','','explorer-preview'),plot=html('div','','explorer-plot'),chartTitle=html('h3');
 chartTitle.id='explorer-trend-title';plot.setAttribute('aria-labelledby',chartTitle.id);
 chartPanel.append(chartTitle,plot);trend.append(chartPanel);
 const indicator=select('explorer-indicator','指標',[]),period=select('explorer-period','年份範圍',PERIODS);
 const search=html('input'),searchLabel=html('label','搜尋指標（中英文／代碼）');
 search.type='search';search.maxLength=80;search.id='explorer-indicator-search';searchLabel.append(search);
 const names=Object.entries(INDICATORS).map(([code,[name]])=>{
  const option=html('option',name);option.value=code;
  return {code,option,key:searchKey(code,name)};
 });
 const dateField=(id,label)=>{
  const wrapper=html('label',label),field=html('input');field.id=id;field.type='number';field.min='1960';field.step='1';
  wrapper.append(field);return {wrapper,field};
 };
 const from=dateField('explorer-from','開始年'),to=dateField('explorer-to','結束年');
 const choices=html('div','','explorer-fields'),dates=html('div','','explorer-fields');
 choices.append(searchLabel,indicator.l,period.l);dates.append(from.wrapper,to.wrapper);
 const add=btn('explorer-add','加入比較'),raw=btn('explorer-raw','查看原值'),retry=btn('explorer-retry','重試概覽');
 retry.hidden=true;
 const actions=html('div','','explorer-actions');actions.append(add,raw,retry);
 const settings=html('details','','explorer-settings');settings.append(html('summary','切換指標或年份'),choices,dates);
 controls.append(actions,settings);

 function renderOptions(){
  const keyword=normalize(search.value||'');
  const shown=names.filter(item=>!keyword||matches(item.key,keyword));
  indicator.s.replaceChildren(...shown.map(item=>item.option));
  if(shown.some(item=>item.code===chosenIndicator))indicator.s.value=chosenIndicator;
  else {
   const prompt=html('option',shown.length?'選擇相符指標':'沒有相符指標');prompt.value='';
   indicator.s.append(prompt);indicator.s.value='';
  }
 }
 renderOptions();period.s.value='smart';
 function applyPeriod(){
  const current=now();from.field.max=to.field.max=String(current.getUTCFullYear());
  dates.hidden=period.s.value!=='custom';
  if(dates.hidden){const range=periodYears(period.s.value,current);from.field.value=range.from;to.field.value=range.to}
 }
 applyPeriod();

 function current(){
  if(!economy)return null;
  try{return querySpec({economy,indicator:chosenIndicator,from:from.field.value,to:to.field.value},now())}catch{return null}
 }
 function resetComparison(){
  comparisonRevision++;chart.replaceChildren();result.hidden=true;comparisonHost.removeAttribute('aria-busy');compareStatus.hidden=true;
 }
 function showSelection(){
  const list=$('explorer-selection');
  list.replaceChildren(...[...pinned].map(code=>{
   const li=html('li'),remove=btn('explorer-remove-'+code,'移除');
   remove.setAttribute('aria-label','從比較移除'+ECONOMIES[code]);
   remove.addEventListener('click',()=>{pinned.delete(code);resetComparison();showSelection();(economy===code?add:$('explorer-results')).focus()});
   li.append(html('span',ECONOMIES[code]),remove);return li;
  }));
  $('explorer-count').textContent=pinned.size?`已選 ${pinned.size} / ${MAX_ECONOMIES} 個經濟體`:'在概覽加入至少兩個經濟體，即可比較同一指標。';
  add.textContent=pinned.has(economy)?'移出比較':'加入比較';
  add.disabled=!economy||pinned.size>=MAX_ECONOMIES&&!pinned.has(economy);
  $('explorer-compare').disabled=pinned.size<2||!current();raw.disabled=!current();
  drawMap();
 }
 const drawMap=mountEconomyMap($('explorer-map'),{now,isPinned:code=>pinned.has(code),onSelect:code=>{
  economy=code;$('explorer-economy').textContent=ECONOMIES[code];
  $('explorer-region').textContent=REGIONS[code]+' · '+code;$('explorer-region').hidden=false;
  controls.hidden=false;refresh();
 }});

 function showOverview(plan,settled){
  const byCode=new Map(plan.codes.map((code,i)=>[code,settled[i]]));
  metrics.replaceChildren(...METRICS.map(([code,label])=>{
   const answer=byCode.get(code),loaded=answer.status==='fulfilled',item=html('div','','explorer-metric');
   const row=loaded&&eligibleRows(answer.value.rows,'latest-nf').at(-1);
   const value=html('strong',row?metricNumber.format(row.value):'—');
   if(row)value.title=String(row.value);
   item.append(html('span',label),value);
   const note=html('p',row?`${row.year} 年 · ${INDICATORS[code][1]}`:loaded?'無非 F 有值年份':failureLabel(answer.reason));
   if(loaded)note.append(doc.createTextNode(' · '),source(answer.value));
   item.append(note);return item;
  }));
  const main=byCode.get(plan.spec.indicator),[name,unit]=INDICATORS[plan.spec.indicator];
  chartTitle.textContent=`${name} · ${plan.spec.first}–${plan.spec.last} 年（${unit}）`;
  trend.hidden=false;
  if(main.status==='fulfilled'){
   const sets=[{r:main.value,i:0,rows:main.value.rows,label:ECONOMIES[plan.spec.economy]}];
   const {columns}=trendChart('auto',sets,plan.spec.first,plan.spec.last);
   renderTrendPlot(plot,sets,{first:plan.spec.first,last:plan.spec.last,unit,columns,small:true,format:String});
  }else plot.replaceChildren(html('p','趨勢未能讀取：'+failureLabel(main.reason)));
  retry.hidden=settled.every(item=>item.status==='fulfilled');
  const note=retry.hidden?'各指標顯示範圍內最新的非 F 有值年份。':'部分數據未能讀取，可重試概覽。';
  const snapshot=settled.find(item=>item.value?.snapshot)?.value;
  status.textContent=snapshot?`${note} WDI 更新 ${snapshot.updated}，快照擷取 ${snapshot.fetchedAt.slice(0,10)}（UTC）。`:note;
 }
 async function readOverview(){
  if(loading||!queued)return;
  const plan=queued;queued=null;loading=true;
  try{
   const settled=await Promise.allSettled(plan.codes.map(indicator=>read(inputFor({...plan.spec,indicator}),true)));
   if(plan.revision===revision)showOverview(plan,settled);
  }finally{loading=false;if(queued)readOverview()}
 }
 function refresh(){
  clearTimeout(timer);queued=null;revision++;resetComparison();showSelection();
  const spec=current();metrics.replaceChildren();trend.hidden=true;retry.hidden=true;
  if(!spec){status.textContent='請選擇指標及有效年份（最多 40 年）。';return}
  status.textContent='正在讀取世界銀行數據…';
  const codes=[...new Set([...METRICS.map(([code])=>code),spec.indicator])];
  timer=setTimeout(()=>{queued={spec,codes,revision};readOverview()},200);
 }
 function selectIndicator(){if(economy)refresh()}
 search.addEventListener('input',renderOptions);
 indicator.s.addEventListener('change',()=>{
  if(indicator.s.value){chosenIndicator=indicator.s.value;selectIndicator()}
 });
 period.s.addEventListener('change',()=>{applyPeriod();selectIndicator()});
 for(const {field} of [from,to])field.addEventListener('input',selectIndicator);
 retry.addEventListener('click',refresh);
 add.addEventListener('click',()=>{
  if(pinned.has(economy))pinned.delete(economy);
  else if(economy&&pinned.size<MAX_ECONOMIES)pinned.add(economy);
  resetComparison();showSelection();
 });

 async function showComparison(codes){
  const spec=current();if(!spec||!codes.length)return;
  resetComparison();const ticket=comparisonRevision;
  const [primary,...others]=codes;
  comparisonHost.setAttribute('aria-busy','true');compareStatus.hidden=false;
  compareStatus.textContent=others.length?'正在準備同年比較…':'正在讀取原值…';
  $('explorer-results').focus();
  const active=()=>comparisonRevision===ticket;
  try{
   const [response,renderer]=await Promise.all([read(inputFor({...spec,economy:primary}),true),loadChart()]);
   if(!active())return;
   const {unit}=renderResult(doc,response,false);
   chart.setAttribute('data-compare-preset',[primary,spec.indicator,spec.first,spec.last,...others,';'].join('|'));
   result.hidden=false;
   const compare=renderer.renderChart(chart,response,unit,false,{showEmpty:true,query:input=>read(input,true)});
   if(others.length){chart.querySelector('.trend-compare').open=true;await compare()}
   if(active())compareStatus.hidden=true;
  }catch(error){if(active())compareStatus.textContent='未能載入數據：'+failureLabel(error)+'。請稍後再試。'}
  finally{if(active())comparisonHost.removeAttribute('aria-busy')}
 }
 $('explorer-compare').addEventListener('click',()=>showComparison([...pinned]));
 raw.addEventListener('click',()=>showComparison([economy]));
 comparisonHost.append(result);
 showSelection();
}

export {mountExplorer};
