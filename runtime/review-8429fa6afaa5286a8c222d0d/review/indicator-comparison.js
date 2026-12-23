// Lazy graph: reached only after primary WDI query, no additional reads without explicit action.
import { INDICATORS,ECONOMIES,fetchQuery,statusLabel } from "./simple-query.js";
import { summarizeCoverage } from "./trend-model.js";
import { THEMES,themeCodes,commonYears,indexProjection } from "./indicator-model.js";
import {COLORS,DASH,derived as indexed,comparisonDOM,plotScale,comparisonControls} from './comparison-ui.js';
const exact=v=>v===null?'—':String(v);
function mountIndicatorComparison(panel,host,primary,{query=fetchQuery,restored=[]}={}){
 const {html:el,svg,select,btn,source}=comparisonDOM(host.ownerDocument);
 const box=el('details','','trend-compare indicator-compare'),controls=el('div','','trend-selects'),state=el('p','','trend-note'),out=el('div','','indicator-out');
 state.setAttribute('role','status');
 box.append(el('summary','多指標經濟比較（同一經濟體）'),el('p',ECONOMIES[primary.economy]+' · '+primary.first+'–'+primary.last+' 年 · 主要指標：'+INDICATORS[primary.indicator][0]+'。最多增加四項不同指標；按查詢才讀取。'));
 const theme=select('indicator-theme','主題組合',[['','自訂'],...Object.entries(THEMES).map(([k,v])=>[k,v[0]])]);
 const inputs=Array.from({length:4},(_,i)=>select('indicator-extra-'+(i+1),'比較指標 '+(i+1),[['','不選擇'],...Object.entries(INDICATORS).filter(([c])=>c!==primary.indicator).map(([c,v])=>[c,v[0]])]));
 controls.append(theme.l,...inputs.map(x=>x.l));const run=btn('indicator-compare-run','查詢指標'),clear=btn('indicator-compare-clear','清除比較'),retry=btn('indicator-compare-retry','重試失敗指標'),reuse=btn('indicator-compare-reuse','重用已讀指標／查詢新增項');
 box.append(controls,run,reuse,retry,clear,state,out);panel.append(box);
 let displayMode='raw';
 const comparison=comparisonControls({primary,byIndicator:true,query,inputs,extra:[theme],run,clear,retry,reuse,message:state,
  active:()=>Array.from(host.children).includes(panel),resetView(){displayMode='raw';out.replaceChildren()},render});
 function table(headers,rows,caption){
  const t=el('table','','query-table'),head=el('thead'),tr=el('tr'),body=el('tbody');
  for(const label of headers){const th=el('th',label);th.setAttribute('scope','col');tr.append(th)}head.append(tr);
  for(const items of rows){const r=el('tr');for(const [i,value] of items.entries()){const cell=el(i===0?'th':'td');if(!i)cell.setAttribute('scope','row');if(typeof value==='string')cell.textContent=value;else cell.append(value);r.append(cell)}body.append(r)}
  t.setAttribute('aria-label',caption);t.append(head,body);const scroll=el('div','','scroll trend-insight-scroll');scroll.setAttribute('tabindex','0');scroll.append(t);return scroll;
 }
 function graph(sets,unit,normalized=false){
  const wrap=el('div','','query-chart-scroll indicator-graph'),vals=sets.flatMap(r=>r.rows.filter(p=>p.value!==null).map(p=>p.value));
  if(!vals.length){wrap.append(el('p','沒有可繪製數據。'));return wrap}
  const L=105,R=580,T=16,B=150,{x,y,ticks,labels}=plotScale(vals,primary.first,primary.last,L,R,T,B);
  const g=svg('svg',{viewBox:'0 0 600 187',role:'img','aria-label':unit+' · '+sets.map(r=>INDICATORS[r.indicator][0]).join('、')});
  const line=(x1,y1,x2,y2,stroke,width=1,dash='')=>g.append(svg('line',{x1,y1,x2,y2,stroke,'stroke-width':width,...(dash?{'stroke-dasharray':dash}:{})}));
  const label=(s,px,py,anchor)=>g.append(svg('text',{x:px,y:py,'text-anchor':anchor,'font-size':12,fill:'#182638'},s));
  ticks.forEach((n,i)=>{line(L,y(n),R,y(n),'#dce4ed');label(labels[i],L-6,y(n)+4,'end')});
  line(L,B,R,B,'#607185');line(L,T,L,B,'#607185');
  for(const yr of new Set([primary.first,Math.round((primary.first+primary.last)/2),primary.last]))label(String(yr),x(yr),B+23,'middle');
  sets.forEach((r,i)=>{let prev=null;for(const p of r.rows){
   if(p.value===null){prev=null;continue}
   const px=x(p.year),py=y(p.value),color=COLORS[i],f=p.status==='F';
   if(prev&&prev.year+1===p.year&&prev.status!=='F'&&!f)line(x(prev.year),y(prev.value),px,py,color,2.5,DASH[i]);
   const c=svg('circle',{cx:px,cy:py,r:4,fill:f?'#fff':color,stroke:color,'stroke-width':f?2:1,'data-year':p.year,'data-indicator':r.indicator});
   c.append(svg('title',{},INDICATORS[r.indicator][0]+' · '+p.year+'：'+(normalized?indexed.format(p.value):exact(p.value))+' '+unit+(f?'（F 預測）':'')));g.append(c);prev=p
  }});
  wrap.append(g);if(sets.length>1){const legend=el('ul','','indicator-legend');sets.forEach((r,i)=>{const item=el('li',INDICATORS[r.indicator][0]);item.setAttribute('style','border-left:5px solid '+COLORS[i]);legend.append(item)});wrap.append(legend)}return wrap;
 }
 function render(){
  out.replaceChildren();
  const {series,failed}=comparison;
  const years=failed.length?[]:commonYears(series),year=select('indicator-year','共同非 F 有值年份',years.map(y=>[String(y),String(y)])),common=el('div','','indicator-common');
  out.append(el('h3','共同年份比較'));
  function showYear(){
   const y=Number(year.s.value);
   if(!years.includes(y))return;
   const rows=series.map(r=>{const p=r.rows.find(x=>x.year===y);return [INDICATORS[r.indicator][0],exact(p.value),INDICATORS[r.indicator][1],statusLabel(p),p.footnote||'—',source(r)]});
   common.replaceChildren(table(['指標','原始值','單位','來源狀態','備註','來源'],rows,y+' 年共同指標'));
  }
  if(years.length){year.s.value=String(years.at(-1));out.append(el('p','共同非 F 有值年份：'+years.length+' / '+(primary.last-primary.first+1)+'；非 F 不保證為確認實績。'),year.l,common);year.s.addEventListener('change',showYear);showYear()}
  else out.append(el('p',failed.length?'有比較指標讀取失敗，完整共同年份比較不可用。':'所選指標沒有共同非 F 有值年份。'));
  out.append(el('h3','各指標覆蓋及來源'));if(failed.length)out.append(el('p','下方只顯示成功讀取的指標，並非完整選取組合。'));
  const coverage=series.map(r=>{const [name,unit]=INDICATORS[r.indicator],v=summarizeCoverage(r.rows,unit,r.first,r.last);return [name,unit,v.nonForecast+' / '+v.total,String(v.forecast),String(v.missing),String(v.notReturned),r.updated||'未提供',r.fetchedAt,(v.nonForecast/v.total*100).toFixed(1)+'%',String(v.earliest?.year??'—'),String(v.latest?.year??'—'),source(r)]});
  out.append(table(['指標','單位','非 F 有值／年數','F 預測','來源缺值','未回傳','來源更新','擷取時間（UTC）','非 F 覆蓋率','最早非 F 年份','最新非 F 年份','來源'],coverage,'多指標覆蓋及原始來源'));
  const mode=select('indicator-mode','趨勢顯示',[['raw','各指標獨立原值圖'],['index','共同起始年 = 100']]),plots=el('div','','indicator-plots');
  out.append(el('h3','多指標趨勢'),mode.l,plots);mode.s.value=displayMode;
  function graphs(){
   plots.replaceChildren();
   if(mode.s.value==='raw'){
    for(const r of series){const [name,unit]=INDICATORS[r.indicator];const d=el('section','','indicator-series');d.append(el('h4',name+' · '+unit),graph([r],unit));plots.append(d)}
   }else{
    const {included,excluded}=indexProjection(series,primary.first);
    plots.append(el('p','共同起始年 '+primary.first+' = 100；只納入該年有非 F 正值的非百分比指標。負值不轉換；F 預測及缺值不連線。'));
    if(excluded.length)plots.append(el('p','不納入指數：'+excluded.map(x=>INDICATORS[x.indicator][0]+'（'+x.reason+'）').join('；')));
    if(included.length<2)plots.append(el('p','至少需要兩項合資格指標才顯示共同基準比較。'));
    else plots.append(graph(included,'指數',true));
   }
  }
  mode.s.addEventListener('change',()=>{displayMode=mode.s.value;graphs()});graphs();
  const evidence=el('details','','trend-sources');evidence.append(el('summary','查看各指標完整原值及來源'));
  for(const r of series){const [name,unit]=INDICATORS[r.indicator],d=el('details');d.append(el('summary',name),el('p','單位：'+unit),table(['年份','原始值','來源狀態','備註'],r.rows.map(p=>[String(p.year),exact(p.value),statusLabel(p),p.footnote||'—']),name+' 原始資料'),source(r));evidence.append(d)}out.append(evidence)
 }
 theme.s.value='';inputs.forEach((x,i)=>{x.s.value=restored[i]||'';x.s.addEventListener('change',()=>{if(!comparison.busy){theme.s.value='';comparison.changed()}})});
 theme.s.addEventListener('change',()=>{if(comparison.busy)return;const codes=theme.s.value?themeCodes(primary.indicator,theme.s.value):[];inputs.forEach((x,i)=>x.s.value=codes[i]||'');comparison.changed()});
 comparison.refresh();
}
export { mountIndicatorComparison };
