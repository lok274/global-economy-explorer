// Read-only, bounded post-deployment verification. Never deploys or publishes data.
const fs=require('node:fs'),path=require('node:path'),{createHash,webcrypto}=require('node:crypto');
const {verifyPackage,sourceCommit,referenceProbeTargets}=require('./release-management');
const {verifySnapshot}=require('./disaster-recovery');
const {validateStartup}=require('./browser-quality');
const sha=b=>createHash('sha256').update(b).digest('hex');
const need=(ok,msg)=>{if(!ok)throw Error(msg)};
const ENV=['production','preview','development'],CONCURRENCY=8,MAX_TARGETS=256,MAX_BYTES=24*1024*1024;
const RETRY_HTTP=[502,503,504],RETRY_DELAY_MS=1000;
const FIXED=['README.md','agent.md','SECURITY.md','app/core/theme-prepaint.js','app/styles/theme.css',
 'docs/release-management.md','docs/simplified-operations.md','docs/disaster-recovery.md','docs/incident-management.md','docs/configuration-management.md','docs/observability-monitoring.md','docs/performance-management.md','docs/etl-pipeline.md',
 'data/acceptance-release.js','data/monitoring-baseline.js','data/wdi-batch-catalog.js','data/publication-ledger.json','data/reference-publication-ledger.json','data/reference-publication.js','data/official-observations.js','data/evidence-registry.js','data/publication-state.js',
 'data/partitions/published/reported.js','data/partitions/published/estimate.js','data/partitions/published/forecast.js'];
