import {comparisonDOM} from './comparison-ui.js';
import {statusLabel} from './simple-query.js';

// All-sector GERD and GDP in current local prices. Fixed editions and units
// are documented in docs/wdi-snapshots.md. Never use these to fill website gaps.
// Each annual tuple is [GERD, GDP, optional status].
export const RD_TABLES={
 CAN:{
  agency:'加拿大統計局',unit:'百萬加元',defaults:[2024,2025],
  sources:[
   ['研發支出表 27-10-0273-01 · 2026-12-01','https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=2710027301'],
   ['GDP 表 36-10-0222-01 · 2026-11-05','https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=3610022201']
  ],
  rows:{2024:[59324,3109092],2025:[59659,3247208]}
 },
 HKG:{
  agency:'香港政府統計處',unit:'百萬港元',defaults:[2023,2024],
  note:'2018 年起計入研發設施的隱含使用成本。',
  sources:[
   ["研發 710-86001 · 2026-12-23 更新目錄","https://www.censtatd.gov.hk/api/get.php?id=710-86001&lang=en&full_series=1"],
   ["GDP 310-31001 · 2026 年 11 月版","https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1"]
  ],
  rows:{
   2018:[24478.4,2835429],
   2019:[26332.6,2845022],
   2020:[26553.6,2675793],
   2021:[27826.9,2867973],
   2022:[30138.4,2808922],
   2023:[33006,2981210],
   2024:[35771.9,3186526,"GDP 已修訂，比重仍可修訂"],
   2025:[37586.2,3329843,"GDP 已修訂，比重仍可修訂"]
  }
 },
 CHN:{
  agency:'中國國家統計局',unit:'億元人民幣',defaults:[2023,2024],
  note:'年鑑已按更新後的 GDP 修訂研發比重。',
  sources:[
   ["研發《中國統計年鑑 2026》表 20-1","https://www.stats.gov.cn/sj/ndsj/2026/html/E20-01.jpg"],
   ["GDP 2026 年鑑表 3-1","https://www.stats.gov.cn/sj/ndsj/2026/html/E03-01.jpg"]
  ],
  rows:{
   2021:[27956.3,1173823],
   2022:[30782.9,1234029.4],
   2023:[33357.1,1294271.7],
   2024:[36326.8,1348066.2],
   2025:[39288.2,1401879.2]
  }
 },
 KAZ:{
  agency:'哈薩克國家統計局',unit:'百萬堅戈',defaults:[2024,2025],
  note:'GDP 採用當價生產法全年總額。',
  sources:[
   ["研發 68803 · 2026-04-01","https://stat.gov.kz/api/iblock/element/68803/file/en/"],
   ["GDP 44207 · 2026-11-17","https://stat.gov.kz/api/iblock/element/44207/file/en/"],
   ["公布比重 68808 · 2026-04-01","https://stat.gov.kz/api/iblock/element/68808/file/en/"]
  ],
  rows:{
   2018:[72224.552,61819536.4],
   2019:[82333.1021,69532626.5],
   2020:[89028.7301,70649033.2],
   2021:[109332.7239,83951587.9],
   2022:[121560.0957,103765518.2],
   2023:[172585.9,119442289.7],
   2024:[219669.8,136693318.3],
   2025:[261491.7441,159608552.9,"4 月公布比重採用暫定 GDP，覆算採用 11 月版全年 GDP"]
  }
 },
 AZE:{
  agency:'阿塞拜疆國家統計委員會',unit:'百萬馬納特',defaults:[2024,2025],
  note:'研發總額包括經常及資本支出，原表以千馬納特列示。',
  sources:[
   ["研發表 2.6.3 · 2026-12-26 擷取","https://www.stat.gov.az/source/education/en/002_6.3en.xls"],
   ["GDP 表 27 · 2026-12-26 擷取","https://www.stat.gov.az/source/system_nat_accounts/en/027en.xls"]
  ],
  rows:{
   2018:[147.4683,80092.0],
   2019:[163.8904,81896.2],
   2020:[162.4525,72578.1],
   2021:[194.1973,93203.2],
   2022:[202.6769,133972.7],
   2023:[223.6395,123128.4],
   2024:[262.5204,126524.2],
   2025:[299.7542,129094.0,"GDP 為初步值，研發未標狀態"]
  }
 },
 SGP:{
  agency:'新加坡統計局 SingStat',unit:'百萬新加坡元',defaults:[2022,2023],
  note:'研發來自 A*STAR 全國調查，GDP 採當年市價。',
  sources:[
   ["研發 M081331 · 2026-11-24","https://tablebuilder.singstat.gov.sg/api/table/tabledata/M081331"],
   ["GDP M015731 · 2026-02-10","https://tablebuilder.singstat.gov.sg/api/table/tabledata/M015731"],
   ["比重 M085891 · 2026-11-23","https://tablebuilder.singstat.gov.sg/api/table/tabledata/M085891"]
  ],
  rows:{
   2018:[9198.76,509830.4],
   2019:[9690.45,514052.1],
   2020:[10405.17,484602.0],
   2021:[11415.39,592625.0],
   2022:[12718.51,708983.0],
   2023:[13845.14,686398.0],
   2024:[15025.42,765497.5]
  }
 },
 DEU:{
  agency:'德國聯邦統計局',unit:'百萬歐元',defaults:[2023,2024],
  note:'2023 年起企業部門改用統計企業作呈報單位。GDP 原表以十億歐元列示。',
  sources:[
   ["研發部門總表 · 2026-03-27","https://www.destatis.de/EN/Themes/Society-Environment/Education-Research-Culture/Research-Development/Tables/research-development-sectors.html"],
   ["GDP 81000-117 · 2026-11-25","https://www.destatis.de/DE/Themen/Wirtschaft/Volkswirtschaftliche-Gesamtrechnungen-Inlandsprodukt/Publikationen/Downloads-Inlandsprodukt/statistischer-bericht-2180120.xlsx?__blob=publicationFile&v=32"]
  ],
  rows:{
   2023:[132008,4254930.0],
   2024:[137060,4386940.0]
  }
 }
};
const number=new Intl.NumberFormat('zh-Hant',{maximumFractionDigits:5});
const money=new Intl.NumberFormat('zh-Hant',{maximumFractionDigits:4});
const points=new Intl.NumberFormat('zh-Hant',{minimumFractionDigits:2,maximumFractionDigits:2,signDisplay:'exceptZero'});
const share=(rd,gdp)=>100*rd/gdp;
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

