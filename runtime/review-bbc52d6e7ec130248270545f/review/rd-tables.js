const euroSources=[
 ['Eurostat 研發總額及比重 · 2026-12-07','https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/rd_e_gerdtot?lang=en&sectperf=TOTAL&unit=MIO_NAC&unit=PC_GDP&sinceTimePeriod=1996'],
 ['Eurostat 當價 GDP · 2026-12-23','https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/nama_10_gdp?lang=en&na_item=B1GQ&unit=CP_MNAC&sinceTimePeriod=1996']
];
const provisional='研發為暫定值',both='研發及 GDP 均為暫定值';
function euro(unit,rows){
 return {agency:'歐盟統計局 Eurostat',unit:'百萬'+unit,defaults:[2023,2024],sources:euroSources,rows,
  note:'全國各部門境內研發支出及當價 GDP。Eurostat 的修訂時間可能與網站資料不同。'};
}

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
 },
 MDA:{
  agency:'摩爾多瓦國家統計局',unit:'百萬摩爾多瓦列伊',defaults:[2024,2025],
  note:'統計局的研發調查不含德涅斯特河左岸地區及本德爾市。GDP 採年鑑整百萬數值。',
  sources:[
   ['研發活動 2025 表 5 · 2026 年發布','https://statistica.gov.md/index.php/ro/activitatea-de-cercetare-dezvoltare-in-anul-2025-9454_62421.html'],
   ['GDP 統計年鑑 2026 表 13.20','https://statistica.gov.md/files/files/publicatii_electronice/Anuar_Statistic/2026/13_AS.pdf#page=26']
  ],
  rows:{2024:[699.1,323932],2025:[825.6,353521,'GDP 為第二次估算，尚可修訂']}
 },
 ESP:euro('歐元',{
  2022:[19324.755,1375863.0],
  2023:[22379.154,1496277.0],
  2024:[23937.928,1598588.0,'GDP 為暫定值'],
  2025:[25321.276,1690012.0,both]
 }),
 FIN:euro('歐元',{
  2022:[7936.14,265669.0],
  2023:[8439.339,272735.0],
  2024:[8892.565,276317.0],
  2025:[9358.579,281714.0,provisional]
 }),
 FRA:euro('歐元',{
  2022:[58933.996,2653997.2],
  2023:[61481.967,2833826.4],
  2024:[64128.639,2935236.2,'GDP 為暫定值'],
  2025:[65475.161,2991055.9,both]
 }),
 ITA:euro('歐元',{
  2022:[27286.216,1998269.1],
  2023:[29399.402,2141760.8],
  2024:[31043.211,2210594.7],
  2025:[31070.839,2265002.5,provisional]
 }),
 POL:euro('波蘭茲羅提',{
  2022:[44702.389,3100850.0],
  2023:[53115.94,3415274.0],
  2024:[51478.081,3669531.0],
  2025:[58763.271,3915394.0,provisional]
 }),
 PRT:euro('歐元',{
  2022:[4124.124,243957.1],
  2023:[4541.044,270352.6],
  2024:[5020.167,291152.8],
  2025:[5584.095,308538.2,both]
 }),
 CZE:euro('捷克克朗',{
  2022:[133305.05,7049872.0],
  2023:[139699.996,7659655.0],
  2024:[146813.659,8069326.0],
  2025:[158847.86,8573124.0,provisional]
 }),
 SVN:euro('歐元',{
  2022:[1195.083,56901.5],
  2023:[1364.626,64118.9],
  2024:[1439.402,67477.8],
  2025:[1687.91,71170.7,provisional]
 }),
 EST:euro('歐元',{
  2022:[641.737,36442.8],
  2023:[702.188,38157.9],
  2024:[791.064,39883.0],
  2025:[869.379,41874.8,provisional]
 }),
 GRC:euro('歐元',{
  2022:[3070.304,207019.9],
  2023:[3365.119,225057.5],
  2024:[3621.364,237705.8,'GDP 為暫定值'],
  2025:[4063.405,249725.6,both]
 }),
 ROU:euro('羅馬尼亞列伊',{
  2022:[6429.5,1378461.4],
  2023:[8288.54,1587956.5],
  2024:[8079.813,1767517.1],
  2025:[10076.25,1929930.0,both]
 }),
 SVK:euro('歐元',{
  2022:[1074.996,110098.6],
  2023:[1279.922,124140.8],
  2024:[1278.787,132031.6],
  2025:[1455.39,138735.1,provisional]
 }),
 LVA:euro('歐元',{
  2022:[293.201,36016.8],
  2023:[324.271,39474.9],
  2024:[382.982,41108.0],
  2025:[436.234,43648.5,provisional]
 }),
 SWE:euro('瑞典克朗',{
  2022:[203662.962,5816415.0],
  2023:[223623.52,6143187.0],
  2024:[227512.591,6443039.0]
 })
};
