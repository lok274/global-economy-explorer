const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{createHash,webcrypto}=require('node:crypto'),{execFileSync}=require('node:child_process');
const {root,read,reachableModuleGraph,htmlEntries}=require('../scripts/site-manifest'),{capture,writeSnapshot,verifySnapshot,drill,verifyPolicy,treeInventory}=require('../scripts/disaster-recovery'),{classify}=require('../scripts/security/classification');
const hash=b=>createHash('sha256').update(b).digest('hex'),json=x=>JSON.stringify(x,null,2)+'\n';
(async()=>{
 let n=0;const ok=x=>{assert.ok(x);n++},eq=(a,b)=>{assert.deepEqual(a,b);n++},reject=async(fn,pattern)=>{await assert.rejects(fn,pattern);n++};
 const {POLICY,OBJECTIVES,CRITICAL,assessment}=await import('../recovery/policy.js'),{validateManifest,validateReport,snapshotPath}=await import('../recovery/contract.js'),{inspectFiles,mountRecoveryConsole}=await import('../recovery/console.js'),digest=webcrypto.subtle;
 eq((await verifyPolicy()).policy,POLICY);eq(OBJECTIVES,{checkpointAgeMs:86400000,isolatedRestoreMs:3600000});
 const T='2026-01-01T00:00:00.000Z',later='2026-01-02T00:00:00.000Z';
 eq(assessment(T,later,3600000).checkpointTarget,'within-target');eq(assessment(T,later,3600000).restoreTarget,'within-target');
 eq(assessment(T,'2026-01-02T00:00:00.001Z',3600001).checkpointTarget,'outside-target');eq(assessment(T,later,3600001).restoreTarget,'outside-target');eq(assessment(later,T,0).checkpointTarget,'unknown');eq(assessment(T,later,0).productionRpo,'not-measured');
 for(const p of ['../a.js','data/../a.js','/a.js','data/.env','data/.git/config','private/a.js','data/recovery-output/foo.js','credentials/foo.js','data/a.zip','data//a.js','data/ä.js','data\\evil.js'])ok(!snapshotPath(p));
 ok(snapshotPath('.github/workflows/research-validation.yml'));ok(snapshotPath('.gitignore'));eq(classify('recovery-output/snapshot/source/index.html'),'private-never-commit');eq(classify('recovery.html'),'public-code');
 const temp=fs.mkdtempSync(path.join(os.tmpdir(),'gese-recovery-test-'));
 try{
  // Actual complete source tree, not a toy fixture. CI binds to checkout; scratch remains unbound.
  const plan=await capture(),m=plan.manifest,dir=path.join(temp,'snapshot'),out=path.join(temp,'restored');
  eq(await validateManifest(m,{digest}),m);ok(m.files.length>1000);ok(m.totalBytes>1000000);ok(CRITICAL.every(p=>plan.contents.has(p)));
  for(const p of ['.github/workflows/research-validation.yml','.gitignore','tests/disaster-recovery.test.js','scripts/run-tests.js','data/publication-ledger.json'])ok(plan.contents.has(p));
  ok(m.files.some(f=>f.path.startsWith('runtime/')));ok(!m.files.some(f=>f.path.startsWith('.git/')||f.path.startsWith('recovery-output/')));
  eq(await writeSnapshot(plan,dir),m);const verified=await verifySnapshot(dir,m.snapshotId);eq(verified.manifest,m);eq(verified.contents.size,m.files.length);
  await reject(()=>verifySnapshot(dir,'snapshot-'+'0'.repeat(64)),/Expected snapshot ID/);
  const report=await drill(dir,out,m.snapshotId);eq(validateReport(report,m),report);eq(report.filesVerified,m.files.length);eq(report.bytesVerified,m.totalBytes);eq(report.assessment.productionRto,'not-measured');
  ok(fs.existsSync(path.join(out,'READY')));ok(!fs.existsSync(path.join(out,'source','.git')));eq(fs.readFileSync(path.join(out,'source','data/publication-ledger.json')),plan.contents.get('data/publication-ledger.json'));
  eq(fs.readFileSync(path.join(out,'source','.github/workflows/research-validation.yml')),plan.contents.get('.github/workflows/research-validation.yml'));
  await reject(()=>drill(dir,out),/new/);await reject(()=>drill(dir,path.join(dir,'nested')),/separate/);await reject(()=>writeSnapshot(plan,path.join(root,'forbidden-recovery')),/outside/);
  const f=path.join(dir,'source','styles.css'),original=fs.readFileSync(f);
  fs.appendFileSync(f,'tamper');await reject(()=>verifySnapshot(dir),/integrity mismatch/);const failed=path.join(temp,'failed');await reject(()=>drill(dir,failed),/integrity mismatch/);ok(!fs.existsSync(path.join(failed,'READY')));fs.writeFileSync(f,original);
  fs.unlinkSync(f);await reject(()=>verifySnapshot(dir),/missing or extra/);fs.writeFileSync(f,original);
  const extra=path.join(dir,'source','extra.js');fs.writeFileSync(extra,'x');await reject(()=>verifySnapshot(dir),/missing or extra/);fs.unlinkSync(extra);
  fs.symlinkSync(f,extra);await reject(()=>verifySnapshot(dir),/Symlink/);fs.unlinkSync(extra);
  const ready=path.join(dir,'READY'),readyBytes=fs.readFileSync(ready);fs.unlinkSync(ready);await reject(()=>verifySnapshot(dir),/Incomplete/);fs.writeFileSync(ready,readyBytes);fs.appendFileSync(ready,'x');await reject(()=>verifySnapshot(dir),/READY/);fs.writeFileSync(ready,readyBytes);
  const rest=m.files.map(x=>({...x}));rest[0].path='../x.js';await reject(()=>validateManifest({...m,files:rest},{digest}),/record/);
  await reject(()=>validateManifest({...m,totalBytes:m.totalBytes+1},{digest}),/digest/);
  await reject(()=>validateManifest({...m,snapshotId:'snapshot-'+'f'.repeat(64)},{digest}),/ID mismatch/);
  assert.throws(()=>validateReport({...report,snapshotId:'snapshot-'+'0'.repeat(64)},m),/match/);n++;
  assert.throws(()=>validateReport({...report,assessment:{...report.assessment,productionRto:'pass'}},m),/objective/);n++;
  // Exact Git tree capture with actual Git blob hashes, no remote and dirty rejection.
  const fixture=path.join(temp,'git-fixture');fs.mkdirSync(fixture);
  for(const p of CRITICAL){const dest=path.join(fixture,p);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.copyFileSync(path.join(root,p),dest)}
  const git=args=>execFileSync('git',args,{cwd:fixture,encoding:'utf8',stdio:['ignore','pipe','ignore']}).trim();
  git(['init','-q']);git(['-c','user.name=Fixture','-c','user.email=fixture@example.invalid','add','.']);git(['-c','user.name=Fixture','-c','user.email=fixture@example.invalid','commit','-qm','fixture']);
  const commit=git(['rev-parse','HEAD']);const bound=await capture({base:fixture,commit});eq(bound.manifest.sourceCommit,commit);eq(bound.manifest.captureKind,'git-tree');ok(bound.manifest.files.every(x=>/^[a-f0-9]{40}$/.test(x.gitBlob)));eq(treeInventory(fixture,commit).length,CRITICAL.length);
  fs.appendFileSync(path.join(fixture,'README.md'),'dirty');await reject(()=>capture({base:fixture,commit}),/clean exact/);
  // UI imports both records, never files or remote state; reject malformed/unrelated reports.
  const asBlob=x=>new Blob([json(x)]);
  eq((await inspectFiles(asBlob(m),asBlob(report),{digest})).report,report);
  eq((await inspectFiles(asBlob(m),null,{digest})).report,null);
  await reject(()=>inspectFiles(asBlob(m),new Blob(['{}']),{digest}),/正規化/);
  await reject(()=>inspectFiles(new Blob(['x'.repeat(8*1024*1024+1)]),null,{digest}),/大小/);
  class El{constructor(){this.children=[];this.events={};this.textContent='';this.value='';this.files=[]}appendChild(e){this.children.push(e)}replaceChildren(...x){this.children=x}addEventListener(e,f){this.events[e]=f}}
  const nodes=new Map(),doc={getElementById:id=>{if(!nodes.has(id))nodes.set(id,new El());return nodes.get(id)},createElement:()=>new El()},get=doc.getElementById;
  mountRecoveryConsole(doc,{digest});ok(get('summary').hidden);eq(get('runbook-list').children.length,5);eq(get('scenario-list').children.length,4);
  get('manifest-file').files=[asBlob(m)];get('report-file').files=[asBlob(report)];await get('inspect').events.click();ok(!get('summary').hidden);ok(!get('report-summary').hidden);ok(get('feedback').textContent.includes('未讀取實際'));get('clear').events.click();ok(get('summary').hidden);ok(get('report-summary').hidden);
  get('manifest-file').files=[new Blob(['bad'])];await get('inspect').events.click();ok(get('feedback').textContent.includes('拒絕'));
  const graph=reachableModuleGraph('recovery/console.js');ok(graph.every(p=>p.startsWith('recovery/')||p==='data/acceptance-release.js'));ok(!reachableModuleGraph('app/core/bootstrap.js').some(p=>p.startsWith('recovery/')));eq(htmlEntries(read('recovery.html'))[0].file,'recovery/console.js');
  const wf=read('.github/workflows/research-validation.yml');ok(wf.includes('--backup recovery-output/snapshot'));ok(wf.includes('--drill recovery-output/snapshot recovery-output/restored'));ok(wf.includes('include-hidden-files: true'));ok(wf.includes('continuity-source-'));ok(!wf.includes('contents: write'));ok(!wf.includes('scripts/security-backup.js --create'));
  console.log('Disaster recovery: '+n+' checks passed; actual '+m.files.length+' source files, '+m.totalBytes+' bytes, verified restore '+report.assessment.isolatedRestoreMs+' ms; Git fixture, tamper rejection, simulated DOM. No deployment.');
 }finally{fs.rmSync(temp,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1});
