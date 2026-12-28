import {ECONOMIES,INDICATORS,querySpec,statusLabel,uisSource} from './simple-query.js';
import {comparisonCodes,fetchComparisons,chartable} from './trend-model.js';
export const COLORS=['#176c76','#ba5a22','#4a5faf','#8a4b83','#356e32'],DASH=['','8 4','3 3','10 3 2 3','2 5'];
const compact=new Intl.NumberFormat('zh-HK',{notation:'compact',maximumSignificantDigits:4});
export const derived=new Intl.NumberFormat('zh-HK',{maximumSignificantDigits:8,useGrouping:false});
export function comparisonDOM(doc){
 function html(tag,text='',cls=''){const e=doc.createElement(tag);e.textContent=text;if(cls)e.className=cls;return e}
 function svg(tag,attrs,text){const e=doc.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));if(text!==undefined)e.textContent=text;return e}
 const options=items=>items.map(([v,t])=>{const o=html('option',t);o.value=v;return o});
 function select(id,label,items){
  const l=html('label',label),s=html('select');s.id=id;l.setAttribute('for',id);
  if(items.length)s.append(...options(items));l.append(s);return {l,s};
 }
 function btn(id,text){const b=html('button',text,'outline');b.type='button';b.id=id;return b}
 function source(r,point){
  const uis=point?.supplement;
  const a=html('a',uis?'UNESCO UIS ↗':'原始來源 ↗');
  a.href=uis?uisSource(uis.sourceVersion):querySpec({economy:r.economy,indicator:r.indicator,from:r.first,to:r.last}).url;
  a.target='_blank';a.rel='noopener noreferrer';return a;
 }
 function sources(r){
  const p=r.rows.find(p=>p.supplement);
  if(!p)return source(r);
  const box=html('span');box.append(source(r),html('span',' · '),source(r,p));return box;
 }
 return {html,svg,select,btn,source,sources,options};
}
export function plotScale(values,first,last,L,R,T,B){
 const lo=Math.min(...values),hi=Math.max(...values),factor=Math.max(Math.abs(lo),Math.abs(hi))||1,a=lo/factor,b=hi/factor;
 const x=y=>L+(y-first)/(last-first||1)*(R-L),y=v=>a===b?(T+B)/2:B-((v/factor-a)/(b-a))*(B-T);
 const ticks=a===b?[lo]:[hi,((a+b)/2)*factor,lo],labels=ticks.map(v=>compact.format(v));
 return {lo,hi,x,y,ticks,labels:new Set(labels).size===labels.length?labels:ticks.map(String)};
}
export function renderTrendPlot(plot,sets,{first,last,unit,format,onYear,includeZero=false,rankCount=0,columns=false,inspectYear,small=false}){
 const {html,svg}=comparisonDOM(plot.ownerDocument);
 plot.replaceChildren();
 const vals=sets.flatMap(p=>p.rows.filter(chartable).map(x=>x.value));
  if(!vals.length){plot.append(html('p','目前顯示方式及經濟體沒有可繪製數據。'));return}
  if(includeZero||columns)vals.push(0);
  const [W,H,L,R,T,B]=small?[400,180,74,380,16,140]:[700,280,112,678,20,228];
  const band=(R-L)/(last-first+1),inset=columns||inspectYear!==undefined||first===last?band/2:0;
  const scale=plotScale(vals,first,last,L+inset,R-inset,T,B),{lo,hi,x}=scale;
  const n=rankCount,rank=n>=2,ticks=rank?n===2?[1,2]:[1,Math.ceil(n/2),n]:scale.ticks,labels=rank?ticks.map(v=>'第 '+v+' 名'):scale.labels,y=rank?v=>T+(v-1)/(n-1)*(B-T):scale.y;
  const graph=svg('svg',{viewBox:'0 0 '+W+' '+H,role:'img','aria-label':(rank?'逐年固定樣本排名，第 1 名在上方':columns?'從零起算的年度長條圖':'逐年數據趨勢')+' · '+unit+(onYear?'；可用查看年份選單讀取精確資料':'；精確資料見原值表')});
  const line=(x1,y1,x2,y2,cls,stroke,dash='')=>graph.append(svg('line',{x1,y1,x2,y2,class:cls,stroke,'pointer-events':'none','stroke-width':cls==='query-trend'?2.5:1,...(dash?{'stroke-dasharray':dash}:{})}));
  const label=(t,px,py,anchor)=>graph.append(svg('text',{x:px,y:py,'text-anchor':anchor,'font-size':12,fill:'#182638'},t));
  const highlight=inspectYear===undefined?null:
   svg('rect',{class:'query-year-highlight','data-selected-year':inspectYear,x:x(inspectYear)-inset,y:T,width:band,height:B-T,fill:'#e3eff0','pointer-events':'none'});
  if(highlight)graph.append(highlight);

  ticks.forEach((n,i)=>{const py=y(n);line(L,py,R,py,'query-grid','#dce4ed');label(labels[i],L-8,py+4,'end')});
  if(!rank&&(includeZero||columns||lo<0&&hi>0))line(L,y(0),R,y(0),'query-zero','#607185','4 3');
  line(L,B,R,B,'query-axis','#607185');line(L,T,L,B,'query-axis','#607185');
  for(const yr of new Set([first,Math.round((first+last)/2),last]))label(String(yr),x(yr),B+24,'middle');
  const bindYear=(mark,year)=>{
   if(onYear){
    mark.setAttribute('cursor','pointer');
    mark.addEventListener('pointerenter',event=>{if(event?.pointerType!=='touch')onYear(year)});
    mark.addEventListener('click',()=>onYear(year));
   }
   graph.append(mark);
  };
  if(highlight&&onYear)for(let year=first;year<=last;year++){
   bindYear(svg('rect',{class:'query-year-target',x:x(year)-inset,y:T,width:band,height:B-T,'data-inspect-year':year,fill:'transparent'}),year);
  }
  const groupWidth=Math.min(56,band*.8),slot=groupWidth/sets.length;
  for(const [groupIndex,{r,i,rows,label}] of sets.entries()){
   let prev=null;const color=COLORS[i];
   for(const p of rows){
    if(!chartable(p)){prev=null;continue}
    const px=x(p.year),py=y(p.value),forecast=p.status==='F',series={'data-year':p.year,'data-economy':r.economy||'',...(r.indicator?{'data-indicator':r.indicator}:{}),fill:forecast?'#fff':color,stroke:color};
    if(!columns&&prev&&prev.year+1===p.year&&prev.status!=='F'&&!forecast)line(x(prev.year),y(prev.value),px,py,'query-trend',color,DASH[i]);
    const mark=columns?svg('rect',{
     ...series,class:'query-column','vector-effect':'non-scaling-stroke',x:px-groupWidth/2+slot*(groupIndex+.1),width:slot*.8,
     y:p.value===0?py-1:Math.min(py,y(0)),height:p.value===0?2:Math.abs(py-y(0)),
     ...(forecast?{'stroke-dasharray':'3 2'}:{})
    }):svg('circle',{...series,cx:px,cy:py,r:5,class:forecast?'query-forecast':'query-dot','stroke-width':forecast?2:1});
    if(p.supplement)mark.setAttribute('data-source','uis');
    mark.append(svg('title',{},(label?label+' · ':'')+p.year+' 年：'+format(p.value)+' '+unit+(forecast?'（預測）':p.supplement?' · '+statusLabel(p):'')));
    bindYear(mark,p.year);prev=p;
   }
  }
  plot.append(graph);
  if(highlight)return (year,reveal=false)=>{
   const left=x(year)-inset;
   highlight.setAttribute('x',String(left));
   highlight.setAttribute('data-selected-year',String(year));
   if(reveal&&plot.scrollWidth>plot.clientWidth){
    const ratio=graph.clientWidth/W, start=left*ratio, end=(left+band)*ratio;
    if(start<plot.scrollLeft)plot.scrollLeft=start;
    else if(end>plot.scrollLeft+plot.clientWidth)plot.scrollLeft=end-plot.clientWidth;
   }
  };
}
export function comparisonControls({primary,byIndicator=false,query,inputs,extra=[],run,clear,retry,reuse,message,active,resetView,render,automation}){
 const key=byIndicator?'indicator':'economy',catalog=byIndicator?INDICATORS:ECONOMIES;
 const controls=[...extra,...inputs],selection=()=>inputs.map(({s})=>s.value).filter(Boolean);
 let series=[primary],failed=[],busy=false,timer;const cache=new Map();
 const retryState=()=>{retry.hidden=!failed.length;retry.disabled=busy||retry.hidden;if(reuse){let ready=false;try{ready=comparisonCodes(primary[key],selection(),byIndicator).some(c=>cache.has(c))}catch{}reuse.hidden=!ready;reuse.disabled=busy||!ready}};
 function refresh(){
  retryState();clear.disabled=busy||!selection().length;
  try{
   const codes=comparisonCodes(primary[key],selection(),byIndicator);run.disabled=busy||!codes.length;
   message.textContent=codes.length?(automation?.enabled()?'等候自動查詢。':byIndicator?'選項已變更；按查詢才讀取。':'比較選項已變更；按查詢更新。'):'';
  }catch{run.disabled=true;message.textContent=byIndicator?'請選擇不同的指標。':'請選擇不同的比較經濟體。'}
 }
 function reset(){series=[primary];failed=[];resetView()}
 function schedule(){
  clearTimeout(timer);
  if(!busy&&active()&&automation?.enabled()&&!run.disabled)timer=setTimeout(()=>{if(automation.enabled())read(false,false,true)},400);
 }
 function changed(){if(!busy){reset();refresh();schedule()}}
 async function read(again=false,useCache=false,automatic=false){
  clearTimeout(timer);if(busy||!active()||automatic&&!automation?.enabled())return;
  let codes;try{codes=comparisonCodes(primary[key],selection(),byIndicator)}catch{return}
  const reused=!again&&useCache?codes.filter(c=>cache.has(c)):[],pending=again?failed:codes.filter(c=>!reused.includes(c));if((!pending.length&&!reused.length)||pending.some(c=>!codes.includes(c)))return;
  busy=true;
  try{
   if(!again)reset();
   series.push(...reused.map(c=>cache.get(c)));pending.forEach(c=>cache.delete(c));
   controls.forEach(({s})=>s.disabled=true);run.disabled=clear.disabled=true;retryState();
   message.textContent=again?'重試中；保留成功結果。':byIndicator?'正在讀取比較指標…':'正在讀取比較數據…';
   const r=await fetchComparisons(primary,pending,automatic?automation.query:query,byIndicator);if(!active())return;
   for(const v of r.results){cache.set(v[key],v);if(cache.size>8)cache.delete(cache.keys().next().value)}
   series.push(...r.results);series.sort((a,b)=>codes.indexOf(a[key])-codes.indexOf(b[key]));failed=r.failed;render();
   const names=failed.map(c=>byIndicator?catalog[c][0]:catalog[c]).join('、');
   message.textContent='成功讀取 '+(series.length-1)+' / '+codes.length+(byIndicator?' 項額外指標。':' 個比較經濟體。')+
    (failed.length?(byIndicator?' 失敗：'+names+'。不顯示舊結果。':' 查詢失敗：'+names+'；不顯示失敗對象舊資料。'):'')+(again?' 保留各列原擷取時間。':'')+(reused.length?' 重用 '+reused.length+' 項本次已讀資料，保留原擷取時間。':'')+(automatic?' 自動查詢保留原擷取時間。':'');
  }catch{if(active())message.textContent=(byIndicator?'比較未能完成':'比較查詢未能完成')+'；保留已讀取結果。'}
  finally{busy=false;controls.forEach(({s})=>s.disabled=false);run.disabled=clear.disabled=false;retryState()}
 }
 clear.addEventListener('click',()=>{if(!busy){clearTimeout(timer);cache.clear();controls.forEach(({s})=>s.value='');changed()}});
 run.addEventListener('click',()=>read());retry.addEventListener('click',()=>read(true));reuse?.addEventListener('click',()=>read(false,true));
 return {get series(){return series},get failed(){return failed},get busy(){return busy},selection,changed,refresh,schedule,read};
}
