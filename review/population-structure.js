import {comparisonBar} from './chart-presentation.js';
import {comparisonDOM} from './comparison-ui.js';
import {commonYears} from './indicator-model.js';

export const AGE_BANDS=[
 ['SP.POP.0014.TO.ZS','0–14 歲'],
 ['SP.POP.1564.TO.ZS','15–64 歲'],
 ['SP.POP.65UP.TO.ZS','65 歲及以上']
];
export const AGE_CODES=AGE_BANDS.map(([code])=>code);
const percent=new Intl.NumberFormat('zh-Hant',{maximumFractionDigits:2});

export function renderPopulationStructure(host,series){
 const {html,svg,select,source}=comparisonDOM(host.ownerDocument);
 const byCode=new Map(series.map(result=>[result.indicator,result]));
 const bands=AGE_CODES.map(code=>byCode.get(code));
 const validSeries=bands.map(result=>({...result,rows:result.rows.filter(row=>Number.isFinite(row.value)&&row.value>=0&&row.value<=100)}));
 const years=commonYears(validSeries).reverse();
 if(!years.length){
  host.replaceChildren(html('p','所選範圍沒有三組皆有非預測值的共同年份。'));
  return;
 }
 const year=select('population-structure-year','共同年份',years.map(value=>[String(value),value+' 年']));
 year.s.value=String(years[0]);
 const list=html('ul'),sources=html('details');
 sources.append(html('summary','年齡組原始來源'));
 for(const [code,label] of AGE_BANDS){
  const row=html('p',label+' · ');
  row.append(source(byCode.get(code)));sources.append(row);
 }
 host.replaceChildren(year.l,html('p','各組佔同年總人口的比例（%）。每列長條以 100% 為滿格。','trend-note'),list,sources);
 function draw(){
  list.replaceChildren(...AGE_BANDS.map(([code,label])=>{
   const {value}=byCode.get(code).rows.find(row=>row.year===Number(year.s.value));
   const item=html('li'),text=html('strong',label+' · '+percent.format(value)+'%');
   text.title=String(value)+'%';
   item.append(text,comparisonBar(svg,0,value/100,{width:260,isZero:value===0}));
   return item;
  }));
 }
 year.s.addEventListener('change',draw);
 draw();
}
