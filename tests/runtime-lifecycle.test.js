const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{createHash,webcrypto}=require('node:crypto');
const {root}=require('../scripts/site-manifest');
const {REGISTRY,readRegistry,sourceInventory,selection,verifyRetention,summarize}=require('../scripts/runtime-lifecycle');
const {createPlan,writePackage,verifyPackage,rollbackPlan}=require('../scripts/release-management');
const sha=b=>createHash('sha256').update(b).digest('hex'),json=JSON.stringify,digest=webcrypto.subtle;
const rootOf=p=>p.split('/').slice(0,2).join('/')+'/';
function resign(m){const {packageId,...body}=m;body.totalBytes=body.files.reduce((n,r)=>n+r.bytes,0);body.payloadSha256=sha(json(body.files));return {...body,packageId:'release-'+sha(json(body))}}
(async()=>{
 const {validateManifest}=await import('../release/manifest.js'),{payloadPath}=await import('../release/policy.js');
 const inv=sourceInventory(),bytes=fs.readFileSync(path.join(root,REGISTRY)),registry=readRegistry(bytes);
 assert.equal(registry.protectedRoots.length,495);
 assert.equal(registry.protectedRoots.reduce((n,r)=>n+r.files,0),9422);
 assert.deepEqual(registry.generations.map(g=>g.stage),[48,49]);
 const plans=await Promise.all(['production','preview','development'].map(e=>createPlan(e,{commit:null}))),[prod,preview,dev]=plans;
 const active=prod.manifest.pages.map(p=>rootOf(p.bootstrap)),report=summarize(inv,active),pin=prod.manifest.runtimeRetention.compatibilityRoots;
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
