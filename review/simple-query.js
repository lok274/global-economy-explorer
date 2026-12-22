const API='https://api.worldbank.org/v2/';
const ECONOMY_GROUPS=[
['東亞及東南亞',{HKG:'香港',CHN:'中國內地',JPN:'日本',KOR:'南韓',SGP:'新加坡',MYS:'馬來西亞',IDN:'印尼',THA:'泰國',PHL:'菲律賓',VNM:'越南',KHM:'柬埔寨',MNG:'蒙古',LAO:'老撾',MMR:'緬甸',BRN:'汶萊'}],
['南亞及中亞',{IND:'印度',BGD:'孟加拉',PAK:'巴基斯坦',LKA:'斯里蘭卡',NPL:'尼泊爾',KAZ:'哈薩克',UZB:'烏茲別克',BTN:'不丹',MDV:'馬爾代夫'}],
['大洋洲',{AUS:'澳洲',NZL:'新西蘭',FJI:'斐濟',PNG:'巴布亞新幾內亞'}],
['歐洲及土耳其',{GBR:'英國',DEU:'德國',FRA:'法國',ITA:'意大利',ESP:'西班牙',NLD:'荷蘭',BEL:'比利時',CHE:'瑞士',AUT:'奧地利',DNK:'丹麥',SWE:'瑞典',NOR:'挪威',FIN:'芬蘭',IRL:'愛爾蘭',POL:'波蘭',CZE:'捷克',PRT:'葡萄牙',GRC:'希臘',HUN:'匈牙利',ROU:'羅馬尼亞',UKR:'烏克蘭',TUR:'土耳其',ISL:'冰島',SRB:'塞爾維亞',BGR:'保加利亞'}],
['美洲',{USA:'美國',CAN:'加拿大',MEX:'墨西哥',BRA:'巴西',ARG:'阿根廷',CHL:'智利',COL:'哥倫比亞',PER:'秘魯',URY:'烏拉圭',CRI:'哥斯達黎加',ECU:'厄瓜多爾',BOL:'玻利維亞',PAN:'巴拿馬'}],
['中東及非洲',{SAU:'沙特阿拉伯',ARE:'阿聯酋',QAT:'卡塔爾',ISR:'以色列',EGY:'埃及',MAR:'摩洛哥',TUN:'突尼斯',ZAF:'南非',NGA:'尼日利亞',KEN:'肯尼亞',ETH:'埃塞俄比亞',GHA:'加納',KWT:'科威特',OMN:'阿曼',JOR:'約旦',TZA:'坦桑尼亞',RWA:'盧旺達',CIV:'科特迪瓦',SEN:'塞內加爾'}],
['區域聚合（非個別經濟體）',{EUU:'歐盟（WDI 合成區域）'}]
];
const INDICATOR_GROUPS=[
['經濟規模及增長',{
'NY.GDP.MKTP.CD':['名義 GDP（現價美元）','美元'],
'NY.GDP.MKTP.KD.ZG':['實質 GDP 增長率','%'],
'NY.GDP.PCAP.CD':['人均 GDP（現價美元）','美元／人'],
'NY.GDP.PCAP.KD.ZG':['實質人均 GDP 增長率','%'],
'NY.GNP.PCAP.CD':['人均 GNI（Atlas 法、現價美元）','美元／人'],
'NY.GDP.MKTP.PP.CD':['GDP（PPP、現價國際元）','國際元'],
'NY.GDP.PCAP.PP.CD':['人均 GDP（PPP、現價國際元）','國際元／人'],
'NY.GDP.MKTP.KD':['實質 GDP（2015 年不變美元）','2015 年不變美元'],
'NY.GDP.PCAP.KD':['實質人均 GDP（2015 年不變美元）','2015 年不變美元／人']}],
['物價及勞動市場',{
'FP.CPI.TOTL.ZG':['消費物價通脹率','%'],
'SL.UEM.TOTL.ZS':['失業率（ILO 模型估計）','%'],
'SL.TLF.CACT.ZS':['勞動參與率（15 歲以上，ILO 模型估計）','%'],
'SL.EMP.TOTL.SP.ZS':['就業人口比率（15 歲以上，ILO 模型估計）','%'],
'SL.UEM.1524.ZS':['青年失業率（15–24 歲，ILO 模型估計）','%'],
'SL.TLF.CACT.FE.ZS':['女性勞動參與率（15 歲以上，ILO 模型估計）','%']}],
['人口及社會',{
'SP.POP.TOTL':['總人口','人'],
'SP.POP.GROW':['人口增長率','%'],
'SP.URB.TOTL.IN.ZS':['城市人口佔比','%'],
'SP.POP.65UP.TO.ZS':['65 歲及以上人口佔比','%'],
'SP.DYN.LE00.IN':['出生時預期壽命','年'],
'SP.DYN.TFRT.IN':['總和生育率','每名女性子女數'],
'IT.NET.USER.ZS':['互聯網使用人口佔比','%'],
'EG.ELC.ACCS.ZS':['電力可及人口佔比','%'],
'SH.XPD.CHEX.GD.ZS':['經常性醫療開支佔 GDP 比重','%'],
'SP.POP.0014.TO.ZS':['0–14 歲人口佔比','%'],
'SE.SEC.ENRR':['中學毛入學率','%'],
'SH.DYN.MORT':['五歲以下死亡率','每千名活產嬰兒'],
'SH.XPD.CHEX.PC.CD':['人均經常性醫療開支（現價美元）','美元／人'],
'SH.H2O.BASW.ZS':['至少基本飲用水服務使用人口佔比','%']}],
['產業及投資',{
'NV.AGR.TOTL.ZS':['農林漁業增加值佔 GDP 比重','%'],
'NV.IND.TOTL.ZS':['工業（包括建造業）增加值佔 GDP 比重','%'],
'NV.IND.MANF.ZS':['製造業增加值佔 GDP 比重','%'],
'NV.SRV.TOTL.ZS':['服務業增加值佔 GDP 比重','%'],
'NE.GDI.TOTL.ZS':['資本形成總額佔 GDP 比重','%'],
'NY.GNS.ICTR.ZS':['國民總儲蓄佔 GDP 比重','%'],
'GB.XPD.RSDV.GD.ZS':['研發開支佔 GDP 比重','%']}],
['國際貿易及收支',{
'NE.TRD.GNFS.ZS':['貿易（貨物及服務進出口總額）佔 GDP 比重','%'],
'NE.EXP.GNFS.ZS':['貨物及服務出口佔 GDP 比重','%'],
'NE.IMP.GNFS.ZS':['貨物及服務進口佔 GDP 比重','%'],
'BX.KLT.DINV.WD.GD.ZS':['外商直接投資淨流入佔 GDP 比重','%'],
'BN.CAB.XOKA.GD.ZS':['經常帳結餘佔 GDP 比重','%'],
'TX.VAL.TECH.MF.ZS':['高科技出口佔製成品出口比重','%'],
'BX.TRF.PWKR.DT.GD.ZS':['收到的個人匯款佔 GDP 比重','%']}],
['金融及公共財政',{
'FM.LBL.BMNY.GD.ZS':['廣義貨幣供應佔 GDP 比重','%'],
'FR.INR.LEND':['貸款利率','%'],
'GC.DOD.TOTL.GD.ZS':['中央政府債務總額佔 GDP 比重','%'],
'GC.TAX.TOTL.GD.ZS':['稅收收入佔 GDP 比重','%']}],
['能源及環境',{
'EG.FEC.RNEW.ZS':['可再生能源佔最終能源消耗比重','%'],
'EG.USE.PCAP.KG.OE':['人均能源使用量','公斤油當量／人'],
'AG.LND.AGRI.ZS':['農業用地佔土地面積比重','%']}]
];
function catalog(groups){
for(const entry of groups){Object.freeze(entry[1]);for(const v of Object.values(entry[1]))if(Array.isArray(v))Object.freeze(v);Object.freeze(entry)}
Object.freeze(groups);
return Object.freeze(Object.assign(Object.create(null),...groups.map(([,items])=>items)));
}
const ECONOMIES=catalog(ECONOMY_GROUPS),INDICATORS=catalog(INDICATOR_GROUPS);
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
function mountSimpleQuery(doc=document,{query=fetchQuery,now=()=>new Date(),loadChart=()=>import('./query-chart.js')}={}){
 const $=id=>doc.getElementById(id);
 if(!$('simple-query'))return;
 const economy=$('query-economy'),indicator=$('query-indicator'),from=$('query-from'),to=$('query-to'),period=$('query-period'),custom=$('query-custom'),button=$('query-run'),status=$('query-status'),body=$('query-rows'),section=$('query-result');
 function choices(select,groups,q=''){
  const prior=select.value;select.replaceChildren();let found=false,n=0;
  for(const [label,items] of groups){const g=doc.createElement('optgroup');g.label=label;
   for(const [id,value] of Object.entries(items)){const name=Array.isArray(value)?value[0]:value;if(!(id+' '+name).toLowerCase().includes(q))continue;
    const o=doc.createElement('option');o.value=id;o.textContent=name;g.append(o);n++;found||=id===prior;}
   if(g.children.length)select.append(g);
  }
  if(found)select.value=prior;else if(q){const o=doc.createElement('option');o.value='';o.textContent=n?'請選擇（'+n+' 項）':'沒有符合選項';select.append(o);select.value='';}
 }
 choices(economy,ECONOMY_GROUPS);choices(indicator,INDICATOR_GROUPS);
 economy.value='HKG';indicator.value='NY.GDP.MKTP.CD';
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
 function changed(){button.disabled=running||!valid();if(last)status.textContent='選項已變更；下方為上一次查詢。';}
 for(const c of controls.slice(0,5))c.addEventListener('input',changed);
 for(const [search,select,groups,fallback] of [[es,economy,ECONOMY_GROUPS,'HKG'],[is,indicator,INDICATOR_GROUPS,'NY.GDP.MKTP.CD']])search.addEventListener('input',()=>{
  const q=search.value.trim().normalize('NFKC').toLowerCase();choices(select,groups,q);if(!q&&!select.value)select.value=fallback;changed();
 });
 button.addEventListener('click',async()=>{
  if(running||!valid())return;
  running=true;controls.forEach(c=>c.disabled=true);status.textContent='正在讀取世界銀行數據…';section.setAttribute('aria-busy','true');
  try{
   if(period.value!=='custom')applyPeriod();
   const result=await query({economy:economy.value,indicator:indicator.value,from:from.value,to:to.value});
   const latest=period.value.startsWith('latest')&&period.value,nf=latest==='latest-nf',valid=result.rows.filter(r=>r.value!==null&&(!nf||r.status!=='F')),unit=INDICATORS[result.indicator][1];
   body.replaceChildren(...(latest?valid.slice(-1):result.rows).map(row=>{
    const tr=doc.createElement('tr');
    for(const value of [String(row.year),row.value===null?'—':String(row.value),unit,statusLabel(row),row.footnote||'—']){
     const td=doc.createElement('td');td.textContent=value;tr.append(td);
    }
    return tr;
   }));
   $('query-title').textContent=ECONOMIES[result.economy]+' · '+INDICATORS[result.indicator][0]+' · '+result.first+'–'+result.last;
   $('query-source-date').textContent='來源更新：'+(result.updated||'未提供')+'；擷取時間（UTC）：'+result.fetchedAt;
   $('query-source').href=result.url;
   $('query-indicator-source').href='https://data.worldbank.org/indicator/'+result.indicator;
   section.hidden=false;last=result;
   const chart=$('query-chart');chart.hidden=true;
   if(valid.length)loadChart().then(m=>{if(last===result)m.renderChart(chart,result,unit,latest)}).catch(()=>{if(last===result){chart.textContent='圖表未能載入。';chart.hidden=false}});
   const kind=nf?'非 F 有值':'有值';
   status.textContent='已讀取 '+valid.length+' / '+result.rows.length+' 年'+kind+'數據。'+(latest?(valid.length?'（僅顯示最新'+kind+'）':'（範圍內無'+kind+'年份）'):'');
  }catch{
   status.textContent='查詢失敗：請確認年度範圍或稍後重試。'+(last?' 下方保留上一次成功查詢（不是本次更新）。':'');
  }finally{running=false;controls.forEach(c=>c.disabled=false);button.disabled=!valid();section.setAttribute('aria-busy','false');}
 });
}
export {ECONOMIES,INDICATORS,ECONOMY_GROUPS,INDICATOR_GROUPS,querySpec,fetchQuery,statusLabel,periodYears,mountSimpleQuery};
