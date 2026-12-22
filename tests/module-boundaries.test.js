// Native module graph, independent scope, bootstrapping and real delegated action payloads.
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const {root,read,siteScripts,htmlEntries,moduleGraph,reachableModuleGraph,moduleImports,dynamicImports,RUNTIME_PAGES,entryPattern}=require('../scripts/site-manifest');
const {createModuleHarness}=require('./esm-harness');
(async()=>{
const html=read('index.html'),scripts=siteScripts(html),entries=htmlEntries(html);
let checks=0;const ok=(v,message)=>{assert.ok(v,message);checks++;};
ok(entries.length===3&&entries[0].file==='app/core/theme-prepaint.js'&&entries[0].role==='prepaint'&&entries[0].type==='classic','isolated theme before first paint');
ok(entries[1].file==='app/core/bootstrap.js'&&entries[1].type==='module'&&entries[1].archived===true&&entries[2].role==='archive-gate','single gated native module entry');
ok(scripts.at(-1).file==='app/core/bootstrap.js','dependency-first graph');
ok(!/<style\b|<script\s*>/.test(html)&&html.includes('app/styles/theme.css'),'no inline style or script blocks');
ok(!scripts.some(s=>/wdi-core-staging|\/imports\/|wdi-review/.test(s.file)),'review staging cannot load into main application');
function walk(dir){return fs.readdirSync(path.join(root,dir),{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(dir+'/'+e.name):[dir+'/'+e.name]);}
const appJs=walk('app').filter(p=>p.endsWith('.js'));
ok(appJs.every(p=>scripts.some(s=>s.file===p)),'every application module reachable');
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
const storage=new Map([['gese_theme','dark'],['gese_phase4_workspace_v1',JSON.stringify({savedComparisons:[],quizAnswers:{},studyNotes:'Existing notes'})]]);
const staticElements=new Map(),dynamicElements=new Map();
function makeElement(id,dataset={}){
 const el={id,dataset,value:'',textContent:'',selectionStart:0,events:{},attributes:{},focusCount:0,classList:{add(){},remove(){}},
 addEventListener(type,fn){(this.events[type]||=[]).push(fn);},
 emit(type,extra={}){for(const fn of this.events[type]||[])fn({target:this,preventDefault(){},...extra});},
 setAttribute(k,v){this.attributes[k]=v;},getAttribute(k){return this.attributes[k]||null;},
 focus(){this.focusCount++;},setSelectionRange(a,b){this.selectionStart=a;this.selectionEnd=b;}
 };
 return el;
}
for(const m of html.matchAll(/\bid="([^"]+)"/g))staticElements.set(m[1],makeElement(m[1]));
const tabs=['explore','profile','compare','research','learn'].map(nav=>makeElement('nav-'+nav,{nav}));
const jumps=['sources','coverage','glossary'].map(jumpLearn=>makeElement('jump-'+jumpLearn,{jumpLearn}));
const main=staticElements.get('app-main');let mainHtml='',renderCount=0;
Object.defineProperty(main,'innerHTML',{get:()=>mainHtml,set:v=>{
 mainHtml=v;renderCount++;dynamicElements.clear();
 for(const m of v.matchAll(/\bid="([^"]+)"/g))dynamicElements.set(m[1],makeElement(m[1]));
}});
const doc={documentElement:makeElement('html'),events:{},
 getElementById(id){return dynamicElements.get(id)||staticElements.get(id)||null;},
 querySelectorAll(q){return q==='.nav-tab'?tabs:q==='[data-jump-learn]'?jumps:[];},
 addEventListener(type,fn){(this.events[type]||=[]).push(fn);}
};
const harness=createModuleHarness({document:doc,window:{matchMedia:()=>({matches:false}),scrollTo(){}},localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,String(v)),removeItem:k=>storage.delete(k)},setTimeout:()=>1,clearTimeout(){}});
vm.runInContext(read(entries[0].file),harness.context,{filename:entries[0].file});
for(const file of moduleGraph(entries[1].file).filter(f=>f!==entries[1].file)){
 await harness.load(file);
 ok(renderCount===0,'no premature rendering in '+file);
}
const {getState}=await harness.load('app/core/state.js');
const {setView,whenRenderSettled}=await harness.load('app/core/router.js');
const {executeActions,whenActionsSettled}=await harness.load('app/core/actions.js');
await harness.load(entries[1].file);
await whenRenderSettled();
ok(!('state' in harness.context)&&!('setView' in harness.context)&&!('ECONOMIES' in harness.context),'no leaked global application bindings');
ok(renderCount===2&&mainHtml.includes('世界探索目錄'),'actual bootstrap rendered Explore once');
ok(![...harness.cache.keys()].some(f=>f.startsWith('data/partitions/teaching/'))&&!harness.cache.has('app/features/profile/index.js')&&!harness.cache.has('app/features/compare/data.js')&&!harness.cache.has('app/features/research/assistant.js'),'actual cold start excludes teaching corpora and unrelated features');
ok(getState().studyNotes==='Existing notes'&&doc.documentElement.getAttribute('data-theme')==='dark','localStorage compatibility/theme restored');
ok(staticElements.get('theme-toggle-btn').events.click.length===1&&tabs.every(t=>t.events.click.length===1),'one shell listener per control');
staticElements.get('theme-toggle-btn').emit('click');
ok(storage.get('gese_theme')==='light'&&doc.documentElement.getAttribute('data-theme')==='light','theme binding works');
await setView('compare',{compareSubTab:'data'});
ok(mainHtml.includes('Compare 全球比較')&&!harness.cache.has('app/features/compare/history.js')&&!harness.cache.has('app/features/compare/institutions.js'),'formal compare loads only data subfeature');
ok(![...harness.cache.keys()].some(f=>f.startsWith('data/partitions/teaching/')),'formal compare does not load teaching');
await setView('research',{labSubTab:'assistant'});
ok(mainHtml.includes('id="m12-query-input"')&&!harness.cache.has('app/features/research/stories.js')&&![...harness.cache.keys()].some(f=>f.startsWith('data/partitions/teaching/')),'formal M12 does not load teaching stories');
await setView('research',{labSubTab:'stories'}); // gate restores default; no story import
ok(!harness.cache.has('app/features/research/stories.js'),'formal gate does not load gated feature');
tabs[1].emit('click');await whenRenderSettled();ok(mainHtml.includes('data-profile-workspace=')&&(getState().view==='profile'),'profile routing');
tabs[2].emit('click');await whenRenderSettled();ok(mainHtml.includes('Compare 全球比較'),'compare routing');
tabs[3].emit('click');await whenRenderSettled();ok(mainHtml.includes('M12 研究助手與報告'),'formal Lab routing');
await setView('research',{labSubTab:'assistant',m12SubMode:'qa'});
ok(mainHtml.includes('id="m12-query-input"'),'formal assistant subview available');
let input=doc.getElementById('m12-query-input'),lastRender=renderCount;
input.emit('compositionstart');input.value='香港 2024 年 GDP 增長率';input.emit('input');
ok(renderCount===lastRender,'IME composition does not trigger premature rendering');
input.emit('compositionend');input=doc.getElementById('m12-query-input');
ok(renderCount===lastRender+1&&getState().m12Query==='香港 2024 年 GDP 增長率'&&input.focusCount===1,'IME completion renders once and restores focus');
ok(input.events.input.length===1,'re-rendered field has one listener');
input.value='印尼 2024 失業率';input.selectionStart=4;input.emit('input');
ok(doc.getElementById('m12-query-input').selectionStart===4&&getState().m12Query==='印尼 2024 失業率','caret survives rerender');
staticElements.get('workspace-mode').value='illustrative';staticElements.get('workspace-mode').emit('change');await whenRenderSettled();
ok((getState().compareDataMode==='illustrative')&&mainHtml.includes('教學示範'),'mode switch and preserved question');
for(const tab of ['stories','graph','resident','issues','scenario','assistant']){
 await setView("research",{labSubTab:tab});ok(mainHtml.length>1000,'render Lab '+tab);
}
for(const tab of ['data','institution','timeline']){
 await setView("compare",{compareSubTab:tab});ok(mainHtml.length>1000,'render Compare '+tab);
}
for(const tab of ['glossary','quiz','sources','coverage']){
 await setView("learn",{learnSubTab:tab});ok(mainHtml.length>1000,'render Learn '+tab);
}
ok(staticElements.get('theme-toggle-btn').events.click.length===1&&tabs.every(t=>t.events.click.length===1),'no duplicate global bindings after navigation');
// Dispatch the JSON actually rendered by the app, not a reconstructed handler string.
function payloadContaining(action,html=mainHtml){
 const attrs=[...html.matchAll(/data-action="([^"]+)"/g)].map(m=>m[1].replaceAll('&quot;','"').replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&amp;','&'));
 return attrs.find(p=>p.includes(action));
}
function delegated(type,payload,extra={}){
 const target={value:extra.value,disabled:false,getAttribute:k=>k==='data-action-keyboard'?'true':payload,closest:()=>target};
 for(const fn of doc.events[type]||[])fn({target,preventDefault(){},...extra});
}
await setView('learn',{learnSubTab:'sources'});
const beforeCacheReset=getState(),cacheResetPayload=payloadContaining('rebuildResearchCache'),savedRaw=storage.get('gese_phase4_workspace_v1');
const repo=(await harness.load('data/repository.js')).researchRepository,priorPublication=repo.evidence.publication();
ok(!!cacheResetPayload&&mainHtml.includes('資料快取管理'),'source page exposes cache control');
delegated('click',cacheResetPayload);await whenActionsSettled();await whenRenderSettled();
ok(getState().studyNotes===beforeCacheReset.studyNotes&&JSON.stringify(getState().savedComparisons)===JSON.stringify(beforeCacheReset.savedComparisons),'cache rebuild preserves stored user records');
ok(storage.get('gese_phase4_workspace_v1')===savedRaw,'workspace storage still available');
ok(repo.evidence.publication()!==priorPublication&&mainHtml.includes('資料快取管理'),'manual rebuild regenerates validated snapshots and source page');
await setView('explore');
const profilePayload=payloadContaining('openEconomyProfile');
ok(Boolean(profilePayload),'rendered explore declarative action');
delegated('click',profilePayload);await whenActionsSettled();await whenRenderSettled();
ok(getState().view==='profile','delegated click navigates to profile');
await setView('explore');delegated('keydown',profilePayload,{key:'Enter'});await whenActionsSettled();await whenRenderSettled();
ok(getState().view==='profile','SVG keyboard navigation preserved');
await setView('research',{labSubTab:'assistant',m12SubMode:'qa',compareDataMode:'reported'});
const queryPayload=payloadContaining('香港 2024 年實質 GDP 增長率');
ok(Boolean(queryPayload),'rendered M12 preset data');
delegated('click',queryPayload);await whenActionsSettled();await whenRenderSettled();
ok(getState().m12Query==='香港 2024 年實質 GDP 增長率'&&mainHtml.includes('未有直接證據'),'preset click keeps evidence gap');
const before=getState().view;
ok(!executeActions('[["setView","learn"],["unapprovedFunction"]]')&&getState().view===before,'unknown action rejects entire sequence');
ok(!executeActions('not JSON')&&!executeActions('[]'),'invalid payloads rejected');
ok(!executeActions('[["selectInstitutionSubJurisdiction","education","DEU"]]',null,false),'change-only action cannot be dispatched as click');
ok(doc.events.click.length===1&&doc.events.change.length===1&&doc.events.keydown.length===2,'delegates bound once (plus Escape listener)');
for(const [file,m] of harness.cache)ok(m.status==='evaluated','module evaluated: '+file);
console.log('Native module boundaries and actual bootstrap verified. '+JSON.stringify({checks,appModules:appJs.length,moduleFiles:scripts.length-1,classicPrepaint:1,reviewModules:reviewGraph.length,renderCount,inlineHandlers:0},null,2));
})().catch(error=>{console.error(error);process.exitCode=1;});
