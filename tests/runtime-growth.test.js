const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),{execFileSync}=require('node:child_process');
const {root,read,reachableModuleGraph}=require('../scripts/site-manifest');
const {SCOPE_FILE,PAGE_SCOPE_MODULE,validScope,readPageScope,normalizePageScope,bindPageScope,projectRuntimeFile,verifyScopeBinding}=require('../scripts/runtime-scope');
const {runtimeId}=require('../scripts/release-management');
const a='scope-0123456789abcdef',b='scope-fedcba9876543210',base='<html lang="zh-HK"><head></head><body>Example</body></html>';
const literal=s=>Buffer.from('const ACCEPTANCE_RELEASE_ID = "'+s+'";\nexport { ACCEPTANCE_RELEASE_ID };\n');
(async()=>{
 const {PAGES,PAGE_MAIN}=await import('../release/policy.js');
 const {ACCEPTANCE_RELEASE_ID:scope}=await import('../data/acceptance-release.js');
 assert.ok(validScope(scope));assert.ok(!validScope(a+'\n'));assert.ok(!validScope(null));
 assert.equal(normalizePageScope(bindPageScope(base,a)),base);
 assert.equal(normalizePageScope(bindPageScope(base,b)),base);
 assert.notEqual(bindPageScope(base,a),bindPageScope(base,b));
 assert.equal(bindPageScope(bindPageScope(base,a),b),bindPageScope(base,b));
 assert.equal(readPageScope(base),null);assert.equal(readPageScope(bindPageScope(base,a)),a);
 for(const bad of ['<html data-release-scope="'+a+'" data-release-scope="'+b+'"></html>','<html DATA-RELEASE-SCOPE="'+a+'"></html>','<html data-release-scope="invalid"></html>','<html><body data-release-scope="'+a+'"></body></html>','<html data-release-scope></html>','<html><html></html>']){
  assert.throws(()=>readPageScope(bad),/Runtime scope/);
 }
 assert.throws(()=>bindPageScope(base,'invalid'),/invalid acceptance scope/);
 const hostModule=Buffer.from('export const example=1;\n');
 function closure(s,actual=hostModule){return new Map([[SCOPE_FILE,projectRuntimeFile(SCOPE_FILE,literal(s))],['main.js',projectRuntimeFile('main.js',actual)]])}
 assert.deepEqual(projectRuntimeFile(SCOPE_FILE,literal(a)),PAGE_SCOPE_MODULE);
 assert.deepEqual(projectRuntimeFile(SCOPE_FILE,literal(b)),PAGE_SCOPE_MODULE);
 assert.equal(runtimeId(closure(a)),runtimeId(closure(b)),'scope-only change must reuse identical runtime');
 assert.notEqual(runtimeId(closure(a)),runtimeId(closure(a,Buffer.from('export const example=2;\n'))),'actual runtime change must invalidate runtime ID');
 assert.notEqual(runtimeId(new Map([[SCOPE_FILE,literal(a)]])),runtimeId(new Map([[SCOPE_FILE,literal(b)]])),'old literal roots remain distinct');
 const bound={bound:true,primary:true},legacy={bound:false,primary:true};
 verifyScopeBinding(bindPageScope(base,a),a,PAGE_SCOPE_MODULE,literal(a),bound);
 verifyScopeBinding(bindPageScope(base,b),b,PAGE_SCOPE_MODULE,literal(b),bound);
 verifyScopeBinding(base,a,literal(a),literal(a),legacy);
 for(const test of [
  ()=>verifyScopeBinding(bindPageScope(base,b),a,PAGE_SCOPE_MODULE,literal(a),bound),
  ()=>verifyScopeBinding(base,a,PAGE_SCOPE_MODULE,literal(a),bound),
  ()=>verifyScopeBinding(bindPageScope(base,a),a,literal(a),literal(a),bound),
  ()=>verifyScopeBinding(bindPageScope(base,a),a,undefined,literal(a),bound),
  ()=>verifyScopeBinding(base,a,PAGE_SCOPE_MODULE,literal(a),legacy),
  ()=>verifyScopeBinding(bindPageScope(base,a),a,literal(a),literal(a),legacy),
  ()=>verifyScopeBinding(base,b,literal(a),literal(b),legacy),
 ])assert.throws(test,/Runtime scope/);
 // Execute the exact projected ESM module in isolated document contexts.
 async function evaluate(value){
  const dataset={releaseScope:value},ctx=vm.createContext({document:{documentElement:{dataset}}});
  const mod=new vm.SourceTextModule(PAGE_SCOPE_MODULE.toString('utf8'),{context:ctx});
  await mod.link(()=>{throw Error('Unexpected dependency')});await mod.evaluate();
  return {dataset,namespace:mod.namespace};
 }
 const first=await evaluate(a),second=await evaluate(b);assert.equal(first.namespace.ACCEPTANCE_RELEASE_ID,a);assert.equal(second.namespace.ACCEPTANCE_RELEASE_ID,b);
 first.dataset.releaseScope=b;assert.equal(first.namespace.ACCEPTANCE_RELEASE_ID,a,'module pins the original page scope once evaluated');
 for(const invalid of [undefined,'',a+'\n','scope-no','https://example.invalid/'])await assert.rejects(()=>evaluate(invalid),/Scope/);
 let consumers=0;
 for(const page of PAGES){
  const html=read(page);assert.equal(readPageScope(html),scope,page+' page binding');
  const entry=html.match(/src="\.\/(runtime\/[a-z0-9-]+\/[A-Za-z0-9_.\/-]+\.js)"/g).map(x=>x.slice(7,-1)).find(x=>x.endsWith('/'+PAGE_MAIN[page]));
  assert.ok(entry,page+' entry');
  const prefix=entry.slice(0,-PAGE_MAIN[page].length),files=reachableModuleGraph(PAGE_MAIN[page]);
  if(files.includes(SCOPE_FILE)){consumers++;assert.deepEqual(fs.readFileSync(path.join(root,prefix,SCOPE_FILE)),PAGE_SCOPE_MODULE);}
  verifyScopeBinding(html,scope,files.includes(SCOPE_FILE)?PAGE_SCOPE_MODULE:undefined,fs.readFileSync(path.join(root,SCOPE_FILE)),{bound:true,primary:page==='index.html'});
 }
 assert.ok(consumers>0);
 const plan=JSON.parse(execFileSync(process.execPath,['scripts/runtime-release.js','--plan'],{cwd:root,encoding:'utf8',timeout:120000}).trim().split('\n').at(-1));
 assert.deepEqual(plan,{newRoots:0,newFiles:0,newBytes:0,updatedPages:0,reusedRoots:PAGES.length});
 console.log('Runtime growth: full page scope binding, '+consumers+' consumers, projected module execution, legacy compatibility, malformed scope rejection, stable runtime ID and zero-growth clean plan verified.');
})().catch(e=>{console.error(e);process.exitCode=1});
