import {ECONOMIES} from './simple-query.js';
import {LOCATIONS} from './economy-map-data.js';
import {comparisonDOM} from './comparison-ui.js';
import {readBounded} from './query-transport.js';

const areaNumber=new Intl.NumberFormat('zh-Hant',{maximumFractionDigits:2});

function validateLandArea(dataset){
 const codes=Object.keys(LOCATIONS).sort();
 const {economies,years,version,updated}=dataset;
 if(!/^[a-f0-9]{64}$/.test(version)||!/^\d{4}-\d{2}-\d{2}$/.test(updated)||JSON.stringify(codes)!==JSON.stringify(economies)||
    !years||Object.entries(years).some(([year,values])=>!/^\d{4}$/.test(year)||Number(year)<1960||!Array.isArray(values)||values.length!==codes.length||
    values.some(value=>value!==null&&(!Number.isFinite(value)||value<0))))throw Error('土地面積快照格式不符');
 return dataset;
}

export async function mountLandArea(panel,markers,redraw){
 const doc=panel.ownerDocument,{html,svg,select}=comparisonDOM(doc);
 const response=await fetch(new URL('wdi-land-area.json',doc.baseURI),{
  credentials:'omit',redirect:'error',signal:AbortSignal.timeout(12000)
 });
 if(!response.ok)throw Error('土地面積快照未能載入');
 const {economies,years,updated}=validateLandArea(await readBounded(response,256*1024));
 const available=Object.keys(years).sort((a,b)=>Number(b)-Number(a));
 if(!available.length)throw Error('土地面積快照沒有可用年份');
 const index=new Map(economies.map((code,i)=>[code,i]));
 const coverage=values=>values.filter(value=>value!==null).length;
 const defaults=available.reduce((best,year)=>coverage(years[year])>coverage(years[best])?year:best,available[0]);
 const year=select('map-land-year','土地面積年份',available.map(value=>[value,value+' 年']));
 const selected=html('p','','map-selection'),notice=html('p','','trend-note');
 selected.setAttribute('aria-live','polite');
 const source=html('a','世界銀行 WDI ↗');
 source.href='https://data.worldbank.org/indicator/AG.LND.TOTL.K2';source.target='_blank';source.rel='noopener noreferrer';
 const provenance=html('p','WDI 更新 '+updated+'。','trend-note');
 provenance.append(source);
 const circles=svg('g',{'aria-hidden':'true','pointer-events':'none','data-land-area-layer':''});
 markers.before(circles);
 panel.replaceChildren(year.l,notice,selected,provenance);
 year.s.value=defaults;
 year.s.addEventListener('change',redraw);

 return (points,units,active)=>{
  if(panel.hidden){circles.replaceChildren();return}
  const values=years[year.s.value],count=coverage(values),maximum=Math.max(1,...values);
  notice.textContent='圓面積與土地面積成正比（平方公里） · '+count+' / '+economies.length+' 個地圖經濟體有值。';
  const value=values[index.get(active)];
  selected.textContent=active?ECONOMIES[active]+' · '+(value==null?'該年無可繪製資料':areaNumber.format(value)+' 平方公里'):'點選經濟體可查看同年原值。';
  selected.title=value==null?'':String(value)+' 平方公里';
  circles.replaceChildren(...points.flatMap(([code,[x,y]])=>{
   const value=values[index.get(code)];
   if(!(value>0))return [];
   return [svg('circle',{cx:x,cy:y,r:24*Math.sqrt(value/maximum)/units,fill:'#a94c15','fill-opacity':.33,
    stroke:'#81421d','stroke-opacity':.8,'vector-effect':'non-scaling-stroke','data-land-area-code':code})];
  }));
 };
}
