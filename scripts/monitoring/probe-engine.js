// Sequential source-before/source-after probe; reuses the existing ETL bounded reader.
// No upload, cache, data fallback, publication or raw response persistence.
const etl=require('../etl/wdi'),{performance}=require('node:perf_hooks');
const {POLICY,options,RETRYABLE,need}=require('./probe-policy');
const {classify,retryDelay}=require('./failure-classifier');
const elapsed=(clock,start)=>Math.max(0,Math.floor(clock()-start));
function fixedInputs(manifest){
 const list=etl.requests(manifest.firstYear,manifest.lastYear).filter(r=>!r.file.startsWith('crosscheck/'));
 need(list.length===12&&new Set(list.map(r=>r.file)).size===12,'Unexpected fixed endpoint contract');
 const expected=['metadata/source.json',...manifest.series.flatMap(s=>[s.code+'.json','metadata/'+s.code+'.json']),'metadata/source-after.json'];
 need(expected.length===12&&expected.every((id,i)=>id===list[i].file)&&list.every(r=>{const u=new URL(r.url);return u.origin==='https://api.worldbank.org'&&!u.username&&!u.password&&!u.hash}),'Unexpected fixed endpoint contract');
 return list;
}
// Native fetch honors the signal; race also bounds non-cooperative injected fetchers and body reads.
async function withinDeadline(task,ms){
 const controller=new AbortController();let timer;
 const timeout=new Promise((_,reject)=>{timer=setTimeout(()=>{const e=new Error('Probe timed out');e.name='TimeoutError';controller.abort(e);reject(e)},ms)});
 try{return await Promise.race([Promise.resolve().then(()=>task(controller.signal)),timeout])}finally{clearTimeout(timer);controller.abort()}
}
// A role owns only the remaining time minus the first-attempt reserve for later
// roles. Fix this reserve at entry: a retry must not rebalance and consume it.
// A small caller-supplied budget can reduce the reserve, never increase a cap.
function roleWindow(policy,remaining,rolesLeft,totalRoles){
 const left=Math.max(0,remaining);
 const share=Math.min(policy.timeoutMs,Math.floor(policy.budgetMs/totalRoles),Math.floor(left/rolesLeft));
 return left-share*(rolesLeft-1);
}
async function runEndpoints(manifest,opts={}){
 const {fetcher=globalThis.fetch,wait=ms=>new Promise(r=>setTimeout(r,ms)),clock=()=>performance.now(),wallClock=()=>Date.now()}=opts;
 const policy=options(opts),inputs=fixedInputs(manifest),started=clock(),results=[];
 const minimumRetry=Math.min(POLICY.minRetryWindowMs,policy.timeoutMs);
 for(let index=0;index<inputs.length;index++){
  const req=inputs[index],offset=elapsed(clock,started);
  const deadline=Math.min(policy.budgetMs,offset+roleWindow(policy,policy.budgetMs-offset,inputs.length-index,inputs.length));
  const attempts=[];let body,code='BUDGET_EXCEEDED';
  for(let i=0;i<policy.attempts;i++){
   const remaining=deadline-elapsed(clock,started);
   if(remaining<=0||(i>0&&remaining<minimumRetry)){code='BUDGET_EXCEEDED';break}
   const ms=Math.min(policy.timeoutMs,remaining),at=clock();let httpStatus=null,retryAfter=null,attemptedCode;
   try{
    body=await withinDeadline(async signal=>{
     const raw=await etl.fetchBytes(req.url,{attempts:1,timeoutMs:ms,signal,fetcher:async(url,init)=>{
      need(url===req.url&&init.redirect==='error','Unexpected probe URL');
      const res=await fetcher(url,{...init,credentials:'omit'});
      if(res.redirected){const err=Error('Redirect refused');err.code='REDIRECT_REJECTED';throw err}
      httpStatus=Number.isInteger(res.status)?res.status:null;retryAfter=res.headers?.get('retry-after')??null;
      return res;
     }});
     try{return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(raw))}catch{const e=Error('Invalid UTF-8 JSON');e.code='INVALID_JSON';throw e}
    },ms);
    attemptedCode='OK';
   }catch(e){attemptedCode=classify(e,httpStatus)}
   const duration=Math.min(ms,elapsed(clock,at));
   code=attemptedCode;
   const a={code:attemptedCode,httpStatus,elapsedMs:duration,backoffMs:0};attempts.push(a);
   if(code==='OK'||!RETRYABLE.includes(code)||i+1>=policy.attempts)break;
   const delay=retryDelay(code,i+1,retryAfter,wallClock());
   if(delay===null)break;
   const left=deadline-elapsed(clock,started);
   // Do not spend a backoff merely to launch a near-zero-time request.
   if(left<delay+minimumRetry){code='BUDGET_EXCEEDED';break}
   try{await withinDeadline(()=>wait(delay),left);a.backoffMs=delay}catch{code='BUDGET_EXCEEDED';break}
  }
  results.push({id:req.file,attempts,transport:code,body});
 }
 return {policy,elapsedMs:Math.min(policy.budgetMs,elapsed(clock,started)),results};
}
module.exports={fixedInputs,roleWindow,runEndpoints};
