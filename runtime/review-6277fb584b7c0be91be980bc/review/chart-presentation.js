import {hasTrendSegment} from './trend-model.js';

export const chartTypes=[['auto','自動選擇'],['line','趨勢折線'],['columns','年度長條']];
export function trendChart(type,sets,first,last){
 if(type!=='auto')return {columns:type==='columns',reason:''};
 if(first===last)return {columns:true,reason:'自動選擇年度長條：目前只查看一年。'};
 if(last-first>=12)return {columns:false,reason:'自動選擇折線：較長期間較易沿時間軸閱讀。'};
 return hasTrendSegment(sets)
  ?{columns:false,reason:'自動選擇折線：有相鄰的非 F 數值可連線。'}
  :{columns:true,reason:'自動選擇年度長條：沒有相鄰的非 F 數值可連線。'};
}

// Fractions share a zero baseline within a comparable unit; the adjacent cell gives the value.
export function comparisonBar(svg,zero,end,{color='#155868',width=140,mark,isZero}={}){
 const x=5+zero*(width-10),target=5+end*(width-10);
 const graph=svg('svg',{width,height:18,viewBox:`0 0 ${width} 18`,'aria-hidden':'true'});
 graph.append(svg('line',{x1:x,x2:x,y1:0,y2:18,stroke:'#607185'}),
  svg('rect',{x:isZero?x-1:Math.min(x,target),y:3,width:isZero?2:Math.abs(x-target),height:12,fill:color,...(mark?{[mark]:'true'}:{})}));
 return graph;
}
