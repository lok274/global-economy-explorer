// Only validated WDI rows are rendered. No new data requests or persistence.
const NS='http://www.w3.org/2000/svg';
const compact=new Intl.NumberFormat('zh-HK',{notation:'compact',maximumSignificantDigits:4});
function renderChart(host,result,unit,latest=false){
 const doc=host.ownerDocument,rows=result.rows,values=rows.filter(r=>r.value!==null);
 host.hidden=true;host.replaceChildren();
 if(!values.length)return;
 function html(tag,text,cls){
  const e=doc.createElement(tag);e.textContent=text;if(cls)e.className=cls;return e;
 }
 if(latest||values.length===1){
  const r=values.at(-1),box=html('div','','query-value');
  box.append(html('p',(latest?'區間內最新有值：':'區間內唯一有值：')+r.year+' 年'),html('strong',String(r.value)+' '+unit));
  if(r.status==='F')box.append(html('p','來源標示 F（預測）'));
  host.append(box);host.hidden=false;return;
 }
 const W=640,H=244,L=105,R=623,T=22,B=199;
 const lo=Math.min(...values.map(r=>r.value)),hi=Math.max(...values.map(r=>r.value));
 // Scale before subtraction to avoid overflow for even extreme finite source values.
 const factor=Math.max(Math.abs(lo),Math.abs(hi))||1,low=lo/factor,high=hi/factor;
 const x=year=>L+(year-result.first)/(result.last-result.first||1)*(R-L);
 const y=value=>high===low?(T+B)/2:B-((value/factor-low)/(high-low))*(B-T);
 function svg(tag,attrs,text){
  const e=doc.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));
  if(text!==undefined)e.textContent=text;return e;
 }
 const caption=html('p','數據趨勢 · '+unit,'query-chart-caption');
 const graph=svg('svg',{viewBox:'0 0 '+W+' '+H,role:'img','aria-label':'逐年數據趨勢（精確數值見下表）'});
 // Presentation attributes keep essential marks readable even if CSS is unavailable.
 const line=(x1,y1,x2,y2,cls)=>graph.append(svg('line',{x1,y1,x2,y2,class:cls,stroke:cls==='query-trend'?'#176c76':cls==='query-grid'?'#dce4ed':'#607185','stroke-width':cls==='query-trend'?2.5:1,...(cls==='query-zero'?{'stroke-dasharray':'4 3'}:{})}));
 const label=(text,px,py,anchor)=>graph.append(svg('text',{x:px,y:py,'text-anchor':anchor,'font-size':12,fill:'#182638'},text));
 const ticks=high===low?[lo]:[hi,((high+low)/2)*factor,lo];
 const labels=ticks.map(n=>compact.format(n)),distinct=new Set(labels).size===labels.length;
 ticks.forEach((n,i)=>{const py=y(n);line(L,py,R,py,'query-grid');label(distinct?labels[i]:String(n),L-8,py+4,'end')});
 if(lo<0&&hi>0)line(L,y(0),R,y(0),'query-zero');
 line(L,B,R,B,'query-axis');line(L,T,L,B,'query-axis');
 const years=[...new Set([result.first,Math.round((result.first+result.last)/2),result.last])];
 for(const year of years)label(String(year),x(year),B+24,'middle');
 let previous=null;
 for(const r of rows){
  if(r.value===null){previous=null;continue}
  const px=x(r.year),py=y(r.value);
  if(previous&&previous.year+1===r.year&&previous.status!=='F'&&r.status!=='F')line(x(previous.year),y(previous.value),px,py,'query-trend');
  const dot=svg('circle',{cx:px,cy:py,r:4,class:r.status==='F'?'query-forecast':'query-dot','data-year':r.year,fill:r.status==='F'?'#fff':'#176c76',...(r.status==='F'?{stroke:'#176c76','stroke-width':2}:{})});
  dot.append(svg('title',{},r.year+' 年：'+r.value+' '+unit+(r.status==='F'?'（預測）':'')));
  graph.append(dot);previous=r;
 }
 const scroll=html('div','','query-chart-scroll');scroll.append(graph);
 host.append(caption,scroll,html('p','缺值不連線；空心點為來源標示 F（預測）。精確數值及其他來源狀態見下表。'));host.hidden=false;
}
export {renderChart};
