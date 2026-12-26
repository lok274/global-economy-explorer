import {ECONOMIES,INDICATORS} from './simple-query.js';
import {comparisonDOM,renderTrendPlot} from './comparison-ui.js';
import {comparable,comparisonNote} from './trend-model.js';
import {value} from './benchmark-model.js';
import {evolution,transitions,standing,history} from './evolution-model.js';

export async function mountEvolution(host,{end,k,c,mode,stop,years,raw,details,num,diff,gapUnit,read}){
 const {html,select,btn}=comparisonDOM(host.ownerDocument);
 const last=end.year,options=years.filter(y=>y<last);
 const start=select('evo-start','起始年',options.map(y=>[String(y),y+' 年']));
 const buttons=html('div','','explorer-actions'),message=html('p'),out=html('div');
 message.setAttribute('role','status');out.id='evo-results';
 const info=html('p',ECONOMIES[c]+' · '+INDICATORS[k][0]+' · 截至 '+last+' 年');
 for(const n of [1,3,5,10]){
  const b=btn('evo-'+n,'近 '+n+' 年');
  b.dataset.years=n;b.disabled=!options.includes(last-n);
  b.onclick=()=>{start.s.value=String(last-n);return run()};
  buttons.append(b);
 }
 const fields=html('div','','explorer-fields');fields.append(start.l);
 host.replaceChildren(info,buttons,fields,message,out);
 let request;
 const note=t=>html('p',t);
 const names=group=>group.map(code=>ECONOMIES[code]).join('、');
 const unit=gapUnit(k),allowGap=comparable(k);
 const gap=x=>diff(x)+' '+unit;

 function summary(a,b,r){
  const metric=html('div','','explorer-metric'),move=a.rank-b.rank;
  const change=move===0?'名次不變':(move>0?'上升 ':'下降 ')+Math.abs(move)+' 位';
  metric.append(html('span','固定樣本 · '+r.common.length+' 地'),
   html('strong','第 '+a.rank+' 名 → 第 '+b.rank+' 名'),
   note(change+'，百分位由 '+num(a.percentile)+' 變為 '+num(b.percentile)+'。'));
  const delta=b.value-a.value;
  if(!allowGap){
   out.append(note(comparisonNote),metric,note('本地原值 '+num(a.value)+' → '+num(b.value)+' '+INDICATORS[k][1]+'（'+gap(delta)+'）。'));
   return;
  }
  const width=Math.abs(b.gap)-Math.abs(a.gap);
  const scale=Math.max(...[a.value,b.value,a.median,b.median].map(Math.abs));
  const size=Math.abs(width)<=4*Number.EPSILON*scale?0:width;
  const sign=x=>x===0?'等於':x>0?'高於':'低於';
  const distance=size===0?'不變':(size>0?'擴大 ':'收窄 ')+num(Math.abs(size))+' '+unit;
  const relative=sign(a.gap)===sign(b.gap)?'兩年均'+sign(a.gap)+'組內中位數':
   '由'+sign(a.gap)+'組內中位數變為'+sign(b.gap)+'中位數';
  const rate=INDICATORS[k][1]==='%';
  const text=ECONOMIES[c]+'的'+INDICATORS[k][0]+'由 '+num(a.value)+(rate?'%':'')+' 變為 '+num(b.value)+(rate?'%':' '+INDICATORS[k][1])+
   '（'+gap(delta)+'），'+relative+'，絕對差距'+distance+'。';
  out.append(metric,note(text),note('中位數 '+num(a.median)+' → '+num(b.median)+' '+INDICATORS[k][1]+
   '。本地減中位數 '+gap(a.gap)+' → '+gap(b.gap)+'。'));
 }

 function crossings(a,r){
  const list=details('evo-crossings','超越 '+r.up.length+' 地 · 被超越 '+r.down.length+' 地 · 並列變動 '+r.ties.length+' 地');
  const panel=html('div','','bench-list');
  for(const [label,codes] of [['超越',r.up],['被超越',r.down]]){
   if(codes.length)panel.append(html('b',label),note(names(codes)));
  }
  const relation=(d,m)=>value(d,k,c)===value(d,k,m)?'並列':value(d,k,c)>value(d,k,m)?'領先':'落後';
  for(const m of r.ties)panel.append(note(ECONOMIES[m]+' · '+relation(a,m)+' → '+relation(end,m)));
  list.append(note('按數值由高至低。只有兩端次序嚴格逆轉才計超越。並列轉變也可能影響名次。'),panel);
  out.append(list);
 }

 function records(a,r){
  const list=details('evo-values','共同樣本、原值及來源 · '+r.common.length+' 地');
  const absent=r.members.filter(m=>!r.common.includes(m));
  if(absent.length)list.append(note('未納入 '+names(absent)));
  list.ontoggle=()=>{
   if(!list.open||list.dataset.ready)return;
   list.dataset.ready='yes';
   const lines=html('div','','bench-list');
   for(const m of [c,...r.common.filter(m=>m!==c)]){
    const line=html('div','','evo-record');
    line.append(html('b',ECONOMIES[m]+(r.common.includes(m)?'':'（未入樣）')));
    for(const d of [a,end]){
     const v=value(d,k,m),p=note(d.year+' · '+(v===null?'缺值':String(v))+' ');
     p.append(raw(m,k,d));line.append(p);
    }
    lines.append(line);
   }
   list.append(note('單位為'+INDICATORS[k][1]+'。'),lines);
  };
  out.append(list);
 }

 function signals(a){
  const rows=transitions(a,end,c,mode);
  const box=details('evo-signals','優勢與弱項演變 · '+rows.length+' / 14 項可比較');
  box.append(note('每項分別固定兩年皆有值的成員，至少五地。「持續」指兩端都符合。失業率和死亡率愈低愈有利。按有利方向計百分位，達 75 為優勢，25 或以下為偏低。'));
  const lines=html('div','','bench-list');
  for(const row of rows){
   const p=note(INDICATORS[row.k][0]+' · '+row.n+' 地 · '+num(row.from)+' → '+num(row.to)+' ');
   p.append(html('b',standing(row.from,row.to)));
   lines.append(p);
  }
  box.append(lines);out.append(box);
 }

 function trend(a,common,parent){
  const box=details('evo-trend','歷年走勢 · '+a.year+' 至 '+last+' 年');
  const pane=html('div');box.append(pane);out.append(box);
  if(last-a.year>10)box.firstChild.textContent+='（另讀 '+(last-a.year-1)+' 年）';
  let task,done=false;
  function chart(series){
   const fieldsList=[['rank','排名'],['percentile','百分位']];
   if(allowGap)fieldsList.push(['gap','與中位數差距']);
   const field=select('evo-field','走勢',fieldsList);
   const sample=select('evo-sample','固定樣本',[['ends','兩端有值'],['full','每年有值']]);
   field.s.value='rank';sample.s.value='ends';
   const fields=html('div','','explorer-fields'),plot=html('div','','explorer-plot');
   const status=note(''),lines=html('div','','bench-list');
   fields.append(field.l,sample.l);
   pane.replaceChildren(fields,status,plot,lines);
   function draw(){
    const {members,rows}=history(series,k,c,common,sample.s.value==='full');
    const key=field.s.value,n=members.length;
    const rank=key==='rank',label=rank?'名':key==='gap'?unit:'百分位';
    const points=rows.map(r=>({year:r.year,value:r.point?.[key]??null}));
    const missing=rows.filter(r=>!r.point).length;
    status.textContent='固定 '+n+' 地。'+(missing?'有 '+missing+' 年組員資料不齊或樣本不足，留空。':'各年資料齊全。')+
     (sample.s.value==='full'?'每年有值的組別可能與上方不同。':'');
    renderTrendPlot(plot,[{r:{economy:c},i:0,rows:points}],{first:a.year,last,small:true,
     rankCount:rank?n:0,unit:label,format:num,includeZero:key==='gap'});
    lines.replaceChildren();
    for(const {year,point:p} of rows){
     lines.append(note(year+' · '+(p?'第 '+p.rank+' 名 · 百分位 '+num(p.percentile)+(allowGap?' · 差距 '+gap(p.gap):''):'無法比較')));
    }
   }
   field.s.onchange=sample.s.onchange=draw;draw();
  }
  async function load(){
   if(done)return;
   task?.abort();
   if(!box.open||parent.aborted)return;
   task=new AbortController();
   const signal=AbortSignal.any([task.signal,parent]);
   const series=[a],count=last-a.year-1,progress=note('');
   let next=a.year+1,ready=0;
   const update=()=>{progress.textContent='讀取中間年份 '+ready+' / '+count};
   update();pane.replaceChildren(progress);
   async function worker(){
    while(next<last&&!signal.aborted){
     const y=next++,d=await read(y,signal);
     if(signal.aborted)return;
     series[y-a.year]={year:y,values:{[k]:d.values[k]}};
     ready++;update();
    }
   }
   try{
    await Promise.all([worker(),worker(),worker()]);
    if(signal.aborted)return;
    series.push(end);chart(series);done=true;
   }catch{
    if(signal.aborted)return;
    task.abort();
    const retry=btn('evo-trend-retry','重試走勢');retry.onclick=load;
    pane.replaceChildren(note('未能讀齊中間年份。如快照已更新，請重新載入整個頁面。'),retry);
   }
  }
  box.ontoggle=load;
 }

 async function run(){
  request?.abort();request=new AbortController();
  const signal=AbortSignal.any([stop,request.signal]),first=Number(start.s.value);
  out.replaceChildren();
  for(const b of buttons.children)b.setAttribute('aria-pressed',String(last-first===Number(b.dataset.years)));
  if(!options.includes(first)||signal.aborted)return;
  message.textContent='正在讀取 '+first+' 年資料…';
  try{
   const a=await read(first,signal);
   if(signal.aborted)return;
   const r=evolution(a,end,k,c,mode);
   message.textContent=first+' → '+last+' 年 · 兩年皆有值 '+r.common.length+' / '+r.members.length+' 地。';
   if(!r.members.length){out.append(note('終年缺少建立同類組所需的 GDP 數據。'));return}
   if(mode==='peers')out.append(note('固定使用 '+last+' 年的同類組，缺值不補位。'));
   if(r.before&&r.after){
    summary(r.before,r.after,r);
    out.append(note('名次反映數值高低，不能單憑升跌判斷表現。'));
    if(allowGap)crossings(a,r);
    trend(a,r.common,signal);
   }else out.append(note(!r.common.includes(c)?'本地至少一年缺值，無法比較名次。':'共同樣本少於兩地，不計排名。'));
   records(a,r);signals(a);
  }catch{
   if(signal.aborted)return;
   message.textContent='起始年資料暫不可用。如快照已更新，請重新載入整個頁面。';
   const retry=btn('evo-retry','重試比較');retry.onclick=run;out.replaceChildren(retry);
  }
 }
 start.s.value=String(last-1);start.s.onchange=run;
 await run();
}
