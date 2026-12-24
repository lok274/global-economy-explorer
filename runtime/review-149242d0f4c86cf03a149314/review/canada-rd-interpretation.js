import {comparisonDOM} from './comparison-ui.js';
import {statusLabel} from './simple-query.js';

const DEFAULT_YEARS=Object.freeze([2024,2025]);
// National totals at current prices, in millions of Canadian dollars. See the
// original table vintages, vectors and extract fingerprints in wdi-snapshots.md.
const SERIES=[
 {label:'研發支出',table:'27-10-0273-01',release:'2026-12-01',values:{2024:59324,2025:59659}},
 {label:'GDP',table:'36-10-0222-01',release:'2026-11-05',values:{2024:3109092,2025:3247208}}
];
const number=new Intl.NumberFormat('zh-Hant',{maximumFractionDigits:5});
const money=new Intl.NumberFormat('zh-Hant');
const points=new Intl.NumberFormat('zh-Hant',{minimumFractionDigits:2,maximumFractionDigits:2,signDisplay:'exceptZero'});
const share=(rd,gdp)=>100*rd/gdp;
const percent=value=>`${number.format(value)}%`;
const pp=value=>`${points.format(value)} 個百分點`;

export function decomposeRdShare(first,last){
 const years=[first,last];
 const missing=years.flatMap(year=>{
  const labels=SERIES.filter(series=>!Object.hasOwn(series.values,year)).map(series=>series.label);
  return labels.length?[`${year} 年的${labels.join('及 ')}`]:[];
 });
 if(missing.length)return {missing};
 const rd=years.map(year=>SERIES[0].values[year]);
 const gdp=years.map(year=>SERIES[1].values[year]);
 const start=share(rd[0],gdp[0]),end=share(rd[1],gdp[1]);
 const rdFirst=share(rd[1],gdp[0]),gdpFirst=share(rd[0],gdp[1]);
 return {rd,gdp,start,end,rdFirst,gdpFirst,rdPoints:((rdFirst-start)+(end-gdpFirst))/2,
  gdpPoints:((gdpFirst-start)+(end-rdFirst))/2};
}

export function markComparisonYears(plot,years=[]){
 for(const mark of plot.querySelectorAll('[data-year]')){
  mark.toggleAttribute('data-rd-comparison',years.includes(Number(mark.dataset.year)));
 }
}

export function renderCanadaRdInterpretation(host,{response,years=DEFAULT_YEARS,plot,reset}){
 const doc=host.ownerDocument,{html,btn,source}=comparisonDOM(doc);
 const [first,last]=years;
 const heading=html('h3',`${first} → ${last} 年`);
 const range=html('p','預設比較 2024–2025 年。使用自訂年份時，按所選起訖年比較。','trend-note');
 host.replaceChildren(heading,range);
 if(first===last){
  host.append(html('p','請選兩個不同的年份，才能比較變化。'));
  markComparisonYears(plot);
 }else{
  markComparisonYears(plot,years);
  const comparison=decomposeRdShare(first,last);
  const entries=years.map(year=>response?.rows.find(row=>row.year===year));
  const cards=html('div','','rd-comparison-cards');
  cards.append(websiteCard(html,source,response,years,entries),officialCard(html,comparison,years));
  host.append(cards);
  if(!comparison.missing){
   const [start,end]=entries.map(row=>row?.value);
   if(Number.isFinite(start)&&Number.isFinite(end)&&(end-start)*(comparison.end-comparison.start)<0){
    host.append(html('p','兩組比重的升跌方向不同。下方拆解使用加拿大統計局原表。','trend-note'));
   }
   host.append(...contributions(html,comparison));
   if(!response||years.every(year=>response.first<=year&&year<=response.last))return;
  }
 }
 const button=btn('explorer-rd-reset','比較 2024–2025 年');
 button.addEventListener('click',()=>reset(DEFAULT_YEARS));
 host.append(button);
}

