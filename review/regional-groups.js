// Stage 117: fixed selected-economy samples; no new WDI requests or regional estimates.
import {ECONOMIES,ECONOMY_GROUPS,statusLabel} from './simple-query.js';
import {commonYears} from './indicator-model.js';
import {comparisonDOM,renderTrendPlot,COLORS,derived} from './comparison-ui.js';

function economyGrouping(economies,mode='region'){
 if(!['region','type'].includes(mode)||economies.length<2||economies.length>3||new Set(economies).size!==economies.length||economies.some(e=>!Object.hasOwn(ECONOMIES,e)))throw Error('無效經濟體分組');
 const groups=new Map();
 for(const economy of economies){
  const i=ECONOMY_GROUPS.findIndex(([,members])=>Object.hasOwn(members,economy)),label=ECONOMY_GROUPS[i][0],aggregate=label==='區域聚合（非個別經濟體）';
  // The catalog's official aggregate is always a separate source series, never a sample member.
  const id=aggregate?'aggregate-'+economy:mode==='type'?'individual-sample':'region-'+i;
  if(!groups.has(id))groups.set(id,{id,label:aggregate?ECONOMIES[economy]+' · 官方聚合原值':(mode==='type'?'個別經濟體':label)+' · 已選樣本',aggregate,members:[]});
  groups.get(id).members.push(economy);
 }
 return [...groups.values()];
}
const valid=p=>p&&p.returned!==false&&Number.isFinite(p.value)&&p.status!=='F';
function sampleMean(values){
 // Normalized sum avoids overflow with finite signed extremes; keep a single source value exact.
 if(values.length===1)return values[0];
 const factor=Math.max(...values.map(Math.abs))||1;
 const mean=values.reduce((s,v)=>s+v/factor,0)/values.length*factor;
 return Math.max(Math.min(...values),Math.min(Math.max(...values),mean));
}
function groupProjection(spec,available,code,mode='region'){
 if(!spec.codes.includes(code)||available.some(r=>!spec.economies.includes(r.economy)||r.indicator!==code||r.first!==spec.first||r.last!==spec.last)||new Set(available.map(r=>r.economy)).size!==available.length)throw Error('分組資料範圍不符');
 const map=new Map(available.map(r=>[r.economy,r])),groups=economyGrouping(spec.economies,mode);
 const common=available.length===spec.economies.length?commonYears(available,true):[];
 const series=groups.map(g=>{
  const results=g.members.map(e=>map.get(e)),years=results.every(Boolean)?commonYears(results,true):[],allowed=new Set(years);
  const rows=Array.from({length:spec.last-spec.first+1},(_,i)=>{
   const year=spec.first+i,members=g.members.map((economy,k)=>({economy,read:!!results[k],point:results[k]?.rows.find(p=>p.year===year)})),values=members.filter(m=>valid(m.point)).map(m=>m.point.value),complete=allowed.has(year);
   return {year,value:complete?sampleMean(values):null,min:complete&&!g.aggregate?Math.min(...values):null,max:complete&&!g.aggregate?Math.max(...values):null,count:values.length,total:members.length,status:'',members};
  });
  return {...g,years,rows};
 });
 return {series,common};
}
function mountRegionalGroups(host,{spec,available,code,unit}){
 const {html:el,select}=comparisonDOM(host.ownerDocument),box=el('details','','trend-insights');box.id='regional-groups';box.append(el('summary','區域及經濟體分類比較'));host.append(box);
 const content=el('div');box.append(content);
 function open(){
  if(!box.open){content.replaceChildren();return}
  if(content.children.length)return;
  const mode=select('regional-group-mode','分組方式',[['region','按網站區域分類'],['type','按個別經濟體／官方聚合']]);
  const year=select('regional-group-year','查看年份',Array.from({length:spec.last-spec.first+1},(_,i)=>[String(spec.first+i),String(spec.first+i)]));
  mode.s.value='region';year.s.value=String(spec.last);
  const controls=el('div','','trend-toolbar'),legend=el('div','','trend-legend'),plot=el('div','','query-chart-scroll'),detail=el('div','','trend-detail');detail.setAttribute('aria-live','polite');
  controls.append(mode.l,year.l);
  content.append(el('p','只使用本次已選的個別經濟體（最多三個），每個等權；平均和範圍不是整個區域統計、加權平均或總量。歐盟等 WDI 官方聚合只顯示來源原值，與樣本分開。網站分類不是收入分組。'),controls,legend,plot,detail);
  let model,highlight;
  const fmt=v=>v===null?'—':derived.format(v),original=p=>p?String(p.value??'—')+' '+unit+'（'+statusLabel(p)+'）':'—（未回傳）';
  function showYear(y,reveal=false){
   year.s.value=String(y);highlight?.(Number(y),reveal);const date=Number(y),list=el('div'),state=el('p',model.series.length<2?'只有一個分組，不作跨組比較。':model.common.includes(date)?'所有已選組別同年有值；樣本與官方聚合仍屬不同統計口徑。':'並非全組同年可比；有缺值、預測或讀取未完成。');
   state.setAttribute('role','status');list.append(state);
   for(const g of model.series){
    const p=g.rows.find(r=>r.year===date);if(!p)continue;
    const head=el('strong',g.label),info=el('p',g.aggregate?'官方聚合原值：'+(p.value===null?'—':String(p.value)+' '+unit):'非 F 有值 '+p.count+' / '+p.total+'；'+(p.value===null?'固定樣本不完整，不計算平均或範圍。':'樣本平均 '+fmt(p.value)+' '+unit+'；範圍 '+fmt(p.min)+' – '+fmt(p.max)+' '+unit));
    const members=el('ul');for(const m of p.members)members.append(el('li',ECONOMIES[m.economy]+'：'+(m.read?original(m.point):'讀取未完成')));
    list.append(head,info,members);
   }
   detail.replaceChildren(el('h4',y+' 年 · 組別原值與覆蓋'),list);
  }
  function draw(initial=false){
   model=groupProjection(spec,available,code,mode.s.value);
   if(initial)year.s.value=String(model.common.at(-1)??spec.last);
   legend.replaceChildren(...model.series.map((g,i)=>{const e=el('span',g.label+'（'+g.members.map(k=>ECONOMIES[k]).join('、')+'）');e.setAttribute('style','border-left:5px solid '+COLORS[i]+';padding-left:6px');return e}));
   const sets=model.series.map((g,i)=>({r:{economy:g.id},i,rows:g.rows}));
   highlight=renderTrendPlot(plot,sets,{first:spec.first,last:spec.last,unit,format:fmt,onYear:showYear,inspectYear:Number(year.s.value)});showYear(year.s.value);
  }
  mode.s.addEventListener('change',()=>draw());year.s.addEventListener('change',()=>showYear(year.s.value,true));draw(true);
 }
 box.addEventListener('toggle',open);
}
export {economyGrouping,groupProjection,mountRegionalGroups};
