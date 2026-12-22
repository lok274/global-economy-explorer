// Same-origin optional trend UI, loaded only after a successful primary WDI read.
import { ECONOMIES,fetchQuery,statusLabel,querySpec } from "./simple-query.js";
import { comparisonCodes,fetchComparisons,projectRows,trendUnit,summarizeCoverage } from "./trend-model.js";
import { commonYears } from "./indicator-model.js";
import { mountIndicatorComparison } from "./indicator-comparison.js";
const NS='http://www.w3.org/2000/svg';
const PALETTE=['#176c76','#ba5a22','#4a5faf','#8a4b83','#356e32'],DASH=['','8 4','3 3','10 3 2 3','2 5'];
const compact=new Intl.NumberFormat('zh-HK',{notation:'compact',maximumSignificantDigits:4});
const derived=new Intl.NumberFormat('zh-HK',{maximumSignificantDigits:8,useGrouping:false});
function renderChart(host,result,unit,latest=false,{query=fetchQuery}={}){
 const doc=host.ownerDocument,values=result.rows.filter(r=>r.value!==null&&(latest!=='latest-nf'||r.status!=='F'));
 host.hidden=true;host.replaceChildren();
 if(!values.length)return;
 const labelFor=r=>ECONOMIES[r.economy]||'經濟體';
 function html(tag,text='',cls){const e=doc.createElement(tag);e.textContent=text;if(cls)e.className=cls;return e}
 function svg(tag,attrs,text){const e=doc.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));if(text!==undefined)e.textContent=text;return e}
 function select(label,items,id){
  const l=html('label',label),s=html('select');s.id=id;l.setAttribute('for',id);
  for(const [v,t] of items){const o=html('option',t);o.value=v;s.append(o)}l.append(s);return {l,s};
 }
 function btn(text,id){const b=html('button',text,'outline');b.type='button';b.id=id;return b}
 if(latest||values.length===1){
  const r=values.at(-1),box=html('div','','query-value');
  box.append(html('p',(latest==='latest-nf'?'區間內最新非 F 有值：':latest?'區間內最新有值：':'區間內唯一有值：')+r.year+' 年'),html('strong',String(r.value)+' '+unit));
  if(r.status==='F')box.append(html('p','來源標示 F（預測）'));
  host.append(box);host.hidden=false;if(latest)return;
 }
 const panel=html('div','','trend-panel'),toolbar=html('div','','trend-toolbar'),legend=html('div','','trend-legend'),plot=html('div','','query-chart-scroll'),detail=html('div','','trend-detail');
 const mode=select('顯示方式',[['raw','原始數值'],['growth',unit==='%'?'按年百分點變化':'按年增長率'],...(unit==='%'?[]:[['index','起始年 = 100']])],'trend-mode');
 const year=select('查看年份',Array.from({length:result.last-result.first+1},(_,i)=>[String(result.first+i),String(result.first+i)]),'trend-year');year.s.value=String(result.last);mode.s.value='raw';
 const caption=html('p','','query-chart-caption'),method=html('p','','trend-note'),insights=html('details','','trend-insights'),summary=html('div');detail.setAttribute('aria-live','polite');
 insights.open=true;insights.append(html('summary','趨勢摘要與數據覆蓋'),html('p','原始單位：'+unit+'；只統計非 F（非來源標示預測）有值年份的高低及首末數值，不代表已確認實績。期間變化只用所選首末年（百分比指標用百分點，其餘用相對變化），不推算缺值。'),summary);
 const common=btn('','trend-common-year');
 common.title='全部已選經濟體（包括隱藏者）的非 F 有值交集；切換至原始數值。';
 toolbar.append(mode.l,year.l,common);panel.append(html('h3','進階趨勢圖'),toolbar,caption,legend,plot,detail,method,insights);
 const compare=html('details','','trend-compare'),comparisons=html('div','','trend-selects'),message=html('p','','trend-note'),evidence=html('div','','trend-sources');
 message.setAttribute('role','status');compare.append(html('summary','比較其他經濟體（最多 4 個）'),html('p','與上方查詢使用同一指標及年份；選擇後按查詢才讀取。共同年份包括隱藏經濟體。'));
 const inputs=Array.from({length:4},(_,i)=>select('比較經濟體 '+(i+1),[['','不選擇'],...Object.entries(ECONOMIES).filter(([k])=>k!==result.economy)],'trend-economy-'+(i+1)));
 inputs.forEach(({l})=>comparisons.append(l));const run=btn('查詢比較','trend-compare-run'),clear=btn('清除比較','trend-compare-clear'),retry=btn('重試失敗經濟體','trend-compare-retry');
 compare.append(comparisons,run,retry,clear,message,evidence);panel.append(compare);host.append(panel);host.hidden=false;
 if(Object.hasOwn(ECONOMIES,result.economy)&&result.indicator)mountIndicatorComparison(panel,host,result,{query});
 let series=[result],hidden=new Set(),failed=[],busy=false;
 const active=()=>Array.from(host.children).includes(panel);
 const selection=()=>inputs.map(({s})=>s.value).filter(Boolean);
 const fmt=(v,m)=>v===null?'—':m==='raw'?String(v):derived.format(v);
 function points(){return series.map((r,i)=>({r,i,rows:projectRows(r.rows,mode.s.value,unit,result.first)}))}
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
  const visible=series.filter(r=>!hidden.has(r.economy));
  if(!visible.length){summary.replaceChildren(html('p','未選擇顯示的經濟體。'));return}
  const table=html('table','','query-table'),head=html('thead'),tr=html('tr'),body=html('tbody');
  const headers=['經濟體','非 F 有值／總年數','F 預測','來源缺值','未回傳','最早非 F 值','最新非 F 值','最低非 F 值','最高非 F 值',result.first+'–'+result.last+' 變化'];
  for(const label of headers){const th=html('th',label);th.setAttribute('scope','col');tr.append(th)}head.append(tr);
  const value=r=>r?String(r.value)+'（'+r.year+'）':'—';
  for(const r of visible){
   const q=summarizeCoverage(r.rows,unit,result.first,result.last),row=html('tr'),name=html('th',labelFor(r));name.setAttribute('scope','row');row.append(name);
   const change=q.change===null?'—（'+q.reason+'）':derived.format(q.change)+' '+trendUnit('growth',unit);
   for(const v of [q.nonForecast+' / '+q.total,q.forecast,q.missing,q.notReturned,value(q.earliest),value(q.latest),value(q.min),value(q.max),change])row.append(html('td',String(v)));
   body.append(row);
  }
  table.setAttribute('aria-label','趨勢摘要與數據覆蓋；原始單位 '+unit);
  table.append(head,body);
  const scroll=html('div','','scroll trend-insight-scroll');scroll.setAttribute('tabindex','0');scroll.append(table);summary.replaceChildren(scroll);
 }
 const complete=()=>series.length>1&&series.length===selection().length+1;
 function commonYear(){return complete()?commonYears(series,true).at(-1):undefined}
 common.addEventListener('click',()=>{const y=commonYear();if(y!==undefined){mode.s.value='raw';year.s.value=String(y);draw()}});
 function draw(){
  const shared=commonYear();common.hidden=!selection().length;common.disabled=shared===undefined;common.textContent=shared!==undefined?'全組最新共同非 F 年份：'+shared:complete()?'全組無共同非 F 年份':'先完成全組比較查詢';
  const m=mode.s.value,u=trendUnit(m,unit);caption.textContent='數據趨勢 · '+u;
  method.textContent=(m==='growth'?(unit==='%'?'相鄰年度原值相減（百分點）。':'相鄰年度（本年／上年 − 1）× 100；上年須為正值、本年非負。'):m==='index'?'同一起始年 '+result.first+' = 100；起始年須為非預測正值，本年非負。':'原始數值及來源單位。')+' 缺值及 F 預測點不連線；空心點為預測。衍生值僅供即時趨勢參考，不屬正式統計。';
  plot.replaceChildren();showInsights();
  const sets=points().filter(p=>!hidden.has(p.r.economy)),vals=sets.flatMap(p=>p.rows.filter(x=>x.value!==null).map(x=>x.value));
  if(!vals.length){plot.append(html('p','目前顯示方式及經濟體沒有可繪製數據。'));showYear(year.s.value);return}
  const W=700,H=280,L=112,R=678,T=20,B=228,lo=Math.min(...vals),hi=Math.max(...vals),factor=Math.max(Math.abs(lo),Math.abs(hi))||1,low=lo/factor,high=hi/factor;
  const x=y=>L+(y-result.first)/(result.last-result.first||1)*(R-L),y=v=>high===low?(T+B)/2:B-((v/factor-low)/(high-low))*(B-T);
  const graph=svg('svg',{viewBox:'0 0 '+W+' '+H,role:'img','aria-label':'逐年數據趨勢；可用查看年份選單讀取精確資料'});
  const line=(x1,y1,x2,y2,cls,stroke,dash='')=>graph.append(svg('line',{x1,y1,x2,y2,class:cls,stroke,'stroke-width':cls==='query-trend'?2.5:1,...(dash?{'stroke-dasharray':dash}:{})}));
  const label=(t,px,py,anchor)=>graph.append(svg('text',{x:px,y:py,'text-anchor':anchor,'font-size':12,fill:'#182638'},t));
  const ticks=high===low?[lo]:[hi,((high+low)/2)*factor,lo],labels=ticks.map(n=>compact.format(n)),distinct=new Set(labels).size===labels.length;
  ticks.forEach((n,i)=>{const py=y(n);line(L,py,R,py,'query-grid','#dce4ed');label(distinct?labels[i]:String(n),L-8,py+4,'end')});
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
  legend.replaceChildren();series.forEach((r,i)=>{
   const b=btn((i+1)+'. '+labelFor(r),'trend-series-'+i);
   b.setAttribute('aria-pressed',String(!hidden.has(r.economy)));b.setAttribute('style','border-left:5px solid '+PALETTE[i]);
   b.addEventListener('click',()=>{if(hidden.has(r.economy))hidden.delete(r.economy);else hidden.add(r.economy);b.setAttribute('aria-pressed',String(!hidden.has(r.economy)));draw()});legend.append(b);
  });
 }
 function sourceTables(){
  evidence.replaceChildren();
  for(const r of series.slice(1)){
   const d=html('details'),table=html('table','','query-table'),head=html('thead'),tr=html('tr'),body=html('tbody'),source=html('a','原始來源 ↗');
   d.append(html('summary',labelFor(r)+' · 原始值及來源'),html('p','來源更新：'+(r.updated||'未提供')+'；擷取時間（UTC）：'+r.fetchedAt));
   for(const t of ['年份','原始值','單位','來源狀態','備註'])tr.append(html('th',t));head.append(tr);
   for(const p of r.rows){const row=html('tr');for(const t of [String(p.year),fmt(p.value,'raw'),unit,statusLabel(p),p.footnote||'—'])row.append(html('td',t));body.append(row)}
   table.append(html('caption',labelFor(r)+' · 即時 WDI 來源數值'),head,body);const scroll=html('div','','scroll');scroll.append(table);
   source.href=querySpec({economy:r.economy,indicator:r.indicator,from:String(r.first),to:String(r.last)}).url;source.target='_blank';source.rel='noopener noreferrer';d.append(scroll,source);evidence.append(d);
  }
 }
 function resetComparisons(){
  series=[result];failed=[];hidden.clear();sourceTables();redrawLegend();draw();
 }
 function retryState(){retry.hidden=!failed.length;retry.disabled=busy||retry.hidden}
 function refresh(){
  retryState();clear.disabled=busy||selection().length===0;try{const codes=comparisonCodes(result.economy,selection());run.disabled=busy||!codes.length;message.textContent=codes.length?'比較選項已變更；按查詢更新。':''}catch{run.disabled=true;message.textContent='請選擇不同的比較經濟體。'}
 }
 inputs.forEach(({s})=>{s.value='';s.addEventListener('change',()=>{if(!busy){resetComparisons();refresh()}})});
 clear.addEventListener('click',()=>{if(busy)return;inputs.forEach(({s})=>s.value='');resetComparisons();refresh()});
 async function runComparison(again=false){
  if(busy||!active())return;let codes;try{codes=comparisonCodes(result.economy,selection())}catch{return}
  const pending=again?failed:codes;if(!pending.length||pending.some(c=>!codes.includes(c)))return;
  busy=true;if(!again)resetComparisons();inputs.forEach(({s})=>s.disabled=true);run.disabled=clear.disabled=true;retryState();message.textContent=again?'重試中；保留成功結果。':'正在讀取比較數據…';
  try{
   const r=await fetchComparisons(result,pending,query);if(!active())return;
   series.push(...r.results);series.sort((a,b)=>codes.indexOf(a.economy)-codes.indexOf(b.economy));failed=r.failed;sourceTables();redrawLegend();draw();
   message.textContent='成功讀取 '+(series.length-1)+' / '+codes.length+' 個比較經濟體。'+(failed.length?' 查詢失敗：'+failed.map(c=>ECONOMIES[c]).join('、')+'；不顯示失敗對象舊資料。':'')+(again?' 保留各列原擷取時間。':'');
  }catch{if(active())message.textContent='比較查詢未能完成；保留已讀取結果。'}
  finally{busy=false;inputs.forEach(({s})=>s.disabled=false);run.disabled=clear.disabled=false;retryState()}
 }
 run.addEventListener('click',()=>runComparison());retry.addEventListener('click',()=>runComparison(true));refresh();
 mode.s.addEventListener('change',draw);year.s.addEventListener('change',()=>showYear(year.s.value));redrawLegend();draw();
}
export {renderChart};
