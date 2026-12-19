// Native module graph, independent scope, bootstrapping and real delegated action payloads.
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const {root,read,siteScripts,htmlEntries,moduleGraph,reachableModuleGraph,moduleImports}=require('../scripts/site-manifest');
const {createModuleHarness}=require('./esm-harness');
(async()=>{
const html=read('index.html'),scripts=siteScripts(html),entries=htmlEntries(html);
let checks=0;const ok=(v,message)=>{assert.ok(v,message);checks++;};
ok(entries.length===2&&entries[0].file==='app/core/theme-prepaint.js'&&entries[0].role==='prepaint'&&entries[0].type==='classic','isolated theme before first paint');
ok(entries[1].file==='app/core/bootstrap.js'&&entries[1].type==='module','single native module entry');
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
ok(!payloadContaining('香港 2024 年實質 GDP 增長率')&&mainHtml.includes('暫無可建議的 2024 名義 GDP'),'empty formal mode must not suggest teaching-only presets');
input=doc.getElementById('m12-query-input');input.value='香港 2024 年實質 GDP 增長率';input.emit('input');await whenRenderSettled();
ok(getState().m12Query==='香港 2024 年實質 GDP 增長率'&&mainHtml.includes('未有直接證據'),'manual formal query keeps evidence gap');
await setView('research',{labSubTab:'assistant',m12SubMode:'qa',compareDataMode:'illustrative'});
const queryPayload=payloadContaining('香港 2024 年實質 GDP 增長率');
ok(Boolean(queryPayload),'rendered teaching M12 preset data');
delegated('click',queryPayload);await whenActionsSettled();await whenRenderSettled();
ok(getState().m12Query==='香港 2024 年實質 GDP 增長率'&&mainHtml.includes('教學'),'teaching preset click remains in teaching mode');
const before=getState().view;
ok(!executeActions('[["setView","learn"],["unapprovedFunction"]]')&&getState().view===before,'unknown action rejects entire sequence');
ok(!executeActions('not JSON')&&!executeActions('[]'),'invalid payloads rejected');
ok(!executeActions('[["selectInstitutionSubJurisdiction","education","DEU"]]',null,false),'change-only action cannot be dispatched as click');
ok(doc.events.click.length===1&&doc.events.change.length===1&&doc.events.keydown.length===2,'delegates bound once (plus Escape listener)');
for(const [file,m] of harness.cache)ok(m.status==='evaluated','module evaluated: '+file);
console.log('Native module boundaries and actual bootstrap verified. '+JSON.stringify({checks,appModules:appJs.length,moduleFiles:scripts.length-1,classicPrepaint:1,reviewModules:reviewGraph.length,renderCount,inlineHandlers:0},null,2));
})().catch(error=>{console.error(error);process.exitCode=1;});
