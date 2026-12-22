const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{createHash,webcrypto}=require('node:crypto');
const {root}=require('../scripts/site-manifest');
// Count real SHA-256 constructions inside the lifecycle module while using
// the original hash implementation as the independent per-file oracle.
const crypto=require('node:crypto');let hashCount=null;
const lifecycle=(()=>{
 crypto.createHash=(algorithm,...args)=>{if(hashCount!==null&&algorithm==='sha256')hashCount++;return createHash(algorithm,...args)};
 try{return require('../scripts/runtime-lifecycle')}finally{crypto.createHash=createHash}
})();
const {REGISTRY,readRegistry,createContentDigest,sourceInventory,selection,verifyRetention,summarize}=lifecycle;
function countHashes(fn){
 assert.equal(hashCount,null);hashCount=0;
 try{return {value:fn(),hashes:hashCount}}finally{hashCount=null}
}
const {createPlan,writePackage,verifyPackage,rollbackPlan}=require('../scripts/release-management');
const sha=b=>createHash('sha256').update(b).digest('hex'),json=JSON.stringify,digest=webcrypto.subtle;
const rootOf=p=>p.split('/').slice(0,2).join('/')+'/';
function resign(m){const {packageId,...body}=m;body.totalBytes=body.files.reduce((n,r)=>n+r.bytes,0);body.payloadSha256=sha(json(body.files));return {...body,packageId:'release-'+sha(json(body))}}
(async()=>{
 const {validateManifest}=await import('../release/manifest.js'),{payloadPath}=await import('../release/policy.js');
 // Stage 90: independently hash each actual read, prove byte-for-byte
 // record parity and verify every logical path was read once. No digest
 // counts or flags are supplied by the production implementation.
 const legacy=new Map(),readFile=fs.readFileSync,runtimeDir=path.join(root,'runtime')+path.sep;
 fs.readFileSync=function(file,...args){
  const b=readFile.call(this,file,...args);
  if(typeof file==='string'&&file.startsWith(runtimeDir)){
   const p=path.relative(root,file).split(path.sep).join('/');
   assert.ok(!legacy.has(p),'runtime path read more than once: '+p);
   legacy.set(p,{path:p,bytes:b.length,sha256:sha(b)});
  }
  return b;
 };
 let inv,hashes;
 try{({value:inv,hashes}=countHashes(()=>sourceInventory()))}finally{fs.readFileSync=readFile}
 const bytes=fs.readFileSync(path.join(root,REGISTRY)),registry=readRegistry(bytes);
 assert.deepEqual(inv.records,[...legacy.values()].sort((a,b)=>a.path<b.path?-1:a.path>b.path?1:0));
 const distinctContent=new Map(inv.records.map(r=>[r.sha256,r.bytes])),sizes=new Map();
 for(const n of distinctContent.values())sizes.set(n,(sizes.get(n)||0)+1);
 const uniqueBytes=[...distinctContent.values()].reduce((n,b)=>n+b,0),contentHashes=hashes-registry.protectedRoots.length-2;
 assert.ok(contentHashes>=distinctContent.size&&contentHashes<inv.records.length,'duplicate content must not repeat SHA-256 within the audit');
 if(distinctContent.size<=1024&&uniqueBytes<=16*1024*1024&&[...sizes].every(([n,k])=>k<=128&&n*k<=1024*1024))
  assert.equal(contentHashes,distinctContent.size,'compute exactly once for each fitting distinct content');
 console.log('Stage 90: '+inv.records.length+' independent runtime reads; '+contentHashes+' content SHA-256 computations (legacy '+inv.records.length+'); '+distinctContent.size+' distinct contents; record parity verified.');
 // Exact equality, not just length; copied representatives resist input
 // mutation and the next invocation starts with an empty memo.
 const exact=countHashes(()=>{
  const memo=createContentDigest(),a=Buffer.from('same size'),b=Buffer.from('diff size');
  assert.equal(a.length,b.length);
  assert.equal(memo(a),sha(a));assert.equal(memo(Buffer.from(a)),sha(a));
  assert.equal(memo(b),sha(b));assert.notEqual(sha(a),sha(b));
  const original=Buffer.from(a);a[4]=0;
  assert.equal(memo(a),sha(a));assert.equal(memo(original),sha(original));
  assert.equal(memo(Buffer.alloc(0)),sha(Buffer.alloc(0)));assert.equal(memo(Buffer.alloc(0)),sha(Buffer.alloc(0)));
  assert.equal(createContentDigest()(original),sha(original));
 });
 assert.equal(exact.hashes,5);
 // Bounded same-size bucket: the 129th distinct value is hashed on
 // every call; the first entry still matches its original digest.
 const bucket=countHashes(()=>{
  const memo=createContentDigest(),values=Array.from({length:129},(_,i)=>{const b=Buffer.alloc(8);b.writeUInt32LE(i);return b});
  for(const b of values)assert.equal(memo(b),sha(b));
  assert.equal(memo(values[128]),sha(values[128]));assert.equal(memo(values[0]),sha(values[0]));
 });
 assert.equal(bucket.hashes,130);
 // Oversized bucket/member, global entry cap and global retained-byte
 // cap fall back to fresh SHA-256 rather than unbounded memory or comparisons.
 const large=countHashes(()=>{
  const memo=createContentDigest(),a=Buffer.alloc(600*1024,1),b=Buffer.alloc(600*1024,2),c=Buffer.alloc(1024*1024+1,3);
  for(const x of [a,b,c,b,c,a])assert.equal(memo(x),sha(x));
 });
 assert.equal(large.hashes,5);
 const entryCap=countHashes(()=>{
  const memo=createContentDigest(),values=Array.from({length:1025},(_,i)=>{const b=Buffer.alloc(16+i%16);b.writeUInt32LE(i);return b});
  for(const b of values)assert.equal(memo(b),sha(b));
  assert.equal(memo(values[1024]),sha(values[1024]));assert.equal(memo(values[0]),sha(values[0]));
 });
 assert.equal(entryCap.hashes,1026);
 const byteCap=countHashes(()=>{
  const memo=createContentDigest(),values=Array.from({length:32},(_,i)=>Buffer.alloc(512*1024+i,i));
  for(const b of values)assert.equal(memo(b),sha(b));
  assert.equal(memo(values[31]),sha(values[31]));assert.equal(memo(values[0]),sha(values[0]));
 });
 assert.equal(byteCap.hashes,33);
 // Mutate a real protected duplicate on the second independent audit,
 // without touching disk. Same-size drift must not reuse the earlier digest.
 const protectedSet=new Set(registry.protectedRoots.map(r=>r.root)),seen=new Set();
 const target=inv.records.find(r=>{const duplicate=seen.has(r.sha256);seen.add(r.sha256);return duplicate&&r.bytes>0&&protectedSet.has(rootOf(r.path))});
 assert.ok(target,'expect real protected duplicate');
 let intercepted=false;
 fs.readFileSync=function(file,...args){
  const b=readFile.call(this,file,...args);
  if(file===path.join(root,target.path)){const changed=Buffer.from(b);changed[Math.floor(changed.length/2)]^=1;intercepted=true;return changed}
  return b;
 };
 try{assert.throws(()=>sourceInventory(),/protected root changed or missing/);assert.ok(intercepted)}finally{fs.readFileSync=readFile}
 console.log('Stage 90: same-size collisions, mutable input, empty bytes, fresh memo, all capacity fallbacks and protected duplicate drift rejected or independently hashed.');
 assert.equal(registry.protectedRoots.length,495);
 assert.equal(registry.protectedRoots.reduce((n,r)=>n+r.files,0),9422);
 assert.deepEqual(registry.generations.map(g=>g.stage),[48,49]);
 const plans=await Promise.all(['production','preview','development'].map(e=>createPlan(e,{commit:null}))),[prod,preview,dev]=plans;
 const active=prod.manifest.pages.map(p=>rootOf(p.bootstrap)),report=summarize(inv,active),pin=prod.manifest.runtimeRetention.compatibilityRoots;
 // Replay the old exhaustive membership algorithm against the real archive;
 // verify every historical digest, not merely totals. The new index must not
 // reorder records, skip a protected root, or change the report's exact bytes.
 let visits=0;
 const legacyRoot=p=>{
  const members=inv.records.filter(r=>{visits++;return r.path.startsWith(p)});
  return {root:p,files:members.length,bytes:members.reduce((n,r)=>n+r.bytes,0),sha256:sha(json(members.map(r=>[r.path.slice(p.length),r.bytes,r.sha256])))};
 };
 for(const expected of registry.protectedRoots)assert.deepEqual(legacyRoot(expected.root),expected);
 const totals={active:{roots:0,files:0,bytes:0},compatibility:{roots:0,files:0,bytes:0},archived:{roots:0,files:0,bytes:0}};
 for(const p of inv.roots){const x=legacyRoot(p),t=totals[active.includes(p)?'active':pin.includes(p)?'compatibility':'archived'];t.roots++;t.files+=x.files;t.bytes+=x.bytes}
 assert.equal(visits,inv.records.length*(registry.protectedRoots.length+inv.roots.length));
 assert.equal(json(report),json({policy:registry.policy,baseCommit:registry.baseCommit,registrySha256:sha(bytes),protectedRoots:registry.protectedRoots.length,sourceInventorySha256:sha(json(inv.records)),...totals,status:'source-history-verified-candidate-only'}));
 // Instrument path property reads to reject a reintroduced full-array scan per
 // root. The limit includes digest serialization and per-root digest inputs.
 let pathReads=0;
 const counted=records=>records.map(r=>({get path(){pathReads++;return r.path},bytes:r.bytes,sha256:r.sha256}));
 const countedInventory={...inv,records:counted(inv.records)};
 assert.deepEqual(summarize(countedInventory,active),report);
 assert.ok(pathReads<=4*inv.records.length,'summary membership must be linear');
 // The complete source archive can outgrow the optional full-history deployment envelope.
 // Reject that exact real export; exercise legacy full compatibility on a bounded test-only projection
 // containing every protected root and all current closures. Never delete source files or relax the release cap.
 const inventory=require('../scripts/security-framework').repoFiles(),fullCount=inventory.filter(payloadPath).length;
 let full,fullInv=inv;
 if(fullCount>19800){
  await assert.rejects(()=>createPlan('production',{commit:null,fullCompatibility:true}),/檔案數超限/);
  const required=new Set([...registry.protectedRoots.map(x=>x.root),...active]);
  const fixture=inventory.filter(p=>!p.startsWith('runtime/')||required.has(rootOf(p)));
  fullInv=sourceInventory(root,fixture);full=await createPlan('production',{commit:null,files:fixture,fullCompatibility:true});
  assert.ok(fullInv.records.length<inv.records.length);
  console.log('Actual full-compatibility export rejected: '+fullCount+' paths exceed 19,800; bounded test projection only.');
 }else full=await createPlan('production',{commit:null,fullCompatibility:true});

 assert.equal(report.status,'source-history-verified-candidate-only');
 assert.equal(report.active.files+report.compatibility.files+report.archived.files,inv.records.length);
 assert.equal(report.active.bytes+report.compatibility.bytes+report.archived.bytes,inv.records.reduce((n,r)=>n+r.bytes,0));
 assert.ok(report.archived.files>8000);assert.ok(prod.manifest.files.length<1500);assert.ok(full.manifest.files.length>9000);
 assert.equal(full.manifest.runtimeRetention.mode,'full-compatibility');
 assert.ok(full.manifest.files.length<=19800);
 await assert.rejects(()=>validateManifest({...prod.manifest,files:Array(12001).fill(null)},{digest}),/檔案數超限/);
 await assert.rejects(()=>validateManifest({...full.manifest,files:Array(19801).fill(null)},{digest}),/檔案數超限/);
 await assert.rejects(()=>validateManifest({...preview.manifest,files:Array(12001).fill(null)},{digest}),/檔案數超限/);assert.equal(prod.manifest.runtimeRetention.mode,'active-plus-pinned');
 assert.deepEqual(full.manifest.files.filter(x=>x.path.startsWith('runtime/')),fullInv.records);
 assert.deepEqual(prod.manifest.files.filter(x=>x.path.startsWith('runtime/')),inv.records.filter(x=>[...active,...pin].includes(rootOf(x.path))));
 for(const p of [preview,dev]){assert.equal(p.manifest.runtimeRetention.mode,'active-only');assert.deepEqual(p.manifest.runtimeRetention.compatibilityRoots,[])}
 assert.throws(()=>selection(inv,active,'preview',true),/production-only/);
 const archive=inv.records.find(x=>![...active,...pin].includes(rootOf(x.path))),pinned=prod.manifest.files.find(x=>pin.includes(rootOf(x.path))&&!active.includes(rootOf(x.path)));
 assert.ok(archive&&pinned);
 assert.throws(()=>sourceInventory(root,require('../scripts/security-framework').repoFiles().filter(p=>p!==archive.path)),/protected root changed or missing/);
 assert.throws(()=>readRegistry(Buffer.from(json({...registry,protectedRoots:registry.protectedRoots.slice(0,-1).reverse()}))),/invalid protected root/);
 const added=resign({...prod.manifest,files:[...prod.manifest.files,archive].sort((a,b)=>a.path<b.path?-1:1)});
 await assert.rejects(()=>validateManifest(added,{digest}),/runtime/);
 const removed=resign({...prod.manifest,files:prod.manifest.files.filter(x=>x.path!==pinned.path)});
 assert.throws(()=>verifyRetention(removed,bytes),/protected root changed or missing/);
 const altered=resign({...prod.manifest,files:prod.manifest.files.map(x=>x.path===pinned.path?{...x,sha256:'a'.repeat(64)}:x)});
 assert.throws(()=>verifyRetention(altered,bytes),/protected root changed or missing/);
 const wrong=resign({...prod.manifest,runtimeRetention:{...prod.manifest.runtimeRetention,compatibilityRoots:pin.slice(1)}});
 assert.throws(()=>verifyRetention(wrong,bytes),/compatibility set mismatch/);
 const fullMissing=resign({...full.manifest,files:full.manifest.files.filter(x=>x.path!==archive.path)});
 assert.throws(()=>verifyRetention(fullMissing,bytes),/protected root changed or missing/);
 pathReads=0;verifyRetention({...full.manifest,files:counted(full.manifest.files)},bytes);
 assert.ok(pathReads<=5*full.manifest.files.length,'protected membership must be linear');
 // A fresh independent call must detect changed members even after a pass.
 // Reordering within a protected root or removing the entire root fails closed.
 const orderedRoot=registry.protectedRoots.find(r=>r.files>=2).root,positions=full.manifest.files.map((r,i)=>r.path.startsWith(orderedRoot)?i:-1).filter(i=>i>=0);
 const exchanged=[...full.manifest.files];[exchanged[positions[0]],exchanged[positions[1]]]=[exchanged[positions[1]],exchanged[positions[0]]];
 assert.throws(()=>verifyRetention({...full.manifest,files:exchanged},bytes),/protected root changed or missing/);
 assert.throws(()=>verifyRetention({...full.manifest,files:full.manifest.files.filter(r=>!r.path.startsWith(orderedRoot))},bytes),/empty or missing root/);
 const {runtimeRetention,...v7}=full.manifest;v7.policyVersion='release-environment-v7';await validateManifest(resign(v7),{digest});
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'gese-retention-'));
 try{
  const bounded=path.join(tmp,'bounded'),complete=path.join(tmp,'complete');
  await writePackage(prod,bounded);await writePackage(full,complete);
  assert.deepEqual(await verifyPackage(bounded),prod.manifest);assert.deepEqual(await verifyPackage(complete),full.manifest);
  const plan=await rollbackPlan(complete,bounded);
  assert.equal(plan.status,'forward-recovery-only');assert.ok(plan.changes.some(x=>x.path===archive.path&&x.change==='removed'&&x.protected));
 }finally{fs.rmSync(tmp,{recursive:true,force:true})}
 console.log('Runtime lifecycle: source anchor, exact scoped/full candidate, isolation, legacy compatibility, tamper rejection and forward-recovery passed.');
})().catch(e=>{console.error(e);process.exitCode=1});
