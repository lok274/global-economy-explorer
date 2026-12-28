import {ECONOMIES,INDICATORS,fetchQuery,matches,normalize,periodYears,querySpec,searchKey,statusLabel} from './simple-query.js';
import {mountEconomyMap} from './economy-map.js';
import {REGIONS} from './economy-map-model.js';
import {queryCache} from './query-cache.js';
import {profileHref} from './profile-route.js';
import {comparisonDOM,renderTrendPlot} from './comparison-ui.js';
import {trendChart} from './chart-presentation.js';
import {eligibleRows,renderResult} from './query-result.js';
import {failureLabel} from './query-transport.js';
import {breakdownFor,renderIndicatorBreakdown} from './indicator-breakdown.js';
import {changeFor,markComparisonYears,RD_ECONOMIES} from './change-model.js';
import {RD_INDICATOR} from './rd-supplement.js';

const GROWTH='NY.GDP.MKTP.KD.ZG';
const METRICS=[['SP.POP.TOTL','人口'],['NY.GDP.PCAP.CD','人均 GDP'],[GROWTH,'實質 GDP 增長率']];
const PERIODS=[['smart','最近 10 年（含今年）'],['5','最近 5 個完整年份'],['10','最近 10 個完整年份'],['20','最近 20 個完整年份'],['custom','自訂年份']];
const MAX_ECONOMIES=5;
const SIGNED=new Set(['SP.POP.GROW','SP.URB.GROW','BN.CAB.XOKA.GD.ZS','BN.CAB.XOKA.CD','GC.NLD.TOTL.GD.ZS','BX.KLT.DINV.WD.GD.ZS','BX.KLT.DINV.CD.WD']);
const metricNumber=new Intl.NumberFormat('zh-Hant',{maximumFractionDigits:2});
const inputFor=({economy,indicator,first,last})=>({economy,indicator,from:String(first),to:String(last)});

