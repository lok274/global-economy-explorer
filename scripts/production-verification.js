// Read-only, bounded post-deployment verification. Never deploys or publishes data.
const fs=require('node:fs'),path=require('node:path'),{createHash,webcrypto}=require('node:crypto');
const {verifyPackage,sourceCommit,referenceProbeTargets}=require('./release-management');
const {verifySnapshot}=require('./disaster-recovery');
const sha=b=>createHash('sha256').update(b).digest('hex');
const need=(ok,msg)=>{if(!ok)throw Error(msg)};
const ENV=['production','preview','development'],CONCURRENCY=8,MAX_TARGETS=256,MAX_BYTES=24*1024*1024;
const FIXED=['README.md','agent.md','SECURITY.md','app/core/theme-prepaint.js','app/styles/theme.css',
 'docs/release-management.md','docs/simplified-operations.md','docs/disaster-recovery.md','docs/incident-management.md','docs/configuration-management.md','docs/observability-monitoring.md','docs/performance-management.md','docs/etl-pipeline.md',
 'data/acceptance-release.js','data/monitoring-baseline.js','data/wdi-batch-catalog.js','data/publication-ledger.json','data/reference-publication-ledger.json','data/reference-publication.js','data/official-observations.js',
 'data/partitions/published/reported.js','data/partitions/published/estimate.js','data/partitions/published/forecast.js'];
