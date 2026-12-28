// Stage 116: descriptive pairwise gaps over already-read, same-indicator WDI rows.
import {ECONOMIES,statusLabel} from './simple-query.js';
import {comparable} from './trend-model.js';
import {commonYears} from './indicator-model.js';
import {comparisonDOM,renderTrendPlot,COLORS,derived} from './comparison-ui.js';
const gapUnit=(mode,unit)=>mode==='relative'?'%':unit==='%'?'百分點':unit;
const usable=p=>p&&p.returned!==false&&Number.isFinite(p.value)&&p.status!=='F';
function gapRows(reference,peer,unit,mode='absolute'){
 if(!comparable(reference.indicator)||!['absolute','relative'].includes(mode)||mode==='relative'&&unit==='%'||reference.economy===peer.economy)throw Error('無效差距比較');
 const shared=new Set(commonYears([reference,peer],true)),a=new Map(reference.rows.map(p=>[p.year,p])),b=new Map(peer.rows.map(p=>[p.year,p]));
 return Array.from({length:reference.last-reference.first+1},(_,i)=>{
  const year=reference.first+i,ref=a.get(year),other=b.get(year);let value=null,reason='';
  if(!shared.has(year)||!usable(ref)||!usable(other))reason='一方缺值、未回傳或 F 預測';
  else if(mode==='relative'&&(ref.value<=0||other.value<0))reason='相對差距需要基準正值及比較非負值';
  else{
   value=mode==='relative'?(other.value/ref.value-1)*100:other.value-ref.value;
   if(!Number.isFinite(value)){value=null;reason='計算超出有限數值範圍'}
  }
  const scale=mode==='relative'?100:Math.max(Math.abs(ref?.value??0),Math.abs(other?.value??0));
  return {year,value,status:'',reason,ref,other,scale};
 });
}
// Magnitude change, not a signed-gap change: crossing zero need not be narrowing.
function gapChange(rows,first,last){
 const a=rows.find(p=>p.year===first),b=rows.find(p=>p.year===last);
 if(first>=last)return {reason:'結束年須晚於起始年。'};
 if(!Number.isFinite(a?.value)||!Number.isFinite(b?.value))return {reason:'期間端點無可比較差距'};
 const firstGap=a.value,lastGap=b.value,delta=Math.abs(lastGap)-Math.abs(firstGap);
 // Subtraction can lose precision at the scale of the inputs, even if the gap is small.
 const scale=Math.max(a.scale??0,b.scale??0,Math.abs(firstGap),Math.abs(lastGap));
 const change=Math.abs(delta)<=4*Number.EPSILON*scale?0:delta;
 return {firstGap,lastGap,change,direction:change<0?'收窄':change>0?'擴大':'不變',crossed:firstGap!==0&&lastGap!==0&&Math.sign(firstGap)!==Math.sign(lastGap)};
}
function mountEconomicGap(host,{available,absent,years,unit,first,last}){
 const {html:el,select}=comparisonDOM(host.ownerDocument);
 const box=el('details','','trend-insights');box.id='economic-gap';box.append(el('summary','經濟差距及收斂分析'));host.append(box);
 if(absent.length||available.length<2){box.append(el('p','全組讀取成功後才可分析差距；失敗項不會使用舊值。'));return}
 const content=el('div');box.append(content);
 function open(){
  if(!box.open){content.replaceChildren();return}
  if(content.children.length)return;
  const reference=select('gap-reference','基準經濟體',available.map(r=>[r.economy,ECONOMIES[r.economy]])),mode=select('gap-mode','差距單位',[['absolute',unit==='%'?'百分點差距':'原單位差距'],...(unit==='%'?[]:[['relative','相對差距（%）']])]),year=select('gap-year','查看年份',Array.from({length:last-first+1},(_,i)=>[String(first+i),String(first+i)]));
  reference.s.value=available[0].economy;mode.s.value='absolute';year.s.value=String(last);
  const controls=el('div','','trend-toolbar'),note=el('p','','trend-note'),legend=el('div','','trend-legend'),plot=el('div','','query-chart-scroll'),detail=el('div','','trend-detail'),summary=el('div');detail.setAttribute('aria-live','polite');summary.setAttribute('role','status');
  controls.append(reference.l,mode.l,year.l);content.append(controls,note,legend,plot,detail);
  const opts=years.map(y=>[String(y),String(y)]),a=select('gap-from','比較起始年',opts),b=select('gap-to','比較結束年',opts);
  a.s.value=String(years[0]??'');b.s.value=String(years.at(-1)??'');
  content.append(el('h4','共同年份差距幅度變化'));
  if(years.length>1)content.append(a.l,b.l,summary);
  else content.append(el('p','不足兩個全組共同非 F 有值年份；僅顯示各組同年差距，不作全組期間收斂比較。'));
  let sets=[],highlight;
  const fmt=v=>v===null?'—':derived.format(v),raw=p=>p?String(p.value??'—')+' '+unit+'（'+statusLabel(p)+'）':'—（未回傳）';
  function showYear(y,reveal=false){
   year.s.value=String(y);highlight?.(Number(y),reveal);const list=el('ul');
   for(const {r,rows} of sets){const p=rows.find(x=>x.year===Number(y));if(p)list.append(el('li',ECONOMIES[r.economy]+' − '+ECONOMIES[reference.s.value]+'：'+fmt(p.value)+(p.value===null?'（'+p.reason+'）':' '+gapUnit(mode.s.value,unit))+'；原值 '+raw(p.other)+' ／ 基準 '+raw(p.ref)))}
   detail.replaceChildren(el('strong',y+' 年'),list);
  }
  function period(){
   if(years.length<=1)return;
   const start=+a.s.value,end=+b.s.value,u=gapUnit(mode.s.value,unit);
   if(start>=end){summary.replaceChildren(el('p','結束年須晚於起始年。'));return}
   const list=el('ul');
   for(const {r,rows} of sets){
    const q=gapChange(rows,start,end);
    list.append(el('li',ECONOMIES[r.economy]+'：'+(q.reason?'—（'+q.reason+'）':fmt(q.firstGap)+' → '+fmt(q.lastGap)+' '+u+'；差距幅度'+q.direction+'（'+fmt(Math.abs(q.change))+' '+(mode.s.value==='relative'?'百分點':u)+'）'+(q.crossed?'；端點方向反轉':''))));
   }
   summary.replaceChildren(list);
  }
  function draw(){
   const ref=available.find(r=>r.economy===reference.s.value),m=mode.s.value,u=gapUnit(m,unit);
   if(!ref)return;
   note.textContent='基準：'+ECONOMIES[ref.economy]+'。'+(m==='relative'?'（比較值／基準值 − 1）×100；基準須為正值、比較值非負。':'比較值 − 基準值；'+(unit==='%'?'百分比相減為百分點。':'保留原單位。'))+' 零表示相同；正負只表示數值高低。缺值／未回傳／F 預測不計算、不跨缺口連線。差距收窄按兩端點絕對幅度判定，不代表福利改善或統計上的長期收斂；非 F 不代表已核實實績。';
   sets=available.filter(r=>r!==ref).map(r=>({r,i:available.indexOf(r),rows:gapRows(ref,r,unit,m)}));
   legend.replaceChildren(...sets.map(({r,i})=>{const e=el('span',ECONOMIES[r.economy]);e.setAttribute('style','border-left:5px solid '+COLORS[i]+';padding-left:6px');return e}));
   highlight=renderTrendPlot(plot,sets,{first,last,unit:u,format:fmt,onYear:showYear,includeZero:true,inspectYear:Number(year.s.value)});showYear(year.s.value);period();
  }
  reference.s.addEventListener('change',draw);mode.s.addEventListener('change',draw);year.s.addEventListener('change',()=>showYear(year.s.value,true));a.s.addEventListener('change',period);b.s.addEventListener('change',period);draw();
 }
 box.addEventListener('toggle',open);
}
export {gapRows,gapChange,gapUnit,mountEconomicGap};
