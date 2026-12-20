const API='https://api.worldbank.org/v2/';
const ECONOMY_GROUPS=[
 ['東亞及東南亞',{HKG:'香港',CHN:'中國內地',JPN:'日本',KOR:'南韓',SGP:'新加坡',MYS:'馬來西亞',IDN:'印尼',THA:'泰國',PHL:'菲律賓',VNM:'越南',KHM:'柬埔寨',MNG:'蒙古'}],
 ['南亞及中亞',{IND:'印度',BGD:'孟加拉',PAK:'巴基斯坦',LKA:'斯里蘭卡',NPL:'尼泊爾',KAZ:'哈薩克',UZB:'烏茲別克'}],
 ['大洋洲',{AUS:'澳洲',NZL:'新西蘭'}],
 ['歐洲及土耳其',{GBR:'英國',DEU:'德國',FRA:'法國',ITA:'意大利',ESP:'西班牙',NLD:'荷蘭',BEL:'比利時',CHE:'瑞士',AUT:'奧地利',DNK:'丹麥',SWE:'瑞典',NOR:'挪威',FIN:'芬蘭',IRL:'愛爾蘭',POL:'波蘭',CZE:'捷克',PRT:'葡萄牙',GRC:'希臘',HUN:'匈牙利',ROU:'羅馬尼亞',UKR:'烏克蘭',TUR:'土耳其'}],
 ['美洲',{USA:'美國',CAN:'加拿大',MEX:'墨西哥',BRA:'巴西',ARG:'阿根廷',CHL:'智利',COL:'哥倫比亞',PER:'秘魯',URY:'烏拉圭',CRI:'哥斯達黎加'}],
 ['中東及非洲',{SAU:'沙特阿拉伯',ARE:'阿聯酋',QAT:'卡塔爾',ISR:'以色列',EGY:'埃及',MAR:'摩洛哥',TUN:'突尼斯',ZAF:'南非',NGA:'尼日利亞',KEN:'肯尼亞',ETH:'埃塞俄比亞',GHA:'加納'}],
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
 'NY.GDP.PCAP.PP.CD':['人均 GDP（PPP、現價國際元）','國際元／人']}],
 ['物價及勞動市場',{
 'FP.CPI.TOTL.ZG':['消費物價通脹率','%'],
 'SL.UEM.TOTL.ZS':['失業率（ILO 模型估計）','%'],
 'SL.TLF.CACT.ZS':['勞動參與率（15 歲以上，ILO 模型估計）','%'],
 'SL.EMP.TOTL.SP.ZS':['就業人口比率（15 歲以上，ILO 模型估計）','%']}],
 ['人口及社會',{
 'SP.POP.TOTL':['總人口','人'],
 'SP.POP.GROW':['人口增長率','%'],
 'SP.URB.TOTL.IN.ZS':['城市人口佔比','%'],
 'SP.POP.65UP.TO.ZS':['65 歲及以上人口佔比','%'],
 'SP.DYN.LE00.IN':['出生時預期壽命','年'],
 'SP.DYN.TFRT.IN':['總和生育率','每名女性子女數'],
 'IT.NET.USER.ZS':['互聯網使用人口佔比','%'],
 'EG.ELC.ACCS.ZS':['電力可及人口佔比','%'],
 'SH.XPD.CHEX.GD.ZS':['經常性醫療開支佔 GDP 比重','%']}],
 ['產業及投資',{
 'NV.AGR.TOTL.ZS':['農林漁業增加值佔 GDP 比重','%'],
 'NV.IND.TOTL.ZS':['工業（包括建造業）增加值佔 GDP 比重','%'],
 'NV.IND.MANF.ZS':['製造業增加值佔 GDP 比重','%'],
 'NV.SRV.TOTL.ZS':['服務業增加值佔 GDP 比重','%'],
 'NE.GDI.TOTL.ZS':['資本形成總額佔 GDP 比重','%'],
 'NY.GNS.ICTR.ZS':['國民總儲蓄佔 GDP 比重','%']}],
 ['國際貿易及收支',{
 'NE.TRD.GNFS.ZS':['貿易（貨物及服務進出口總額）佔 GDP 比重','%'],
 'NE.EXP.GNFS.ZS':['貨物及服務出口佔 GDP 比重','%'],
 'NE.IMP.GNFS.ZS':['貨物及服務進口佔 GDP 比重','%'],
 'BX.KLT.DINV.WD.GD.ZS':['外商直接投資淨流入佔 GDP 比重','%'],
 'BN.CAB.XOKA.GD.ZS':['經常帳結餘佔 GDP 比重','%']}],
 ['金融及公共財政',{
 'FM.LBL.BMNY.GD.ZS':['廣義貨幣供應佔 GDP 比重','%'],
 'FR.INR.LEND':['貸款利率','%'],
 'GC.DOD.TOTL.GD.ZS':['中央政府債務總額佔 GDP 比重','%'],
 'GC.TAX.TOTL.GD.ZS':['稅收收入佔 GDP 比重','%']}]
];
function catalog(groups){
 for(const entry of groups){Object.freeze(entry[1]);for(const v of Object.values(entry[1]))if(Array.isArray(v))Object.freeze(v);Object.freeze(entry)}
 Object.freeze(groups);
 return Object.freeze(Object.assign(Object.create(null),...groups.map(([,items])=>items)));
}
const ECONOMIES=catalog(ECONOMY_GROUPS),INDICATORS=catalog(INDICATOR_GROUPS);
const MAX_BYTES=512*1024;
function querySpec({economy,indicator,from,to},now=new Date()){
 const first=Number(from),last=Number(to);
 if(!Object.hasOwn(ECONOMIES,economy)||!Object.hasOwn(INDICATORS,indicator)||
    !/^\d{4}$/.test(String(from))||!/^\d{4}$/.test(String(to))||
    !Number.isSafeInteger(first)||!Number.isSafeInteger(last)||first<1960||last>now.getUTCFullYear()||last<first||last-first>39)
  throw Error('請選擇有效的經濟體、指標及年度（最多 40 年）。');
 const url=API+'country/'+economy+'/indicator/'+indicator+'?source=2&date='+first+':'+last+'&format=json&per_page=100&footnote=y';
 return {economy,indicator,first,last,url};
}
function parseResult(payload,spec){
 const meta=payload?.[0],rawRows=payload?.[1];
 const empty=meta&&meta.sourceid===null&&meta.lastupdated===null&&meta.page===0&&meta.pages===0&&meta.per_page===0&&meta.total===0&&rawRows===null;
 const rows=empty?[]:rawRows;
 if(!Array.isArray(payload)||payload.length!==2||!meta||(!empty&&(String(meta.sourceid)!=='2'||Number(meta.page)!==1||Number(meta.pages)!==1))||
    !Array.isArray(rows)||Number(meta.total)!==rows.length||rows.length>spec.last-spec.first+1)throw Error('來源回應格式或分頁不符。');
 const updated=typeof meta.lastupdated==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(meta.lastupdated)?meta.lastupdated:null;
 const byYear=new Map();
 for(const r of rows){
  if(!r||r.countryiso3code!==spec.economy||r.indicator?.id!==spec.indicator||
     typeof r.date!=='string'||!/^\d{4}$/.test(r.date)||
     Number(r.date)<spec.first||Number(r.date)>spec.last||byYear.has(Number(r.date))||
     (r.value!==null&&(typeof r.value!=='number'||!Number.isFinite(r.value)))||
     typeof r.obs_status!=='string'||r.obs_status.length>32||
     (r.footnote!==undefined&&r.footnote!==null&&typeof r.footnote!=='string'))throw Error('來源觀測記錄不符查詢。');
  byYear.set(Number(r.date),{year:Number(r.date),value:r.value,status:r.obs_status,footnote:(r.footnote||'').slice(0,2000),returned:true});
 }
 const result=[];
 for(let y=spec.first;y<=spec.last;y++)result.push(byYear.get(y)||{year:y,value:null,status:'',footnote:'',returned:false});
 return {rows:result,updated};
}
async function readBounded(response){
 if(!response.body)throw Error('來源沒有回應內容。');
 const reader=response.body.getReader(),decoder=new TextDecoder('utf-8',{fatal:true});let size=0,text='';
 try{for(;;){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>MAX_BYTES)throw Error('來源回應過大。');text+=decoder.decode(value,{stream:true})}text+=decoder.decode();}
 finally{await reader.cancel().catch(()=>{});}
 try{return JSON.parse(text)}catch{throw Error('來源沒有回傳有效 JSON。')}
}
async function fetchQuery(input,{fetcher=globalThis.fetch,now=()=>new Date()}={}){
 const spec=querySpec(input,now());
 const response=await fetcher(spec.url,{method:'GET',credentials:'omit',redirect:'error',cache:'no-store',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(15000),headers:{Accept:'application/json'}});
 if(!response.ok)throw Error('資料來源暫時無法使用（HTTP '+response.status+'）。');
 const result=parseResult(await readBounded(response),spec);
 return {...spec,...result,fetchedAt:now().toISOString()};
}
function statusLabel(row){
 if(!row.returned)return 'API 未回傳觀測';
 if(row.value===null)return '來源缺值';
 if(row.status==='')return '來源未標明狀態';
 if(row.status==='F')return '來源標示 F（預測）';
 return '來源狀態：'+row.status;
}
function periodYears(period,now=new Date()){
 const latest=period==='latest',last=now.getUTCFullYear()-(latest?0:1);
 if(!['5','10','20','latest'].includes(period))throw Error('不支援的年份範圍。');
 return {from:String(Math.max(1960,last-(latest?40:Number(period))+1)),to:String(last)};
}
function mountSimpleQuery(doc=document,{query=fetchQuery,now=()=>new Date(),loadChart=()=>import('./query-chart.js')}={}){
 const $=id=>doc.getElementById(id);
 if(!$('simple-query'))return;
 const economy=$('query-economy'),indicator=$('query-indicator'),from=$('query-from'),to=$('query-to'),period=$('query-period'),custom=$('query-custom'),button=$('query-run'),status=$('query-status'),body=$('query-rows'),section=$('query-result');
 function choices(select,groups){
  for(const [label,items] of groups){const g=doc.createElement('optgroup');g.label=label;
   for(const [id,value] of Object.entries(items)){const o=doc.createElement('option');o.value=id;o.textContent=Array.isArray(value)?value[0]:value;g.append(o);}
   select.append(g);
  }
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
 const controls=[economy,indicator,period,from,to,button];
 for(const c of controls.slice(0,-1))c.addEventListener('input',()=>{if(last)status.textContent='選項已變更；下方為上一次查詢。'});
 button.addEventListener('click',async()=>{
  if(running)return;
  running=true;controls.forEach(c=>c.disabled=true);status.textContent='正在讀取世界銀行數據…';section.setAttribute('aria-busy','true');
  try{
   if(period.value!=='custom')applyPeriod();
   const result=await query({economy:economy.value,indicator:indicator.value,from:from.value,to:to.value});
   const valid=result.rows.filter(r=>r.value!==null),latest=period.value==='latest',unit=INDICATORS[result.indicator][1],frag=doc.createDocumentFragment();
   for(const row of latest?valid.slice(-1):result.rows){
    const tr=doc.createElement('tr');
    for(const value of [String(row.year),row.value===null?'—':String(row.value),unit,statusLabel(row),row.footnote||'—']){
     const td=doc.createElement('td');td.textContent=value;tr.append(td);
    }
    frag.append(tr);
   }
   body.replaceChildren(frag);
   $('query-title').textContent=ECONOMIES[result.economy]+' · '+INDICATORS[result.indicator][0]+' · '+result.first+'–'+result.last;
   $('query-source-date').textContent='來源更新：'+(result.updated||'未提供')+'；擷取時間（UTC）：'+result.fetchedAt;
   $('query-source').href=result.url;
   $('query-indicator-source').href='https://data.worldbank.org/indicator/'+result.indicator;
   section.hidden=false;last=result;
   const chart=$('query-chart');chart.hidden=true;
   if(valid.length)loadChart().then(m=>{if(last===result)m.renderChart(chart,result,unit,latest)}).catch(()=>{if(last===result){chart.textContent='圖表未能載入。';chart.hidden=false}});
   status.textContent='已讀取 '+valid.length+' / '+result.rows.length+' 年有值數據。'+(latest?(valid.length?'（僅顯示最新有值）':'（範圍內無有值年份）'):'');
  }catch{
   status.textContent='查詢失敗：請確認年度範圍或稍後重試。'+(last?' 下方保留上一次成功查詢（不是本次更新）。':'');
  }finally{running=false;controls.forEach(c=>c.disabled=false);section.setAttribute('aria-busy','false');}
 });
}
export {ECONOMIES,INDICATORS,ECONOMY_GROUPS,INDICATOR_GROUPS,querySpec,parseResult,fetchQuery,statusLabel,periodYears,mountSimpleQuery};
