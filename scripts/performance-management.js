// Offline package measurement from actual verified bytes and bounded synthetic workloads.
const fs=require('node:fs'),path=require('node:path'),{createHash}=require('node:crypto'),{gzipSync}=require('node:zlib'),{performance}=require('node:perf_hooks');
const {verifyPackage}=require('./release-management'),{root}=require('./site-manifest');
const digest=s=>createHash('sha256').update(s).digest('hex'),need=(o,m)=>{if(!o)throw Error(m)};
function measureVerifiedManifest(m,read,gzipSizes){
 const inventory=new Map(m.files.map(r=>[r.path,r])),roots=m.pages.map(p=>p.bootstrap.split('/').slice(0,2).join('/')+'/'),cache=new Map(),dependencies=new Map();
 const file=p=>{const r=inventory.get(p);need(r,'Package resource missing');if(!cache.has(p)){const b=read(p);need(b.length===r.bytes&&digest(b)===r.sha256,'Resource changed after package verification');cache.set(p,b)}return cache.get(p)};
 // Only memoize the deterministic level-6 gzip length, never verification or
 // file bytes across packages. Check this package's actual bytes even on a hit.
 const gzipBytes=p=>{const b=file(p),r=inventory.get(p),key=r.sha256+':'+r.bytes;if(!gzipSizes.has(key))gzipSizes.set(key,gzipSync(b,{level:6}).length);return gzipSizes.get(key)};
 const local=(from,ref,ext)=>{need(typeof ref==='string'&&/^(?:\.\.?\/)?[A-Za-z0-9_./-]+(?:\?v=[A-Za-z0-9_.-]+)?$/.test(ref)&&!ref.includes('//')&&!ref.startsWith('/'),'Unexpected resource ref');const rel=path.posix.normalize(path.posix.join(path.posix.dirname(from),ref.split('?')[0]));need(!rel.startsWith('../')&&rel.endsWith(ext)&&inventory.has(rel),'Missing or out-of-package resource');return rel};
 const resolveDeps=(p,refs)=>refs.map(ref=>{need(/^\.\.?\//.test(ref),'Non-relative import');const f=local(p,ref,'.js');need(f.startsWith(p.split('/').slice(0,2).join('/')+'/'),'Module escaped scoped runtime');return f});
 // Cache only this assessment's exact path dependency metadata, derived from
 // verified bytes. Preserve separate static-only and full reachable walks.
 // The same bytes at another path can have different relative dependencies.
 const jsDeps=(p,dynamic)=>{
  let d=dependencies.get(p);
  if(!d){
   const s=file(p).toString('utf8'),stat=[...s.matchAll(/^import\s+\{[^}]+\}\s+from\s+["']([^"']+)["'];\s*$/gm)].map(m=>m[1]),dyn=[...s.matchAll(/\bimport\s*\(\s*["']([^"']+)["']\s*\)/g)].map(m=>m[1]);
   need(stat.length===(s.match(/^import\b/gm)||[]).length&&dyn.length===(s.match(/\bimport\s*\(/g)||[]).length,'Unsupported import syntax');
   d={stat:resolveDeps(p,stat),dyn,all:null};dependencies.set(p,d);
  }
  if(!dynamic)return d.stat;
  if(!d.all)d.all=[...d.stat,...resolveDeps(p,d.dyn)];
  return d.all;
 };
 const walk=(entries,all)=>{const seen=new Set(),visit=p=>{if(seen.has(p))return;seen.add(p);for(const d of jsDeps(p,all))visit(d)};entries.forEach(visit);return seen};
 const bytes=paths=>[...paths].reduce((n,p)=>n+file(p).length,0);
 const pages=m.pages.map(({page,bootstrap})=>{
  const html=file(page).toString('utf8'),classic=[],mods=[],css=new Set();
  for(const [,attrs] of html.matchAll(/<script\b([^>]*)>[\s\S]*?<\/script>/gi)){
   const src=attrs.match(/\bsrc="([^"]+)"/)?.[1];need(src,'Inline script not supported');
   const p=local(page,src,'.js');if(/\btype="(?:module|application\/x-gese-archive)"/.test(attrs))mods.push(p);else classic.push(p);
  }
  need(mods.length===1&&mods[0]===bootstrap,'Unexpected bootstrap entry');
  for(const [,attrs] of html.matchAll(/<link\b([^>]*)>/gi))if(/\brel="stylesheet"/.test(attrs)){
   const p=local(page,attrs.match(/\bhref="([^"]+)"/)?.[1],'.css');need(!/@import\b/i.test(file(p).toString('utf8')),'Nested CSS @import requires updated measurement policy');css.add(p)
  }
  const start=[...mods];if(page==='index.html'){const explore=bootstrap.slice(0,-'app/core/bootstrap.js'.length)+'app/features/explore.js';need(inventory.has(explore),'Missing default Explore route');start.push(explore)}
  const initial=new Set([...classic,...walk(start,false)]),reachable=new Set([...classic,...walk(start,true)]),largestResources=[...reachable].map(p=>({path:p.startsWith('runtime/')?p.split('/').slice(2).join('/'):p,bytes:file(p).length})).sort((a,b)=>b.bytes-a.bytes||a.path.localeCompare(b.path)).slice(0,3);
  return {page,htmlBytes:file(page).length,cssBytes:bytes(css),initialJsBytes:bytes(initial),reachableJsBytes:bytes(reachable),initialJsGzipEstimate:[...initial].reduce((n,p)=>n+gzipBytes(p),0),initialJsFiles:initial.size,reachableJsFiles:reachable.size,largestResources};
 });
 const capacity={packageBytes:m.totalBytes,packageFiles:m.files.length,activeRuntimeBytes:0,activeRuntimeFiles:0,historicalRuntimeBytes:0,historicalRuntimeFiles:0,dataBytes:0,dataFiles:0,otherBytes:0,otherFiles:0,uniqueContentBytes:0},seen=new Set();
 for(const r of m.files){const g=r.path.startsWith('runtime/')?(roots.some(p=>r.path.startsWith(p))?'activeRuntime':'historicalRuntime'):r.path.startsWith('data/')?'data':'other';capacity[g+'Bytes']+=r.bytes;capacity[g+'Files']++;if(!seen.has(r.sha256)){seen.add(r.sha256);capacity.uniqueContentBytes+=r.bytes}}
 return {environment:m.environment,packageId:m.packageId,sourceScope:m.sourceScope,sourceCommit:m.sourceCommit,capacity,pages};
}
function measureManifest(m,read){return measureVerifiedManifest(m,read,new Map())}
async function measureVerifiedPackage(dir,gzipSizes){
 const full=path.resolve(dir),m=await verifyPackage(full);return measureVerifiedManifest(m,p=>fs.readFileSync(path.join(full,'site',p)),gzipSizes);
}
async function measurePackage(dir){return measureVerifiedPackage(dir,new Map())}
async function measureAll(dir){
 // Fresh, bounded in-memory metadata for this one three-environment assessment.
 // Each package is independently verified and each measured resource reread.
 const {ENVIRONMENTS}=await import('../performance/policy.js');const results=[],gzipSizes=new Map();
 for(const env of ENVIRONMENTS)results.push(await measureVerifiedPackage(path.join(dir,env),gzipSizes));return results;
}
function percentile(xs,q){const sorted=[...xs].sort((a,b)=>a-b);return sorted[Math.ceil(q*sorted.length)-1]}
async function workloads(){
 const {SCENARIOS}=await import('../performance/policy.js'),{compareEconomySeries}=await import('../data/comparison-engine.js'),{isolateObservationEconomies}=await import('../data/observation-repository.js');
 // No real or released observations: synthetic fixtures use the actual pure engine and partition boundary.
 const years=Array.from({length:50},(_,i)=>1971+i),ind={id:'fixture',name:'Synthetic',unit:'%',scale:'%',priceBasis:'constant-price',frequency:'annual',allowNegative:true},economies=Array.from({length:4},(_,i)=>({id:'F'+i,name:'Fixture '+i,entityType:'economy',observations:{fixture:Object.fromEntries(years.map(y=>[y,i+y-1971]))}}));
 const identities=Array.from({length:40},(_,i)=>({id:'F'+i,name:'Fixture '+i})),rows=Array.from({length:20000},(_,i)=>({economyId:'F'+(i%40),indicatorId:'fixture',year:1971+Math.floor(i/40)%50,status:i%5===0?'estimate':'reported',value:i%123}));
 const scenarios=[
  ()=>{const result=compareEconomySeries({economyIds:economies.map(e=>e.id),indicatorId:'fixture',mode:'manual',manualYear:2020,dataMode:'illustrative',economies,indicators:{fixture:ind},sources:{},years});need(result.rows.length===4&&result.rows.every((r,i)=>r.value===49+i&&r.status==='illustrative'),'Synthetic comparison correctness failed');return result.rows.map(r=>[r.economyId,r.value,r.status])},
  ()=>{const isolated=isolateObservationEconomies({mode:'reported',identities,illustrativeEconomies:[],officialObservations:{reported:rows},indicators:{fixture:ind}});const counts=isolated.map(e=>{const rs=e.comparisonObservations.fixture||[];need(rs.every(r=>r.status==='reported'&&r.economyId===e.id),'Partition isolation failed');return rs.length});need(counts.reduce((a,b)=>a+b,0)===16000,'Partition count mismatch');return counts}
 ];
 return SCENARIOS.map((s,i)=>{const fn=scenarios[i];fn();const durations=[];let last;for(let k=0;k<s.batches;k++){const start=performance.now();for(let j=0;j<s.batchOperations;j++)last=fn();durations.push(Math.max(0,Math.round((performance.now()-start)*1000)))}return {id:s.id,rows:s.rows,batchOperations:s.batchOperations,batches:s.batches,p50Us:percentile(durations,.5),p95Us:percentile(durations,.95),maxUs:Math.max(...durations),verifiedOperations:s.batchOperations*s.batches,resultSha256:digest(JSON.stringify(last))}});
}
async function main(){
 const [op,dir,...rest]=process.argv.slice(2);need(!rest.length,'Usage: --verify-policy | --freeze-baseline STAGE24_PACKAGE_ROOT | --collect PACKAGE_ROOT');
 const {POLICY,BASELINE_REF,BASELINE_SCOPE}=await import('../performance/policy.js');
 if(op==='--freeze-baseline'){
  // Explicit one-time archival output; does not write or mutate history.
  const packages=await measureAll(dir);need(packages.every(p=>p.sourceScope===BASELINE_SCOPE&&p.sourceCommit===null&&p.pages.length===16),'Require verified Stage 24 local packages');
  const body={schemaVersion:'1.0.0',policyVersion:POLICY,referenceCommit:BASELINE_REF,sourceKind:'verified-local-stage24-packages',packages};console.log('// Frozen Stage 24 local package baseline; do not rewrite.\nconst BASELINE='+JSON.stringify({...body,sha256:digest(JSON.stringify(body))})+';\nexport { BASELINE };');return;
 }
 const {validateBaseline,createReport}=await import('../performance/engine.js');await validateBaseline();await validateBaseline({version:"performance-capacity-v2"});await validateBaseline({version:"performance-capacity-v3"});await validateBaseline({version:"performance-capacity-v4"});await validateBaseline({version:"performance-capacity-v5"});await validateBaseline({version:"performance-capacity-v6"});await validateBaseline({version:"performance-capacity-v7"});await validateBaseline({version:"performance-capacity-v8"});await validateBaseline({version:"performance-capacity-v9"});await validateBaseline({version:"performance-capacity-v10"});await validateBaseline({version:"performance-capacity-v11"});await validateBaseline({version:"performance-capacity-v12"});await validateBaseline({version:"performance-capacity-v13"});await validateBaseline({version:"performance-capacity-v14"});await validateBaseline({version:"performance-capacity-v15"});await validateBaseline({version:"performance-capacity-v16"});await validateBaseline({version:"performance-capacity-v17"});await validateBaseline({version:"performance-capacity-v18"});await validateBaseline({version:"performance-capacity-v19"});await validateBaseline({version:"performance-capacity-v20"});await validateBaseline({version:"performance-capacity-v21"});
 if(op==='--verify-policy'&&!dir){console.log('Performance budget policy and immutable Stage 24–46 package baselines verified');return}
 if(op==='--collect'&&dir){
  const packages=await measureAll(dir);
  if(process.env.GITHUB_ACTIONS==='true')need(process.env.GITHUB_REPOSITORY==='lok274/global-economy-explorer'&&packages.every(p=>p.sourceCommit===process.env.GITHUB_SHA),'Package Git provenance does not match current CI checkout');
  const report=await createReport(packages,await workloads());console.log(JSON.stringify(report,null,2));if(report.budgetStatus==='fail')process.exitCode=1;return;
 }
 throw Error('Use --verify-policy | --freeze-baseline ROOT | --collect ROOT');
}
if(require.main===module)main().catch(e=>{console.error('Performance analysis rejected: '+e.message);process.exitCode=1});
module.exports={measureManifest,measurePackage,measureAll,workloads,percentile};
