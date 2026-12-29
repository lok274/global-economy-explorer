// One series per operand, all from one economy, period and snapshot.
const POP='SP.POP.TOTL',GROWTH='SP.POP.GROW';
const ages=['SP.POP.0014.TO.ZS','SP.POP.1564.TO.ZS','SP.POP.65UP.TO.ZS'];
export const RD_ECONOMIES='CAN HKG CHN KAZ AZE SGP DEU MDA ESP FIN FRA ITA POL PRT CZE SVN EST GRC ROU SVK LVA SWE'.split(' ');
const options=new Map();
function register(kind,unit,codes,entries=codes,topic){
 for(const code of entries)options.set(code,{kind,unit,codes,topic});
}
for(const [suffix,unit] of [['CD','現價美元'],['KD','2015 年不變美元'],['PP.CD','現價國際元']]){
 const pc='NY.GDP.PCAP.'+suffix;
 register('income',unit,[pc,'NY.GDP.MKTP.'+suffix,POP],[pc]);
}
register('trade','現價美元',['NE.EXP.GNFS.CD','NE.IMP.GNFS.CD']);
register('trade','佔 GDP 比重',['NE.EXP.GNFS.ZS','NE.IMP.GNFS.ZS']);
register('trade','佔 GDP 比重',['NE.EXP.GNFS.ZS','NE.IMP.GNFS.ZS','NE.TRD.GNFS.ZS'],['NE.TRD.GNFS.ZS']);
register('people','人',[POP,...ages]);
register('people','人',[POP,...ages,GROWTH],[GROWTH]);
const unemployment='SL.UEM.TOTL.ZS',youth='SL.UEM.1524.ZS';
const labour=(topic,codes,entries)=>register('labour','%',codes,entries,topic);
labour('employment',['SL.EMP.TOTL.SP.ZS','SL.TLF.CACT.ZS',unemployment]);
// The overall rate is an input here. Its own panel explains employment.
labour('youth',[youth,unemployment],[youth]);
labour('gender',['SL.UEM.TOTL.FE.ZS','SL.UEM.TOTL.MA.ZS']);
labour('sector',['SL.AGR.EMPL.ZS','SL.IND.EMPL.ZS','SL.SRV.EMPL.ZS']);
labour('status',['SL.EMP.WORK.ZS','SL.EMP.VULN.ZS']);
export const changeFor=code=>options.get(code);

export const observed=row=>Number.isFinite(row?.value)&&row.returned!==false&&row.status!=='F';
export function latestPair(years){
 const set=new Set(years);
 const end=Math.max(...years.filter(y=>set.has(y-1)));
 return Number.isFinite(end)?[end-1,end]:null;
}

export function ratioChange([a,b],[c,d],scale=1){
 if(![a,b,c,d].every(Number.isFinite)||c<=0||d<=0)throw Error('無效分母或缺值');
 const start=scale*a/c,end=scale*b/d,topFirst=scale*b/c,bottomFirst=scale*a/d;
 return {start,end,topFirst,bottomFirst,
  numerator:((topFirst-start)+(end-bottomFirst))/2,
  denominator:((bottomFirst-start)+(end-topFirst))/2};
}

export function markComparisonYears(plot,years=[]){
 for(const mark of plot.querySelectorAll('[data-year]')){
  mark.toggleAttribute('data-rd-comparison',years.includes(Number(mark.dataset.year)));
 }
}
