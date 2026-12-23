const API='https://api.worldbank.org/v2/';
const ECONOMY_GROUPS=[
['東亞及東南亞',`HKG|香港|Hong Kong SAR, China Hong Kong
CHN|中國內地|China
JPN|日本|Japan
KOR|南韓|Korea, Rep. South Korea
SGP|新加坡|Singapore
MYS|馬來西亞|Malaysia
IDN|印尼|Indonesia
THA|泰國|Thailand
PHL|菲律賓|Philippines
VNM|越南|Viet Nam Vietnam
KHM|柬埔寨|Cambodia
MNG|蒙古|Mongolia
LAO|老撾|Lao PDR Laos
MMR|緬甸|Myanmar
BRN|汶萊|Brunei Darussalam
MAC|澳門|Macao SAR, China Macau
TLS|東帝汶|Timor-Leste
PRK|北韓|Korea, Dem. People's Rep. North Korea`],
['南亞及中亞',`IND|印度|India
BGD|孟加拉|Bangladesh
PAK|巴基斯坦|Pakistan
LKA|斯里蘭卡|Sri Lanka
NPL|尼泊爾|Nepal
KAZ|哈薩克|Kazakhstan
UZB|烏茲別克|Uzbekistan
BTN|不丹|Bhutan
MDV|馬爾代夫|Maldives
AFG|阿富汗|Afghanistan
KGZ|吉爾吉斯|Kyrgyz Republic
TJK|塔吉克|Tajikistan
TKM|土庫曼|Turkmenistan`],
['大洋洲',`AUS|澳洲|Australia
NZL|新西蘭|New Zealand
FJI|斐濟|Fiji
PNG|巴布亞新幾內亞|Papua New Guinea
WSM|薩摩亞|Samoa
TON|湯加|Tonga
VUT|瓦努阿圖|Vanuatu
SLB|所羅門群島|Solomon Islands
KIR|基里巴斯|Kiribati
FSM|密克羅尼西亞聯邦|Micronesia, Fed. Sts.
PLW|帛琉|Palau
MHL|馬紹爾群島|Marshall Islands`],
['歐洲及土耳其',`GBR|英國|United Kingdom UK Britain United Kingdom
DEU|德國|Germany
FRA|法國|France
ITA|意大利|Italy
ESP|西班牙|Spain
NLD|荷蘭|Netherlands
BEL|比利時|Belgium
CHE|瑞士|Switzerland
AUT|奧地利|Austria
DNK|丹麥|Denmark
SWE|瑞典|Sweden
NOR|挪威|Norway
FIN|芬蘭|Finland
IRL|愛爾蘭|Ireland
POL|波蘭|Poland
CZE|捷克|Czechia Czech Republic
PRT|葡萄牙|Portugal
GRC|希臘|Greece
HUN|匈牙利|Hungary
ROU|羅馬尼亞|Romania
UKR|烏克蘭|Ukraine
TUR|土耳其|Turkiye Turkey
ISL|冰島|Iceland
SRB|塞爾維亞|Serbia
BGR|保加利亞|Bulgaria
RUS|俄羅斯|Russian Federation Russia
BLR|白俄羅斯|Belarus
EST|愛沙尼亞|Estonia
LVA|拉脫維亞|Latvia
LTU|立陶宛|Lithuania
SVK|斯洛伐克|Slovak Republic Slovakia
SVN|斯洛文尼亞|Slovenia
HRV|克羅地亞|Croatia
BIH|波斯尼亞和黑塞哥維那|Bosnia and Herzegovina
ALB|阿爾巴尼亞|Albania
MNE|黑山|Montenegro
MKD|北馬其頓|North Macedonia
MDA|摩爾多瓦|Moldova
LUX|盧森堡|Luxembourg
MLT|馬耳他|Malta
CYP|塞浦路斯|Cyprus
GEO|格魯吉亞|Georgia
ARM|亞美尼亞|Armenia
AZE|阿塞拜疆|Azerbaijan`],
['美洲',`USA|美國|United States USA United States America
CAN|加拿大|Canada
MEX|墨西哥|Mexico
BRA|巴西|Brazil
ARG|阿根廷|Argentina
CHL|智利|Chile
COL|哥倫比亞|Colombia
PER|秘魯|Peru
URY|烏拉圭|Uruguay
CRI|哥斯達黎加|Costa Rica
ECU|厄瓜多爾|Ecuador
BOL|玻利維亞|Bolivia
PAN|巴拿馬|Panama
GTM|危地馬拉|Guatemala
HND|洪都拉斯|Honduras
SLV|薩爾瓦多|El Salvador
NIC|尼加拉瓜|Nicaragua
BLZ|伯利茲|Belize
DOM|多米尼加共和國|Dominican Republic
HTI|海地|Haiti
JAM|牙買加|Jamaica
CUB|古巴|Cuba
BHS|巴哈馬|Bahamas, The
BRB|巴巴多斯|Barbados
TTO|特立尼達和多巴哥|Trinidad and Tobago
GUY|圭亞那|Guyana
SUR|蘇里南|Suriname
PRY|巴拉圭|Paraguay
VEN|委內瑞拉|Venezuela, RB
PRI|波多黎各|Puerto Rico (US)`],
['中東及非洲',`SAU|沙特阿拉伯|Saudi Arabia
ARE|阿聯酋|United Arab Emirates
QAT|卡塔爾|Qatar
ISR|以色列|Israel
EGY|埃及|Egypt, Arab Rep.
MAR|摩洛哥|Morocco
TUN|突尼斯|Tunisia
ZAF|南非|South Africa
NGA|尼日利亞|Nigeria
KEN|肯尼亞|Kenya
ETH|埃塞俄比亞|Ethiopia
GHA|加納|Ghana
KWT|科威特|Kuwait
OMN|阿曼|Oman
JOR|約旦|Jordan
TZA|坦桑尼亞|Tanzania
RWA|盧旺達|Rwanda
CIV|科特迪瓦|Cote d'Ivoire Ivory Coast
SEN|塞內加爾|Senegal
BHR|巴林|Bahrain
IRN|伊朗|Iran, Islamic Rep.
IRQ|伊拉克|Iraq
LBN|黎巴嫩|Lebanon
YEM|也門|Yemen, Rep.
SYR|敘利亞|Syrian Arab Republic
DZA|阿爾及利亞|Algeria
LBY|利比亞|Libya
SDN|蘇丹|Sudan
SSD|南蘇丹|South Sudan
UGA|烏干達|Uganda
ZMB|贊比亞|Zambia
ZWE|津巴布韋|Zimbabwe
BWA|博茨瓦納|Botswana
NAM|納米比亞|Namibia
MOZ|莫桑比克|Mozambique
AGO|安哥拉|Angola
CMR|喀麥隆|Cameroon
COD|剛果民主共和國|Congo, Dem. Rep.
COG|剛果共和國|Congo, Rep.
GAB|加蓬|Gabon
MDG|馬達加斯加|Madagascar
MUS|毛里裘斯|Mauritius
MWI|馬拉維|Malawi
MLI|馬里|Mali
NER|尼日爾|Niger
BFA|布基納法索|Burkina Faso
BEN|貝寧|Benin
TGO|多哥|Togo
GIN|幾內亞|Guinea
SLE|塞拉利昂|Sierra Leone
LBR|利比里亞|Liberia
MRT|毛里塔尼亞|Mauritania`],
['區域聚合（非個別經濟體）',`EUU|歐盟（WDI 合成區域）|European Union European Union EU`]
];
const INDICATOR_GROUPS=[
['經濟規模及增長',`NY.GDP.MKTP.CD|名義 GDP（現價美元）|美元|GDP (current US$)
NY.GDP.MKTP.KD.ZG|實質 GDP 增長率|%|GDP growth (annual %)
NY.GDP.PCAP.CD|人均 GDP（現價美元）|美元／人|GDP per capita (current US$)
NY.GDP.PCAP.KD.ZG|實質人均 GDP 增長率|%|GDP per capita growth (annual %)
NY.GNP.PCAP.CD|人均 GNI（Atlas 法、現價美元）|美元／人|GNI per capita, Atlas method (current US$)
NY.GDP.MKTP.PP.CD|GDP（PPP、現價國際元）|國際元|GDP, PPP (current international $)
NY.GDP.PCAP.PP.CD|人均 GDP（PPP、現價國際元）|國際元／人|GDP per capita, PPP (current international $)
NY.GDP.MKTP.KD|實質 GDP（2015 年不變美元）|2015 年不變美元|GDP (constant 2015 US$)
NY.GDP.PCAP.KD|實質人均 GDP（2015 年不變美元）|2015 年不變美元／人|GDP per capita (constant 2015 US$)
NY.GDP.DEFL.KD.ZG|GDP 平減指數通脹率|%|Inflation, GDP deflator (annual %)
NY.GNP.MKTP.CD|國民總收入 GNI（現價美元）|美元|GNI (current US$)
NY.GNP.PCAP.PP.CD|人均 GNI（PPP、現價國際元）|國際元／人|GNI per capita, PPP (current international $)
NY.ADJ.NNTY.PC.CD|人均調整後國民淨收入（現價美元）|美元／人|Adjusted net national income per capita (current US$)
NE.CON.PRVT.ZS|住戶及服務住戶非牟利機構最終消費開支佔 GDP 比重|%|Households and NPISHs final consumption expenditure (% of GDP)
NE.CON.GOVT.ZS|一般政府最終消費開支佔 GDP 比重|%|General government final consumption expenditure (% of GDP)
NE.GDI.FTOT.ZS|固定資本形成總額佔 GDP 比重|%|Gross fixed capital formation (% of GDP)`],
['物價及勞動市場',`FP.CPI.TOTL.ZG|消費物價通脹率|%|Inflation, consumer prices (annual %)
SL.UEM.TOTL.ZS|失業率（ILO 模型估計）|%|Unemployment, total (% of total labor force) (modeled ILO estimate)
SL.TLF.CACT.ZS|勞動參與率（15 歲以上，ILO 模型估計）|%|Labor force participation rate, total (% of total population ages 15+) (modeled ILO estimate)
SL.EMP.TOTL.SP.ZS|就業人口比率（15 歲以上，ILO 模型估計）|%|Employment to population ratio, 15+, total (%) (modeled ILO estimate)
SL.UEM.1524.ZS|青年失業率（15–24 歲，ILO 模型估計）|%|Unemployment, youth total (% of total labor force ages 15-24) (modeled ILO estimate)
SL.TLF.CACT.FE.ZS|女性勞動參與率（15 歲以上，ILO 模型估計）|%|Labor force participation rate, female (% of female population ages 15+) (modeled ILO estimate)
FP.CPI.TOTL|消費物價指數（2010 = 100）|指數|Consumer price index (2010 = 100)
SL.UEM.TOTL.FE.ZS|女性失業率（ILO 模型估計）|%|Unemployment, female (% of female labor force) (modeled ILO estimate)
SL.UEM.TOTL.MA.ZS|男性失業率（ILO 模型估計）|%|Unemployment, male (% of male labor force) (modeled ILO estimate)
SL.TLF.TOTL.IN|勞動人口總數|人|Labor force, total
SL.EMP.WORK.ZS|受薪工作者佔就業比重（ILO 模型估計）|%|Wage and salaried workers, total (% of total employment) (modeled ILO estimate)
SL.AGR.EMPL.ZS|農業就業佔比（ILO 模型估計）|%|Employment in agriculture (% of total employment) (modeled ILO estimate)
SL.IND.EMPL.ZS|工業就業佔比（ILO 模型估計）|%|Employment in industry (% of total employment) (modeled ILO estimate)
SL.SRV.EMPL.ZS|服務業就業佔比（ILO 模型估計）|%|Employment in services (% of total employment) (modeled ILO estimate)
SL.EMP.VULN.ZS|脆弱就業佔比（ILO 模型估計）|%|Vulnerable employment, total (% of total employment) (modeled ILO estimate)`],
['人口及社會',`SP.POP.TOTL|總人口|人|Population, total
SP.POP.GROW|人口增長率|%|Population growth (annual %)
SP.URB.TOTL.IN.ZS|城市人口佔比|%|Urban population (% of total population)
SP.POP.65UP.TO.ZS|65 歲及以上人口佔比|%|Population ages 65 and above (% of total population)
SP.DYN.LE00.IN|出生時預期壽命|年|Life expectancy at birth, total (years)
SP.DYN.TFRT.IN|總和生育率|每名女性子女數|Fertility rate, total (births per woman)
IT.NET.USER.ZS|互聯網使用人口佔比|%|Individuals using the Internet (% of population)
EG.ELC.ACCS.ZS|電力可及人口佔比|%|Access to electricity (% of population)
SH.XPD.CHEX.GD.ZS|經常性醫療開支佔 GDP 比重|%|Current health expenditure (% of GDP)
SP.POP.0014.TO.ZS|0–14 歲人口佔比|%|Population ages 0-14 (% of total population)
SE.SEC.ENRR|中學毛入學率|%|School enrollment, secondary (% gross)
SH.DYN.MORT|五歲以下死亡率|每千名活產嬰兒|Mortality rate, under-5 (per 1,000 live births)
SH.XPD.CHEX.PC.CD|人均經常性醫療開支（現價美元）|美元／人|Current health expenditure per capita (current US$)
SH.H2O.BASW.ZS|至少基本飲用水服務使用人口佔比|%|People using at least basic drinking water services (% of population)
SP.POP.1564.TO.ZS|15–64 歲人口佔比|%|Population ages 15-64 (% of total population)
SP.DYN.IMRT.IN|嬰兒死亡率|每千名活產嬰兒|Mortality rate, infant (per 1,000 live births)
SP.DYN.CBRT.IN|粗出生率|每千人|Birth rate, crude (per 1,000 people)
SP.DYN.CDRT.IN|粗死亡率|每千人|Death rate, crude (per 1,000 people)
SP.POP.TOTL.FE.ZS|女性人口佔比|%|Population, female (% of total population)
SP.URB.GROW|城市人口增長率|%|Urban population growth (annual %)
SI.POV.GINI|堅尼系數|指數|Gini index
SI.POV.NAHC|國家貧窮線以下人口佔比|%|Poverty headcount ratio at national poverty lines (% of population)`],
['產業及投資',`NV.AGR.TOTL.ZS|農林漁業增加值佔 GDP 比重|%|Agriculture, forestry, and fishing, value added (% of GDP)
NV.IND.TOTL.ZS|工業（包括建造業）增加值佔 GDP 比重|%|Industry (including construction), value added (% of GDP)
NV.IND.MANF.ZS|製造業增加值佔 GDP 比重|%|Manufacturing, value added (% of GDP)
NV.SRV.TOTL.ZS|服務業增加值佔 GDP 比重|%|Services, value added (% of GDP)
NE.GDI.TOTL.ZS|資本形成總額佔 GDP 比重|%|Gross capital formation (% of GDP)
NY.GNS.ICTR.ZS|國民總儲蓄佔 GDP 比重|%|Gross savings (% of GDP)
GB.XPD.RSDV.GD.ZS|研發開支佔 GDP 比重|%|Research and development expenditure (% of GDP)
NV.AGR.TOTL.KD.ZG|農林漁業實質增加值增長率|%|Agriculture, forestry, and fishing, value added (annual % growth)
NV.IND.TOTL.KD.ZG|工業實質增加值增長率|%|Industry (including construction), value added (annual % growth)
NV.SRV.TOTL.KD.ZG|服務業實質增加值增長率|%|Services, value added (annual % growth)`],
['國際貿易及收支',`NE.TRD.GNFS.ZS|貿易（貨物及服務進出口總額）佔 GDP 比重|%|Trade (% of GDP)
NE.EXP.GNFS.ZS|貨物及服務出口佔 GDP 比重|%|Exports of goods and services (% of GDP)
NE.IMP.GNFS.ZS|貨物及服務進口佔 GDP 比重|%|Imports of goods and services (% of GDP)
BX.KLT.DINV.WD.GD.ZS|外商直接投資淨流入佔 GDP 比重|%|Foreign direct investment, net inflows (% of GDP)
BN.CAB.XOKA.GD.ZS|經常帳結餘佔 GDP 比重|%|Current account balance (% of GDP)
TX.VAL.TECH.MF.ZS|高科技出口佔製成品出口比重|%|High-technology exports (% of manufactured exports)
BX.TRF.PWKR.DT.GD.ZS|收到的個人匯款佔 GDP 比重|%|Personal remittances, received (% of GDP)
NE.EXP.GNFS.CD|貨物及服務出口（現價美元）|美元|Exports of goods and services (current US$)
NE.IMP.GNFS.CD|貨物及服務進口（現價美元）|美元|Imports of goods and services (current US$)
BX.KLT.DINV.CD.WD|外商直接投資淨流入（現價美元）|美元|Foreign direct investment, net inflows (BoP, current US$)
BN.CAB.XOKA.CD|經常帳結餘（現價美元）|美元|Current account balance (BoP, current US$)
TX.VAL.MRCH.CD.WT|商品出口（現價美元）|美元|Merchandise exports (current US$)
TM.VAL.MRCH.CD.WT|商品進口（現價美元）|美元|Merchandise imports (current US$)
TM.TAX.MRCH.WM.AR.ZS|所有商品加權平均實施關稅率|%|Tariff rate, applied, weighted mean, all products (%)`],
['金融及公共財政',`FM.LBL.BMNY.GD.ZS|廣義貨幣供應佔 GDP 比重|%|Broad money (% of GDP)
FR.INR.LEND|貸款利率|%|Lending interest rate (%)
GC.DOD.TOTL.GD.ZS|中央政府債務總額佔 GDP 比重|%|Central government debt, total (% of GDP)
GC.TAX.TOTL.GD.ZS|稅收收入佔 GDP 比重|%|Tax revenue (% of GDP)
GC.REV.XGRT.GD.ZS|政府收入（不含贈款）佔 GDP 比重|%|Revenue, excluding grants (% of GDP)
GC.XPN.TOTL.GD.ZS|政府支出佔 GDP 比重|%|Expense (% of GDP)
GC.NLD.TOTL.GD.ZS|政府淨借出／淨借入佔 GDP 比重|%|Net lending (+) / net borrowing (-) (% of GDP)
FS.AST.PRVT.GD.ZS|私人部門國內信貸佔 GDP 比重|%|Domestic credit to private sector (% of GDP)
FI.RES.TOTL.CD|國際儲備（含黃金、現價美元）|美元|Total reserves (includes gold, current US$)
FR.INR.DPST|存款利率|%|Deposit interest rate (%)`],
['能源及環境',`EG.FEC.RNEW.ZS|可再生能源佔最終能源消耗比重|%|Renewable energy consumption (% of total final energy consumption)
EG.USE.PCAP.KG.OE|人均能源使用量|公斤油當量／人|Energy use (kg of oil equivalent per capita)
AG.LND.AGRI.ZS|農業用地佔土地面積比重|%|Agricultural land (% of land area)
EG.ELC.RNEW.ZS|可再生能源發電佔比|%|Renewable electricity output (% of total electricity output)
EG.ELC.FOSL.ZS|油氣及煤炭發電佔比|%|Electricity production from oil, gas and coal sources (% of total)
EG.ELC.ACCS.RU.ZS|農村電力可及人口佔比|%|Access to electricity, rural (% of rural population)
AG.LND.FRST.ZS|森林面積佔土地面積比重|%|Forest area (% of land area)
ER.H2O.FWTL.ZS|年度淡水取水量佔內部資源比重|%|Annual freshwater withdrawals, total (% of internal resources)
AG.LND.TOTL.K2|土地面積|平方公里|Land area (sq. km)
AG.YLD.CREL.KG|穀物單產|公斤／公頃|Cereal yield (kg per hectare)
NY.GDP.TOTL.RT.ZS|自然資源租金佔 GDP 比重|%|Total natural resources rents (% of GDP)`],
['教育',`SE.PRM.ENRR|小學毛入學率|%|School enrollment, primary (% gross)
SE.TER.ENRR|高等教育毛入學率|%|School enrollment, tertiary (% gross)
SE.ADT.LITR.ZS|成人識字率（15 歲及以上）|%|Literacy rate, adult total (% of people ages 15 and above)
SE.XPD.TOTL.GD.ZS|政府教育開支佔 GDP 比重|%|Government expenditure on education, total (% of GDP)
SE.PRM.CMPT.ZS|小學完成率|%|Primary completion rate, total (% of relevant age group)
SE.SEC.CMPT.LO.ZS|初中完成率|%|Lower secondary completion rate, total (% of relevant age group)`],
['醫療及公共衛生',`SH.STA.MMRT|孕產婦死亡比率（模型估計）|每十萬名活產嬰兒|Maternal mortality ratio (modeled estimate, per 100,000 live births)
SH.XPD.GHED.GD.ZS|國內一般政府醫療開支佔 GDP 比重|%|Domestic general government health expenditure (% of GDP)
SH.XPD.OOPC.CH.ZS|自付醫療開支佔經常性醫療開支比重|%|Out-of-pocket expenditure (% of current health expenditure)
SH.STA.BASS.ZS|至少基本衛生設施使用人口佔比|%|People using at least basic sanitation services (% of population)
SH.IMM.IDPT|百白破疫苗接種率（12–23 個月）|%|Immunization, DPT (% of children ages 12-23 months)
SH.IMM.MEAS|麻疹疫苗接種率（12–23 個月）|%|Immunization, measles (% of children ages 12-23 months)`],
['數碼及基礎設施',`IT.CEL.SETS.P2|流動電話訂戶數|每百人|Mobile cellular subscriptions (per 100 people)
IT.NET.BBND.P2|固定寬頻訂戶數|每百人|Fixed broadband subscriptions (per 100 people)`]
];
const aliases=Object.create(null);
function catalog(groups,indicator=false){
 const lookup=Object.create(null);
 for(const g of groups){
  g[1]=Object.freeze(Object.fromEntries(g[1].split('\n').map(row=>{
   const [code,...fields]=row.split('|');aliases[code]=fields.pop()+' '+g[0];
   return [code,lookup[code]=indicator?Object.freeze(fields):fields[0]];
  })));Object.freeze(g)
 }
 Object.freeze(groups);return Object.freeze(lookup);
}
const ECONOMIES=catalog(ECONOMY_GROUPS),INDICATORS=catalog(INDICATOR_GROUPS,true);
Object.freeze(aliases);
const normalize=s=>s.trim().normalize('NFKC').toLowerCase(),searchKey=(code,label,extra='')=>normalize(code+' '+label+' '+aliases[code]+' '+extra),matches=(key,q)=>Object.hasOwn(aliases,q.toUpperCase())?key.startsWith(q+' '):q.split(/\s+/).every(token=>key.includes(token));
function querySpec({economy,indicator,from,to},now=new Date()){
 const first=Number(from),last=Number(to);
 if(!Object.hasOwn(ECONOMIES,economy)||!Object.hasOwn(INDICATORS,indicator)||
    !/^\d{4}$/.test(String(from))||!/^\d{4}$/.test(String(to))||
    !Number.isSafeInteger(first)||!Number.isSafeInteger(last)||first<1960||last>now.getUTCFullYear()||last<first||last-first>39)
  throw Error('請選擇有效的經濟體、指標及年度（最多 40 年）。');
 const url=API+'country/'+economy+'/indicator/'+indicator+'?source=2&date='+first+':'+last+'&format=json&per_page=100&footnote=y';
 return {economy,indicator,first,last,url};
}
async function fetchQuery(input,{fetcher=globalThis.fetch,now=()=>new Date()}={}){
 const spec=querySpec(input,now());
 return (await import('./query-transport.js')).readQuery(spec,{fetcher,now});
}
function statusLabel(row){
 if(!row.returned)return 'API 未回傳觀測';
 if(row.value===null)return '來源缺值';
 if(row.status==='')return '來源未標明狀態';
 if(row.status==='F')return '來源標示 F（預測）';
 return '來源狀態：'+row.status;
}
function periodYears(period,now=new Date()){
 const latest=period==='latest'||period==='latest-nf',last=now.getUTCFullYear()-(latest?0:1);
 if(!latest&&!['5','10','20'].includes(period))throw Error('不支援的年份範圍。');
 return {from:String(Math.max(1960,last-(latest?40:Number(period))+1)),to:String(last)};
}
function mountSimpleQuery(doc=document,{query=fetchQuery,now=()=>new Date(),loadResult=()=>import('./query-result.js'),loadChart=()=>import('./query-chart.js')}={}){
 const $=id=>doc.getElementById(id);
 if(!$('simple-query'))return;
 const economy=$('query-economy'),indicator=$('query-indicator'),from=$('query-from'),to=$('query-to'),period=$('query-period'),custom=$('query-custom'),button=$('query-run'),status=$('query-status'),section=$('query-result');
 function option(id,text){const o=doc.createElement('option');o.value=id;o.textContent=text;return o}
 function choices(select,groups,fallback){
  const rows=groups.map(([label,items])=>{
   const g=doc.createElement('optgroup');g.label=label;
   return [g,Object.entries(items).map(([id,v])=>[option(id,Array.isArray(v)?v[0]:v)])];
  }),blank=option('','');
  let last,q0,visible,ids;
  return(q='')=>{
   if(q!==q0){
    q0=q;visible=rows.map(([g,items])=>[g,items.filter(r=>!q||matches(r[1]??=searchKey(r[0].value,r[0].textContent),q)).map(([o])=>o)]).filter(([,items])=>items.length);
    ids=visible.flatMap(([,items])=>items.map(o=>o.value));
   }
   const prior=select.value,found=ids.includes(prior),missing=!!q&&!found,key=ids.join()+'|'+missing;
   if(key!==last){
    last=key;const nodes=visible.map(([g,items])=>{g.replaceChildren(...items);return g});
    if(missing){blank.textContent=ids.length?'請選擇（'+ids.length+' 項）':'沒有符合選項';nodes.push(blank)}
    select.replaceChildren(...nodes);
   }
   const wanted=found?prior:q?'':fallback;
   if(select.value!==wanted)select.value=wanted;
  };
 }
 from.max=to.max=String(now().getUTCFullYear());
 period.value='5';
 function applyPeriod(){
  custom.hidden=period.value!=='custom';
  if(custom.hidden){const years=periodYears(period.value,now());from.value=years.from;to.value=years.to;}
 }
 applyPeriod();period.addEventListener('change',applyPeriod);
 let running=false,last=null;
 const es=$('query-economy-search'),is=$('query-indicator-search'),controls=[economy,indicator,period,from,to,es,is,button];
 const valid=()=>Object.hasOwn(ECONOMIES,economy.value)&&Object.hasOwn(INDICATORS,indicator.value);
 function changed(){$('query-chart').setAttribute('data-compare-preset','');button.disabled=running||!valid();if(last)status.textContent='選項已變更；下方為上一次查詢。';}
 for(const c of controls.slice(0,5))c.addEventListener('input',changed);
 for(const [search,select,groups,fallback] of [[es,economy,ECONOMY_GROUPS,'HKG'],[is,indicator,INDICATOR_GROUPS,'NY.GDP.MKTP.CD']]){
  const render=choices(select,groups,fallback);render();
  search.addEventListener('input',()=>{const q=normalize(search.value);render(q);changed()});
 }
 button.addEventListener('click',async()=>{
  if(running||!valid())return;
  running=true;controls.forEach(c=>c.disabled=true);status.textContent='正在讀取世界銀行數據…';section.setAttribute('aria-busy','true');
  try{
   if(period.value!=='custom')applyPeriod();
   const latest=period.value.startsWith('latest')&&period.value,input={economy:economy.value,indicator:indicator.value,from:from.value,to:to.value};
   const {renderResult}=await loadResult();
   const result=await query(input),{unit,count}=renderResult(doc,result,latest);
   section.hidden=false;last=result;
   const chart=$('query-chart');chart.hidden=true;chart.setAttribute('data-comparison-scope','');
   if(count)loadChart().then(m=>{if(last===result)m.renderChart(chart,result,unit,latest)}).catch(()=>{if(last===result){chart.textContent='圖表未能載入。';chart.hidden=false}});
  }catch{
   status.textContent='查詢失敗：請確認年度範圍或稍後重試。'+(last?' 下方保留上一次成功查詢（不是本次更新）。':'');
  }finally{running=false;controls.forEach(c=>c.disabled=false);button.disabled=!valid();section.setAttribute('aria-busy','false');}
 });
}
export {searchKey,matches,normalize,ECONOMIES,INDICATORS,ECONOMY_GROUPS,INDICATOR_GROUPS,querySpec,fetchQuery,statusLabel,periodYears,mountSimpleQuery};
