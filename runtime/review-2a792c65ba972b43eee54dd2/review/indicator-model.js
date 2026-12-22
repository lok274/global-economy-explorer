// Stage 64: bounded, read-only comparison of existing WDI allowlisted indicators.
import { INDICATORS,fetchQuery } from "./simple-query.js";
import { projectRows } from "./trend-model.js";
const THEMES=Object.freeze({
 growth:['經濟增長',['NY.GDP.MKTP.CD','NY.GDP.MKTP.KD.ZG','NY.GDP.PCAP.CD','NY.GDP.PCAP.KD.ZG']],
 jobs:['物價與就業',['FP.CPI.TOTL.ZG','SL.UEM.TOTL.ZS','SL.TLF.CACT.ZS','SL.EMP.TOTL.SP.ZS']],
 trade:['國際貿易（佔 GDP）',['NE.EXP.GNFS.ZS','NE.IMP.GNFS.ZS','BX.KLT.DINV.WD.GD.ZS','BN.CAB.XOKA.GD.ZS']],
 finance:['金融及公共財政',['GC.DOD.TOTL.GD.ZS','GC.TAX.TOTL.GD.ZS','FM.LBL.BMNY.GD.ZS','FR.INR.LEND']],
 people:['人口與城市化',['SP.POP.TOTL','SP.POP.GROW','SP.URB.TOTL.IN.ZS','SP.POP.65UP.TO.ZS']],
 industry:['產業結構',['NV.AGR.TOTL.ZS','NV.IND.TOTL.ZS','NV.SRV.TOTL.ZS','NV.IND.MANF.ZS']]
});
function indicatorCodes(primary,codes){
 if(!Object.hasOwn(INDICATORS,primary)||!Array.isArray(codes)||codes.length>4||new Set(codes).size!==codes.length||codes.some(c=>c===primary||!Object.hasOwn(INDICATORS,c)))throw Error('最多選擇四個不同的其他指標。');
 return [...codes];
}
function themeCodes(primary,theme){
 if(!Object.hasOwn(THEMES,theme))throw Error('不支援的主題');
 return indicatorCodes(primary,THEMES[theme][1].filter(c=>c!==primary));
}
async function fetchIndicators(primary,codes,query=fetchQuery){
 const selected=indicatorCodes(primary.indicator,codes);
 const settled=await Promise.allSettled(selected.map(async indicator=>{
  const r=await query({economy:primary.economy,indicator,from:String(primary.first),to:String(primary.last)});
  if(r.economy!==primary.economy||r.indicator!==indicator||r.first!==primary.first||r.last!==primary.last)throw Error('比較範圍不符');
  return r;
 }));
 return {results:settled.filter(r=>r.status==='fulfilled').map(r=>r.value),failed:selected.filter((_,i)=>settled[i].status==='rejected')};
}
const usable=r=>r&&r.returned!==false&&r.value!==null&&Number.isFinite(r.value)&&r.status!=='F';
function commonYears(series,crossEconomy=false){
 if(!series.length)return [];
 const {first,last}=series[0],years=[],key=crossEconomy?'indicator':'economy';
 if(series.some(r=>r.first!==first||r.last!==last||r[key]!==series[0][key]))throw Error('比較範圍不符');
 for(let y=first;y<=last;y++)if(series.every(r=>usable(r.rows.find(p=>p.year===y))))years.push(y);
 return years;
}
function indexProjection(series,first){
 const included=[],excluded=[];
 for(const r of series){
  const unit=INDICATORS[r.indicator][1],base=r.rows.find(p=>p.year===first);
  if(unit==='%')excluded.push({indicator:r.indicator,reason:'百分比指標不轉為基準指數'});
  else if(!usable(base)||base.value<=0)excluded.push({indicator:r.indicator,reason:'共同起始年無非 F 正值'});
  else included.push({...r,rows:projectRows(r.rows,'index',unit,first)});
 }
 return {included,excluded};
}
export { THEMES,indicatorCodes,themeCodes,fetchIndicators,commonYears,indexProjection };
