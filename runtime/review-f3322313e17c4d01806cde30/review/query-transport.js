// Deferred only after the fixed allowlist and year range pass in simple-query.js.
import {querySpec} from './simple-query.js';
const MAX_BYTES=512*1024;
class SourceHttpError extends Error{
 constructor(response){super('來源暫不可用（HTTP '+response.status+'）。');this.retry=[502,503,504].includes(response.status)&&!response.headers.has('Retry-After')}
}
const retryableGateway=e=>e instanceof SourceHttpError&&e.retry;
// Fixed labels only, never surface arbitrary server or exception text.
function failureLabel(e){
 const http=/^來源暫不可用（HTTP ([1-5]\d\d)）。$/.exec(e?.message);
 return http?'HTTP '+http[1]:e?.name==='TimeoutError'||e?.name==='AbortError'?'逾時／中止':/^(來源|(?:地圖比較|查詢)範圍不符)/.test(e?.message)?'來源驗證失敗':e?.name==='TypeError'?'連線／讀取失敗':'查詢失敗';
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
async function readBounded(response,limit=MAX_BYTES){
 if(!response.body)throw Error('來源沒有回應內容。');
 const reader=response.body.getReader(),decoder=new TextDecoder('utf-8',{fatal:true});let size=0,text='';
 try{for(;;){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>limit)throw Error('來源回應過大。');text+=decoder.decode(value,{stream:true})}text+=decoder.decode();}
 finally{await reader.cancel().catch(()=>{});}
 try{return JSON.parse(text)}catch{throw Error('來源沒有回傳有效 JSON。')}
}
async function readQuery(input,{fetcher,now,signal}){
 const spec=querySpec({economy:input.economy,indicator:input.indicator,from:input.first,to:input.last},now());
 const timeout=AbortSignal.timeout(15000);
 const response=await fetcher(spec.url,{method:'GET',credentials:'omit',redirect:'error',cache:'no-store',referrerPolicy:'no-referrer',signal:signal?AbortSignal.any([timeout,signal]):timeout,headers:{Accept:'application/json'}});
 if(!response.ok){const error=new SourceHttpError(response);await response.body?.cancel().catch(()=>{});throw error}
 const result=parseResult(await readBounded(response),spec);
 return {...spec,...result,fetchedAt:now().toISOString()};
}
export {parseResult,readQuery,readBounded,SourceHttpError,failureLabel,retryableGateway};
