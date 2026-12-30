import { CURRENT } from "./current-measurements.js";
import { PAGES } from "../release/policy.js";
import { POLICY,BASELINE_REF,BASELINE_SCOPE,ENVIRONMENTS,LIMITS,SCENARIOS,MAX_REPORT_BYTES,need,exact,hash,int } from "./policy.js";
const CURRENT_POLICY='performance-capacity-v42',PREVIOUS_POLICY='performance-capacity-v21',WDI_INITIAL_LIMIT=300000;
const wdiJsKiB=[71,75,91,101,111,121,128,135,142,150,156,160,164,168,172,176,192,200,218,234,250,458];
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
  const largest=v.largestResources;
  need(Array.isArray(largest)&&int(largest.length,1,3)&&largest.every(r=>exact(r,['path','bytes'])&&publicRel(r.path)&&size(r.bytes)&&r.bytes<=v.reachableJsBytes)&&new Set(largest.map(r=>r.path)).size===largest.length,'最大資源清單不符');
 }
 return p;
}
function validatePackages(packages,pages){
 need(Array.isArray(packages)&&packages.length===ENVIRONMENTS.length,'三種環境資料必須完整');
 packages.forEach((p,i)=>{validatePackage(p,pages);need(p.environment===ENVIRONMENTS[i]&&p.sourceScope===packages[0].sourceScope&&p.sourceCommit===packages[0].sourceCommit,'不同來源或環境套件不能混合')});return packages;
}
const stage25Pages=PAGES.filter(x=>x!=='finops.html');
// Keep Web Crypto here so the performance console needs no incident journal.
async function digestText(text,digest=globalThis.crypto?.subtle){
 need(digest,'Web Crypto SHA-256 required');
 const bytes=await digest.digest('SHA-256',new TextEncoder().encode(text));
 return Array.from(new Uint8Array(bytes),n=>n.toString(16).padStart(2,'0')).join('');
}
function restoreBaseline(table,version){
 const record=table.records.find(r=>r.policyVersion===version);
 need(record,'缺少效能基線');
 const packages=record.packages.map(p=>{
  need(p.capacity.length===capacityKeys.length,'容量欄位不完整');
  const capacity=Object.fromEntries(capacityKeys.map((key,i)=>[key,p.capacity[i]]));
  const pages=p.pages.map(([htmlBytes,id],i)=>{
   const [cssBytes,initialJsBytes,reachableJsBytes,initialJsGzipEstimate,initialJsFiles,reachableJsFiles,ids]=table.measurements[id];
   const largestResources=ids.map(k=>{const [path,bytes]=table.resources[k];return {path,bytes}});
   return {page:PAGES[i],htmlBytes,cssBytes,initialJsBytes,reachableJsBytes,initialJsGzipEstimate,initialJsFiles,reachableJsFiles,largestResources};
  });
  return {...p,capacity,pages};
 });
 return {...record,packages};
}
// Policies v21–42 compare pages and local packages to Stage 43. Only the
// production capacity and the displayed baseline advance to Stage 46.
const STAGE43_POLICY='performance-capacity-v20';
const STAGE43_BASELINE=restoreBaseline(CURRENT,STAGE43_POLICY);
// Version-ordered commit, scope and SHA-256 pins from the immutable originals.
// No derived table or imported report is allowed to choose the expected hash.
const pins=[
 [BASELINE_REF,BASELINE_SCOPE,'c43731cf13cb694068b11405560d2f8ee41dbeee505ded208deea908d5c39574'],
 ['dd27f17bf3598dd7ad7017bc9268740fcdf5e75b','scope-c5b07f37193b286b','75be27839cab9f36f6d4497612664d4738aaceb2f344324e6fb157b12a87df32'],
 ['1c6bbbe358fb51b6ac06f4e5767f99220cde7106','scope-87bcb08c8c250c46','ddc8275cb5de1c6fb8fca3fb6c6a9b0b81f25bb87120aecdbd7499a5d39fe409'],
 ['0c9a7afd56335d532df2573460b9bff6d07e02ee','scope-126d9cd1c6ee9cfa','de18c2dc2034aadb8f8786e3e7aae5d70a4a20d7c284ceaf8a4f5bb7a8feabf1'],
 ['492807b2e944a591130c89865093f2ed8f5f63fb','scope-58656aaf243f2682','9ff9f0b0bc437e5931d83e99e7d8c75696b92eeed0b5d24d3fdf983f8579d62f'],
 ['664e3187d050616d00796f9edbfaa78b6aa7fb32','scope-092f925dfba87aa2','cbaab89450f6620bfdd08fe44202f4a3e13bcba4ac96409801a611863987275a'],
 ['fb948b2c785b9493a420f7d6ff86dc5661cfb721','scope-6b4379f2cdf32c5d','2839352aefe1c4457990aa04a189e3f46cf7faa5276b67292c55971db11b54d0'],
 ['513e23a98fed766ddfa5b28f56af09c6f47ebe12','scope-b66f8c25d948b32a','a0780937397d4e15c35ab31e1ef05a648024559f416182fb9f8deb81c18d149d'],
 ['7a2b953f9291f3e92c10ca2ab9d7c4fdcdfe41bf','scope-ca304424ef310a6a','dd2c769d67291149676652574428adcb9dd8ab5211caf4ef82f2e36def4c52a8'],
 ['210f91e681aa3431de21cf9e34501c48cd928183','scope-04bbddc7e3727402','361944e468c784b3c5a066badb99156671b9fc6931a076d240eeffbb4477695a'],
 ['d3a0d310f10b73e5b2abf4de6c312a738149627e','scope-e0b90cfce6df5c93','103452e0e60641cde181e2b27df4388db4737ef19605936d32eb3df267860f38'],
 ['9e06a645e8be604e008ca58a3088452d512872b8','scope-9c5ca887006f2438','4ddd3d5627abe6ececccd25f45339e7d841f38bf0822eb9c7f7ff198a348c05d'],
 ['a5a33c522bcf0e6815f0fc0de24618994c7732c1','scope-3cfc44339ae48e43','6967d7aa026a4bfc204c2f335fe843f9d329f4a5eb36bc15c8f97fc1781bfbf7'],
 ['e17d1982684ae5b4569bd09109520ba649a0c4fd','scope-c12a540e1abf3ef8','4d7a564780cd28459170097e19ea5c66af42e2035062240838c77325bf11fbdb'],
 ['64ce00501a5c08b576a3aff6818b81e693a78d6d','scope-89a31c1027dbd546','509e3d44bc082484dada8e2cdf1a2841b52e787da23ec9ad871fa224f9caddbc'],
 ['abe038a92a5ec81c59751da8ec9e6769c03018e1','scope-d4259021b0db1dc4','294e5cc6063fb7f3ff8da54ed9c74c2fde3d193f6dcbb767205b891f9f3cb9b0'],
 ['7a54d5dbbfcff254147628df902a93fc13ef817a','scope-1a247515eaa1defc','540f188003d2ee820c989a90b7b8584595804886074ae5c5e4b8f6323abf1e93'],
 ['d5ce99e4a0a97a886ea565106c9a1513c80b0b74','scope-03ac3d1f55e43f24','79175c36af593befa25b8f6de74574601a8381554a01ed96cd166398dc69f366'],
 ['c5841eefb8822267e4d1544eea03ef7bc2cbcd71','scope-c7a0ee06cd47e5ef','089031e16d2f141582f8f954826459cb63148761ae50d8a316023bc88c109977'],
 ['fa9defd78e69b6aba50335b55c2247d108958d2d','scope-5a5a0cf4649e369d','52a5c48239ce6da79805053fbec7df6300c16ea1aed6916e11ff11191707f6df'],
 ['2c240f6bc203dd0e9084339588951a1d90988a9f','scope-2d6380b25b6cd058','617db0357ab2d8583f4c338f0a68ec40eb7ce0ec5d4dac0a17cedfe5665a17d9']
];
async function validateBaseline({digest,version=POLICY}={}){
 need(typeof version==='string','未知效能政策');
 if(/^performance-capacity-v(?:2[2-9]|3\d|4[0-2])$/.test(version))return validateBaseline({digest,version:PREVIOUS_POLICY});
 const versions=Array.from({length:21},(_,i)=>i?'performance-capacity-v'+(i+1):POLICY),i=versions.indexOf(version);need(i>=0,'未知效能政策');
 let table=CURRENT;
 if(i<19){
  try{table=(await import('./historical-measurements.js')).HISTORY}
  catch{throw Error('無法載入歷史基線。請檢查連線，重新整理頁面後再試。')}
 }
 const b=restoreBaseline(table,version);
 const [referenceCommit,scope,expected]=pins[i];
 need(exact(b,['schemaVersion','policyVersion','referenceCommit','sourceKind','packages','sha256'])&&b.schemaVersion==='1.0.0'&&b.policyVersion===version&&b.referenceCommit===referenceCommit&&b.sourceKind==='verified-local-stage'+(i===20?46:24+i)+'-packages'&&hash(b.sha256),'基線識別無效');
 validatePackages(b.packages,i===0?stage25Pages.filter(x=>x!=='performance.html'):i===1?stage25Pages:PAGES);need(b.packages.every(p=>p.sourceScope===scope&&p.sourceCommit===null),'基線與本機套件不符');
 const {sha256,...body}=b;
 need(sha256===expected&&expected===await digestText(JSON.stringify(body),digest),'固定基線 SHA-256 不一致');
 if(version===PREVIOUS_POLICY)await validateBaseline({digest,version:STAGE43_POLICY});
 return b;
}
function comparePackages(packages,baseline,version=baseline.policyVersion){
 const checks=[],add=(environment,page,metric,actual,limit)=>checks.push({environment,page,metric,actual,limit,status:actual<=limit?'pass':'fail'});
 const relative=(value,slack)=>value+Math.max(slack,Math.floor(value*LIMITS.relativeBps/10000));
 for(const p of packages){
  const env=p.environment,latest=baseline.policyVersion===PREVIOUS_POLICY,v=+version.slice(22);
  const match=x=>x.packages.find(y=>y.environment===env);
  const b=match(latest?STAGE43_BASELINE:baseline),cap=latest&&env==='production'?match(baseline):b;
  for(const key of ['packageBytes','packageFiles']){
   const extra=v===42&&env!=='production'&&key==='packageFiles'?5:0;
   add(env,null,key,p.capacity[key],Math.min(LIMITS[key],Math.floor(cap.capacity[key]*(10000+LIMITS.relativeBps)/10000)+extra));
  }
  for(const page of p.pages){
   const path=page.page,old=b.pages.find(x=>x.page===path);
   if(path==='index.html')add(env,path,'mainInitialJsBytes',page.initialJsBytes,LIMITS.mainInitialJsBytes);
   if(!old)add(env,path,'newPageInitialJsBytes',page.initialJsBytes,LIMITS.newPageInitialJsBytes);
   else for(const key of ['initialJsBytes','reachableJsBytes','cssBytes','htmlBytes']){
    const wdi=latest&&path==='wdi-review.html',quick=wdi&&page.initialJsFiles===2&&page.initialJsBytes<=(v>=23?24000:12000);
    const extra=quick?({reachableJsBytes:wdiJsKiB[v-21]*1024,cssBytes:v>=37?[5120,5120,6656,7680,8704,10752][v-37]:0,htmlBytes:v>=37?3072:1024}[key]||0):0;
    const budget=relative(old[key],key==='htmlBytes'?LIMITS.htmlSlackBytes:LIMITS.jsCssSlackBytes)+extra;
    add(env,path,key,page[key],wdi&&key==='initialJsBytes'?Math.min(WDI_INITIAL_LIMIT,budget):budget);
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
 const base=await validateBaseline({digest,version});validatePackages(packages,version===POLICY?stage25Pages:PAGES);const timings=validateWorkloads(workloads);
 const checks=comparePackages(packages,base,version),forecast=capacityForecast(packages,base);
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
