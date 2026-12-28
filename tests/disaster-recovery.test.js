const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{createHash,webcrypto}=require('node:crypto'),{execFileSync}=require('node:child_process');
const {root,read,reachableModuleGraph,htmlEntries}=require('../scripts/site-manifest'),{classify}=require('../scripts/security/classification');
// Count actual Node hash construction in the recovery CLI, not self-reported
// statistics. Restore the crypto API immediately after loading the module.
const crypto=require('node:crypto');let hashCounts=null;
const recovery=(()=>{
 crypto.createHash=(algorithm,...args)=>{if(hashCounts)hashCounts[algorithm]=(hashCounts[algorithm]||0)+1;return createHash(algorithm,...args)};
 try{return require('../scripts/disaster-recovery')}finally{crypto.createHash=createHash}
})();
const {capture,writeSnapshot,verifySnapshot,drill,writeAndDrill,backupSummary,backupAndDrill,verifyPolicy,treeInventory,capacity}=recovery;
async function countHashes(fn){
 hashCounts={sha1:0,sha256:0};try{return {value:await fn(),counts:{...hashCounts}}}finally{hashCounts=null}
}
const hash=b=>createHash('sha256').update(b).digest('hex'),json=x=>JSON.stringify(x,null,2)+'\n';
(async()=>{
 let n=0;const ok=x=>{assert.ok(x);n++},eq=(a,b)=>{assert.deepEqual(a,b);n++},reject=async(fn,pattern)=>{await assert.rejects(fn,pattern);n++};
 const {POLICY,OBJECTIVES,CRITICAL,assessment,MAX_MANIFEST,MAX_FILES,MAX_TOTAL,MAX_OBJECTS,MAX_OBJECT_BYTES,LEGACY_MAX_FILES,LEGACY_MAX_TOTAL}=await import('../recovery/policy.js'),{validateManifest,validateReport,snapshotPath,objectInventory}=await import('../recovery/contract.js'),{inspectFiles,mountRecoveryConsole}=await import('../recovery/console.js'),digest=webcrypto.subtle;
 eq((await verifyPolicy()).policy,POLICY);eq(OBJECTIVES,{checkpointAgeMs:86400000,isolatedRestoreMs:3600000});
 const T='2026-01-01T00:00:00.000Z',later='2026-01-02T00:00:00.000Z';
 eq(assessment(T,later,3600000).checkpointTarget,'within-target');eq(assessment(T,later,3600000).restoreTarget,'within-target');
 eq(assessment(T,'2026-01-02T00:00:00.001Z',3600001).checkpointTarget,'outside-target');eq(assessment(T,later,3600001).restoreTarget,'outside-target');eq(assessment(later,T,0).checkpointTarget,'unknown');eq(assessment(T,later,0).productionRpo,'not-measured');
 for(const p of ['../a.js','data/../a.js','/a.js','data/.env','data/.git/config','private/a.js','data/recovery-output/foo.js','credentials/foo.js','data/a.zip','data//a.js','data/ä.js','data\\evil.js'])ok(!snapshotPath(p));
 ok(snapshotPath('.github/workflows/research-validation.yml'));ok(snapshotPath('.gitignore'));ok(snapshotPath('.gitattributes'));eq(classify('recovery-output/snapshot/source/index.html'),'private-never-commit');eq(classify('recovery.html'),'public-code');
 ok(snapshotPath('scripts/wpp-snapshots/collect.py'));ok(snapshotPath('scripts/wpp-snapshots/collect-test.py'));
 ok(!snapshotPath('scripts/wpp-snapshots/other.py'));
 const temp=fs.mkdtempSync(path.join(os.tmpdir(),'gese-recovery-test-'));
 try{
  // Actual complete source tree, not a toy fixture. CI binds to checkout; scratch remains unbound.
  const {value:plan,counts:captureHashes}=await countHashes(()=>capture()),m=plan.manifest,dir=path.join(temp,'snapshot'),out=path.join(temp,'restored');
  const boundSource=m.captureKind==='git-tree',uniqueGit=new Set(m.files.map(f=>f.gitBlob)).size;
  eq(captureHashes,{sha1:boundSource?uniqueGit:0,sha256:(boundSource?uniqueGit:m.files.length)+2});
  if(boundSource){eq(uniqueGit,m.storage.objects);ok(uniqueGit<m.files.length)}
  eq(await validateManifest(m,{digest}),m);ok(m.files.length>1000);ok(m.totalBytes>1000000);ok(CRITICAL.every(p=>plan.contents.has(p)));
  for(const p of ['.github/workflows/research-validation.yml','.gitignore','tests/disaster-recovery.test.js','scripts/run-tests.js','data/publication-ledger.json'])ok(plan.contents.has(p));
  ok(m.files.some(f=>f.path.startsWith('runtime/')));ok(!m.files.some(f=>f.path.startsWith('.git/')||f.path.startsWith('recovery-output/')));
  // The batch uses the complete source tree, pre-READY write validation and
  // the independent, exact-ID disk reopen + isolated restore in the same routine.
  // The write-time object verification, independent reopen, and expanded
  // restore each verify a fresh representative. Envelope SHA-256s: 3.
  // Count every restored logical path read, not merely unique objects.
  const restoredRoot=path.join(out,'source'),restoredReads=new Map(),readFile=fs.readFileSync;
  fs.readFileSync=function(file,...args){if(typeof file==='string'&&file.startsWith(restoredRoot+path.sep)){const relative=path.relative(restoredRoot,file).split(path.sep).join('/');restoredReads.set(relative,(restoredReads.get(relative)||0)+1)}return readFile.call(this,file,...args)};
  let result,drillHashes;
  try{({value:result,counts:drillHashes}=await countHashes(()=>writeAndDrill(plan,dir,out)))}finally{fs.readFileSync=readFile}
  eq(drillHashes,{sha1:boundSource?3*m.storage.objects:0,sha256:3*m.storage.objects+3});
  eq([...restoredReads.keys()].sort(),m.files.map(f=>f.path));ok([...restoredReads.values()].every(n=>n===1));
  console.log('Stage 86: capture '+m.files.length+' logical paths; '+captureHashes.sha1+' Git blob and '+(captureHashes.sha256-2)+' SHA-256 content computations. Three independent disk phases: '+(drillHashes.sha256-3)+' content hashes; all '+restoredReads.size+' restored paths reread.');
  const report=result.report;
  eq(result.manifest,m);eq(JSON.parse(fs.readFileSync(path.join(out,'report.json'),'utf8')),report);
  eq(fs.readFileSync(path.join(out,'READY'),'utf8'),hash(json(report))+'\n');
  const verified=await verifySnapshot(dir,m.snapshotId);eq(verified.manifest,m);eq(verified.contents.size,m.files.length);
  await reject(()=>verifySnapshot(dir,'snapshot-'+'0'.repeat(64)),/Expected snapshot ID/);
  eq(validateReport(report,m),report);eq(report.filesVerified,m.files.length);eq(report.bytesVerified,m.totalBytes);eq(report.assessment.productionRto,'not-measured');
  const summary=await backupSummary(m);
  eq(summary,{snapshotId:m.snapshotId,sourceCommit:m.sourceCommit,captureKind:m.captureKind,files:m.files.length,bytes:m.totalBytes,createdAt:m.createdAt,storage:m.storage,capacity:await capacity(m),status:'verified-source-snapshot'});
  // Destination checks fail before even capturing or writing a new snapshot.
  const never=path.join(temp,'never-created');
  await reject(()=>backupAndDrill(never,out),/new/);ok(!fs.existsSync(never));
  await reject(()=>backupAndDrill(never,never),/separate/);ok(!fs.existsSync(never));
  await reject(()=>backupAndDrill(dir,never),/new/);ok(!fs.existsSync(never));
  await reject(()=>backupAndDrill(path.join(root,'forbidden-recovery'),never),/outside/);ok(!fs.existsSync(never));
  ok(fs.existsSync(path.join(out,'READY')));ok(!fs.existsSync(path.join(out,'source','.git')));eq(fs.readFileSync(path.join(out,'source','data/publication-ledger.json')),plan.contents.get('data/publication-ledger.json'));
  eq(fs.readFileSync(path.join(out,'source','.github/workflows/research-validation.yml')),plan.contents.get('.github/workflows/research-validation.yml'));
  await reject(()=>drill(dir,out),/new/);await reject(()=>drill(dir,path.join(dir,'nested')),/separate/);await reject(()=>writeSnapshot(plan,path.join(root,'forbidden-recovery')),/outside/);
  eq(m.schemaVersion,'2.0.0');eq(m.storage.format,'sha256-objects');eq(m.storage.objects,fs.readdirSync(path.join(dir,'objects')).length);ok(m.storage.objects<m.files.length);ok(m.storage.bytes<m.totalBytes);ok(!fs.existsSync(path.join(dir,'source')));
  const cap=await capacity(m);eq(cap.usage.logicalFiles,m.files.length);eq(cap.usage.objects,m.storage.objects);eq(cap.remaining.logicalFiles,MAX_FILES-m.files.length);eq(cap.payloadBytesAvoided,m.totalBytes-m.storage.bytes);
  const f=path.join(dir,'objects',m.files.find(x=>x.path==='styles.css').sha256),original=fs.readFileSync(f);
  fs.appendFileSync(f,'tamper');await reject(()=>verifySnapshot(dir),/integrity mismatch/);const failed=path.join(temp,'failed');await reject(()=>drill(dir,failed),/integrity mismatch/);ok(!fs.existsSync(path.join(failed,'READY')));fs.writeFileSync(f,original);
  fs.unlinkSync(f);await reject(()=>verifySnapshot(dir),/missing or extra/);fs.writeFileSync(f,original);
  const extra=path.join(dir,'objects','extra.js');fs.writeFileSync(extra,'x');await reject(()=>verifySnapshot(dir),/missing or extra/);fs.unlinkSync(extra);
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
  // Duplicated content may have different Git executable modes; restore separate regular files.
  fs.mkdirSync(path.join(fixture,'scripts'),{recursive:true});fs.copyFileSync(path.join(fixture,'README.md'),path.join(fixture,'scripts','plain.txt'));fs.copyFileSync(path.join(fixture,'README.md'),path.join(fixture,'scripts','run.txt'));fs.chmodSync(path.join(fixture,'scripts','run.txt'),0o700);git(['add','.']);git(['update-index','--chmod=+x','scripts/run.txt']);git(['-c','user.name=Fixture','-c','user.email=fixture@example.invalid','commit','-qm','duplicate modes']);
  const commit=git(['rev-parse','HEAD']);const bound=await capture({base:fixture,commit});eq(bound.manifest.sourceCommit,commit);eq(bound.manifest.captureKind,'git-tree');ok(bound.manifest.files.every(x=>/^[a-f0-9]{40}$/.test(x.gitBlob)));eq(treeInventory(fixture,commit).length,CRITICAL.length+2);
  // Inject same-length corruption only in a later duplicate read after the
  // clean Git check; a matching expected blob ID must never skip that read.
  const dup=path.join(fixture,'scripts','run.txt');let injected=false;
  fs.readFileSync=function(file,...args){const bytes=readFile.call(this,file,...args);if(file===dup){injected=true;const wrong=Buffer.from(bytes);wrong[0]^=1;return wrong}return bytes};
  try{await reject(()=>capture({base:fixture,commit}),/Working bytes differ from Git blob/);ok(injected)}finally{fs.readFileSync=readFile}
  eq((await capture({base:fixture,commit,createdAt:bound.manifest.createdAt})).manifest,bound.manifest);
  // A corrupted captured payload is rejected before READY; the batch never
  // fabricates a restore or capacity success from a failed first phase.
  const corrupt={manifest:bound.manifest,contents:new Map(bound.contents)},tamperedPath=bound.manifest.files[0].path;
  corrupt.contents.set(tamperedPath,Buffer.from('corrupted fixture bytes'));
  const brokenDir=path.join(temp,'batch-corrupt'),brokenOut=path.join(temp,'batch-no-restore');
  await reject(()=>writeAndDrill(corrupt,brokenDir,brokenOut),/integrity mismatch/);
  ok(!fs.existsSync(path.join(brokenDir,'READY')));ok(!fs.existsSync(brokenOut));
  const packedDir=path.join(temp,'fixture-packed'),packedOut=path.join(temp,'fixture-out');await writeSnapshot(bound,packedDir);await drill(packedDir,packedOut);
  const a=path.join(packedOut,'source','scripts','plain.txt'),b=path.join(packedOut,'source','scripts','run.txt');eq(fs.readFileSync(a),fs.readFileSync(b));ok(fs.statSync(a).ino!==fs.statSync(b).ino||process.platform==='win32');if(process.platform!=='win32'){eq(fs.statSync(a).mode&0o100,0);eq(fs.statSync(b).mode&0o100,0o100)}
  // Genuine legacy envelope and report compatibility; do not rewrite old backups.
  const {storage:unused,snapshotId:oldId,...legacyBody}=bound.manifest;legacyBody.schemaVersion='1.0.0';legacyBody.policyVersion='continuity-v1';const legacy={...legacyBody,snapshotId:'snapshot-'+hash(JSON.stringify(legacyBody))};
  const legacyDir=path.join(temp,'legacy'),legacyOut=path.join(temp,'legacy-out');await writeSnapshot({manifest:legacy,contents:bound.contents},legacyDir);ok(fs.existsSync(path.join(legacyDir,'source')));eq((await verifySnapshot(legacyDir)).manifest,legacy);const legacyReport=await drill(legacyDir,legacyOut);eq(legacyReport.policyVersion,'continuity-v1');eq(validateReport(legacyReport,legacy),legacyReport);eq((await inspectFiles(new Blob([json(legacy)]),new Blob([json(legacyReport)]),{digest})).manifest,legacy);
  // Exercise duplicate corruption in the expanded restore and v1 file tree;
  // every verification starts fresh and failure must not publish READY.
  const duplicateRestore=path.join(temp,'duplicate-corrupt-out'),duplicatePath=path.join(duplicateRestore,'source','scripts','run.txt');let duplicateRead=false;
  fs.readFileSync=function(file,...args){const bytes=readFile.call(this,file,...args);if(file===duplicatePath){duplicateRead=true;const wrong=Buffer.from(bytes);wrong[0]^=1;return wrong}return bytes};
  try{await reject(()=>drill(packedDir,duplicateRestore),/Snapshot byte integrity mismatch: scripts\/run.txt/);ok(duplicateRead);ok(!fs.existsSync(path.join(duplicateRestore,'READY')))}finally{fs.readFileSync=readFile}
  const oldDuplicate=path.join(legacyDir,'source','scripts','run.txt'),oldBytes=fs.readFileSync(oldDuplicate),wrongBytes=Buffer.from(oldBytes);wrongBytes[0]^=1;
  fs.writeFileSync(oldDuplicate,wrongBytes);try{await reject(()=>verifySnapshot(legacyDir),/Snapshot byte integrity mismatch: scripts\/run.txt/)}finally{fs.writeFileSync(oldDuplicate,oldBytes)}
  eq((await verifySnapshot(legacyDir)).manifest,legacy);
  // A legacy manifest can describe conflicting Git metadata for the same
  // SHA-256; the disk verifier must still reject it (v2 validates metadata earlier).
  const {snapshotId:ignoredId,...conflictingBody}=legacy;conflictingBody.files=legacy.files.map(f=>f.path==='scripts/run.txt'?{...f,gitBlob:'0'.repeat(40)}:f);conflictingBody.payloadSha256=hash(JSON.stringify(conflictingBody.files));
  const conflicting={...conflictingBody,snapshotId:'snapshot-'+hash(JSON.stringify(conflictingBody))};eq(await validateManifest(conflicting,{digest}),conflicting);
  const conflictDir=path.join(temp,'legacy-conflict');await reject(()=>writeSnapshot({manifest:conflicting,contents:bound.contents},conflictDir),/Snapshot byte integrity mismatch: scripts\/run.txt/);ok(!fs.existsSync(path.join(conflictDir,'READY')));
  // Unbound source has no trustworthy predeclared Git ID: hash every path.
  const {value:unbound,counts:unboundHashes}=await countHashes(()=>capture({base:path.join(legacyDir,'source'),commit:null,createdAt:T}));
  eq(unboundHashes,{sha1:0,sha256:unbound.manifest.files.length+2});eq(unbound.manifest.files.map(f=>[f.path,f.bytes,f.sha256]),legacy.files.map(f=>[f.path,f.bytes,f.sha256]));eq(unbound.manifest.captureKind,'unbound-local');
  // Bound object metadata and physical/expanded capacity independently.
  await reject(()=>validateManifest({...m,storage:{...m.storage,objects:m.storage.objects+1}},{digest}),/storage metadata/);
  const repeated=[{sha256:'a'.repeat(64),bytes:1,gitBlob:null},{sha256:'a'.repeat(64),bytes:2,gitBlob:null}];assert.throws(()=>objectInventory(repeated),/Conflicting/);n++;
  assert.throws(()=>objectInventory(Array.from({length:MAX_OBJECTS+1},(_,i)=>({sha256:i.toString(16).padStart(64,'0'),bytes:0,gitBlob:null}))),/physical object limit/);n++;
  assert.throws(()=>objectInventory([{sha256:'a'.repeat(64),bytes:MAX_OBJECT_BYTES+1,gitBlob:null}]),/physical object limit/);n++;
  await reject(()=>validateManifest({...m,files:Array(MAX_FILES+1).fill(m.files[0])},{digest}),/file count/);
  await reject(()=>validateManifest({...legacy,files:Array(LEGACY_MAX_FILES+1).fill(legacy.files[0])},{digest}),/file count/);
  const expanded=Array.from({length:21},(_,i)=>({path:'docs/f'+String(i).padStart(2,'0')+'.md',bytes:32*1024*1024,sha256:'b'.repeat(64),gitBlob:null,mode:'100644'}));await reject(()=>validateManifest({...m,captureKind:'unbound-local',sourceCommit:null,files:expanded},{digest}),/payload limit/);
  const wrap=path.join(temp,'wrong-envelope');fs.mkdirSync(wrap);fs.copyFileSync(path.join(packedDir,'manifest.json'),path.join(wrap,'manifest.json'));fs.copyFileSync(path.join(packedDir,'READY'),path.join(wrap,'READY'));fs.mkdirSync(path.join(wrap,'source'));await reject(()=>verifySnapshot(wrap),/format\/envelope/);
  fs.appendFileSync(path.join(fixture,'README.md'),'dirty');await reject(()=>capture({base:fixture,commit}),/clean exact/);
  // UI imports both records, never files or remote state; reject malformed/unrelated reports.
  const asBlob=x=>new Blob([json(x)]);
  eq((await inspectFiles(asBlob(m),asBlob(report),{digest})).report,report);
  eq((await inspectFiles(asBlob(m),null,{digest})).report,null);
  await reject(()=>inspectFiles(asBlob(m),new Blob(['{}']),{digest}),/正規化/);
  await reject(()=>inspectFiles(new Blob(['x'.repeat(MAX_MANIFEST+1)]),null,{digest}),/大小/);
  class El{constructor(tagName=''){this.tagName=tagName;this.children=[];this.events={};this.textContent='';this.value='';this.files=[];this.open=false}appendChild(e){this.children.push(e)}replaceChildren(...x){this.children=x}addEventListener(e,f){this.events[e]=f}}
  const nodes=new Map(),doc={getElementById:id=>{if(!nodes.has(id))nodes.set(id,new El());return nodes.get(id)},createElement:tag=>new El(tag)},get=doc.getElementById;
  mountRecoveryConsole(doc,{digest});ok(get('summary').hidden);eq(get('runbook-list').children.length,5);eq(get('scenario-list').children.length,4);
  get('manifest-file').files=[asBlob(m)];get('report-file').files=[asBlob(report)];await get('inspect').events.click();ok(!get('summary').hidden);ok(!get('report-summary').hidden);ok(get('feedback').textContent.includes('未讀取實際'));get('clear').events.click();ok(get('summary').hidden);ok(get('report-summary').hidden);
  get('manifest-file').files=[new Blob(['bad'])];await get('inspect').events.click();ok(get('feedback').textContent.includes('拒絕'));
  // Stage 70: default view is brief; detailed evidence is accessible, and stale details never remain visible.
  const html=read('recovery.html');
  for(const id of ['cli-commands','objectives','record-details','runbook-details'])ok(new RegExp('<details id="'+id+'" class="recovery-details">').test(html));
  for(const id of ['commands','evidence','runbook','manifest-file','report-file','inspect','clear','size','storage-size','snapshot-id','payload-bytes','storage-bytes'])ok(html.includes('id="'+id+'"'));
  eq(get('runbook-list').children[0].tagName,'li');eq(get('scenario-list').children[0].tagName,'li');
  get('manifest-file').files=[asBlob(m)];get('report-file').files=[];await get('inspect').events.click();ok(!get('summary').hidden&&get('report-summary').hidden);ok(get('size').textContent.includes('MiB'));ok(get('storage-size').textContent.includes('去重物件'));eq(get('payload-bytes').textContent,m.totalBytes.toLocaleString('en-US')+' bytes');eq(get('storage-bytes').textContent,m.storage.bytes.toLocaleString('en-US')+' bytes');
  eq(get('snapshot-id').textContent,m.snapshotId);get('record-details').open=true;get('report-file').events.change();ok(get('summary').hidden&&get('report-summary').hidden&&!get('record-details').open);
  get('manifest-file').files=[asBlob(legacy)];get('report-file').files=[asBlob(legacyReport)];await get('inspect').events.click();ok(get('storage-size').textContent.includes('舊版完整檔案'));ok(!get('report-summary').hidden);eq(get('storage-bytes').textContent,legacy.totalBytes.toLocaleString('en-US')+' bytes');
  get('manifest-file').files=[asBlob(m)];await get('inspect').events.click();ok(get('summary').hidden&&get('report-summary').hidden);ok(get('feedback').textContent.includes('拒絕'));
  const graph=reachableModuleGraph('recovery/console.js');ok(graph.every(p=>p.startsWith('recovery/')||p==='data/acceptance-release.js'));ok(!reachableModuleGraph('app/core/bootstrap.js').some(p=>p.startsWith('recovery/')));eq(htmlEntries(read('recovery.html'))[0].file,'recovery/console.js');
  const wf=read('.github/workflows/research-validation.yml');ok(wf.includes('--backup-and-drill recovery-output/snapshot recovery-output/restored'));ok(wf.includes('recovery-output/capacity.json'));ok(wf.includes('recovery-output/restored/report.json'));ok(!wf.includes('--verify recovery-output/snapshot'));ok(wf.includes('include-hidden-files: true'));ok(wf.includes('continuity-source-'));ok(!wf.includes('contents: write'));ok(!wf.includes('scripts/security-backup.js --create'));
  console.log('Disaster recovery: '+n+' checks passed; actual '+m.files.length+' source files, '+m.totalBytes+' bytes, '+m.storage.objects+' objects / '+m.storage.bytes+' object bytes, verified restore '+report.assessment.isolatedRestoreMs+' ms; Git fixture, tamper rejection, simulated DOM. No deployment.');
 }finally{fs.rmSync(temp,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1});
