// Same-origin optional trend UI, loaded only after a successful primary WDI read.
import { ECONOMIES,fetchQuery,statusLabel } from "./simple-query.js";
import { projectRows,trendUnit,summarizeCoverage,comparisonCodes } from "./trend-model.js";
import { commonYears } from "./indicator-model.js";
import {eligibleRows} from './query-result.js';
import { mountIndicatorComparison } from "./indicator-comparison.js";
import {COLORS as PALETTE,DASH,derived,comparisonDOM,plotScale,comparisonControls} from './comparison-ui.js';
function renderChart(host,result,unit,latest=false,{query=fetchQuery}={}){
 const {html,svg,select,btn,source}=comparisonDOM(host.ownerDocument),values=eligibleRows(result.rows,latest);
 const preset=(host.getAttribute('data-compare-preset')||'').split('|');host.setAttribute('data-compare-preset','');host.setAttribute('data-comparison-scope','');
 host.hidden=true;host.replaceChildren();
 if(!values.length)return;
 const labelFor=r=>ECONOMIES[r.economy]||'經濟體';
 if(latest||values.length===1){
  const r=values.at(-1),box=html('div','','query-value');
  box.append(html('p','區間內'+(latest==='latest-nf'?'最新非 F ':latest?'最新':'唯一')+'有值：'+r.year+' 年'),html('strong',String(r.value)+' '+unit));
  if(r.status==='F')box.append(html('p','來源標示 F（預測）'));
  host.append(box);host.hidden=false;if(latest)return;
 }
 const panel=html('div','','trend-panel'),toolbar=html('div','','trend-toolbar'),legend=html('div','','trend-legend'),plot=html('div','','query-chart-scroll'),detail=html('div','','trend-detail');
 const mode=select('trend-mode','顯示方式',[['raw','原始數值'],['growth',unit==='%'?'按年百分點變化':'按年增長率'],...(unit==='%'?[]:[['index','起始年 = 100']])]);
 const year=select('trend-year','查看年份',Array.from({length:result.last-result.first+1},(_,i)=>[String(result.first+i),String(result.first+i)]));year.s.value=String(result.last);mode.s.value='raw';
 const caption=html('p','','query-chart-caption'),method=html('p','','trend-note'),insights=html('details','','trend-insights'),summary=html('div');detail.setAttribute('aria-live','polite');
 insights.open=true;insights.append(html('summary','趨勢摘要與數據覆蓋'),html('p','原始單位：'+unit+'；只統計非 F（非來源標示預測）有值年份的高低及首末數值，不代表已確認實績。期間變化只用所選首末年（百分比指標用百分點，其餘用相對變化），不推算缺值。'),summary);
 const common=btn('trend-common-year',''),smart=html('div','','trend-smart');
 common.title='全部已選經濟體（包括隱藏者）的非 F 有值交集；切換至原始數值。';
 toolbar.append(mode.l,year.l,common);panel.append(html('h3','進階趨勢圖'),toolbar,caption,legend,plot,detail,method,insights,smart);
 const compare=html('details','','trend-compare'),comparisons=html('div','','trend-selects'),message=html('p','','trend-note'),evidence=html('div','','trend-sources');
 message.setAttribute('role','status');compare.append(html('summary','比較其他經濟體（最多 4 個）'),html('p','與上方查詢使用同一指標及年份；選擇後按查詢才讀取。共同年份包括隱藏經濟體。'));
 const inputs=Array.from({length:4},(_,i)=>select('trend-economy-'+(i+1),'比較經濟體 '+(i+1),[['','不選擇'],...Object.entries(ECONOMIES).filter(([k])=>k!==result.economy)]));
 inputs.forEach(({l})=>comparisons.append(l));const run=btn('trend-compare-run','查詢比較'),clear=btn('trend-compare-clear','清除比較'),retry=btn('trend-compare-retry','重試失敗經濟體'),reuse=btn('trend-compare-reuse','重用已讀經濟體／查詢新增項');
 compare.append(comparisons,run,reuse,retry,clear,message,evidence);panel.append(compare);host.append(panel);host.hidden=false;
 const scope=[result.economy,result.indicator,result.first,result.last].join('|'),split=preset.indexOf(';',4);host.setAttribute('data-comparison-scope',scope);let restored=[],restoredIndicators=[];
 if(split>=4&&preset.slice(0,4).join('|')===scope)try{restored=comparisonCodes(result.economy,preset.slice(4,split));restoredIndicators=comparisonCodes(result.indicator,preset.slice(split+1),true)}catch{restored=[];restoredIndicators=[]}
 if(Object.hasOwn(ECONOMIES,result.economy)&&result.indicator)mountIndicatorComparison(panel,host,result,{query,restored:restoredIndicators});
 const hidden=new Set(),active=()=>Array.from(host.children).includes(panel);
 const comparison=comparisonControls({primary:result,query,inputs,run,clear,retry,reuse,message,active,resetView(){hidden.clear();update()},render:update});
 // One current projection and raw summary per active panel; discard on any series change.
 let projected,projectedMode,summaries,shared,years=[],smartYear,smartOrder='value';
 function update(){projected=summaries=undefined;years=complete()?commonYears(comparison.series,true):[];shared=years.at(-1);smartYear=shared;sourceTables();redrawLegend();draw();showSmart()}
 const {selection}=comparison;
 const fmt=(v,m)=>v===null?'—':m==='raw'?String(v):derived.format(v);
 function points(){
  const m=mode.s.value;
  if(!projected||projectedMode!==m){projectedMode=m;projected=comparison.series.map((r,i)=>({r,i,rows:projectRows(r.rows,m,unit,result.first)}))}
  return projected;
 }
 function showYear(y){
  year.s.value=String(y);
  const items=html('ul');for(const {r,rows} of points()){
   if(hidden.has(r.economy))continue;
   const p=rows.find(p=>p.year===Number(y)),m=mode.s.value,u=trendUnit(m,unit);
   if(!p)continue;
   items.append(html('li',labelFor(r)+'：'+fmt(p.value,m)+(p.value===null?'（'+(p.reason||'無數據')+'）':' '+u)+(m!=='raw'?'；原值 '+fmt(p.raw,'raw')+' '+unit:'')+(p.status==='F'?'；F（預測）':'')+(p.footnote?'；'+p.footnote:'')));
  }
  detail.replaceChildren(html('strong',y+' 年'),items);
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
  for(const label of ['經濟體','共同年原值（'+unit+'）','期間變化（'+trendUnit('growth',unit)+'）','非 F 覆蓋率']){const th=html('th',label);th.setAttribute('scope','col');hr.append(th)}head.append(hr);table.append(head,body);scroll.setAttribute('tabindex','0');scroll.append(table);
  function fill(){
   smartYear=Number(y.s.value);smartOrder=sort.s.value;if(!years.includes(smartYear))return;
   const rows=summaries.map(({r,q})=>({r,q,value:r.rows.find(p=>p.year===smartYear).value}));
   const desc=(a,b)=>a===null?b===null?0:1:b===null?-1:a===b?0:a>b?-1:1;
   rows.sort((a,b)=>smartOrder==='economy'?labelFor(a.r).localeCompare(labelFor(b.r),'zh-Hant'):smartOrder==='change'?desc(a.q.change,b.q.change):desc(a.value,b.value));
   table.setAttribute('aria-label',smartYear+' 年全組智能比較');
   body.replaceChildren(...rows.map(({r,q,value})=>{const tr=html('tr'),th=html('th',labelFor(r));th.setAttribute('scope','row');tr.append(th,html('td',String(value)),html('td',q.change===null?'—':derived.format(q.change)),html('td',(q.nonForecast/q.total*100).toFixed(1)+'%'));return tr}));
  }
  y.s.addEventListener('change',fill);sort.s.addEventListener('change',fill);smart.append(html('h3','全組共同年份比較'),html('p','包含隱藏經濟體；期間變化使用所選首末年，無法計算的變化置末。'),y.l,sort.l,scroll);fill();
 }
 common.addEventListener('click',()=>{if(shared!==undefined){mode.s.value='raw';year.s.value=String(shared);draw()}});
 function draw(){
  common.hidden=!selection().length;common.disabled=shared===undefined;common.textContent=shared!==undefined?'全組最新共同非 F 年份：'+shared:complete()?'全組無共同非 F 年份':'先完成全組比較查詢';
  const m=mode.s.value,u=trendUnit(m,unit);caption.textContent='數據趨勢 · '+u;
  method.textContent=(m==='growth'?(unit==='%'?'相鄰年度原值相減（百分點）。':'相鄰年度（本年／上年 − 1）× 100；上年須為正值、本年非負。'):m==='index'?'同一起始年 '+result.first+' = 100；起始年須為非預測正值，本年非負。':'原始數值及來源單位。')+' 缺值及 F 預測點不連線；空心點為預測。衍生值僅供即時趨勢參考，不屬正式統計。';
  plot.replaceChildren();showInsights();
  const sets=points().filter(p=>!hidden.has(p.r.economy)),vals=sets.flatMap(p=>p.rows.filter(x=>x.value!==null).map(x=>x.value));
  if(!vals.length){plot.append(html('p','目前顯示方式及經濟體沒有可繪製數據。'));showYear(year.s.value);return}
  const W=700,H=280,L=112,R=678,T=20,B=228,{lo,hi,x,y,ticks,labels}=plotScale(vals,result.first,result.last,L,R,T,B);
  const graph=svg('svg',{viewBox:'0 0 '+W+' '+H,role:'img','aria-label':'逐年數據趨勢；可用查看年份選單讀取精確資料'});
  const line=(x1,y1,x2,y2,cls,stroke,dash='')=>graph.append(svg('line',{x1,y1,x2,y2,class:cls,stroke,'stroke-width':cls==='query-trend'?2.5:1,...(dash?{'stroke-dasharray':dash}:{})}));
  const label=(t,px,py,anchor)=>graph.append(svg('text',{x:px,y:py,'text-anchor':anchor,'font-size':12,fill:'#182638'},t));
  ticks.forEach((n,i)=>{const py=y(n);line(L,py,R,py,'query-grid','#dce4ed');label(labels[i],L-8,py+4,'end')});
  if(lo<0&&hi>0)line(L,y(0),R,y(0),'query-zero','#607185','4 3');
  line(L,B,R,B,'query-axis','#607185');line(L,T,L,B,'query-axis','#607185');
  for(const yr of new Set([result.first,Math.round((result.first+result.last)/2),result.last]))label(String(yr),x(yr),B+24,'middle');
  for(const {r,i,rows} of sets){
   let prev=null;const color=PALETTE[i];
   for(const p of rows){
    if(p.value===null){prev=null;continue}
    const px=x(p.year),py=y(p.value);
    if(prev&&prev.year+1===p.year&&prev.status!=='F'&&p.status!=='F')line(x(prev.year),y(prev.value),px,py,'query-trend',color,DASH[i]);
    const forecast=p.status==='F',dot=svg('circle',{cx:px,cy:py,r:5,class:forecast?'query-forecast':'query-dot','data-year':p.year,'data-economy':r.economy||'',fill:forecast?'#fff':color,stroke:color,'stroke-width':forecast?2:1});
    dot.append(svg('title',{},p.year+' 年：'+fmt(p.value,m)+' '+u+(forecast?'（預測）':'')));
    dot.addEventListener('pointerenter',()=>showYear(p.year));dot.addEventListener('click',()=>showYear(p.year));graph.append(dot);prev=p;
   }
  }
  plot.append(graph);showYear(year.s.value);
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
   table.append(html('caption',labelFor(r)+' · 即時 WDI 來源數值'),head,body);const scroll=html('div','','scroll');scroll.append(table);
   d.append(scroll,source(r));evidence.append(d);
  }
 }
 inputs.forEach(({s},i)=>{s.value=restored[i]||'';s.addEventListener('change',comparison.changed)});comparison.refresh();
 mode.s.addEventListener('change',draw);year.s.addEventListener('change',()=>showYear(year.s.value));redrawLegend();draw();
}
export {renderChart};
