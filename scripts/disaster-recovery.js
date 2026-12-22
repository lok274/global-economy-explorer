// Snapshot of classified current public source. No Git history upload, remote access or production writes.
const fs=require('node:fs'),path=require('node:path'),{createHash,webcrypto}=require('node:crypto'),{execFileSync}=require('node:child_process'),{performance}=require('node:perf_hooks');
const {root}=require('./site-manifest'),{repoFiles,scanPublicTree}=require('./security-framework'),{mayPublish}=require('./security/classification');
const {sourceCommit}=require('./release-management');
const json=x=>JSON.stringify(x,null,2)+'\n',hash=b=>createHash('sha256').update(b).digest('hex'),blob=b=>createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex'),digest=webcrypto.subtle;
const need=(ok,msg)=>{if(!ok)throw Error(msg)};
const inside=(a,b)=>a===b||b.startsWith(a+path.sep);
const git=(base,args)=>execFileSync('git',['-c','core.hooksPath=/dev/null',...args],{cwd:base,encoding:'utf8',timeout:30000,maxBuffer:16*1024*1024,stdio:['ignore','pipe','ignore']});
function read(base,rel,max=32*1024*1024){
 const p=path.resolve(base,rel),s=fs.lstatSync(p);
 need(inside(base,p)&&p!==base&&s.isFile()&&!s.isSymbolicLink()&&fs.realpathSync(p)===p&&s.size<=max,'Unsafe snapshot member');
 const bytes=fs.readFileSync(p);need(bytes.length===s.size,'Snapshot member changed');return bytes;
}
function treeInventory(base,commit){
 return git(base,['ls-tree','-r','-z',commit]).split('\0').filter(Boolean).map(line=>{
  const m=line.match(/^(100644|100755) blob ([a-f0-9]{40})\t([^\n]+)$/);
  need(m,'Only regular Git blobs can be backed up');return {path:m[3],mode:m[1],gitBlob:m[2]};
 }).sort((a,b)=>a.path<b.path?-1:a.path>b.path?1:0);
}
function listTree(base,rel='',budget={count:0}){
 const files=[];
 for(const e of fs.readdirSync(path.join(base,rel),{withFileTypes:true})){
  const p=path.posix.join(rel,e.name);need(++budget.count<=100000&&p.length<=320&&p.split('/').length<=32,'Snapshot tree traversal limit');need(!e.isSymbolicLink(),'Symlink in snapshot');
  if(e.isDirectory()){const entries=listTree(base,p,budget);need(entries.length,'Unexpected empty directory');files.push(...entries)}
  else {need(e.isFile(),'Non-regular snapshot member');files.push(p)}
 }
 return files;
}
function newDestination(dir,kind,source=null){
 const dest=path.resolve(dir),parent=path.dirname(dest);need(fs.realpathSync(parent)===parent,'Destination parent must exist and not be linked');
 need(!inside(root,dest)||dest===path.join(root,'recovery-output',kind),'Destination must be outside live source or exact ignored CI path');
 need(!source||!inside(source,dest)&&!inside(dest,source),'Backup and restore must be separate');
 need(!fs.existsSync(dest),'Destination must be new');return dest;
}
function preflight(){
 for(const args of [['scripts/runtime-release.js'],['scripts/security-framework.js','--verify']])execFileSync(process.execPath,args,{cwd:root,timeout:120000,maxBuffer:8*1024*1024,stdio:['ignore','pipe','pipe']});
}
async function capture({base=root,commit=sourceCommit({requireClean:true}),createdAt=new Date().toISOString()}={}){
 const {POLICY,MAX_FILES,MAX_TOTAL,MAX_OBJECTS,MAX_OBJECT_BYTES}=await import('../recovery/policy.js'),{snapshotPath,validateManifest,objectInventory}=await import('../recovery/contract.js');
 need(fs.realpathSync(base)===base,'Source path is not canonical');
 // A real Git checkout must be clean and tied to its exact tree, not silently downgraded.
 if(fs.existsSync(path.join(base,'.git'))){need(commit&&git(base,['rev-parse','HEAD']).trim()===commit&&git(base,['status','--porcelain','--untracked-files=all'])==='','Backup requires a clean exact Git checkout')}
 else need(commit===null,'Non-Git source must be unbound');
 const inventory=commit?treeInventory(base,commit):repoFiles({base,preferGit:false}).map(p=>({path:p,mode:'100644',gitBlob:null}));
 need(inventory.length<=MAX_FILES,'Snapshot file count limit');
 need(inventory.every(f=>snapshotPath(f.path)&&mayPublish(f.path)),'Unclassified or private snapshot member');
 const contents=new Map(),objects=new Map(),verifiedGit=new Map(),files=[];let totalBytes=0,objectBytes=0;
 for(const f of inventory){
  const b=read(base,f.path);totalBytes+=b.length;need(totalBytes<=MAX_TOTAL,'Snapshot byte limit');
  // A trusted exact Git inventory provides the expected blob ID, not the
  // bytes. Read every path and compare duplicates byte-for-byte against a
  // freshly hash-verified representative; never trust the ID alone.
  const prior=f.gitBlob?verifiedGit.get(f.gitBlob):null;let sha256;
  if(prior){
   need(prior.bytes.equals(b),'Working bytes differ from Git blob');sha256=prior.sha256;
  }else{
   need(!f.gitBlob||blob(b)===f.gitBlob,'Working bytes differ from Git blob');
   sha256=hash(b);const existing=objects.get(sha256);
   if(existing)need(existing.equals(b),'SHA-256 collision');
   else {objectBytes+=b.length;objects.set(sha256,b);need(objects.size<=MAX_OBJECTS&&objectBytes<=MAX_OBJECT_BYTES,'Snapshot physical object limit')}
   if(f.gitBlob)verifiedGit.set(f.gitBlob,{sha256,bytes:objects.get(sha256)});
  }
  contents.set(f.path,objects.get(sha256));files.push({path:f.path,bytes:b.length,sha256,mode:f.mode,gitBlob:f.gitBlob});
 }
 const scan=scanPublicTree({base,files:inventory.map(f=>f.path),contents});need(scan.findings.length===0,'Source security preflight failed');
 const scope=contents.get('data/acceptance-release.js')?.toString('utf8').match(/"(scope-[a-f0-9]{16})"/)?.[1];
 const {storage}=objectInventory(files);
 const body={schemaVersion:'2.0.0',policyVersion:POLICY,scope,sourceCommit:commit,captureKind:commit?'git-tree':'unbound-local',createdAt,files,totalBytes,payloadSha256:hash(JSON.stringify(files)),storage};
 const manifest={...body,snapshotId:'snapshot-'+hash(JSON.stringify(body))};await validateManifest(manifest,{digest});return {manifest,contents};
}
async function verifyPayload(base,m,{restored=false}={}){
 const {snapshotPath}=await import('../recovery/contract.js');
 need(fs.realpathSync(base)===base&&fs.lstatSync(base).isDirectory(),'Unsafe snapshot source folder');
 need(json(listTree(base).sort())===json(m.files.map(f=>f.path)),'Snapshot missing or extra files');
 const contents=new Map(),objects=new Map();
 for(const f of m.files){
  need(snapshotPath(f.path)&&mayPublish(f.path),'Blocked snapshot path');
  const b=read(base,f.path),prior=objects.get(f.sha256),message='Snapshot byte integrity mismatch: '+f.path;
  need(b.length===f.bytes,message);
  // Each verifyPayload call independently hash-verifies the first actual
  // buffer of each digest. A later path still reads its own bytes and must
  // match that buffer AND the expected Git metadata, including legacy v1.
  if(prior)need(prior.gitBlob===f.gitBlob&&prior.bytes.equals(b),message);
  else {need(hash(b)===f.sha256&&(!f.gitBlob||blob(b)===f.gitBlob),message);objects.set(f.sha256,{bytes:b,gitBlob:f.gitBlob})}
  if(restored&&process.platform!=='win32')need(Boolean(fs.statSync(path.join(base,f.path)).mode&0o100)===(f.mode==='100755'),'Restored executable mode mismatch');
  contents.set(f.path,objects.get(f.sha256).bytes);
 }
 need(contents.get('data/acceptance-release.js')?.toString('utf8').includes('"'+m.scope+'"'),'Snapshot scope mismatch');
 need(scanPublicTree({base,files:m.files.map(f=>f.path),contents}).findings.length===0,'Restored public-content scan failed');
 return contents;
}
async function verifyObjects(base,m){
 const {objectInventory,snapshotPath}=await import('../recovery/contract.js');
 need(fs.realpathSync(base)===base&&fs.lstatSync(base).isDirectory(),'Unsafe object folder');
 const {objects}=objectInventory(m.files);
 const actual=listTree(base).sort();need(json(actual)===json([...objects.keys()].sort()),'Snapshot missing or extra objects');
 const verified=new Map(),contents=new Map();
 for(const [key,f] of objects){
  const b=read(base,key);need(b.length===f.bytes&&hash(b)===key&&(!f.gitBlob||blob(b)===f.gitBlob),'Snapshot object integrity mismatch: '+key);verified.set(key,b);
 }
 for(const f of m.files){need(snapshotPath(f.path)&&mayPublish(f.path),'Blocked snapshot path');contents.set(f.path,verified.get(f.sha256))}
 need(contents.get('data/acceptance-release.js')?.toString('utf8').includes('"'+m.scope+'"'),'Snapshot scope mismatch');
 need(scanPublicTree({base,files:m.files.map(f=>f.path),contents}).findings.length===0,'Restored public-content scan failed');
 return contents;
}
function writeSource(dest,m,contents){
 const source=path.join(dest,'source');fs.mkdirSync(source,{mode:0o700});
 for(const f of m.files){need(mayPublish(f.path),'Blocked snapshot path');const p=path.resolve(source,f.path);need(inside(source,p)&&p!==source,'Snapshot path escaped');fs.mkdirSync(path.dirname(p),{recursive:true,mode:0o700});fs.writeFileSync(p,contents.get(f.path),{flag:'wx',mode:f.mode==='100755'?0o700:0o600});if(process.platform!=='win32')fs.chmodSync(p,f.mode==='100755'?0o700:0o600)}
 return source;
}
async function writeSnapshot(plan,dir){
 const {validateManifest,objectInventory}=await import('../recovery/contract.js');const m=await validateManifest(plan.manifest,{digest});
 const dest=newDestination(dir,'snapshot');fs.mkdirSync(dest,{mode:0o700});
 const raw=json(m);
 if(m.schemaVersion==='2.0.0'){
  const base=path.join(dest,'objects');fs.mkdirSync(base,{mode:0o700});
  for(const [key,f] of objectInventory(m.files).objects)fs.writeFileSync(path.join(base,key),plan.contents.get(f.path),{flag:'wx',mode:0o600});
  await verifyObjects(base,m);
 }else{const source=writeSource(dest,m,plan.contents);await verifyPayload(source,m)}
 fs.writeFileSync(path.join(dest,'manifest.json'),raw,{flag:'wx',mode:0o600});
 fs.writeFileSync(path.join(dest,'READY'),hash(raw)+'\n',{flag:'wx',mode:0o600});
 return m;
}
async function verifySnapshot(dir,expectedId=null){
 const {MAX_MANIFEST}=await import('../recovery/policy.js'),{validateManifest}=await import('../recovery/contract.js'),dest=path.resolve(dir);
 need(fs.realpathSync(dest)===dest&&fs.lstatSync(dest).isDirectory(),'Unsafe backup folder');
 const entries=fs.readdirSync(dest).sort();
 need(json(entries)===json(['READY','manifest.json','source'])||json(entries)===json(['READY','manifest.json','objects']),'Incomplete or unexpected backup envelope');
 const raw=read(dest,'manifest.json',MAX_MANIFEST),m=JSON.parse(raw.toString('utf8'));need(json(m)===raw.toString('utf8')&&read(dest,'READY',256).toString('utf8')===hash(raw)+'\n','Manifest or READY mismatch');
 await validateManifest(m,{digest});need(!expectedId||m.snapshotId===expectedId,'Expected snapshot ID mismatch');
 const packed=m.schemaVersion==='2.0.0',payload=packed?'objects':'source';
 need(entries.includes(payload),'Snapshot format/envelope mismatch');
 return {manifest:m,contents:packed?await verifyObjects(path.join(dest,payload),m):await verifyPayload(path.join(dest,payload),m)};
}
async function drill(dir,out,expectedId=null){
 const {assessment}=await import('../recovery/policy.js'),{validateReport}=await import('../recovery/contract.js');
 const startedAt=new Date().toISOString(),start=performance.now(),dest=newDestination(out,'restored',path.resolve(dir));
 const {manifest:m,contents}=await verifySnapshot(dir,expectedId);
 fs.mkdirSync(dest,{mode:0o700});
 const source=writeSource(dest,m,contents);await verifyPayload(source,m,{restored:true});
 const elapsed=Math.max(0,Math.ceil(performance.now()-start)),completedAt=new Date().toISOString();
 const report={schemaVersion:m.schemaVersion,policyVersion:m.policyVersion,snapshotId:m.snapshotId,sourceCommit:m.sourceCommit,scope:m.scope,startedAt,completedAt,status:'verified-isolated-restore',filesVerified:m.files.length,bytesVerified:m.totalBytes,assessment:assessment(m.createdAt,startedAt,elapsed)};
 validateReport(report,m);const raw=json(report);
 fs.writeFileSync(path.join(dest,'report.json'),raw,{flag:'wx',mode:0o600});fs.writeFileSync(path.join(dest,'READY'),hash(raw)+'\n',{flag:'wx',mode:0o600});
 return report;
}
// The routine batch still independently verifies the just-written payload before
// READY, then reopens the complete envelope from disk through drill(). That
// separate drill verifies the source again and rechecks all restored files/modes.
function recoveryDestinations(dir,out){
 const snapshot=newDestination(dir,'snapshot'),restored=newDestination(out,'restored',snapshot);
 return {snapshot,restored};
}
async function writeAndDrill(plan,dir,out){
 const {snapshot,restored}=recoveryDestinations(dir,out);
 const manifest=await writeSnapshot(plan,snapshot);
 const report=await drill(snapshot,restored,manifest.snapshotId);
 return {manifest,report};
}
async function backupSummary(m){
 return {snapshotId:m.snapshotId,sourceCommit:m.sourceCommit,captureKind:m.captureKind,files:m.files.length,bytes:m.totalBytes,createdAt:m.createdAt,storage:m.storage,capacity:await capacity(m),status:'verified-source-snapshot'};
}
async function backupAndDrill(dir,out){
 // Reject occupied or overlapping destinations before expensive source work.
 const {snapshot,restored}=recoveryDestinations(dir,out);
 const commit=sourceCommit({requireClean:true});
 need(commit,'Batch recovery requires a clean exact Git checkout');
 const checkSource=()=>need(sourceCommit({requireClean:true})===commit,'Batch recovery source changed');
 preflight();checkSource();
 const plan=await capture({commit});checkSource();
 const {manifest,report}=await writeAndDrill(plan,snapshot,restored);
 checkSource();
 // drill() already validates report identity, counts and measurements. Publish
 // the same capacity summary as --backup only once the entire routine succeeds.
 need(manifest.sourceCommit===commit&&report.sourceCommit===commit&&report.snapshotId===manifest.snapshotId,'Batch recovery identity mismatch');
 return backupSummary(manifest);
}
async function verifyPolicy(){
 const {POLICY,OBJECTIVES,CRITICAL,RUNBOOK,SCENARIOS}=await import('../recovery/policy.js'),{snapshotPath}=await import('../recovery/contract.js');
 need(POLICY==='continuity-v2'&&OBJECTIVES.checkpointAgeMs===86400000&&OBJECTIVES.isolatedRestoreMs===3600000&&RUNBOOK.length===5&&SCENARIOS.length===4,'Invalid continuity policy');
 need(CRITICAL.every(p=>snapshotPath(p)&&mayPublish(p)&&fs.existsSync(path.join(root,p))),'Continuity critical path missing');
 return {policy:POLICY,objectives:OBJECTIVES,criticalFiles:CRITICAL.length,productionRecovery:'not-measured'};
}
async function capacity(m){
 const {MAX_FILES,MAX_TOTAL,MAX_OBJECTS,MAX_OBJECT_BYTES,MAX_MANIFEST}=await import('../recovery/policy.js');
 const usage={logicalFiles:m.files.length,logicalBytes:m.totalBytes,objects:m.storage.objects,objectBytes:m.storage.bytes,manifestBytes:Buffer.byteLength(json(m))};
 const limits={logicalFiles:MAX_FILES,logicalBytes:MAX_TOTAL,objects:MAX_OBJECTS,objectBytes:MAX_OBJECT_BYTES,manifestBytes:MAX_MANIFEST};
 const remaining=Object.fromEntries(Object.keys(limits).map(k=>[k,limits[k]-usage[k]]));
 return {usage,limits,remaining,status:Object.keys(limits).some(k=>usage[k]>=limits[k]*0.8)?'warning':'within-budget',payloadBytesAvoided:usage.logicalBytes-usage.objectBytes};
}
async function main(){
 const [cmd,...args]=process.argv.slice(2);let r;
 if(cmd==='--verify-policy'&&!args.length)r=await verifyPolicy();
 else if(cmd==='--capacity'&&!args.length){const {manifest:m}=await capture();r={sourceCommit:m.sourceCommit,...await capacity(m)};}
 else if(cmd==='--backup'&&args.length===1){preflight();r=await backupSummary(await writeSnapshot(await capture(),args[0]));}
 else if(cmd==='--backup-and-drill'&&args.length===2)r=await backupAndDrill(...args);
 else if(cmd==='--verify'&&(args.length===1||args.length===2)){const {manifest:m}=await verifySnapshot(...args);r={snapshotId:m.snapshotId,sourceCommit:m.sourceCommit,files:m.files.length,bytes:m.totalBytes,storage:m.storage??{format:'source-tree',objects:m.files.length,bytes:m.totalBytes},status:'verified-actual-bytes-not-authenticated'};}
 else if(cmd==='--drill'&&(args.length===2||args.length===3))r=await drill(...args);
 else throw Error('Use --verify-policy | --capacity | --backup NEW_DIR | --backup-and-drill NEW_SNAPSHOT NEW_RESTORE | --verify SNAPSHOT [EXPECTED_ID] | --drill SNAPSHOT NEW_DIR [EXPECTED_ID]');
 console.log(json(r));
}
if(require.main===module)main().catch(e=>{console.error('Recovery blocked: '+e.message);process.exitCode=1});
module.exports={capture,writeSnapshot,verifySnapshot,drill,writeAndDrill,backupSummary,backupAndDrill,verifyPolicy,treeInventory,capacity};
