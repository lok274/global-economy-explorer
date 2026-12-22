// Replay of bounded observations, NOT a signature and NOT replay of discarded WDI response bodies.
const {createHash}=require('node:crypto');
const {POLICY,LEGACY_VERSION,options,CODES,RETRYABLE,need}=require('./probe-policy');
const {fixedInputs}=require('./probe-engine');
const {statusCode}=require('./failure-classifier');
const hash=v=>createHash('sha256').update(JSON.stringify(v),'utf8').digest('hex');
const exact=(v,keys)=>v!==null&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k));
const integer=(v,min,max)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
const date=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v;
const stamp=v=>typeof v==='string'&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString()===v;
const validSha=v=>typeof v==='string'&&/^[a-f0-9]{40}$/.test(v);
const scopeFor=m=>({batchId:m.batchId,sourceVersion:m.sourceVersion,manifestObjectSha256:hash(m),registeredSourceDate:m.sourceLastUpdated,firstYear:m.firstYear,lastYear:m.lastYear});
function derive(manifest,rows,elapsedMs){
 const before=rows[0].sourceDate,after=rows.at(-1).sourceDate;
 const stable=date(before)&&date(after)&&before===after;
 const reachable=rows.filter(r=>r.transport==='OK').length;
 const failures=rows.filter(r=>r.contract==='SCHEMA_MISMATCH'||r.contract==='INVALID_JSON').map(r=>r.id);
 const unverified=rows.filter(r=>r.contract==='UNKNOWN'||r.contract==='SOURCE_VERSION_DRIFT').map(r=>r.id);
 const fresh=!stable?'unknown':before<manifest.sourceLastUpdated?'fail':before>manifest.sourceLastUpdated?'warn':'pass';
 const availability=reachable!==rows.length?'fail':'pass',schema=failures.length?'fail':unverified.length?'unknown':'pass';
 const health=reachable===0?(rows.every(r=>r.attempts.length===0)?'UNKNOWN':'UNAVAILABLE'):availability==='pass'&&schema==='pass'&&fresh==='pass'?'HEALTHY':'DEGRADED';
 const byCode=Object.fromEntries(CODES.filter(k=>rows.some(r=>r.transport===k||r.contract===k)).map(k=>[k,rows.filter(r=>r.transport===k||r.contract===k).length]));
 return {expected:rows.length,reachable,attempts:rows.reduce((n,r)=>n+r.attempts.length,0),retried:rows.filter(r=>r.attempts.length>1).length,unattempted:rows.filter(r=>!r.attempts.length).length,failures,unverified,before,after,stable,availability,schema,freshness:fresh,health,elapsedMs,byCode};
}
function validateRows(manifest,rows,p,elapsedMs){
 const inputs=fixedInputs(manifest);
 need(Array.isArray(rows)&&rows.length===inputs.length,'Incorrect fixed endpoint count');
 for(let i=0;i<rows.length;i++){
  const r=rows[i],isSource=i===0||i===rows.length-1,isData=!isSource&&!r?.id?.startsWith('metadata/');
  need(exact(r,['id','attempts','transport','contract','sourceDate'])&&r.id===inputs[i].file&&Array.isArray(r.attempts)&&r.attempts.length<=p.attempts,'Invalid endpoint role, order or attempts');
  need(['OK','TIMEOUT','NETWORK_ERROR','RATE_LIMITED','HTTP_5XX','HTTP_4XX','HTTP_UNEXPECTED','REDIRECT_REJECTED','INVALID_JSON','PAYLOAD_LIMIT','EMPTY_RESPONSE','BUDGET_EXCEEDED'].includes(r.transport),'Invalid transport code');
  let total=0;
  for(let j=0;j<r.attempts.length;j++){
   const a=r.attempts[j];
   need(exact(a,['code','httpStatus','elapsedMs','backoffMs'])&&CODES.slice(0,11).includes(a.code)&&integer(a.elapsedMs,0,p.timeoutMs)&&integer(a.backoffMs,0,POLICY.maxRetryAfterMs)&&(a.httpStatus===null||integer(a.httpStatus,100,599)),'Invalid attempt metadata');
   const status=statusCode(a.httpStatus);
   need(!status||status===a.code,'HTTP status inconsistent with classification');
   need(a.code!=='OK'||(a.httpStatus>=200&&a.httpStatus<300),'Successful attempt lacks valid status');
   need(!['HTTP_4XX','HTTP_5XX','RATE_LIMITED'].includes(a.code)||status===a.code,'Missing HTTP failure status');
   if(j+1<r.attempts.length)need(RETRYABLE.includes(a.code)&&a.backoffMs>=POLICY.backoffMs[j]&&(['RATE_LIMITED','HTTP_5XX'].includes(a.code)||a.backoffMs===POLICY.backoffMs[j]),'Retry after a permanent outcome or invalid backoff');
   else need(a.backoffMs===0||r.transport==='BUDGET_EXCEEDED','Last attempt unexpectedly has backoff');
   total+=a.elapsedMs+a.backoffMs;
  }
  need(total<=p.budgetMs,'Endpoint exceeded total time budget');
  if(r.attempts.length===0)need(r.transport==='BUDGET_EXCEEDED','Unattempted endpoint requires budget exhaustion');
  const last=r.attempts.at(-1);
  need(r.transport==='BUDGET_EXCEEDED'?(!last||(RETRYABLE.includes(last.code)&&r.attempts.length<p.attempts)):last?.code===r.transport,'Transport outcome inconsistent with attempts');
  need(['OK','INVALID_JSON','SCHEMA_MISMATCH','SOURCE_VERSION_DRIFT','UNKNOWN'].includes(r.contract),'Invalid contract result');
  if(r.transport!=='OK')need(r.contract===(r.transport==='INVALID_JSON'?'INVALID_JSON':'UNKNOWN')&&r.sourceDate===null,'Failed transport cannot claim validated body');
  else {
   need(r.contract!=='INVALID_JSON','Valid JSON classified as invalid');
   if(!isSource&&!isData)need(r.sourceDate===null&&['OK','SCHEMA_MISMATCH'].includes(r.contract),'Invalid indicator metadata contract');
   else if(r.contract==='SCHEMA_MISMATCH')need(r.sourceDate===null,'Invalid body cannot assert date');
   else need(date(r.sourceDate),'Missing valid source date');
  }
 }
 let exhausted=false;
 for(const r of rows){if(exhausted)need(r.attempts.length===0,'Attempt after exhausted probe budget');if(!r.attempts.length)exhausted=true;}
 const sum=rows.reduce((n,r)=>n+r.attempts.reduce((x,a)=>x+a.elapsedMs+a.backoffMs,0),0);
 // Allow one millisecond per rounded timer/read; nominal backoff can round early.
 const roundingAllowance=rows.reduce((n,r)=>n+r.attempts.length*2,0);
 need(sum<=elapsedMs+roundingAllowance&&sum<=p.budgetMs+roundingAllowance,'Aggregate attempt time inconsistent with probe budget');
 if(exhausted)need(elapsedMs===p.budgetMs,'Unattempted endpoint without exhausted budget');
 const first=rows[0],last=rows.at(-1),both=date(first.sourceDate)&&date(last.sourceDate),stable=both&&first.sourceDate===last.sourceDate;
 if(date(first.sourceDate))need(first.contract==='OK','Unexpected first source state');
 if(date(last.sourceDate))need(last.contract===(both&&!stable?'SOURCE_VERSION_DRIFT':'OK'),'Inconsistent source-before/source-after state');
 for(const r of rows.slice(1,-1).filter(r=>!r.id.startsWith('metadata/')&&date(r.sourceDate))){
  const expected=stable?(r.sourceDate===first.sourceDate?'OK':'SOURCE_VERSION_DRIFT'):(both?'SOURCE_VERSION_DRIFT':'UNKNOWN');
  need(r.contract===expected,'Inconsistent data version state');
 }
}
function createDiagnostic(manifest,{policy,policyVersion=POLICY.version,elapsedMs,rows,startedAt,completedAt,context={origin:'local',commit:null,runId:null,attempt:null}}){
 const p=options(policy);
 need([LEGACY_VERSION,POLICY.version].includes(policyVersion),'Unsupported diagnostic policy version');
 need(exact(policy,['timeoutMs','attempts','budgetMs'])&&integer(elapsedMs,0,p.budgetMs)&&stamp(startedAt)&&stamp(completedAt)&&completedAt>=startedAt,'Invalid probe time/policy');
 need(exact(context,['origin','commit','runId','attempt'])&&['local','workflow'].includes(context.origin)&&(context.commit===null||validSha(context.commit)),'Invalid probe context');
 need(context.origin==='workflow'?validSha(context.commit)&&integer(context.runId,1,Number.MAX_SAFE_INTEGER)&&integer(context.attempt,1,Number.MAX_SAFE_INTEGER):context.runId===null&&context.attempt===null,'Invalid workflow identity');
 validateRows(manifest,rows,p,elapsedMs);
 // Rebuild nested objects in fixed key order (no arbitrary keys or input-controlled serialization).
 rows=rows.map(({id,attempts,transport,contract,sourceDate})=>({id,attempts:attempts.map(({code,httpStatus,elapsedMs,backoffMs})=>({code,httpStatus,elapsedMs,backoffMs})),transport,contract,sourceDate}));
 context={origin:context.origin,commit:context.commit,runId:context.runId,attempt:context.attempt};
 const body={kind:'gese-wdi-source-diagnostic',schemaVersion:'1.0.0',policyVersion,scope:scopeFor(manifest),context,policy:p,startedAt,completedAt,elapsedMs,rows,summary:derive(manifest,rows,elapsedMs),evidenceTrust:'unattested-operational-metadata-only'};
 const report={...body,sha256:hash(body)};
 need(Buffer.byteLength(JSON.stringify(report))+1<=POLICY.maxReportBytes,'Diagnostic report exceeds size limit');return report;
}
function verifyDiagnostic(manifest,value){
 need(exact(value,['kind','schemaVersion','policyVersion','scope','context','policy','startedAt','completedAt','elapsedMs','rows','summary','evidenceTrust','sha256'])&&Buffer.byteLength(JSON.stringify(value))<=POLICY.maxReportBytes,'Invalid diagnostic format');
 const expected=createDiagnostic(manifest,{policy:value.policy,policyVersion:value.policyVersion,elapsedMs:value.elapsedMs,rows:value.rows,startedAt:value.startedAt,completedAt:value.completedAt,context:value.context});
 need(JSON.stringify(value)===JSON.stringify(expected),'Diagnostic differs from exact bounded replay');return expected;
}
function compareRecovery(manifest,prior,current){
 const a=verifyDiagnostic(manifest,prior),b=verifyDiagnostic(manifest,current);
 need(b.startedAt>=a.completedAt&&a.sha256!==b.sha256,'Recovery requires a distinct later probe');
 return {priorSha256:a.sha256,currentSha256:b.sha256,before:a.summary.health,after:b.summary.health,recovered:a.summary.health!=='HEALTHY'&&b.summary.health==='HEALTHY',resolved:a.rows.filter((r,i)=>r.contract!=='OK'&&b.rows[i].contract==='OK').map(r=>r.id),remaining:b.rows.filter(r=>r.contract!=='OK').map(r=>r.id),claim:'observed-probe-recovery-not-sla-or-publication'};
}
module.exports={scopeFor,createDiagnostic,verifyDiagnostic,compareRecovery,date};
