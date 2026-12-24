import {chartTypes,trendChart,comparisonBar} from './chart-presentation.js';
import { ECONOMIES,fetchQuery,statusLabel } from "./simple-query.js";
import { projectRows,trendUnit,summarizeCoverage,comparisonCodes,zeroBaseline,chartable } from "./trend-model.js";
import { commonYears } from "./indicator-model.js";
import {eligibleRows} from './query-result.js';
import { mountIndicatorComparison } from "./indicator-comparison.js";
import {renderPeriodChanges} from './period-change-chart.js';
import {COLORS as PALETTE,derived,comparisonDOM,renderTrendPlot,comparisonControls} from './comparison-ui.js';
function renderChart(host,result,unit,latest=false,{query=fetchQuery,automation,showEmpty=false}={}){
 const {html,svg,select,btn,source}=comparisonDOM(host.ownerDocument),values=eligibleRows(result.rows,latest);
 const preset=(host.getAttribute('data-compare-preset')||'').split('|');host.setAttribute('data-compare-preset','');host.setAttribute('data-comparison-scope','');
 host.hidden=true;host.replaceChildren();
 if(!values.length&&!showEmpty)return;
 const labelFor=r=>ECONOMIES[r.economy]||'經濟體';
 if(latest||values.length===1){
  const r=values.at(-1),box=html('div','','query-value');
  box.append(html('p','區間內'+(latest==='latest-nf'?'最新非 F ':latest?'最新':'唯一')+'有值：'+r.year+' 年'),html('strong',String(r.value)+' '+unit));
  if(r.status==='F')box.append(html('p','來源標示 F（預測）'));
  if(r.supplement)box.append(html('p',statusLabel(r)+' · '+r.supplement.release+' 版'));
  host.append(box);host.hidden=false;if(latest)return;
 }
 const panel=html('div','','trend-panel'),toolbar=html('div','','trend-toolbar'),legend=html('div','','trend-legend'),plot=html('div','','query-chart-scroll trend-main-plot'),detail=html('div','','trend-detail');
 const mode=select('trend-mode','顯示方式',[['raw','原始數值'],['growth',unit==='%'?'按年百分點變化':'按年增長率'],...(unit==='%'?[]:[['index','起始年 = 100']])]);
 const yearItems=(first,last)=>Array.from({length:last-first+1},(_,i)=>[String(first+i),String(first+i)]);
 const allYears=yearItems(result.first,result.last);
 const year=select('trend-year','查看年份',allYears);
 const type=select('trend-chart-type','圖表類型',chartTypes);
 const from=select('trend-view-from','圖表起始年',allYears),to=select('trend-view-to','圖表結束年',allYears);
 const reset=btn('trend-view-reset','顯示完整年份');
 let first=result.first,last=result.last,highlight;
 from.s.value=String(first);to.s.value=String(last);mode.s.value='raw';type.s.value='auto';
 year.s.value=String(automation?.smart?(eligibleRows(result.rows,'latest-nf').at(-1)?.year??last):last);
 plot.setAttribute('tabindex','0');plot.setAttribute('role','region');plot.setAttribute('aria-labelledby','trend-chart-caption');
 const caption=html('p','','query-chart-caption'),method=html('p','','trend-note'),insights=html('details','','trend-insights'),summary=html('div');detail.setAttribute('aria-live','polite');
 caption.id='trend-chart-caption';
 insights.open=true;insights.append(html('summary','趨勢摘要與數據覆蓋'),html('p','原始單位：'+unit+'；只統計非 F（非來源標示預測）有值年份的高低及首末數值，不代表已確認實績。期間變化只用所選首末年（百分比指標用百分點，其餘用相對變化），不推算缺值。'),summary);
 const common=btn('trend-common-year',''),smart=html('div','','trend-smart');
 const changes=html('details','','trend-insights'),changePlot=html('div');changes.id='trend-period-change';
 changes.append(html('summary','區間變化圖'),changePlot);
 common.title='全部已選經濟體（包括隱藏者）的非 F 有值交集；切換至原始數值。';
 toolbar.append(mode.l,type.l,from.l,to.l,year.l,reset,common);panel.append(html('h3','進階趨勢圖'),toolbar,caption,legend,plot,detail,method,changes,insights,smart);
 const compare=html('details','','trend-compare'),comparisons=html('div','','trend-selects'),message=html('p','','trend-note'),evidence=html('div','','trend-sources');
 message.setAttribute('role','status');compare.append(html('summary','比較其他經濟體（最多 4 個）'),html('p','與上方查詢使用同一指標及年份；選取後自動或手動查詢；共同年份包括隱藏經濟體。'));
 const inputs=Array.from({length:4},(_,i)=>select('trend-economy-'+(i+1),'比較經濟體 '+(i+1),[['','不選擇'],...Object.entries(ECONOMIES).filter(([k])=>k!==result.economy)]));
 inputs.forEach(({l})=>comparisons.append(l));const run=btn('trend-compare-run','查詢比較'),clear=btn('trend-compare-clear','清除比較'),retry=btn('trend-compare-retry','重試失敗經濟體'),reuse=btn('trend-compare-reuse','重用已讀經濟體／查詢新增項');
 compare.append(comparisons,run,reuse,retry,clear,message,evidence);panel.append(compare);host.append(panel);host.hidden=false;
 const scope=[result.economy,result.indicator,result.first,result.last].join('|'),split=preset.indexOf(';',4);host.setAttribute('data-comparison-scope',scope);let restored=[],restoredIndicators=[];
 if(split>=4&&preset.slice(0,4).join('|')===scope)try{restored=comparisonCodes(result.economy,preset.slice(4,split));restoredIndicators=comparisonCodes(result.indicator,preset.slice(split+1),true)}catch{restored=[];restoredIndicators=[]}
 if(Object.hasOwn(ECONOMIES,result.economy)&&result.indicator)mountIndicatorComparison(panel,host,result,{query,restored:restoredIndicators,automation});
 const hidden=new Set(),active=()=>Array.from(host.children).includes(panel);
 const comparison=comparisonControls({primary:result,query,inputs,run,clear,retry,reuse,message,active,automation,resetView(){hidden.clear();update()},render:update});
 // One current projection and raw summary per active panel; discard on any series change.
 let projected,projectedMode,summaries,shared,years=[],smartYear,smartOrder='value';
 function update(){projected=summaries=undefined;years=complete()?commonYears(comparison.series,true):[];shared=years.at(-1);smartYear=shared;if(automation?.smart&&shared>=first&&shared<=last)year.s.value=String(shared);sourceTables();redrawLegend();draw();showSmart()}
 const {selection}=comparison;
 function drawChange(){if(changes.open)renderPeriodChanges(changePlot,comparison.series,{first,last,unit,hidden,captionId:'trend-period-caption'})}
 changes.addEventListener('toggle',drawChange);
 const fmt=(v,m)=>v===null?'—':m==='raw'?String(v):derived.format(v);
 function points(){
  const m=mode.s.value;
  if(!projected||projectedMode!==m){projectedMode=m;projected=comparison.series.map((r,i)=>({r,i,rows:projectRows(r.rows,m,unit,result.first)}))}
  return projected;
 }
 function showYear(y){
  year.s.value=String(y);
  highlight?.(Number(y));
  const items=html('ul');let shown=0;for(const {r,rows} of points()){
   if(hidden.has(r.economy))continue;
   const p=rows.find(p=>p.year===Number(y)),m=mode.s.value,u=trendUnit(m,unit);
   if(!p)continue;
   if(chartable(p))shown++;
   const reason=p.returned===false?'API 未回傳':p.reason||'無數據';
   items.append(html('li',labelFor(r)+'：'+fmt(p.value,m)+(p.value===null?'（'+reason+'）':' '+u)+(m!=='raw'?'；原值 '+fmt(p.raw,'raw')+' '+unit:'')+(p.status==='F'?'；F（預測）':p.supplement?'；'+statusLabel(p):'')+(p.footnote?'；'+p.footnote:'')));
  }
  detail.replaceChildren(html('strong',y+' 年'),items.children.length?items:html('p','沒有顯示中的經濟體。'));
  if(shown<items.children.length)detail.append(html('p',`本年可繪製 ${shown} / ${items.children.length} 個顯示中的經濟體。`,'trend-note'));
 }
 function showInsights(){
  const visible=(summaries??=comparison.series.map(r=>({r,q:summarizeCoverage(r.rows,unit,result.first,result.last)}))).filter(({r})=>!hidden.has(r.economy));
  if(!visible.length){summary.replaceChildren(html('p','未選擇顯示的經濟體。'));return}
  const table=html('table','','query-table'),head=html('thead'),tr=html('tr'),body=html('tbody');
  const headers=['經濟體','非 F 有值／總年數','F 預測','來源缺值','未回傳','最早非 F 值','最新非 F 值','最低非 F 值','最高非 F 值',result.first+'–'+result.last+' 變化'];
  for(const label of headers){const th=html('th',label);th.setAttribute('scope','col');tr.append(th)}head.append(tr);
  const value=r=>r?String(r.value)+'（'+r.year+'）':'—';
  for(const {r,q} of visible){
   const row=html('tr'),name=html('th',labelFor(r));name.setAttribute('scope','row');row.append(name);
   const change=q.change===null?'—（'+q.reason+'）':derived.format(q.change)+' '+trendUnit('growth',unit);
   for(const v of [q.nonForecast+' / '+q.total,q.forecast,q.missing,q.notReturned,value(q.earliest),value(q.latest),value(q.min),value(q.max),change])row.append(html('td',String(v)));
   body.append(row);
  }
  table.setAttribute('aria-label','趨勢摘要與數據覆蓋；原始單位 '+unit);
  table.append(head,body);
  const scroll=html('div','','scroll trend-insight-scroll');scroll.setAttribute('tabindex','0');scroll.append(table);summary.replaceChildren(scroll);
 }
 const complete=()=>comparison.series.length>1&&comparison.series.length===selection().length+1;
 function showSmart(){
  smart.replaceChildren();if(!years.length)return;
  const y=select('trend-smart-year','共同非 F 年份',years.map(v=>[String(v),String(v)])),sort=select('trend-smart-sort','排序',[['value','共同年原值（高至低）'],['change','期間變化（高至低）'],['economy','經濟體名稱']]),body=html('tbody'),table=html('table','','query-table'),head=html('thead'),hr=html('tr'),scroll=html('div','','scroll trend-insight-scroll');
  y.s.value=String(smartYear);sort.s.value=smartOrder;
  for(const label of ['經濟體',`原值（${unit}）／零基準長條`,'期間變化（'+trendUnit('growth',unit)+'）','非 F 覆蓋率']){const th=html('th',label);th.setAttribute('scope','col');hr.append(th)}head.append(hr);table.append(head,body);scroll.setAttribute('tabindex','0');scroll.append(table);
  function fill(){
   smartYear=Number(y.s.value);smartOrder=sort.s.value;if(!years.includes(smartYear))return;
   const rows=summaries.map(({r,q})=>{const point=r.rows.find(p=>p.year===smartYear);return {r,q,point,value:point.value}});
   const scale=zeroBaseline(rows.map(row=>row.value));
   const desc=(a,b)=>a===null?b===null?0:1:b===null?-1:a===b?0:a>b?-1:1;
   rows.sort((a,b)=>smartOrder==='economy'?labelFor(a.r).localeCompare(labelFor(b.r),'zh-Hant'):smartOrder==='change'?desc(a.q.change,b.q.change):desc(a.value,b.value));
   table.setAttribute('aria-label',smartYear+' 年全組智能比較');
   body.replaceChildren(...rows.map(({r,q,point,value})=>{
    const tr=html('tr'),th=html('th',labelFor(r)),cell=html('td',String(value));th.setAttribute('scope','row');
    if(point.supplement)cell.append(html('p',statusLabel(point)));
    cell.append(html('br'),comparisonBar(svg,scale.zero,scale.ratio(value),{isZero:value===0}));
    tr.append(th,cell,html('td',q.change===null?'—':derived.format(q.change)),html('td',(q.nonForecast/q.total*100).toFixed(1)+'%'));return tr;
   }));
  }
  y.s.addEventListener('change',fill);sort.s.addEventListener('change',fill);smart.append(html('h3','全組共同年份比較'),html('p','包含隱藏經濟體；期間變化使用所選首末年，無法計算的變化置末。'),y.l,sort.l,scroll);fill();
 }
 function setView(start,end,selected=Number(year.s.value)){
  first=start;last=end;from.s.value=String(first);to.s.value=String(last);
  year.s.replaceChildren(...yearItems(first,last).map(([value,label])=>{
   const option=html('option',label);option.value=value;return option;
  }));
  year.s.value=String(Math.min(last,Math.max(first,selected)));
  drawPlot();drawChange();
 }
 from.s.addEventListener('change',()=>{const start=Number(from.s.value);setView(start,Math.max(start,last))});
 to.s.addEventListener('change',()=>{const end=Number(to.s.value);setView(Math.min(end,first),end)});
 reset.addEventListener('click',()=>{if(first!==result.first||last!==result.last)setView(result.first,result.last)});
 common.addEventListener('click',()=>{
  if(shared===undefined)return;
  mode.s.value='raw';
  if(shared<first||shared>last)setView(result.first,result.last,shared);
  else {year.s.value=String(shared);drawPlot()}
 });
 function draw(){
  common.hidden=!selection().length;common.disabled=shared===undefined;common.textContent=shared!==undefined?'全組最新共同非 F 年份：'+shared:complete()?'全組無共同非 F 年份':'先完成全組比較查詢';
  showInsights();drawPlot();drawChange();
 }
 function drawPlot(){
  const m=mode.s.value,u=trendUnit(m,unit);
  const sets=points().filter(p=>!hidden.has(p.r.economy)).map(p=>({...p,rows:p.rows.filter(row=>row.year>=first&&row.year<=last)}));
  const {columns,reason}=trendChart(type.s.value,sets,first,last);
  caption.textContent=(columns?'年度長條':'數據趨勢')+' · '+u+' · '+(first===last?first:first+'–'+last)+' 年';
  reset.setAttribute('aria-disabled',String(first===result.first&&last===result.last));
  method.textContent=reason+(m==='growth'?(unit==='%'?'相鄰年度原值相減（百分點）。':'相鄰年度（本年／上年 − 1）× 100；上年須為正值、本年非負。'):m==='index'?'同一起始年 '+result.first+' = 100；起始年須為非預測正值，本年非負。':'原始數值及來源單位。')+
   (columns?' 長條從零起算，短線代表零，空心虛線長條為 F 預測。同年按圖例順序排列。':' 缺值及 F 預測點不連線。空心點為 F 預測。')+' 縮放只改變圖表範圍。'+(m==='raw'?'':' 衍生值供即時趨勢參考。');
  highlight=renderTrendPlot(plot,sets,{first,last,unit:u,format:v=>fmt(v,m),columns,inspectYear:Number(year.s.value),onYear:y=>{if(String(y)!==year.s.value)showYear(y)}});
  showYear(year.s.value);
 }
 function redrawLegend(){
  legend.replaceChildren();comparison.series.forEach((r,i)=>{
   const b=btn('trend-series-'+i,(i+1)+'. '+labelFor(r));
   b.setAttribute('aria-pressed',String(!hidden.has(r.economy)));b.setAttribute('style','border-left:5px solid '+PALETTE[i]);
   b.addEventListener('click',()=>{if(hidden.has(r.economy))hidden.delete(r.economy);else hidden.add(r.economy);b.setAttribute('aria-pressed',String(!hidden.has(r.economy)));draw()});legend.append(b);
  });
 }
 function sourceTables(){
  evidence.replaceChildren();
  for(const r of comparison.series.slice(1)){
   const d=html('details'),table=html('table','','query-table'),head=html('thead'),tr=html('tr'),body=html('tbody');
   d.append(html('summary',labelFor(r)+' · 原始值及來源'),html('p','來源更新：'+(r.updated||'未提供')+'；擷取時間（UTC）：'+r.fetchedAt));
   for(const t of ['年份','原始值','單位','來源狀態','備註'])tr.append(html('th',t));head.append(tr);
   for(const p of r.rows){const row=html('tr');for(const t of [String(p.year),fmt(p.value,'raw'),unit,statusLabel(p),p.footnote||'—'])row.append(html('td',t));body.append(row)}
   table.append(html('caption',labelFor(r)+' · 探索資料原始數值'),head,body);const scroll=html('div','','scroll');scroll.append(table);
   d.append(scroll,source(r));
   const supplemented=r.rows.find(p=>p.supplement);
   if(supplemented){const note=html('p','','trend-note');note.append(source(r,supplemented));d.append(note)}
   evidence.append(d);
  }
 }
 inputs.forEach(({s},i)=>{s.value=restored[i]||'';s.addEventListener('change',comparison.changed)});comparison.refresh();if(restored.length)comparison.schedule();
 mode.s.addEventListener('change',drawPlot);type.s.addEventListener('change',drawPlot);year.s.addEventListener('change',()=>showYear(year.s.value));redrawLegend();draw();
 return comparison.read;
}
export {renderChart};
