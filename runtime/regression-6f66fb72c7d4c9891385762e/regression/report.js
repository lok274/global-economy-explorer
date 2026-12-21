import { REGRESSION_PROFILE, SUITES } from "./suites.js";
const MAX_REPORT_BYTES=64*1024;
const exact=(o,keys)=>o!==null&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).length===keys.length&&keys.every(k=>Object.hasOwn(o,k));
const sha=(s,n)=>typeof s==='string'&&s.length===n&&/^[a-f0-9]+$/.test(s);
const utc=s=>typeof s==='string'&&s.length===24&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString()===s;
const integer=(v,min,max)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
const need=(ok,msg)=>{if(!ok)throw Error(msg)};
function validateReport(r,{releaseId,baselineSha256}){
 need(exact(r,['schemaVersion','profile','releaseId','baselineSha256','origin','commit','runId','attempt','startedAt','completedAt','checks','status']),'報告欄位不合格');
 need(r.schemaVersion==='1.0.0'&&r.profile===REGRESSION_PROFILE,'未支援的報告或測試清單版本');
 need(/^scope-[a-f0-9]{16}$/.test(r.releaseId)&&r.releaseId===releaseId&&sha(r.baselineSha256,64)&&r.baselineSha256===baselineSha256,'報告與目前頁面的驗收版本或歷史基線不符');
 const digits=(s,n)=>typeof s==='string'&&s.length<=n&&/^[1-9][0-9]*$/.test(s);
 need((r.origin==='workflow'&&sha(r.commit,40)&&digits(r.runId,20)&&digits(r.attempt,9))||(r.origin==='local'&&(r.commit===null||sha(r.commit,40))&&r.runId===null&&r.attempt===null),'報告執行識別不合格');
 need(utc(r.startedAt)&&utc(r.completedAt)&&r.completedAt>=r.startedAt,'報告時間不合格');
 need(Array.isArray(r.checks)&&r.checks.length===SUITES.length,'缺少或多出測試項目');
 const checks=r.checks.map((c,i)=>{
  need(exact(c,['id','status','exitCode','durationMs'])&&c.id===SUITES[i].id&&integer(c.durationMs,0,1200000),'測試順序、欄位或耗時不合格');
  need((c.status==='pass'&&c.exitCode===0)||(c.status==='fail'&&integer(c.exitCode,1,255))||(['error','timeout'].includes(c.status)&&c.exitCode===null),'測試狀態或 exit code 不一致');
  return Object.freeze({...c});
 });
 const status=checks.every(c=>c.status==='pass')?'pass':'fail';
 need(r.status===status,'整體結果與個別測試不一致');
 return Object.freeze({...r,checks:Object.freeze(checks),status});
}
async function readReport(file,context){
 need(file&&Number.isSafeInteger(file.size)&&file.size>0&&file.size<=MAX_REPORT_BYTES,'僅接受不超過 64 KiB 的 JSON 報告');
 const bytes=await file.arrayBuffer();
 need(bytes.byteLength===file.size&&bytes.byteLength<=MAX_REPORT_BYTES,'報告大小不符');
 let r;
 try{r=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes))}catch{throw Error('報告不是有效 UTF-8 JSON')}
 return validateReport(r,context);
}
export { MAX_REPORT_BYTES, validateReport, readReport };
