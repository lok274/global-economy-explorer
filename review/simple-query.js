// Live, read-only WDI lookup. Never writes to the formal or staging repositories.
const API='https://api.worldbank.org/v2/';
const ECONOMIES=Object.freeze({HKG:'香港',SGP:'新加坡',JPN:'日本',USA:'美國',CHN:'中國內地',DEU:'德國',IND:'印度',BRA:'巴西',EUU:'歐盟（WDI 合成區域）',IDN:'印尼',MEX:'墨西哥',SAU:'沙特阿拉伯',ZAF:'南非'});
const INDICATORS=Object.freeze({
 'NY.GDP.MKTP.CD':['名義 GDP（現價美元）','美元'],
 'NY.GDP.MKTP.KD.ZG':['實質 GDP 增長率','%'],
 'FP.CPI.TOTL.ZG':['消費物價通脹率','%'],
 'NV.SRV.TOTL.ZS':['服務業增加值佔 GDP 比重','%'],
 'SL.UEM.TOTL.ZS':['失業率（ILO 模型估計）','%']
});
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
 // WDI returns page=pages=total=0 and null rows for a valid empty range.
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
 const last=now.getUTCFullYear()-1;
 if(!['5','10'].includes(period))throw Error('不支援的年份範圍。');
 return {from:String(Math.max(1960,last-Number(period)+1)),to:String(last)};
}
function mountSimpleQuery(doc=document,{query=fetchQuery,now=()=>new Date()}={}){
 const $=id=>doc.getElementById(id);
 if(!$('simple-query'))return;
 const economy=$('query-economy'),indicator=$('query-indicator'),from=$('query-from'),to=$('query-to'),period=$('query-period'),custom=$('query-custom'),button=$('query-run'),status=$('query-status'),body=$('query-rows'),section=$('query-result');
 for(const [id,label] of Object.entries(ECONOMIES)){const o=doc.createElement('option');o.value=id;o.textContent=label;economy.append(o);}
 for(const [id,[label]] of Object.entries(INDICATORS)){const o=doc.createElement('option');o.value=id;o.textContent=label;indicator.append(o);}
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
 button.addEventListener('click',async()=>{
  if(running)return;
  running=true;controls.forEach(c=>c.disabled=true);status.textContent='正在讀取世界銀行數據…';section.setAttribute('aria-busy','true');
  try{
   if(period.value!=='custom')applyPeriod();
   const result=await query({economy:economy.value,indicator:indicator.value,from:from.value,to:to.value});
   const fragment=doc.createDocumentFragment();
   for(const row of result.rows){
    const tr=doc.createElement('tr');
    for(const value of [String(row.year),row.value===null?'—':String(row.value),INDICATORS[result.indicator][1],statusLabel(row),row.footnote||'—']){
     const td=doc.createElement('td');td.textContent=value;tr.append(td);
    }
    fragment.append(tr);
   }
   body.replaceChildren(fragment);
   $('query-title').textContent=ECONOMIES[result.economy]+' · '+INDICATORS[result.indicator][0]+' · '+result.first+'–'+result.last;
   $('query-source-date').textContent='來源更新：'+(result.updated||'未提供')+'；擷取時間（UTC）：'+result.fetchedAt;
   $('query-source').href=result.url;
   $('query-indicator-source').href='https://data.worldbank.org/indicator/'+result.indicator;
   section.hidden=false;last=result;
   status.textContent='已讀取 '+result.rows.filter(r=>r.value!==null).length+' / '+result.rows.length+' 年有值數據。';
  }catch{
   status.textContent='查詢失敗：請確認年度範圍或稍後重試。'+(last?' 下方保留上一次成功查詢（不是本次更新）。':'');
  }finally{running=false;controls.forEach(c=>c.disabled=false);section.setAttribute('aria-busy','false');}
 });
}
export {ECONOMIES,INDICATORS,querySpec,parseResult,fetchQuery,statusLabel,periodYears,mountSimpleQuery};
