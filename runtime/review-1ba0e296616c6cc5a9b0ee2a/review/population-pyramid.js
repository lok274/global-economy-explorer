import {ECONOMIES} from './simple-query.js';
import {comparisonDOM} from './comparison-ui.js';
import {readBounded} from './query-transport.js';

const FIRST=1950,LAST_ESTIMATE=2023,LAST=2100;
const AGES=[...Array.from({length:20},(_,index)=>5*index+'-'+(5*index+4)),'100+'];
const count=new Intl.NumberFormat('zh-HK');
const compact=new Intl.NumberFormat('zh-HK',{notation:'compact',maximumSignificantDigits:3});
const percent=new Intl.NumberFormat('zh-HK',{style:'percent',maximumFractionDigits:2});
const colours=['#155868','#946031'];
const readers=new Map();

async function readJson(base,file,limit,mode='default'){
 const response=await fetch(new URL(file,base),{credentials:'omit',redirect:'error',cache:mode,signal:AbortSignal.timeout(12000)});
 if(!response.ok)throw Error('未有可用的人口快照');
 return readBounded(response,limit);
}

function reader(base){
 let pointer;
 const shards=new Map();
 return async economy=>{
  if(!Object.hasOwn(ECONOMIES,economy))throw Error('經濟體不在快照範圍');
  const metadata=await (pointer??=readJson(base,'population-source.json',4096,'no-cache').then(value=>{
   if(value?.schema!==1||value.edition!=='WPP 2024'||value.togoUpdate!=='2026-01-19'||
      value.first!==FIRST||value.lastEstimate!==LAST_ESTIMATE||value.last!==LAST||
      value.economies!==Object.keys(ECONOMIES).length||typeof value.version!=='string'||
      !/^[a-f0-9]{64}$/.test(value.version)||JSON.stringify(value.ageGroups)!==JSON.stringify(AGES)){
    throw Error('人口快照版本不符');
   }
   return value;
  }).catch(error=>{pointer=undefined;throw error}));
  let pending=shards.get(economy);
  if(!pending){
   pending=readJson(base,'population-snapshots/'+metadata.version+'/'+economy+'.json',96*1024).then(shard=>{
    if(shard?.schema!==1||shard.economy!==economy||!Array.isArray(shard.years)||shard.years.length!==LAST-FIRST+1||
       shard.years.some(row=>!Array.isArray(row)||row.length!==AGES.length*2||
        row.some(value=>!Number.isSafeInteger(value)||value<0||value>20_000_000_000))){
     throw Error('人口分片資料不齊全');
    }
    return {metadata,years:shard.years};
   }).catch(error=>{if(shards.get(economy)===pending)shards.delete(economy);throw error});
  }
  shards.delete(economy);shards.set(economy,pending);
  if(shards.size>32)shards.delete(shards.keys().next().value);
  return pending;
 };
}

function yearsBetween(first,last){
 return Array.from({length:last-first+1},(_,index)=>[String(last-index),last-index+' 年']);
}

export function ageStructure(v){
 const sum=a=>a.reduce((n,x)=>n+x,0);
 const young=sum(v.slice(0,6)),work=sum(v.slice(6,26)),older=sum(v.slice(26)),total=young+work+older;
 return {young,work,older,total,ratio:work?(young+older)*100/work:null};
}

