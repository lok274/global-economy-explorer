// Native module graph, independent scope, bootstrapping and real delegated action payloads.
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const {root,read,siteScripts,htmlEntries,moduleGraph,reachableModuleGraph,moduleImports,dynamicImports,RUNTIME_PAGES,entryPattern}=require('../scripts/site-manifest');
const {createModuleHarness}=require('./esm-harness');
(async()=>{
const html=read('index.html'),scripts=siteScripts(html),entries=htmlEntries(html);
let checks=0;const ok=(v,message)=>{assert.ok(v,message);checks++;};
ok(entries.length===2&&entries[0].file==='app/core/theme-prepaint.js'&&entries[0].role==='prepaint'&&entries[0].type==='classic','isolated theme before first paint');
ok(entries[1].file==='app/core/bootstrap.js'&&entries[1].type==='module'&&!entries[1].archived,'single native module entry');
ok(scripts.at(-1).file==='app/core/bootstrap.js','dependency-first graph');
ok(!/<style\b|<script\s*>/.test(html)&&html.includes('app/styles/theme.css'),'no inline style or script blocks');
ok(!scripts.some(s=>/wdi-core-staging|\/imports\/|wdi-review/.test(s.file)),'review staging cannot load into main application');
function walk(dir){return fs.readdirSync(path.join(root,dir),{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(dir+'/'+e.name):[dir+'/'+e.name]);}
const appJs=walk('app').filter(p=>p.endsWith('.js'));
ok(appJs.every(p=>p==='app/core/archive-entry.js'||scripts.some(s=>s.file===p)),'every profile runtime module reachable');
ok(!scripts.some(s=>s.file==='app/core/archive-entry.js'),'profile bootstrap does not use the administration archive gate');
ok(new Set(scripts.map(s=>s.file)).size===scripts.length,'single canonical instance per module');
const reviewEntries=htmlEntries(read('wdi-review.html'));
ok(reviewEntries.length===1&&reviewEntries[0].file==='wdi-review.js'&&reviewEntries[0].type==='module','independent native WDI entry');
const reviewGraph=reachableModuleGraph('wdi-review.js');
ok(reviewGraph.includes('data/wdi-core-staging.js')&&!reviewGraph.some(f=>f.startsWith('app/features/')||f==='data/illustrative-profiles.js'||f==='data/illustrative-research.js'||f.startsWith('data/partitions/teaching/')||f.startsWith('data/partitions/published/')),'review graph remains separate');
for(const {file} of scripts){
 const source=read(file);
 ok(!/\bon(?:click|change|keydown|input|submit)=["']/.test(source),'no inline handlers: '+file);
 ok(!/\b(?:eval|new Function)\s*\(/.test(source),'no runtime code evaluation: '+file);
}
// Stage 88: retain the previous ordered traversal as an independent oracle.
// Instrument actual file reads, not timing or estimates of graph complexity.
function legacyStatic(entry){
 const seen=new Set(),active=new Set(),files=[];
 function walk(file){
  if(active.has(file))throw Error('Circular dependency: '+[...active,file].join(' -> '));
  if(seen.has(file))return;
  active.add(file);for(const dep of moduleImports(file))walk(dep);
  active.delete(file);seen.add(file);files.push(file);
 }
 walk(entry);return files;
}
function legacyReachable(entry){
 const seen=new Set();
 function visit(start){
  for(const file of legacyStatic(start)){
   if(seen.has(file))continue;
   seen.add(file);for(const dep of dynamicImports(file))visit(dep);
  }
 }
 visit(entry);return [...seen].filter(f=>f!==entry).concat(entry);
}
function reads(fn){
 const original=fs.readFileSync,counts=new Map();
 fs.readFileSync=function(file,...args){
  if(typeof file==='string')counts.set(file,(counts.get(file)||0)+1);
  return original.call(this,file,...args);
 };
 try{return {result:fn(),counts,total:[...counts.values()].reduce((a,b)=>a+b,0)};}
 finally{fs.readFileSync=original;}
}
const graphEntries=[...RUNTIME_PAGES.map(p=>p.main),'finops/legacy-console.js','monitoring/legacy-console.js','review/legacy-review.js',...RUNTIME_PAGES.map(p=>read(p.html).match(entryPattern(p,{versionedOnly:true}))[0].slice('src="./'.length,-1))];
let oldReads=0,newReads=0;
for(const entry of graphEntries){
 assert.deepEqual(moduleGraph(entry),legacyStatic(entry),'Static order '+entry);
 const before=reads(()=>legacyReachable(entry)),after=reads(()=>reachableModuleGraph(entry));
 assert.deepEqual(after.result,before.result,'Reachable order '+entry);
 assert.equal(after.total,after.result.length,'Every reachable source read exactly once '+entry);
 assert.ok([...after.counts.values()].every(n=>n===1),'No duplicate graph reads '+entry);
 oldReads+=before.total;newReads+=after.total;
}
assert.ok(newReads<oldReads);
// Virtual fixtures do not add project files or alter official data. Exercise
// the real parser/resolveImport/graph API with scoped filesystem interception.
const fixturePrefix='__stage88_graph_fixture__/',fixture=new Map(),originalRead=fs.readFileSync,originalExists=fs.existsSync;
function fixtureName(file){
 if(typeof file!=='string')return null;
 const rel=path.relative(root,file).split(path.sep).join('/');
 return rel.startsWith(fixturePrefix)?rel.slice(fixturePrefix.length):null;
}
function graphFixture(entries){fixture.clear();for(const [name,source] of Object.entries(entries))fixture.set(name,source);}
const staticRef=name=>'import { x } from "./'+name+'";\n',lazyRef=name=>'const x=()=>import("./'+name+'");\n';
function parity(start='a.js'){
 const entry=fixturePrefix+start;
 const before=reads(()=>legacyReachable(entry)),after=reads(()=>reachableModuleGraph(entry));
 assert.deepEqual(after.result,before.result);
 assert.equal(after.total,after.result.length);
 return after.result.map(f=>f.slice(fixturePrefix.length));
}
function rejectsBoth(pattern){
 const entry=fixturePrefix+'a.js';let error;
 assert.throws(()=>legacyReachable(entry),e=>{error=e.message;return pattern.test(error);});
 assert.throws(()=>reachableModuleGraph(entry),e=>e.message===error);
}
let fixtures=0;
try{
 fs.readFileSync=function(file,...args){
  const name=fixtureName(file);
  if(name===null)return originalRead.call(this,file,...args);
  if(!fixture.has(name))throw Error('Synthetic missing module '+name);
  return fixture.get(name);
 };
 fs.existsSync=function(file){const name=fixtureName(file);return name===null?originalExists.call(this,file):fixture.has(name);};
 // An early static dependency lazily enters a later (already parsed, but not
 // emitted) member of the outer static closure. Dynamic self/back edges legal.
 graphFixture({'a.js':staticRef('b.js')+staticRef('c.js')+lazyRef('a.js'),'b.js':staticRef('d.js')+lazyRef('c.js'),'c.js':staticRef('d.js')+lazyRef('b.js'),'d.js':lazyRef('a.js')});
 assert.deepEqual(parity(),['d.js','b.js','c.js','a.js']);fixtures++;
 // Every separate invocation starts from current bytes, including static-only
 // calls: previously accepted files cannot mask removals or newly added edges.
 fixture.set('c.js',staticRef('e.js')+lazyRef('b.js'));fixture.set('e.js','');
 assert.ok(parity().includes('e.js'));fixtures++;
 fixture.delete('e.js');rejectsBoth(/Missing or out-of-root/);fixtures++;
 fixture.set('e.js',staticRef('c.js'));rejectsBoth(/Circular dependency/);fixtures++;
 graphFixture({'a.js':lazyRef('b.js'),'b.js':staticRef('c.js'),'c.js':staticRef('b.js')});rejectsBoth(/Circular dependency/);fixtures++;
 graphFixture({'a.js':staticRef('b.js'),'b.js':'const x=import(value);'});rejectsBoth(/Only literal dynamic import/);assert.deepEqual(moduleGraph(fixturePrefix+'a.js'),[fixturePrefix+'b.js',fixturePrefix+'a.js']);fixtures++;
 // Preserve failure priority: full static closure is checked before lazy imports.
 graphFixture({'a.js':staticRef('b.js')+staticRef('missing.js'),'b.js':'const x=import(value);'});rejectsBoth(/Missing or out-of-root/);fixtures++;
 for(const [source,pattern] of [
  ['import x from "./b.js";',/Unsupported import declaration/],
  ['import { x } from "https://example.invalid/b.js";',/Nonlocal or noncanonical/],
  [staticRef('sub/../b.js'),/Noncanonical import/],
  [staticRef('b.js?x=1'),/Nonlocal or noncanonical/],
  [lazyRef('missing.js'),/Missing or out-of-root/],
  [lazyRef('sub//b.js'),/Nonlocal or noncanonical/],
  ['const x=import("../../../outside.js");',/Missing or out-of-root/]
 ]){
  graphFixture({'a.js':source,'b.js':''});rejectsBoth(pattern);fixtures++;
 }
 // Deterministic DAGs with arbitrary dynamic edges, overlapping static
 // closures and back-edges give wider ordering/visit coverage.
 let seed=0x81273abc;
 function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed>>>28;}
 for(let n=0;n<128;n++){
  const data={};
  for(let i=0;i<9;i++){
   let src='';
   for(let k=0;k<i;k++)if(rand()<5)src+=staticRef(k+'.js');
   for(let k=0;k<9;k++)if(rand()<4)src+=lazyRef(k+'.js');
   data[i+'.js']=src;
  }
  graphFixture(data);parity('8.js');fixtures++;
 }
}finally{fs.readFileSync=originalRead;fs.existsSync=originalExists;}
console.log('Stage 88: '+graphEntries.length+' real ordered graphs and '+fixtures+' synthetic parity/rejection cases; graph reads '+oldReads+' -> '+newReads+' (one fresh read per module per call).');
const location={search:'?profile=USA',replace(url){this.redirected=url;}};
const storage=new Map([['gese_theme','dark'],['gese_phase4_workspace_v1',JSON.stringify({savedComparisons:[],quizAnswers:{},studyNotes:'Existing notes'})]]);
const ids=new Map();
const el=(id='')=>({id,value:'',dataset:{},attrs:{},textContent:'',classList:{add(){},remove(){}},
 addEventListener(){},setAttribute(key,value){this.attrs[key]=value;},getAttribute(key){return this.attrs[key];},
 append(){},querySelectorAll(){return [];}});
for(const [,id] of html.matchAll(/\bid="([^"]+)"/g))ids.set(id,el(id));
const document={documentElement:el(),getElementById:id=>ids.get(id)??null,querySelectorAll:()=>[],createElement:()=>el(),addEventListener(){}};
const harness=createModuleHarness({document,URLSearchParams,window:{location,matchMedia:()=>({matches:false}),scrollTo(){}},localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,String(v))}});
vm.runInContext(read(entries[0].file),harness.context,{filename:entries[0].file});
const {whenRenderSettled,setView}=await harness.load('app/core/router.js');
const {getState}=await harness.load('app/core/state.js');
const {startApplication,startup}=await harness.load(entries[1].file);
await startup;
await whenRenderSettled();
ok(getState().view==='profile'&&getState().activeEconomyId==='USA'&&ids.get('app-main').innerHTML.includes('United States'),'direct research profile renders USA');
ok(ids.get('brand-home-btn').href.endsWith('?economy=USA'),'return link has selected economy');
ok(!harness.cache.has('app/features/explore.js')&&!harness.cache.has('app/features/research/assistant.js'),'retired views are not loaded');
ok(getState().studyNotes==='Existing notes'&&document.documentElement.getAttribute('data-theme')==='dark','existing workspace and theme remain readable');
ok(setView('explore')===false&&setView('compare')===false,'profile entry cannot navigate to retired views');
await setView('profile',{activeEconomyId:'HKG'});
ok(ids.get('brand-home-btn').href.endsWith('?economy=HKG')&&ids.get('app-main').innerHTML.includes('Hong Kong SAR'),'switching profile updates return link');
for(const search of ['?profile=CAN','?profile=USA&profile=HKG','?profile=bad','']){
 const invalid={search,replace(url){this.redirected=url;}};
 await startApplication(invalid);
 assert.equal(invalid.redirected,'./wdi-review.html');
}
// Re-importing a failed module in the same document can return the cached
// rejection. Only the user's action may reload the selected URL.
for(const [file,search,button] of [
 ['app/core/bootstrap.js','?profile=USA','profile-retry'],
 ['wdi-review.js','?economy=HKG','module-retry'],
 ['wdi-review.js','?review=1','module-retry']
]){
 let retry,attempts=0,reloads=0;
 const url={search,hash:'',reload(){reloads++}};
 const node={setAttribute(){},append(b){retry=b},replaceChildren(...nodes){retry=nodes.at(-1)}};
 const context=vm.createContext({URLSearchParams,location:url,window:{location:url},console:{error(){}},
  document:{getElementById:()=>node,createElement:()=>({setAttribute(){}})},addEventListener(){}});
 const entry=new vm.SourceTextModule(read(file),{context,importModuleDynamically(){
  attempts++;throw Error('synthetic HTTP 503')
 }});
 await entry.link(()=>new vm.SourceTextModule('export const ECONOMIES={HKG:"香港"}',{context}));
 await entry.evaluate();await new Promise(resolve=>setImmediate(resolve));
 assert.equal(attempts,1);assert.equal(reloads,0);assert.equal(retry.id,button);
 assert.equal(retry.type,'button');retry.onclick();
 assert.equal(reloads,1);assert.equal(url.search,search);assert.equal(retry.disabled,true);
}
console.log('Native module boundaries and the public research profile bootstrap verified. '+checks+' checks.');
})().catch(error=>{console.error(error);process.exitCode=1;});