export function renderRdInterpretation(host,{economy,response,years,plot,reset}){
 const table=RD_TABLES[economy],{defaults,rows}=table;
 years??=defaults;
 const doc=host.ownerDocument,{html,btn,source}=comparisonDOM(doc);
 const [first,last]=years;
 const heading=html('h3',`${first} → ${last} 年`);
 const range=html('p',`預設比較 ${defaults.join('–')} 年。已核對原表涵蓋 ${Object.keys(rows)[0]}–${Object.keys(rows).at(-1)} 年。自訂時按起訖年比較。`,'trend-note');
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
   const [start,end]=entries.map(row=>row?.value);
   if(Number.isFinite(start)&&Number.isFinite(end)&&(end-start)*(comparison.end-comparison.start)<0){
    host.append(html('p','兩組比重的升跌方向不同。下方拆解使用當地官方原表。','trend-note'));
   }
   host.append(...contributions(html,comparison,table.unit,precise));
   const latest=Number(Object.keys(rows).at(-1));
   if(first===defaults[0]&&last===defaults[1]&&last<latest){
    const more=btn('explorer-rd-latest',`比較官方資料 ${latest-1}–${latest} 年`);
    more.addEventListener('click',()=>reset([latest-1,latest]));
    host.append(more);
   }
   if(first===defaults[0]&&last===defaults[1]&&(!response||years.every(year=>response.first<=year&&year<=response.last)))return;
  }
 }
 const button=btn('explorer-rd-reset',`比較 ${defaults.join('–')} 年`);
 button.addEventListener('click',()=>reset(defaults));
 host.append(button);
}

function websiteCard(html,source,response,years,entries,precise){
 const section=html('section','','rd-comparison-card indicator-series explorer-metric');
 section.append(html('h4','網站比重'));
 const [first,last]=entries;
 if(Number.isFinite(first?.value)&&Number.isFinite(last?.value)){
  section.append(html('strong',pp(last.value-first.value,precise)));
 }
 years.forEach((year,index)=>{
  const row=entries[index];
  const value=html('div',`${year} 年 · ${Number.isFinite(row?.value)?row.value+'%':'—'}`);
  if(row&&!Number.isFinite(row.value)){
   value.append(html('p','網站此年缺值，官方重算獨立列示。','trend-note'));
  }else if(row){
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
