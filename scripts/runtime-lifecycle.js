// Local-only, append-preserving runtime inventory and candidate retention policy.
const fs=require('node:fs'),path=require('node:path'),{createHash}=require('node:crypto');
const {root}=require('./site-manifest');
const {repoFiles}=require('./security-framework');
const REGISTRY='docs/runtime-retention.json',POLICY='runtime-retention-v1';
// Reviewed Stage 49 source anchor. Changing the registry requires an explicit reviewed policy revision.
const SOURCE_REGISTRY_SHA='e075172b82c74cfc67f0f92d35184b388d3ddeb02fc8d1cbeb4ad1e186e39a80';
const sha=b=>createHash('sha256').update(b).digest('hex'),json=JSON.stringify;
const need=(ok,m)=>{if(!ok)throw Error('Runtime lifecycle: '+m)};
const exact=(o,keys)=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).length===keys.length&&keys.every(k=>Object.hasOwn(o,k));
const validRoot=p=>typeof p==='string'&&/^runtime\/(?:scope-[0-9a-f]{16}|[a-z][a-z0-9-]*-[0-9a-f]{24})\/$/.test(p);
const validDigest=d=>typeof d==='string'&&/^[0-9a-f]{64}$/.test(d);
const prefix=p=>p.split('/').slice(0,2).join('/')+'/';
const distinct=a=>[...new Set(a)].sort();
function readSafe(base,p,max=32*1024*1024){
 const f=path.resolve(base,p),s=fs.lstatSync(f);need(f.startsWith(base+path.sep)&&fs.realpathSync(f)===f&&s.isFile()&&s.size<=max,'unsafe file '+p);return fs.readFileSync(f);
}
function aggregateRoot(p,files){
 need(files.length>0,'empty or missing root '+p);
 return {root:p,files:files.length,bytes:files.reduce((n,r)=>n+r.bytes,0),sha256:sha(json(files.map(r=>[r.path.slice(p.length),r.bytes,r.sha256])))};
}
// Keep the standalone prefix helper's existing semantics and digest format.
function rootRecord(p,records){return aggregateRoot(p,records.filter(r=>r.path.startsWith(p)))}
// Exact root membership in a single pass. Preserve incoming record order for
// the historical aggregate digest; keep no persistent or cross-audit index.
function indexRoots(records){
 const grouped=new Map();
 for(const r of records){
  const file=r.path;
  if(!file.startsWith('runtime/'))continue;
  const p=prefix(file);
  if(!file.startsWith(p))continue;
  const files=grouped.get(p);
  if(files)files.push(r);else grouped.set(p,[r]);
 }
 return grouped;
}
function readRegistry(bytes){
 need(bytes.length<=256*1024,'registry too large');
 const r=JSON.parse(bytes.toString('utf8'));
 need(exact(r,['policy','baseCommit','generations','protectedRoots'])&&r.policy===POLICY&&/^[0-9a-f]{40}$/.test(r.baseCommit),'invalid registry');
 need(Array.isArray(r.generations)&&r.generations.length===2&&Array.isArray(r.protectedRoots)&&r.protectedRoots.length>0&&r.protectedRoots.length<=1500,'registry bounds');
 const byRoot=new Map();let prev='';
 for(const x of r.protectedRoots){
  need(exact(x,['root','files','bytes','sha256'])&&validRoot(x.root)&&x.root>prev&&Number.isSafeInteger(x.files)&&x.files>0&&x.files<=512&&Number.isSafeInteger(x.bytes)&&x.bytes>0&&x.bytes<=32*1024*1024&&validDigest(x.sha256),'invalid protected root');
  prev=x.root;byRoot.set(x.root,x);
 }
 let stage=0;const commits=new Set();
 for(const g of r.generations){
  need(exact(g,['stage','commit','roots'])&&Number.isInteger(g.stage)&&g.stage>stage&&/^[0-9a-f]{40}$/.test(g.commit)&&!commits.has(g.commit)&&Array.isArray(g.roots)&&g.roots.length===18&&json(distinct(g.roots))===json(g.roots)&&g.roots.every(p=>byRoot.has(p)&&!p.startsWith('runtime/scope-')),'invalid pinned generation');
  stage=g.stage;commits.add(g.commit);
 }
 need(r.generations.at(-1).commit===r.baseCommit,'base and latest generation differ');
 return r;
}
function compatibilityRoots(r){return distinct(r.generations.flatMap(g=>g.roots))}
function checkProtected(r,records,roots=r.protectedRoots.map(x=>x.root)){
 const expected=new Map(r.protectedRoots.map(x=>[x.root,x])),grouped=indexRoots(records);
 for(const p of roots)need(json(aggregateRoot(p,grouped.get(p)||[]))===json(expected.get(p)),'protected root changed or missing '+p);
}
// Only a byte-for-byte match may reuse a content digest. Size is a
// candidate index, not an integrity check. Bound both retained content and
// the worst-case work of a same-size bucket; a miss always hashes the bytes.
const MAX_MEMO_ENTRIES=1024,MAX_MEMO_BYTES=16*1024*1024,MAX_BUCKET_ENTRIES=128,MAX_BUCKET_BYTES=1024*1024;
function createContentDigest(){
 const bySize=new Map();let entries=0,bytes=0;
 return b=>{
  const bucket=bySize.get(b.length);
  if(bucket)for(const prior of bucket)if(prior.bytes.equals(b))return prior.sha256;
  const sha256=sha(b),count=bucket?.length||0;
  if(entries<MAX_MEMO_ENTRIES&&bytes+b.length<=MAX_MEMO_BYTES&&count<MAX_BUCKET_ENTRIES&&(count+1)*b.length<=MAX_BUCKET_BYTES){
   // Own the representative bytes so even a mutable input buffer cannot
   // invalidate the digest already associated with this memo.
   const record={bytes:Buffer.from(b),sha256};
   if(bucket)bucket.push(record);else bySize.set(b.length,[record]);
   entries++;bytes+=b.length;
  }
  return sha256;
 };
}
function sourceInventory(base=root,files=repoFiles({base})){
 const bytes=readSafe(base,REGISTRY,256*1024);need(sha(bytes)===SOURCE_REGISTRY_SHA,'source registry differs from reviewed anchor');
 const registry=readRegistry(bytes),runtime=files.filter(p=>p.startsWith('runtime/')).sort();
 const delta=require('./runtime-delta'),catalog=delta.catalog(base);
 // Keep the source cap including every new pack. The projected URLs are
 // independently bounded and matched byte-for-byte to their manifest.
 need(runtime.filter(p=>!catalog.paths.has(p)).length+catalog.names.length<=30000,'source runtime file limit');
 const digest=createContentDigest();
 const records=runtime.map(p=>{need(validRoot(prefix(p))&&/^runtime\/[a-z0-9-]+\/[A-Za-z0-9_.\/-]+$/.test(p)&&p.split('/').every(s=>s&&s!=='.'&&s!=='..'),'invalid runtime path');const b=readSafe(base,p);return {path:p,bytes:b.length,sha256:digest(b)}});
 need(distinct(runtime).length===runtime.length,'duplicate source runtime path');
 checkProtected(registry,records);
 delta.verifyInventory(catalog,records);
 const roots=distinct(runtime.map(prefix));need(roots.length<=2000,'source runtime root limit');
 return {registry,registrySha256:sha(bytes),records,roots};
}
function selection(inventory,active,environment,fullCompatibility=false){
 need(!fullCompatibility||environment==='production','full compatibility is production-only');
 const compatibility=environment==='production'?compatibilityRoots(inventory.registry):[];
 const mode=fullCompatibility?'full-compatibility':environment==='production'?'active-plus-pinned':'active-only';
 need(active.every(p=>inventory.roots.includes(p)),'active source runtime missing');
 const selected=fullCompatibility?inventory.roots:distinct([...active,...compatibility]);
 return {selected,retention:{mode,registrySha256:inventory.registrySha256,compatibilityRoots:compatibility}};
}
function verifyRetention(m,bytes){
 const registry=readRegistry(bytes),r=m.runtimeRetention,roots=m.files.filter(f=>f.path.startsWith('runtime/')),active=distinct(m.pages.map(p=>prefix(p.bootstrap)));
 const compatibility=m.environment==='production'?compatibilityRoots(registry):[];
 need(r.registrySha256===sha(bytes)&&json(r.compatibilityRoots)===json(compatibility),'registry binding or compatibility set mismatch');
 const actual=distinct(roots.map(x=>prefix(x.path)));
 if(r.mode==='full-compatibility')checkProtected(registry,roots);
 else {
  need(json(actual)===json(distinct([...active,...compatibility])),'unexpected or missing runtime root');
  checkProtected(registry,roots,compatibility);
 }
}
function summarize(inventory,active){
 const retain=selection(inventory,active,'production'),sets={active:new Set(active),retained:new Set(retain.retention.compatibilityRoots)},totals={active:{roots:0,files:0,bytes:0},compatibility:{roots:0,files:0,bytes:0},archived:{roots:0,files:0,bytes:0}};
 const grouped=indexRoots(inventory.records);
 for(const p of inventory.roots){const x=aggregateRoot(p,grouped.get(p)||[]),t=totals[sets.active.has(p)?'active':sets.retained.has(p)?'compatibility':'archived'];t.roots++;t.files+=x.files;t.bytes+=x.bytes}
 return {policy:POLICY,baseCommit:inventory.registry.baseCommit,registrySha256:inventory.registrySha256,protectedRoots:inventory.registry.protectedRoots.length,sourceInventorySha256:sha(json(inventory.records)),...totals,status:'source-history-verified-candidate-only'};
}
async function main(){
 need(process.argv.length===3&&process.argv[2]==='--audit','use --audit (read-only)');
 const {PAGES,PAGE_MAIN}=await import('../release/policy.js');
 const active=PAGES.map(p=>{const matches=[...readSafe(root,p).toString('utf8').matchAll(/src="\.\/(runtime\/[a-z0-9-]+\/[A-Za-z0-9_./-]+\.js)"/g)].map(x=>x[1]).filter(x=>x.endsWith('/'+PAGE_MAIN[p]));need(matches.length===1,'ambiguous bootstrap');return prefix(matches[0])});
 const inv=sourceInventory(),storage=require('./runtime-delta').audit(inv);
 console.log(JSON.stringify({...summarize(inv,active),storage},null,2));
}
if(require.main===module)main().catch(e=>{console.error(e.message);process.exitCode=1});
module.exports={REGISTRY,rootRecord,runtimeRoot:prefix,indexRoots,readRegistry,createContentDigest,sourceInventory,selection,verifyRetention,summarize};