export async function loadPopulationPyramid(doc,economy){
 const base=doc.baseURI;
 if(!readers.has(base))readers.set(base,reader(base));
 const {metadata,years}=await readers.get(base)(economy);
 const {html,svg,select}=comparisonDOM(doc);
 const fragment=doc.createDocumentFragment();
 const heading=html('h3'),controls=html('div','','explorer-fields'),plot=html('div','','explorer-plot');
 const type=select('population-pyramid-period','資料類型',[['estimate','聯合國估計'],['projection','聯合國中位推算']]);
 const year=select('population-pyramid-year','年份',yearsBetween(FIRST,LAST_ESTIMATE));
 const unit=select('population-pyramid-unit','顯示單位',[['people','人數'],['percent','佔同年總人口']]);
 heading.id='population-pyramid-heading';heading.setAttribute('aria-live','polite');
 year.s.value=String(LAST_ESTIMATE);
 controls.append(type.l,year.l,unit.l);
 const details=html('details'),table=html('table'),caption=html('caption'),thead=html('thead'),tr=html('tr'),tbody=html('tbody');
 Object.assign(table.style,{minWidth:'0',tableLayout:'fixed',overflowWrap:'anywhere'});
 for(const title of ['年齡組','男性','女性']){
  const th=html('th',title);th.scope='col';tr.append(th);
 }
 thead.append(tr);table.append(caption,thead,tbody);details.append(html('summary','查看年齡組數值'),table);
 const source=html('a','聯合國人口司 WPP 2024 ↗'),license=html('a','CC BY 3.0 IGO ↗');
 source.href='https://population.un.org/wpp/';license.href='https://creativecommons.org/licenses/by/3.0/igo/';
 const credit=html('p','','trend-note');
 credit.append(source,doc.createTextNode(' · 年中人口 · 快照 '+metadata.version.slice(0,12)+' · '),license);
 if(economy==='EUU')credit.append(doc.createTextNode(' · 聯合國歐盟 27 國合計'));
 if(economy==='TGO'){
  const correction=html('a','多哥 '+metadata.togoUpdate+' 修訂 ↗');
  correction.href='https://population.un.org/wpp/assets/Files/WPP2024_Release-Note-rev1.pdf';
  credit.append(doc.createTextNode(' · '),correction);
 }
 const insight=html('p','','trend-note');
 fragment.append(heading,controls,insight,plot,details,credit);

 function draw(){
  const y=Number(year.s.value),values=years[y-FIRST];
  const {young,work,older,total:all,ratio}=ageStructure(values);
  const start=Math.max(y-10,y>LAST_ESTIMATE?LAST_ESTIMATE+1:FIRST),prior=ageStructure(years[start-FIRST]);
  insight.textContent='總人口 '+count.format(all)+'。0–14、15–64、65 歲以上各佔 '+
   [young,work,older].map(n=>all?percent.format(n/all):'—').join('、')+'。每百名 15–64 歲人口對應的少兒及長者人數 '+
   (ratio===null?'—':ratio.toFixed(1))+'。';
  if(start<y&&all&&prior.total)insight.textContent+='較 '+start+' 年，65 歲以上佔比變化 '+((older/all-prior.older/prior.total)*100).toFixed(2)+' 個百分點。';
  const shares=unit.s.value==='percent';
  const format=value=>shares?(all?percent.format(value/all):'—'):count.format(value);
  const label=type.s.value==='estimate'?'聯合國估計':'聯合國中位推算';
  heading.textContent=(economy==='EUU'?'歐盟（EU-27）':ECONOMIES[economy])+' · '+year.s.value+' 年 · '+label;
  caption.textContent=heading.textContent+' · '+(shares?'佔同年總人口':'人');
  const graph=svg('svg',{viewBox:'0 0 360 512',role:'img','aria-label':caption.textContent+'，男性在左、女性在右，數值見年齡組表'});
  const max=Math.max(1,...values);
  const text=(x,y,value,fill='#324658',size=14)=>svg('text',{x,y,fill,'font-size':size,'text-anchor':'middle'},value);
  graph.append(text(80,20,'男性',colours[0]),text(280,20,'女性',colours[1]));
  for(const x of [158,202])graph.append(svg('line',{x1:x,x2:x,y1:32,y2:482,stroke:'#8496a5'}));
  const tableRows=[];
  for(let index=AGES.length-1;index>=0;index--){
   const age=AGES[index].replace('-','–'),male=values[index*2],female=values[index*2+1],y=38+(AGES.length-1-index)*21;
   const left=140*male/max,right=140*female/max;
   for(const [x,width,colour] of [[158-left,left,colours[0]],[202,right,colours[1]]]){
    graph.append(svg('rect',{x,y,width,height:15,fill:colour}));
   }
   graph.append(text(180,y+12,age,'#324658',12));
   const row=html('tr'),key=html('th',age);key.scope='row';
   row.append(key,html('td',format(male)),html('td',format(female)));tableRows.push(row);
  }
  const outer=shares?(all?percent.format(max/all):'—'):compact.format(max);
  graph.append(text(26,502,outer,'#324658',12),text(180,502,'0','#324658',12),text(334,502,outer,'#324658',12));
  tbody.replaceChildren(...tableRows);plot.replaceChildren(graph);
 }
 type.s.addEventListener('change',()=>{
  const projection=type.s.value==='projection';
  const options=yearsBetween(projection?LAST_ESTIMATE+1:FIRST,projection?LAST:LAST_ESTIMATE);
  year.s.replaceChildren(...options.map(([value,name])=>{const option=html('option',name);option.value=value;return option}));
  year.s.value=String(projection?LAST_ESTIMATE+1:LAST_ESTIMATE);
  draw();
 });
 year.s.addEventListener('change',draw);unit.s.addEventListener('change',draw);
 draw();
 return fragment;
}
