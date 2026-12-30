const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),{execFileSync}=require('node:child_process');
const {root,read,reachableModuleGraph,RUNTIME_PAGES,entryPattern,stylesheetPattern,sourceBootstrap,normalizeRuntimeSource,htmlEntries}=require('../scripts/site-manifest');
const {SCOPE_FILE,PAGE_SCOPE_MODULE,validScope,readPageScope,normalizePageScope,bindPageScope,projectRuntimeFile,verifyScopeBinding}=require('../scripts/runtime-scope');
const {runtimeId}=require('../scripts/release-management');
const a='scope-0123456789abcdef',b='scope-fedcba9876543210',base='<html lang="zh-HK"><head></head><body>Example</body></html>';
const literal=s=>Buffer.from('const ACCEPTANCE_RELEASE_ID = "'+s+'";\nexport { ACCEPTANCE_RELEASE_ID };\n');
(async()=>{
 require('./runtime-delta')();
 require('./runtime-volumes')();
 const {PAGES,PAGE_MAIN}=await import('../release/policy.js');

 // Stage 75: the single build registry must not silently narrow independent
 // release or security coverage. Test exact canonical and legacy path handling.
 const securityPages=require('../scripts/security-framework').PAGES;
 assert.ok(Object.isFrozen(RUNTIME_PAGES)&&RUNTIME_PAGES.every(Object.isFrozen));
 assert.equal(new Set(RUNTIME_PAGES.map(p=>p.html)).size,RUNTIME_PAGES.length);
 assert.equal(new Set(RUNTIME_PAGES.map(p=>p.kind)).size,RUNTIME_PAGES.length);
 assert.deepEqual(RUNTIME_PAGES.map(p=>p.html).sort(),[...PAGES].sort());
 assert.deepEqual(RUNTIME_PAGES.map(p=>p.html).sort(),[...securityPages].sort());
 for(const page of RUNTIME_PAGES){
  assert.equal(page.main,PAGE_MAIN[page.html]);
  const current='runtime/'+page.kind+'-'+'a'.repeat(24)+'/'+page.main,source='src="./'+page.main+'"',versioned='src="./'+current+'"';
  assert.equal(sourceBootstrap(current),page.main);
  assert.equal(sourceBootstrap(page.main),page.main);
  assert.deepEqual(source.match(entryPattern(page)),[source]);
  assert.deepEqual(versioned.match(entryPattern(page,{versionedOnly:true})),[versioned]);
  assert.equal(normalizeRuntimeSource(page.html,versioned),source);
  assert.equal(normalizeRuntimeSource(page.html,source),source);
  assert.equal(normalizeRuntimeSource('unrelated.html',versioned),versioned);
  for(const bad of ['runtime/other-'+'a'.repeat(24)+'/'+page.main,'runtime/'+page.kind+'-'+'a'.repeat(23)+'/'+page.main,current+'.extra']){
   assert.equal(sourceBootstrap(bad),bad);
   assert.equal(normalizeRuntimeSource(page.html,'src="./'+bad+'"'),'src="./'+bad+'"');
  }
  const actual=read(page.html),normalized=normalizeRuntimeSource(page.html,actual);
  assert.equal(actual.match(entryPattern(page)).length,1);
  assert.equal(normalizeRuntimeSource(page.html,normalized),normalized);
  assert.equal(htmlEntries(actual).filter(e=>e.role==='bootstrap'&&e.type==='module')[0].file,page.main);
  if(page.stylesheet){
   const versioned='href="./runtime/review-'+'b'.repeat(24)+'/wdi-review.css"';
   assert.equal(normalized.match(stylesheetPattern(page)).length,1);
   assert.equal(normalizeRuntimeSource(page.html,versioned),'href="wdi-review.css"');
   assert.equal(normalizeRuntimeSource(page.html,'href="./wdi-review.css"'),'href="wdi-review.css"');
   assert.equal(normalizeRuntimeSource(page.html,'href="./runtime/other-'+'b'.repeat(24)+'/wdi-review.css"'),'href="./runtime/other-'+'b'.repeat(24)+'/wdi-review.css"');
  }
 }
 const old='runtime/scope-'+'c'.repeat(16)+'/app/core/bootstrap.js';
 assert.equal(sourceBootstrap(old),'app/core/bootstrap.js');
 assert.equal(normalizeRuntimeSource('index.html','src="./'+old+'"'),'src="./app/core/bootstrap.js"');
 assert.equal(normalizeRuntimeSource('wdi-review.html','src="./'+old+'"'),'src="./'+old+'"');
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
 // Stages 157 and 170: project only the browser copy in the WDI closure.
 const angleFile='data/research-angles.js',angleSource=fs.readFileSync(path.join(root,angleFile));
 const projectAngles=bytes=>projectRuntimeFile(angleFile,bytes,'review');
 const compact=projectAngles(angleSource);
 assert.ok(compact.length<angleSource.length);
 assert.deepEqual(projectAngles(angleSource),compact);
 assert.deepEqual(projectRuntimeFile(angleFile,angleSource,'asset'),compact);
 assert.equal(projectRuntimeFile('data/other.js',angleSource,'review'),angleSource);
 const file='data/catalog.js',src=fs.readFileSync(path.join(root,file));
 const packed=projectRuntimeFile(file,src,'review');
 assert.ok(src.length-packed.length>6000);
 assert.deepEqual(projectRuntimeFile(file,src,'asset'),packed);
 assert.deepEqual(projectRuntimeFile(file,src,'governance'),packed);
 assert.equal(projectRuntimeFile(file,src,'metadata'),src);
 assert.throws(()=>projectRuntimeFile(file,angleSource,'review'),/incomplete/);
 assert.throws(()=>projectRuntimeFile(file,Buffer.from(src.toString().replace('"gdp_nominal": {','"gdp_nominal": {}, "gdp_nominal": {')),'asset'),/canonical/);
 const govFile='data/governance-index.js',govSource=fs.readFileSync(path.join(root,govFile));
 const govPacked=projectRuntimeFile(govFile,govSource,'governance');
 assert.ok(govPacked.length<govSource.length);
 assert.equal(projectRuntimeFile(govFile,govSource,'asset'),govSource);
 assert.throws(()=>projectRuntimeFile(govFile,Buffer.from('const GOVERNANCE_INDEX = {"a":1,"a":2};\n'),'governance'),/canonical/);
 const originalGovernance=await import('../'+govFile);
 // Preserve nonstandard paths rather than guessing a canonical file name.
 const custom=structuredClone(originalGovernance.GOVERNANCE_INDEX);
 if(custom.releases.length){
  custom.releases[0].detail.path='data/governance/releases/custom.json';
  const fixture=Buffer.from('const GOVERNANCE_INDEX = '+JSON.stringify(custom,null,2)+';\nexport { GOVERNANCE_INDEX };\n');
  const encoded=projectRuntimeFile(govFile,fixture,'governance');
  const restored=await import('data:text/javascript;base64,'+encoded.toString('base64'));
  assert.deepEqual(restored.GOVERNANCE_INDEX,custom);
 }
 const unequal=structuredClone(originalGovernance.GOVERNANCE_INDEX);
 if(unequal.batches.length>1){
  unequal.batches[0].series.pop();
  const input=Buffer.from('const GOVERNANCE_INDEX = '+JSON.stringify(unequal,null,2)+';\nexport { GOVERNANCE_INDEX };\n');
  const output=projectRuntimeFile(govFile,input,'governance');
  const restored=await import('data:text/javascript;base64,'+output.toString('base64'));
  assert.deepEqual(restored.GOVERNANCE_INDEX,unequal);
 }
 const customEvents=structuredClone(originalGovernance.GOVERNANCE_INDEX);
 if(customEvents.events.length){
  customEvents.events[0].id='custom-event-id';
  const input=Buffer.from('const GOVERNANCE_INDEX = '+JSON.stringify(customEvents,null,2)+';\nexport { GOVERNANCE_INDEX };\n');
  const output=projectRuntimeFile(govFile,input,'governance');
  const restored=await import('data:text/javascript;base64,'+output.toString('base64'));
  assert.deepEqual(restored.GOVERNANCE_INDEX,customEvents);
 }
 // Preserve leading zero bytes and leave non-canonical digests alone.
 const digestCases=structuredClone(originalGovernance.GOVERNANCE_INDEX);
 if(digestCases.releases.length){
  digestCases.releases[0].snapshotSha256='00'.repeat(32);
  digestCases.releases[0].planSha256='AB'.repeat(32);
  const input=Buffer.from('const GOVERNANCE_INDEX = '+JSON.stringify(digestCases,null,2)+';\nexport { GOVERNANCE_INDEX };\n');
  const restored=await import('data:text/javascript;base64,'+projectRuntimeFile(govFile,input,'governance').toString('base64'));
  assert.deepEqual(restored.GOVERNANCE_INDEX,digestCases);
 }
 const otherRef=structuredClone(originalGovernance.GOVERNANCE_INDEX);
 if(otherRef.events.length){
  otherRef.events[0].id='0:external';
  otherRef.events[0].reference='0';
  const input=Buffer.from('const GOVERNANCE_INDEX = '+JSON.stringify(otherRef,null,2)+';\nexport { GOVERNANCE_INDEX };\n');
  const restored=await import('data:text/javascript;base64,'+projectRuntimeFile(govFile,input,'governance').toString('base64'));
  assert.deepEqual(restored.GOVERNANCE_INDEX,otherRef);
 }
 const catalog=await import('../data/catalog.js');let checkedCopies=0;
 const fixture=rows=>Buffer.from('const RESEARCH_ANGLE_CATALOG = '+rows+';\n');
 assert.throws(()=>projectAngles(fixture('[{"x":1,"x":2}]')),/canonical/);
 assert.throws(()=>projectAngles(fixture('[makeAngle()]')),SyntaxError);
 assert.throws(()=>projectAngles(Buffer.from('export default [];')),/unexpected angle/);
 const escaped=[{text:'空格   引號 "   \\ \n $&',list:[null,true,['[]','🌐']]}];
 assert.deepEqual(projectAngles(fixture(JSON.stringify(escaped,null,2))),fixture('[\n '+JSON.stringify(escaped[0])+'\n]'));
 const {RESEARCH_ANGLE_CATALOG:original}=await import('../data/research-angles.js');
 assert.equal(original.length,100);
 const plainRows=rows=>'[\n'+rows.map(row=>' '+JSON.stringify(row)).join(',\n')+'\n]';
 const projectedRows=rows=>projectAngles(fixture(JSON.stringify(rows,null,2)));
 const rows=Array.from({length:12},(_,i)=>({'field " with spaces':i,'nested fields':escaped}));
 const projected=projectedRows(rows);
 assert.ok(projected.length<fixture(plainRows(rows)).length);
 const projectedModule=new vm.SourceTextModule(projected+'export { RESEARCH_ANGLE_CATALOG };');
 await projectedModule.link(()=>{throw Error('Unexpected dependency')});
 await projectedModule.evaluate();
 assert.equal(JSON.stringify(projectedModule.namespace.RESEARCH_ANGLE_CATALOG),JSON.stringify(rows));
 // Even one missing, additional, renamed or reordered field rules out sharing.
 for(const last of [{}, {...rows[0],other:1}, {a:1,b:2}, Object.fromEntries(Object.entries(rows[0]).reverse()),null,[]]){
  const mixed=[...rows,last];
  assert.deepEqual(projectedRows(mixed),fixture(plainRows(mixed)));
 }
 assert.ok(projectedRows(original).length<fixture(plainRows(original)).length);
 let projectedCatalogs=0,consumers=0;
 const series=require('../scripts/series-runtime'),nativeFetch=globalThis.fetch;
 const allowed=new Set(),fetched=new Set();
 globalThis.fetch=async (url,options)=>{
  assert.ok(url.startsWith('./series/')&&allowed.has(url.slice(2)));
  assert.equal(options.credentials,'omit');assert.equal(options.redirect,'error');
  fetched.add(url.slice(2));
  return new Response(fs.readFileSync(path.join(root,url.slice(2))));
 };
 try{
 for(const page of PAGES){
  const html=read(page);assert.equal(readPageScope(html),scope,page+' page binding');
  const entry=html.match(/src="\.\/(runtime\/[a-z0-9-]+\/[A-Za-z0-9_.\/-]+\.js)"/g).map(x=>x.slice(7,-1)).find(x=>x.endsWith('/'+PAGE_MAIN[page]));
  assert.ok(entry,page+' entry');
  const prefix=entry.slice(0,-PAGE_MAIN[page].length),files=reachableModuleGraph(PAGE_MAIN[page]);
  const kind=series.kindFor(page),mapping=series.binding(html,kind);
  allowed.clear();fetched.clear();
  for(const [,p] of series.resources(mapping))allowed.add(p);
  globalThis.document={documentElement:{dataset:{series:html.match(/ data-series="([^"]+)"/)?.[1]}}};
  const expected=(name,legacy)=>{
   const spec=series.forKind(kind).find(s=>s.file===name);
   return spec?series.adapter(spec):legacy;
  };
  for(const spec of series.forKind(kind)){
   assert.ok(files.includes(spec.file));
   assert.deepEqual(fs.readFileSync(path.join(root,prefix,spec.file)),series.adapter(spec));
   const emitted=await import('../'+prefix+spec.file);
   assert.deepEqual({...emitted},series.values(spec));
   for(const key of spec.fields)assert.equal(Object.isFrozen(emitted[key]),Object.isFrozen(series.values(spec)[key]));
  }
  assert.deepEqual(fetched,allowed);
  if(page==='index.html'){
   const teaching='data/partitions/teaching/';
   for(const name of files.filter(f=>f.startsWith(teaching))){
    const source=fs.readFileSync(path.join(root,name));
    assert.deepEqual(fs.readFileSync(path.join(root,prefix,name)),projectRuntimeFile(name,source,'asset'));
    assert.deepEqual({...await import('../'+prefix+name)},{...await import('../'+name)});
   }
   for(const js of ['  const s=\`a\n  b\`;','  const s="a\\\n  b";']){
    const input=Buffer.from(js);
    assert.equal(projectRuntimeFile(teaching+'sample.js',input,'asset'),input);
   }
   for(const dataFile of ['data/evidence-registry.js','data/partitions/published/reported.js']){
    const source=fs.readFileSync(path.join(root,dataFile));
    const projected=projectRuntimeFile(dataFile,source,'asset');
    assert.deepEqual(fs.readFileSync(path.join(root,prefix,dataFile)),expected(dataFile,projected));
    assert.equal(JSON.stringify(await import('../'+prefix+dataFile)),JSON.stringify(await import('../'+dataFile)));
    assert.throws(()=>projectRuntimeFile(dataFile,Buffer.from('invalid'),'asset'),/publication module/);
   }
  }
  if(files.includes(file)){
   assert.deepEqual(fs.readFileSync(path.join(root,prefix,file)),expected(file,packed));
   const copy=await import('../'+prefix+file);
   assert.deepEqual({...copy},{...catalog});checkedCopies++;
  }
  if(page==='metadata.html'){
   const modules=files.filter(name=>name.startsWith('data/metadata/'));
   assert.ok(modules.length>0);
   for(const name of modules){
    const source=fs.readFileSync(path.join(root,name));
    const projected=projectRuntimeFile(name,source,'metadata');
    assert.ok(projected.length<source.length);
    assert.deepEqual(fs.readFileSync(path.join(root,prefix,name)),expected(name,projected));
    assert.equal(JSON.stringify(await import('../'+prefix+name)),JSON.stringify(await import('../'+name)));
    assert.throws(()=>projectRuntimeFile(name,Buffer.from('export const RECORDS = [{"a":1,"a":2}];\n'),'metadata'),/canonical/);
   }
  }
  if(page==='lineage.html'){
   const index='data/lineage-index.js';
   const source=fs.readFileSync(path.join(root,index));
   const projected=projectRuntimeFile(index,source,'lineage');
   assert.ok(projected.length<source.length);
   assert.deepEqual(fs.readFileSync(path.join(root,prefix,index)),expected(index,projected));
   assert.deepEqual((await import('../'+prefix+index)).LINEAGE_INDEX,(await import('../'+index)).LINEAGE_INDEX);
   assert.throws(()=>projectRuntimeFile(index,Buffer.from('const LINEAGE_INDEX = {"a":1,"a":2};\n'),'lineage'),/canonical/);
  }
  if(page==='security.html'){
   const manifest='data/security-integrity.js';
   const source=fs.readFileSync(path.join(root,manifest));
   const projected=projectRuntimeFile(manifest,source,'security');
   assert.ok(projected.length<source.length);
   assert.deepEqual(fs.readFileSync(path.join(root,prefix,manifest)),expected(manifest,projected));
   assert.equal(JSON.stringify(await import('../'+prefix+manifest)),JSON.stringify(await import('../'+manifest)));
   assert.throws(()=>projectRuntimeFile(manifest,Buffer.from('const SECURITY_INTEGRITY = {"a":1,"a":2};\n'),'security'),/canonical/);
  }
  if(page==='governance.html'){
   assert.deepEqual(fs.readFileSync(path.join(root,prefix,govFile)),expected(govFile,govPacked));
   assert.equal(JSON.stringify(await import('../'+prefix+govFile)),JSON.stringify(originalGovernance));
   const stateFile='data/publication-state.js';
   const {PUBLICATION_STATE,PUBLICATION_MAPPINGS}=await import('../'+stateFile);
   const batchState=await import('../'+prefix+stateFile);
   assert.throws(()=>projectRuntimeFile(stateFile,Buffer.from('invalid'),'governance'),/publication state/);
   assert.deepEqual({...batchState},{PUBLICATION_STATE,PUBLICATION_MAPPINGS});
   assert.ok(Object.isFrozen(batchState.PUBLICATION_STATE)&&Object.isFrozen(batchState.PUBLICATION_MAPPINGS));
   // Link the real consumer too. Importing leaves alone misses an absent
   // named export in the lazy queue and lineage dependency graph.
   const {readStaticCatalog}=await import('../'+prefix+'data/providers/static-catalog.js');
   assert.deepEqual(readStaticCatalog(),(await import('../data/providers/static-catalog.js')).readStaticCatalog());
   const {GOVERNANCE_SUMMARY:summary}=await import('../'+prefix+'data/governance/overview.js');
   const {overview,historySha256,publication:state}=summary;
   assert.deepEqual(state,PUBLICATION_STATE);
   const {GOVERNANCE_INDEX:index}=originalGovernance;
   assert.equal(historySha256,series.sha(JSON.stringify(index)));
   assert.deepEqual(overview.recentEvents,index.events.slice(0,6));
   assert.ok(!('releases' in overview)&&!('events' in overview));
   assert.equal(overview.localVerification.replayedTransactions,index.releases.length);
   for(const key of ['batches','submissions','counts','ledgerSha256','snapshotSha256','activeReleaseId'])assert.deepEqual(overview[key],index[key]);
   assert.ok(Object.isFrozen(summary));
  }
  if(files.includes(angleFile)){
   const version=fs.readFileSync(path.join(root,prefix,angleFile));
   assert.deepEqual(version,expected(angleFile,compact));
   {
    const {RESEARCH_ANGLE_CATALOG:actual}=await import('../'+prefix+angleFile);
    assert.deepEqual(actual,original,'All 100 angle records must round-trip in order');
    assert.equal(JSON.stringify(actual),JSON.stringify(original),'Preserve field order as well as values');
    projectedCatalogs++;
   }
  }
  if(files.includes(SCOPE_FILE)){consumers++;assert.deepEqual(fs.readFileSync(path.join(root,prefix,SCOPE_FILE)),PAGE_SCOPE_MODULE);}
  verifyScopeBinding(html,scope,files.includes(SCOPE_FILE)?PAGE_SCOPE_MODULE:undefined,fs.readFileSync(path.join(root,SCOPE_FILE)),{bound:true,primary:page==='index.html'});
 }
 }finally{globalThis.fetch=nativeFetch;delete globalThis.document}
 await require('./series-runtime')();
 assert.equal(checkedCopies,4);
 assert.equal(projectedCatalogs,4);
 assert.ok(consumers>0);
 // Stage 84: the consolidated runtime gate must fail closed before reading
 // scope or touching runtime assets, even in explicit generation modes.
 for(const flags of [[],['--plan'],['--write']]){
  execFileSync(process.execPath,['-e',`
   const assert=require('node:assert/strict'),cp=require('node:child_process'),path=require('node:path');
   const script=path.resolve('scripts/runtime-release.js');
   process.argv=[process.execPath,script,...${JSON.stringify(flags)}];
   const fault=new Error('Synthetic acceptance failure');let calls=0;
   cp.execFileSync=(exe,args,options)=>{
    calls++;assert.equal(exe,process.execPath);
    assert.deepEqual(args,[path.resolve('scripts/acceptance-release.js')]);
    assert.deepEqual(options,{cwd:process.cwd(),stdio:'inherit'});
    throw fault;
   };
   assert.throws(()=>require(script),error=>error===fault);
   assert.equal(calls,1);
  `],{cwd:root,stdio:'inherit',timeout:120000});
 }
 // Stage 87: compare the production split-word implementation with the
 // original BigInt algorithm, including exact ordering and UTF-16 framing.
 const {scopeFiles,releaseToken,read:readScope}=require('../scripts/acceptance-release');
 function legacyToken(read,files){
  let h=0xcbf29ce484222325n;
  for(const file of files){
   const input=file+'\0'+read(file).replace(/\r\n/g,'\n')+'\0';
   for(let i=0;i<input.length;i++){h^=BigInt(input.charCodeAt(i));h=BigInt.asUintN(64,h*0x100000001b3n);}
  }
  return 'scope-'+h.toString(16).padStart(16,'0');
 }
 const allCodeUnits=Array.from({length:65536},(_,i)=>String.fromCharCode(i)).join('');
 const cases=[
  [],[['','']], [['a','']], [['中文/檔案.js','經濟📈\r\nGDP\rGNI\n\0']],
  [['a','a'],['b','bc']], [['b','bc'],['a','a']], [['surrogates','\ud800\udfff\ud800']],
  [['all-code-units',allCodeUnits]], [['many-carries','\uffff'.repeat(100000)]]
 ];
 // Fixed-seed mixed-length samples include arbitrary code units and boundaries.
 let seed=0x12345678;
 for(let n=0;n<128;n++){
  let sample='';
  for(let i=0;i<n*3;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;sample+=String.fromCharCode(seed>>>16);}
  cases.push([['sample-'+n,sample],['empty','']]);
 }
 for(const entries of cases){
  const data=new Map(entries),paths=entries.map(([name])=>name),seen=[];
  const actual=releaseToken(name=>{seen.push(name);return data.get(name);},paths);
  assert.equal(actual,legacyToken(name=>data.get(name),paths));
  assert.match(actual,/^scope-[a-f0-9]{16}$/);
  assert.deepEqual(seen,paths,'Read each path once, in original order');
 }
 assert.equal(releaseToken(()=>'',[]),'scope-cbf29ce484222325');
 assert.equal(releaseToken(()=> 'a\r\nb',['file']),releaseToken(()=> 'a\nb',['file']));
 assert.notEqual(releaseToken(()=> 'a\rb',['file']),releaseToken(()=> 'a\nb',['file']));
 assert.notEqual(releaseToken(()=> 'same',['a','b']),releaseToken(()=> 'same',['b','a']));
 assert.notEqual(releaseToken(()=> 'ab',['a']),releaseToken(()=> 'ab',['b']));
 const fault=new Error('missing scoped file');
 assert.throws(()=>releaseToken(()=>{throw fault;},['missing']),error=>error===fault);
 const scoped=scopeFiles();
 assert.equal(new Set(scoped).size,scoped.length);
 assert.ok(scoped.includes('scripts/acceptance-release.js')&&scoped.includes('tests/runtime-growth.test.js'));
 assert.ok(!scoped.includes(SCOPE_FILE)&&!scoped.includes('data/acceptance-reviews.js'));
 assert.deepEqual(scopeFiles(),scoped,'Fresh scope discovery preserves exact order');
 const sourceReads=[];
 assert.equal(releaseToken(file=>{sourceReads.push(file);return readScope(file);},scoped),scope);
 assert.deepEqual(sourceReads,scoped);
 assert.equal(legacyToken(readScope,scoped),scope,'Full normalized source must match original algorithm and published token');
 console.log('Stage 87: '+cases.length+' fixture parity checks, all 65,536 UTF-16 code units, input ordering, missing-file failure and '+scoped.length+' complete real scope inputs match the legacy token.');
 const plan=JSON.parse(execFileSync(process.execPath,['scripts/runtime-release.js','--plan'],{cwd:root,encoding:'utf8',timeout:120000}).trim().split('\n').at(-1));
 assert.deepEqual(plan,{newRoots:0,newFiles:0,newBytes:0,updatedPages:0,reusedRoots:PAGES.length});
 console.log('Runtime growth: full page scope binding, '+consumers+' consumers, projected module execution, legacy compatibility, malformed scope rejection, stable runtime ID, shared page registry parity and zero-growth clean plan verified.');
})().catch(e=>{console.error(e);process.exitCode=1});
