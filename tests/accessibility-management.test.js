const assert=require('node:assert/strict'),{auditPage,auditPages,parseShell}=require('../scripts/accessibility-audit'),{discoverBrowser,browserSmoke,validateStartup,VIEWPORTS,serveVerifiedFiles,keyEvents,expectedOfflineRequest,chartFixture,CHART_URL}=require('../scripts/browser-quality'),{read}=require('../scripts/site-manifest'),{classify}=require('../scripts/security/classification');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
(async()=>{
 let n=0;const eq=(a,b)=>{assert.deepEqual(a,b);n++},ok=x=>{assert.ok(x);n++},throws=(f,re)=>{assert.throws(f,re);n++};
 const {PAGES,payloadPath}=await import('../release/policy.js'),{beginInspectorFocus,endInspectorFocus,inspectorKey,rememberCoverageFocus,restoreCoverageFocus}=await import('../app/components/inspector-focus.js');
 const pages=auditPages(PAGES,read);eq(pages.length,18);eq(pages.flatMap(x=>x.checks).length,234);ok(pages.every(x=>x.passed));
 const sample='<!doctype html><html lang="zh-HK"><head><title>Fixture</title><meta name="viewport" content="width=device-width,initial-scale=1"></head><body><a class="skip" href="#main">Skip</a><main id="main" tabindex="-1"><h1>Fixture</h1><label for="field">Field</label><input id="field"><button>Apply</button><img src="demo" alt=""></main></body></html>';
 ok(auditPage('fixture.html',sample).passed);
 const bad=(s,rule)=>{const q=auditPage('fixture.html',s);ok(q.checks.some(x=>x.id===rule&&!x.passed));};
 bad(sample.replace(' lang="zh-HK"',''),'document-language');bad(sample.replace('<title>Fixture</title>','<title></title>'),'document-title');bad(sample.replace('initial-scale=1','user-scalable=no'),'zoom-permitted');bad(sample.replace('initial-scale=1','maximum-scale=1'),'zoom-permitted');bad(sample.replace('tabindex="-1"','tabindex="0"'),'main-landmark');bad(sample.replace('href="#main"','href="#else"'),'keyboard-bypass');bad(sample.replace('<h1>Fixture</h1>','<h2>Fixture</h2>'),'main-heading');bad(sample.replace('<input id="field">','<input id="field"><input id="field">'),'unique-ids');bad(sample.replace('for="field"','for="other"'),'reference-integrity');bad(sample.replace('<label for="field">Field</label>',''),'form-labels');bad(sample.replace('>Apply</button>','></button>'),'control-names');bad(sample.replace(' alt=""',''),'image-alternatives');bad(sample.replace('<button>','<button tabindex="2">'),'keyboard-order');bad(sample.replace('<button>','<button role="tab">'),'tab-semantics');throws(()=>parseShell('<div id="x" id="y"></div>'),/Duplicate/);
 const body={children:[]},doc={body,activeElement:null,getElementById(id){return nodes.get(id)}},nodes=new Map();
 function el(id,{inert=false,disabled=false,tabIndex=0,connected=true,visible=true}={}){const e={id,tagName:'DIV',inert,disabled,tabIndex,isConnected:connected,focus(){doc.activeElement=e},closest(){return e.inert?e:null},getClientRects(){return visible?[{}]:[]}};nodes.set(id,e);return e}
 const header=el('header'),main=el('app-main'),footer=el('footer',{inert:true}),trigger=el('trigger'),close=el('inspector-close-btn'),last=el('inspector-return-btn'),disabled=el('disabled',{disabled:true}),hidden=el('hidden',{visible:false}),dialog=el('inspector-backdrop');dialog.querySelectorAll=()=>[close,disabled,hidden,last];body.children=[header,main,footer,dialog];doc.activeElement=trigger;
 beginInspectorFocus(doc,dialog);eq(doc.activeElement,close);ok(header.inert&&main.inert&&footer.inert&&!dialog.inert);
 const evt=(key,shiftKey=false)=>({key,shiftKey,prevented:false,preventDefault(){this.prevented=true}});
 let e=evt('Tab',true);eq(inspectorKey(e,doc),'trapped');ok(e.prevented);eq(doc.activeElement,last);e=evt('Tab');eq(inspectorKey(e,doc),'trapped');eq(doc.activeElement,close);e=evt('Tab');eq(inspectorKey(e,doc),false);ok(!e.prevented);
 e=evt('Escape');eq(inspectorKey(e,doc),'close');ok(e.prevented);eq(endInspectorFocus(doc),true);eq(doc.activeElement,trigger);ok(!header.inert&&!main.inert&&footer.inert);
 eq(endInspectorFocus(doc),false);eq(inspectorKey(evt('Escape'),doc),false);beginInspectorFocus(doc,dialog);trigger.isConnected=false;nodes.delete('trigger');eq(endInspectorFocus(doc),true);eq(doc.activeElement,main);
 ok(read('app/styles/theme.css').includes('prefers-reduced-motion'));ok(read('app/core/router.js').includes("aria-current"));ok(!read('index.html').includes('role="tab"'));ok(read('index.html').includes('href="#app-main"'));ok(read('wdi-review.html').includes('href="#review-main"'));
 eq(discoverBrowser(()=>({status:1})),null);eq(discoverBrowser(()=>({status:0,stdout:'Chromium 123.0'})),{name:'google-chrome',version:'Chromium 123.0'});eq((await browserSmoke('unused',null,{browser:null})).status,'not-run');eq((await browserSmoke('unused',null,{browser:{version:'fixture'},launchBrowser:async()=>null,delay:async()=>{}})).reason,'browser-launch-unavailable');eq(VIEWPORTS.map(v=>v.width),[1280,390]);
 // Stage 91: count real discovery/launch calls with deterministic fixtures.
 // An acquired fake CDP session fails the server gate (null manifest);
 // it can never be mistaken for a successful real browser smoke test.
 const commands=['google-chrome','chromium','chromium-browser','google-chrome-stable'];
 const versions={ 'google-chrome':'Google Chrome 123.0','chromium':'Chromium 124.0','chromium-browser':'Chromium 125.0','google-chrome-stable':'Google Chrome 126.0' };
 let probes=[],launches=[],closed=[],waits=[];
 const reset=()=>{probes=[];launches=[];closed=[];waits=[]};
 const delay=async ms=>{waits.push(ms);eq(launches.length,2)};
 const installed=(available=commands)=>(name,args,opts)=>{
  probes.push(name);eq(args,['--version']);eq(opts.timeout,5000);
  return available.includes(name)?{status:0,stdout:versions[name]}:{status:1};
 };
 const acquire=()=>({cdp:{close(){closed.push('cdp')}},async close(){closed.push('process')}});
 const failed=async browser=>{launches.push(browser.name);return null};
 const session=async browser=>{launches.push(browser.name);return acquire()};
 reset();eq(discoverBrowser(installed()),{name:commands[0],version:versions[commands[0]]});eq(probes,[commands[0]]);
 reset();let r=await browserSmoke('unused',null,{delay,run:installed([]),launchBrowser:failed});
 eq(r.status,'not-run');eq(r.reason,'no-working-installed-chromium');eq(r.checks,[]);eq(probes,commands);eq(launches,[]);eq(waits,[]);eq(r.startup,[]);validateStartup(r);
 reset();r=await browserSmoke('unused',null,{browser:null,run:installed(),launchBrowser:failed});
 eq(r.status,'not-run');eq(probes,[]);eq(launches,[]);
 reset();r=await browserSmoke('unused',null,{delay,run:installed(),launchBrowser:session});
 eq(r.status,'fail');eq(r.reason,'browser-protocol-or-server-error');eq(r.browser,versions[commands[0]]);
 eq(probes,[commands[0]]);eq(launches,[commands[0]]);eq(closed,['cdp','process']);eq(waits,[]);eq(r.startup,[{command:commands[0],outcome:'connected'}]);validateStartup(r);
 reset();let cleaned=false;
 r=await browserSmoke('unused',null,{delay,run:installed([commands[0],commands[2]]),launchBrowser:async b=>{
  launches.push(b.name);
  if(launches.length===1){await Promise.resolve();cleaned=true;return null}
  ok(cleaned);return acquire();
 }});
 eq(r.status,'fail');eq(r.reason,'browser-protocol-or-server-error');eq(r.browser,versions[commands[2]]);
 eq(probes,commands.slice(0,3));eq(launches,[commands[0],commands[2]]);eq(closed,['cdp','process']);
 eq(waits,[]);eq(r.startup.map(a=>a.outcome),['launch-unavailable','connected']);
 // Stage 159: after two unavailable launches, one delayed retry may acquire CDP.
 reset();r=await browserSmoke('unused',null,{delay,run:installed([commands[0],commands[1]]),launchBrowser:async(b,record)=>{
  launches.push(b.name);
  if(launches.length===3)return acquire();
  record(launches.length===1?'early-exit':'cdp-unavailable');return null;
 }});
 eq(probes,commands);eq(launches,[commands[0],commands[1],commands[0]]);eq(waits,[1000]);
 eq(r.startup.map(a=>a.outcome),['early-exit','cdp-unavailable','connected']);validateStartup(r);
 eq(r.status,'fail');eq(r.reason,'browser-protocol-or-server-error');eq(closed,['cdp','process']);
 // Never try a fourth candidate, falsify browser evidence or trust arbitrary diagnostics.
 reset();r=await browserSmoke('unused',null,{delay,run:installed(),launchBrowser:failed});
 eq(r.status,'not-run');eq(r.reason,'browser-launch-unavailable');eq(r.browser,versions[commands[2]]);eq(r.checks,[]);
 eq(probes,commands.slice(0,3));eq(launches,commands.slice(0,3));eq(closed,[]);eq(waits,[1000]);validateStartup(r);
 throws(()=>validateStartup({...r,startup:[...r.startup,r.startup[0]]}),/startup diagnostics/);
 throws(()=>validateStartup({...r,startup:r.startup.map(a=>({...a,command:'bad|command'}))}),/startup diagnostics/);
 throws(()=>validateStartup({...r,status:'pass'}),/startup diagnostics/);
 // If no other installed command exists, retry the original once, not CI.
 reset();r=await browserSmoke('unused',null,{delay,run:installed([commands[0]]),launchBrowser:async b=>{
  launches.push(b.name);return launches.length===1?null:acquire();
 }});
 eq(r.status,'fail');eq(r.browser,versions[commands[0]]);
 eq(probes,commands);eq(launches,[commands[0],commands[0]]);eq(closed,['cdp','process']);
 // Explicit browser overrides do not discover other executables.
 reset();r=await browserSmoke('unused',null,{delay,browser:{name:'fixture',version:'fixture version'},run:installed(),launchBrowser:failed});
 eq(r.status,'not-run');eq(r.browser,'fixture version');eq(probes,[]);eq(launches,['fixture','fixture','fixture']);eq(waits,[1000]);
 eq(r.startup.map(a=>a.command),['configured','configured','configured']);
 reset();r=await browserSmoke('unused',null,{delay,run:installed([commands[0]]),launchBrowser:async(b,record)=>{
  launches.push(b.name);record('secret path, raw error');return null
 }});
 eq(launches,[commands[0],commands[0],commands[0]]);eq(waits,[1000]);ok(!JSON.stringify(r).includes('secret path'));
 // Unexpected launcher errors are hard failures, not infrastructure retries.
 reset();await assert.rejects(()=>browserSmoke('unused',null,{delay,run:installed(),launchBrowser:async b=>{launches.push(b.name);throw Error('unexpected-launcher-error')}}),/unexpected-launcher-error/);n++;
 eq(probes,[commands[0]]);eq(launches,[commands[0]]);
 reset();await assert.rejects(()=>browserSmoke('unused',null,{delay,run:installed(),launchBrowser:async b=>{launches.push(b.name);return undefined}}),/Invalid browser session/);n++;
 eq(launches,[commands[0]]);eq(waits,[]);
 console.log('Stage 159 browser startup checks passed, including the delayed third launch and fail-closed CDP boundary.');
 // CDP Enter must carry text to activate native controls, not just the virtual key code.
 eq(keyEvents('Enter')[0].text,'\r');eq(keyEvents('Enter')[1].type,'keyUp');eq(keyEvents('Tab')[0].text,undefined);eq(keyEvents('Tab',8)[0].modifiers,8);throws(()=>keyEvents('Other'),/Unsupported/);
 const chartData=JSON.parse(chartFixture({method:'GET',url:CHART_URL}));eq(chartData[1].map(r=>r.value),[-2,0,null,4,5,-1,3]);eq(chartData[1][4].obs_status,'F');eq(chartFixture({method:'POST',url:CHART_URL}),null);eq(chartFixture({method:'GET',url:CHART_URL+'&extra=1'}),null);eq(JSON.parse(chartFixture({method:'GET',url:CHART_URL.replace('/HKG/','/USA/')}))[1].map(r=>r.value),[10,12,14,16,18,20,22]);eq(chartFixture({method:'GET',url:CHART_URL.replace('/HKG/','/GBR/')}),null);
 const year=new Date().getUTCFullYear(),latestUrl=CHART_URL.replace('2019:2025',Math.max(1960,year-39)+':'+year);const latestRows=JSON.parse(chartFixture({method:'GET',url:latestUrl}))[1];eq(latestRows.map(r=>r.value),[0,9,null]);eq(latestRows.map(r=>r.obs_status),['','F','']);eq(JSON.parse(chartFixture({method:'GET',url:latestUrl.replace('/HKG/','/JPN/')}))[1][0].obs_status,'F');eq(chartFixture({method:'POST',url:latestUrl}),null);eq(chartFixture({method:'GET',url:latestUrl+'&extra=1'}),null);
 const request={method:'GET',url:'https://api.github.com/repos/lok274/global-economy-explorer/actions/workflows/data-observability.yml/runs?branch=gh-pages&per_page=1'};
 ok(expectedOfflineRequest('monitoring.html',request));ok(expectedOfflineRequest('monitoring.html',{...request,url:request.url.replace('data-observability.yml','research-validation.yml')}));ok(!expectedOfflineRequest('monitoring.html',{...request,url:request.url.replace('per_page=1','per_page=30')}));ok(!expectedOfflineRequest('index.html',request));ok(!expectedOfflineRequest('monitoring.html',{...request,method:'POST'}));ok(!expectedOfflineRequest('monitoring.html',{...request,url:request.url+'&extra=1'}));
 // Verified package endpoint server acceptance is exercised with a small local fixture.
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'gese-quality-'));let server;try{fs.mkdirSync(path.join(tmp,'site'));fs.writeFileSync(path.join(tmp,'site','sample.html'),'fixture');server=await serveVerifiedFiles(tmp,{files:[{path:'sample.html',bytes:7,sha256:require('node:crypto').createHash('sha256').update('fixture').digest('hex')}]});const r=await fetch(server.origin+'/sample.html');eq(r.status,200);eq(await r.text(),'fixture');eq((await fetch(server.origin+'/secret.json')).status,404);eq((await fetch(server.origin+'/sample.html',{method:'POST'})).status,404)}finally{if(server)await server.close();fs.rmSync(tmp,{recursive:true,force:true})}
 eq(classify('accessibility-output/frontend-quality.json'),'private-never-commit');eq(classify('docs/frontend-quality-check.json'),'private-never-commit');ok(!payloadPath('docs/frontend-quality-check.json'));
 console.log('Accessibility and frontend quality: '+n+' checks passed; 234 static checks, keyboard focus simulation, loopback serving, explicit browser-unavailable behavior. No conformance claim.');
})().catch(e=>{console.error(e);process.exitCode=1});
