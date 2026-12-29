import {comparisonDOM} from './comparison-ui.js';
import {statusLabel} from './simple-query.js';

import {ratioChange,observed,latestPair,markComparisonYears} from './change-model.js';
import {RD_TABLES} from './rd-tables.js';
export {RD_TABLES};

const number=new Intl.NumberFormat('zh-Hant',{maximumFractionDigits:5});
const money=new Intl.NumberFormat('zh-Hant',{maximumFractionDigits:4});
const points=new Intl.NumberFormat('zh-Hant',{minimumFractionDigits:2,maximumFractionDigits:2,signDisplay:'exceptZero'});
const percent=value=>`${number.format(value)}%`;
const smallPoints=new Intl.NumberFormat('zh-Hant',{maximumFractionDigits:5,signDisplay:'exceptZero'});
const pp=(value,precise=false)=>precise||Math.abs(value)<0.005?`${smallPoints.format(value)} 個百分點`:`${points.format(value)} 個百分點`;

export function decomposeRdShare(first,last,economy='CAN'){
 const rows=RD_TABLES[economy]?.rows;
 const years=[first,last];
 const missing=years.filter(year=>!rows?.[year]).map(year=>`${year} 年的研發支出及 GDP`);
 if(missing.length)return {missing};
 const rd=years.map(year=>rows[year][0]);
 const gdp=years.map(year=>rows[year][1]);
 const {start,end,topFirst,bottomFirst,numerator,denominator}=ratioChange(rd,gdp,100);
 return {rd,gdp,start,end,rdFirst:topFirst,gdpFirst:bottomFirst,rdPoints:numerator,gdpPoints:denominator};
}

export function rdPair(table,response){
 return latestPair((response?.rows||[]).filter(row=>observed(row)&&table.rows[row.year]).map(row=>row.year));
}

export function renderRdInterpretation(host,{economy,response,years,plot,reset}){
 const table=RD_TABLES[economy],{rows}=table;
 const auto=rdPair(table,response),custom=!!years;
 const defaults=auto||table.defaults;
 years??=defaults;
 const doc=host.ownerDocument,{html,btn,source}=comparisonDOM(doc);
 const [first,last]=years;
 const heading=html('h3',`${first} → ${last} 年`);
 const range=html('p',`${custom?'按自訂起訖年比較。':auto?'自動選取兩欄都有數值的最近連續兩年。':'範圍內沒有完整連續兩年，先列出已核對的官方年份。'}已核對原表涵蓋 ${Object.keys(rows)[0]}–${Object.keys(rows).at(-1)} 年。`,'trend-note');
 host.replaceChildren(heading,range);
 if(first===last){
  host.append(html('p','請選兩個不同的年份，才能比較變化。'));
  markComparisonYears(plot);
 }else{
  markComparisonYears(plot,years);
  const comparison=decomposeRdShare(first,last,economy);
  const entries=years.map(year=>response?.rows.find(row=>row.year===year));
  const precise=economy!=='CAN';
  const cards=html('div','','trend-toolbar');
  cards.append(websiteCard(html,source,response,years,entries,precise),officialCard(html,comparison,years,table,precise));
  host.append(cards);
  if(!comparison.missing){
   const [start,end]=entries.map(row=>observed(row)?row.value:null);
   if(Number.isFinite(start)&&Number.isFinite(end)&&(end-start)*(comparison.end-comparison.start)<0){
    host.append(html('p','兩組比重的升跌方向不同。下方拆解使用官方原表。','trend-note'));
   }
   host.append(...contributions(html,comparison,table.unit,precise));
   const latest=latestPair(Object.keys(rows).map(Number))?.[1];
   if(first===defaults[0]&&last===defaults[1]&&last<latest){
    const more=btn('explorer-rd-latest',`比較官方資料 ${latest-1}–${latest} 年`);
    more.addEventListener('click',()=>reset([latest-1,latest]));
    host.append(more);
   }
   if(!custom&&(!response||years.every(year=>response.first<=year&&year<=response.last)))return;
  }
 }
 const fixed=Object.keys(rows).length===2;
 if(custom&&fixed&&first===defaults[0]&&last===defaults[1])return;
 const restore=custom&&!fixed?null:defaults;
 const button=btn('explorer-rd-reset',restore?`比較 ${restore.join('–')} 年`:'返回自動比較');
 button.addEventListener('click',()=>reset(restore));
 host.append(button);
}