function mountExplorer(doc=document,{query=fetchQuery,now=()=>new Date(),loadChart=()=>import('./query-chart.js'),profile='',initialEconomy=''}={}){
 const $=id=>doc.getElementById(id),{html,select,btn,source}=comparisonDOM(doc);
 const controls=$('explorer-controls'),trend=$('explorer-trend'),status=$('explorer-status'),metrics=$('explorer-metrics');
 const result=$('query-result'),chart=$('query-chart'),comparisonHost=$('explorer-comparison'),compareStatus=$('explorer-compare-status');
 const read=queryCache(query,now),pinned=new Set();
 let economy='',chosenIndicator=GROWTH,customizedIndicator=false,timer,overview,comparisonRevision=0;
 const profileAction=$('explorer-profile-action'),profileLink=$('explorer-profile-link');
 const economyHeading=$('explorer-economy');
 const pyramid=html('details','','explorer-settings'),pyramidBody=html('div');
 pyramid.id='explorer-population-pyramid';pyramid.hidden=true;
 pyramid.append(html('summary','人口金字塔'),pyramidBody);
 const all=html('details','','explorer-settings trend-detail'),list=html('div');
 all.id='explorer-all';all.hidden=true;
 all.append(html('summary','全部指標分析'),list);
 const bench=html('details','','explorer-settings trend-detail'),panel=html('div');
 bench.id='explorer-bench';bench.hidden=true;
 bench.append(html('summary','跨經濟體比較'),panel);
 const society=html('details','','explorer-settings trend-detail'),reading=html('div');
 society.id='explorer-society';society.hidden=true;
 society.append(html('summary','社會議題與政策比較'),reading);
 profileAction.after(all,bench,society,pyramid);
 let readingRequest;
 async function openSociety(){
  readingRequest?.abort();
  reading.replaceChildren();
  if(!society.open||!overview)return;
  const plan=overview,controller=new AbortController();
  readingRequest=controller;
  const target=html('div','正在載入社會議題…');
  reading.append(target);
  try{
   const {mountSociety}=await import('./society.js');
   if(!controller.signal.aborted)mountSociety(target,plan.spec.economy,controller.signal,
    ()=>Array.from(plan.results.values()).find(item=>item.value?.snapshot)?.value);
  }catch{
   if(controller.signal.aborted)return;
   const retry=btn('soc-open-retry','重試社會議題');retry.onclick=openSociety;
   target.replaceChildren(html('p','議題暫未能載入，其他查詢不受影響。'),retry);
  }
 }
 society.addEventListener('toggle',openSociety);
 let benchRequest;
 async function openBench(){
  benchRequest?.abort();
  panel.replaceChildren();
  const plan=overview,s=plan?.results.get(plan.spec.indicator)?.value;
  if(!bench.open||!s?.snapshot)return;
  const controller=new AbortController();
  benchRequest=controller;
  panel.append(html('p','正在載入比較資料…'));
  try{
   const {mountBenchmark}=await import('./benchmark.js');
   if(!controller.signal.aborted)await mountBenchmark(panel,s,plan.customPeriod,controller.signal);
  }catch{
   if(controller.signal.aborted)return;
   const retry=btn('bench-retry','重試比較');
   retry.onclick=openBench;
   panel.replaceChildren(html('p','比較資料暫不可用，仍可查閱原值。如快照已更新，請重新載入頁面。'),retry);
  }
 }
 bench.addEventListener('toggle',openBench);
 all.addEventListener('toggle',async()=>{
  const plan=overview;
  if(!all.open||!plan)return;
  const target=html('div','正在整理各項數據…');
  list.replaceChildren(target);
  try{
   const {catalogue}=await import('./series-analysis.js');
   const s=plan.results.get(plan.spec.indicator).value;
   await catalogue(target,s,k=>{
    if(!all.open||plan!==overview||target!==list.firstChild)throw Error();
    return seriesQuery(plan,k);
   },plan.customPeriod,code=>{
    search.value='';chosenIndicator=code;customizedIndicator=true;renderOptions();
    rdDetails.open=true;refresh(true);rdSummary.focus();
   });
  }catch{target.textContent='暫時未能讀取，請重新展開。'}
 });
 let pyramidRevision=0;

 async function openPyramid(){
  const code=economy,ticket=pyramidRevision;
  const loading=html('p','正在載入人口快照…');loading.setAttribute('role','status');
  pyramidBody.replaceChildren(loading);
  try{
   const {loadPopulationPyramid}=await import('./population-pyramid.js');
   const content=await loadPopulationPyramid(doc,code);
   if(ticket===pyramidRevision)pyramidBody.replaceChildren(content);
  }catch{
   if(ticket!==pyramidRevision)return;
   loading.textContent='人口快照暫時未能載入。';
   const retry=btn('population-pyramid-retry','重試人口金字塔');
   retry.addEventListener('click',openPyramid);pyramidBody.append(retry);
  }
 }
 pyramid.addEventListener('toggle',()=>{
  if(pyramid.open&&economy&&!pyramidBody.firstChild)openPyramid();
 });

 const chartPanel=html('div','','explorer-preview'),plot=html('div','','explorer-plot'),chartTitle=html('h3');
 chartTitle.id='explorer-trend-title';plot.setAttribute('aria-labelledby',chartTitle.id);
 const rdDetails=html('details','','trend-compare trend-detail'),rdSummary=html('summary','解讀變化'),rdBody=html('div');
 rdDetails.id='explorer-rd-interpretation';rdDetails.hidden=true;
 rdDetails.append(rdSummary,rdBody);
 chartPanel.append(chartTitle,plot,rdDetails);trend.append(chartPanel);
 let interpretationRevision=0;
 rdBody.setAttribute('aria-live','polite');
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
 const compareRetry=btn('explorer-comparison-retry','重試失敗資料');
 retry.hidden=true;
 compareRetry.hidden=true;
 compareStatus.after(compareRetry);
 const actions=html('div','','explorer-actions');actions.append(add,raw,retry);
 const settings=html('details','','explorer-settings');settings.append(html('summary','切換指標或年份'),choices,dates);
 controls.append(actions,settings);

 function renderOptions(){
  const keyword=normalize(search.value||'');
  const shown=names.filter(item=>!keyword||matches(item.key,keyword));
  indicator.s.replaceChildren(...shown.map(item=>item.option));
  if(!shown.some(item=>item.code===chosenIndicator)){
   const active=html('option','目前：'+INDICATORS[chosenIndicator][0]+(shown.length?'':'（沒有相符指標）'));
   active.value=chosenIndicator;indicator.s.append(active);
  }
  indicator.s.value=chosenIndicator;
 }
 renderOptions();period.s.value='smart';
 function applyPeriod(){
  const current=now();from.field.max=to.field.max=String(current.getUTCFullYear());
  dates.hidden=period.s.value!=='custom';
  if(dates.hidden){const range=periodYears(period.s.value,current);from.field.value=range.from;to.field.value=range.to}
 }
 applyPeriod();

 function seriesQuery(plan,indicator,first=plan.spec.first,last=plan.spec.last){
  return read(inputFor({...plan.spec,indicator,first,last}),true,plan.controller.signal);
 }
 async function showInterpretation(plan){
  const indicator=plan?.spec.indicator,main=plan?.results.get(indicator);
  if(rdDetails.hidden||!rdDetails.open||!main||plan.results.size!==plan.codes.length)return;
  const ticket=++interpretationRevision;
  const active=()=>ticket===interpretationRevision&&overview===plan&&rdDetails.open;
  const {economy,first,last}=plan.spec;
  const years=plan.customPeriod?[first,last]:undefined;
  function reset(pair){
   if(!active())return;
   period.s.value=pair?'custom':'smart';applyPeriod();
   if(pair){from.field.value=String(pair[0]);to.field.value=String(pair[1])}
   refresh(true);
  }
  const special=html('div'),seriesBox=html('div');
  rdBody.replaceChildren(special,seriesBox);
  special.append(html('p','正在核對年份和資料…'));
  try{
   if(main.status==='rejected')throw main.reason;
   const {renderSeries}=await import('./series-analysis.js');
   if(!active())return;
   await renderSeries(seriesBox,main.value,(...args)=>seriesQuery(plan,...args),plan.customPeriod);
   if(!active())return;
   if(indicator===RD_INDICATOR&&RD_ECONOMIES.includes(economy)){
    const {renderRdInterpretation}=await import('./rd-interpretation.js');
    if(!active())return;
    renderRdInterpretation(special,{economy,response:main.value,plot,years,reset});
   }else if(changeFor(indicator)){
    const {changeSeries,renderChange}=await import('./change-interpretation.js');
    if(!active())return;
    // Only read the extra operands on expansion. Reuse the chart's exact responses.
    const series=await changeSeries(indicator,plan.results,code=>
     read(inputFor({...plan.spec,indicator:code}),true,plan.controller.signal));
    if(!active())return;
    renderChange(special,{indicator,series,years,plot,reset});
   }else{
    special.replaceChildren();
    if(years){
     const back=btn('explorer-change-reset','返回自動比較');
     back.onclick=()=>reset(null);seriesBox.append(back);
    }
   }
   if(plan.focusRdSummary)rdSummary.focus({preventScroll:true});
  }catch{
   if(!active())return;
   const retry=btn('explorer-change-retry','重試解讀');
   retry.addEventListener('click',()=>refresh(true));
   special.replaceChildren(html('p','解讀所需的數據暫時未能載入。'),retry);
  }
 }
 rdDetails.addEventListener('toggle',()=>{
  if(rdDetails.open)showInterpretation(overview);
  else{interpretationRevision++;markComparisonYears(plot)}
 });

 function current(){
  if(!economy)return null;
  try{return querySpec({economy,indicator:chosenIndicator,from:from.field.value,to:to.field.value},now())}catch{return null}
 }
 function resetComparison(){
  comparisonRevision++;chart.replaceChildren();result.hidden=true;comparisonHost.removeAttribute('aria-busy');compareStatus.hidden=true;compareRetry.hidden=true;
  if(profile)$('explorer-results').hidden=true;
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
 function showMobileCard(){
  const view=doc.defaultView;
  // Use the same breakpoint as the single-column explorer layout.
  if(!view?.matchMedia('(max-width: 880px)').matches)return;
  economyHeading.focus({preventScroll:true});
  economyHeading.closest('.explorer-overview').scrollIntoView({
   block:'start',inline:'nearest',behavior:view.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'
  });
 }
 const drawMap=profile?()=>{}:mountEconomyMap($('explorer-map'),{
  now,isPinned:code=>pinned.has(code),initialEconomy,onSelect:selectEconomy,onActivate:showMobileCard
 });
 function selectEconomy(code){
  if(code!==economy)rdDetails.open=false;
  economy=code;
  pyramidRevision++;pyramid.open=false;pyramid.hidden=false;pyramidBody.replaceChildren();
  economyHeading.textContent=profile?'WDI 數據概覽':ECONOMIES[code];
  $('explorer-region').textContent=REGIONS[code]+' · '+code;$('explorer-region').hidden=false;
  if(!profile){
   const view=doc.defaultView;
   if(view?.location)try{
    const url=new URL(view.location.href);
    if(url.searchParams.get('economy')!==code){
     url.searchParams.set('economy',code);
     view.history.replaceState(view.history.state,'',url);
    }
   }catch{/* A restricted history must not block selection. */}
   profileLink.href=profileHref(code);
   profileLink.setAttribute('aria-label','前往'+ECONOMIES[code]+'經濟體檔案');
   profileAction.hidden=false;
  }
  controls.hidden=false;refresh();
 }

 function renderHistory(host,spec,response){
  const [,unit]=INDICATORS[spec.indicator];
  const sets=[{r:response,i:0,rows:response.rows,label:ECONOMIES[spec.economy]}];
  const {columns}=trendChart('auto',sets,spec.first,spec.last);
  const signed=SIGNED.has(spec.indicator)||unit==='%'&&spec.indicator.endsWith('.ZG');
  renderTrendPlot(host,sets,{first:spec.first,last:spec.last,unit,columns:columns||signed&&spec.last-spec.first<12,includeZero:signed,small:true,format:String});
  if(response.rows.some(row=>row.supplement))host.append(html('p','空心虛線標記代表 UNESCO UIS 補充值。版本與狀態見原值表。','trend-note'));
 }
 function showOverview(plan){
  const {spec,results:byCode,codes,breakdown,defaultSummary}=plan;
  const main=byCode.get(spec.indicator),[name,unit]=INDICATORS[spec.indicator];
  const primaryRows=main?.status==='fulfilled'?eligibleRows(main.value.rows,'latest-nf'):[];
  const ranked=defaultSummary?[]:primaryRows.slice().sort((a,b)=>a.value-b.value);
  const summaries=defaultSummary?METRICS.map(([code,label])=>{
   const answer=byCode.get(code);
   const row=answer?.status==='fulfilled'?eligibleRows(answer.value.rows,'latest-nf').at(-1):undefined;
   return {code,label,answer,row};
  }):[
   {label:'最新 · '+name,row:primaryRows.at(-1)},
   {label:'區間最低值',row:ranked[0]},
   {label:'區間最高值',row:ranked.at(-1)}
  ].map(summary=>({...summary,code:spec.indicator,answer:main}));
  metrics.replaceChildren(...summaries.map(({code,label,answer,row})=>{
   const loaded=answer?.status==='fulfilled',item=html('div','','explorer-metric');
   const value=html('strong',row?metricNumber.format(row.value):'—');
   if(row)value.title=String(row.value);
   item.append(html('span',label),value);
   const note=html('p',row?`${row.year} 年 · ${INDICATORS[code][1]}`:loaded?'無非 F 有值年份':answer?failureLabel(answer.reason):'讀取中…');
   if(row?.supplement)note.append(doc.createTextNode(' · '+statusLabel(row)+' · '+row.supplement.release+' 版'));
   if(loaded)note.append(doc.createTextNode(' · '),source(answer.value,row));
   item.append(note);return item;
  }));
  chartTitle.textContent=`${name} · ${spec.first}–${spec.last} 年（${unit}）`;
  trend.hidden=!main;
  if(breakdown){
   chartTitle.textContent=breakdown.title+' · '+spec.first+'–'+spec.last+' 年';
   trend.hidden=false;
   const items=breakdown.codes.map(code=>byCode.get(code));
   if(items.some(item=>!item))plot.replaceChildren(html('p','正在讀取圖表指標…'));
   else if(items.some(item=>item.status==='rejected'))plot.replaceChildren(html('p','部分圖表指標未能讀取，請重試概覽。'));
   else if(!plan.breakdownRendered){
    renderIndicatorBreakdown(plot,breakdown,items.map(item=>item.value));
    const history=html('details'),graph=html('div');
    history.append(html('summary','查看所選指標的歷年趨勢'),graph);
    history.addEventListener('toggle',()=>{if(history.open&&!graph.hasChildNodes())renderHistory(graph,spec,main.value)});
    plot.append(history);plan.breakdownRendered=true;
   }
  }else if(main?.status==='fulfilled'){
   renderHistory(plot,spec,main.value);
  }else if(main)plot.replaceChildren(html('p','趨勢未能讀取：'+failureLabel(main.reason)));
  if(main?.status==='fulfilled'&&spec.economy==='MUS'&&spec.indicator===RD_INDICATOR){
   plot.append(html('p','毛里裘斯研發調查按截至 6 月的財政年度統計。未能核對同期間的原額，暫只列網站比重。','trend-note'));
  }
  bench.hidden=all.hidden=!main?.value?.snapshot;
  society.hidden=!main;
  showInterpretation(plan);
  const received=[...byCode.values()],complete=byCode.size===codes.length;
  metrics.setAttribute('aria-busy',String(!complete));
  const unavailable=main?.value?.supplementUnavailable===true;
  retry.hidden=!complete||!unavailable&&received.every(item=>item.status==='fulfilled');
  const summaryNote=defaultSummary?'各指標顯示範圍內最新的非 F 有值年份。':'顯示所選指標範圍內最新、最低及最高的非 F 數值。';
  const note=!complete?'正在讀取 WDI 數據…':unavailable?'UNESCO UIS 補充未能載入，暫列 WDI 原值。':retry.hidden?summaryNote:'部分數據未能讀取，可重試失敗資料。';
  const snapshot=received.find(item=>item.value?.snapshot)?.value;
  status.textContent=snapshot?`${note} WDI 更新 ${snapshot.updated}，快照擷取 ${snapshot.fetchedAt.slice(0,10)}（UTC）。`:note;
 }
 function readOverview(plan){
  const previous=plan.results.get(plan.spec.indicator);
  const supplement=previous?.value?.supplementUnavailable===true;
  const pending=plan.codes.filter(code=>plan.results.get(code)?.status!=='fulfilled'||supplement&&code===plan.spec.indicator);
  if(supplement){
   retry.hidden=true;metrics.setAttribute('aria-busy','true');
   status.textContent='正在重試 UNESCO UIS 補充，暫列 WDI 原值。';
  }else{
   for(const code of pending)plan.results.delete(code);
   showOverview(plan);
  }
  const finish=(code,result)=>{
   if(overview!==plan)return;
   if(!supplement||code!==plan.spec.indicator||result.status==='fulfilled')plan.results.set(code,result);
   showOverview(plan);
  };
  for(const indicator of pending){
   read(inputFor({...plan.spec,indicator}),true,plan.controller.signal).then(
    value=>finish(indicator,{status:'fulfilled',value}),
    reason=>finish(indicator,{status:'rejected',reason}));
  }
 }
 function refresh(focusRdSummary=false){
  clearTimeout(timer);overview?.controller.abort();overview=null;resetComparison();showSelection();
  const spec=current();metrics.replaceChildren();trend.hidden=true;retry.hidden=true;
  readingRequest?.abort();society.open=false;society.hidden=true;reading.replaceChildren();
  benchRequest?.abort();bench.open=false;bench.hidden=true;panel.replaceChildren();
  all.open=false;all.hidden=true;list.replaceChildren();
  rdDetails.hidden=!spec;
  if(rdDetails.hidden)rdDetails.open=false;
  rdBody.replaceChildren();
  metrics.setAttribute('aria-busy',String(Boolean(spec)));
  if(!spec){status.textContent='請選擇指標及有效年份（最多 40 年）。';return}
  status.textContent='正在讀取 WDI 數據…';
  const breakdown=breakdownFor(spec.indicator);
  const defaultSummary=!customizedIndicator;
  const codes=defaultSummary?METRICS.map(([code])=>code):breakdown?.codes||[spec.indicator];
  const plan={spec,codes,breakdown,defaultSummary,customPeriod:period.s.value==='custom',focusRdSummary,controller:new AbortController(),results:new Map()};
  overview=plan;
  timer=setTimeout(()=>readOverview(plan),200);
 }
 function selectIndicator(){if(economy)refresh()}
 search.addEventListener('input',renderOptions);
 indicator.s.addEventListener('change',()=>{
  if(indicator.s.value){if(chosenIndicator!==indicator.s.value)rdDetails.open=false;customizedIndicator=true;chosenIndicator=indicator.s.value;renderOptions();selectIndicator()}
 });
 period.s.addEventListener('change',()=>{applyPeriod();selectIndicator()});
 for(const {field} of [from,to])field.addEventListener('input',selectIndicator);
 retry.addEventListener('click',()=>{if(overview&&!retry.hidden)readOverview(overview)});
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
  if(profile)$('explorer-results').hidden=false;
  compareStatus.textContent=others.length?'正在準備同年比較…':'正在讀取原值…';
  $('explorer-results').focus();
  const active=()=>comparisonRevision===ticket;
  try{
   const [response,renderer]=await Promise.all([read(inputFor({...spec,economy:primary}),true),profile?null:loadChart()]);
   if(!active())return;
   const {unit}=renderResult(doc,response,false);
   chart.setAttribute('data-compare-preset',[primary,spec.indicator,spec.first,spec.last,...others,';'].join('|'));
   result.hidden=false;
   if(!profile){
    const automation={smart:period.s.value==='smart',enabled:()=>false};
    const compare=renderer.renderChart(chart,response,unit,false,{showEmpty:true,automation,query:input=>read(input,true)});
    if(others.length){chart.querySelector('.trend-compare').open=true;await compare()}
   }
   if(active())compareStatus.hidden=true;
  }catch(error){if(active()){
   compareStatus.textContent='未能載入數據：'+failureLabel(error)+'。請稍後再試。';
   compareRetry.onclick=()=>showComparison(codes);compareRetry.hidden=false;
  }}
  finally{if(active())comparisonHost.removeAttribute('aria-busy')}
 }
 $('explorer-compare').addEventListener('click',()=>showComparison([...pinned]));
 raw.addEventListener('click',()=>showComparison([economy]));
 showSelection();
 if(profile){
  $('map-explorer').classList.add('explorer-profile-page');
  doc.querySelector('.explorer-map').hidden=true;
  const heading=$('explorer-heading');
  heading.textContent=ECONOMIES[profile]+' · WDI 基本檔案';
  doc.title=heading.textContent+' | Global Economy Explorer';
  const back=html('a','← 返回世界地圖');back.href='./wdi-review.html?economy='+profile;
  heading.before(back);
  $('explorer-intro-text').textContent='資料來源：World Bank WDI';
  $('explorer-comparison-heading').textContent='原值與來源';
  for(const button of [add,$('explorer-compare'),$('explorer-count'),$('explorer-selection')])button.hidden=true;
  selectEconomy(profile);
 }
}

export {mountExplorer,profileHref};
