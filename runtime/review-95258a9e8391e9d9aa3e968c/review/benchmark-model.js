// Comparisons use a single year, the exact observation values and one vote per economy.
import {ECONOMIES,INDICATORS,RD_STATUSES} from './simple-query.js';
import {comparable} from './trend-model.js';
import {REGIONS} from './economy-map-model.js';
import {RD_INDICATOR} from './rd-supplement.js';

export const countries=Object.keys(ECONOMIES),indicators=Object.keys(INDICATORS);
export const individual=countries.filter(c=>c!=='EUU');
export const growth='NY.GDP.MKTP.KD.ZG',inflation='FP.CPI.TOTL.ZG';
const offsets=new Map(countries.map((c,i)=>[c,i]));
const finite=Number.isFinite;
export const value=(data,k,c)=>data.values[k][offsets.get(c)];
const ensure=ok=>{if(!ok)throw Error('比較資料版本或格式不符')};
const same=(v,a)=>Array.isArray(v)&&v.length===a.length&&v.every((x,i)=>x===a[i]);
const vector=v=>Array.isArray(v)&&v.length===countries.length&&v.every(x=>x===null||finite(x));
const identity=(a,b)=>a?.schema===1&&a.version===b.version&&a.uis===b.uis;

export function validateIndex(a,ref){
 ensure(identity(a,ref)&&a.first===1960&&a.last===ref.last&&same(a.economies,countries)&&same(a.indicators,indicators));
 for(const series of [a.years,a.growth,a.inflation])ensure(Object.keys(series).length===a.last-a.first+1);
 for(let y=a.first;y<=a.last;y++){
  const counts=a.years[y];
  ensure(vector(a.growth[y])&&vector(a.inflation[y])&&Array.isArray(counts)&&counts.length===indicators.length&&
   counts.every(v=>Number.isInteger(v)&&v>=0&&v<=individual.length));
 }
 return a;
}

export function validateYear(d,index,y){
 ensure(identity(d,index)&&d.year===y&&Number.isInteger(y)&&y>=index.first&&y<=index.last&&
  Object.keys(d.values).length===indicators.length&&indicators.every((k,i)=>
   vector(d.values[k])&&individual.filter(c=>finite(value(d,k,c))).length===index.years[y][i]));
 ensure(same(d.values[growth],index.growth[y])&&same(d.values[inflation],index.inflation[y]));
 ensure(d.supplements&&!Array.isArray(d.supplements)&&typeof d.supplements==='object');
 for(const [c,status] of Object.entries(d.supplements)){
  const x=value(d,RD_INDICATOR,c);
  ensure(d.uis!=='none'&&typeof status==='string'&&Object.hasOwn(RD_STATUSES,status)&&finite(x)&&x>=0&&x<=100);
 }
 return d;
}

const byCode=(a,b)=>a.code<b.code?-1:a.code>b.code?1:0;
export function membersFor(data,c,mode){
 if(mode==='global')return individual;
 if(!individual.includes(c))return [];
 if(mode==='region')return individual.filter(k=>REGIONS[k]===REGIONS[c]);
 ensure(mode==='peers');
 const size=k=>value(data,'NY.GDP.MKTP.CD',k),perHead=k=>value(data,'NY.GDP.PCAP.CD',k);
 const ok=k=>size(k)>0&&perHead(k)>0;
 if(!ok(c))return [];
 const distance=k=>Math.hypot(Math.log(size(k))-Math.log(size(c)),Math.log(perHead(k))-Math.log(perHead(c)));
 const nearest=individual.filter(k=>k!==c&&ok(k)).map(code=>({code,d:distance(code)}))
  .sort((a,b)=>a.d-b.d||byCode(a,b)).slice(0,5);
 return [c,...nearest.map(x=>x.code)];
}

export function benchmark(data,k,c,mode='global'){
 return rankMembers(data,k,membersFor(data,c,mode));
}

export function rankMembers(data,k,members){
 const rows=members.map(code=>({code,value:value(data,k,code)})).filter(r=>finite(r.value))
  .sort((a,b)=>b.value-a.value||byCode(a,b));
 const n=rows.length;
 if(!n)return {members,rows,mean:null,median:null};
 // Count tied observations once per block. Percentiles use the tied midrank.
 for(let i=0;i<n;){
  let end=i+1;
  while(end<n&&rows[end].value===rows[i].value)end++;
  for(let j=i;j<end;j++){
   rows[j].rank=n>1?i+1:null;
   rows[j].percentile=n>1?100*(n-end+(end-i-1)/2)/(n-1):null;
  }
  i=end;
 }
 if(!comparable(k))return {members,rows,mean:null,median:null};
 const mid=rows[n>>1].value,other=rows[(n-1)>>1].value;
 const median=mid===other?mid:mid/2+other/2;
 const scale=Math.max(Math.abs(rows[0].value),Math.abs(rows[n-1].value))||1;
 const mean=rows.reduce((a,r)=>a+r.value/scale,0)/n*scale;
 return {members,rows,mean,median};
}

export function cycle(index,y,c){
 if(c==='EUU')return 6;
 const at=offsets.get(c);
 const [a,b,d,e]=[index.growth[y-1],index.growth[y],index.inflation[y-1],index.inflation[y]].map(v=>v?.[at]);
 if(![a,b,d,e].every(finite))return 5;
 if(a===b||d===e)return 4;
 return b>a?(e<d?0:2):(e>d?1:3);
}

// A short, explicit set of outcome indicators. Absolute size, prices and fiscal
// choices do not carry a generic better/worse direction.
const higher=['SP.DYN.LE00.IN','IT.NET.USER.ZS','EG.ELC.ACCS.ZS','SH.H2O.BASW.ZS','SH.STA.BASS.ZS',
 'SE.ADT.LITR.ZS','SH.IMM.IDPT','SH.IMM.MEAS','SL.EMP.TOTL.SP.ZS'];
const lower=['SL.UEM.TOTL.ZS','SL.UEM.1524.ZS','SH.DYN.MORT','SP.DYN.IMRT.IN','SH.STA.MMRT'];
export const outcomes=[...higher,...lower];
export const favourable=(k,p)=>higher.includes(k)?p:100-p;
export function signals(data,c,mode){
 const groups=[[],[]];
 for(const k of outcomes){
  const {rows}=benchmark(data,k,c,mode),point=rows.find(r=>r.code===c);
  if(rows.length<5||!point)continue;
  const p=point.percentile,score=favourable(k,p);
  if(score>=75||score<=25)groups[score>=75?0:1].push({k,p,score,n:rows.length});
 }
 return groups.map(a=>a.sort((x,y)=>Math.abs(y.score-50)-Math.abs(x.score-50)).slice(0,3));
}
