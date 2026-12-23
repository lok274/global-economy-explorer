// Internal proposed engineering budgets. Raw bytes and package counts, not actual network transfer or user experience.
const POLICY='performance-capacity-v1', BASELINE_REF='9d83252772a50baf70011f3cd99a8fe404db055c',BASELINE_SCOPE='scope-8d710a0e67f5daf4';
const ENVIRONMENTS=Object.freeze(['production','preview','development']);
const LIMITS=Object.freeze({mainInitialJsBytes:350000,newPageInitialJsBytes:350000,relativeBps:1000,jsCssSlackBytes:4096,htmlSlackBytes:1024,packageBytes:256*1024*1024,packageFiles:12000});
const WEB_TARGETS=Object.freeze({lcpMs:2500,inpMs:200,cls:0.1});
const SCENARIOS=Object.freeze([{id:'comparison',label:'四經濟體、50 年合成比較',rows:200,batchOperations:10,batches:20,advisoryP95Ms:150},{id:'partition',label:'合成觀測分區隔離',rows:20000,batchOperations:1,batches:20,advisoryP95Ms:250}].map(Object.freeze));
const MAX_REPORT_BYTES=2*1024*1024;
const need=(ok,msg)=>{if(!ok)throw Error(msg)};
const exact=(o,ks)=>o!==null&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).length===ks.length&&ks.every(k=>Object.hasOwn(o,k));
const hash=(v,n=64)=>typeof v==='string'&&v.length===n&&/^[a-f0-9]+$/.test(v);
const int=(v,a=0,b=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(v)&&v>=a&&v<=b;
const utc=x=>typeof x==='string'&&/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(x)&&Number.isFinite(Date.parse(x))&&new Date(x).toISOString()===x;
export { POLICY,BASELINE_REF,BASELINE_SCOPE,ENVIRONMENTS,LIMITS,WEB_TARGETS,SCENARIOS,MAX_REPORT_BYTES,need,exact,hash,int,utc };
