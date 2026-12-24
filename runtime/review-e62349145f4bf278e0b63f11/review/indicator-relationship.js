// Stage 118: same-economy, same-year paired observations; no transport or storage.
import {ECONOMIES,INDICATORS,statusLabel} from './simple-query.js';
import {commonYears} from './indicator-model.js';
import {comparisonDOM,plotScale,COLORS,derived} from './comparison-ui.js';

function pearson(points){
 if(points.length<3)return {r:null,reason:'至少需要 3 個配對年份'};
 // Center normalized values, then normalize deviations to avoid overflow/underflow.
 const deviations=key=>{
  const values=points.map(p=>p[key]), scale=Math.max(...values.map(Math.abs))||1;
  if(values.every(v=>v===values[0]))return null;
  const origin=values[0]/scale,normalized=values.map(v=>v/scale-origin),mean=normalized.reduce((a,b)=>a+b,0)/values.length;
  const diff=normalized.map(v=>v-mean),max=Math.max(...diff.map(Math.abs));
  return max?diff.map(v=>v/max):null;
 };
 const a=deviations('x'),b=deviations('y');
 if(!a||!b)return {r:null,reason:'至少一項指標沒有可計算的變異'};
 const xx=a.reduce((s,v)=>s+v*v,0),yy=b.reduce((s,v)=>s+v*v,0),xy=a.reduce((s,v,i)=>s+v*b[i],0);
 const r=xy/Math.sqrt(xx*yy);
 return Number.isFinite(r)?{r:Math.max(-1,Math.min(1,r)),reason:null}:{r:null,reason:'相關係數無法計算'};
}
function pairedRelationship(spec,results,failed,economy,xCode,yCode){
 if(!spec.economies.includes(economy)||!spec.codes.includes(xCode)||!spec.codes.includes(yCode)||xCode===yCode||!Number.isInteger(spec.first)||!Number.isInteger(spec.last)||spec.last<spec.first||spec.last-spec.first>=40)throw Error('無效配對範圍');
 const series=[xCode,yCode].map(code=>{
  const matches=results.filter(r=>r.economy===economy&&r.indicator===code);
  if(matches.length>1||matches.some(r=>r.first!==spec.first||r.last!==spec.last))throw Error('配對資料範圍不符');
  return failed.includes(economy+'|'+code)?null:matches[0]||null;
 });
 const years=series.every(Boolean)?commonYears(series):[],allowed=new Set(years);
 const rows=Array.from({length:spec.last-spec.first+1},(_,i)=>{
  const year=spec.first+i,raw=series.map(r=>r?.rows.find(p=>p.year===year)),paired=allowed.has(year);
  return {year,raw,paired,x:paired?raw[0].value:null,y:paired?raw[1].value:null};
 });
 const points=rows.filter(p=>p.paired),stat=series.every(Boolean)?pearson(points):{r:null,reason:'所選指標讀取未完成'};
 return {series,rows,points,...stat};
}