function readReport(file,maxBytes=2*1024*1024){
 const p=path.resolve(file),s=fs.lstatSync(p);
 need(s.isFile()&&fs.realpathSync(p)===p&&s.size>0&&s.size<=maxBytes,'Unsafe or oversized evidence report');
 return JSON.parse(fs.readFileSync(p,'utf8'));
}
function checkDigest(report,label){
 const {reportSha256,...body}=report;
 need(reportSha256===sha(JSON.stringify(body)),label+' report digest mismatch');
}
async function validateEvidence(commit,manifests,snapshot,restore,front,perf,host){
 return validateReportSet(commit,manifests,snapshot,restore,front,perf,host,false);
}
// Only the CI presentation path accepts the existing explicitly unavailable browser state.
async function validateReportSet(commit,manifests,snapshot,restore,front,perf,host,allowBrowserNotRun){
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
 need(front.kind==='accessibility-browser-quality'&&front.sourceCommit===commit&&front.sourceScope===scope&&front.packageId===preview.packageId&&front.staticStatus==='pass'&&Array.isArray(front.staticPages)&&front.staticPages.length===PAGES.length&&PAGES.every(page=>front.staticPages.filter(r=>r.page===page&&r.passed===true&&Array.isArray(r.checks)&&r.checks.length>0&&r.checks.every(c=>c.passed===true)).length===1), 'Frontend evidence mismatch or not passed');
 const unavailable=front.browser?.status==='not-run'&&['no-working-installed-chromium','browser-launch-unavailable'].includes(front.browser.reason)&&Array.isArray(front.browser.checks)&&front.browser.checks.length===0;
 const notRun=allowBrowserNotRun&&unavailable;
 need(front.browser?.status==='pass'||notRun,unavailable?'Frontend evidence not-run ('+front.browser.reason+'). Recheck the same verified preview with --browser-required.':'Frontend evidence mismatch or not passed');
 validateStartup(front.browser);
 const rows=front.browser.checks,viewports=front.browser.viewports;
 if(!notRun){
 need(Array.isArray(rows)&&Array.isArray(viewports)&&viewports.length===2&&viewports.some(v=>v.id==='desktop')&&viewports.some(v=>v.id==='narrow')&&rows.length===PAGES.length*2,'Incomplete browser coverage');
 for(const page of PAGES)for(const viewport of ['desktop','narrow']){
  const matching=rows.filter(r=>r.page===page&&r.viewport===viewport),r=matching[0];
  need(matching.length===1&&r.passed===true&&r.exceptions===0&&r.failedResources===0&&r.interceptErrors===0&&Array.isArray(r.checks)&&r.checks.length>0&&r.checks.every(c=>c.passed===true),'Browser checks incomplete or failed: '+page+'/'+viewport);
 }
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
 for(const p of inventory.keys())if(p.startsWith('series/'))add(p);
 if(has('app/core/archive-entry.js'))add('app/core/archive-entry.js');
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
 for(const p of ['review/query-transport.js','review/query-automation.js','review/query-result.js','review/comparison-ui.js','review/query-favorites.js','review/economy-snapshot.js','review/cross-snapshot.js','review/cross-trend.js','review/economic-gap.js','review/regional-groups.js','review/indicator-relationship.js','review/historical-rank.js'])if(has(review+p))add(review+p);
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
// First and final HTTP statuses are retained in checks, even on a failed retry.
function retrySummary(checks){
 const retried=checks.filter(c=>Object.hasOwn(c,'retryFromHttp'));
 const recovered=retried.filter(c=>c.status==='match').length;
 return {attempted:retried.length,recovered,unresolved:retried.length-recovered,
  fromHttp:Object.fromEntries(RETRY_HTTP.map(code=>[code,retried.filter(c=>c.retryFromHttp===code).length]))};
}
async function probeTargets(selection,{fetcher=fetch}={}){
 const {PRODUCTION_URL,safePath}=await import('../release/policy.js');
 const {files,reference}=selection;
 need(files.length>0&&files.length<=MAX_TARGETS&&new Set(files.map(f=>f.path)).size===files.length&&files.every(f=>safePath(f.path)&&Number.isSafeInteger(f.bytes)&&f.bytes>=0&&/^[a-f0-9]{64}$/.test(f.sha256))&&files.reduce((n,f)=>n+f.bytes,0)<=MAX_BYTES,'Invalid bounded probe');
 const results=new Array(files.length);let next=0;
 async function probeFile(f){
  const c={path:f.path,expectedBytes:f.bytes,expectedSha256:f.sha256,status:'unavailable',http:null,bytes:0,sha256:null};
  let retryable=false;
  try{
   const res=await fetcher(PRODUCTION_URL+f.path,{credentials:'omit',redirect:'error',cache:'no-store',signal:AbortSignal.timeout(10000),headers:{'Cache-Control':'no-cache'}});
   c.http=res.status;
   if(res.status===200&&res.body&&!res.redirected){
    const h=createHash('sha256'),reader=res.body.getReader();
    for(;;){const part=await reader.read();if(part.done)break;c.bytes+=part.value.byteLength;if(c.bytes>f.bytes){await reader.cancel();break}h.update(part.value)}
    if(c.bytes===f.bytes)c.sha256=h.digest('hex');
    c.status=c.bytes===f.bytes&&c.sha256===f.sha256?'match':'mismatch';
   }else{
    if(res.body)await res.body.cancel();
    // Retry only explicit transient gateway/service errors, never body drift,
    // rate limits, transport exceptions, redirects or a server-requested wait.
    retryable=!res.redirected&&RETRY_HTTP.includes(c.http)&&!res.headers.has('retry-after');
   }
  }catch{/* Fail closed. No remote body or exception text in the report. */}
  return {check:c,retryable};
 }
 async function worker(){while(next<files.length){const i=next++;results[i]=await probeFile(files[i])}}
 await Promise.all(Array.from({length:Math.min(CONCURRENCY,files.length)},worker));
 const checks=results.map(r=>r.check),failed=results.flatMap((r,i)=>r.check.status==='match'?[]:[i]);
 // One additional wave at most, only if it could finish the entire verification.
 // First-pass success is retained; do not retry a whole package or read error bodies.
 if(failed.length>0&&failed.length<=CONCURRENCY&&failed.every(i=>results[i].retryable)){
  await new Promise(resolve=>setTimeout(resolve,RETRY_DELAY_MS));
  await Promise.all(failed.map(async i=>{
   const {check}=await probeFile(files[i]);
   checks[i]={...check,retryFromHttp:checks[i].http};
  }));
 }
 const matched=checks.filter(c=>c.status==='match').length;
 return {status:matched===checks.length?'match':'unverified',matched,total:checks.length,retrySummary:retrySummary(checks),reference:{expectedReleaseId:reference.expectedReleaseId,expectedCount:reference.expectedCount,status:reference.files.length&&reference.files.every(p=>checks.some(c=>c.path===p&&c.status==='match'))?'match':'unverified'},checks};
}
async function verifyProduction(commit,releaseRoot,frontend,performance,hosting,snapshotDir,restoreReport,{fetcher=fetch,live=true}={}){
 need(/^[a-f0-9]{40}$/.test(commit),'Expected exact source commit');
 const manifests=[];for(const e of ENV)manifests.push(await verifyPackage(path.join(releaseRoot,e)));
 const {manifest:snapshot,contents}=await verifySnapshot(snapshotDir);
 const evidence=await validateEvidence(commit,manifests,snapshot,readReport(restoreReport),readReport(frontend),readReport(performance),readReport(hosting));
 const prod=manifests[0],site=path.resolve(releaseRoot,'production','site'),inventory=new Map(prod.files.map(f=>[f.path,f]));
 const selection=await selectTargets(prod,p=>{
  const expected=inventory.get(p);need(expected,'Missing reference resource');
  const bytes=fs.readFileSync(path.join(site,p));need(bytes.length===expected.bytes&&sha(bytes)===expected.sha256,'Reference bytes changed');return bytes;
 });
 const source=new Map(snapshot.files.map(f=>[f.path,f]));
 // The Git snapshot stores delta packs. Reconstruct only from independently
 // verified backup bytes, never trust a URL merely because the site serves it.
 const delta=require('./runtime-delta');
 if(snapshot.files.some(f=>f.path.startsWith(delta.DIR))){
  const restored=delta.resolve(delta.catalog(undefined,contents));
  for(const [p,b] of restored){
   need(!source.has(p),'Generated URL shadows source');
   source.set(p,{bytes:b.length,sha256:sha(b)});
  }
 }
 for(const f of selection.files){const s=source.get(f.path);need(s&&s.bytes===f.bytes&&s.sha256===f.sha256,'Production target differs from verified source: '+f.path)}
 const result=live?await probeTargets(selection,{fetcher}):{status:'not-run',matched:0,total:selection.files.length,checks:[]};
 return {schemaVersion:'1.0.0',kind:'production-verification',sourceCommit:commit,sourceScope:prod.sourceScope,packageId:prod.packageId,checkedAt:new Date().toISOString(),evidenceTrust:'local-artifact-integrity-not-authentication',coverage:'bounded-current-and-pinned-entrypoints-not-whole-site',deployment:'not-performed',evidence,...result};
}
// Stage 94: presentation of already-produced CI metadata, not a replacement for
// disk/payload verification, an authenticated attestation, or deployment approval.
function summaryContext(env){
 const {GITHUB_SHA:commit,GITHUB_EVENT_NAME:event,GITHUB_RUN_ID:runId,GITHUB_RUN_ATTEMPT:attempt}=env;
 need(/^[a-f0-9]{40}$/.test(commit||'')&&['push','pull_request','workflow_dispatch'].includes(event)&&/^[1-9][0-9]{0,19}$/.test(runId||'')&&/^[1-9][0-9]{0,8}$/.test(attempt||''),'Invalid summary workflow context');
 const trusted=env.GITHUB_REPOSITORY==='lok274/global-economy-explorer'&&env.GITHUB_REF==='refs/heads/gh-pages'&&event!=='pull_request';
 need(env.RETAIN_FULL_RELEASE===(trusted?'yes':'no'),'Summary retention context mismatch');
 return {commit,event,runId,attempt,trusted,impact:event!=='workflow_dispatch',live:trusted&&event==='workflow_dispatch'};
}
async function operationalSummary(root,env){
 const ctx=summaryContext(env),{commit,event,runId,attempt,trusted}=ctx;
 const {ACCEPTANCE_RELEASE_ID:scope}=await import('../data/acceptance-release.js');
 const {REGRESSION_INDEX}=await import('../data/regression-index.js');
 const {validateReport:validateRegression,MAX_REPORT_BYTES}=await import('../regression/report.js');
 const {validateReport:validateImpact,MAX_BYTES:MAX_IMPACT}=await import('../changes/impact.js');
 const {validateManifest:validateRelease,MAX_MANIFEST_BYTES}=await import('../release/manifest.js');
 const {validateManifest:validateSnapshot}=await import('../recovery/contract.js');
 const {MAX_MANIFEST}=await import('../recovery/policy.js');
 const read=(file,max)=>readReport(path.join(root,file),max);
 const manifests=ENV.map(e=>read('release-output/'+e+'/manifest.json',MAX_MANIFEST_BYTES));
 for(const m of manifests)await validateRelease(m,{digest:webcrypto.subtle});
 need(manifests[0].sourceScope===scope,'Summary scope differs from checkout');
 const snapshot=read('recovery-output/snapshot/manifest.json',MAX_MANIFEST);
 await validateSnapshot(snapshot,{digest:webcrypto.subtle});
 const restore=read('recovery-output/restored/report.json'),front=read('accessibility-output/frontend-quality.json'),perf=read('performance-output/performance-assessment.json'),host=read('hosting-output/hosting-assessment.json');
 const evidence=await validateReportSet(commit,manifests,snapshot,restore,front,perf,host,!ctx.live);
 const regression=validateRegression(read('regression-output/report.json',MAX_REPORT_BYTES),{releaseId:scope,baselineSha256:REGRESSION_INDEX.baselineSha256});
 need(regression.status==='pass'&&regression.origin==='workflow'&&regression.commit===commit&&regression.runId===runId&&regression.attempt===attempt,'Regression run identity or result mismatch');
 const impact=ctx.impact?await validateImpact(read('change-output/impact.json',MAX_IMPACT),{digest:webcrypto.subtle}):null;
 if(impact)need(impact.origin==='git-diff'&&impact.headCommit===commit&&impact.scope===scope,'Change impact identity mismatch');
 const prod=manifests[0],probe=ctx.live?read('release-output/production-probe.json'):null;
 if(probe){
  const inventory=new Map(prod.files.map(f=>[f.path,f]));
  need(probe.kind==='production-verification'&&probe.sourceCommit===commit&&probe.sourceScope===scope&&probe.packageId===prod.packageId&&probe.deployment==='not-performed'&&probe.status==='match'&&probe.reference?.status==='match'&&JSON.stringify(probe.evidence)===JSON.stringify(evidence),'Live probe identity or result mismatch');
  need(Array.isArray(probe.checks)&&probe.total>0&&probe.total<=MAX_TARGETS&&probe.matched===probe.total&&probe.checks.length===probe.total&&new Set(probe.checks.map(c=>c.path)).size===probe.total&&probe.checks.filter(c=>Object.hasOwn(c,'retryFromHttp')).length<=CONCURRENCY&&probe.checks.every(c=>{
   const f=inventory.get(c.path);return f&&c.status==='match'&&c.http===200&&c.expectedBytes===f.bytes&&c.bytes===f.bytes&&c.expectedSha256===f.sha256&&c.sha256===f.sha256&&(!Object.hasOwn(c,'retryFromHttp')||RETRY_HTTP.includes(c.retryFromHttp));
  }),'Live probe target result mismatch');
  if(Object.hasOwn(probe,'retrySummary'))need(JSON.stringify(probe.retrySummary)===JSON.stringify(retrySummary(probe.checks)),'Live probe retry summary mismatch');
 }
 const artifact=name=>'\x60'+name+'-'+runId+'-'+attempt+'\x60';
 const row=(label,result,name)=>'| '+label+' | '+result+' | '+(name?artifact(name):'—')+' |';
 const release=trusted?'release-candidates':'release-manifests';
 const browser=front.browser,missing=browser.status==='not-run';
 const launch=browser.startup?.map(a=>a.command+' ('+a.outcome+')').join(' → ');
 const retries=probe?.checks.filter(c=>Object.hasOwn(c,'retryFromHttp'))||[];
 const followup=[];
 if(missing){
  followup.push('','### Browser recheck required','',
   'Use a clean checkout of the recorded commit and a sandbox-enabled Chromium installation.',
   trusted?'Extract '+artifact(release)+' into `release-output/`.':'Only manifests were retained. Create `release-output/` and build a fresh preview with `node scripts/release-management.js --package preview release-output/preview`.',
   'Match the preview package ID `'+manifests[1].packageId+'` and run `node scripts/accessibility-management.js --assess release-output/preview --browser-required`.',
   'Keep the new JSON separately. The original run remains not-run.');
 }
 if(retries.length)followup.push('','### Recovered production requests','',...retries.map(c=>'- HTTP '+c.retryFromHttp+' → 200, bytes and SHA-256 matched for `'+c.path+'`'));

 const lines=['## Operational evidence / 營運核驗摘要','',
  'Run: '+runId+' / attempt '+attempt+' ('+event+')',
  '', 'Source: \x60'+commit+'\x60 · scope: \x60'+scope+'\x60','',
  '| Evidence | Recorded result | Existing artifact |','| --- | --- | --- |',
  ...evidence.packages.map(p=>row(p.environment+' package',p.files+' files / '+p.bytes+' bytes',release)),
  row('Change impact',impact?impact.impact.risk+' risk; '+impact.impact.changedCount+' paths; '+impact.impact.unknownPaths.length+' unknown; '+impact.impact.protectedChanges.length+' protected':'not-run (manual event)',impact?'change-impact':null),
  row('Fixed regression',regression.checks.length+'/'+regression.checks.length+' pass','regression'),
  row('Static frontend',front.staticPages.reduce((n,p)=>n+p.checks.length,0)+' checks pass','frontend-quality'),
  row('Real browser',missing?'not-run (browser unavailable) · '+browser.reason+' · 0 checks':evidence.browserChecks+' checks pass','frontend-quality'),
  ...(browser.startup?[row('Browser startup',browser.startup.length+(browser.startup.length===1?' attempt':' attempts')+(launch?' · '+launch:''),'frontend-quality')]:[]),
  row('Performance budgets',evidence.performanceChecks+' checks pass','performance-assessment'),
  row('Hosting', 'pass (local rehearsal; provider not-run)','hosting-readiness'),
  row('Isolated source restore',evidence.restoredFiles+' files / '+evidence.restoredBytes+' bytes verified','recovery-rehearsal'),
  row('Full source snapshot',trusted?'retained on trusted branch':'not retained (manifest and rehearsal only)',trusted?'continuity-source':null),
  row('Deployed production bytes',probe?probe.matched+'/'+probe.total+' match; reference match; '+retries.length+' transient retries recovered':'not-run (trusted manual probe only)',probe?'production-probe':null),
  ...followup,
  '', 'Original artifacts remain the evidence. This summary reflects a successful CI evidence collection step, not an authenticated attestation, deployment, publication approval, whole-site verification or measured production RPO/RTO.'];
 return lines.join('\n')+'\n';
}
async function main(){
 const [op,...args]=process.argv.slice(2);
 if(op==='--summary'){
  need(args.length===0&&process.env.GITHUB_ACTIONS==='true'&&sourceCommit({requireClean:true})===process.env.GITHUB_SHA,'Summary requires exact CI checkout');
  process.stdout.write(await operationalSummary(process.cwd(),process.env));return;
 }
 need((op==='--verify'||op==='--verify-evidence')&&args.length===7,'Use --verify | --verify-evidence COMMIT RELEASE_ROOT FRONTEND_JSON PERFORMANCE_JSON HOSTING_JSON SNAPSHOT_DIR RESTORE_JSON');
 if(op==='--verify'&&process.env.GITHUB_ACTIONS==='true'){
  need(process.env.GITHUB_REPOSITORY==='lok274/global-economy-explorer'&&process.env.GITHUB_REF==='refs/heads/gh-pages'&&process.env.GITHUB_EVENT_NAME==='workflow_dispatch'&&sourceCommit({requireClean:true})===args[0],'Live verification requires manual trusted branch and exact checkout');
 }
 const report=await verifyProduction(...args,{live:op==='--verify'});
 console.log(JSON.stringify(report,null,2));if(op==='--verify'&&report.status!=='match')process.exitCode=1;
}
if(require.main===module)main().catch(e=>{if(process.argv[2]==='--summary'){console.log('## Operational evidence / 營運核驗摘要\n\nUnverified: missing, invalid or mismatched CI evidence. Consult individual steps and original artifacts.');console.error('Operational evidence summary blocked');process.exitCode=1;return}console.log(JSON.stringify({schemaVersion:'1.0.0',kind:'production-verification',status:'unverified',deployment:'not-performed',error:'Evidence validation blocked'},null,2));console.error('Production verification blocked: '+e.message);process.exitCode=1});
module.exports={validateEvidence,selectTargets,probeTargets,verifyProduction,operationalSummary};
