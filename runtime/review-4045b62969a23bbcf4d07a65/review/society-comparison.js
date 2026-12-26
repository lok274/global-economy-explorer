import {ECONOMIES,INDICATORS,RD_STATUSES} from './simple-query.js';
import {RD_INDICATOR,rdPath} from './rd-supplement.js';
import {comparisonDOM,renderTrendPlot} from './comparison-ui.js';
import {openAnnual} from './benchmark.js';
import {countries,value} from './benchmark-model.js';
import {windowYears,deltaUnit,comparable,compareSeries,pairedContext,policyWindow} from './society-model.js';

const fmt=new Intl.NumberFormat('zh-HK',{maximumSignificantDigits:7});
const num=x=>Number.isFinite(x)?fmt.format(x):'—';
const delta=(x,unit)=>Number.isFinite(x)?(x>0?'+':'')+num(x)+' '+unit:'資料不足';
const label=k=>INDICATORS[k][0];
const unit=k=>INDICATORS[k][1];
const name=c=>ECONOMIES[c];

// One session per open reading panel. Cancelling a display must not poison the
// validated index retained for subsequent changes within the same snapshot.
async function start(cache,host,snapshot,stop,signal){
 const s=snapshot();
 if(!s?.snapshot)throw Error('沒有快照');
 const id=[s.snapshot,s.uis,s.fetchedAt].join('/');
 if(id!==cache.id){
  const reader=await openAnnual(host,s,stop,signal);
  if(signal.aborted)return;
  Object.assign(cache,{id,reader,years:new Map()});
 }
 return cache.reader.index;
}
async function collect(reader,cache,years,signal,progress){
 let next=0,done=0;
 const jobs=years.filter(y=>!cache.has(y)),found=new Map();
 for(const y of years)if(cache.has(y))found.set(y,cache.get(y));
 async function worker(){
  while(!signal.aborted&&next<jobs.length){
   const y=jobs[next++],d=await reader.read(y,signal);
   if(signal.aborted)return;
   found.set(y,d);cache.set(y,d);
   if(cache.size>40)cache.delete(cache.keys().next().value);
   progress.textContent='正在讀取年度資料 '+(++done)+' / '+jobs.length;
  }
 }
 await Promise.all([worker(),worker(),worker()]);
 return years.map(y=>found.get(y));
}