function mountIndicatorRelationship(host,{spec,results,failed}){
 const {html:el,svg,select,source}=comparisonDOM(host.ownerDocument),box=el('details','','trend-insights'),content=el('div');
 box.id='indicator-relationship';box.hidden=false;box.append(el('summary','多指標關聯分析'),content);host.append(box);
 function open(){
  if(!box.open){content.replaceChildren();return}
  if(box.hidden||content.children.length)return;
  const economy=select('relationship-economy','經濟體',spec.economies.map(e=>[e,ECONOMIES[e]])),options=spec.codes.map(c=>[c,INDICATORS[c][0]]);
  const x=select('relationship-x','橫軸指標',options),y=select('relationship-y','縱軸指標',options);
  const year=select('relationship-year','查看年份',Array.from({length:spec.last-spec.first+1},(_,i)=>[String(spec.first+i),String(spec.first+i)]));
  economy.s.value=spec.economies[0];x.s.value=spec.codes[0];y.s.value=spec.codes[1];year.s.value=String(spec.last);
  const controls=el('div','','trend-toolbar'),summary=el('p'),axes=el('p','','trend-note'),plot=el('div','','query-chart-scroll'),detail=el('div','','trend-detail'),sources=el('div');
  summary.id='relationship-stat';summary.setAttribute('role','status');detail.setAttribute('aria-live','polite');
  controls.append(economy.l,x.l,y.l,year.l);
  content.append(el('p','同一經濟體、兩個不同指標的同年非 F 有值配對。散點與 Pearson 相關係數只描述所選期間的原始數值線性關聯；共同趨勢、缺年及極端值可能影響結果，不代表因果、統計顯著性或預測。非 F 不代表確認實績。'),controls,summary,axes,plot,detail,sources);
  let model;
  const codes=()=>[x.s.value,y.s.value];
  function showYear(v){
   year.s.value=String(v);const p=model?.rows.find(r=>r.year===Number(v));if(!p)return;
   const list=el('ul');
   codes().forEach((code,i)=>{
    const raw=p.raw[i],unit=INDICATORS[code][1],state=!model.series[i]?'讀取未完成':raw?statusLabel(raw):'API 未回傳觀測';
    list.append(el('li',INDICATORS[code][0]+'：'+(raw?.value==null?'—':String(raw.value)+' '+unit)+'；'+state+(raw?.footnote?'；'+raw.footnote:'')));
   });
   detail.replaceChildren(el('strong',v+' 年 · '+(p.paired?'同年可配對':'不納入配對')),list);
  }
  function draw(){
   plot.replaceChildren();detail.replaceChildren();sources.replaceChildren();axes.textContent='';
   if(x.s.value===y.s.value){model=null;summary.textContent='請選擇兩個不同指標。';year.s.disabled=true;return}
   model=pairedRelationship(spec,results,failed,economy.s.value,...codes());year.s.disabled=false;
   const {points,r,reason}=model,[xc,yc]=codes(),xu=INDICATORS[xc][1],yu=INDICATORS[yc][1];
   summary.textContent='配對年份 '+points.length+' / '+model.rows.length+'；'+(r===null?'不計算相關係數：'+reason:'Pearson r = '+derived.format(r));
   axes.textContent='橫軸：'+INDICATORS[xc][0]+'（'+xu+'）；縱軸：'+INDICATORS[yc][0]+'（'+yu+'）。每點代表一年，兩軸各自使用原單位。';
   for(const result of model.series.filter(Boolean)){
    const p=el('p',INDICATORS[result.indicator][0]+' · 更新：'+(result.updated||'未提供')+'；擷取（UTC）：'+result.fetchedAt+' ');p.append(source(result));sources.append(p);
   }
   if(points.length){
    const W=700,H=280,L=112,R=650,T=20,B=228;
    const xs=plotScale(points.map(p=>p.x),0,1,0,1,L,R),ys=plotScale(points.map(p=>p.y),0,1,0,1,T,B),px=v=>L+R-xs.y(v);
    const graph=svg('svg',{viewBox:'0 0 '+W+' '+H,role:'img','aria-label':'同年配對散點圖；查看年份選單可讀取精確原值和來源狀態'});
    const line=(x1,y1,x2,y2,cls)=>graph.append(svg('line',{x1,y1,x2,y2,class:cls}));
    const label=(t,x,y,anchor)=>graph.append(svg('text',{x,y,'text-anchor':anchor},t));
    line(L,T,L,B,'query-axis');line(L,B,R,B,'query-axis');
    ys.ticks.forEach((v,i)=>{const at=ys.y(v);line(L,at,R,at,'query-grid');label(ys.labels[i],L-8,at+4,'end')});
    xs.ticks.forEach((v,i)=>{const at=px(v);line(at,T,at,B,'query-grid');label(xs.labels[i],at,B+20,'middle')});
    for(const p of points){
     const dot=svg('circle',{cx:px(p.x),cy:ys.y(p.y),r:5,fill:COLORS[0],stroke:COLORS[0],'data-paired-year':p.year});
     dot.append(svg('title',{},p.year+' 年：'+String(p.x)+' '+xu+'；'+String(p.y)+' '+yu));dot.addEventListener('pointerenter',()=>showYear(p.year));dot.addEventListener('click',()=>showYear(p.year));graph.append(dot);
    }
    plot.append(graph);
   }else plot.append(el('p','沒有可繪製的同年配對數據。'));
   showYear(points.at(-1)?.year??spec.last);
  }
  for(const s of [economy.s,x.s,y.s])s.addEventListener('change',draw);year.s.addEventListener('change',()=>showYear(year.s.value));draw();
 }
 box.addEventListener('toggle',open);
 return ()=>{box.hidden=true;box.open=false;content.replaceChildren()};
}
export {pairedRelationship,pearson,mountIndicatorRelationship};
