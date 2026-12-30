const assert=require('node:assert/strict'),{createHash}=require('node:crypto'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),zlib=require('node:zlib');
// Instrument isolated unit fixtures without exposing an injectable verifier or
// caller-owned cache in the production measurement API.
const release=require('../scripts/release-management'),{createPlan,verifyPackage}=release,realGzip=zlib.gzipSync;
let gzipCalls=0,verifyFixture=null;const verifyReads=[];
zlib.gzipSync=(...args)=>{gzipCalls++;return realGzip(...args)};
release.verifyPackage=async dir=>{if(verifyFixture){verifyReads.push(dir);return verifyFixture(dir)}return verifyPackage(dir)};
let perf;
try{perf=require('../scripts/performance-management')}finally{zlib.gzipSync=realGzip;release.verifyPackage=verifyPackage}
const {measureManifest,measurePackage,measureAll,workloads,percentile}=perf,{classify}=require('../scripts/security/classification'),{isImmutable}=require('../scripts/security-framework'),{htmlEntries,read,reachableModuleGraph}=require('../scripts/site-manifest');
(async()=>{
 await require('./performance-baselines').exercise();
 let n=0;const ok=x=>{assert.ok(x);n++},eq=(a,b)=>{assert.deepEqual(a,b);n++},reject=async(f,r)=>{await assert.rejects(f,r);n++};
 const {validateBaseline,createReport,validateReport,readReport,comparePackages,capacityForecast}=await import('../performance/engine.js'),{LIMITS,MAX_REPORT_BYTES,ENVIRONMENTS}=await import('../performance/policy.js'),{PAGES}=await import('../release/policy.js'),{immutable}=await import('../changes/impact.js'),{mountPerformanceConsole}=await import('../performance/console.js');
 const baseline=await validateBaseline();eq(baseline.packages.length,3);const prior=await validateBaseline({version:'performance-capacity-v2'});eq(prior.packages[0].pages.length,17);eq(prior.packages[0].capacity.packageFiles,3694);eq(baseline.packages[0].pages.length,16);eq(baseline.packages[0].capacity.historicalRuntimeBytes>0,true);ok(baseline.packages.slice(1).every(p=>p.capacity.historicalRuntimeBytes===0));
 const paths={'example.html':'<script type="module" src="./runtime/test/main.js"></script><link rel="stylesheet" href="./style.css">','style.css':'body { color: red; }','runtime/test/main.js':'import { a } from "./static.js";\nexport const run=()=>import("./lazy.js");','runtime/test/static.js':'export const a=1;','runtime/test/lazy.js':'export const b=2;','runtime/old/old.js':'export const c=3;'};
 // Separate paths and roots contain the same initial JS bytes. Both pages
 // must retain their full individual gzip totals, while only estimating once.
 paths['second.html']=paths['example.html'].replace('runtime/test/','runtime/second/');
 for(const name of ['main.js','static.js','lazy.js'])paths['runtime/second/'+name]=paths['runtime/test/'+name];
 // Identical entry bytes at different paths must resolve relative imports
 // separately. A dynamic back-edge also exercises each walk's own visited set.
 paths['runtime/test/lazy.js']='import { run } from "./main.js";\nexport const b=2;';
 paths['runtime/second/lazy.js']='import { run } from "./main.js";\nexport const b=2000000000;';
 const buffers=Object.fromEntries(Object.entries(paths).map(([k,v])=>[k,Buffer.from(v)])),files=Object.entries(buffers).map(([path,b])=>({path,bytes:b.length,sha256:createHash('sha256').update(b).digest('hex')})),m={environment:'production',packageId:'fixture',sourceScope:'fixture',sourceCommit:null,pages:[{page:'example.html',bootstrap:'runtime/test/main.js'},{page:'second.html',bootstrap:'runtime/second/main.js'}],files,totalBytes:files.reduce((a,b)=>a+b.bytes,0)};
 function observeMeasurement(manifest,readBytes){
  const parses=new Map(),reads=new Map();
  const result=measureManifest(manifest,p=>{
   reads.set(p,(reads.get(p)||0)+1);const original=readBytes(p);if(!p.endsWith('.js'))return original;
   const b=Buffer.from(original),toString=b.toString.bind(b);
   b.toString=(...args)=>{parses.set(p,(parses.get(p)||0)+1);return toString(...args)};return b;
  });
  return {result,parses,reads};
 }
 const beforeMeasure=gzipCalls,observed=observeMeasurement(m,p=>buffers[p]),measured=observed.result;eq(gzipCalls-beforeMeasure,2);
 eq(observed.parses.size,6);ok([...observed.parses.values()].every(n=>n===1));ok([...observed.reads.values()].every(n=>n===1));ok(!observed.parses.has('runtime/old/old.js'));
 // Every invocation starts with a fresh path graph, even for identical input.
 const repeat=observeMeasurement(m,p=>buffers[p]);eq(repeat.result,measured);eq(repeat.parses,observed.parses);
 const expectedGzip=['runtime/test/main.js','runtime/test/static.js'].reduce((n,p)=>n+realGzip(buffers[p],{level:6}).length,0);
 eq(measured.pages.map(p=>p.initialJsGzipEstimate),[expectedGzip,expectedGzip]);
 eq(measured.pages[0].initialJsFiles,2);eq(measured.pages[0].reachableJsFiles,3);eq(measured.pages[0].cssBytes,buffers['style.css'].length);eq(measured.capacity.historicalRuntimeFiles,1);eq(measured.capacity.packageBytes,m.totalBytes);assert.throws(()=>measureManifest(m,p=>p==='style.css'?Buffer.from('tamper'):buffers[p]),/changed/);n++;
 eq(measured.pages.map(p=>p.reachableJsBytes),['test','second'].map(root=>['main.js','static.js','lazy.js'].reduce((n,f)=>n+buffers['runtime/'+root+'/'+f].length,0)));
 // The full dynamic graph must still fail closed even if the static closure
 // is valid; no stale parsed metadata may survive a different input.
 for(const [source,error] of [
  ['export const run=()=>import("./missing.js");',/Missing or out-of-package/],
  ['export const run=()=>import("../second/lazy.js");',/Module escaped scoped runtime/],
  ['export const run=()=>import("library");',/Non-relative import/],
  ['export const run=x=>import(x);',/Unsupported import syntax/]
 ]){
  const p='runtime/test/main.js',b=Buffer.from(source),bad=structuredClone(m),r=bad.files.find(r=>r.path===p);bad.totalBytes+=b.length-r.bytes;r.bytes=b.length;r.sha256=createHash('sha256').update(b).digest('hex');
  assert.throws(()=>measureManifest(bad,f=>f===p?b:buffers[f]),error);n++;
 }
 // Bounded temporary manifests and bytes model the three environments; the
 // real package verifier is exercised by release tests and acceptance CI.
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'gese-perf-memo-')),fixtureManifests=new Map();
 try{
  for(const env of ENVIRONMENTS){
   const dir=path.join(tmp,env),site=path.join(dir,'site');fs.mkdirSync(site,{recursive:true});
   const records=m.files.filter(f=>env==='production'||!f.path.startsWith('runtime/old/'));
   const manifest={...m,environment:env,packageId:'fixture-'+env,files:records,totalBytes:records.reduce((n,r)=>n+r.bytes,0)};
   fixtureManifests.set(dir,manifest);
   for(const f of records){const target=path.join(site,f.path);fs.mkdirSync(path.dirname(target),{recursive:true});fs.writeFileSync(target,buffers[f.path])}
  }
  const dirs=ENVIRONMENTS.map(env=>path.join(tmp,env));
  verifyFixture=dir=>{assert.ok(fixtureManifests.has(dir));return fixtureManifests.get(dir)};
  const beforeSeparate=gzipCalls;
  const separate=[...fixtureManifests.values()].map(manifest=>measureManifest(manifest,p=>buffers[p]));
  eq(gzipCalls-beforeSeparate,6);
  const beforeBatch=gzipCalls;verifyReads.length=0;
  const batch=await measureAll(tmp);eq(verifyReads,dirs);eq(batch,separate);eq(gzipCalls-beforeBatch,2);
  // Standalone verification and a later batch never retain previous memo state.
  const beforeStandalone=gzipCalls;eq(await measurePackage(dirs[0]),separate[0]);eq(gzipCalls-beforeStandalone,2);
  const beforeRepeat=gzipCalls;verifyReads.length=0;eq(await measureAll(tmp),batch);eq(verifyReads,dirs);eq(gzipCalls-beforeRepeat,2);
  // Same-length corruption in a later package with a warm digest memo still
  // fails after the fixture full-verifier boundary: actual bytes are hashed.
  const target=path.join(dirs[1],'site','runtime/test/static.js'),original=fs.readFileSync(target),tampered=Buffer.from(original);tampered[0]^=1;
  fs.writeFileSync(target,tampered);verifyReads.length=0;
  try{await reject(()=>measureAll(tmp),/Resource changed after package verification/);eq(verifyReads,dirs.slice(0,2))}
  finally{fs.writeFileSync(target,original)}
  // Failure from any package's full verifier must block the batch; a warm memo
  // cannot stand in for a verified environment or its package envelope.
  verifyReads.length=0;verifyFixture=dir=>{if(dir===dirs[2])throw Error('fixture independent verifier failed');return fixtureManifests.get(dir)};
  await reject(()=>measureAll(tmp),/fixture independent verifier failed/);eq(verifyReads,dirs);
 }finally{verifyFixture=null;fs.rmSync(tmp,{recursive:true,force:true})}
 const packages=[];let parsedModules=0;
 for(const env of ENVIRONMENTS){
  const p=await createPlan(env,{commit:null}),o=observeMeasurement(p.manifest,x=>p.contents.get(x));
  ok([...o.parses.values()].every(n=>n===1));ok([...o.reads.values()].every(n=>n===1));parsedModules+=o.parses.size;packages.push(o.result);
  if(env==='production')checkSeries(p,o.result);
 }
 // Independently walk the deployed ESM graph, including lazy boundaries.
 // Data is counted once per page, without becoming a JavaScript module.
 function checkSeries({manifest,contents},measured){
  const {binding,resources}=require('../scripts/series-runtime'),{RUNTIME_PAGES,moduleGraph}=require('../scripts/site-manifest');
  const all=new Set(),sum=(paths,size)=>[...paths].reduce((n,p)=>n+size(contents.get(p)),0);
  for(const {page,bootstrap} of manifest.pages){
   const html=contents.get(page).toString(),{kind}=RUNTIME_PAGES.find(p=>p.html===page),links=binding(html,kind);
   if(!links.size)continue;
   const prefix=bootstrap.split('/').slice(0,2).join('/')+'/',row=measured.pages.find(p=>p.page===page);
   const classic=htmlEntries(html).filter(e=>e.type==='classic').map(e=>e.file);
   const initial=new Set([...classic,...moduleGraph(bootstrap)]),reachable=new Set([...classic,...reachableModuleGraph(bootstrap)]);
   const explore=new Set(initial);
   if(kind==='asset'){
    for(const p of moduleGraph(prefix+'app/features/explore.js'))explore.add(p);
    for(const route of ['app/core/research-profile.js','app/features/profile/official.js'])for(const p of moduleGraph(prefix+route))initial.add(p);
    ok(![...initial].some(p=>p.includes('/partitions/teaching/')||p.includes('/profile/panels-')));
   }
   eq(row.initialJsFiles,initial.size);eq(row.reachableJsFiles,reachable.size);
   for(const [leaf,file] of resources(links)){
    ok(reachable.has(prefix+leaf));all.add(file);reachable.add(file);
    if(initial.has(prefix+leaf))initial.add(file);
    if(explore.has(prefix+leaf))explore.add(file);
   }
   if(kind==='asset')ok(row.initialJsBytes>=sum(explore,b=>b.length));
   eq(row.initialJsBytes,sum(initial,b=>b.length));eq(row.reachableJsBytes,sum(reachable,b=>b.length));
   eq(row.initialJsGzipEstimate,sum(initial,b=>realGzip(b,{level:6}).length));
   eq(row.largestResources.map(r=>r.bytes),[...reachable].map(p=>contents.get(p).length).sort((a,b)=>b-a).slice(0,3));
  }
  ok(all.size>0);
  const data=manifest.files.filter(r=>r.path.startsWith('data/')||r.path.startsWith('series/'));
  eq(measured.capacity.dataFiles,data.length);eq(measured.capacity.dataBytes,data.reduce((n,r)=>n+r.bytes,0));
  const target=[...all][0],bad=structuredClone(manifest);
  bad.files.find(r=>r.path===target).sha256='0'.repeat(64);
  assert.throws(()=>measureManifest(bad,p=>contents.get(p)),/series resource/);
  assert.throws(()=>measureManifest(manifest,p=>p===target?Buffer.from('bad'):contents.get(p)),/Resource changed/);
 }
 console.log('Stage 99: '+parsedModules+' exact module-path parses across three independent real package plans; no duplicate parsing or measured file reads within a plan.');
 const w=await workloads(),report=await createReport(packages,w);eq(report.budgetStatus,'pass');ok(report.packages.every(p=>p.pages.find(x=>x.page==='wdi-review.html').initialJsBytes<=24000));ok(report.checks.length>180);eq(report.packages[0].pages.length,PAGES.length);ok(report.packages[0].pages[0].initialJsBytes<=LIMITS.mainInitialJsBytes);eq(w.map(x=>x.verifiedOperations),[200,20]);eq(percentile([7,1,2,3],.95),7);eq(percentile([7,1,2,3],.5),2);
 eq(report.policyVersion,'performance-capacity-v42');
 // The CI summary must leave the digest-protected report and its gates intact.
 const originalReport=JSON.stringify(report);
 const summary=perf.capacitySummary(report);
 eq(JSON.stringify(report),originalReport);
 eq(summary.markdown.split('\n').filter(line=>/^\| (production|preview|development) /.test(line)).length,3);
 ok(summary.markdown.includes('≤ 24,000 B')&&summary.markdown.includes('< 24,000 B'));
 // Exercise exact advisory boundaries independently of current release sizes.
 const margins=structuredClone(report);
 const setMargin=(env,metric,left)=>{
  const page=metric==='packageFiles'?null:'wdi-review.html';
  const c=margins.checks.find(x=>x.environment===env&&x.page===page&&x.metric===metric);
  c.actual=c.limit-left;
 };
 for(const env of ENVIRONMENTS){
  setMargin(env,'packageFiles',env==='production'?0:5);
  setMargin(env,'cssBytes',1500);
  setMargin(env,'reachableJsBytes',15000);
 }
 eq(perf.capacitySummary(margins).warnings,[]);
 setMargin('production','cssBytes',1499);
 setMargin('preview','packageFiles',4);
 setMargin('development','packageFiles',0);
 setMargin('development','reachableJsBytes',14999);
 const tight=perf.capacitySummary(margins);
 eq(tight.warnings.length,4);
 for(const part of ['production WDI cssBytes 餘量 1499 B','preview packageFiles 餘量 4 檔','development packageFiles 餘量 0 檔','development WDI reachableJsBytes 餘量 14999 B']){
  ok(tight.warnings.some(line=>line.includes(part)));
 }
 ok(tight.markdown.includes('| development | 0 |')&&tight.markdown.includes('| 14999 | 1500 |'));
 setMargin('preview','cssBytes',-1);
 ok(perf.capacitySummary(margins).markdown.includes('| 15000 | -1 |'));
 eq(margins.budgetStatus,'pass');
 const stage146=await createReport(packages,w,{version:'performance-capacity-v41'});
 eq(await validateReport(stage146),stage146);
 eq(report.baselineSha256,stage146.baselineSha256);
 const stage145=await createReport(packages,w,{version:'performance-capacity-v40'});
 eq(await validateReport(stage145),stage145);
 eq(report.baselineSha256,stage145.baselineSha256);
 const stage144=await createReport(packages,w,{version:'performance-capacity-v39'});
 eq(await validateReport(stage144),stage144);
 eq(report.baselineSha256,stage144.baselineSha256);
 await reject(()=>validateBaseline({version:'performance-capacity-v43'}),/未知效能政策/);
 const stage130=await createReport(packages,w,{version:'performance-capacity-v38'});
 eq(await validateReport(stage130),stage130);
 eq(report.baselineSha256,stage130.baselineSha256);
 const stage129=await createReport(packages,w,{version:'performance-capacity-v37'});
 eq(await validateReport(stage129),stage129);
 const stage128=await createReport(packages,w,{version:'performance-capacity-v36'}),stage126=await createReport(packages,w,{version:'performance-capacity-v35'});
 eq(await validateReport(stage128),stage128);eq(await validateReport(stage126),stage126);eq(report.baselineSha256,stage128.baselineSha256);
 const societySlack={reachableJsBytes:208*1024,cssBytes:2*1024};
 const fileSlack=c=>c.metric==='packageFiles'&&['preview','development'].includes(c.environment)?5:0;
 const explorerSlack={reachableJsBytes:16384,cssBytes:5120,htmlBytes:2048};
 for(const [i,c] of report.checks.entries()){
  const increment=c.page==='wdi-review.html'?({reachableJsBytes:16384,cssBytes:1024}[c.metric]||0):0;
  eq(c.limit-stage146.checks[i].limit,c.page==='wdi-review.html'?(societySlack[c.metric]||0):fileSlack(c));
  eq(stage146.checks[i].limit-stage145.checks[i].limit,increment);
  eq(stage145.checks[i].limit-stage144.checks[i].limit,increment);
  eq(stage144.checks[i].limit-stage130.checks[i].limit,c.page==='wdi-review.html'?({reachableJsBytes:18432,cssBytes:1536}[c.metric]||0):0);
  eq(stage130.checks[i].limit-stage129.checks[i].limit,c.page==='wdi-review.html'&&c.metric==='reachableJsBytes'?8192:0);
  eq(stage129.checks[i].limit-stage128.checks[i].limit,c.page==='wdi-review.html'?(explorerSlack[c.metric]||0):0);
  eq(stage128.checks[i].limit-stage126.checks[i].limit,c.page==='wdi-review.html'&&c.metric==='reachableJsBytes'?4096:0);
 }
 // At the two-module boundary only the WDI JS and CSS allowances change.
 const fixed=await validateBaseline({version:report.policyVersion});
 for(const [initialJsFiles,initialJsBytes,eligible] of [[2,23999,true],[2,24000,true],[2,24001,false],[1,24000,false],[3,24000,false]]){
  const fixture=structuredClone(packages);
  for(const p of fixture)Object.assign(p.pages.find(x=>x.page==='wdi-review.html'),{initialJsFiles,initialJsBytes});
  const rendered=perf.capacitySummary({packages:fixture,checks:comparePackages(fixture,fixed,report.policyVersion)});
  const suffix='| '+initialJsFiles+' / '+initialJsBytes+' | '+(eligible?'符合':'不符合')+' |';
  eq(rendered.markdown.split('\n').filter(line=>line.endsWith(suffix)).length,3);
  const limits=version=>comparePackages(fixture,fixed,version).map(c=>c.limit);
  const current=limits(report.policyVersion),v41=limits(stage146.policyVersion),previous=limits(stage145.policyVersion),priorLimits=limits(stage144.policyVersion);
  const expected=report.checks.map(c=>eligible&&c.page==='wdi-review.html'?({reachableJsBytes:16384,cssBytes:1024}[c.metric]||0):0);
  eq(current.map((v,i)=>v-v41[i]),report.checks.map(c=>eligible&&c.page==='wdi-review.html'?(societySlack[c.metric]||0):fileSlack(c)));
  eq(v41.map((v,i)=>v-previous[i]),expected);
  eq(previous.map((v,i)=>v-priorLimits[i]),expected);
 }
 // Only preview and development receive the five additional file slots.
 for(const environment of ['preview','development']){
  const fixture=structuredClone(packages);
  const capacity=fixture.find(p=>p.environment===environment).capacity;
  const count=version=>comparePackages(fixture,fixed,version).find(c=>c.environment===environment&&c.metric==='packageFiles');
  capacity.packageFiles=600;
  eq(count(stage146.policyVersion).limit,595);eq(count(stage146.policyVersion).status,'fail');
  eq(count(report.policyVersion).limit,600);eq(count(report.policyVersion).status,'pass');
  capacity.packageFiles=601;
  eq(count(report.policyVersion).status,'fail');
 }
 // Both budgets enforce an inclusive limit, even with the deferred library.
 for(const metric of Object.keys(societySlack)){
  const fixture=structuredClone(packages);
  const boundary=report.checks.find(c=>c.environment==='production'&&c.page==='wdi-review.html'&&c.metric===metric);
  const page=fixture[0].pages.find(x=>x.page===boundary.page);
  const status=version=>comparePackages(fixture,fixed,version).find(c=>c.environment===boundary.environment&&c.page===boundary.page&&c.metric===metric).status;
  page[metric]=boundary.limit;
  eq(status(report.policyVersion),'pass');eq(status(stage146.policyVersion),'fail');
  page[metric]++;
  eq(status(report.policyVersion),'fail');
 }
 const stage46=await validateBaseline({version:'performance-capacity-v21'});eq(stage46.packages[0].capacity.packageFiles,8891);const stage43=await validateBaseline({version:'performance-capacity-v20'});eq(stage43.packages[0].capacity.packageFiles,8135);const stage42=await validateBaseline({version:'performance-capacity-v19'});eq(stage42.packages[0].capacity.packageFiles,7905);eq(await validateReport(await createReport(stage43.packages,w,{version:'performance-capacity-v19'})),await createReport(stage43.packages,w,{version:'performance-capacity-v19'}));const stage41=await validateBaseline({version:'performance-capacity-v18'});eq(stage41.packages[0].capacity.packageFiles,7627);const v17=await createReport(stage41.packages,w,{version:'performance-capacity-v17'});eq(await validateReport(v17),v17);const stage40=await validateBaseline({version:'performance-capacity-v17'});eq(stage40.packages[0].capacity.packageFiles,7353);const v16=await createReport(stage40.packages,w,{version:'performance-capacity-v16'});eq(await validateReport(v16),v16);const stage39=await validateBaseline({version:'performance-capacity-v16'});eq(stage39.packages[0].capacity.packageFiles,7083);const v15=await createReport(stage39.packages,w,{version:'performance-capacity-v15'});eq(await validateReport(v15),v15);const stage38=await validateBaseline({version:'performance-capacity-v15'});eq(stage38.packages[0].capacity.packageFiles,6817);const v14=await createReport(stage38.packages,w,{version:'performance-capacity-v14'});eq(await validateReport(v14),v14);const stage37=await validateBaseline({version:'performance-capacity-v14'});eq(stage37.packages[0].capacity.packageFiles,6554);const v13=await createReport(stage37.packages,w,{version:'performance-capacity-v13'});eq(await validateReport(v13),v13);const stage36=await validateBaseline({version:'performance-capacity-v13'});eq(stage36.packages[0].capacity.packageFiles,6295);const v12=await createReport(stage36.packages,w,{version:'performance-capacity-v12'});eq(await validateReport(v12),v12);const stage35=await validateBaseline({version:'performance-capacity-v12'});eq(stage35.packages[0].capacity.packageFiles,6040);const v11=await createReport(stage35.packages,w,{version:'performance-capacity-v11'});eq(await validateReport(v11),v11);const stage34=await validateBaseline({version:'performance-capacity-v11'});eq(stage34.packages[0].capacity.packageFiles,5773);const v10=await createReport(stage34.packages,w,{version:'performance-capacity-v10'});eq(await validateReport(v10),v10);const stage33=await validateBaseline({version:'performance-capacity-v10'});eq(stage33.packages[0].capacity.packageFiles,5526);const v9=await createReport(stage33.packages,w,{version:'performance-capacity-v9'});eq(await validateReport(v9),v9);const stage32=await validateBaseline({version:'performance-capacity-v9'});eq(stage32.packages[0].capacity.packageFiles,5283);const v8=await createReport(stage32.packages,w,{version:'performance-capacity-v8'});eq(await validateReport(v8),v8);const stage31=await validateBaseline({version:'performance-capacity-v8'});eq(stage31.packages[0].capacity.packageFiles,5044);const v7=await createReport(stage31.packages,w,{version:'performance-capacity-v7'});eq(await validateReport(v7),v7);const stage30=await validateBaseline({version:'performance-capacity-v7'});eq(stage30.packages[0].capacity.packageFiles,4807);const stage29=await validateBaseline({version:'performance-capacity-v6'});eq(stage29.packages[0].capacity.packageFiles,4578);const stage28=await validateBaseline({version:'performance-capacity-v5'});eq(stage28.packages[0].capacity.packageFiles,4353);const stage27=await validateBaseline({version:'performance-capacity-v4'});eq(stage27.packages[0].capacity.packageFiles,4132);eq(await validateReport(await createReport(stage27.packages,w,{version:'performance-capacity-v3'})),await createReport(stage27.packages,w,{version:'performance-capacity-v3'}));const latest=await validateBaseline({version:'performance-capacity-v3'});eq(latest.packages[0].capacity.packageFiles,3913);const v2=await createReport(latest.packages,w,{version:'performance-capacity-v2'});eq(await validateReport(v2),v2);eq(await validateReport(report),report);const historical=await createReport(prior.packages,w);eq(historical.policyVersion,'performance-capacity-v1');eq(await validateReport(historical),historical);eq(await readReport(new Blob([JSON.stringify(report)])),report);await reject(()=>readReport(new Blob(['{'])),/JSON/);await reject(()=>readReport(new Blob(['x'.repeat(MAX_REPORT_BYTES+1)])),/2 MiB/);
 await reject(()=>validateReport({...report,budgetStatus:'fail'}),/不一致/);await reject(()=>validateReport({...report,reportSha256:'0'.repeat(64)}),/不一致/);await reject(()=>createReport([packages[0],packages[0],packages[2]],w),/混合/);
 const bad=structuredClone(packages);bad[0].pages[0].initialJsBytes=LIMITS.mainInitialJsBytes+1;bad[0].pages[0].reachableJsBytes=Math.max(bad[0].pages[0].reachableJsBytes,LIMITS.mainInitialJsBytes+1);eq((await createReport(bad,w)).budgetStatus,'fail');ok(comparePackages(bad,baseline).some(c=>c.metric==='mainInitialJsBytes'&&c.status==='fail'));
 const high=structuredClone(w);high[0].p95Us=999999;high[0].maxUs=999999;eq((await createReport(packages,high)).timingStatus,'warn');const same=capacityForecast(baseline.packages,baseline);eq(same.bytes.positiveGrowthStepsToCeiling,null);eq(same.files.projectedAfterThree,same.files.current);
 eq(classify('performance-output/performance-assessment.json'),'private-never-commit');eq(classify('docs/performance-assessment-debug.json'),'private-never-commit');eq(classify('performance.html'),'public-code');ok(immutable('performance/baseline.js')&&isImmutable('performance/baseline.js'));eq(htmlEntries(read('performance.html'))[0].file,'performance/console.js');ok(!reachableModuleGraph('app/core/bootstrap.js').some(p=>p.startsWith('performance/')));
 class El{constructor(){this.children=[];this.events={};this.textContent='';this.value='';this.files=[]}append(...x){this.children.push(...x)}replaceChildren(...x){this.children=x}addEventListener(e,f){this.events[e]=f}}
 const nodes=new Map(),doc={getElementById:id=>{if(!nodes.has(id))nodes.set(id,new El());return nodes.get(id)},createElement:()=>new El()},get=doc.getElementById;
 get('environment').value='production';const ui=mountPerformanceConsole(doc);await ui.ready;eq(get('status').textContent,'未評估');eq(get('resources-list').children.length,18);get('file').files=[new Blob([JSON.stringify(report)])];await get('import').events.click();eq(ui.state().report.budgetStatus,'pass');eq(get('status').textContent,'通過');eq(get('resources-list').children.length,18);get('environment').value='preview';get('environment').events.change();ok(get('bytes').textContent.includes('MiB'));get('file').files=[new Blob(['{}'])];await get('import').events.click();eq(ui.state().report.reportSha256,report.reportSha256);get('clear').events.click();eq(ui.state().report,null);
 console.log('Performance & capacity management: '+n+' checks passed; verified graph and bytes, budget rejection, timing warning, private reports, immutable baseline, simulated DOM; Stage 81 gzip memo: exact per-page estimates, per-environment verification, same-length corruption rejection and fresh-run isolation.');
})().catch(e=>{console.error(e);process.exitCode=1});