function websiteCard(html,source,response,years,entries,precise){
 const section=html('section','','rd-comparison-card indicator-series explorer-metric');
 section.append(html('h4','網站比重'));
 const [first,last]=entries;
 if(observed(first)&&observed(last)){
  section.append(html('strong',pp(last.value-first.value,precise)));
 }
 years.forEach((year,index)=>{
  const row=entries[index];
  const value=html('div',`${year} 年 · ${Number.isFinite(row?.value)?row.value+'%':'—'}`);
  if(row&&!Number.isFinite(row.value)){
   value.append(html('p','網站此年缺值，官方重算獨立列示。','trend-note'));
  }else if(row){
   if(row.status==='F')value.append(html('p','預測值不納入網站變化計算。','trend-note'));
   const edition=row.supplement?`${row.supplement.release} 版 · ${row.supplement.sourceVersion}`:
    response.snapshot?`WDI 更新 ${response.updated} · 快照 ${response.snapshot.slice(0,12)}`:
    `WDI 更新 ${response.updated||'未提供'} · 擷取 ${response.fetchedAt.slice(0,10)}`;
   const note=html('p',`${statusLabel(row)} · ${edition} `,'trend-note');
   const link=source(response,row);
   if(!row.supplement)link.textContent='世界銀行 WDI ↗';
   note.append(link);
   value.append(note);
  }else value.append(html('p',response?'這一年不在圖表範圍內。':'網站比重暫時未能讀取。','trend-note'));
  section.append(value);
 });
 return section;
}

function officialCard(html,comparison,[first,last],table,precise){
 const section=html('section','','rd-comparison-card indicator-series explorer-metric');
 section.append(html('h4',table.agency+'資料重算'));
 if(comparison.missing){
  section.append(html('p',`目前無法重算，尚缺 ${comparison.missing.join('、')} 的已核對資料。`));
  return section;
 }
 section.append(html('strong',pp(comparison.end-comparison.start,precise)),
  html('div',`${first} 年 · ${percent(comparison.start)}`),html('div',`${last} 年 · ${percent(comparison.end)}`));
 for(const year of [first,last]){
  section.append(html('p',`${year} 年 · ${table.rows[year][2]||'原表未標資料狀態'}`,'trend-note'));
 }
 if(table.note)section.append(html('p',table.note,'trend-note'));
 const sources=html('ul');
 for(const [label,url] of table.sources){
  const item=html('li'),link=html('a',label+' ↗');
  link.href=url;link.target='_blank';link.rel='noopener noreferrer';
  item.append(link);
  sources.append(item);
 }
 section.append(sources);
 return section;
}

function contributions(html,{rd,gdp,start,end,rdFirst,gdpFirst,rdPoints,gdpPoints},unit,precise){
 const list=html('ul','','rd-contributions');
 for(const [label,value] of [['研發支出貢獻',rdPoints],['GDP 貢獻',gdpPoints],['比重總變化',end-start]]){
  const item=html('li',`${label} · `);item.append(html('b',pp(value,precise)));list.append(item);
 }
 const details=html('details','','rd-recalculation explorer-settings');
 const inputs=html('p',`研發支出 ${money.format(rd[0])} → ${money.format(rd[1])}，GDP ${money.format(gdp[0])} → ${money.format(gdp[1])}。兩項皆為當價，以${unit}計。`);
 const steps=html('ol');
 steps.append(html('li',`先換研發支出。${percent(start)} → ${money.format(rd[1])} ÷ ${money.format(gdp[0])} × 100 = ${percent(rdFirst)} → ${percent(end)}。第一段差值歸研發支出，第二段歸 GDP。`),
  html('li',`先換 GDP。${percent(start)} → ${money.format(rd[0])} ÷ ${money.format(gdp[1])} × 100 = ${percent(gdpFirst)} → ${percent(end)}。第一段差值歸 GDP，第二段歸研發支出。`));
 details.append(html('summary','覆算步驟'),html('p','比重＝當價研發支出 ÷ 當價 GDP × 100。'),inputs,steps,
  html('p','將每項在兩種順序中的百分點差值取平均。計算使用未四捨五入的比重。'));
 const note=html('p','兩項貢獻是比重的算術拆解，顯示值經四捨五入後相加可能略有差異。若要解釋支出為何改變，可再核對各部門的研發支出。','trend-note');
 return [html('h4','官方重算的百分點貢獻'),list,note,details];
}
