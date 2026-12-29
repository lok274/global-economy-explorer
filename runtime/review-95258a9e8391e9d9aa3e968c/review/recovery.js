import {ECONOMIES,INDICATORS} from './simple-query.js';
import {comparisonDOM,renderTrendPlot} from './comparison-ui.js';
import {value} from './benchmark-model.js';
import {metrics,events,rate,valid,assess,compareRecovery,distribution} from './recovery-model.js';

const labels=['實質 GDP','實質人均 GDP','失業率','就業人口比率'];
const span=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i);
const label=k=>labels[metrics.indexOf(k)];
const unit=k=>rate(k)?' 個百分點':'%';
const groups={global:'全球',region:'所屬區域',peers:'同類經濟體'};
const result=p=>!p?'資料不足':p.onset===null?'全期均達基準':p.recovered===null?'尚未恢復':
 p.recovered+' 年首次恢復（'+p.years+' 年）';

export async function mountRecovery(host,{end,c,mode,stop,years,raw,details,num,diff,read}){
 const {html,select,btn}=comparisonDOM(host.ownerDocument);
 const note=t=>html('p',t),block=id=>{const el=html('div');el.id=id;return el};
 const first=years.at(-1),last=years[0];
 if(first===last){host.replaceChildren(note('至少需要兩個年份。'));return}
 const choices=years.map(y=>[String(y),y+' 年']);
 const metric=select('rec-metric','復甦指標',metrics.map(k=>[k,label(k)]));
 const from=select('rec-first','基準年',choices.slice(1)),to=select('rec-last','截至',choices.slice(0,-1));
 const presets=html('div','','explorer-actions'),fields=html('div','','explorer-fields');
 const run=btn('rec-run','比較所選年期'),status=note(''),out=block('rec-results');
 status.setAttribute('role','status');fields.append(metric.l,from.l,to.l);
 const available=events.filter(([y])=>y>=first&&y+6<=last);
 for(const [y,name] of available){
  const b=btn('rec-'+y,name+' · '+y+'–'+(y+6));b.dataset.base=y;
  b.onclick=()=>selectPeriod(y,y+6);presets.append(b);
 }
 host.replaceChildren(note(ECONOMIES[c]+' · '+groups[mode]+'。下列年期和指標只用於復甦分析。'),
  presets,fields,run,status,out);
 // Keep only the four outcomes and the two inputs for baseline peers.
 const cache=new Map();
 function retain(d){
  const values={};
  for(const code of [...metrics,'NY.GDP.MKTP.CD','NY.GDP.PCAP.CD'])values[code]=d.values[code];
  cache.set(d.year,{year:d.year,version:d.version,uis:d.uis,values});
 }
 retain(end);
 async function load(dates,signal,progress){
  const queue=dates.filter(y=>!cache.has(y));
  let next=0,done=0;
  const update=()=>{progress.textContent='正在讀取年度資料 '+done+' / '+queue.length};
  async function worker(){
   while(next<queue.length&&!signal.aborted){
    const d=await read(queue[next++],signal);
    if(signal.aborted)return;
    retain(d);done++;update();
   }
  }
  if(queue.length)update();
  await Promise.all([worker(),worker(),worker()]);
 }
 const series=(a,b)=>span(a,b).map(y=>cache.get(y));
 const names=codes=>codes.map(code=>ECONOMIES[code]).join('、');
 const change=(v,k)=>diff(v)+unit(k);
 const line=(name,text)=>{const row=html('div','','rec-row');row.append(html('b',name),note(text));return row};

 function summary(dates,k,r){
  const a=dates[0].year,b=dates.at(-1).year,p=r.own;
  const card=block('rec-summary');card.className='explorer-metric';
  card.append(html('span',ECONOMIES[c]+' · '+label(k)+' · '+a+'–'+b));
  out.append(card);
  if(!p){
   const missing=dates.filter(d=>!valid(value(d,k,c),k)).map(d=>d.year);
   card.append(html('strong','全期資料不足'),note('缺值或無效年份 '+missing.join('、')+'。不推算復甦時間。'));return;
  }
  const action=k===metrics[2]?'高於':'低於';
  card.append(html('strong',result(p)),
   note((a+1)+' 年變化 '+change(p.change,k)+(p.rank?' · 組內抗跌排名 '+p.rank+' / '+r.rows.length:'')),
   note(p.onset===null?'各年均達到基準或更佳。':(p.shock?'':'次年未轉差，')+p.onset+' 年首次'+action+'基準。'+
    (p.recovered===null?'截至 '+b+' 年仍未恢復。':b+' 年'+(p.below?'已再度落後基準。':'達到或優於基準。'))));
  if(p.dropYear!==null)out.append(note('最不利的單年變化在 '+p.dropYear+' 年（'+change(p.drop,k)+'）。'));
  if(p.onset!==null)out.append(note('與基準差距最不利的是 '+p.worstYear+' 年（'+change(p.worst,k)+'）。'));
  if(p.second!==null)out.append(note('好轉後於 '+p.second+' 年再次'+(rate(k)?'轉差':'收縮')+'。'));
  if(p.relapse!==null)out.append(note('首次恢復後，'+p.relapse+' 年再度'+action+'基準。'));
 }

 function annual(dates,k,p){
  const a=dates[0].year,b=dates.at(-1).year;
  if(p){
   const plot=block('rec-plot');plot.className='explorer-plot';
   out.append(html('h4',rate(k)?label(k)+'（%）':label(k)+' 指數 · '+a+' 年 = 100'),plot);
   const base=p.points[0].value;
   renderTrendPlot(plot,[{r:{economy:c},i:0,rows:p.points,label:label(k)},
    {r:{},i:1,rows:p.points.map(t=>({year:t.year,value:base})),label:'基準'}],
    {first:a,last:b,unit:rate(k)?'%':'指數',format:num,small:true});
   out.append(note('實線為本地，虛線為基準。'+(rate(k)?'變化以百分點計。':'按 2015 年不變美元計算。')));
  }
  const table=details('rec-annual','逐年變化、原值及來源');
  const list=html('div','','bench-list');
  for(const [i,d] of dates.entries()){
   const v=value(d,k,c),t=p?.points[i];
   const row=line(d.year+' 年'+(t&&!rate(k)?' · 指數 '+num(t.value):''),
    !valid(v,k)?'缺值或無效':String(v)+' '+INDICATORS[k][1]);
   if(t&&i)row.append(note('按年 '+change(t.annual,k)+' · 較基準 '+change(t.base,k)));
   row.append(raw(c,k,d));list.append(row);
  }
  table.append(list);out.append(table);
 }

 function compare(dates,k,r){
  const {members,rows,missing,impacted}=r;
  if(!members.length){out.append(note('此基準年無法建立所選組別。'));return}
  const y=dates[1].year;
  const total=rows.length,count=impacted.length,complete=impacted.filter(p=>p.recovered!==null);
  out.append(html('h4',groups[mode]+' · 全期有效 '+total+' / '+members.length+' 地'));
  if(mode==='peers')out.append(note('按基準年的名義 GDP 及人均 GDP 選定，缺值不補位。'));
  if(c==='EUU')out.append(note('歐盟合計只作對照，不計入樣本或排名。'));
  const order=details('rec-group',y+' 年抗跌排名及成員');
  order.append(note('按基準年次年的變化排列。'+(k===metrics[2]?'失業率升幅較小排前。':'變化數值較高排前。')+'同值並列，少於兩地不排名。復甦時間由全期首次轉差起算，可能晚於排名年份。'));
  const list=html('div','','bench-list');
  for(const p of rows){
   const row=line((p.rank??'—')+' · '+ECONOMIES[p.code],change(p.change,k)+' · '+
    (p.onset!==null&&!p.shock?p.onset+' 年轉差 · ':'')+result(p));
   row.dataset.recCode=p.code;
   if(p.code===c)row.setAttribute('aria-current','true');
   list.append(row);
  }
  if(missing.length)list.append(note('全期資料不足 · '+names(missing)));
  order.append(list);out.append(order);
  if(!total){out.append(note('沒有完整樣本，無法統計復甦分布。'));return}
  out.append(note(y+' 年已轉差 '+count+' 地，其中 '+complete.length+' 地曾恢復，'+(count-complete.length)+' 地截至期末未恢復。'));
  if(r.own?.shock&&r.own.rank&&count>1){
   const when=r.own.recovered??Infinity;
   const earlier=complete.filter(p=>p.recovered<when).length;
   out.append(note('同一批受衝擊的經濟體中，'+earlier+' 地'+(r.own.recovered===null?'在期內已恢復。':
    '較本地早恢復，另有 '+(complete.filter(p=>p.recovered===when).length-1)+' 地與本地同年恢復。')));
  }
  const box=details('rec-distribution','首次復甦年份及名單');
  box.append(note('為比較相同起點，只計 '+y+' 年已轉差者。其後才轉差的經濟體另見上方成員表。'));
  const lines=html('div','','bench-list');
  for(const {year,codes} of distribution(dates,impacted)){
   const label=year===null?'尚未恢復':year+' 年（'+(year-y)+' 年後）';
   lines.append(line(label+' · '+codes.length+' 地',names(codes)));
  }
  box.append(lines);out.append(box);
 }

 function living(dates){
  const box=details('rec-living','產出與民生復甦比較');
  for(const k of metrics){
   const p=assess(dates,k,c);
   box.append(line(label(k),result(p)+(p?' · 期末較基準 '+change(p.points.at(-1).base,k):'')));
  }
  box.append(note('按各指標首次轉差起算。失業率較低、就業人口比率較高為有利。勞動市場比率採用 ILO 模型估計。'));
  out.append(box);
 }

 function crises(k,parent){
  if(available.length<2)return;
  const box=details('rec-crises','並列比較歷次危機'),pane=html('div');
  box.append(note('採用相同的六年跨度。不同時段的變化可能受多項因素影響，不能單獨歸因於該次危機。'),pane);
  out.append(box);
  let task,done=false;
  async function show(){
   if(done)return;
   task?.abort();
   if(!box.open||parent.aborted)return;
   task=new AbortController();
   const signal=AbortSignal.any([parent,task.signal]);
   try{
    pane.replaceChildren();
    await load(available.flatMap(([y])=>span(y,y+6)),signal,pane);
    if(signal.aborted)return;
    pane.replaceChildren();
    for(const [y,name] of available){
     const p=assess(series(y,y+6),k,c);
     pane.append(line(name+' · '+y+'–'+(y+6),result(p)+(p?' · 次年 '+change(p.change,k)+
      (p.onset===null?'':' · 首次轉差 '+p.onset+' 年 · 最差 '+change(p.worst,k)):'')));
    }
    done=true;
   }catch{
    if(signal.aborted)return;
    task.abort();
    const b=btn('rec-crises-retry','重試危機比較');b.onclick=show;
    pane.replaceChildren(note('部分年份暫不可用。若快照已更新，請重新載入頁面。'),b);
   }
  }
  box.ontoggle=show;
 }

 let active;
 function reset(){
  active?.abort();out.replaceChildren();status.textContent='按「比較所選年期」更新。';
  for(const b of presets.children)b.setAttribute('aria-pressed','false');
 }
 function selectPeriod(a,b){
  from.s.value=String(a);to.s.value=String(b);
  return render();
 }
 async function render(){
  reset();
  const a=Number(from.s.value),b=Number(to.s.value),k=metric.s.value;
  if(!Number.isInteger(a)||!Number.isInteger(b)||a<first||a>=b||b>last){status.textContent='截至年份須晚於基準年。';return}
  for(const button of presets.children)button.setAttribute('aria-pressed',String(Number(button.dataset.base)===a&&b===a+6));
  active=new AbortController();
  const signal=AbortSignal.any([stop,active.signal]);
  const dates=span(a,b);
  try{
   await load(dates,signal,status);
   if(signal.aborted)return;
   const data=series(a,b),r=compareRecovery(data,k,c,mode);
   status.textContent='';
   summary(data,k,r);annual(data,k,r.own);compare(data,k,r);living(data);crises(k,signal);
   const methods=details('rec-method','如何判斷衝擊與復甦');
   methods.append(note('以基準年為準。GDP、人均 GDP 或就業比率較低，或失業率較高，即視為轉差。首次回到基準或更佳即算恢復，耗時由首次轉差年算起。好轉後再轉差與恢復後再跌破基準分開記錄。'),
    note('只採各年均有有效觀測的經濟體，預測和缺值不補零。危機名稱只標示時段。'));
   out.append(methods);
  }catch{
   if(signal.aborted)return;
   active.abort();status.textContent='復甦資料暫不可用。若快照已更新，請重新載入頁面。';
   const b=btn('rec-retry','重試復甦分析');b.onclick=render;out.replaceChildren(b);
  }
 }
 from.s.onchange=to.s.onchange=reset;metric.s.onchange=run.onclick=render;
 metric.s.value=metrics[0];
 const y=available.at(-1)?.[0];
 await selectPeriod(y??Math.max(first,last-6),y===undefined?last:y+6);
}
