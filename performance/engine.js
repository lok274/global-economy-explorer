import { digestText } from "../incidents/journal.js";
import { BASELINE } from "./baseline.js";
import { STAGE25_BASELINE } from "./baseline-v2.js";
import { STAGE26_BASELINE } from "./baseline-v3.js";
import { STAGE27_BASELINE } from "./baseline-v4.js";
import { STAGE28_BASELINE } from "./baseline-v5.js";
import { STAGE29_BASELINE } from "./baseline-v6.js";
import { STAGE30_BASELINE } from "./baseline-v7.js";
import { STAGE31_BASELINE } from "./baseline-v8.js";
import { STAGE32_BASELINE } from "./baseline-v9.js";
import { STAGE33_BASELINE } from "./baseline-v10.js";
import { STAGE34_BASELINE } from "./baseline-v11.js";
import { STAGE35_BASELINE } from "./baseline-v12.js";
import { STAGE36_BASELINE } from "./baseline-v13.js";
import { STAGE37_BASELINE } from "./baseline-v14.js";
import { STAGE38_BASELINE } from "./baseline-v15.js";
import { STAGE39_BASELINE } from "./baseline-v16.js";
import { STAGE40_BASELINE } from "./baseline-v17.js";
import { STAGE41_BASELINE } from "./baseline-v18.js";
import { STAGE42_BASELINE } from "./baseline-v19.js";
import { STAGE43_BASELINE } from "./baseline-v20.js";
import { STAGE46_BASELINE } from "./baseline-v21.js";
import { PAGES } from "../release/policy.js";
import { POLICY,BASELINE_REF,BASELINE_SCOPE,ENVIRONMENTS,LIMITS,SCENARIOS,MAX_REPORT_BYTES,need,exact,hash,int,utc } from "./policy.js";
const CURRENT_POLICY='performance-capacity-v21',WDI_INITIAL_LIMIT=300000;
const capacityKeys=['packageBytes','packageFiles','activeRuntimeBytes','activeRuntimeFiles','historicalRuntimeBytes','historicalRuntimeFiles','dataBytes','dataFiles','otherBytes','otherFiles','uniqueContentBytes'];
const pageKeys=['page','htmlBytes','cssBytes','initialJsBytes','reachableJsBytes','initialJsGzipEstimate','initialJsFiles','reachableJsFiles','largestResources'];
const size=v=>int(v,0,LIMITS.packageBytes);
const publicRel=x=>typeof x==='string'&&x.length<=320&&/^[a-zA-Z0-9_.\/-]+$/.test(x)&&x.split('/').every(s=>s&&s!=='.'&&s!=='..');
function validatePackage(p,expectedPages){
 need(exact(p,['environment','packageId','sourceScope','sourceCommit','capacity','pages'])&&ENVIRONMENTS.includes(p.environment)&&typeof p.packageId==='string'&&/^release-[a-f0-9]{64}$/.test(p.packageId)&&typeof p.sourceScope==='string'&&/^scope-[a-f0-9]{16}$/.test(p.sourceScope)&&(p.sourceCommit===null||hash(p.sourceCommit,40)),'套件識別無效');
 const c=p.capacity;need(exact(c,capacityKeys)&&capacityKeys.every(k=>k.endsWith('Files')?int(c[k],0,LIMITS.packageFiles):size(c[k])),'容量數值無效');
 need(c.packageFiles>0&&c.packageBytes>0&&c.activeRuntimeBytes+c.historicalRuntimeBytes+c.dataBytes+c.otherBytes===c.packageBytes&&c.activeRuntimeFiles+c.historicalRuntimeFiles+c.dataFiles+c.otherFiles===c.packageFiles&&c.uniqueContentBytes<=c.packageBytes,'容量分區不一致');
 need(p.environment==='production'||c.historicalRuntimeFiles===0&&c.historicalRuntimeBytes===0,'非正式套件含歷史 runtime');
 need(Array.isArray(p.pages)&&p.pages.length===expectedPages.length&&p.pages.every((v,i)=>v.page===expectedPages[i]),'頁面清單不一致');
 for(const v of p.pages){
  need(exact(v,pageKeys)&&pageKeys.slice(1,-1).every(k=>k.endsWith('Files')?int(v[k],1,LIMITS.packageFiles):size(v[k])),'頁面資源數值無效');
  need(v.htmlBytes>0&&v.initialJsBytes>0&&v.initialJsBytes<=v.reachableJsBytes&&v.initialJsFiles<=v.reachableJsFiles&&v.reachableJsBytes<=c.packageBytes&&v.cssBytes<=c.packageBytes,'頁面資源加總不一致');
  need(Array.isArray(v.largestResources)&&v.largestResources.length>=1&&v.largestResources.length<=3&&v.largestResources.every(r=>exact(r,['path','bytes'])&&publicRel(r.path)&&size(r.bytes)&&r.bytes<=v.reachableJsBytes)&&new Set(v.largestResources.map(r=>r.path)).size===v.largestResources.length,'最大資源清單不符');
 }
 return p;
}
function validatePackages(packages,pages){
 need(Array.isArray(packages)&&packages.length===ENVIRONMENTS.length,'三種環境資料必須完整');
 packages.forEach((p,i)=>{validatePackage(p,pages);need(p.environment===ENVIRONMENTS[i]&&p.sourceScope===packages[0].sourceScope&&p.sourceCommit===packages[0].sourceCommit,'不同來源或環境套件不能混合')});return packages;
}
const stage25Pages=PAGES.filter(x=>x!=='finops.html');
async function validateBaseline({digest,version=POLICY}={}){
 const versions=[POLICY,'performance-capacity-v2','performance-capacity-v3','performance-capacity-v4','performance-capacity-v5','performance-capacity-v6','performance-capacity-v7','performance-capacity-v8','performance-capacity-v9','performance-capacity-v10','performance-capacity-v11','performance-capacity-v12','performance-capacity-v13','performance-capacity-v14','performance-capacity-v15','performance-capacity-v16','performance-capacity-v17','performance-capacity-v18','performance-capacity-v19','performance-capacity-v20',CURRENT_POLICY],i=versions.indexOf(version);need(i>=0,'未知效能政策');
 const b=[BASELINE,STAGE25_BASELINE,STAGE26_BASELINE,STAGE27_BASELINE,STAGE28_BASELINE,STAGE29_BASELINE,STAGE30_BASELINE,STAGE31_BASELINE,STAGE32_BASELINE,STAGE33_BASELINE,STAGE34_BASELINE,STAGE35_BASELINE,STAGE36_BASELINE,STAGE37_BASELINE,STAGE38_BASELINE,STAGE39_BASELINE,STAGE40_BASELINE,STAGE41_BASELINE,STAGE42_BASELINE,STAGE43_BASELINE,STAGE46_BASELINE][i],refs=[BASELINE_REF,'dd27f17bf3598dd7ad7017bc9268740fcdf5e75b','1c6bbbe358fb51b6ac06f4e5767f99220cde7106','0c9a7afd56335d532df2573460b9bff6d07e02ee','492807b2e944a591130c89865093f2ed8f5f63fb','664e3187d050616d00796f9edbfaa78b6aa7fb32','fb948b2c785b9493a420f7d6ff86dc5661cfb721','513e23a98fed766ddfa5b28f56af09c6f47ebe12','7a2b953f9291f3e92c10ca2ab9d7c4fdcdfe41bf','210f91e681aa3431de21cf9e34501c48cd928183','d3a0d310f10b73e5b2abf4de6c312a738149627e','9e06a645e8be604e008ca58a3088452d512872b8','a5a33c522bcf0e6815f0fc0de24618994c7732c1','e17d1982684ae5b4569bd09109520ba649a0c4fd','64ce00501a5c08b576a3aff6818b81e693a78d6d','abe038a92a5ec81c59751da8ec9e6769c03018e1','7a54d5dbbfcff254147628df902a93fc13ef817a','d5ce99e4a0a97a886ea565106c9a1513c80b0b74','c5841eefb8822267e4d1544eea03ef7bc2cbcd71','fa9defd78e69b6aba50335b55c2247d108958d2d','2c240f6bc203dd0e9084339588951a1d90988a9f'],scopes=[BASELINE_SCOPE,'scope-c5b07f37193b286b','scope-87bcb08c8c250c46','scope-126d9cd1c6ee9cfa','scope-58656aaf243f2682','scope-092f925dfba87aa2','scope-6b4379f2cdf32c5d','scope-b66f8c25d948b32a','scope-ca304424ef310a6a','scope-04bbddc7e3727402','scope-e0b90cfce6df5c93','scope-9c5ca887006f2438','scope-3cfc44339ae48e43','scope-c12a540e1abf3ef8','scope-89a31c1027dbd546','scope-d4259021b0db1dc4','scope-1a247515eaa1defc','scope-03ac3d1f55e43f24','scope-c7a0ee06cd47e5ef','scope-5a5a0cf4649e369d','scope-2d6380b25b6cd058'];
 need(exact(b,['schemaVersion','policyVersion','referenceCommit','sourceKind','packages','sha256'])&&b.schemaVersion==='1.0.0'&&b.policyVersion===version&&b.referenceCommit===refs[i]&&b.sourceKind==='verified-local-stage'+(i===20?46:24+i)+'-packages'&&hash(b.sha256),'基線識別無效');
 validatePackages(b.packages,[stage25Pages.filter(x=>x!=='performance.html'),stage25Pages,PAGES,PAGES,PAGES,PAGES,PAGES,PAGES,PAGES,PAGES,PAGES,PAGES,PAGES,PAGES,PAGES,PAGES,PAGES,PAGES,PAGES,PAGES,PAGES][i]);need(b.packages.every(p=>p.sourceScope===scopes[i]&&p.sourceCommit===null),'基線與本機套件不符');
 const {sha256,...body}=b;need(sha256===await digestText(JSON.stringify(body),digest),'固定基線 SHA-256 不一致');return b;
}
function comparePackages(packages,baseline){
 const checks=[],add=(environment,page,metric,actual,limit)=>checks.push({environment,page,metric,actual,limit,status:actual<=limit?'pass':'fail'});
 const relative=(value,slack)=>value+Math.max(slack,Math.floor(value*LIMITS.relativeBps/10000));
 for(const p of packages){
  const latest=baseline.policyVersion===CURRENT_POLICY;
  // Preserve historical caps and bound the optional query closure.
  const b=(latest?STAGE43_BASELINE:baseline).packages.find(x=>x.environment===p.environment);
  const cap=latest&&p.environment==='production'?baseline.packages.find(x=>x.environment===p.environment):b;
  for(const key of ['packageBytes','packageFiles']){add(p.environment,null,key,p.capacity[key],Math.min(LIMITS[key],Math.floor(cap.capacity[key]*(10000+LIMITS.relativeBps)/10000)))}
  for(const page of p.pages){
   const old=b.pages.find(x=>x.page===page.page);
   if(page.page==='index.html')add(p.environment,page.page,'mainInitialJsBytes',page.initialJsBytes,LIMITS.mainInitialJsBytes);
   if(!old)add(p.environment,page.page,'newPageInitialJsBytes',page.initialJsBytes,LIMITS.newPageInitialJsBytes);
   else for(const [key,slack] of [['initialJsBytes',LIMITS.jsCssSlackBytes],['reachableJsBytes',LIMITS.jsCssSlackBytes],['cssBytes',LIMITS.jsCssSlackBytes],['htmlBytes',LIMITS.htmlSlackBytes]]){
    const wdi=latest&&page.page==='wdi-review.html',quick=wdi&&page.initialJsFiles===2&&page.initialJsBytes<=12000;
    add(p.environment,page.page,key,page[key],wdi&&key==='initialJsBytes'?Math.min(WDI_INITIAL_LIMIT,relative(old[key],slack)):relative(old[key],slack)+(quick?({reachableJsBytes:10240,htmlBytes:1024}[key]||0):0));
   }
  }
 }
 return checks;
}
function capacityForecast(current,baseline){
 const p=current[0].capacity,b=baseline.packages[0].capacity,project=(n,previous,ceiling)=>{const delta=n-previous;return {current:n,baseline:previous,delta,ceiling,headroom:Math.max(0,ceiling-n),projectedAfterThree:n+3*Math.max(0,delta),positiveGrowthStepsToCeiling:delta>0?Math.ceil(Math.max(0,ceiling-n)/delta):null}};
 return {model:'two-point-release-step-scenario-not-time-prediction',bytes:project(p.packageBytes,b.packageBytes,LIMITS.packageBytes),files:project(p.packageFiles,b.packageFiles,LIMITS.packageFiles)};
}
function validateWorkloads(w){
 need(Array.isArray(w)&&w.length===SCENARIOS.length,'負載測試清單不完整');
 return w.map((r,i)=>{const s=SCENARIOS[i];need(exact(r,['id','rows','batchOperations','batches','p50Us','p95Us','maxUs','verifiedOperations','resultSha256'])&&r.id===s.id&&r.rows===s.rows&&r.batchOperations===s.batchOperations&&r.batches===s.batches&&r.verifiedOperations===s.batchOperations*s.batches&&hash(r.resultSha256)&&int(r.p50Us)&&int(r.p95Us)&&int(r.maxUs)&&r.p50Us<=r.p95Us&&r.p95Us<=r.maxUs,'負載測試結果格式不符');
 return {...r};
 });
}
async function createReport(packages,workloads,{digest,version=packages?.[0]?.pages?.length===stage25Pages.length?POLICY:CURRENT_POLICY}={}){
 const historical=version===POLICY;
 const base=await validateBaseline({digest,version});validatePackages(packages,historical?stage25Pages:PAGES);const timings=validateWorkloads(workloads);
 const checks=comparePackages(packages,base),forecast=capacityForecast(packages,base);
 const body={schemaVersion:'1.0.0',kind:'performance-capacity-assessment',policyVersion:version,baselineSha256:base.sha256,evidenceTrust:'unattested-import-integrity-only',measurement:'verified-package-static-graph-and-bounded-node-fixtures',packages,checks,forecast,workloads:timings,budgetStatus:checks.some(c=>c.status==='fail')?'fail':'pass',timingStatus:timings.some((r,i)=>r.p95Us>SCENARIOS[i].advisoryP95Ms*1000)?'warn':'within-advisory',browserVitals:'not-measured-by-package-or-node'};
 return {...body,reportSha256:await digestText(JSON.stringify(body),digest)};
}
async function validateReport(r,{digest}={}){
 need(r&&hash(r.reportSha256)&&JSON.stringify(r).length<=MAX_REPORT_BYTES,'報告結構或大小無效');
 const expected=await createReport(r.packages,r.workloads,{digest,version:r.policyVersion});need(JSON.stringify(expected)===JSON.stringify(r),'報告指紋、基線或重算結果不一致');return expected;
}
async function readReport(file,opts={}){
 need(file&&Number.isSafeInteger(file.size)&&file.size>0&&file.size<=MAX_REPORT_BYTES,'僅接受 2 MiB 內的 JSON');
 const bytes=await file.arrayBuffer();need(bytes.byteLength===file.size&&bytes.byteLength<=MAX_REPORT_BYTES,'不符檔案大小');
 let r;try{r=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes))}catch{throw Error('無效 UTF-8 JSON')}
 return validateReport(r,opts);
}
export { CURRENT_POLICY,WDI_INITIAL_LIMIT,validatePackage,validatePackages,validateBaseline,comparePackages,capacityForecast,validateWorkloads,createReport,validateReport,readReport };