function readReport(file){
 const p=path.resolve(file),s=fs.lstatSync(p);
 need(s.isFile()&&fs.realpathSync(p)===p&&s.size>0&&s.size<=2*1024*1024,'Unsafe or oversized evidence report');
 return JSON.parse(fs.readFileSync(p,'utf8'));
}
function checkDigest(report,label){
 const {reportSha256,...body}=report;
 need(reportSha256===sha(JSON.stringify(body)),label+' report digest mismatch');
}
async function validateEvidence(commit,manifests,snapshot,restore,front,perf,host){
 const {PAGES}=await import('../release/policy.js');
 const {validateReport:validateRestore}=await import('../recovery/contract.js');
 const {validateReport:validatePerformance}=await import('../performance/engine.js');
 need(/^[a-f0-9]{40}$/.test(commit),'Expected exact source commit');
 need(manifests.length===3&&ENV.every((e,i)=>manifests[i].environment===e),'Expected three independent environments');
 const [prod,preview]=manifests,scope=prod.sourceScope;
 need(manifests.every(m=>m.sourceCommit===commit&&m.sourceScope===scope&&m.configurationSha256===prod.configurationSha256&&m.configurationRevision===prod.configurationRevision)&&new Set(manifests.map(m=>m.packageId)).size===3,'Package identity mismatch');
 need(snapshot.sourceCommit===commit&&snapshot.scope===scope&&snapshot.captureKind==='git-tree','Continuity source identity mismatch');
 validateRestore(restore,snapshot);
 need(restore.assessment.checkpointTarget==='within-target'&&restore.assessment.restoreTarget==='within-target','Isolated recovery target not met');
 checkDigest(front,'Frontend');
 need(front.kind==='accessibility-browser-quality'&&front.sourceCommit===commit&&front.sourceScope===scope&&front.packageId===preview.packageId&&front.staticStatus==='pass'&&Array.isArray(front.staticPages)&&front.staticPages.length===PAGES.length&&PAGES.every(page=>front.staticPages.filter(r=>r.page===page&&r.passed===true&&Array.isArray(r.checks)&&r.checks.length>0&&r.checks.every(c=>c.passed===true)).length===1)&&front.browser?.status==='pass','Frontend evidence mismatch or not passed');
 const rows=front.browser.checks,viewports=front.browser.viewports;
 need(Array.isArray(rows)&&Array.isArray(viewports)&&viewports.length===2&&viewports.some(v=>v.id==='desktop')&&viewports.some(v=>v.id==='narrow')&&rows.length===PAGES.length*2,'Incomplete browser coverage');
 for(const page of PAGES)for(const viewport of ['desktop','narrow']){
  const matching=rows.filter(r=>r.page===page&&r.viewport===viewport),r=matching[0];
  need(matching.length===1&&r.passed===true&&r.exceptions===0&&r.failedResources===0&&r.interceptErrors===0&&Array.isArray(r.checks)&&r.checks.length>0&&r.checks.every(c=>c.passed===true),'Browser checks incomplete or failed: '+page+'/'+viewport);
 }
 await validatePerformance(perf,{digest:webcrypto.subtle});
 need(perf.budgetStatus==='pass'&&perf.packages.length===3&&perf.checks.length>0&&perf.checks.every(c=>c.status==='pass'),'Performance budget not passed');
 for(const m of manifests){
  const p=perf.packages.find(p=>p.environment===m.environment);
  need(p&&p.sourceCommit===commit&&p.sourceScope===scope&&p.packageId===m.packageId&&p.capacity.packageFiles===m.files.length&&p.capacity.packageBytes===m.totalBytes,'Performance package identity mismatch');
 }
 checkDigest(host,'Hosting');
 need(host.kind==='hosting-readiness-assessment'&&host.environment==='production'&&host.sourceCommit===commit&&host.sourceScope===scope&&host.packageId===prod.packageId&&host.payloadSha256===prod.payloadSha256&&host.files===prod.files.length&&host.totalBytes===prod.totalBytes&&host.status==='pass'&&host.deployment==='not-performed'&&host.providerVerification==='not-run'&&host.mounts?.length===2&&host.mounts.every(m=>m.status==='pass'&&m.pages===PAGES.length&&m.verifiedHttpTargets>0),'Hosting evidence mismatch or not passed');
 return {packages:manifests.map(m=>({environment:m.environment,packageId:m.packageId,files:m.files.length,bytes:m.totalBytes})),browserChecks:rows.reduce((n,r)=>n+r.checks.length,0),performanceChecks:perf.checks.length,hosting:'passed-local-rehearsal',snapshotId:snapshot.snapshotId,restoredFiles:restore.filesVerified,restoredBytes:restore.bytesVerified,productionRpo:'not-measured',productionRto:'not-measured'};
}
async function selectTargets(manifest,read){
 const {PAGES,PAGE_MAIN,ROOT_FILES,safePath}=await import('../release/policy.js');
 need(manifest.environment==='production','Only production may be probed');
 const inventory=new Map(manifest.files.map(f=>[f.path,f])),targets=new Set([...FIXED,...PAGES,...ROOT_FILES.filter(p=>p.endsWith('.css'))]);
 const add=p=>targets.add(p),has=p=>inventory.has(p);
 const prefixes=new Set();
 for(const {page,bootstrap} of manifest.pages){
  const main=PAGE_MAIN[page];
  need(main&&bootstrap.endsWith('/'+main),'Unrecognized page entry');
  const prefix=bootstrap.slice(0,-main.length);prefixes.add(prefix);add(bootstrap);
  if(has(prefix+'data/acceptance-release.js'))add(prefix+'data/acceptance-release.js');
 }
 const prefix=page=>manifest.pages.find(p=>p.page===page).bootstrap.slice(0,-PAGE_MAIN[page].length);
 add(prefix('index.html')+'data/app-configuration.js');
 const gov=prefix('governance.html'),refs=['governance.html',gov+'governance/console.js',gov+'governance/reference-view.js','data/reference-publication-ledger.json','data/reference-publication.js',gov+'data/reference-publication.js'];
 const reference=referenceProbeTargets({manifest,contents:new Map(refs.map(p=>[p,read(p)]))});
 reference.files.forEach(add);
 const review=prefix('wdi-review.html');
 for(const p of ['wdi-review.css','review/simple-query.js','review/query-chart.js','review/trend-model.js','review/indicator-model.js','review/indicator-comparison.js','review/economy-map.js','review/economy-map-model.js','review/economy-map-data.js'])add(review+p);
 // Bounded manifest-defined compatibility entrypoints, not every historical Git file.
 for(const root of manifest.runtimeRetention.compatibilityRoots){
  if(prefixes.has(root))continue;
  const entries=Object.values(PAGE_MAIN).map(main=>root+main).filter(has);
  need(entries.length===1,'Missing or ambiguous retained entrypoint: '+root);
  add(entries[0]);if(has(root+'data/acceptance-release.js'))add(root+'data/acceptance-release.js');
 }
 for(const p of inventory.keys())if(/^data\/imports\/wdi-core-[a-z0-9-]+\/(manifest|summary)\.json$/.test(p))add(p);
 const files=[...targets].sort().map(p=>{
  need(safePath(p)&&has(p),'Missing required production target: '+p);
  return inventory.get(p);
 });
 need(files.length<=MAX_TARGETS&&files.reduce((n,f)=>n+f.bytes,0)<=MAX_BYTES,'Production probe exceeds bounded policy');
 return {files,reference:{files:reference.files,expectedReleaseId:reference.expectedReferenceId,expectedCount:reference.expectedReferenceCount}};
}
async function probeTargets(selection,{fetcher=fetch}={}){
 const {PRODUCTION_URL,safePath}=await import('../release/policy.js');
 const {files,reference}=selection;
 need(files.length>0&&files.length<=MAX_TARGETS&&new Set(files.map(f=>f.path)).size===files.length&&files.every(f=>safePath(f.path)&&Number.isSafeInteger(f.bytes)&&f.bytes>=0&&/^[a-f0-9]{64}$/.test(f.sha256))&&files.reduce((n,f)=>n+f.bytes,0)<=MAX_BYTES,'Invalid bounded probe');
 const checks=new Array(files.length);let next=0;
 async function worker(){
  while(next<files.length){
   const i=next++,f=files[i],c={path:f.path,expectedBytes:f.bytes,expectedSha256:f.sha256,status:'unavailable',http:null,bytes:0,sha256:null};
   try{
    const res=await fetcher(PRODUCTION_URL+f.path,{credentials:'omit',redirect:'error',cache:'no-store',signal:AbortSignal.timeout(10000),headers:{'Cache-Control':'no-cache'}});
    c.http=res.status;
    if(res.status===200&&res.body){
     const h=createHash('sha256'),reader=res.body.getReader();
     for(;;){const part=await reader.read();if(part.done)break;c.bytes+=part.value.byteLength;if(c.bytes>f.bytes){await reader.cancel();break}h.update(part.value)}
     if(c.bytes===f.bytes)c.sha256=h.digest('hex');
     c.status=c.bytes===f.bytes&&c.sha256===f.sha256?'match':'mismatch';
    }else if(res.body)await res.body.cancel();
   }catch{/* Fail closed. No remote body or exception text in the report. */}
   checks[i]=c;
  }
 }
 await Promise.all(Array.from({length:Math.min(CONCURRENCY,files.length)},worker));
 const matched=checks.filter(c=>c.status==='match').length;
 return {status:matched===checks.length?'match':'unverified',matched,total:checks.length,reference:{expectedReleaseId:reference.expectedReleaseId,expectedCount:reference.expectedCount,status:reference.files.length&&reference.files.every(p=>checks.some(c=>c.path===p&&c.status==='match'))?'match':'unverified'},checks};
}
async function verifyProduction(commit,releaseRoot,frontend,performance,hosting,snapshotDir,restoreReport,{fetcher=fetch,live=true}={}){
 need(/^[a-f0-9]{40}$/.test(commit),'Expected exact source commit');
 const manifests=[];for(const e of ENV)manifests.push(await verifyPackage(path.join(releaseRoot,e)));
 const {manifest:snapshot}=await verifySnapshot(snapshotDir);
 const evidence=await validateEvidence(commit,manifests,snapshot,readReport(restoreReport),readReport(frontend),readReport(performance),readReport(hosting));
 const prod=manifests[0],site=path.resolve(releaseRoot,'production','site'),inventory=new Map(prod.files.map(f=>[f.path,f]));
 const selection=await selectTargets(prod,p=>{
  const expected=inventory.get(p);need(expected,'Missing reference resource');
  const bytes=fs.readFileSync(path.join(site,p));need(bytes.length===expected.bytes&&sha(bytes)===expected.sha256,'Reference bytes changed');return bytes;
 });
 const source=new Map(snapshot.files.map(f=>[f.path,f]));
 for(const f of selection.files){const s=source.get(f.path);need(s&&s.bytes===f.bytes&&s.sha256===f.sha256,'Production target differs from verified source: '+f.path)}
 const result=live?await probeTargets(selection,{fetcher}):{status:'not-run',matched:0,total:selection.files.length,checks:[]};
 return {schemaVersion:'1.0.0',kind:'production-verification',sourceCommit:commit,sourceScope:prod.sourceScope,packageId:prod.packageId,checkedAt:new Date().toISOString(),evidenceTrust:'local-artifact-integrity-not-authentication',coverage:'bounded-current-and-pinned-entrypoints-not-whole-site',deployment:'not-performed',evidence,...result};
}
async function main(){
 const [op,...args]=process.argv.slice(2);
 need((op==='--verify'||op==='--verify-evidence')&&args.length===7,'Use --verify | --verify-evidence COMMIT RELEASE_ROOT FRONTEND_JSON PERFORMANCE_JSON HOSTING_JSON SNAPSHOT_DIR RESTORE_JSON');
 if(op==='--verify'&&process.env.GITHUB_ACTIONS==='true'){
  need(process.env.GITHUB_REPOSITORY==='lok274/global-economy-explorer'&&process.env.GITHUB_REF==='refs/heads/gh-pages'&&process.env.GITHUB_EVENT_NAME==='workflow_dispatch'&&sourceCommit({requireClean:true})===args[0],'Live verification requires manual trusted branch and exact checkout');
 }
 const report=await verifyProduction(...args,{live:op==='--verify'});
 console.log(JSON.stringify(report,null,2));if(op==='--verify'&&report.status!=='match')process.exitCode=1;
}
if(require.main===module)main().catch(e=>{console.log(JSON.stringify({schemaVersion:'1.0.0',kind:'production-verification',status:'unverified',deployment:'not-performed',error:'Evidence validation blocked'},null,2));console.error('Production verification blocked: '+e.message);process.exitCode=1});
module.exports={validateEvidence,selectTargets,probeTargets,verifyProduction};
