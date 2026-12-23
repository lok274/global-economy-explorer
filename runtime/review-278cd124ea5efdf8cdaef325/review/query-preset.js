// Shared selection-only contract for local favorites and portable query links.
import {querySpec,periodYears} from './simple-query.js';
import {comparisonCodes} from './trend-model.js';
const PERIODS=['smart','5','10','20','latest','latest-nf','custom'];
function validatePreset(p,now=new Date()){
 if(!p||typeof p!=='object'||Array.isArray(p)||Object.keys(p).length!==7||!['economy','indicator','period','from','to','comparisons','indicators'].every(k=>Object.hasOwn(p,k))||!PERIODS.includes(p.period)||!['economy','indicator','from','to'].every(k=>typeof p[k]==='string')||![p.comparisons,p.indicators].every(a=>Array.isArray(a)&&a.every(v=>typeof v==='string')))throw Error('無效查詢組合');
 const {economy,indicator,period,from,to}=p;
 querySpec({economy,indicator,from,to},now);
 const comparisons=comparisonCodes(economy,p.comparisons),indicators=comparisonCodes(indicator,p.indicators,true);
 if(period.startsWith('latest')&&(comparisons.length||indicators.length))throw Error('最新值模式不含比較');
 return {economy,indicator,period,from,to,comparisons,indicators};
}
const scope=p=>[p.economy,p.indicator,p.from,p.to].join('|');
const compareIds=Array.from({length:4},(_,i)=>['trend-economy-'+(i+1),'indicator-extra-'+(i+1)]).flat();
function running(doc){return doc.getElementById('query-economy').disabled||compareIds.some(id=>doc.getElementById(id)?.disabled)}
function currentPreset(doc,now=new Date(),pending=false){
 const $=id=>doc.getElementById(id),value=id=>$('query-'+id).value;
 const p={economy:value('economy'),indicator:value('indicator'),period:value('period'),from:value('from'),to:value('to'),comparisons:[],indicators:[]},chart=$('query-chart');
 if(!p.period.startsWith('latest')){
  const staged=(chart.getAttribute('data-compare-preset')||'').split('|'),split=staged.indexOf(';',4);
  if(pending&&split>=4&&staged.slice(0,4).join('|')===scope(p)){
   p.comparisons=staged.slice(4,split);p.indicators=staged.slice(split+1);
  }else if(!chart.hidden&&chart.getAttribute('data-comparison-scope')===scope(p)){
   p.comparisons=compareIds.filter(id=>id.startsWith('trend-')).map(id=>$(id)?.value).filter(Boolean);
   p.indicators=compareIds.filter(id=>id.startsWith('indicator-')).map(id=>$(id)?.value).filter(Boolean);
  }
 }
 return validatePreset(p,now);
}
function applyPreset(doc,p,now=new Date(),defer=false){
 p=validatePreset(p,now);
 const $=id=>doc.getElementById(id),event=(id,name)=>$('query-'+id).dispatchEvent(new Event(name,{bubbles:true})),auto=$('query-auto'),checked=auto?.checked;
 const dates=p.period==='custom'?p:periodYears(p.period,now),applied={...p,from:dates.from,to:dates.to};
 if(defer&&auto)auto.checked=false;
 try{
  for(const id of ['economy','indicator']){$('query-'+id+'-search').value='';event(id+'-search','input');$('query-'+id).value=p[id];event(id,'input')}
  $('query-period').value=p.period;event('period','change');event('period','input');
  for(const id of ['from','to']){$('query-'+id).value=dates[id];event(id,'input')}
  $('query-chart').setAttribute('data-compare-preset',[scope(applied),...p.comparisons,';',...p.indicators].join('|'));
 }finally{if(defer&&auto)auto.checked=checked}
 return applied;
}
export {validatePreset,currentPreset,applyPreset,running};