export async function mountComparison(host,{c,context,policy,preset,indicators,signal,stop,cache,snapshot}){
 const index=await start(cache,host,snapshot,stop,signal);
 if(signal.aborted)return;
 const {html,select,btn,source}=comparisonDOM(host.ownerDocument);
 const min=index.first,max=index.last-1;
 const note=t=>html('p',t),heading=t=>html('h4',t);
 function block(id,cls=''){
  const el=html('div','',cls);el.id='soc-'+id;return el;
 }
 function details(id,title){
  const e=html('details');e.id='soc-'+id;e.append(html('summary',title));return e;
 }
 const options=Array.from({length:max-min+1},(_,i)=>[String(max-i),(max-i)+' 年']);
 const candidates=countries.filter(x=>x!==c);
 const peer=select('soc-peer','與'+name(c)+'比較',candidates.map(x=>[x,name(x)+' · '+x]));
 const other=policy?.find(p=>p.code!==c)?.code;
 peer.s.value=other??({KOR:'JPN',JPN:'KOR',CHN:'HKG',HKG:'CHN'}[c]??candidates[0]);
 const metric=select('soc-indicator','比較指標',[...new Set([...indicators,...Object.keys(INDICATORS)])]
  .map(k=>[k,(indicators.includes(k)?'本題 · ':'')+label(k)]));
 metric.s.value=preset&&context.policyIndicator||indicators[0];
 const from=select('soc-first','起年',options.slice(1)),to=select('soc-last','終年',options.slice(0,-1));
 const run=btn('soc-run','比較所選年期');
 from.s.value=String(preset?Math.max(min,Math.min(...policy.map(p=>p.year))-2):Math.max(min,max-10));
 to.s.value=String(preset?Math.min(max,Math.max(...policy.map(p=>p.year))+2):max);
 const fields=block('choices','explorer-fields'),status=note(''),out=block('results');
 status.setAttribute('role','status');fields.append(peer.l,metric.l,from.l,to.l);
 host.replaceChildren(note('最多 40 年，僅列快照擷取年前已完結的年份。原值缺漏及預測均不補入。'),fields,run,status,out);
 function raw(d,k,code){
  const a=source({economy:code,indicator:k,first:d.year,last:d.year});
  a.textContent='WDI';
  if(k===RD_INDICATOR&&d.supplements[code]){
   a.href='./'+rdPath(index.uis);a.textContent='UIS '+RD_STATUSES[d.supplements[code]];
  }
  return a;
 }
 function comparison(dates,k,codes){
  const result=compareSeries(dates,k,codes);
  const {first,last,rows,common,deltas,contrast}=result;
  const box=block('summary','soc-card'),tail=common.at(-1);
  box.append(heading(label(k)+' · '+unit(k)),note('兩地同年均有值 '+common.length+' / '+rows.length+' 年'));
  if(tail)box.append(note('最近共同年份 '+tail.year+' 年 · '+codes.map((x,i)=>name(x)+' '+num(tail.values[i])).join(' ／ ')));
  else box.append(note('沒有共同年份，不能比較同年水平。'));
  for(const [i,code] of codes.entries()){
   box.append(note(name(code)+' · '+first.year+' 年 '+num(first.values[i])+' → '+last.year+' 年 '+num(last.values[i])+
    ' · 變化 '+delta(deltas[i],deltaUnit(k))));
  }
  if(!comparable(k))box.append(note('收入或消費調查及國家貧窮線口徑可能不同。請分開閱讀各地變化，不計跨地差值。'));
  else if(Number.isFinite(contrast))box.append(note('兩地變化之差（'+name(codes[0])+' 減 '+name(codes[1])+'）'+delta(contrast,deltaUnit(k))+'。不能由此判定政策效果。'));
  if(codes.includes('EUU'))box.append(note('歐盟合計只供對照，可能包括另一比較對象。'));
  if(deltas.some(v=>v===null))box.append(note('起年或終年缺值時不計該地變化，不以鄰近年份代替。'));
  out.append(box);
  const plot=block('plot','explorer-plot');
  renderTrendPlot(plot,codes.map((code,i)=>({r:{economy:code,indicator:k},label:name(code),i,
   rows:rows.map(({year,values},j)=>{
    const status=k===RD_INDICATOR&&dates[j].supplements[code];
    return {year,value:values[i],supplement:status?{status}:undefined};
   })})),
   {first:first.year,last:last.year,unit:unit(k),format:num,small:true});
  out.append(plot,note('實線為'+name(codes[0])+'，虛線為'+name(codes[1])+'。缺值處不連線。'));
  const annual=details('annual','逐年原值及來源 · '+k);
  const list=html('div','','bench-list');
  for(const [i,d]of dates.entries()){
   const row=html('div','','soc-row');row.append(html('b',d.year+' 年'));
   for(const [j,code]of codes.entries()){
    const v=rows[i].values[j],cell=html('div',name(code)+' '+(v===null?'無觀測':String(v))+' ');
    cell.append(raw(d,k,code));row.append(cell);
   }
   list.append(row);
  }
  annual.append(list);out.append(annual);
 }
 function contextRows(dates,codes){
  out.append(heading('本題各項數據 · 最近共同年份'));
  for(const key of indicators){
   const row=html('div','','soc-row');
   const d=dates.findLast(y=>codes.every(code=>Number.isFinite(value(y,key,code))));
   const b=btn('soc-pick-'+indicators.indexOf(key),label(key));
   b.setAttribute('aria-pressed',String(key===metric.s.value));
   b.onclick=()=>{metric.s.value=key;run.focus();return render()};
   row.append(b,html('span',d?d.year+' 年 · '+codes.map(code=>name(code)+' '+num(value(d,key,code))+' '+unit(key)).join(' ／ '):'此段期間沒有共同年份'));
   out.append(row);
  }
  if(!context?.calculation)return;
  const rows=pairedContext(dates,context,codes),key=context.indicators;
  const box=block('joint','soc-card');
  box.append(heading(context.calculation));
  if(!rows.length)box.append(note('沒有兩地兩項均可用的共同年份。'));
  for(const r of [rows[0],rows.at(-1)].filter((r,i,a)=>r&&a.indexOf(r)===i)){
   const d=dates.find(y=>y.year===r.year);
   for(const [i,code] of codes.entries()){
    const line=html('div',r.year+' 年 · '+name(code)+' · '+(r.values?num(r.values[i])+' '+context.unit:''));
    for(const j of [0,1]){
     const item=html('div',label(key[j])+' '+num(r.inputs[i][j])+' '+unit(key[j])+' ');
     item.append(raw(d,key[j],code));line.append(item);
    }
    box.append(line);
   }
  }
  box.append(note('有 '+rows.length+' 個共同年份。只列最早及最近可用年，分母為零不計比值。'),note(context.limits));
  out.append(box);
 }
 function policyRows(dates,k,codes){
  if(!policy)return;
  const entries=policy.filter(p=>codes.includes(p.code));
  if(!entries.length)return;
  const box=block('windows','soc-card');
  box.append(heading('實施前後的背景變化 · '+label(k)),note('以個別政策起始年為中心，略過當年，比較前兩年與後兩年的算術平均。地區試行與全國數據的範圍不同。'));
  if(context.policyIndicator===k)box.append(note('這項指標可補充當地背景，不能直接量度政策對受助家庭或學生的影響。'));
  for(const entry of entries){
   const {year,code}=entry;
   const w=policyWindow(dates,k,entry);
   box.append(html('b',name(code)+' · '+year+' 年 · '+entry.title));
   box.append(note(w.missing.length?'選期未涵蓋或缺值 '+w.missing.join('、')+' 年，未計算。':
    (year-2)+'–'+(year-1)+' 年 '+num(w.before)+' → '+(year+1)+'–'+(year+2)+' 年 '+num(w.after)+' · 變化 '+delta(w.delta,deltaUnit(k))));
  }
  box.append(note('兩地可能在不同年份起步。這些變化亦受經濟周期、人口和其他措施影響，不能取代政策評估。'));
  out.append(box);
 }
 let active;
 function reset(){
  active?.abort();out.replaceChildren();status.textContent='請按「比較所選年期」更新。';
 }
 async function render(){
  reset();
  const years=windowYears(Number(from.s.value),Number(to.s.value),min,max);
  if(!years.length){status.textContent='終年須晚於起年，連同起訖年份不可超過 40 年。';return}
  const k=metric.s.value,codes=[c,peer.s.value];
  active=new AbortController();
  const task=AbortSignal.any([signal,active.signal]);
  status.textContent='正在準備年度資料…';
  try{
   const dates=await collect(cache.reader,cache.years,years,task,status);
   if(task.aborted)return;
   comparison(dates,k,codes);policyRows(dates,k,codes);contextRows(dates,codes);
   status.textContent='';
  }catch{
   if(task.aborted)return;
   active.abort();
   const retry=btn('soc-retry','重試年度數據');retry.onclick=render;
   out.replaceChildren(retry);status.textContent='年度資料未能通過讀取或版本檢查，已清除舊結果。若快照已更新，請重新載入頁面。';
  }
 }
 from.s.onchange=to.s.onchange=reset;
 metric.s.onchange=peer.s.onchange=run.onclick=render;
 await render();
}
