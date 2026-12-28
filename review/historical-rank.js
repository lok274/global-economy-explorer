// Stage 119: fixed selected non-aggregate economy sample, raw same-indicator ranks.
import {ECONOMIES,INDICATORS,statusLabel} from './simple-query.js';
import {commonYears} from './indicator-model.js';
import {comparisonDOM,renderTrendPlot,COLORS} from './comparison-ui.js';
import {economyGrouping} from './regional-groups.js';

function rankProjection(spec,available,code,direction='descending'){
 if(!['descending','ascending'].includes(direction)||!spec.codes.includes(code)||!Object.hasOwn(INDICATORS,code)||!Number.isInteger(spec.first)||!Number.isInteger(spec.last)||spec.last<spec.first||spec.last-spec.first>=40||
    available.some(r=>!spec.economies.includes(r.economy)||r.indicator!==code||r.first!==spec.first||r.last!==spec.last)||new Set(available.map(r=>r.economy)).size!==available.length)throw Error('排名資料範圍不符');
 const groups=economyGrouping(spec.economies,'type'),members=groups.find(g=>!g.aggregate)?.members??[],excluded=groups.filter(g=>g.aggregate).flatMap(g=>g.members);
 const map=new Map(available.map(r=>[r.economy,r])),results=members.map(e=>map.get(e)),years=members.length>=2&&results.every(Boolean)?commonYears(results,true):[],eligible=new Set(years);
 const rows=Array.from({length:spec.last-spec.first+1},(_,i)=>{
  const year=spec.first+i,points=members.map((economy,k)=>({economy,read:!!results[k],raw:results[k]?.rows.find(p=>p.year===year),value:null}));
  if(eligible.has(year))for(const p of points){
   const v=p.raw.value;
   // Standard competition ranks: 1 + strictly ahead count; equal exact values share rank.
   p.value=1+points.filter(q=>direction==='descending'?q.raw.value>v:q.raw.value<v).length;
  }
  return {year,points,complete:eligible.has(year)};
 });
 const series=members.map((economy,i)=>({r:{economy},i:spec.economies.indexOf(economy),rows:rows.map(row=>({year:row.year,value:row.points[i].value,status:''}))}));
 return {members,excluded,years,rows,series};
}
function mountHistoricalRank(host,{spec,available,code,unit}){
 const {html:el,select}=comparisonDOM(host.ownerDocument),box=el('details','','trend-insights'),content=el('div');box.id='historical-rank';box.append(el('summary','歷年排名及相對位置比較'),content);host.append(box);
 function open(){
  if(!box.open){content.replaceChildren();return}
  if(content.children.length)return;
  const mode=select('historical-rank-mode','數值排名方向',[['descending','由大至小'],['ascending','由小至大']]),year=select('historical-rank-year','查看年份',Array.from({length:spec.last-spec.first+1},(_,i)=>[String(spec.first+i),String(spec.first+i)]));
  mode.s.value='descending';year.s.value=String(spec.last);
  const controls=el('div','','trend-toolbar'),legend=el('div','','trend-legend'),status=el('p'),plot=el('div','','query-chart-scroll'),detail=el('div','','trend-detail');
  status.id='historical-rank-status';status.setAttribute('role','status');detail.setAttribute('aria-live','polite');controls.append(mode.l,year.l);
  content.append(el('p','只排名本次固定選取的個別經濟體，並非全球排名。不評價優劣；相同原值並列（例如 1、1、3）。官方聚合不參與排名。全組同年均有非 F 數值才計名次；非 F 不代表確認實績。'),controls,status,legend,plot,detail);
  let model,highlight;
  function showYear(v,reveal=false){
   year.s.value=String(v);highlight?.(Number(v),reveal);const row=model.rows.find(p=>p.year===Number(v));if(!row)return;
   const prev=model.rows.find(p=>p.year===row.year-1),list=el('ul');
   const points=[...row.points].sort((a,b)=>(a.value??Infinity)-(b.value??Infinity));
   for(const p of points){
    const old=prev?.points.find(q=>q.economy===p.economy)?.value,delta=p.value!==null&&old!=null?old-p.value:null;
    const raw=p.raw,state=!p.read?'讀取未完成':raw?statusLabel(raw):'API 未回傳觀測';
    const tie=p.value!==null&&points.filter(q=>q.value===p.value).length>1;
    const rank=p.value===null?'不排名':'第 '+p.value+' 名'+(tie?'（並列）':'');
    const movement=delta===null?'':delta===0?'；較上年名次不變':'；較上年'+(delta>0?'上移 ':'下移 ')+Math.abs(delta)+' 位';
    list.append(el('li',ECONOMIES[p.economy]+'：'+rank+'；原值 '+(raw?.value==null?'—':String(raw.value)+' '+unit)+'；'+state+movement+(raw?.footnote?'；'+raw.footnote:'')));
   }
   detail.replaceChildren(el('h4',v+' 年 · '+(row.complete?'全組同年可排名':'固定樣本不完整或不足兩個，不排名')),list);
  }
  function draw(initial=false){
   model=rankProjection(spec,available,code,mode.s.value);
   if(initial)year.s.value=String(model.years.at(-1)??spec.last);
   status.textContent='固定樣本 '+model.members.length+' 個；共同非 F 有值 '+model.years.length+' / '+model.rows.length+' 年。'+(model.excluded.length?' 排除官方聚合：'+model.excluded.map(e=>ECONOMIES[e]).join('、')+'。':'')+(model.members.length<2?' 至少需兩個個別經濟體，不排名。':'');
   legend.replaceChildren(...model.series.map(s=>{const label=el('span',ECONOMIES[s.r.economy]);label.setAttribute('style','border-left:5px solid '+COLORS[s.i]+';padding-left:6px');return label}));
   plot.replaceChildren();
   highlight=model.years.length?renderTrendPlot(plot,model.series,{first:spec.first,last:spec.last,unit:'名',format:v=>'第 '+v,onYear:showYear,rankCount:model.members.length,inspectYear:Number(year.s.value)}):undefined;
   if(!model.years.length)plot.append(el('p','沒有可繪製的全組同年排名。'));
   showYear(year.s.value);
  }
  mode.s.addEventListener('change',()=>draw());year.s.addEventListener('change',()=>showYear(year.s.value,true));draw(true);
 }
 box.addEventListener('toggle',open);
}
export {rankProjection,mountHistoricalRank};
