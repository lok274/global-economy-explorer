// Bounded cross-economy matrix using the existing snapshot/indicator reads.
import {ECONOMIES,ECONOMY_GROUPS,INDICATORS,statusLabel,fetchQuery} from './simple-query.js';
import {THEMATIC,indicatorNote,snapshotSpec,readSnapshot} from './economy-snapshot.js';
import {comparisonCodes,summarizeCoverage,zeroBaseline} from './trend-model.js';
import {commonYears} from './indicator-model.js';
import {comparisonDOM} from './comparison-ui.js';
import {showCrossTrend} from './cross-trend.js';
import {mountIndicatorRelationship} from './indicator-relationship.js';
const pair=(economy,indicator)=>economy+'|'+indicator,keyOf=r=>pair(r.economy,r.indicator);
function crossSpec({economy,others,theme,codes,from,to},now=new Date()){
 const economies=[economy,...comparisonCodes(economy,others)];
 if(economies.length<2||economies.length>3)throw Error('請選擇 2–3 個不同經濟體');
 const plans=economies.map(e=>snapshotSpec({economy:e,theme,from,to},now));
 if(!Array.isArray(codes)||codes.length<2||codes.length>4||new Set(codes).size!==codes.length||codes.some(c=>!plans[0].codes.includes(c)))throw Error('請選擇 2–4 項不同主題指標');
 const {first,last}=plans[0];return {economies,theme,codes:[...codes],first,last,plans,pairs:economies.flatMap(e=>codes.map(c=>pair(e,c)))};
}
async function readCross(spec,pending,query=fetchQuery){
 if(!Array.isArray(pending)||new Set(pending).size!==pending.length||pending.some(p=>!spec.pairs.includes(p)))throw Error('無效矩陣讀取範圍');
 const batches=await Promise.all(spec.plans.map(async plan=>{
  const codes=spec.codes.filter(c=>pending.includes(pair(plan.economy,c)));if(!codes.length)return {results:[],failed:[]};
  const r=await readSnapshot(plan,codes,query);return {results:r.results,failed:r.failed.map(c=>pair(plan.economy,c))};
 }));
 return {results:batches.flatMap(b=>b.results),failed:batches.flatMap(b=>b.failed)};
}
function crossRows(spec,results,failed,year){
 const map=new Map(results.map(r=>[keyOf(r),r]));
 const groups=spec.codes.map(code=>{
  const series=spec.economies.map(e=>map.get(pair(e,code)));
  return {code,series,years:series.every(Boolean)&&spec.economies.every(e=>!failed.includes(pair(e,code)))?commonYears(series,true):[]};
 });
 const years=groups[0].years.filter(y=>groups.every(g=>g.years.includes(y))),selected=years.includes(year)?year:years.at(-1);
 return {years,selected,rows:groups.map(({code,series,years:own})=>{
  const sameYear=selected??own.at(-1),cells=spec.economies.map((economy,i)=>{
   const r=series[i],bad=failed.includes(pair(economy,code)),coverage=r&&!bad?summarizeCoverage(r.rows,INDICATORS[code][1],spec.first,spec.last):null;
   const point=coverage?(sameYear===undefined?coverage.latest:r.rows.find(p=>p.year===sameYear)):null;
   return {economy,result:coverage?r:null,coverage,point,failed:bad};
  });
  const scale=sameYear!==undefined?zeroBaseline(cells.map(c=>c.point.value)):null;
  return {code,sameYear,cells,scale};
 })};
}
function mountCrossSnapshot(host,{query=fetchQuery,now=()=>new Date()}={}){
 const doc=host.ownerDocument,$=id=>doc.getElementById(id),{html:el,svg,select,btn,source}=comparisonDOM(doc);
 const theme=select('cross-snapshot-theme','主題',Object.entries(THEMATIC).map(([k,v])=>[k,v[0]]));
 const economies=Array.from({length:2},(_,i)=>{
  const field=select('cross-snapshot-economy-'+(i+1),'比較經濟體 '+(i+1),[['','不選擇']]);
  for(const [label,members] of ECONOMY_GROUPS){const g=el('optgroup');g.label=label;for(const [v,t] of Object.entries(members)){const o=el('option',t);o.value=v;g.append(o)}field.s.append(g)}
  return field;
 });
 const indicators=Array.from({length:4},(_,i)=>select('cross-snapshot-indicator-'+(i+1),'指標 '+(i+1),[]));
 const run=btn('cross-snapshot-run','查詢比較'),reuse=btn('cross-snapshot-reuse','重用已讀／查詢新增項'),retry=btn('cross-snapshot-retry','重試失敗項'),clear=btn('cross-snapshot-clear','清除比較');
 const controls=el('div','','trend-selects'),message=el('p'),out=el('div');message.id='cross-snapshot-status';message.setAttribute('role','status');out.id='cross-snapshot-result';
 theme.s.value='overview';economies.forEach(x=>x.s.value='');controls.append(...economies.map(x=>x.l),theme.l,...indicators.map(x=>x.l),run,reuse,retry,clear);
 host.replaceChildren(el('p','沿用上方主要經濟體及年份；另選 1–2 個不同經濟體及 2–4 項主題指標。按查詢才讀取，最多 12 項。'),controls,message,out);
 const cache=new Map();let spec=null,results=[],failed=[],busy=false,revision=0,key=null,range=null,closeRelationship=null;
 const current=()=>{try{return crossSpec({economy:$('query-economy').value,others:economies.map(x=>x.s.value).filter(Boolean),theme:theme.s.value,codes:indicators.map(x=>x.s.value).filter(Boolean),from:$('query-from').value,to:$('query-to').value},now())}catch{return null}};
 const signature=s=>s?JSON.stringify([s.economies,s.theme,s.codes,s.first,s.last]):'';
 function buttons(){const s=current();run.disabled=busy||!s;reuse.hidden=!s||!s.pairs.some(p=>cache.has(p));reuse.disabled=busy||reuse.hidden;retry.hidden=!failed.length;retry.disabled=busy||retry.hidden;clear.disabled=busy||(!spec&&!cache.size);for(const x of [theme,...economies,...indicators])x.s.disabled=busy}
 function changed(){
  const dates=$('query-from').value+'|'+$('query-to').value,s=current(),next=signature(s);
  if(dates!==range){range=dates;cache.clear()}
  if(next!==key){key=next;revision++;spec=null;results=[];failed=[];closeRelationship=null;out.replaceChildren();message.textContent=s?s.economies.map(e=>ECONOMIES[e]).join('、')+' · '+s.first+'–'+s.last+' 年；按查詢讀取。':'請選擇有效、不同的經濟體與主題指標及年份。'}buttons();
 }
 function chooseTheme(){
  const list=THEMATIC[theme.s.value]?.[1]||[];
  indicators.forEach((x,i)=>{x.s.replaceChildren(...[['','不選擇'],...list.map(c=>[c,INDICATORS[c][0]])].map(([v,t])=>{const o=el('option',t);o.value=v;return o}));x.s.value=list[i]||''});
  changed();
 }
 for(const id of ['query-economy','query-economy-search','query-period','query-from','query-to'])for(const event of ['input','change'])$(id).addEventListener(event,changed);
 theme.s.addEventListener('change',chooseTheme);for(const x of [...economies,...indicators])x.s.addEventListener('change',changed);
 function render(){
  const model=crossRows(spec,results,failed),year=select('cross-snapshot-year','全組共同非 F 年份',model.years.map(y=>[String(y),String(y)]));
  const t=el('table','','query-table'),h=el('thead'),tr=el('tr'),body=el('tbody'),scroll=el('div','','scroll trend-insight-scroll');t.setAttribute('aria-label','跨經濟體主題比較');scroll.setAttribute('tabindex','0');
  ['指標／單位／比較年份',...spec.economies.map(e=>ECONOMIES[e])].forEach(v=>{const th=el('th',v);th.setAttribute('scope','col');tr.append(th)});h.append(tr);t.append(h,body);scroll.append(t);
  const trend=el('div','','trend-panel');trend.id='cross-trend';trend.hidden=true;
  const fill=()=>{
   body.replaceChildren();for(const row of crossRows(spec,results,failed,Number(year.s.value)).rows){
    const {code,sameYear,scale}=row,[name,unit]=INDICATORS[code],r=el('tr'),th=el('th'),tips=el('details'),definition=el('a','世界銀行指標定義 ↗');
    r.setAttribute('data-cross-indicator',code);th.setAttribute('scope','row');definition.href='https://data.worldbank.org/indicator/'+code;definition.rel='noopener noreferrer';definition.target='_blank';tips.append(el('summary',name),el('p',indicatorNote(code)),definition);th.append(tips,el('p',unit+' · '+(sameYear===undefined?'個別年份，不作同年比較':sameYear+' 年')));const drill=btn('cross-trend-'+code,'歷年趨勢');drill.setAttribute('aria-controls','cross-trend');drill.disabled=!row.cells.some(c=>c.result);drill.addEventListener('click',()=>showCrossTrend(trend,spec,results,failed,code,drill));th.append(drill);r.append(th);
    for(const c of row.cells){
     const td=el('td'),v=c.point?.value;td.setAttribute('data-cross-economy',c.economy);td.append(el('strong',v===undefined||v===null?'—':String(v)),el('p',c.failed?'讀取失敗':c.point?c.point.year+' · '+statusLabel(c.point):'沒有非 F 有值年份'));
     if(scale&&c.point){const x=4+132*scale.zero,e=4+132*scale.ratio(v),g=svg('svg',{width:140,height:18,viewBox:'0 0 140 18','aria-hidden':'true'});g.append(svg('line',{x1:x,x2:x,y1:0,y2:18,stroke:'#607185'}),v===0?svg('circle',{cx:x,cy:9,r:3,fill:'#155868','data-cross-zero':'true'}):svg('rect',{x:Math.min(x,e),y:3,width:Math.abs(x-e),height:12,fill:'#155868','data-cross-bar':'true'}));td.append(g)}
     if(c.result){const d=el('details'),q=c.coverage;d.append(el('summary','覆蓋／來源'),el('p',q.nonForecast+' / '+q.total+' 年；F '+q.forecast+'；缺值 '+q.missing+'；未回傳 '+q.notReturned),source(c.result),el('p','更新：'+(c.result.updated||'未提供')+'；擷取（UTC）：'+c.result.fetchedAt),...(c.point?.footnote?[el('p',c.point.footnote)]:[]));td.append(d)}
     r.append(td);
    }body.append(r);
   }
  };
  out.replaceChildren(el('h3',THEMATIC[spec.theme][0]+' · '+spec.first+'–'+spec.last+' 年'),el('p','非 F 不代表確認實績；每項指標獨立以同年原值、零基準比例顯示，不跨單位比較。'));
  if(model.years.length){year.s.value=String(model.selected);out.append(year.l);year.s.addEventListener('change',fill)}
  else out.append(el('p',(failed.length?'部分讀取失敗；':'')+'全組沒有可用共同年份；逐指標使用其共同年份，無交集的指標顯示個別最新非 F 值，不繪比較長條。'));
  out.append(scroll);closeRelationship=mountIndicatorRelationship(out,{spec,results,failed});out.append(trend);fill();
 }
 async function read(mode){
  if(busy||mode==='retry'&&!failed.length)return;const s=current();if(!s)return;changed();const token=revision;
  let pending,retained=0;
  if(mode==='retry'){if(!spec||!failed.length)return;pending=[...failed];closeRelationship?.();const trend=$('cross-trend');if(trend){trend.hidden=true;trend.replaceChildren()}}
  else {spec=s;failed=[];results=mode==='reuse'?s.pairs.filter(p=>cache.has(p)).map(p=>cache.get(p)):[];retained=results.length;pending=s.pairs.filter(p=>!results.some(r=>keyOf(r)===p));out.replaceChildren()}
  pending.forEach(p=>cache.delete(p));busy=true;buttons();message.textContent='正在讀取比較數據…';
  try{
   const v=await readCross(s,pending,query);if(token!==revision||signature(current())!==key)return;
   for(const r of v.results){cache.set(keyOf(r),r);if(cache.size>24)cache.delete(cache.keys().next().value)}
   results.push(...v.results);failed=v.failed;render();
   message.textContent='已取得 '+results.length+' / '+s.pairs.length+' 項。'+(retained?' 重用 '+retained+' 項並保留原擷取時間。':'')+(failed.length?' 失敗項可個別重試。':'')+(mode==='retry'?' 保留成功項原擷取時間。':'');
  }catch{if(token===revision){failed=pending;render();message.textContent='讀取未完成；請重試失敗項。'}}
  finally{busy=false;changed()}
 }
 run.addEventListener('click',()=>read('fresh'));reuse.addEventListener('click',()=>read('reuse'));retry.addEventListener('click',()=>read('retry'));clear.addEventListener('click',()=>{if(!busy){cache.clear();spec=null;results=[];failed=[];closeRelationship=null;out.replaceChildren();message.textContent='已清除比較及本次快取。';buttons()}});
 chooseTheme();
}
export {crossSpec,readCross,crossRows,mountCrossSnapshot};
