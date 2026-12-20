// Bounded anonymous HTTPS evidence capture. No user-supplied URLs, redirects, cookies or uploads.
const {performance}=require('node:perf_hooks'),{sha256,requireOk:ok}=require('../review/packet');
const {retryDelay}=require('../monitoring/failure-classifier');
const POLICY=Object.freeze({id:'wdi-source-acquisition-1',timeoutMs:10000,budgetMs:180000,attempts:2,maxResponseBytes:1024*1024,maxTotalBytes:12*1024*1024,maxRequests:48});
const CODES=Object.freeze(['OK','TIMEOUT','NETWORK_ERROR','RATE_LIMITED','HTTP_5XX','HTTP_4XX','HTTP_UNEXPECTED','REDIRECT_REJECTED','INVALID_CONTENT_TYPE','INVALID_JSON','INVALID_UTF8','PAYLOAD_LIMIT','EMPTY_RESPONSE','BUDGET_EXCEEDED','TOTAL_PAYLOAD_LIMIT']);
const retryable=new Set(['TIMEOUT','NETWORK_ERROR','RATE_LIMITED','HTTP_5XX']);
const media=(s,kind)=>kind==='json'?(s==='application/json'||/^application\/[a-z0-9.+-]+\+json$/.test(s)):s==='text/html'||s==='application/xhtml+xml'||s==='text/plain';
const fail=code=>Object.assign(Error(code),{code});
const utf8=b=>{try{return new TextDecoder('utf-8',{fatal:true}).decode(b)}catch{throw fail('INVALID_UTF8')}};
function parseBody(b,kind){const t=utf8(b);if(!t.trim())throw fail('EMPTY_RESPONSE');if(kind==='json'){try{return JSON.parse(t)}catch{throw fail('INVALID_JSON')}}return null}
function exactRequest(req){
 const u=new URL(req.url);
 ok(u.protocol==='https:'&&!u.username&&!u.password&&!u.hash&&!u.port&&['api.worldbank.org','data.worldbank.org','datahelpdesk.worldbank.org','databank.worldbank.org','www.worldbank.org','datacatalog.worldbank.org','ilostat.ilo.org'].includes(u.hostname),'Invalid official HTTPS endpoint');
 ok((req.kind==='json'&&u.hostname==='api.worldbank.org')||(req.kind==='document'&&u.hostname!=='api.worldbank.org'),'Endpoint type mismatch');
}
function deadline(task,ms){
 const ctl=new AbortController();let timer;
 const timed=new Promise((_,reject)=>{timer=setTimeout(()=>{reject(fail('TIMEOUT'));ctl.abort()},ms)});
 return Promise.race([Promise.resolve().then(()=>task(ctl.signal)),timed]).finally(()=>{clearTimeout(timer);ctl.abort()});
}
function errorCode(e,http){if(CODES.includes(e?.code))return e.code;if(e?.name==='AbortError'||e?.name==='TimeoutError')return 'TIMEOUT';if(http===429)return 'RATE_LIMITED';if(http>=500&&http<=599)return 'HTTP_5XX';if(http>=400&&http<=499)return 'HTTP_4XX';return 'NETWORK_ERROR'}
function row(req,code,httpStatus=null,contentType=null,b=null,attempts=0){
 return {id:req.id,code,httpStatus,contentType,attempts,byteLength:b?.length??0,sha256:b?sha256(b):null,bodyBase64:b?b.toString('base64'):null};
}
async function one(req,fetcher,ms,maxBytes){
 let http=null,retryAfter=null;
 try{
  const result=await deadline(async signal=>{
   const res=await fetcher(req.url,{method:'GET',redirect:'manual',credentials:'omit',cache:'no-store',headers:{Accept:req.kind==='json'?'application/json':'text/html, text/plain;q=0.9'},signal});
   http=Number.isInteger(res?.status)&&res.status>=100&&res.status<=599?res.status:null;retryAfter=res?.headers?.get('retry-after')??null;
   const dispose=()=>{try{void res?.body?.cancel().catch(()=>{})}catch{}};
   if(res?.redirected||res?.url&&res.url!==req.url||http>=300&&http<=399){dispose();throw fail('REDIRECT_REJECTED')}
   if(http!==200){dispose();throw fail(http===429?'RATE_LIMITED':http>=500?'HTTP_5XX':http>=400?'HTTP_4XX':'HTTP_UNEXPECTED')}
   const type=(res.headers?.get('content-type')??'').split(';')[0].trim().toLowerCase();
   if(!media(type,req.kind)){dispose();throw fail('INVALID_CONTENT_TYPE')}
   const len=res.headers?.get('content-length');
   if(len&&/^\d+$/.test(len)&&Number(len)>maxBytes){dispose();throw fail('PAYLOAD_LIMIT')}
   if(!res.body){throw fail('EMPTY_RESPONSE')}
   const reader=res.body.getReader(),parts=[];let total=0;
   const cancel=()=>{try{void reader.cancel().catch(()=>{})}catch{}};
   signal.addEventListener('abort',cancel,{once:true});
   try{for(;;){const {done,value}=await reader.read();if(done)break;if(signal.aborted)throw fail('TIMEOUT');total+=value.byteLength;if(total>maxBytes)throw fail('PAYLOAD_LIMIT');parts.push(Buffer.from(value))}}
   finally{signal.removeEventListener('abort',cancel);cancel()}
   const bytes=Buffer.concat(parts);parseBody(bytes,req.kind);return {bytes,type};
  },ms);
  return {...result,code:'OK',httpStatus:http,retryAfter};
 }catch(e){return {code:errorCode(e,http),httpStatus:http,retryAfter}}
}
async function capture(requests,options={}){
 const {fetcher=globalThis.fetch,clock=()=>performance.now(),wallClock=()=>Date.now(),wait=ms=>new Promise(r=>setTimeout(r,ms))}=options;
 const limits={};for(const k of ['timeoutMs','budgetMs','attempts','maxResponseBytes','maxTotalBytes']){const v=options[k]??POLICY[k];ok(Number.isSafeInteger(v)&&v>=1&&v<=POLICY[k],'Acquisition override exceeds policy');limits[k]=v}
 ok(Array.isArray(requests)&&requests.length>0&&requests.length<=POLICY.maxRequests&&new Set(requests.map(r=>r.id)).size===requests.length,'Invalid acquisition plan');
 requests.forEach(exactRequest);const start=clock();let bytes=0;const captures=[];
 for(const req of requests){
  if(bytes>=limits.maxTotalBytes){captures.push(row(req,'TOTAL_PAYLOAD_LIMIT'));continue}
  let output=row(req,'BUDGET_EXCEEDED');
  for(let i=1;i<=limits.attempts;i++){
   const remaining=limits.budgetMs-Math.max(0,clock()-start);if(remaining<=0)break;
   const max=Math.min(limits.maxResponseBytes,limits.maxTotalBytes-bytes);
   const v=await one(req,fetcher,Math.max(1,Math.min(remaining,limits.timeoutMs)),max);
   if(v.code==='OK'){bytes+=v.bytes.length;output=row(req,'OK',v.httpStatus,v.type,v.bytes,i);break}
   output=row(req,v.code,v.httpStatus,null,null,i);
   if(!retryable.has(v.code)||i===limits.attempts)break;
   const delay=retryDelay(v.code,i,v.retryAfter,wallClock());const left=limits.budgetMs-Math.max(0,clock()-start);
   if(delay===null||left<=delay)break;
   try{await deadline(()=>wait(delay),left)}catch{break}
  }
  captures.push(output);
 }
 return captures;
}
function decode(req,c){
 const ks=['id','code','httpStatus','contentType','attempts','byteLength','sha256','bodyBase64'];
 ok(c&&typeof c==='object'&&!Array.isArray(c)&&Object.keys(c).length===ks.length&&ks.every(k=>Object.hasOwn(c,k))&&c.id===req.id&&CODES.includes(c.code),'Invalid capture record');
 ok(c.httpStatus===null||Number.isInteger(c.httpStatus)&&c.httpStatus>=100&&c.httpStatus<=599,'Invalid HTTP status');
 ok(Number.isInteger(c.attempts)&&c.attempts>=0&&c.attempts<=POLICY.attempts,'Invalid acquisition attempts');
 if(c.code!=='OK'){ok((c.attempts>0||['BUDGET_EXCEEDED','TOTAL_PAYLOAD_LIMIT'].includes(c.code))&&c.contentType===null&&c.byteLength===0&&c.sha256===null&&c.bodyBase64===null,'Failed capture carries bytes');return null}
 ok(c.httpStatus===200&&c.attempts>0&&typeof c.contentType==='string'&&media(c.contentType,req.kind)&&Number.isSafeInteger(c.byteLength)&&c.byteLength>0&&c.byteLength<=POLICY.maxResponseBytes&&typeof c.bodyBase64==='string'&&c.bodyBase64.length<=Math.ceil(POLICY.maxResponseBytes/3)*4,'Invalid successful capture');
 const b=Buffer.from(c.bodyBase64,'base64');
 ok(b.length===c.byteLength&&b.toString('base64')===c.bodyBase64&&sha256(b)===c.sha256,'Captured evidence byte/hash mismatch');
 return {bytes:b,doc:parseBody(b,req.kind)};
}
module.exports={POLICY,CODES,capture,decode};
