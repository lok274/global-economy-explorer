import {chartTypes,trendChart} from './chart-presentation.js';
import {ECONOMIES,INDICATORS,statusLabel} from './simple-query.js';
import {commonYears} from './indicator-model.js';
import {comparable,comparisonNote,projectRows,trendUnit,chartable} from './trend-model.js';
import {comparisonDOM,renderTrendPlot,COLORS,derived} from './comparison-ui.js';
import {renderPeriodChanges} from './period-change-chart.js';
import {mountEconomicGap} from './economic-gap.js';
import {mountRegionalGroups} from './regional-groups.js';
import {mountHistoricalRank} from './historical-rank.js';

function crossTrendContext(spec,results,failed,code){
 if(!spec.codes.includes(code))throw Error('無效趨勢指標');
 const series=spec.economies.map(e=>results.find(r=>r.economy===e&&r.indicator===code&&!failed.includes(e+'|'+code)));
 const absent=spec.economies.filter((_,i)=>!series[i]),available=series.filter(Boolean),unit=INDICATORS[code][1];
 const years=absent.length?[]:commonYears(available,true);
 const bases=unit==='%'?[]:years.filter(y=>available.every(r=>r.rows.find(p=>p.year===y).value>0));
 return {available,absent,years,bases,unit};
}
const options=years=>years.map(y=>[String(y),String(y)]);
function showCrossTrend(host,spec,results,failed,code,trigger){
 const {html:el,select,btn,source}=comparisonDOM(host.ownerDocument),{available,absent,years,bases,unit}=crossTrendContext(spec,results,failed,code);
 const title=el('h3',INDICATORS[code][0]+' · 歷年趨勢'),close=btn('cross-trend-close','收起趨勢');
 host.hidden=false;host.replaceChildren(title,close);title.setAttribute('tabindex','-1');title.focus();
 close.addEventListener('click',()=>{host.hidden=true;host.replaceChildren();trigger?.focus()});
 if(absent.length)host.append(el('p','讀取未完成：'+absent.map(e=>ECONOMIES[e]).join('、')+'。只顯示成功項；不作全組共同基準或期間比較。'));
 if(!available.length)return;
 const {first,last}=spec,mode=select('cross-trend-mode','顯示方式',[['raw','原始數值'],['growth',unit==='%'?'按年百分點變化':'按年增長率'],...(bases.length?[['index','共同基準年 = 100']]:[])]);
 const base=select('cross-trend-base','共同基準年',options(bases)),year=select('cross-trend-year','查看年份',options(Array.from({length:last-first+1},(_,i)=>first+i)));
 const type=select('cross-trend-chart-type','圖表類型',chartTypes);
 mode.s.value='raw';type.s.value='auto';base.s.value=String(bases[0]??'');year.s.value=String(last);
 const controls=el('div','','trend-toolbar'),legend=el('div','','trend-legend'),plot=el('div','','query-chart-scroll'),detail=el('div','','trend-detail'),method=el('p','','trend-note');
 plot.tabIndex=0;plot.setAttribute('role','region');plot.setAttribute('aria-label','跨經濟體走勢圖');
 detail.setAttribute('aria-live','polite');controls.append(mode.l,type.l,base.l,year.l);
 for(const r of available){const label=el('span',ECONOMIES[r.economy]);label.setAttribute('style','border-left:5px solid '+COLORS[spec.economies.indexOf(r.economy)]+';padding-left:6px');legend.append(label)}
 host.append(el('p','沿用已讀取的 '+first+'–'+last+' 年數據，不另行查詢。'),controls,method,legend,plot,detail);
 let sets=[],highlight,start=first;
 const format=v=>v===null?'—':mode.s.value==='raw'?String(v):derived.format(v);
 function showYear(y){
  year.s.value=String(y);highlight?.(Number(y));const list=el('ul');let shown=0;
  for(const {r,rows} of sets){
   const p=rows.find(v=>v.year===Number(y)),raw=r.rows.find(v=>v.year===Number(y));
   if(chartable(p))shown++;
   const state=raw?statusLabel(raw):'API 未回傳觀測';
   list.append(el('li',ECONOMIES[r.economy]+'：'+(p?format(p.value):'—')+(p?.value!=null?' '+trendUnit(mode.s.value,unit):'')+(mode.s.value!=='raw'&&raw?'；原值 '+(raw.value===null?'—':String(raw.value))+' '+unit:'')+'；'+state+(p?.status==='F'&&raw?.status!=='F'?'；衍生值涉及 F 預測':'')+(p?.reason?'；'+p.reason:'')+(raw?.footnote?'；'+raw.footnote:'')));
  }
  detail.replaceChildren(el('strong',y+' 年'),list);
  if(shown<sets.length)detail.append(el('p',`本年可繪製 ${shown} / ${sets.length} 個已讀經濟體。`,'trend-note'));
 }
 function draw(){
  const m=mode.s.value,b=Number(base.s.value),indexed=m==='index'&&bases.includes(b);
  start=indexed?b:first;
  base.l.hidden=!indexed;
  sets=available.map(r=>({r,i:spec.economies.indexOf(r.economy),rows:projectRows(r.rows,m,unit,start).filter(p=>p.year>=start)}));
  const y=+year.s.value;year.s.replaceChildren(...options(Array.from({length:last-start+1},(_,i)=>start+i)).map(([v,t])=>{const o=el('option',t);o.value=v;return o}));
  year.s.value=String(y>=start&&y<=last?y:last);
  drawPlot();
 }
 function drawPlot(){
  const {columns,reason}=trendChart(type.s.value,sets,start,last),m=mode.s.value;
  const basis=m==='index'?`共同非 F 正值基準年 ${start} = 100；負值不轉換。`:m==='growth'?(unit==='%'?'相鄰年份相減（百分點）。':'相鄰兩年相對變化；上年須為正值，本年非負。'):'原始數值及來源單位。';
  method.textContent=reason+basis+(columns?' 零基準長條，空心虛線為 F 預測。':' 缺值及 F 預測不連線。')+' 非 F 不代表已確認實績。';
  highlight=renderTrendPlot(plot,sets,{first:start,last,unit:trendUnit(m,unit),format,columns,inspectYear:Number(year.s.value),onYear:showYear});
  showYear(year.s.value);
 }
 type.s.addEventListener('change',drawPlot);
 mode.s.addEventListener('change',draw);base.s.addEventListener('change',draw);year.s.addEventListener('change',()=>showYear(year.s.value));draw();
 if(years.length>1){
  const a=select('cross-trend-from','期間起始年',options(years)),b=select('cross-trend-to','期間結束年',options(years)),summary=el('div');
  a.s.value=String(years[0]);b.s.value=String(years.at(-1));host.append(el('h4','共同年份期間變化'),a.l,b.l,summary);
  function period(){
   const first=+a.s.value,last=+b.s.value;
   if(first>=last){summary.replaceChildren(el('p','結束年須晚於起始年。'));return}
   renderPeriodChanges(summary,available,{first,last,unit,captionId:'cross-trend-period-caption'});
  }
  a.s.addEventListener('change',period);b.s.addEventListener('change',period);period();
 }else host.append(el('p','不足兩個全組共同非 F 有值年份，不能比較共同期間變化。'));
 if(comparable(code)){
  mountEconomicGap(host,{available,absent,years,unit,first,last});
  mountRegionalGroups(host,{spec,available,code,unit});
 }else host.append(el('p',comparisonNote));
 mountHistoricalRank(host,{spec,available,code,unit});
 const evidence=el('details');evidence.append(el('summary','各經濟體原始來源及擷取時間'));
 for(const r of available){const line=el('p',ECONOMIES[r.economy]+' · 更新：'+(r.updated||'未提供')+'；擷取（UTC）：'+r.fetchedAt+' ');line.append(source(r));evidence.append(line)}host.append(evidence);
}
export {crossTrendContext,showCrossTrend};
