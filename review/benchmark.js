import {ECONOMIES,INDICATORS,RD_STATUSES} from './simple-query.js';
import {comparable,comparisonNote} from './trend-model.js';
import {REGIONS} from './economy-map-model.js';
import {comparisonDOM} from './comparison-ui.js';
import {readBounded} from './query-transport.js';
import {validVersion} from './wdi-snapshot.js';
import {RD_INDICATOR,rdPath} from './rd-supplement.js';
import {observed} from './change-model.js';
import {benchmark,signals,cycle,individual,countries,indicators,growth,inflation,value,validateIndex,validateYear} from './benchmark-model.js';

const states=['增長加快、通脹回落','增長放慢、通脹上升','增長加快、通脹上升','增長放慢、通脹回落','至少一項持平','資料不足','歐盟合計不分類'];
const themes=[['實質 GDP 增長率',growth],['失業率','SL.UEM.TOTL.ZS'],['貿易佔 GDP','NE.TRD.GNFS.ZS'],['65 歲及以上人口佔比','SP.POP.65UP.TO.ZS']];
const format=new Intl.NumberFormat('zh-HK',{maximumFractionDigits:4});
const num=v=>!Number.isFinite(v)?'—':v!==0&&Math.abs(v)<.0001?v.toExponential(3):format.format(v);
const diff=v=>(v>0?'+':'')+num(v);
const unit=k=>INDICATORS[k][1];
const gapUnit=k=>unit(k)==='%'?'個百分點':unit(k)==='指數'?'點':unit(k);
const name=c=>ECONOMIES[c]+' · '+c;

export function startYear(s,custom,index){
 if(custom)return s.last;
 const last=s.rows.filter(observed).at(-1);
 if(last)return last.year;
 const i=indicators.indexOf(s.indicator);
 for(let y=Math.min(s.last,index.last);y>=s.first;y--)if(index.years[y][i])return y;
 return Math.min(s.last,index.last);
}

// One verified index and at most one full comparison window per document.
// Panel lifetimes belong to subscribers, never to the shared transport.
const annualStores=new WeakMap();
const YEAR_LIMIT=40,PARALLEL=3;
function annualStore(base,ref,stamp){
 const lifetime=new AbortController(),years=new Map(),pending=new Map();
 let index,running=0;

 async function load(file,controller){
  const signal=AbortSignal.any([controller.signal,AbortSignal.timeout(15000)]);
  const response=await fetch(new URL(file+'.json',base),{credentials:'omit',redirect:'error',signal});
  if(!response.ok){
   await response.body?.cancel().catch(()=>{});
   throw Error();
  }
  const payload=await readBounded(response,1024*1024);
  signal.throwIfAborted();
  if(file==='index')return validateIndex(payload,ref);
  return validateYear(payload,index,file);
 }
 function finish(job,value,error){
  running--;
  // A final cancellation may already have admitted a retry for the same year.
  if(pending.get(job.file)===job){
   pending.delete(job.file);
   if(value){
    if(job.file==='index')index=value;
    else{
     years.set(job.file,value);
     if(years.size>YEAR_LIMIT)years.delete(years.keys().next().value);
    }
   }
   for(const waiter of job.waiters)waiter(value,error);
  }
  drain();
 }
 function drain(){
  if(lifetime.signal.aborted)return;
  for(const job of pending.values()){
   if(running>=PARALLEL)break;
   if(job.controller)continue;
   job.controller=new AbortController();
   running++;
   load(job.file,job.controller).then(data=>finish(job,data),err=>finish(job,null,err));
  }
 }
 function request(file,signal){
  signal.throwIfAborted();
  if(file==='index'&&index)return Promise.resolve(index);
  if(years.has(file)){
   const data=years.get(file);
   years.delete(file);years.set(file,data);
   return Promise.resolve(data);
  }
  return new Promise((resolve,reject)=>{
   let job=pending.get(file);
   if(!job){
    job={file,waiters:new Set()};
    pending.set(file,job);
   }
   function settle(data,error){
    signal.removeEventListener('abort',cancel);
    job.waiters.delete(settle);
    if(data)resolve(data);else reject(error);
   }
   function cancel(){
    settle(null,signal.reason);
    if(!job.waiters.size){
     pending.delete(file);
     job.controller?.abort();
    }
   }
   job.waiters.add(settle);
   signal.addEventListener('abort',cancel,{once:true});
   drain();
  });
 }
 return {base,stamp,request,signal:lifetime.signal,retire(){
  lifetime.abort();
  years.clear();index=undefined;
 }};
}

