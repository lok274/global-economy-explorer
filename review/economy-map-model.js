// Stage 65: geographic discovery and a bounded, single-indicator/single-year sample.
import { ECONOMIES,ECONOMY_GROUPS,INDICATORS,querySpec,fetchQuery } from "./simple-query.js";
import { LOCATIONS } from "./economy-map-data.js";
const REGIONS=Object.freeze(Object.fromEntries(ECONOMY_GROUPS.flatMap(([region,items])=>Object.keys(items).map(id=>[id,region]))));
function project(lon,lat){return [(lon+180)*2,(90-lat)*2]}
const CODES=Object.keys(ECONOMIES),normalize=s=>s.trim().normalize('NFKC').toLocaleLowerCase();
let searchKeys;
function mapChoices(region='',search=''){
 const q=normalize(search);
 if(q&&!searchKeys)searchKeys=CODES.map(id=>normalize(id+' '+ECONOMIES[id]+' '+(LOCATIONS[id]?.[2]||'')));
 return CODES.filter((id,i)=>(!region||REGIONS[id]===region)&&(!q||searchKeys[i].includes(q)));
}
function mapSpec(indicator,year,codes,now=new Date()){
 if(!Object.hasOwn(INDICATORS,indicator)||!Array.isArray(codes)||!codes.length||codes.length>5||new Set(codes).size!==codes.length||codes.some(c=>!Object.hasOwn(LOCATIONS,c)))throw Error('選擇 1–5 個不同、有代表位置的經濟體及有效指標。');
 return codes.map(economy=>querySpec({economy,indicator,from:String(year),to:String(year)},now));
}
// Use fixed labels; never display arbitrary error text from an external response.
function failureLabel(e){
 const http=/^來源暫不可用（HTTP ([1-5]\d\d)）。$/.exec(e?.message);
 return http?'HTTP '+http[1]:e?.name==='TimeoutError'||e?.name==='AbortError'?'逾時／中止':/^(來源|地圖比較範圍不符)/.test(e?.message)?'來源驗證失敗':e?.name==='TypeError'?'連線／讀取失敗':'查詢失敗';
}
async function fetchMap(indicator,year,codes,query=fetchQuery,now=new Date()){
 const specs=mapSpec(indicator,year,codes,now);
 const settled=await Promise.allSettled(specs.map(async s=>{
  const r=await query({economy:s.economy,indicator:s.indicator,from:String(s.first),to:String(s.last)});
  if(r.economy!==s.economy||r.indicator!==s.indicator||r.first!==s.first||r.last!==s.last||r.rows.length!==1||r.rows[0].year!==s.first)throw Error('地圖比較範圍不符');
  return r;
 }));
 const results=[],failed=[],errors={};
 settled.forEach((r,i)=>{const code=specs[i].economy;if(r.status==='fulfilled')results.push(r.value);else{failed.push(code);errors[code]=failureLabel(r.reason)}});
 return {results,failed,errors};
}
function mapState(result){
 if(!result)return 'unqueried';const p=result.rows[0];
 if(p.returned===false)return 'unreturned';
 if(p.value===null)return 'missing';
 if(p.status==='F')return 'forecast';
 return 'value';
}
function sampleScale(results){
 const values=results.filter(r=>mapState(r)==='value').map(r=>r.rows[0].value),lo=values.length?Math.min(...values):null,hi=values.length?Math.max(...values):null;
 const f=Math.max(Math.abs(lo||0),Math.abs(hi||0))||1;
 return {lo,hi,ratio:v=>lo===hi||lo===null ? .5 : Math.max(0,Math.min(1,(v/f-lo/f)/(hi/f-lo/f)))};
}
// Shared zero baseline; normalize first to avoid signed extremes overflowing.
function snapshotBars(codes,results,failed=[]){
 const rows=codes.map(code=>{
  const r=results.find(r=>r.economy===code),state=failed.includes(code)?'failed':mapState(r);
  return {code,state,value:(state==='value'||state==='forecast')?r.rows[0].value:null};
 });
 const values=rows.filter(r=>r.state==='value').map(r=>r.value);
 const min=values.length?Math.min(0,...values):null,max=values.length?Math.max(0,...values):null,f=Math.max(Math.abs(min||0),Math.abs(max||0))||1;
 const ratio=v=>min===max ? .5 : (v/f-min/f)/(max/f-min/f);
 return {min,max,zero:values.length?ratio(0):null,count:values.length,rows:rows.map(r=>({...r,end:r.state==='value'?ratio(r.value):null}))};
}
export { REGIONS,project,mapChoices,mapSpec,fetchMap,mapState,sampleScale,snapshotBars };
