// Derived illustrations over the selected interval; never official observations.
import { ECONOMIES,INDICATORS,fetchQuery } from "./simple-query.js";
export const comparable=k=>k!=='SI.POV.NAHC'&&k!=='SI.POV.GINI';
export const comparisonNote='各地貧窮線或收入與消費調查口徑不同。排序只反映原值高低，請分開閱讀各地變化，不計跨地差值。';
const MODES=['raw','growth','index'];
export const chartable=row=>row?.returned!==false&&Number.isFinite(row?.value);
export function hasTrendSegment(sets){
 return sets.some(({rows})=>rows.some((row,i)=>{
  const previous=rows[i-1];
  return previous?.year===row.year-1&&chartable(previous)&&chartable(row)&&previous.status!=='F'&&row.status!=='F';
 }));
}
function comparisonCodes(primary,codes,byIndicator=false){
 const allowed=byIndicator?INDICATORS:ECONOMIES;
 if(!Object.hasOwn(allowed,primary)||!Array.isArray(codes)||codes.length>4||new Set(codes).size!==codes.length||codes.some(c=>c===primary||!Object.hasOwn(allowed,c)))throw Error('最多選擇四個不同的其他'+(byIndicator?'指標':'經濟體')+'。');
 return [...codes];
}
async function fetchComparisons(primary,codes,query=fetchQuery,byIndicator=false,includePrimary=false){
 const key=byIndicator?'indicator':'economy',selected=comparisonCodes(primary[key],codes,byIndicator),{first,last}=primary;
 if(includePrimary)selected.unshift(primary[key]);
 const settled=await Promise.allSettled(selected.map(async code=>{
  const economy=byIndicator?primary.economy:code,indicator=byIndicator?code:primary.indicator;
  const r=await query({economy,indicator,from:String(first),to:String(last)});
  if(r.economy!==economy||r.indicator!==indicator||r.first!==first||r.last!==last)throw Error('比較範圍不符');
  return r;
 }));
 return {results:settled.filter(r=>r.status==='fulfilled').map(r=>r.value),failed:selected.filter((_,i)=>settled[i].status==='rejected')};
}
function trendUnit(mode,unit){return mode==='raw'?unit:mode==='index'?'指數（起始年 = 100）':unit==='%'?'百分點':'%'}
function projectRows(rows,mode,unit,first){
 if(!MODES.includes(mode)||(mode==='index'&&unit==='%'))throw Error('不支援的趨勢模式');
 const base=rows.find(r=>r.year===first);
 return rows.map((r,i)=>{
  const prev=rows[i-1],raw=r.value;let value=raw,status=r.status,reason='';
  if(raw===null)reason='來源缺值';
  else if(mode==='growth'){
   if(!prev||prev.year!==r.year-1||prev.value===null){value=null;reason='欠缺相鄰上年值'}
   else if(unit!=='%'&&(prev.value<=0||raw<0)){value=null;reason='上年非正值或本年負值'}
   else {value=unit==='%'?raw-prev.value:(raw/prev.value-1)*100;if(prev.status==='F')status='F'}
  }else if(mode==='index'){
   if(!base||base.value===null||base.value<=0||base.status==='F'){value=null;reason='起始年無合資格正值'}
   else if(raw<0){value=null;reason='本年為負值'}
   else value=raw/base.value*100;
  }
  if(value!==null&&!Number.isFinite(value)){value=null;reason='計算超出有限數值範圍'}
  return {...r,raw,value,status,reason};
 });
}
function periodChange(a,b,unit,sameYear){
 const valid=r=>r&&r.returned!==false&&r.value!==null&&r.status!=='F';
 if(sameYear)return {change:null,reason:'需要兩個不同年份'};
 if(!valid(a)||!valid(b))return {change:null,reason:'首年或末年缺值／預測'};
 if(unit!=='%'&&(a.value<=0||b.value<0))return {change:null,reason:'首年非正值或末年負值'};
 const change=unit==='%'?b.value-a.value:(b.value/a.value-1)*100;
 return Number.isFinite(change)?{change,reason:''}:{change:null,reason:'計算超出有限數值範圍'};
}
// Summarize only supplied raw non-F values. Counts partition the selected years.
function summarizeCoverage(rows,unit,first,last){
 const byYear=new Map(rows.map(r=>[r.year,r])),total=last-first+1;
 let nonForecast=0,forecast=0,missing=0,notReturned=0,earliest=null,latest=null,min=null,max=null;
 for(let year=first;year<=last;year++){
  const r=byYear.get(year);
  if(!r||r.returned===false){notReturned++;continue}
  if(r.value===null){missing++;continue}
  if(r.status==='F'){forecast++;continue}
  nonForecast++;earliest??=r;latest=r;
  if(min===null||r.value<min.value)min=r;
  if(max===null||r.value>max.value)max=r;
 }
 return {total,nonForecast,forecast,missing,notReturned,earliest,latest,min,max,...periodChange(byYear.get(first),byYear.get(last),unit,first===last)};
}
// Shared zero-baseline geometry for a single comparable unit/year; normalize signed extremes.
function zeroBaseline(values){
 const min=values.length?Math.min(0,...values):null,max=values.length?Math.max(0,...values):null,f=Math.max(Math.abs(min||0),Math.abs(max||0))||1;
 const ratio=v=>min===max ? .5 :(v/f-min/f)/(max/f-min/f);
 return {min,max,zero:values.length?ratio(0):null,ratio};
}
export { zeroBaseline,comparisonCodes,fetchComparisons,trendUnit,projectRows,periodChange,summarizeCoverage };
