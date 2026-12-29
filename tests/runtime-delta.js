const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {createHash}=require('node:crypto');
const delta=require('../scripts/runtime-delta'),{runtimeId}=require('../scripts/release-management');
const {isImmutable}=require('../scripts/security-framework');
module.exports=function testDeltas(){
 const base=fs.mkdtempSync(path.join(os.tmpdir(),'gee-delta-'));
 const ignore=path.join(base,'.gitignore');
 const file='app/core/bootstrap.js',shared='data/shared.js',value=Buffer.from('export const n=1;\n');
 const old='runtime/asset-'+'0'.repeat(24)+'/'+shared;
 const index=new Map([[createHash('sha1').update('blob '+value.length+'\0').update(value).digest('hex'),old]]);
 const put=(rel,b)=>{const f=path.join(base,rel);fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,b)};
 function generation(body){
  const members=new Map([[file,Buffer.from(body)],[shared,value],['data/repeat.js',Buffer.from('export const item=2;\n')]]);
  const dir='runtime/asset-'+runtimeId(members)+'/';
  const entries=new Map([...members].map(([p,b])=>[dir+p,b]));
  const c=delta.catalog(base),raw=delta.encode(c,entries,index);
  assert.deepEqual(delta.encode(c,new Map([...entries].reverse()),index),raw);
  const name=delta.packName(c.names.length+1,raw);
  assert.ok(isImmutable(name));
  put(name,raw);fs.appendFileSync(ignore,delta.rules(name,[dir]));
  return {dir,raw,name,entries};
 }
 try{
  put('.gitignore','');put(old,value);
  const a=generation('export const version=1;\n'),b=generation('export const version=2;\n');
  assert.equal(JSON.parse(a.raw).added.length,2);
  assert.equal(JSON.parse(b.raw).added.length,1);
  const c=delta.catalog(base);
  assert.equal(c.paths.size,6);
  assert.equal(c.objects.size,3);
  assert.equal(c.external.size,1);
  const snapshot=new Map([['.gitignore',fs.readFileSync(ignore)],[a.name,a.raw],[b.name,b.raw],[old,value]]);
  assert.deepEqual(delta.resolve(delta.catalog(undefined,snapshot)),new Map([...a.entries,...b.entries]));
  snapshot.delete(old);
  assert.throws(()=>delta.resolve(delta.catalog(undefined,snapshot)),/snapshot member/);
  assert.deepEqual(delta.verifyTree(c,true),new Map([...a.entries,...b.entries]));
  assert.equal(delta.verifyTree(c).size,6);
  const first=a.dir+file;
  put(first,'broken');assert.throws(()=>delta.verifyTree(c,true),/immutable projection/);
  assert.equal(fs.readFileSync(path.join(base,first),'utf8'),'broken');
  fs.unlinkSync(path.join(base,first));assert.throws(()=>delta.verifyTree(c),/ENOENT/);
  delta.verifyTree(c,true);
  assert.deepEqual(fs.readFileSync(path.join(base,first)),a.entries.get(first));
  put(old,'invalid');assert.throws(()=>delta.resolve(c),/base digest/);put(old,value);
  put(a.name,Buffer.concat([a.raw,Buffer.from(' ')]));assert.throws(()=>delta.catalog(base),/pack digest/);put(a.name,a.raw);
  fs.unlinkSync(path.join(base,a.name));assert.throws(()=>delta.catalog(base),/sequence/);put(a.name,a.raw);
  const original=fs.readFileSync(ignore,'utf8');
  function invalid(edit,pattern){
   const spec=JSON.parse(b.raw);edit(spec);
   const bytes=Buffer.from(JSON.stringify(spec)+'\n'),name=delta.packName(2,bytes);
   fs.unlinkSync(path.join(base,b.name));put(name,bytes);put('.gitignore',original.replace(b.name,name));
   assert.throws(()=>delta.resolve(delta.catalog(base)),pattern);
   fs.unlinkSync(path.join(base,name));put(b.name,b.raw);put('.gitignore',original);
  }
  invalid(s=>s.parent='f'.repeat(64),/unlinked/);
  invalid(s=>s.entries[0][0]=b.dir+'../escape.js',/invalid runtime path/);
  invalid(s=>s.entries[0][0]=a.dir+file,/duplicate/);
  invalid(s=>s.entries[0][1]++,/mismatch/);
  invalid(s=>s.added=[],/missing/);
  invalid(s=>s.added[0][1]=33*1024*1024,/invalid object/);
  invalid(s=>s.added[0][2]+='AAAA',/encoding|digest/);
  invalid(s=>s.entries[1][0]=b.dir+'data/aaa.js',/root identity/);
  const unsafe=generation('export const unsafe="'+'gh'+'p_'+'x'.repeat(38)+'";\n');
  assert.throws(()=>delta.verifyTree(delta.catalog(base),true),/unsafe decoded/);
  assert.ok(!fs.existsSync(path.join(base,unsafe.dir)));
  assert.throws(()=>delta.verifyInventory(c,Array(29999).fill({path:old})),/source runtime file limit/);
  assert.throws(()=>delta.verifyInventory(c,[],true),/base inventory/);
  assert.throws(()=>delta.restore(base),/new directory/);
  console.log('Delta runtime: two generations, exact URL replay, legacy reuse, loss, corruption, path escape, decoded scan and capacity checks passed.');
 }finally{fs.rmSync(base,{recursive:true,force:true})}
};
if(require.main===module)module.exports();
