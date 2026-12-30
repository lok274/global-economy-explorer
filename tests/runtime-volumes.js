// Small real Git history and independent byte-level volume boundary cases.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {execFileSync}=require('node:child_process');
const {runtimeId}=require('../scripts/release-management');
const delta=require('../scripts/runtime-delta');
const {verifyHistory}=require('../scripts/security-framework');
const {gitRecords}=require('../scripts/change-management');
const volumes=require('../scripts/runtime-volumes');
const DIR='scripts/runtime-volumes/',first=DIR+'000001.txt',second=DIR+'000002.txt';
const record=n=>{
 const members=new Map([['app/core/bootstrap.js',Buffer.from('export const generation='+n+';\n')],['app/shared.js',Buffer.from('export const shared=true;\n')]]);
 const dir='runtime/asset-'+runtimeId(members)+'/';
 return new Map([...members].map(([k,v])=>[dir+k,v]));
};
function boundaries(){
 const size=16*1024*1024;
 assert.equal(volumes.BYTES,size);
 const last=Buffer.from('{"last":true}\n');
 for(const gap of [0,1,last.length-1,last.length,last.length+1]){
  const bytes=Buffer.alloc(size-gap,32);
  bytes[bytes.length-1]=10;
  const files=new Map([[first,bytes]]);
  const parts=volumes.plan(bytes.length,last);
  for(const part of parts){
   const original=files.get(part.file)||Buffer.alloc(0);
   assert.equal(original.length,part.offset);
   files.set(part.file,Buffer.concat([original,part.bytes]));
  }
  assert.equal(files.size,gap<last.length?2:1);
  const rows=[];
  assert.equal(volumes.readRecords([...files.keys()],k=>files.get(k),b=>rows.push(b)),bytes.length+last.length);
  assert.deepEqual(rows,[bytes,last]);
 }
 assert.throws(()=>volumes.plan(0,Buffer.alloc(size+1)),/volume/);
 assert.throws(()=>volumes.readRecords([first],()=>Buffer.alloc(size,65),()=>{}),/volume/);
 assert.equal(delta.checkSourceCount(30000),0);
 assert.throws(()=>delta.checkSourceCount(30001),/source runtime file limit/);
 assert.equal(delta.isArchive(first),true);assert.equal(delta.isArchive('scripts/runtime-volumes.js'),false);
 const fixed={legacyFiles:29959,standaloneFiles:7};
 const {MAX_TOTAL}=require('../recovery/policy.js');
 const bound=delta.snapshotBound(fixed,360004528+274073,MAX_TOTAL);
 assert.equal(bound.maxVolumeFiles,19);assert.equal(bound.minFreeFiles,15);
 assert.equal(delta.snapshotBound(fixed,1,1+size).maxVolumeFiles,1);
 assert.equal(delta.snapshotBound(fixed,1,2+size).maxVolumeFiles,2);
 assert.throws(()=>delta.snapshotBound(fixed,1000,999),/capacity/);
}
function exercise(){
 boundaries();
 const base=fs.mkdtempSync(path.join(os.tmpdir(),'gee-stream-'));
 const file=p=>path.join(base,p),read=p=>fs.readFileSync(file(p)),put=(p,b)=>fs.writeFileSync(file(p),b);
 const git=(...args)=>execFileSync('git',['-c','core.autocrlf=false','-c','core.hooksPath=/dev/null','-c','commit.gpgsign=false','-c','user.name=Fixture','-c','user.email=test@example.invalid',...args],{cwd:base,encoding:'utf8',windowsHide:true}).trim();
 const commit=message=>{git('add','--','.gitignore','scripts/');git('commit','-qm',message);return git('rev-parse','HEAD')};
 const cat=()=>delta.catalog(base);
 try{
  git('init','-q');put('.gitignore','# fixture\n');
  const expected=new Map();
  let prior,checkpoint,original;
  for(let n=1;n<=40;n++){
   const current=cat(),next=record(n);
   for(const [k,b] of next)expected.set(k,b);
   const preview=[1,2,35,40].includes(n)?delta.planAppend(current,next):null;
   if(preview){
    assert.equal(cat().generations,n-1);
    assert.equal(preview.newSourceFiles,n===1?1:0);
    assert.equal(preview.generation,n);
   }
   const written=delta.append(current,next);
   if(preview)assert.deepEqual(written,preview);
   if(n===1){
    assert.equal(cat().names.length,1);
    prior=commit('first generation');
    original=read(cat().names[0]);
    checkpoint=cat();
   }
  }
  const c=cat();
  assert.equal(c.names.length,1,'forty releases should use a single physical file');
  assert.equal(c.generations,40);
  assert.deepEqual(c.names,[first]);
  assert.equal(c.objects.size,41);
  const all=read(first),ignore=read('.gitignore');
  assert(all.subarray(0,original.length).equals(original));
  assert.equal(all.toString().trimEnd().split('\n').length,40);
  assert.deepEqual(delta.verifyTree(c),expected);
  const current=commit('append 39 generations');
  assert(verifyHistory(prior,{base}));
  assert(gitRecords(prior,current,{cwd:base}).some(r=>r.path===first&&r.status==='M'));
  const snapshot=new Map([[first,all],['.gitignore',ignore]]);
  assert.deepEqual(delta.resolve(delta.catalog(undefined,snapshot)),expected);
  const inventory=[...expected].map(([p,b])=>({path:p,bytes:b.length,sha256:delta.sha(b)}));
  const source=Array.from({length:29999},(_,i)=>({path:'runtime/legacy/'+i+'.js'}));
  const stats=delta.verifyInventory(c,source.concat(inventory));
  assert.equal(stats.sourceFiles,30000);assert.equal(stats.sourceHeadroom,0);
  assert.equal(stats.generations,40);assert.equal(stats.volumeFiles,1);
  assert.throws(()=>delta.verifyInventory(c,source.concat({path:'runtime/legacy/over.js'})),/source runtime file limit/);
  assert.throws(()=>delta.append(checkpoint,record(41)),/stale|unlinked/);
  assert.throws(()=>delta.append(c,record(1)),/existing runtime/);
  assert.throws(()=>delta.append(c,new Map([['runtime/asset-'+'a'.repeat(24)+'/../bad.js',Buffer.from('bad')]])),/invalid runtime path/);
  assert(read(first).equals(all)&&read('.gitignore').equals(ignore));
  delta.append(c,new Map());
  assert(read(first).equals(all)&&read('.gitignore').equals(ignore));
  for(const bad of [Buffer.alloc(0),all.subarray(0,-1),original,Buffer.concat([all,original]),Buffer.concat([all,Buffer.from('\n')])]){
   assert.throws(()=>delta.catalog(undefined,new Map([[first,bad],['.gitignore',ignore]])));
  }
  const edited=Buffer.from(all);edited[15]^=1;
  assert.throws(()=>delta.catalog(undefined,new Map([[first,edited],['.gitignore',ignore]])));
  assert.throws(()=>delta.catalog(undefined,new Map([['.gitignore',ignore]])));
  for(const p of [second,DIR+'000000.txt',DIR+'other.txt',DIR+'extra/000001.txt'])
   assert.throws(()=>delta.catalog(undefined,new Map([[p,all],['.gitignore',ignore]])),/volume/);
  assert.throws(()=>delta.catalog(undefined,new Map([[first,all],[second,original],['.gitignore',ignore]])),/volume/);
  // A different, internally consistent archive still cannot rewrite the committed prefix.
  // Use a clean source checkout without the previously generated test files.
  for(const p of expected.keys())fs.unlinkSync(file(p));
  const replacement=delta.encode({prior:delta.BASE,external:new Map(),objects:new Map()},record(999),new Map());
  const name=delta.recordName(1,replacement),dir=[...record(999).keys()][0].split('/').slice(0,2).join('/')+'/';
  put(first,replacement);put('.gitignore',delta.rules(name,[dir]));
  assert.deepEqual(delta.resolve(cat()),record(999));
  const rewritten=commit('replace with another valid archive');
  assert.equal(git('status','--porcelain'),'');
  assert.throws(()=>verifyHistory(current,{base}),/volume/);
  assert.throws(()=>gitRecords(current,rewritten,{cwd:base}),/volume/);
  put(first,Buffer.concat([edited,original]));commit('alter a previous byte and grow');
  assert.throws(()=>verifyHistory(current,{base}),/volume/);
  fs.unlinkSync(file(first));git('add','-u');git('commit','-qm','remove volume');
  assert.throws(()=>verifyHistory(current,{base}),/volume/);
  console.log('Runtime archive checks passed for 40 generations, exact replay, 30,000 and 30,001 files and Git history protection.');
 }finally{fs.rmSync(base,{recursive:true,force:true})}
}
module.exports=exercise;
if(require.main===module)exercise();