function websiteCard(html,source,response,years,entries){
 const section=html('section','','rd-comparison-card');
 section.append(html('h4','網站比重'));
 const [first,last]=entries;
 if(Number.isFinite(first?.value)&&Number.isFinite(last?.value)){
  section.append(html('strong',pp(last.value-first.value),'rd-comparison-change'));
 }
 const rows=html('dl','','rd-comparison-years');
 years.forEach((year,index)=>{
  const row=entries[index];
  const value=html('dd',Number.isFinite(row?.value)?`${row.value}%`:'—');
  if(row){
   const edition=row.supplement?`${row.supplement.release} 版 · ${row.supplement.sourceVersion}`:
    response.snapshot?`WDI 更新 ${response.updated} · 快照 ${response.snapshot.slice(0,12)}`:
    `WDI 更新 ${response.updated||'未提供'} · 擷取 ${response.fetchedAt.slice(0,10)}`;
   const note=html('p',`${statusLabel(row)} · ${edition} `,'trend-note');
   const link=source(response,row);
   if(!row.supplement)link.textContent='世界銀行 WDI ↗';
   note.append(link);
   value.append(note);
  }else value.append(html('p',response?'這一年不在圖表範圍內。':'網站比重暫時未能讀取。','trend-note'));
  rows.append(html('dt',`${year} 年`),value);
 });
 section.append(rows);
 return section;
}

function officialCard(html,comparison,[first,last]){
 const section=html('section','','rd-comparison-card');
 section.append(html('h4','加拿大統計局資料重算'));
 if(comparison.missing){
  section.append(html('p',`目前無法重算，尚缺 ${comparison.missing.join('、')} 的已核對資料。`));
  return section;
 }
 const rows=html('dl','','rd-comparison-years');
 rows.append(html('dt',`${first} 年`),html('dd',percent(comparison.start)),
  html('dt',`${last} 年`),html('dd',percent(comparison.end)));
 section.append(html('strong',pp(comparison.end-comparison.start),'rd-comparison-change'),rows);
 const sources=html('ul','','rd-comparison-sources');
 for(const {label,table,release} of SERIES){
  const item=html('li'),link=html('a',`${label}表 ${table} ↗`);
  link.href=`https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=${table.replaceAll('-','')}`;
  link.target='_blank';link.rel='noopener noreferrer';
  item.append(link,html('span',`${release} 發布 · 原表未標資料狀態`));
  sources.append(item);
 }
 section.append(sources);
 return section;
}

function contributions(html,{rd,gdp,start,end,rdFirst,gdpFirst,rdPoints,gdpPoints}){
 const list=html('dl','','rd-contributions');
 list.append(html('dt','研發支出貢獻'),html('dd',pp(rdPoints)),
  html('dt','GDP 貢獻'),html('dd',pp(gdpPoints)),html('dt','比重總變化'),html('dd',pp(end-start)));
 const details=html('details','','rd-recalculation');
 const inputs=html('p',`研發支出 ${money.format(rd[0])} → ${money.format(rd[1])}，GDP ${money.format(gdp[0])} → ${money.format(gdp[1])}。兩項皆為當價，以百萬加元計。`);
 const steps=html('ol');
 steps.append(html('li',`先換研發支出。${percent(start)} → ${money.format(rd[1])} ÷ ${money.format(gdp[0])} × 100 = ${percent(rdFirst)} → ${percent(end)}。第一段差值歸研發支出，第二段歸 GDP。`),
  html('li',`先換 GDP。${percent(start)} → ${money.format(rd[0])} ÷ ${money.format(gdp[1])} × 100 = ${percent(gdpFirst)} → ${percent(end)}。第一段差值歸 GDP，第二段歸研發支出。`));
 details.append(html('summary','覆算步驟'),html('p','比重＝當價研發支出 ÷ 當價 GDP × 100。'),inputs,steps,
  html('p','將每項在兩種順序中的百分點差值取平均。計算使用未四捨五入的比重。'));
 const note=html('p','兩項貢獻是比重的算術拆解。若要解釋支出為何改變，可再核對各部門的研發支出。','trend-note');
 return [html('h4','官方重算的百分點貢獻'),list,note,details];
}