export async function openAnnual(host,s,signal,initial=signal){
 signal.throwIfAborted();initial.throwIfAborted();
 const doc=host.ownerDocument,ref={version:s.snapshot,uis:s.uis,last:Number(s.fetchedAt.slice(0,4))};
 if(!validVersion(ref.version)||ref.uis!=='none'&&!validVersion(ref.uis))throw Error();
 const base=new URL('./wdi-benchmarks/'+ref.version+'/'+ref.uis+'/',doc.baseURI).href;
 let store=annualStores.get(doc);
 if(!store||store.base!==base||store.stamp!==s.fetchedAt){
  store?.retire();
  store=annualStore(base,ref,s.fetchedAt);
  annualStores.set(doc,store);
 }
 // Check again after awaiting even a cache hit. Another panel may select
 // a new snapshot before the continuation runs.
 async function get(file,cancel){
  const active=AbortSignal.any([signal,store.signal,cancel]);
  const data=await store.request(file,active);
  active.throwIfAborted();
  return data;
 }
 const index=await get('index',initial);
 return {index,async read(year,cancel=signal){
  if(!Number.isInteger(year)||year<index.first||year>index.last)throw Error();
  return get(year,cancel);
 }};
}

export async function mountBenchmark(host,s,custom,signal){
 const {html,select,btn,source}=comparisonDOM(host.ownerDocument);
 const c=s.economy,aggregate=c==='EUU';
 const {index,read}=await openAnnual(host,s,signal);
 if(signal.aborted)return;
 const years=Object.keys(index.years).map(Number).sort((a,b)=>b-a);
 const dates=select('bench-year','比較年份',years.map(y=>[String(y),y+' 年']));
 const group=select('bench-group','比較組',[['global','全球'],['region','所屬區域'],['peers','同類經濟體']]);
 const indicator=select('bench-indicator','比較指標',indicators.map(k=>[k,INDICATORS[k][0]]));
 const controls=html('div','','explorer-fields'),body=html('div'),status=html('p');
 status.setAttribute('role','status');
 const initial=startYear(s,custom,index);
 if(initial>index.last){
  const option=html('option',initial+' 年');option.value=String(initial);dates.s.append(option);
 }
 dates.s.value=String(initial);indicator.s.value=s.indicator;
 controls.append(indicator.l,dates.l,group.l);
 host.replaceChildren(html('h3',name(c)),html('p','以下設定只用於本面板。每個經濟體等權，歐盟合計不參與排名。'),controls,status,body);
 let active,data,session;

 function details(id,title){
  const d=html('details');d.id=id;
  d.append(html('summary',title));
  return d;
 }
 function raw(code,k,d=data){
  const a=source({economy:code,indicator:k,first:d.year,last:d.year});
  a.textContent='WDI 原值';
  if(k===RD_INDICATOR&&d.supplements[code]){
   a.href='./'+rdPath(index.uis);
   a.textContent='UIS '+RD_STATUSES[d.supplements[code]];
  }
  return a;
 }
 function jump(k){
  indicator.s.value=k;draw();
  indicator.s.focus();
 }
 function drawRank(k,mode){
  const {members,rows,mean,median}=benchmark(data,k,c,mode);
  const n=rows.length,x=value(data,k,c),own=rows.find(r=>r.code===c);
  const note=t=>body.append(html('p',t));
  const label=mode==='global'?'全球':mode==='region'?REGIONS[c]:'同類經濟體';
  const metric=html('div','','explorer-metric');
  metric.append(html('span',data.year+' 年 · '+INDICATORS[k][0]),
   html('strong',x===null?'此年無值':num(x)+' '+unit(k)),raw(c,k));
  if(own?.rank){
   metric.append(html('p',label+'第 '+own.rank+' / '+n+' 名 · 百分位 '+num(own.percentile)));
   const bar=html('meter');bar.max=100;bar.value=own.percentile;
   bar.setAttribute('aria-label','百分位');metric.append(bar);
  }
  body.append(metric);
  if(!members.length){
   note(aggregate?'歐盟為合計，只可對照全球樣本。':'同年名義 GDP 或人均 GDP 缺值或非正數，無法建立同類組。');
   return;
  }
  if(mode==='peers')note('按同年名義 GDP 及人均 GDP（現價美元）選出最多五個相近經濟體，連同本地比較。組員有 '+members.map(m=>ECONOMIES[m]).join('、')+'。');
  note(label+' · 有值 '+n+' / '+members.length+' 地，缺值 '+(members.length-n)+' 地。');
  if(!comparable(k))note(comparisonNote);
  else if(n){
   note('平均 '+num(mean)+'，中位數 '+num(median)+' '+unit(k)+'。'+
    (x!==null&&n>1?'本地減中位數 '+diff(x-median)+' '+gapUnit(k)+'。':''));
  }
  if(aggregate)note('歐盟數值只供對照，不計入樣本。');
  if(n<2)note('同年有值不足兩地，不計名次及百分位。');
  if(k==='FP.CPI.TOTL')note('指數相對各地基期，不能用作生活成本排名。');
  if(k===RD_INDICATOR&&rows.some(r=>r.value>100))note('有研發比重超過 100% 的原值，請核對來源。');
  const list=details('bench-ranks','同年排名及原值 · '+n+' 地');
  const box=html('div','','bench-list');
  for(const r of rows){
   const row=html('div','','bench-row');row.dataset.benchCode=r.code;
   const a=html('a',name(r.code));a.href='./wdi-review.html?economy='+r.code;
   if(r.code===c)row.setAttribute('aria-current','true');
   const v=html('span',num(r.value));v.title=String(r.value);
   row.append(html('b',r.rank??'—'),a,v,raw(r.code,k));
   box.append(row);
  }
  list.append(html('p','數值由高至低，單位為'+unit(k)+'。同值並列，點選名稱可前往地圖。'),box);
  const absent=members.filter(m=>value(data,k,m)===null);
  if(absent.length)list.append(html('p','未排名 · 缺值地區'),html('p',absent.map(m=>ECONOMIES[m]).join('、'),'bench-list'));
  body.append(list);
 }
 function insights(mode){
  const section=html('section');section.id='bench-insights';
  section.append(html('h4',data.year+' 年經濟摘要'));
  for(const [label,k] of themes){
   const {rows,median}=benchmark(data,k,c,mode),v=value(data,k,c);
   const b=html('button',label,'outline');b.type='button';b.onclick=()=>jump(k);
   const line=html('p');
   line.append(b,html('span',v===null?' 此年無值':' '+num(v)+'%'+(rows.length<2?'':' · 較組內中位數 '+diff(v-median)+' 個百分點（'+rows.length+' 地）')));
   section.append(line);
  }
  if(!aggregate){
   const groups=signals(data,c,mode);
   for(const [i,items] of groups.entries()){
    section.append(html('h4',i?'值得關注':'相對優勢'));
    if(!items.length)section.append(html('p','沒有符合門檻的指標。'));
    for(const item of items){
     const b=html('button',INDICATORS[item.k][0]+' · 百分位 '+num(item.p)+'（'+item.n+' 地）','outline');
     b.type='button';b.onclick=()=>jump(item.k);section.append(b);
    }
   }
   section.append(html('p','只檢視健康、基本服務、識字及就業等 14 項有明確方向的指標。至少五地有值才列出較有利及較不利的四分之一，各最多三項。失業率和死亡率以較低為有利。'));
  }
  body.append(section);
 }
 function cyclePanel(){
  const y=data.year,box=html('section');box.id='bench-cycle';
  box.append(html('h4','全球增長與通脹 · '+y+' 年'));
  if(y===index.first){box.append(html('p','首年缺少上年資料。'));body.append(box);return}
  const groups=states.map(()=>[]);
  for(const m of individual)groups[cycle(index,y,m)].push(m);
  const count=individual.length-groups[5].length;
  const pos=countries.indexOf(c);
  const pair=(field,t)=>[t-1,t].map(year=>num(field[year][pos])).join(' → ');
  box.append(html('p',(y-1)+' → '+y+' 年 · '+count+' 地兩年資料齊全。歐盟不入組。'),
   html('strong',ECONOMIES[c]+' · '+states[cycle(index,y,c)]),
   html('p','實質 GDP 增長率（%） '+pair(index.growth,y)),
   html('p','消費物價通脹率（%） '+pair(index.inflation,y)));
  const grid=html('div','','explorer-fields'),names=html('div','','bench-list');
  names.setAttribute('aria-live','polite');
  for(const i of [0,2,3,1,4,5]){
   const b=html('button',states[i],'outline');
   b.type='button';b.dataset.cycle=i;b.append(html('strong',groups[i].length+' 地'));
   b.setAttribute('aria-pressed','false');
   b.onclick=()=>{
    for(const other of grid.children)other.setAttribute('aria-pressed',String(other===b));
    names.replaceChildren(html('b',states[i]+' · '+groups[i].length+' 地'));
    for(const m of groups[i]){
     const a=html('a',name(m));a.href='./wdi-review.html?economy='+m;
     names.append(html('br'),a);
    }
   };
   grid.append(b);
  }
  const history=details('bench-history','歷年狀態 · '+ECONOMIES[c]);
  const lines=html('div','','bench-list');
  for(const t of years){
   if(t===index.first)continue;
   const b=html('button',t+' · '+states[cycle(index,t,c)],'outline');b.type='button';
   b.onclick=()=>{dates.s.value=String(t);changeYear();dates.s.focus()};
   lines.append(b);
  }
  history.append(lines);
  box.append(grid,names,html('p','按年比較兩項比率的升跌。增長加快可包括跌幅收窄，通脹回落不一定表示物價下跌。'),history);
  body.append(box);
 }
 function analysisPanel(k,mode,recovery=false){
  const box=recovery?details('bench-recovery','經濟韌性與復甦'):details('bench-evolution',comparable(k)?'排名與差距演變':'歷年原值與排序');
  const target=html('div');
  body.append(box);box.append(target);
  const end=data;
  if(!recovery&&(aggregate||end.year===index.first)){
   target.append(html('p',aggregate?'歐盟為合計，不計排名演變。':'快照首年沒有更早年份可比較。'));return;
  }
  const life=AbortSignal.any([signal,session.signal]);
  let pending;
  async function open(){
   pending?.abort();
   if(!box.open||life.aborted){target.replaceChildren();return}
   pending=new AbortController();
   const stop=AbortSignal.any([life,pending.signal]);
   target.replaceChildren(html('p','正在開啟歷年比較…'));
   try{
    const mount=recovery?(await import('./recovery.js')).mountRecovery:(await import('./evolution.js')).mountEvolution;
    if(!stop.aborted)await mount(target,{end,k,c,mode,stop,years,raw,details,num,diff,gapUnit,
     read});
   }catch{
    if(stop.aborted)return;
    const b=btn(recovery?'rec-retry':'evo-retry','重試開啟');b.onclick=open;target.replaceChildren(b);
   }
  }
  box.ontoggle=open;
 }
 function draw(){
  if(!data||signal.aborted)return;
  session?.abort();session=new AbortController();
  body.replaceChildren();
  const k=indicator.s.value;
  drawRank(k,group.s.value);
  analysisPanel(k,group.s.value);
  analysisPanel(k,group.s.value,true);
  insights(group.s.value);
  cyclePanel();
  const notes=details('bench-method','比較方法及來源');
  notes.append(html('p','只採同年有值及非 F 的觀測。以未捨入原值排序，並列後跳位。百分位為較低筆數加其餘同值筆數的一半，再除以樣本數減一，換算至 0–100。數值高低不代表表現優劣。'),
   html('p','區域按本站分類。相近程度取兩項美元值的自然對數差計算直線距離，距離相同按代碼排序。兩數必須為正，個別指標缺值不換組員。'),
   html('p','世界銀行 WDI 更新 '+s.updated+' · 僅在研發比重缺值時使用 UNESCO UIS 補充。'));
  for(const code of [growth,inflation,'NY.GDP.MKTP.CD','NY.GDP.PCAP.CD']){
   const a=raw(c,code);a.textContent=INDICATORS[code][0]+' ↗';notes.append(a,html('br'));
  }
  body.append(notes);
 }
 async function changeYear(){
  active?.abort();session?.abort();
  const controller=new AbortController(),y=Number(dates.s.value);
  active=controller;
  data=null;body.replaceChildren();
  if(!Number.isInteger(y)||y<index.first||y>index.last){status.textContent='快照未涵蓋此年份。';return}
  status.textContent='正在讀取 '+y+' 年資料…';
  try{
   const next=await read(y,controller.signal);
   if(signal.aborted||controller.signal.aborted)return;
   data=next;
   status.textContent='';
   draw();
  }catch{
   if(signal.aborted||controller.signal.aborted)return;
   status.textContent='此年份的比較資料暫不可用。如快照已更新，請重新載入整個頁面。';
   const retry=btn('bench-retry','重試比較');retry.onclick=changeYear;
   body.replaceChildren(retry);
  }
 }
 dates.s.onchange=changeYear;group.s.onchange=indicator.s.onchange=draw;
 await changeYear();
}
