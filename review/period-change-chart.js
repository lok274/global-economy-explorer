import {ECONOMIES,statusLabel} from './simple-query.js';
import {COLORS,comparisonDOM,derived} from './comparison-ui.js';
import {periodChange,trendUnit,zeroBaseline} from './trend-model.js';

export function renderPeriodChanges(host,series,hidden,{first,last,unit}){
 const {html,svg}=comparisonDOM(host.ownerDocument);
 if(first===last){host.replaceChildren(html('p','請選擇兩個不同的圖表起訖年份。'));return}
 const rows=series.map((result,index)=>{
  const start=result.rows.find(row=>row.year===first),end=result.rows.find(row=>row.year===last);
  return {economy:result.economy,color:COLORS[index],start,end,...periodChange(start,end,unit,false)};
 });
 const visible=rows.filter(row=>!hidden.has(row.economy));
 if(!visible.length){host.replaceChildren(html('p','請從圖例選擇要顯示的經濟體。'));return}
 // Keep the scale stable when a loaded series is hidden with the legend.
 const scale=zeroBaseline(rows.map(row=>row.change).filter(value=>value!==null));
 const caption=html('caption',`${first}–${last} 年區間變化`);caption.id='trend-period-caption';
 const table=html('table','','query-table'),head=html('thead'),headers=html('tr'),body=html('tbody');
 const changeUnit=trendUnit('growth',unit);
 for(const label of ['經濟體','變化圖（零基準）',`變化（${changeUnit}）`,`${first} 年（${unit}）`,`${last} 年（${unit}）`]){
  const th=html('th',label);th.setAttribute('scope','col');headers.append(th);
 }
 head.append(headers);
 const endpoint=row=>!row?'—（API 未回傳）':row.returned===false||row.value===null||row.status==='F'?`${row.value??'—'}（${statusLabel(row)}）`:String(row.value);
 for(const {economy,color,start,end,change,reason} of visible){
  const tr=html('tr'),name=html('th',ECONOMIES[economy]||'經濟體'),bar=html('td');name.setAttribute('scope','row');
  if(change!==null){
   const x=value=>4+136*scale.ratio(value),zero=x(0),endX=x(change);
   const graph=svg('svg',{width:144,height:16,viewBox:'0 0 144 16','aria-hidden':'true'});
   graph.append(svg('line',{x1:zero,x2:zero,y1:0,y2:16,stroke:'#607185'}),
    svg('rect',{x:change===0?zero-1:Math.min(zero,endX),y:3,width:change===0?2:Math.abs(zero-endX),height:10,fill:color}));
   bar.append(graph);
  }
  const value=change===null?`—（${reason}）`:`${change>0?'+':''}${derived.format(change)}`;
  tr.append(name,bar,html('td',value),html('td',endpoint(start)),html('td',endpoint(end)));body.append(tr);
 }
 table.append(caption,head,body);
 const scroll=html('div','','scroll trend-insight-scroll');
 scroll.setAttribute('tabindex','0');scroll.setAttribute('role','region');scroll.setAttribute('aria-labelledby',caption.id);scroll.append(table);
 const method=unit==='%'?'以末年原值減去首年原值。':'以（末年原值 ÷ 首年原值 − 1）× 100 計算。';
 host.replaceChildren(html('p',method+' 零線左方表示下降，右方表示上升，零點短線表示無變化。僅使用兩個所選年份的非 F 有值數據。','trend-note'),scroll);
}
