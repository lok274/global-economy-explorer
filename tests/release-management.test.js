const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{createHash,webcrypto}=require('node:crypto'),{pathToFileURL}=require('node:url'),{once}=require('node:events');
const {read,reachableModuleGraph,htmlEntries}=require('../scripts/site-manifest');
// Observe single-buffer SHA-256 calls on exact selected source reads during
// batch planning and independently read package payloads. Multi-part runtime
// content IDs are separate integrity checks.
const crypto=require('node:crypto');let trackedDigests=null,release;
crypto.createHash=(...args)=>{
 const h=createHash(...args);if(!trackedDigests||args[0]!=='sha256')return h;
 const update=h.update,digest=h.digest;let updates=0,only;
 h.update=function(b,...rest){updates++;only=updates===1?b:null;return update.call(this,b,...rest)};
 h.digest=function(...rest){const value=digest.apply(this,rest);if(updates===1&&trackedDigests?.has(only))trackedDigests.set(only,trackedDigests.get(only)+1);return value};
 return h;
};
try{release=require('../scripts/release-management')}finally{crypto.createHash=createHash}
const {sourceCommit,createPlan,writePackage,verifyPackage,packageAll,rollbackPlan,servePackage,probeProduction}=release;
const {classify}=require('../scripts/security/classification');
const hash=b=>createHash('sha256').update(b).digest('hex'),json=x=>JSON.stringify(x,null,2)+'\n',digest=webcrypto.subtle;
// Exercise the packaged modules in Node with their own page bindings and
// real on-disk bytes. Do not use the checkout or permit an external request.
async function importPackaged(site,page,file){
 const {binding,kindFor,resources}=require('../scripts/series-runtime');
 const html=fs.readFileSync(path.join(site,page),'utf8');
 const allowed=new Set(resources(binding(html,kindFor(page))).map(([,p])=>p));
 const dataset={series:html.match(/ data-series="([^"]+)"/)[1],releaseScope:html.match(/ data-release-scope="([^"]+)"/)[1]};
 const originalFetch=globalThis.fetch,originalDocument=globalThis.document;
 globalThis.document={documentElement:{dataset}};
 globalThis.fetch=async url=>{
  assert.ok(url.startsWith('./')&&allowed.has(url.slice(2)));
  return new Response(fs.readFileSync(path.join(site,url.slice(2))));
 };
 try{return await import(pathToFileURL(path.join(site,file)).href)}
 finally{
  globalThis.fetch=originalFetch;
  if(originalDocument===undefined)delete globalThis.document;
  else globalThis.document=originalDocument;
 }
}
(async()=>{
 let n=0;const eq=(a,b)=>{assert.deepEqual(a,b);n++},ok=x=>{assert.ok(x);n++},reject=async(f,re)=>{await assert.rejects(f,re);n++};
 const {TARGETS,PRODUCTION_URL,PAGES,payloadPath}=await import('../release/policy.js');
 const {validateManifest,compareManifests}=await import('../release/manifest.js');
 const {readManifest,mountReleaseConsole}=await import('../release/console.js');
 const original=(await import('../data/app-configuration.js')).APP_CONFIGURATION;
 const profiles=(await import('../data/configuration-index.js')).CONFIGURATION_INDEX.profiles;
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'gese-release-test-'));let server;
 try{
  const commit=sourceCommit({requireClean:true});ok(commit&&/^[a-f0-9]{40}$/.test(commit));
  const plans=await Promise.all(TARGETS.map(t=>createPlan(t.id,{commit}))),[prod,preview,dev]=plans;
  const omitted=['conflict-followup','followup-manifest','handoff-audit-receipt','m12-retrieval',
   'modular-review-tools','remediation-progress','research-coverage'].map(name=>'docs/'+name+'.md');
  const appendix=['workspace-portability','research-link','comparison-receipt','receipt-batch-audit',
   'audit-report-review','audit-receipt-crosscheck','review-findings','findings-reconciliation','closure-bundle']
   .map(name=>'docs/'+name+'.md');
  const removedPaths=new Set([...omitted,...appendix]);
  eq(prod.contents.get('agent.md').toString(),read('agent.md'));
  for(const file of appendix)eq(prod.contents.get(file).toString(),read(file));
  const docs=plan=>plan.manifest.files.filter(row=>row.path.startsWith('docs/'));
  for(const file of omitted)ok(prod.contents.has(file));
  for(const plan of [preview,dev]){
   eq(docs(plan),docs(prod).filter(row=>!removedPaths.has(row.path)));
   const local=plan.contents.get('agent.md');
   let end=0;
   for(const file of appendix){
    ok(!plan.contents.has(file));
    const bytes=prod.contents.get(file),offset=local.indexOf(bytes);
    ok(offset>=end);end=offset+bytes.length;
    ok(local.toString().includes('依本檔附錄 '+bytes.toString().match(/^# (Stage \d+)/)[1]));
   }
   eq(end,local.length);
   for(const file of omitted)ok(!plan.contents.has(file));
   for(const file of ['docs/runtime-retention.json','docs/wdi-rd-review.json'])ok(plan.contents.has(file));
  }
  const checkDoc=(file,text)=>release.checkLocalDocLinks(file,Buffer.from(text));
  const changeIndex='runtime/changes-'+'a'.repeat(24)+'/changes/impact-index.js';
  const entry=JSON.stringify([omitted[0],'public-code',[]]);
  checkDoc(changeIndex,entry);
  const refError=/Local package references omitted guide/;
  for(const [file,text] of [
   ['index.html','<a href="./docs/research-coverage.md?lang=en#top">'],
   ['docs/guide.md','[guide](../docs/m12-retrieval.md#examples)'],
   ['docs/nested.md','[more](followup-manifest.md)'],
   ['runtime/module.js',"fetch('./docs/modular-review-tools.md')"],
   ['runtime/data.js',"link.href='./docs/handoff%2Daudit%2Dreceipt.md'"],
   [changeIndex,entry+";link.href='./docs/conflict-followup.md'"],
   ['docs/index.md','[guide](./research-link.md#instructions)'],
   ['agent.md','[guide](docs/closure%2Dbundle.md)'],
   ['data/paths.json',entry]
  ])assert.throws(()=>checkDoc(file,text),refError);
  // Retain the lower-level API's explicit unbound fixture contract.
  const unbound=await createPlan('production',{commit:null});eq(unbound.manifest.sourceCommit,null);eq(unbound.manifest.files,prod.manifest.files);ok(unbound.manifest.packageId!==prod.manifest.packageId);
  // Validate unsafe/occupied destinations before any candidate output.
  await reject(()=>packageAll(path.join(tmp,'missing')),/existing real directory/);
  const busy=path.join(tmp,'busy');fs.mkdirSync(busy);fs.writeFileSync(path.join(busy,'keep.txt'),'keep');
  await reject(()=>packageAll(busy),/empty/);eq(fs.readFileSync(path.join(busy,'keep.txt'),'utf8'),'keep');fs.rmSync(busy,{recursive:true});
  const linked=path.join(tmp,'linked');fs.symlinkSync(tmp,linked);await reject(()=>packageAll(linked),/existing real directory/);fs.unlinkSync(linked);
  // Count actual history scans, not a self-reported summary. The batch must
  // match separately planned package IDs without retaining global audit state.
  const lifecycle=require('../scripts/runtime-lifecycle'),audit=lifecycle.sourceInventory,rootPrefix=lifecycle.runtimeRoot,indexRoots=lifecycle.indexRoots;
  // Stage 85: compare every selected runtime path with the old exhaustive
  // prefix algorithm on the real inventory, including environment rewrites.
  const sourceRuntime=require('../scripts/security-framework').repoFiles().filter(p=>p.startsWith('runtime/')&&payloadPath(p));
  const sourcePages=prod.manifest.pages.map(p=>[p.page,rootPrefix(p.bootstrap)]),sourceByPage=new Map(sourcePages),sourceRecords=new Map(prod.manifest.files.map(r=>[r.path,r]));
  let legacyComparisons=0,transformedRuntime=0;
  for(const plan of plans){
   const m=plan.manifest,selected=[...new Set([...sourcePages.map(x=>x[1]),...m.runtimeRetention.compatibilityRoots])].sort();
   const legacy=sourceRuntime.filter(file=>selected.some(prefix=>{legacyComparisons++;return file.startsWith(prefix)}));
   const projectedToSource=new Map(m.pages.map(p=>[rootPrefix(p.bootstrap),sourceByPage.get(p.page)]));
   const actual=m.files.filter(r=>r.path.startsWith('runtime/')).map(r=>{
    const prefix=rootPrefix(r.path);return (projectedToSource.get(prefix)||prefix)+r.path.slice(prefix.length);
   }).sort();
   eq(actual,[...legacy].sort());
   // The independently planned production candidate includes every selected
   // source runtime. Compare its digests rather than repeating file reads.
   for(const r of m.files.filter(r=>r.path.startsWith('runtime/'))){
    const prefix=rootPrefix(r.path),source=(projectedToSource.get(prefix)||prefix)+r.path.slice(prefix.length);
    const originalRecord=sourceRecords.get(source);ok(originalRecord);
    if(r.sha256!==originalRecord.sha256)transformedRuntime++;
   }
   const groups=indexRoots(m.files);
   for(const p of m.pages){const prefix=rootPrefix(p.bootstrap);eq(groups.get(prefix),m.files.filter(r=>r.path.startsWith(prefix)));}
  }
  const first='runtime/asset-'+'a'.repeat(24)+'/',sibling='runtime/asset-'+'a'.repeat(24)+'-alias-'+'b'.repeat(24)+'/';
  const sample=[{path:first+'app/one.js'},{path:sibling+'app/one.js'},{path:'docs/app/one.js'},{path:first+'two.js'}];
  eq(rootPrefix(sample[0].path),first);eq(rootPrefix(sample[1].path),sibling);
  const grouped=indexRoots(sample);eq([...grouped.keys()],[first,sibling]);eq(grouped.get(first),[sample[0],sample[3]]);eq(grouped.get(sibling),[sample[1]]);
  // Instrument real batch selection and payload verification, not a report
  // counter. One root lookup per candidate source path; one independent
  // manifest grouping per write-time verification and each final reopen.
  let audits=0,batch,lookups=0,groups=0,groupVisits=0,afterAudit=false;
  const readFile=fs.readFileSync,sourceRoot=path.join(require('../scripts/site-manifest').root,'runtime')+path.sep,selectedDigests=new Map();
  trackedDigests=selectedDigests;
  lifecycle.sourceInventory=(...args)=>{audits++;const result=audit(...args);afterAudit=true;return result};
  lifecycle.runtimeRoot=file=>{lookups++;return rootPrefix(file)};
  lifecycle.indexRoots=records=>{groups++;groupVisits+=records.length;return indexRoots(records)};
  fs.readFileSync=function(file,...args){const bytes=readFile.call(this,file,...args);if(afterAudit&&typeof file==='string'&&file.startsWith(sourceRoot)&&Buffer.isBuffer(bytes))selectedDigests.set(bytes,0);return bytes};
  try{batch=await packageAll(tmp)}finally{trackedDigests=null;fs.readFileSync=readFile;lifecycle.sourceInventory=audit;lifecycle.runtimeRoot=rootPrefix;lifecycle.indexRoots=indexRoots}
  eq(lookups,sourceRuntime.length*plans.length);eq(groups,plans.length*2);eq(groupVisits,plans.reduce((n,p)=>n+p.manifest.files.length*2,0));
  ok(legacyComparisons>lookups);
  console.log('Stage 85: '+legacyComparisons+' legacy prefix comparisons -> '+lookups+' exact root lookups; '+groups+' independent payload groupings of '+groupVisits+' records; membership parity verified.');
  const selectedRuntimeCount=plans.reduce((n,p)=>n+p.manifest.files.filter(r=>r.path.startsWith('runtime/')).length,0);
  eq(selectedDigests.size,selectedRuntimeCount);ok([...selectedDigests.values()].every(n=>n===1));eq(transformedRuntime,6);
  console.log('Stage 98: '+selectedRuntimeCount+' freshly read runtime buffers, each independently SHA-256 hashed once; '+transformedRuntime+' transformed runtime payloads rehashed. Runtime planning content digests: '+(2*selectedRuntimeCount)+' -> '+(selectedRuntimeCount+transformedRuntime)+'; independent package identity parity and disk verification retained.');
  selectedDigests.clear();
  eq(audits,1);eq(batch.status,'all-candidates-verified-not-deployed');eq(batch.sourcePreflightRuns,1);eq(batch.sourceCommit,commit);eq(batch.sourceScope,prod.manifest.sourceScope);
  eq(batch.packages.map(x=>x.environment),TARGETS.map(t=>t.id));
  eq(batch.packages.map(x=>x.packageId),plans.map(p=>p.manifest.packageId));
  eq(fs.readdirSync(tmp).sort(),TARGETS.map(t=>t.id).sort());
  await require('./local-attachments').exercisePackages(tmp,plans);
  await reject(()=>packageAll(tmp),/empty/);
  // Inject a changed selected runtime read AFTER the fresh full audit, without
  // mutating any repository file. No READY envelope may be written for it.
  const changedRoot=fs.mkdtempSync(path.join(os.tmpdir(),'gese-release-drift-'));
  const selected=path.join(require('../scripts/site-manifest').root,prod.manifest.pages[0].bootstrap);
  let armed=false,intercepted=false;
  lifecycle.sourceInventory=(...args)=>{audits++;const result=audit(...args);armed=true;return result};
  fs.readFileSync=function(file,...args){const bytes=readFile.call(this,file,...args);if(armed&&file===selected&&!intercepted){intercepted=true;const altered=Buffer.from(bytes);altered[0]^=1;return altered}return bytes};
  try{
   await reject(()=>packageAll(changedRoot),/Runtime source changed since batch audit/);
   ok(intercepted);eq(audits,2);eq(fs.readdirSync(changedRoot),[]);
  }finally{fs.readFileSync=readFile;lifecycle.sourceInventory=audit;fs.rmSync(changedRoot,{recursive:true,force:true})}
  eq(TARGETS.map(t=>t.port),[8122,8120,8121]);eq(prod.manifest.pages.length,PAGES.length);
  const legacy=structuredClone(prod.manifest),recoveryPage=legacy.pages.find(p=>p.page==='recovery.html'),recoveryPrefix=recoveryPage.bootstrap.split('/').slice(0,2).join('/')+'/',incidentPrefix=legacy.pages.find(p=>p.page==='incidents.html').bootstrap.split('/').slice(0,2).join('/')+'/',changePrefix=legacy.pages.find(p=>p.page==='changes.html').bootstrap.split('/').slice(0,2).join('/')+'/',servicePrefix=legacy.pages.find(p=>p.page==='services.html').bootstrap.split('/').slice(0,2).join('/')+'/',performancePrefix=legacy.pages.find(p=>p.page==='performance.html').bootstrap.split('/').slice(0,2).join('/')+'/',finopsPrefix=legacy.pages.find(p=>p.page==='finops.html').bootstrap.split('/').slice(0,2).join('/')+'/';
  delete legacy.runtimeRetention;legacy.policyVersion='release-environment-v1';legacy.pages=legacy.pages.filter(p=>!['recovery.html','incidents.html','changes.html','services.html','performance.html','finops.html'].includes(p.page));legacy.files=legacy.files.filter(r=>!['recovery.html','recovery.css','incidents.html','incidents.css','changes.html','changes.css','services.html','services.css','performance.html','performance.css','finops.html','finops.css'].includes(r.path)&&!r.path.startsWith(recoveryPrefix)&&!r.path.startsWith(incidentPrefix)&&!r.path.startsWith(changePrefix)&&!r.path.startsWith(servicePrefix)&&!r.path.startsWith(performancePrefix)&&!r.path.startsWith(finopsPrefix));
  legacy.totalBytes=legacy.files.reduce((n,r)=>n+r.bytes,0);legacy.payloadSha256=hash(JSON.stringify(legacy.files));const {packageId:oldId,...oldBody}=legacy;legacy.packageId='release-'+hash(JSON.stringify(oldBody));eq(await validateManifest(legacy,{digest}),legacy);

  eq(prod.manifest, (await createPlan('production',{commit})).manifest);
  for(const plan of plans){
   const m=plan.manifest;eq(await validateManifest(m,{digest}),m);eq(m.sourceCommit,commit);
   ok(!m.files.some(f=>/^(?:scripts|tests|\.github|release-output)\//.test(f.path)));
   ok(m.files.every(f=>payloadPath(f.path)));eq(m.totalBytes,m.files.reduce((s,r)=>s+r.bytes,0));
   const dst=path.join(tmp,m.environment);eq(await verifyPackage(dst),m);
   const site=path.join(dst,'site'),main=m.pages.find(p=>p.page==='index.html').bootstrap,prefix=main.slice(0,-'app/core/bootstrap.js'.length);
   const scoped=await import(pathToFileURL(path.join(site,prefix,'app/core/configuration.js')).href);
   const env=await import(pathToFileURL(path.join(site,prefix,'config/environment.js')).href);
   const state=await importPackaged(site,'index.html',prefix+'app/core/state.js');
   eq(scoped.appConfiguration.status,'valid');eq(scoped.appConfiguration.environment,m.environment);eq(scoped.appConfiguration.flags,profiles[m.environment].flags);eq(scoped.appConfiguration.settings,profiles[m.environment].settings);
   eq(state.getState().compareDataMode,'reported');eq(state.getState().compareViewMode,profiles[m.environment].settings.comparisonView);eq(state.getState().coveragePageSize,profiles[m.environment].settings.coveragePageSize);
   eq(env.environmentStorageKey('gese_phase4_workspace_v1'),'gese_phase4_workspace_v1'+(m.environment==='production'?'':'::'+m.environment));
   const rv=m.pages.find(p=>p.page==='wdi-review.html').bootstrap.slice(0,-'wdi-review.js'.length);
   ok(fs.readFileSync(path.join(site,'wdi-review.html'),'utf8').includes('href="./'+rv+'wdi-review.css"'));
   eq(fs.readFileSync(path.join(site,rv,'wdi-review.css')),fs.readFileSync(path.join(site,'wdi-review.css')));
   const reviewEnv=await import(pathToFileURL(path.join(site,rv,'config/environment.js')).href);eq(reviewEnv.environmentStorageKey('gese.review.fixture'),'gese.review.fixture'+(m.environment==='production'?'':'::'+m.environment));
   const review=await importPackaged(site,'wdi-review.html',rv+'review/workspace.js');eq(review.reviewArtifactsAllowed,m.environment==='production');
   if(m.environment!=='production'){
    ok(m.pages.every(p=>fs.readFileSync(path.join(site,p.page),'utf8').includes('data-release-environment="'+m.environment+'"')));
    ok(!m.files.some(f=>f.path.startsWith(prod.manifest.pages[0].bootstrap.slice(0,-'app/core/bootstrap.js'.length))));
    ok(!m.files.some(f=>f.path.startsWith(prod.manifest.pages[1].bootstrap.slice(0,-'wdi-review.js'.length))));
   }else eq(fs.readFileSync(path.join(site,'index.html'),'utf8'),read('index.html'));
  }
  eq(original.environment,'production');ok(prod.manifest.files.length>preview.manifest.files.length);
  // Stage 100: instrument the first disk read per runtime path (the full
  // payload pass) separately from subsequent active closure reads. A second
  // independent verification must redo the same work, not share the memo.
  let payloadReads=0,payloadHashes=0;
  for(const {manifest:m} of plans){
   const dst=path.join(tmp,m.environment),sitePrefix=path.join(dst,'site')+path.sep;
   const runtimeRecords=m.files.filter(r=>r.path.startsWith('runtime/'));
   const counts=[];
   for(let pass=0;pass<2;pass++){
    const seen=new Set(),firstBuffers=new Map();trackedDigests=firstBuffers;
    fs.readFileSync=function(file,...args){
     const b=readFile.call(this,file,...args);
     if(typeof file==='string'&&file.startsWith(sitePrefix+'runtime'+path.sep)&&Buffer.isBuffer(b)&&!seen.has(file)){
      seen.add(file);firstBuffers.set(b,0);
     }
     return b;
    };
    try{eq(await verifyPackage(dst),m)}finally{fs.readFileSync=readFile;trackedDigests=null}
    eq([...seen].sort(),runtimeRecords.map(r=>path.join(dst,'site',r.path)).sort());
    ok([...firstBuffers.values()].every(n=>n===0||n===1));
    const hashes=[...firstBuffers.values()].reduce((a,b)=>a+b,0);
    ok(hashes>=new Set(runtimeRecords.map(r=>r.sha256)).size&&hashes<=runtimeRecords.length);
    counts.push(hashes);
   }
   eq(counts[0],counts[1]);payloadReads+=runtimeRecords.length;payloadHashes+=counts[0];
  }
  ok(payloadHashes<payloadReads);
  console.log('Stage 100: '+payloadReads+' independent runtime payload reads per three-environment pass; '+payloadHashes+' content SHA-256 computations (legacy '+payloadReads+'); repeated independent verification parity verified.');
  // A duplicate manifest digest is not evidence: corrupt a later duplicate
  // after the earlier content was already verified. Also reject it before
  // READY during write-time verification, without mutating source buffers.
  const byDigest=new Map();let repeated;
  for(const r of prod.manifest.files.filter(r=>r.path.startsWith('runtime/')&&r.bytes>0&&r.bytes<1024*1024)){
   if(byDigest.has(r.sha256)){repeated=r;break}byDigest.set(r.sha256,r);
  }
  ok(repeated);
  const repeatedFile=path.join(tmp,'production','site',repeated.path),repeatBytes=fs.readFileSync(repeatedFile),wrongRepeat=Buffer.from(repeatBytes);wrongRepeat[0]^=1;
  fs.writeFileSync(repeatedFile,wrongRepeat);
  try{await reject(()=>verifyPackage(path.join(tmp,'production')), /Payload integrity mismatch/)}finally{fs.writeFileSync(repeatedFile,repeatBytes)}
  eq(await verifyPackage(path.join(tmp,'production')),prod.manifest);
  const damagedPlan={manifest:prod.manifest,contents:new Map(prod.contents)},damagedDir=path.join(tmp,'bad-duplicate');
  damagedPlan.contents.set(repeated.path,wrongRepeat);
  await reject(()=>writePackage(damagedPlan,damagedDir),/Payload integrity mismatch/);ok(!fs.existsSync(path.join(damagedDir,'READY')));
  const pm=preview.manifest,dir=path.join(tmp,'preview'),site=path.join(dir,'site');
  for(const bad of [{...pm,environment:'production'},{...pm,sourceScope:'invalid'},{...pm,totalBytes:0},{...pm,payloadSha256:'0'.repeat(64)},{...pm,packageId:'release-'+'0'.repeat(64)},{...pm,files:pm.files.slice(1)},{...pm,files:[{...pm.files[0],path:'../escape'},...pm.files.slice(1)]},{...pm,pages:[{...pm.pages[0],bootstrap:prod.manifest.pages[0].bootstrap},...pm.pages.slice(1)]}]){
   await reject(()=>validateManifest(bad,{digest}),/./);
  }
  eq(classify('release-output/preview/site/index.html'),'private-never-commit');eq(classify('release.html'),'public-code');ok(!payloadPath('data/../private/secret.json'));ok(!payloadPath('data/.env'));ok(!payloadPath('scripts/wdi-publication.js'));
  await reject(()=>writePackage(preview,dir),/new/);
  // Grouping must not replace the independent disk reads. Verify the same
  // active entry on each call, then reject same-length byte corruption in
  // both active and pinned historical runtime members.
  const observed=path.join(site,pm.pages[0].bootstrap);let diskReads=0;
  fs.readFileSync=function(file,...args){if(file===observed)diskReads++;return readFile.call(this,file,...args)};
  try{eq(await verifyPackage(dir),pm);eq(diskReads,2);eq(await verifyPackage(dir),pm);eq(diskReads,4)}finally{fs.readFileSync=readFile}
  const pinned=prod.manifest.files.find(r=>r.bytes>0&&prod.manifest.runtimeRetention.compatibilityRoots.includes(rootPrefix(r.path))&&!sourcePages.some(x=>x[1]===rootPrefix(r.path)));
  ok(pinned);
  for(const [packageDir,member] of [[dir,pm.pages[0].bootstrap],[path.join(tmp,'production'),pinned.path]]){
   const file=path.join(packageDir,'site',member),before=fs.readFileSync(file),corrupt=Buffer.from(before);ok(corrupt.length>0);corrupt[0]^=1;
   fs.writeFileSync(file,corrupt);
   try{await reject(()=>verifyPackage(packageDir),/Payload integrity mismatch/)}finally{fs.writeFileSync(file,before)}
   eq(await verifyPackage(packageDir),packageDir===dir?pm:prod.manifest);
  }
  const html=path.join(site,'index.html'),bytes=fs.readFileSync(html);
  fs.writeFileSync(html,Buffer.concat([bytes,Buffer.from('tamper')]));await reject(()=>verifyPackage(dir),/integrity mismatch/);fs.writeFileSync(html,bytes);
  fs.unlinkSync(html);await reject(()=>verifyPackage(dir),/missing or extra/);fs.writeFileSync(html,bytes);
  const extra=path.join(site,'unexpected.txt');fs.writeFileSync(extra,'extra');await reject(()=>verifyPackage(dir),/missing or extra/);fs.unlinkSync(extra);
  fs.symlinkSync(html,extra);await reject(()=>verifyPackage(dir),/Symlink/);fs.unlinkSync(extra);
  const ready=path.join(dir,'READY'),readyBytes=fs.readFileSync(ready);fs.unlinkSync(ready);await reject(()=>verifyPackage(dir),/Incomplete/);fs.writeFileSync(ready,readyBytes);eq(await verifyPackage(dir),pm);
  // A recomputed self-authored manifest must not be able to detach page scope from its runtime.
  const badScope={manifest:structuredClone(preview.manifest),contents:new Map(preview.contents)};
  const badPage='recovery.html',wrong=Buffer.from(badScope.contents.get(badPage).toString('utf8').replace('data-release-scope="'+badScope.manifest.sourceScope+'"','data-release-scope="scope-0000000000000000"'));
  badScope.contents.set(badPage,wrong);
  const badRecord=badScope.manifest.files.find(r=>r.path===badPage);badRecord.bytes=wrong.length;badRecord.sha256=hash(wrong);
  const {packageId:discard,...badBody}=badScope.manifest;badBody.totalBytes=badBody.files.reduce((n,r)=>n+r.bytes,0);badBody.payloadSha256=hash(JSON.stringify(badBody.files));badScope.manifest={...badBody,packageId:'release-'+hash(JSON.stringify(badBody))};
  await reject(()=>writePackage(badScope,path.join(tmp,'bad-scope')),/page scope differs/);
  // Compare two actual integrity-checked production packages. The altered target is a synthetic local fixture only.
  const altered={manifest:structuredClone(prod.manifest),contents:new Map(prod.contents)},record=altered.manifest.files.find(r=>r.path==='styles.css'),modified=Buffer.concat([altered.contents.get('styles.css'),Buffer.from('\n/* isolated older style fixture */\n')]);
  altered.contents.set('styles.css',modified);record.bytes=modified.length;record.sha256=hash(modified);
  const body=altered.manifest;body.totalBytes=body.files.reduce((s,r)=>s+r.bytes,0);body.payloadSha256=hash(JSON.stringify(body.files));const {packageId,...rest}=body;body.packageId='release-'+hash(JSON.stringify(rest));
  const old=path.join(tmp,'older');await writePackage(altered,old);
  const recovery=await rollbackPlan(old,path.join(tmp,'production'));eq(recovery.status,'forward-recovery-only');eq(recovery.changedFiles,1);eq(recovery.protectedChanges,0);
  await reject(()=>rollbackPlan(dir,path.join(tmp,'production')),/正式套件/);await reject(()=>rollbackPlan(dir,dir),/No release difference/);
  const synthetic=structuredClone(prod.manifest);synthetic.files.find(r=>r.path==='data/publication-ledger.json').sha256='0'.repeat(64);
  eq(compareManifests(synthetic,prod.manifest).protectedChanges,1);
  // Actual HTTP loopback serve and immutable byte validation (fixed test port; no internet).
  server=await servePackage(dir);if(!server.listening)await once(server,'listening');
  const base='http://127.0.0.1:8120';
  let res=await fetch(base+'/');eq(res.status,200);ok((await res.text()).includes('PREVIEW'));
  res=await fetch(base+'/'+pm.pages[0].bootstrap);eq(res.status,200);ok(res.headers.get('content-type').includes('text/javascript'));
  res=await fetch(base+'/manifest.json');eq(res.status,404);
  res=await fetch(base+'/%2e%2e%2fREADME.md');eq(res.status,400);
  res=await fetch(base+'/',{method:'POST'});eq(res.status,400);
  fs.writeFileSync(html,Buffer.concat([bytes,Buffer.from('tamper')]));res=await fetch(base+'/');eq(res.status,409);fs.writeFileSync(html,bytes);
  await new Promise(resolve=>server.close(resolve));server=null;
  // Live production verification uses only fixed URLs; fixtures exercise pass, drift and unavailable.
  const fetched=[];const good=await probeProduction(prod,{fetcher:async(url,opts)=>{
   ok(url.startsWith(PRODUCTION_URL));eq(opts.redirect,'error');eq(opts.credentials,'omit');const p=url.slice(PRODUCTION_URL.length);fetched.push(p);return new Response(prod.contents.get(p));
  }});eq(good.status,'match');eq(fetched.length,22);ok(fetched.some(p=>p.endsWith('/review/economy-map.js')));ok(fetched.some(p=>p.endsWith('/review/economy-map-model.js')));ok(fetched.some(p=>p.endsWith('/review/economy-map-data.js')));ok(fetched.some(p=>p.endsWith('/review/indicator-model.js')));ok(fetched.some(p=>p.endsWith('/review/indicator-comparison.js')));ok(fetched.some(p=>p.endsWith('/review/trend-model.js')));ok(fetched.some(p=>p.endsWith('/wdi-review.css')&&p.startsWith('runtime/review-')));eq(good.reference.status,'match');ok(fetched.some(p=>p.endsWith('/data/reference-publication.js')));
  const drift=await probeProduction(prod,{fetcher:async(url)=>url.endsWith('index.html')?new Response('wrong'):new Response(prod.contents.get(url.slice(PRODUCTION_URL.length)))});eq(drift.status,'unverified');eq(drift.checks[0].status,'mismatch');eq(drift.reference.status,'match');
  const styleDrift=await probeProduction(prod,{fetcher:async url=>url.endsWith('/wdi-review.css')?new Response('old CSS'):new Response(prod.contents.get(url.slice(PRODUCTION_URL.length)))});eq(styleDrift.status,'unverified');eq(styleDrift.checks.find(c=>c.path.endsWith('/wdi-review.css')).status,'mismatch');
  const refDrift=await probeProduction(prod,{fetcher:async url=>url.endsWith('/data/reference-publication.js')?new Response('wrong'):new Response(prod.contents.get(url.slice(PRODUCTION_URL.length)))});eq(refDrift.status,'unverified');eq(refDrift.reference.status,'unverified');
  const unavailable=await probeProduction(prod,{fetcher:async()=>new Response('',{status:503})});eq(unavailable.status,'unverified');ok(unavailable.checks.every(c=>c.status==='unavailable'));
  // Stage 77: exact manifest selection and bounded live fixtures, never a live PR request.
  const {selectTargets,probeTargets,validateEvidence}=require('../scripts/production-verification');
  const selection=await selectTargets(prod.manifest,p=>prod.contents.get(p));
  ok(selection.files.length>54&&selection.files.length<=256);
  ok(selection.files.some(f=>f.path.endsWith('/review/query-result.js')),'Deferred query result must be production-probed');
  ok(selection.files.some(f=>f.path.endsWith('/review/comparison-ui.js')),'Shared comparison UI must be production-probed');
  ok(PAGES.every(page=>selection.files.some(f=>f.path===page)&&selection.files.some(f=>f.path===prod.manifest.pages.find(p=>p.page===page).bootstrap)));
  ok(prod.manifest.runtimeRetention.compatibilityRoots.every(root=>selection.files.some(f=>f.path.startsWith(root))));
  const broken=structuredClone(prod.manifest);broken.files=broken.files.filter(f=>f.path!=='data/publication-ledger.json');
  await reject(()=>selectTargets(broken,p=>prod.contents.get(p)),/Missing required production target/);
  await reject(()=>selectTargets(preview.manifest,p=>preview.contents.get(p)),/Only production/);
  let active=0,maximum=0;
  const mock=async(url,opts)=>{ok(url.startsWith(PRODUCTION_URL));eq(opts.redirect,'error');eq(opts.credentials,'omit');active++;maximum=Math.max(maximum,active);await new Promise(r=>setImmediate(r));active--;return new Response(prod.contents.get(url.slice(PRODUCTION_URL.length)))};
  const automated=await probeTargets(selection,{fetcher:mock});eq(automated.status,'match');eq(automated.total,selection.files.length);eq(automated.reference.status,'match');ok(maximum>1&&maximum<=8);
  eq(automated.retrySummary,{attempted:0,recovered:0,unresolved:0,fromHttp:{502:0,503:0,504:0}});
  let corruptRequests=0;
  const corrupt=await probeTargets(selection,{fetcher:async(url,opts)=>{corruptRequests++;return url.endsWith('/data/reference-publication.js')?new Response(Buffer.alloc(prod.contents.get(url.slice(PRODUCTION_URL.length)).length+1)):url.endsWith('index.html')?new Response(null,{status:503}):mock(url,opts)}});
  eq(corrupt.status,'unverified');eq(corrupt.reference.status,'unverified');eq(corrupt.checks.find(c=>c.path==='index.html').status,'unavailable');ok(corrupt.checks.some(c=>c.status==='mismatch'));
  eq(corruptRequests,selection.files.length);
  // Stage 97: a single bounded retry wave of only failed gateway/service errors.
  // Use the actual manifest-selected paths, but no live network requests.
  const ledger='data/publication-ledger.json',referencePath='data/reference-publication.js';
  async function retryScenario(failure){
   const counts=new Map(),order=[];
   const report=await probeTargets(selection,{fetcher:async(url,opts)=>{
    const p=url.slice(PRODUCTION_URL.length),count=(counts.get(p)||0)+1;
    counts.set(p,count);order.push(p);eq(opts.cache,'no-store');ok(opts.signal instanceof AbortSignal);
    const response=failure(p,count);return response===undefined?mock(url,opts):response;
   }});
   eq(report.checks.map(c=>c.path),selection.files.map(f=>f.path));
   eq(new Set(order.slice(0,selection.files.length)).size,selection.files.length);
   return {report,counts,order};
  }
  const recovered=await retryScenario((p,n)=>p===ledger&&n===1?new Response('ignored gateway body',{status:503}):undefined);
  eq(recovered.report.status,'match');eq(recovered.report.matched,selection.files.length);eq(recovered.order.length,selection.files.length+1);eq(recovered.order.at(-1),ledger);
  eq(recovered.report.checks.filter(c=>Object.hasOwn(c,'retryFromHttp')).map(c=>[c.path,c.retryFromHttp,c.http]),[[ledger,503,200]]);
  eq(recovered.report.checks.find(c=>c.path===ledger).sha256,selection.files.find(f=>f.path===ledger).sha256);
  eq(recovered.report.retrySummary,{attempted:1,recovered:1,unresolved:0,fromHttp:{502:0,503:1,504:0}});
  const transientPaths=[referencePath,...selection.files.filter(f=>f.path!==referencePath).slice(0,7).map(f=>f.path)];
  const wave=await retryScenario((p,n)=>n===1&&transientPaths.includes(p)?new Response(null,{status:[502,503,504][transientPaths.indexOf(p)%3]}):undefined);
  eq(wave.report.status,'match');eq(wave.report.reference.status,'match');eq(wave.order.length,selection.files.length+transientPaths.length);ok([...wave.counts.values()].every(n=>n<=2));ok(maximum<=8);
  eq(wave.report.retrySummary,{attempted:8,recovered:8,unresolved:0,fromHttp:{502:3,503:3,504:2}});
  const persistent=await retryScenario(p=>p===ledger?new Response(null,{status:503}):undefined);
  eq(persistent.report.status,'unverified');eq(persistent.counts.get(ledger),2);eq(persistent.report.checks.find(c=>c.path===ledger).retryFromHttp,503);
  eq(persistent.report.retrySummary,{attempted:1,recovered:0,unresolved:1,fromHttp:{502:0,503:1,504:0}});
  const badRetry=await retryScenario((p,n)=>p===referencePath?(n===1?new Response(null,{status:502}):new Response('wrong')):undefined);
  eq(badRetry.report.status,'unverified');eq(badRetry.report.reference.status,'unverified');eq(badRetry.counts.get(referencePath),2);eq(badRetry.report.checks.find(c=>c.path===referencePath).status,'mismatch');
  for(const failure of [()=>new Response(null,{status:404}),()=>new Response(null,{status:429}),()=>new Response(null,{status:503,headers:{'Retry-After':'60'}}),()=>new Response('wrong'),()=>{throw Error('network unavailable')}]){
   const blocked=await retryScenario(p=>p===ledger?failure():p===referencePath?new Response(null,{status:503}):undefined);
   eq(blocked.report.status,'unverified');eq(blocked.order.length,selection.files.length);ok(blocked.report.checks.every(c=>!Object.hasOwn(c,'retryFromHttp')));
  }
  const widespread=new Set(selection.files.slice(0,9).map(f=>f.path));
  const outage=await retryScenario(p=>widespread.has(p)?new Response(null,{status:504}):undefined);
  eq(outage.report.status,'unverified');eq(outage.order.length,selection.files.length);
  const malicious=structuredClone(selection);malicious.files[0].path='../outside';await reject(()=>probeTargets(malicious,{fetcher:()=>{throw Error('must not fetch')}}),/Invalid bounded probe/);
  const over=structuredClone(selection);over.files[0].bytes=25*1024*1024;await reject(()=>probeTargets(over,{fetcher:()=>{throw Error('must not fetch')}}),/Invalid bounded probe/);
  // Reports are tied to all three real package plans; simulated browser/hosting/recovery evidence is explicitly a fixture.
  const {measureManifest,workloads}=require('../scripts/performance-management'),{createReport}=await import('../performance/engine.js'),{assessment}=await import('../recovery/policy.js');
  const ms=plans.map(p=>p.manifest),scope=prod.manifest.sourceScope,seal=r=>({...r,reportSha256:hash(JSON.stringify(r))}),check=[{id:'fixture',passed:true}];
  const frontBody={kind:'accessibility-browser-quality',sourceCommit:commit,sourceScope:scope,packageId:preview.manifest.packageId,staticStatus:'pass',staticPages:PAGES.map(page=>({page,passed:true,checks:check})),browser:{status:'pass',viewports:[{id:'desktop'},{id:'narrow'}],checks:PAGES.flatMap(page=>['desktop','narrow'].map(viewport=>({page,viewport,passed:true,checks:check,exceptions:0,failedResources:0,interceptErrors:0})))}};
  const hostBody={kind:'hosting-readiness-assessment',environment:'production',sourceCommit:commit,sourceScope:scope,packageId:prod.manifest.packageId,payloadSha256:prod.manifest.payloadSha256,files:prod.manifest.files.length,totalBytes:prod.manifest.totalBytes,status:'pass',deployment:'not-performed',providerVerification:'not-run',mounts:['/','/global-economy-explorer/'].map(mount=>({mount,status:'pass',pages:PAGES.length,verifiedHttpTargets:1}))};
  const perf=await createReport(plans.map(p=>measureManifest(p.manifest,f=>p.contents.get(f))),await workloads());
  const now='2026-01-01T00:00:00.000Z',snap={schemaVersion:'2.0.0',policyVersion:'continuity-v2',sourceCommit:commit,scope,captureKind:'git-tree',snapshotId:'snapshot-'+hash('fixture'),createdAt:now,files:[{}],totalBytes:1};
  const restore={schemaVersion:snap.schemaVersion,policyVersion:snap.policyVersion,snapshotId:snap.snapshotId,sourceCommit:commit,scope,startedAt:now,completedAt:now,status:'verified-isolated-restore',filesVerified:1,bytesVerified:1,assessment:assessment(now,now,1)};
  const validated=await validateEvidence(commit,ms,snap,restore,seal(frontBody),perf,seal(hostBody));eq(validated.browserChecks,36);ok(validated.performanceChecks>0);eq(validated.productionRto,'not-measured');
  await reject(()=>validateEvidence('a'.repeat(40),ms,snap,restore,seal(frontBody),perf,seal(hostBody)),/Package identity/);
  await reject(()=>validateEvidence(commit,[ms[0],ms[0],ms[2]],snap,restore,seal(frontBody),perf,seal(hostBody)),/three independent/);
  await reject(()=>validateEvidence(commit,ms,snap,{...restore,filesVerified:0},seal(frontBody),perf,seal(hostBody)),/Invalid rehearsal/);
  await reject(()=>validateEvidence(commit,ms,snap,restore,seal({...frontBody,packageId:prod.manifest.packageId}),perf,seal(hostBody)),/Frontend evidence/);
  await reject(()=>validateEvidence(commit,ms,snap,restore,seal({...frontBody,browser:{...frontBody.browser,checks:frontBody.browser.checks.slice(1)}}),perf,seal(hostBody)),/Incomplete browser/);
  await reject(()=>validateEvidence(commit,ms,snap,restore,seal(frontBody),{...perf,budgetStatus:'fail'},seal(hostBody)),/報告/);
  await reject(()=>validateEvidence(commit,ms,snap,restore,seal(frontBody),perf,seal({...hostBody,deployment:'performed'})),/Hosting evidence/);
  await reject(()=>validateEvidence(commit,ms,snap,restore,{...seal(frontBody),staticStatus:'fail'},perf,seal(hostBody)),/digest mismatch/);

  // Stage 94: real package metadata, explicitly synthetic operational reports.
  // A successful summary never calls a provider, opens payloads or changes evidence.
  const {operationalSummary}=require('../scripts/production-verification'),{CRITICAL}=await import('../recovery/policy.js'),{objectInventory}=await import('../recovery/contract.js');
  const sf=CRITICAL.slice().sort().map(p=>({path:p,bytes:1,sha256:hash(p),mode:'100644',gitBlob:'a'.repeat(40)}));
  const {snapshotId:unusedId,...snapshotBody}={...snap,files:sf,totalBytes:sf.length,payloadSha256:hash(JSON.stringify(sf)),storage:objectInventory(sf).storage};
  const summarySnap={...snapshotBody,snapshotId:'snapshot-'+hash(JSON.stringify(snapshotBody))};
  const summaryRestore={...restore,snapshotId:summarySnap.snapshotId,filesVerified:sf.length,bytesVerified:sf.length};
  const summaryEvidence=await validateEvidence(commit,ms,summarySnap,summaryRestore,seal(frontBody),perf,seal(hostBody));
  const summaryRoot=path.join(tmp,'summary-fixtures');
  const put=(p,value)=>{const dest=path.join(summaryRoot,p);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,json(value))};
  const frontendFile='accessibility-output/frontend-quality.json',regressionFile='regression-output/report.json',impactFile='change-output/impact.json',probeFile='release-output/production-probe.json';
  ms.forEach(m=>put('release-output/'+m.environment+'/manifest.json',m));
  put('recovery-output/snapshot/manifest.json',summarySnap);put('recovery-output/restored/report.json',summaryRestore);
  put(frontendFile,seal(frontBody));put('performance-output/performance-assessment.json',perf);put('hosting-output/hosting-assessment.json',seal(hostBody));
  const context={GITHUB_SHA:commit,GITHUB_EVENT_NAME:'pull_request',GITHUB_RUN_ID:'12345',GITHUB_RUN_ATTEMPT:'2',GITHUB_REPOSITORY:'lok274/global-economy-explorer',GITHUB_REF:'refs/pull/999/merge',RETAIN_FULL_RELEASE:'no'};
  const regression=await require('../scripts/regression-framework').run({context:{origin:'workflow',commit,runId:'12345',attempt:'2'},execute:s=>({id:s.id,status:'pass',exitCode:0,durationMs:1})});
  put(regressionFile,regression);
  const {createReport:createImpact}=await import('../changes/impact.js');
  const impact=await createImpact([{path:'docs/release-management.md',status:'M'}],{origin:'git-diff',baseCommit:commit==='a'.repeat(40)?'b'.repeat(40):'a'.repeat(40),headCommit:commit,digest});
  put(impactFile,impact);
  // A stale live report in an untrusted context must not even be parsed.
  put(probeFile,{status:'match',unexpected:'<script>not rendered</script>'});
  const pr=await operationalSummary(summaryRoot,context);
  ok(pr.includes('release-manifests-12345-2')&&pr.includes('15/15 pass')&&pr.includes('36 checks pass')&&pr.includes('not-run (trusted manual probe only)')&&!pr.includes('production-probe-')&&!pr.includes('<script>')&&!pr.includes('continuity-source-'));
  eq(await operationalSummary(summaryRoot,context),pr);
  const push={...context,GITHUB_EVENT_NAME:'push',GITHUB_REF:'refs/heads/gh-pages',RETAIN_FULL_RELEASE:'yes'};
  const pushSummary=await operationalSummary(summaryRoot,push);ok(pushSummary.includes('release-candidates-12345-2')&&pushSummary.includes('continuity-source-12345-2')&&!pushSummary.includes('production-probe-'));
  const manual={...push,GITHUB_EVENT_NAME:'workflow_dispatch'};
  await reject(()=>operationalSummary(summaryRoot,manual),/Live probe identity/);
  const liveReport={kind:'production-verification',sourceCommit:commit,sourceScope:scope,packageId:ms[0].packageId,deployment:'not-performed',evidence:summaryEvidence,...automated};
  put(probeFile,liveReport);
  const manualSummary=await operationalSummary(summaryRoot,manual);ok(manualSummary.includes(automated.total+'/'+automated.total+' match; reference match')&&manualSummary.includes('production-probe-12345-2')&&!manualSummary.includes('change-impact-'));
  put(probeFile,{...liveReport,...recovered.report});
  const retryNote=await operationalSummary(summaryRoot,manual);
  ok(retryNote.includes('1 transient retries recovered')&&retryNote.includes('HTTP 503 → 200')&&retryNote.includes(ledger));
  put(probeFile,{...liveReport,...recovered.report,retrySummary:automated.retrySummary});
  await reject(()=>operationalSummary(summaryRoot,manual),/retry summary mismatch/);
  const {retrySummary:omittedRetrySummary,...oldReport}=liveReport;
  put(probeFile,oldReport);eq(await operationalSummary(summaryRoot,manual),manualSummary);
  put(probeFile,{...liveReport,checks:liveReport.checks.map((c,i)=>i?c:{...c,retryFromHttp:429})});await reject(()=>operationalSummary(summaryRoot,manual),/Live probe target/);
  put(probeFile,{...liveReport,checks:liveReport.checks.map((c,i)=>i<9?{...c,retryFromHttp:503}:c)});await reject(()=>operationalSummary(summaryRoot,manual),/Live probe target/);
  put(probeFile,{...liveReport,checks:liveReport.checks.map((c,i)=>i?c:{...c,sha256:'a'.repeat(64)})});
  await reject(()=>operationalSummary(summaryRoot,manual),/Live probe target/);
  put(probeFile,liveReport);
  const noBrowser=seal({...frontBody,browser:{status:'not-run',reason:'browser-launch-unavailable',checks:[],viewports:frontBody.browser.viewports}});
  put(frontendFile,noBrowser);
  ok((await operationalSummary(summaryRoot,context)).includes('not-run (browser unavailable)'));
  await reject(()=>operationalSummary(summaryRoot,manual),/Frontend evidence/);
  await reject(()=>validateEvidence(commit,ms,summarySnap,summaryRestore,noBrowser,perf,seal(hostBody)),/Frontend evidence/);
  const launchAttempts=['early-exit','target-unavailable','cdp-unavailable'].map(outcome=>({command:'chromium',outcome}));
  const withLaunch=(browser,startup)=>seal({...frontBody,browser:{...browser,startup}});
  put(frontendFile,withLaunch(noBrowser.browser,launchAttempts));
  const prGap=await operationalSummary(summaryRoot,context),pushGap=await operationalSummary(summaryRoot,push);
  for(const note of [prGap,pushGap]){
   ok(note.includes('browser-launch-unavailable')&&note.includes('3 attempts')&&note.includes('cdp-unavailable'));
   ok(note.includes('--browser-required')&&note.includes(ms[1].packageId)&&note.includes('0 checks'));
  }
  ok(prGap.includes('--package preview')&&!prGap.includes('Extract '));
  ok(pushGap.includes('Extract ')&&!pushGap.includes('--package preview'));
  await reject(()=>operationalSummary(summaryRoot,manual),/browser-launch-unavailable/);
  put(frontendFile,withLaunch({...noBrowser.browser,reason:'no-working-installed-chromium'},[]));
  ok((await operationalSummary(summaryRoot,push)).includes('no-working-installed-chromium'));
  put(frontendFile,withLaunch(noBrowser.browser,launchAttempts.map(a=>({...a,outcome:'<script>'}))));
  await reject(()=>operationalSummary(summaryRoot,context),/startup diagnostics/);
  put(frontendFile,withLaunch(frontBody.browser,[launchAttempts[0],{command:'chromium',outcome:'connected'}]));
  const fallbackSummary=await operationalSummary(summaryRoot,push);
  ok(fallbackSummary.includes('2 attempts')&&fallbackSummary.includes('connected')&&!fallbackSummary.includes('--browser-required'));
  put(frontendFile,seal({...frontBody,browser:{...frontBody.browser,status:'fail'}}));await reject(()=>operationalSummary(summaryRoot,context),/Frontend evidence/);
  put(frontendFile,seal({...frontBody,sourceCommit:'b'.repeat(40)}));await reject(()=>operationalSummary(summaryRoot,context),/Frontend evidence/);
  put(frontendFile,seal(frontBody));
  await reject(()=>operationalSummary(summaryRoot,{...context,GITHUB_RUN_ATTEMPT:'3'}),/Regression run identity/);
  await reject(()=>operationalSummary(summaryRoot,{...context,RETAIN_FULL_RELEASE:'yes'}),/retention context/);
  await reject(()=>operationalSummary(summaryRoot,{...context,GITHUB_RUN_ID:'1|fake'}),/workflow context/);
  put(regressionFile,{...regression,status:'fail'});await reject(()=>operationalSummary(summaryRoot,context),/結果/);put(regressionFile,regression);
  put(impactFile,{...impact,reportId:'a'.repeat(64)});await reject(()=>operationalSummary(summaryRoot,context),/報告/);put(impactFile,impact);
  fs.unlinkSync(path.join(summaryRoot,frontendFile));await reject(()=>operationalSummary(summaryRoot,context),/ENOENT/);
  fs.symlinkSync(path.join(summaryRoot,regressionFile),path.join(summaryRoot,frontendFile));await reject(()=>operationalSummary(summaryRoot,context),/Unsafe/);
  fs.unlinkSync(path.join(summaryRoot,frontendFile));put(frontendFile,seal(frontBody));
  console.log('Stage 94: exact run/scope evidence summary, PR/push/manual isolation, explicit browser not-run, stale/missing/tampered evidence rejection verified.');

  // Manifest-only browser controller, size checks and local diff rendering.
  const blob=m=>new Blob([json(m)],{type:'application/json'});eq(await readManifest(blob(pm),{digest}),pm);
  await reject(()=>readManifest(new Blob(['x'.repeat(4*1024*1024+1)]),{digest}),/4 MiB/);await reject(()=>readManifest(new Blob(['{}']),{digest}),/UTF-8 JSON/);
  class El{constructor(){this.children=[];this.events={};this.textContent='';this.value='';this.files=[]}appendChild(x){this.children.push(x)}replaceChildren(...x){this.children=x}addEventListener(e,f){this.events[e]=f}}
  const nodes=new Map(),doc={getElementById:id=>{if(!nodes.has(id))nodes.set(id,new El());return nodes.get(id)},createElement:()=>new El()},get=doc.getElementById;
  mountReleaseConsole(doc,{digest});eq(get('manifest-status').textContent,'未匯入套件 manifest');eq(get('target-list').children.length,3);
  get('manifest-file').files=[blob(prod.manifest)];get('target-file').files=[blob(altered.manifest)];await get('import').events.click();ok(!get('manifest-summary').hidden);ok(!get('diff-summary').hidden);ok(get('diff-result').textContent.includes('1 個差異'));
  get('clear').events.click();ok(get('manifest-summary').hidden);eq(get('manifest-status').textContent,'未匯入套件 manifest');
  get('manifest-file').files=[new Blob(['bad'])];await get('import').events.click();ok(get('feedback').textContent.includes('拒絕'));
  const graph=reachableModuleGraph('release/console.js'),main=reachableModuleGraph('app/core/bootstrap.js');
  ok(graph.every(f=>f.startsWith('release/')||f==='data/acceptance-release.js'));ok(!main.some(f=>f.startsWith('release/')));
  eq(htmlEntries(read('release.html'))[0].file,'release/console.js');
  const wf=read('.github/workflows/research-validation.yml');ok(wf.includes('--package-all release-output'));ok(wf.includes("github.event_name == 'workflow_dispatch' && github.ref == 'refs/heads/gh-pages'"));ok(!wf.includes('contents: write'));
  console.log('Release management: '+n+' checks passed (one source preflight with three exact independently verified packages, isolated ESM profiles, loopback HTTP, rollback/probe fixtures, simulated DOM; no deployment).');
 }finally{if(server)await new Promise(r=>server.close(r));fs.rmSync(tmp,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1});
