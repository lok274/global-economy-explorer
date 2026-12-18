// Actual classic-script loading order + bootstrapping, not one synthetic concatenated scope.
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const {root,read,siteScripts}=require('../scripts/site-manifest');
const html=read('index.html'),scripts=siteScripts(html);
let checks=0;const ok=(v,message)=>{assert.ok(v,message);checks++;};
ok(scripts[0].role==='prepaint'&&scripts[0].file==='app/core/theme.js','theme before first paint');
ok(scripts.at(-1).role==='bootstrap'&&scripts.at(-1).file==='app/core/bootstrap.js','single entry point, last');
ok(scripts.filter(s=>s.role==='prepaint').length===1&&scripts.filter(s=>s.role==='bootstrap').length===1,'unique special roles');
ok(!/<style\b|<script\s*>/.test(html)&&html.includes('app/styles/theme.css'),'no inline style or script blocks');
ok(!scripts.some(s=>s.file.includes('wdi-core-staging')||s.file.includes('/imports/')||s.file.includes('wdi-review')),'review staging cannot load into main application');
ok(scripts.findIndex(s=>s.file==='data/ui-presets.js')<scripts.findIndex(s=>s.file==='app/core/state.js'),'presets before app');
function walk(dir){return fs.readdirSync(path.join(root,dir),{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(dir+'/'+e.name):[dir+'/'+e.name]);}
const appJs=walk('app').filter(p=>p.endsWith('.js'));
ok(appJs.every(p=>scripts.some(s=>s.file===p)),'every application module loaded exactly once');
ok(scripts.filter(s=>s.file.startsWith('app/')).length===appJs.length,'no dangling module references');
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
const context=vm.createContext({document:doc,window:{matchMedia:()=>({matches:false}),scrollTo(){}},localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,String(v)),removeItem:k=>storage.delete(k)},console,setTimeout:()=>1,clearTimeout(){}});
const evaluate=code=>vm.runInContext(code,context);
for(const script of scripts){
 vm.runInContext(read(script.file),context,{filename:script.file});
 if(script.role!=='bootstrap')ok(renderCount===0,'no premature rendering in '+script.file);
}
ok(renderCount===1&&mainHtml.includes('世界探索目錄'),'actual bootstrap rendered Explore once');
ok(evaluate('state.studyNotes')==='Existing notes'&&doc.documentElement.getAttribute('data-theme')==='dark','localStorage compatibility/theme restored');
ok(staticElements.get('theme-toggle-btn').events.click.length===1&&tabs.every(t=>t.events.click.length===1),'one shell listener per control');
staticElements.get('theme-toggle-btn').emit('click');
ok(storage.get('gese_theme')==='light'&&doc.documentElement.getAttribute('data-theme')==='light','theme binding works');
tabs[1].emit('click');ok(mainHtml.includes('data-profile-workspace=')&&evaluate("state.view==='profile'"),'profile routing');
tabs[2].emit('click');ok(mainHtml.includes('Compare 全球比較'),'compare routing');
tabs[3].emit('click');ok(mainHtml.includes('M12 研究助手與報告'),'formal Lab routing');
evaluate("setView('research',{labSubTab:'assistant',m12SubMode:'qa'})");
ok(mainHtml.includes('id="m12-query-input"'),'formal assistant subview available');
let input=doc.getElementById('m12-query-input'),lastRender=renderCount;
input.emit('compositionstart');input.value='香港 2024 年 GDP 增長率';input.emit('input');
ok(renderCount===lastRender,'IME composition does not trigger premature rendering');
input.emit('compositionend');input=doc.getElementById('m12-query-input');
ok(renderCount===lastRender+1&&evaluate('state.m12Query')==='香港 2024 年 GDP 增長率'&&input.focusCount===1,'IME completion renders once and restores focus');
ok(input.events.input.length===1,'re-rendered field has one listener');
input.value='印尼 2024 失業率';input.selectionStart=4;input.emit('input');
ok(doc.getElementById('m12-query-input').selectionStart===4&&evaluate('state.m12Query')==='印尼 2024 失業率','caret survives rerender');
staticElements.get('workspace-mode').value='illustrative';staticElements.get('workspace-mode').emit('change');
ok(evaluate("state.compareDataMode==='illustrative'")&&mainHtml.includes('教學示範'),'mode switch and preserved question');
for(const tab of ['stories','graph','resident','issues','scenario','assistant']){
 evaluate('setView("research",{labSubTab:'+JSON.stringify(tab)+'})');ok(mainHtml.length>1000,'render Lab '+tab);
}
for(const tab of ['data','institution','timeline']){
 evaluate('setView("compare",{compareSubTab:'+JSON.stringify(tab)+'})');ok(mainHtml.length>1000,'render Compare '+tab);
}
for(const tab of ['glossary','quiz','sources','coverage']){
 evaluate('setView("learn",{learnSubTab:'+JSON.stringify(tab)+'})');ok(mainHtml.length>1000,'render Learn '+tab);
}
ok(staticElements.get('theme-toggle-btn').events.click.length===1&&tabs.every(t=>t.events.click.length===1),'no duplicate global bindings after navigation');
console.log('Module boundaries and actual bootstrap verified. '+JSON.stringify({checks,appModules:appJs.length,scriptFiles:scripts.length,renderCount,inlineScriptBlocks:0},null,2));
