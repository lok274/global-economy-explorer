// Derived illustrations over the selected interval; never official observations.
import { ECONOMIES,fetchQuery } from "./simple-query.js";
const MODES=['raw','growth','index'];
function comparisonCodes(primary,codes){
 if(!Object.hasOwn(ECONOMIES,primary)||!Array.isArray(codes)||codes.length>4||new Set(codes).size!==codes.length||codes.some(c=>c===primary||!Object.hasOwn(ECONOMIES,c)))throw Error('最多選擇四個不同的其他經濟體。');
 return [...codes];
}
async function fetchComparisons(primary,codes,query=fetchQuery){
 const selected=comparisonCodes(primary.economy,codes);
 const settled=await Promise.allSettled(selected.map(async economy=>{
  const r=await query({economy,indicator:primary.indicator,from:String(primary.first),to:String(primary.last)});
  if(r.economy!==economy||r.indicator!==primary.indicator||r.first!==primary.first||r.last!==primary.last)throw Error('比較範圍不符');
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
export { comparisonCodes,fetchComparisons,trendUnit,projectRows };
