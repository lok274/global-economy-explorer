// The performance console must keep the original versioned measurements and budgets.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {pathToFileURL}=require('node:url');
const {moduleGraph,reachableModuleGraph,read}=require('../scripts/site-manifest');
const {createHash}=require('node:crypto');
const sha=o=>createHash('sha256').update(JSON.stringify(o)).digest('hex');
const version=i=>'performance-capacity-v'+i;
async function withoutHistory(initial,frozen,workloads){
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'gese-performance-'));
 try{
  fs.writeFileSync(path.join(tmp,'package.json'),'{"type":"module"}');
  for(const file of initial){
   const output=path.join(tmp,file);
   fs.mkdirSync(path.dirname(output),{recursive:true});
   fs.writeFileSync(output,read(file));
  }
  const offline=await import(pathToFileURL(path.join(tmp,'performance/engine.js')).href);
  for(const v of [20,21,42])assert.deepEqual(await offline.validateBaseline({version:version(v)}),frozen[Math.min(v,21)-1]);
  const current=await offline.createReport(frozen[20].packages,workloads);
  await assert.rejects(()=>offline.validateBaseline({version:version(19)}),/無法載入歷史基線/);
  await assert.rejects(()=>offline.validateBaseline({version:version(43)}),/未知效能政策/);
  assert.deepEqual(await offline.validateReport(current),current);
 }finally{fs.rmSync(tmp,{recursive:true,force:true})}
}
async function exercise(){
 const entry='performance/console.js',initial=moduleGraph(entry),full=reachableModuleGraph(entry);
 const length=files=>[...files,'app/core/archive-entry.js'].reduce((n,p)=>n+Buffer.byteLength(read(p)),0);
 assert.ok(!initial.some(p=>/^performance\/baseline(?:-v\d+)?\.js$/.test(p)),'Startup follows the immutable baseline chain');
 assert.ok(initial.includes('performance/current-measurements.js'));
 assert.ok(!initial.includes('performance/historical-measurements.js'));
 assert.ok(full.includes('performance/historical-measurements.js'));
 assert.ok(!full.some(p=>p.startsWith('incidents/')));
 assert.ok(length(initial)<length(full)&&length(full)<115581);
 const engine=await import('../performance/engine.js');
 const {sources,groups,verify}=require('../scripts/performance-baselines');
 const frozen=await verify();
 assert.equal(frozen.length,21);
 for(const [i,b] of frozen.entries()){
  const {sha256,...body}=b;
  assert.equal(b.policyVersion,version(i+1));
  assert.equal(sha(body),sha256);
  const original=await import('../'+sources[i]);
  assert.deepEqual(Object.values(original),[b]);
 }
 const {scopeFiles}=require('../scripts/acceptance-release');
 const scope=new Set(scopeFiles());
 for(const name of [...sources,'scripts/performance-baselines.js','tests/performance-baselines.js',...full])
  assert.ok(scope.has(name),name+' missing from acceptance inputs');
 for(let v=1;v<=42;v++){
  const expected=frozen[Math.min(v,21)-1];
  const result=await engine.validateBaseline({version:version(v)});
  assert.deepEqual(result,expected);
  assert.equal(JSON.stringify(result),JSON.stringify(expected));
 }
 // Even if the derived data and its embedded checksum are both replaced,
 // compare with the immutable digests independently pinned by the reader.
 const {CURRENT}=await import('../performance/current-measurements.js');
 const {HISTORY}=await import('../performance/historical-measurements.js');
 for(const [v,table] of [[1,HISTORY],[19,HISTORY],[20,CURRENT],[21,CURRENT]]){
  const record=table.records.find(b=>b.policyVersion===version(v));
  const {sha256,...body}=structuredClone(frozen[v-1]);
  const size=record.packages[0].capacity[10];
  try{
   body.packages[0].capacity.uniqueContentBytes=record.packages[0].capacity[10]=size+1;
   record.sha256=sha(body);
   await assert.rejects(()=>engine.validateBaseline({version:version(v)}),/SHA-256/);
   if(v>=20)await assert.rejects(()=>engine.validateBaseline({version:engine.CURRENT_POLICY}),/SHA-256/);
   else assert.deepEqual(await engine.validateBaseline({version:engine.CURRENT_POLICY}),frozen[20]);
  }finally{record.sha256=sha256;record.packages[0].capacity[10]=size}
 }
 const index=await require('../scripts/change-management').generateIndex();
 for(const source of sources)assert.ok(index.files.some(([file,,pages])=>file===source&&pages.includes('performance.html')),source);
 for(const {file,inputs} of groups)assert.deepEqual(index.edges.find(([p])=>p===file)[1],inputs.slice().sort());
 for(const bad of [version(0),version(43),'performance-capacity-v01',[version(42)],'../baseline.js'])
  await assert.rejects(()=>engine.validateBaseline({version:bad}),/未知效能政策/);
 const w=await require('../scripts/performance-management').workloads();
 await withoutHistory(initial,frozen,w);
 const packages=frozen[20].packages;
 for(let v=1;v<=42;v++){
  const input=v===1?frozen[1].packages:packages;
  const result=await engine.createReport(input,w,{version:version(v)});
  assert.equal(result.baselineSha256,frozen[Math.min(v,21)-1].sha256);
  assert.deepEqual(await engine.readReport(new Blob([JSON.stringify(result)])),result);
  const forged=structuredClone(result);
  forged.checks[0].limit++;
  const {reportSha256,...body}=forged;
  forged.reportSha256=sha(body);
  await assert.rejects(()=>engine.validateReport(forged),/不一致/);
 }
 const baseline=await engine.validateBaseline({version:engine.CURRENT_POLICY});
 const checks=engine.comparePackages(packages,baseline,engine.CURRENT_POLICY);
 for(const env of ['production','preview','development']){
  const find=metric=>checks.find(c=>c.environment===env&&c.page==='performance.html'&&c.metric===metric);
  for(const metric of ['initialJsBytes','reachableJsBytes']){
   assert.equal(find(metric).limit,115604);
   const test=structuredClone(packages);
   const page=test.find(p=>p.environment===env).pages.find(x=>x.page==='performance.html');
   for(const [value,status] of [[115604,'pass'],[115605,'fail']]){
    page[metric]=value;
    const measured=engine.comparePackages(test,baseline,engine.CURRENT_POLICY);
    assert.equal(measured.find(c=>c.environment===env&&c.page===page.page&&c.metric===metric).status,status);
   }
  }
 }
 console.log('Verified 21 frozen baselines, 42 report policies, rejected resealed changes and checked inclusive performance limits. Startup '+length(initial)+' bytes, reachable '+length(full)+' bytes.');
}
module.exports={exercise};
if(require.main===module)exercise().catch(e=>{console.error(e);process.exitCode=1});
