// Optional real Chromium smoke using DevTools Protocol; no npm dependencies or live website access.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),http=require('node:http'),{spawn,spawnSync}=require('node:child_process');
const {verifyPackage,packageHandler}=require('./release-management');
const {readPageScope,SCOPE_FILE}=require('./runtime-scope');
const sleep=ms=>new Promise(r=>setTimeout(r,ms)),need=(ok,msg)=>{if(!ok)throw Error(msg)};
const VIEWPORTS=Object.freeze([{id:'desktop',width:1280,height:800},{id:'narrow',width:390,height:844}]);
// The simplified operations console tries two fixed public read-only API requests on initial load.
// Block both; recognize only the exact URLs/method and test their offline fallback.
const expectedOfflineRequest=(page,request)=>page==='monitoring.html'&&request.method==='GET'&&['data-observability.yml','research-validation.yml'].some(name=>request.url==='https://api.github.com/repos/lok274/global-economy-explorer/actions/workflows/'+name+'/runs?branch=gh-pages&per_page=1');
// A deliberately synthetic WDI response (never sent to World Bank or formal data).
const CHART_URL='https://api.worldbank.org/v2/country/HKG/indicator/NY.GDP.MKTP.CD?source=2&date=2019:2025&format=json&per_page=100&footnote=y';
function chartFixture(request){
 // Stage 103: dynamic bounded latest window, with later F and an entirely forecast-only series.
 const year=new Date().getUTCFullYear(),latestURL=CHART_URL.replace('2019:2025',Math.max(1960,year-39)+':'+year);
 const latestCode=request.url===latestURL?'HKG':request.url===latestURL.replace('/HKG/','/JPN/')?'JPN':null;
 if(request.method==='GET'&&latestCode){
  const rows=[{date:String(year-2),value:0,obs_status:latestCode==='JPN'?'F':''},{date:String(year-1),value:9,obs_status:'F'},{date:String(year),value:null,obs_status:''}].map(row=>({...row,indicator:{id:'NY.GDP.MKTP.CD'},countryiso3code:latestCode,footnote:''}));
  return JSON.stringify([{sourceid:'2',page:1,pages:1,total:rows.length,lastupdated:'2025-12-01'},rows]);
 }

 // Stage 120 smart window. Synthetic current-year missing, prior F and older non-F data.
 const smartURL=CHART_URL.replace('2019:2025',Math.max(1960,year-9)+':'+year);
 const chartValues={'SP.POP.0014.TO.ZS':18,'SP.POP.1564.TO.ZS':64,'SP.POP.65UP.TO.ZS':18,'NE.EXP.GNFS.CD':75,'NE.IMP.GNFS.CD':42};
 const smart=['HKG','USA','JPN'].flatMap(e=>['NY.GDP.MKTP.CD','SP.POP.TOTL','NY.GDP.PCAP.CD','NY.GDP.MKTP.KD.ZG',...Object.keys(chartValues)].map(c=>[e,c])).find(([e,c])=>request.url===smartURL.replace('/HKG/','/'+e+'/').replace('/NY.GDP.MKTP.CD?', '/'+c+'?'));
 if(request.method==='GET'&&smart){
  const [economy,indicator]=smart,rows=[{date:String(year-3),value:chartValues[indicator]??3,obs_status:''},{date:String(year-2),value:chartValues[indicator]??0,obs_status:''},{date:String(year-1),value:9,obs_status:'F'},{date:String(year),value:null,obs_status:''}].map(row=>({...row,indicator:{id:indicator},countryiso3code:economy,footnote:''}));
  return JSON.stringify([{sourceid:'2',page:1,pages:1,total:rows.length,lastupdated:'2025-12-01'},rows]);
 }
 // Stage 65: exact single-year geography sample; never fetch in the smoke.
 const mapValues={HKG:3,USA:22,JPN:33},mapYear=['2025','2024'].find(y=>Object.keys(mapValues).some(code=>request.url===CHART_URL.replace('/HKG/','/'+code+'/').replace('2019:2025',y+':'+y))),mapCode=mapYear&&Object.keys(mapValues).find(code=>request.url===CHART_URL.replace('/HKG/','/'+code+'/').replace('2019:2025',mapYear+':'+mapYear));
 if(request.method==='GET'&&mapCode)return JSON.stringify([{sourceid:'2',page:1,pages:1,total:1,lastupdated:'2025-12-01'},[{indicator:{id:'NY.GDP.MKTP.CD'},countryiso3code:mapCode,date:mapYear,value:mapValues[mapCode],obs_status:mapCode==='JPN'&&mapYear==='2025'?'F':'',footnote:''}]]);

 const extras={
  'NY.GDP.PCAP.CD':[10,12,null,16,18,20,22],
  'SP.POP.TOTL':[100,120,140,160,180,200,220],
  'NY.GDP.MKTP.KD.ZG':[2,3,4,null,5,6,7],
  'SP.POP.GROW':[1,2,3,4,5,6,7],
  'SL.UEM.TOTL.ZS':[4,4,4,4,4,4,4]
 };
 const candidate=['HKG','USA','JPN','EUU'].flatMap(e=>['NY.GDP.MKTP.CD',...Object.keys(extras)].map(c=>[e,c])).find(([e,c])=>request.url===CHART_URL.replace('/HKG/','/'+e+'/').replace('/NY.GDP.MKTP.CD?', '/'+c+'?'));
 if(request.method!=='GET'||!candidate)return null;
 const [economy,indicator]=candidate,values=extras[indicator]||(economy==='HKG'?[-2,0,null,4,5,-1,3]:[10,12,14,16,18,20,22]),rows=values.map((value,i)=>({indicator:{id:indicator},countryiso3code:economy,date:String(2019+i),value:value!==null&&extras[indicator]&&economy!=='HKG'?value*(economy==='USA'?2:3):value,obs_status:economy==='HKG'&&indicator==='NY.GDP.MKTP.CD'&&i===4?'F':'',footnote:''}));
 return JSON.stringify([{sourceid:'2',page:1,pages:1,total:rows.length,lastupdated:'2025-12-01'},rows]);
}
function keyEvents(key,modifiers=0){
 const windowsVirtualKeyCode={Tab:9,Enter:13,Escape:27}[key];need(windowsVirtualKeyCode,'Unsupported smoke-test key');
 const base={key,code:key,windowsVirtualKeyCode,modifiers};
 // Enter activates native buttons through the character-producing keyDown event.
 return [{...base,type:'keyDown',...(key==='Enter'?{text:'\r',unmodifiedText:'\r'}:{})},{...base,type:'keyUp'}];
}
const COMMANDS=['google-chrome','chromium','chromium-browser','google-chrome-stable'];
const MAX_LAUNCHES=3;
const STARTUP_OUTCOMES=['spawn-error','early-exit','port-timeout','invalid-port','target-unavailable','endpoint-rejected','cdp-unavailable','launch-unavailable','connected'];
// Only fixed tokens may be rendered into a summary. Older artifacts lack startup details.
function validateStartup(browser){
 const attempts=browser.startup;
 if(!Object.hasOwn(browser,'startup'))return;
 const expected=browser.status==='not-run'?(browser.reason==='browser-launch-unavailable'?MAX_LAUNCHES:0):null;
 need(Array.isArray(attempts)&&(expected===null?attempts.length>0&&attempts.length<=MAX_LAUNCHES:attempts.length===expected)&&attempts.every((a,i)=>
  a&&Object.keys(a).length===2&&(COMMANDS.includes(a.command)||a.command==='configured')&&STARTUP_OUTCOMES.includes(a.outcome)&&
  (a.outcome==='connected')===(expected===null&&i===attempts.length-1)),'Invalid browser startup diagnostics');
}
function* discoverBrowsers(run=spawnSync){
 // Lazy, fixed installed commands only; never download/install software.
 for(const name of COMMANDS){
  const r=run(name,['--version'],{encoding:'utf8',timeout:5000,stdio:['ignore','pipe','ignore']});
  if(r.status===0&&/Chrom(?:ium|e)/i.test(r.stdout||''))yield {name,version:r.stdout.trim().slice(0,100)}
 }
}
function discoverBrowser(run=spawnSync){return discoverBrowsers(run).next().value??null}
async function serveVerifiedFiles(dir,manifest){
 const handler=await packageHandler(dir,manifest);
 const server=http.createServer((req,res)=>['GET','HEAD'].includes(req.method)?handler(req,res):res.writeHead(404).end());
 await new Promise((ok,fail)=>{server.once('error',fail);server.listen(0,'127.0.0.1',ok)});return {origin:'http://127.0.0.1:'+server.address().port,close:()=>new Promise(resolve=>{server.closeAllConnections();server.close(resolve)})}
}
function connect(wsUrl){
 return new Promise((resolve,reject)=>{
  const ws=new WebSocket(wsUrl),pending=new Map(),events=new Map();let next=0,closed=false;
  let handshake=setTimeout(()=>{ws.close();reject(Error('Browser CDP connection timeout'))},10000);
  const failAll=()=>{closed=true;for(const p of pending.values()){clearTimeout(p.timer);p.reject(Error('Browser CDP disconnected'))}pending.clear()};
  ws.addEventListener('open',()=>{clearTimeout(handshake);resolve({send(method,params={}){
   if(closed)return Promise.reject(Error('Browser CDP closed'));const id=++next;return new Promise((ok,fail)=>{const timer=setTimeout(()=>{pending.delete(id);fail(Error('Browser CDP timeout: '+method))},10000);pending.set(id,{resolve:ok,reject:fail,timer});try{ws.send(JSON.stringify({id,method,params}))}catch(e){clearTimeout(timer);pending.delete(id);fail(e)}})
  },on(method,handler){events.set(method,handler)},close(){failAll();ws.close()}})});
  ws.addEventListener('message',evt=>{let m;try{m=JSON.parse(String(evt.data))}catch{return}if(m.id){const p=pending.get(m.id);if(!p)return;clearTimeout(p.timer);pending.delete(m.id);m.error?p.reject(Error('Browser CDP method rejected')):p.resolve(m.result)}else{try{events.get(m.method)?.(m.params)}catch{}}});
  ws.addEventListener('error',()=>{clearTimeout(handshake);failAll();reject(Error('Browser CDP connection failed'))});ws.addEventListener('close',()=>{clearTimeout(handshake);failAll();reject(Error('Browser closed'))})
 });
}
async function launch(browser,recordFailure){
 const profile=fs.mkdtempSync(path.join(os.tmpdir(),'gese-browser-')),args=['--headless=new','--disable-gpu','--disable-dev-shm-usage','--disable-background-networking','--disable-component-update','--disable-default-apps','--disable-sync','--disable-extensions','--no-first-run','--no-default-browser-check','--remote-debugging-address=127.0.0.1','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'];
 // Sandboxing stays enabled. A missing/broken sandbox is explicitly not-run, not success.
 const child=spawn(browser.name,args,{stdio:'ignore'});let dead=false,spawnError=false;child.once('error',()=>{dead=true;spawnError=true});child.once('exit',()=>{dead=true});
 const close=async()=>{if(!dead){child.kill('SIGTERM');for(let i=0;i<20&&!dead;i++)await sleep(50);if(!dead)child.kill('SIGKILL')}try{fs.rmSync(profile,{recursive:true,force:true})}catch{}};
 let phase='port-timeout';
 try{
  const file=path.join(profile,'DevToolsActivePort');
  for(let i=0;i<100&&!dead&&(!fs.existsSync(file)||!fs.statSync(file).size);i++)await sleep(100);
  if(dead||!fs.existsSync(file))throw Error('Browser did not start');
  phase='invalid-port';
  const port=Number(fs.readFileSync(file,'utf8').split('\n')[0]);need(Number.isInteger(port)&&port>0&&port<=65535,'Invalid local debug port');
  phase='target-unavailable';
  const response=await fetch('http://127.0.0.1:'+port+'/json/list',{signal:AbortSignal.timeout(5000),redirect:'error',credentials:'omit'});
  need(response.ok,'No local debug target');
  const target=(await response.json()).find(x=>x.type==='page');
  need(target?.webSocketDebuggerUrl,'Missing page target');
  phase='endpoint-rejected';
  const url=new URL(target.webSocketDebuggerUrl);
  need(url.protocol==='ws:'&&['127.0.0.1','localhost'].includes(url.hostname)&&Number(url.port)===port&&!url.username&&!url.password,'Unexpected local debug endpoint');
  phase='cdp-unavailable';
  return {cdp:await connect(url.href),close};
 }catch{
  recordFailure(spawnError?'spawn-error':dead?'early-exit':phase);
  await close();return null
 }
}
async function browserSmoke(dir,manifest,{browser:preferred,launchBrowser=launch,run=spawnSync,delay=sleep}={}){
 const candidates=(preferred===undefined?discoverBrowsers(run):preferred?[preferred]:[])[Symbol.iterator]();
 const startup=[],first=candidates.next().value;
 let browser=first,proc;
 if(!browser)return {status:'not-run',reason:'no-working-installed-chromium',browser:null,startup,viewports:VIEWPORTS,checks:[]};
 // Only a clean null result before CDP acquisition permits another isolated launch.
 // Keep the immediate fallback, then allow one delayed attempt. No smoke-test reruns.
 for(let i=0;i<MAX_LAUNCHES;i++){
  if(i===2)await delay(1000);
  if(i)browser=candidates.next().value||first;
  const attempt={command:COMMANDS.includes(browser.name)?browser.name:'configured',outcome:'launch-unavailable'};
  proc=await launchBrowser(browser,reason=>{if(STARTUP_OUTCOMES.includes(reason)&&reason!=='connected')attempt.outcome=reason});
  startup.push(attempt);
  if(proc!==null){need(proc?.cdp&&typeof proc.close==='function','Invalid browser session');attempt.outcome='connected';break}
 }
 if(!proc)return {status:'not-run',reason:'browser-launch-unavailable',browser:browser.version,startup,viewports:VIEWPORTS,checks:[]};
 const {GROUPS}=await import('../review/wdi-snapshot.js');
 const year=new Date().getUTCFullYear(),version='a'.repeat(64);
 const fixtureMode={mode:'snapshot',schema:1,version,first:1960,last:year,economies:170,indicators:112,updated:year+'-01-01',fetchedAt:year+'-01-02T00:00:00.000Z'};
 const populationMode={schema:1,version,edition:'WPP 2024',togoUpdate:'2026-01-19',first:1950,lastEstimate:2023,last:2100,economies:170,
  ageGroups:[...Array.from({length:20},(_,i)=>5*i+'-'+(5*i+4)),'100+']};
 let snapshotTesting=false,snapshotReads=0,populationReads=0;
 let server;const report=[];const c=proc.cdp;let exceptions=0,failedResources=0,blocked=0,expectedBlocked=0,interceptErrors=0,currentPage=null,retiredBootstrap=null,retiredRequests=0,chartTesting=false,chartRequests=0,mapRetryAttempts=0,trendRetryAttempts=0,indicatorRetryAttempts=0,snapshotRetryAttempts=0,crossRetryAttempts=0,primaryRetryResponses=[];
 const evalJS=async expression=>{const r=await c.send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error('Browser evaluation error');return r.result.value};
 const wait=async expression=>{for(let i=0;i<100;i++){try{if(await evalJS(expression))return true}catch{}await sleep(80)}return false};
 const key=async(key,modifiers=0)=>{for(const params of keyEvents(key,modifiers))await c.send('Input.dispatchKeyEvent',params)};
 try{
  server=await serveVerifiedFiles(dir,manifest);
  c.on('Runtime.exceptionThrown',()=>exceptions++);
  c.on('Network.requestWillBeSent',ev=>{if(retiredBootstrap&&ev.request.url===retiredBootstrap)retiredRequests++});
  c.on('Network.responseReceived',ev=>{if(ev.response.url.startsWith(server.origin+'/')&&ev.response.status>=400&&(['Document','Script','Stylesheet'].includes(ev.type)||ev.response.url.startsWith(server.origin+'/series/')))failedResources++});
  // Block every external request. All tested pages and modules are the verified package.
  c.on('Fetch.requestPaused',ev=>{
   if(snapshotTesting&&ev.request.method==='GET'&&ev.request.url.startsWith(server.origin+'/')){
    const file=ev.request.url.slice(server.origin.length),match=new RegExp('^/wdi-snapshots/'+version+'/(HKG|USA|CAN)/(\\d+)\\.json$').exec(file);
    const population=new RegExp('^/population-snapshots/'+version+'/(HKG|CAN)\\.json$').exec(file);
    if(file==='/population-source.json'||population){
     populationReads++;
     const payload=population?{schema:1,economy:population[1],years:Array.from({length:151},()=>Array.from({length:42},(_,i)=>i%2?20:10))}:populationMode;
     c.send('Fetch.fulfillRequest',{requestId:ev.requestId,responseCode:200,responseHeaders:[{name:'Content-Type',value:'application/json'}],body:Buffer.from(JSON.stringify(payload)).toString('base64')}).catch(()=>interceptErrors++);return;
    }
    if(file==='/wdi-source.json'||match){
     snapshotReads++;
     const shard=match&&{version,economy:match[1],group:Number(match[2]),series:Object.fromEntries(GROUPS[Number(match[2])].map(code=>[
      code,[[year-3,2.5,'',''],[year-2,match[1]==='HKG'?0:17.123456789,'',''],[year-1,10,'F','Synthetic observation']]
     ]))};
     c.send('Fetch.fulfillRequest',{requestId:ev.requestId,responseCode:200,responseHeaders:[{name:'Content-Type',value:'application/json'}],body:Buffer.from(JSON.stringify(shard||fixtureMode)).toString('base64')}).catch(()=>interceptErrors++);return;
    }
   }
   const fixture=chartTesting?chartFixture(ev.request):null;
   if(fixture!==null){chartRequests++;const fail=ev.request.url===CHART_URL.replace('/HKG/','/USA/').replace('2019:2025','2024:2024')&&++mapRetryAttempts===1||ev.request.url===CHART_URL.replace('/HKG/','/JPN/')&&++trendRetryAttempts===1||ev.request.url===CHART_URL.replace('/NY.GDP.MKTP.CD?', '/SP.POP.GROW?')&&++indicatorRetryAttempts===1||ev.request.url===CHART_URL.replace('/NY.GDP.MKTP.CD?', '/SL.UEM.TOTL.ZS?')&&++snapshotRetryAttempts===1||ev.request.url===CHART_URL.replace('/HKG/','/USA/').replace('/NY.GDP.MKTP.CD?', '/NY.GDP.PCAP.CD?')&&++crossRetryAttempts===1;const override=primaryRetryResponses.shift(),headers=[{name:'Content-Type',value:'application/json'},{name:'Access-Control-Allow-Origin',value:'*'}];if(override?.retryAfter)headers.push({name:'Retry-After',value:'120'},{name:'Access-Control-Expose-Headers',value:'Retry-After'});c.send('Fetch.fulfillRequest',{requestId:ev.requestId,responseCode:override?.status??(fail?503:200),responseHeaders:headers,body:Buffer.from(fixture).toString('base64')}).catch(()=>interceptErrors++);return}
   const url=ev.request.url,local=url.startsWith(server.origin+'/')||/^(?:data|blob):/.test(url);if(!local){if(expectedOfflineRequest(currentPage,ev.request))expectedBlocked++;else blocked++}c.send(local?'Fetch.continueRequest':'Fetch.failRequest',local?{requestId:ev.requestId}:{requestId:ev.requestId,errorReason:'BlockedByClient'}).catch(()=>interceptErrors++)});
  for(const m of ['Page.enable','Runtime.enable','Network.enable'])await c.send(m);await c.send('Fetch.enable',{patterns:[{urlPattern:'*'}]});
  await c.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
  for(const viewport of VIEWPORTS){
   await c.send('Emulation.setDeviceMetricsOverride',{width:viewport.width,height:viewport.height,deviceScaleFactor:1,mobile:false});
   for(const {page,bootstrap} of manifest.pages){
    const row={page,viewport:viewport.id,checks:[],horizontalOverflowPx:null,exceptions:0,failedResources:0,blockedExternalRequests:0,expectedOfflineRequests:0,interceptErrors:0};const add=(id,pass)=>row.checks.push({id,passed:Boolean(pass)});exceptions=failedResources=blocked=expectedBlocked=interceptErrors=0;currentPage=page;
    const archived=fs.readFileSync(path.join(dir,'site',page),'utf8').includes('type="application/x-gese-archive"'),url=server.origin+'/'+page+(page==='index.html'?'?profile=USA':page==='wdi-review.html'?'?review=1':archived?'?archive=1':'');
    try{
     if(archived){
      retiredBootstrap=server.origin+'/'+bootstrap;retiredRequests=0;
      await c.send('Page.navigate',{url:server.origin+'/'+(page==='index.html'?'':page)});
      add('personal-default-explorer',await wait("location.href==="+JSON.stringify(server.origin+'/wdi-review.html')+"&&document.readyState==='complete'&&document.getElementById('legacy-review')?.hidden&&document.querySelectorAll('#explorer-map [data-map-cluster]').length>0&&document.getElementById('map-economy').options.length===171"));
      add('retired-module-not-requested',retiredRequests===0&&blocked===0&&expectedBlocked===0);
      add('quick-route-no-research-data',await evalJS("performance.getEntriesByType('resource').every(r=>!new URL(r.name).pathname.startsWith('/series/'))"));
      retiredBootstrap=null;
     }
     const nav=await c.send('Page.navigate',{url});need(!nav.errorText,'Browser navigation failed');
     const ready=await wait("location.href==="+JSON.stringify(url)+"&&document.readyState==='complete'&&!!document.querySelector('main h1')"+(page==='index.html'?"&&document.querySelector('main').getAttribute('aria-busy')==='false'&&document.querySelector('[data-profile-workspace=reported]')!==null&&!document.getElementById('route-retry')":page==='wdi-review.html'?"&&!document.getElementById('review-content').hidden":""));
     add('document-ready',ready);
     if(ready){
      if(readPageScope(fs.readFileSync(path.join(dir,'site',page),'utf8'))!==null){
       add('page-acceptance-scope',await evalJS('document.documentElement.dataset.releaseScope==='+JSON.stringify(manifest.sourceScope)));
       const scopePath=bootstrap.split('/').slice(0,2).join('/')+'/'+SCOPE_FILE;
       if(manifest.files.some(f=>f.path===scopePath))add('runtime-acceptance-scope',await evalJS('import('+JSON.stringify('./'+scopePath)+').then(m=>m.ACCEPTANCE_RELEASE_ID==='+JSON.stringify(manifest.sourceScope)+')'));
      }
      await c.send('Page.bringToFront');await key('Tab');
      add('first-keyboard-focus',await evalJS("document.activeElement?.matches('a.skip[href]')===true"));
      await key('Enter');
      add('skip-focus-target',await wait("document.activeElement===document.querySelector('main')"));
      row.horizontalOverflowPx=await evalJS('Math.max(0,document.documentElement.scrollWidth-document.documentElement.clientWidth)');
      if(page==='recovery.html'){
       // Stage 70: exercise only synthetic, local JSON metadata in both viewports.
       add('simple-recovery-default',await wait("document.getElementById('policy').textContent==='continuity-v2'&&['cli-commands','objectives','runbook-details','record-details'].every(id=>!document.getElementById(id).open)&&document.getElementById('summary').hidden&&document.getElementById('report-summary').hidden"));
       await evalJS("document.querySelector('#cli-commands summary').focus()");await key('Enter');
       add('simple-recovery-disclosure',await wait("document.getElementById('cli-commands').open&&document.querySelector('#cli-commands pre').textContent.includes('--backup')"));
       await key('Enter');add('simple-recovery-collapse',await wait("!document.getElementById('cli-commands').open"));
       await evalJS("document.getElementById('inspect').focus()");await key('Enter');
       add('simple-recovery-missing-record',await wait("document.getElementById('feedback').textContent.includes('拒絕匯入')&&document.getElementById('summary').hidden"));
       const {CRITICAL,assessment}=await import('../recovery/policy.js'),hash=v=>require('node:crypto').createHash('sha256').update(v).digest('hex'),time='2026-01-01T00:00:00.000Z',sha=hash('x');
       const files=[...CRITICAL].sort().map(path=>({path,bytes:1,sha256:sha,mode:'100644',gitBlob:null}));
       const body={schemaVersion:'2.0.0',policyVersion:'continuity-v2',scope:manifest.sourceScope,sourceCommit:null,captureKind:'unbound-local',createdAt:time,files,totalBytes:files.length,payloadSha256:hash(JSON.stringify(files)),storage:{format:'sha256-objects',objects:1,bytes:1}};
       const fixture={...body,snapshotId:'snapshot-'+hash(JSON.stringify(body))};
       const rehearsal={schemaVersion:fixture.schemaVersion,policyVersion:fixture.policyVersion,snapshotId:fixture.snapshotId,sourceCommit:null,scope:fixture.scope,startedAt:time,completedAt:'2026-01-01T00:00:01.000Z',status:'verified-isolated-restore',filesVerified:files.length,bytesVerified:files.length,assessment:assessment(time,time,1000)};
       const choose=async(id,value)=>evalJS("(()=>{const t=new DataTransfer();t.items.add(new File(["+JSON.stringify(JSON.stringify(value,null,2)+'\n')+"],'synthetic.json',{type:'application/json'}));const input=document.getElementById("+JSON.stringify(id)+");input.files=t.files;input.dispatchEvent(new Event('change'));return true})()");
       await choose('manifest-file',fixture);await choose('report-file',rehearsal);await evalJS("document.getElementById('inspect').click()");
       add('simple-recovery-record-summary',await wait("!document.getElementById('summary').hidden&&!document.getElementById('report-summary').hidden&&document.getElementById('storage-size').textContent.includes('1 個去重物件')&&document.getElementById('duration').textContent==='1.00 秒'&&document.getElementById('feedback').textContent.includes('未讀取實際備份')&&!document.getElementById('record-details').open"));
       await evalJS("document.querySelector('#record-details summary').focus()");await key('Enter');
       add('simple-recovery-detail-on-demand',await wait("document.getElementById('record-details').open&&document.getElementById('snapshot-id').textContent.startsWith('snapshot-')"));
       await choose('manifest-file',{...fixture,storage:{...fixture.storage,objects:2}});await evalJS("document.getElementById('inspect').click()");
       add('simple-recovery-reject-tamper',await wait("document.getElementById('feedback').textContent.includes('拒絕匯入')&&document.getElementById('summary').hidden&&document.getElementById('report-summary').hidden"));
       await evalJS("document.getElementById('clear').focus()");await key('Enter');
       add('simple-recovery-clear',await wait("document.getElementById('manifest-file').files.length===0&&document.getElementById('report-file').files.length===0&&document.getElementById('summary').hidden&&document.getElementById('report-summary').hidden&&!document.getElementById('record-details').open"));
       add('simple-recovery-responsive',await evalJS('document.documentElement.scrollWidth<=document.documentElement.clientWidth+1'));
      }
      if(page==='monitoring.html'){
       add('monitoring-offline-fallback',await wait("document.getElementById('monitor-detail').textContent.includes('未能讀取 GitHub 紀錄')&&document.getElementById('ci-detail').textContent.includes('未能讀取 GitHub 紀錄')"));
       add('monitoring-expected-request-blocked',expectedBlocked===2);
      }
      if(page==='wdi-review.html'){
       add('review-lazy-cold-shell',await evalJS("['worklist-audit','review-findings','findings-reconciliation'].every(id=>!!document.getElementById(id+'-load'))&&!document.getElementById('audit-run')&&!document.getElementById('findings-work')&&!document.getElementById('reconcile-work')"));
       add('review-lazy-cold-network',await evalJS("!performance.getEntriesByType('resource').some(r=>/review\\/(?:worklist-audit-panel|findings-panel|findings-reconciliation-panel|remediation-progress-panel)\\.js$/.test(r.name))"));

       add('release-readiness-summary',await evalJS("document.getElementById('readiness-mapping-gap').textContent==='715'&&document.getElementById('readiness-formal-count').textContent==='0'&&document.querySelectorAll('#readiness-series-body tr').length===5"));
       add('readiness-filter-queue',await evalJS("document.querySelector('#readiness-issues li:nth-child(2) button').click();document.getElementById('filter-readiness').value==='missing'&&document.getElementById('result-count').textContent.includes('3 / 715')&&document.activeElement.id==='review-queue'"));
       await evalJS("document.getElementById('reset').click();document.getElementById('readiness-series').value='NY.GDP.MKTP.KD.ZG';document.getElementById('readiness-year').value='2024';document.getElementById('readiness-preview-run').focus()");
       await key('Enter');
       add('readiness-explicit-preview',await wait("document.getElementById('readiness-preview-status').textContent.includes('2 個可能同契約組別')&&document.getElementById('readiness-preview').textContent.includes('EUU 與 DEU 重疊')&&document.getElementById('readiness-preview').textContent.includes('只有單一經濟體：IND')"));
       add('readiness-preview-invalidates',await evalJS("document.getElementById('readiness-year').value='2023';document.getElementById('readiness-year').dispatchEvent(new Event('change'));document.getElementById('readiness-preview').children.length===0"));
       add('review-plan-all-filter-blocked',await evalJS("document.getElementById('plan-add-filtered').disabled&&document.getElementById('plan-progress').textContent.includes('清單 0 / 30')"));
       await evalJS("document.getElementById('filter-readiness').value='missing';document.getElementById('filter-readiness').dispatchEvent(new Event('change'));document.getElementById('plan-add-filtered').focus()");
       await key('Enter');
       add('review-plan-add-filter',await evalJS("document.querySelectorAll('#plan-rows tr[data-plan-id]').length===3&&document.getElementById('plan-progress').textContent.includes('尚未覆核 3')&&document.getElementById('plan-add-filtered').disabled"));
       await evalJS("document.getElementById('plan-next').focus()");await key('Enter');
       add('review-plan-open-exact-detail',await evalJS("!document.getElementById('record-detail').hidden&&document.activeElement.id==='record-detail'&&document.getElementById('detail-fields').textContent.includes(document.querySelector('#plan-rows tr[data-plan-id]').dataset.planId)"));
       await evalJS("document.getElementById('plan-add-detail').click()");
       add('review-plan-deduplicate',await evalJS("document.querySelectorAll('#plan-rows tr[data-plan-id]').length===3&&document.getElementById('plan-feedback').textContent.includes('已加入 0 筆')"));
       const model=await require('./review/packet').readModel('WDI-CORE-921E25BD81C51A40EC453299'),{createReviewPlan}=await import('../review/plan-model.js');
       const handoff=await createReviewPlan(model,'preview',model.rows.filter(o=>o.value!==null).slice(0,2).map(o=>o.id));
       const injectPlan=async value=>evalJS("(()=>{const t=new DataTransfer();t.items.add(new File(["+JSON.stringify(JSON.stringify(value))+"],'worklist.json',{type:'application/json'}));const input=document.getElementById('plan-import');input.files=t.files;input.dispatchEvent(new Event('change'));return true})()");
       await injectPlan({...handoff,sha256:'0'.repeat(64)});
       add('review-plan-tamper-blocked',await wait("document.getElementById('plan-feedback').textContent.includes('SHA-256 不符')&&document.getElementById('plan-import-preview').hidden&&document.querySelectorAll('#plan-rows tr[data-plan-id]').length===3"));
       await injectPlan(handoff);
       add('review-plan-import-preview-only',await wait("!document.getElementById('plan-import-preview').hidden&&document.querySelectorAll('#plan-import-rows li').length===2&&document.querySelectorAll('#plan-rows tr[data-plan-id]').length===3"));
       await evalJS("document.getElementById('plan-import-cancel').click()");
       add('review-plan-cancel-preserves',await evalJS("document.getElementById('plan-import-preview').hidden&&document.querySelectorAll('#plan-rows tr[data-plan-id]').length===3"));
       await injectPlan(handoff);await wait("!document.getElementById('plan-import-preview').hidden");
       await evalJS("document.getElementById('plan-import-apply').focus()");await key('Enter');
       add('review-plan-explicit-replace',await evalJS("document.getElementById('plan-import-preview').hidden&&JSON.stringify([...document.querySelectorAll('#plan-rows tr[data-plan-id]')].map(x=>x.dataset.planId))==="+JSON.stringify(JSON.stringify(handoff.observationIds))+"&&document.getElementById('plan-progress').textContent.includes('尚未覆核 2')&&document.getElementById('review-count-pending').textContent==='715'"));
       await evalJS("document.querySelector('#plan-rows tr[data-plan-id] td:last-child button:last-child').click()");
       add('review-plan-remove',await evalJS("document.querySelectorAll('#plan-rows tr[data-plan-id]').length===1"));
       await evalJS("document.getElementById('plan-clear').click()");
       add('review-plan-clear',await evalJS("document.querySelectorAll('#plan-rows tr[data-plan-id]').length===0&&document.getElementById('review-count-pending').textContent==='715'"));
       await evalJS("document.getElementById('worklist-audit-load').focus()");await key('Enter');
       add('review-lazy-audit-load',await wait("!!document.getElementById('audit-run')&&!document.getElementById('worklist-audit-load')&&document.getElementById('worklist-audit').getAttribute('aria-busy')==='false'&&document.activeElement.id==='worklist-audit'"));
       add('review-lazy-audit-isolation',await evalJS("!!document.getElementById('review-findings-load')&&!!document.getElementById('findings-reconciliation-load')&&!performance.getEntriesByType('resource').some(r=>/review\\/(?:findings-panel|findings-reconciliation-panel|remediation-progress-panel)\\.js$/.test(r.name))"));
       add('worklist-audit-initial',await evalJS("document.getElementById('audit-run').disabled&&document.getElementById('audit-results').hidden"));
       const ids=model.rows.filter(o=>o.value!==null).slice(0,3).map(o=>o.id);
       const aa=await createReviewPlan(model,'preview',ids.slice(0,2)),bb=await createReviewPlan(model,'preview',ids.slice(1,3));
       const injectAudit=async values=>evalJS("(()=>{const t=new DataTransfer();const values="+JSON.stringify(values)+";values.forEach((x,i)=>t.items.add(new File([JSON.stringify(x)],'selection-'+i+'.json',{type:'application/json'})));const f=document.getElementById('audit-files');f.files=t.files;f.dispatchEvent(new Event('change'));return true})()");
       await injectAudit(Array.from({length:9},()=>aa));
       add('worklist-audit-file-limit',await evalJS("document.getElementById('audit-run').disabled&&document.getElementById('audit-results').hidden&&document.getElementById('audit-feedback').textContent.includes('2–8')"));
       await injectAudit([aa,bb,aa,{...bb,sha256:'0'.repeat(64)}]);
       add('worklist-audit-explicit-start',await evalJS("!document.getElementById('audit-run').disabled&&document.getElementById('audit-results').hidden"));
       await evalJS("document.getElementById('audit-run').focus()");await key('Enter');
       add('worklist-audit-partial-totals',await wait("!document.getElementById('audit-results').hidden&&document.getElementById('audit-summary').textContent.includes('不同有效 2 · 完全重複 1 · 無效 1 · 去重列入 3 / 715 筆 · 重疊 1 筆 · 重複列入次數 1 · 未列入 712 筆')&&document.getElementById('audit-summary').textContent.includes('部分檔案未通過')"));
       add('worklist-audit-input-statuses',await evalJS("[...document.querySelectorAll('#audit-inputs tr')].map(x=>x.dataset.auditStatus).join(',')==='verified,verified,duplicate,invalid'&&document.querySelectorAll('#audit-series tr').length===8"));
       add('worklist-audit-exact-overlap',await evalJS("document.querySelectorAll('#audit-rows tr[data-audit-id]').length===1&&document.querySelector('#audit-rows tr[data-audit-id]').dataset.auditId==="+JSON.stringify(ids[1])+"&&document.querySelector('#audit-rows tr[data-audit-id]').textContent.includes('#1、#2')"));
       await evalJS("document.querySelector('#audit-rows button').focus()");await key('Enter');
       add('worklist-audit-detail-navigation',await evalJS("document.activeElement.id==='record-detail'&&document.getElementById('detail-fields').textContent.includes("+JSON.stringify(ids[1])+")"));
       await evalJS("document.getElementById('plan-add-detail').click();document.getElementById('audit-status').value='unlisted';document.getElementById('audit-status').dispatchEvent(new Event('change'))");
       add('worklist-audit-unlisted-pagination',await evalJS("document.querySelectorAll('#audit-rows tr[data-audit-id]').length===25&&document.getElementById('audit-page').textContent.includes('1–25 / 712')"));
       await evalJS("document.getElementById('audit-next').focus()");await key('Enter');
       add('worklist-audit-next-page',await evalJS("document.getElementById('audit-page').textContent.includes('26–50 / 712')"));
       await evalJS("document.getElementById('audit-series-filter').value="+JSON.stringify(model.rows.find(o=>o.id===ids[0]).seriesCode)+";document.getElementById('audit-series-filter').dispatchEvent(new Event('change'))");
       add('worklist-audit-series-filter',await evalJS("document.getElementById('audit-page').textContent.includes('1–25 / 140')"));
       await injectAudit([aa,aa]);
       add('worklist-audit-reselection-clears',await evalJS("document.getElementById('audit-results').hidden&&document.querySelectorAll('#audit-rows tr').length===0"));
       await evalJS("document.getElementById('audit-run').click()");
       add('worklist-audit-single-distinct-warning',await wait("!document.getElementById('audit-results').hidden&&document.getElementById('audit-summary').textContent.includes('有效且不同的清單不足兩份')&&document.getElementById('audit-summary').textContent.includes('重疊 0 筆')"));
       add('gap-plan-insufficient-blocked',await evalJS("document.getElementById('gap-generate').disabled&&document.getElementById('gap-results').hidden"));
       await injectAudit([aa,bb,{...aa,sha256:'0'.repeat(64)}]);await evalJS("document.getElementById('audit-run').click()");
       add('gap-plan-partial-blocked',await wait("!document.getElementById('audit-results').hidden&&document.getElementById('gap-generate').disabled&&document.getElementById('gap-feedback').textContent.includes('沒有無效檔案')"));
       await injectAudit([aa,bb,aa]);await evalJS("document.getElementById('audit-run').click()");
       add('gap-plan-explicit-generation',await wait("!document.getElementById('gap-generate').disabled&&document.getElementById('gap-results').hidden"));
       await evalJS("document.getElementById('gap-generate').focus()");await key('Enter');
       const gapIds=model.rows.map(o=>o.id).filter(id=>!ids.includes(id)).sort();
       add('gap-plan-full-partition',await evalJS("document.getElementById('gap-summary').textContent.includes('核對未列入 712 筆 · 本次規劃 712 筆 · 篩選外 0 筆 · 24 組')&&document.getElementById('gap-group').options.length===24&&JSON.stringify([...document.querySelectorAll('#gap-rows tr')].map(x=>x.dataset.gapId))==="+JSON.stringify(JSON.stringify(gapIds.slice(0,30)))));
       await evalJS("document.getElementById('gap-group').value='24';document.getElementById('gap-group').dispatchEvent(new Event('change'))");
       add('gap-plan-final-group',await evalJS("document.getElementById('gap-group-status').textContent.includes('第 24 / 24 組 · 22 筆')&&JSON.stringify([...document.querySelectorAll('#gap-rows tr')].map(x=>x.dataset.gapId))==="+JSON.stringify(JSON.stringify(gapIds.slice(690)))));
       await evalJS("document.querySelector('#gap-rows button').focus()");await key('Enter');
       add('gap-plan-exact-detail',await evalJS("document.activeElement.id==='record-detail'&&document.getElementById('detail-fields').textContent.includes("+JSON.stringify(gapIds[690])+")"));
       await evalJS("document.getElementById('gap-size').value='10';document.getElementById('gap-size').dispatchEvent(new Event('change'))");
       add('gap-plan-condition-invalidates',await evalJS("document.getElementById('gap-results').hidden&&document.getElementById('gap-download').disabled&&document.querySelectorAll('#gap-rows tr').length===0"));
       await evalJS("document.getElementById('gap-grade').value='B';document.getElementById('gap-grade').dispatchEvent(new Event('change'));document.getElementById('gap-generate').click()");
       add('gap-plan-empty-no-export',await evalJS("document.getElementById('gap-summary').textContent.includes('本次規劃 0 筆 · 篩選外 712 筆 · 0 組')&&document.getElementById('gap-download').disabled"));
       await evalJS("document.getElementById('gap-grade').value='C';document.getElementById('gap-grade').dispatchEvent(new Event('change'));document.getElementById('gap-generate').click()");
       const missingIds=model.rows.filter(o=>model.quality(o.id).grade==='C').map(o=>o.id).filter(id=>!ids.includes(id)).sort();
       add('gap-plan-quality-filter',await evalJS("document.getElementById('gap-summary').textContent.includes('本次規劃 3 筆 · 篩選外 709 筆 · 1 組')&&JSON.stringify([...document.querySelectorAll('#gap-rows tr')].map(x=>x.dataset.gapId))==="+JSON.stringify(JSON.stringify(missingIds))));
       // Intercept only the test download anchor, retain the actual generated Blob and validate its Stage 36 bytes.
       await evalJS("(()=>{const original=URL.createObjectURL,click=HTMLAnchorElement.prototype.click;window.__gapTest={original,click,blob:null,name:null};URL.createObjectURL=function(b){window.__gapTest.blob=b;return original.call(URL,b)};HTMLAnchorElement.prototype.click=function(){if(this.download.startsWith('gese-wdi-review-worklist-')){window.__gapTest.name=this.download;return}return click.call(this)};document.getElementById('gap-download').focus();return true})()");await key('Enter');
       add('gap-plan-download-trigger',await wait("window.__gapTest.blob!==null&&window.__gapTest.name!==null&&document.getElementById('gap-feedback').textContent.includes('已觸發第 1 組 3 筆')"));
       const gapText=await evalJS("window.__gapTest.blob.text()"),{readReviewPlan}=await import('../review/plan-model.js');
       const verifiedGap=await readReviewPlan(model,'preview',new Blob([gapText]));
       add('gap-plan-stage36-compatible',JSON.stringify(verifiedGap.observationIds)===JSON.stringify(missingIds)&&await evalJS("window.__gapTest.name==='gese-wdi-review-worklist-preview-"+verifiedGap.sha256.slice(0,12)+".json'"));
       await evalJS("window.__gapTest.blob=null;window.__gapTest.name=null;document.getElementById('gap-download').click();document.getElementById('gap-grade').value='A';document.getElementById('gap-grade').dispatchEvent(new Event('change'))");
       await sleep(150);
       add('gap-plan-stale-download-cancelled',await evalJS("window.__gapTest.blob===null&&window.__gapTest.name===null&&document.getElementById('gap-results').hidden"));
       await evalJS("URL.createObjectURL=window.__gapTest.original;HTMLAnchorElement.prototype.click=window.__gapTest.click;delete window.__gapTest;document.getElementById('gap-generate').click()");
       await injectAudit([aa,bb]);
       add('gap-plan-audit-reselection-invalidates',await evalJS("document.getElementById('gap-results').hidden&&document.getElementById('gap-generate').disabled&&document.getElementById('gap-download').disabled"));
       await evalJS("document.getElementById('audit-clear').click()");
       add('gap-plan-preserves-workspace',await evalJS("document.getElementById('gap-results').hidden&&document.querySelectorAll('#plan-rows tr[data-plan-id]').length===1&&document.getElementById('review-count-pending').textContent==='715'"));
       await evalJS("document.getElementById('audit-clear').click()");
       add('worklist-audit-clear-preserves-workspace',await evalJS("document.getElementById('audit-results').hidden&&document.querySelectorAll('#plan-rows tr[data-plan-id]').length===1&&document.getElementById('review-count-pending').textContent==='715'"));
       // Stage 39: multi-selection collection, 715-row closure and bounded input paging.
       const appendAudit=async values=>evalJS("(()=>{const t=new DataTransfer();const values="+JSON.stringify(values)+";values.forEach((x,i)=>t.items.add(new File([JSON.stringify(x)],'followup-'+i+'.json',{type:'application/json'})));const f=document.getElementById('audit-append');f.files=t.files;f.dispatchEvent(new Event('change'));return true})()");
       add('worklist-collection-empty',await evalJS("document.getElementById('audit-staged-count').textContent.includes('0 / 80')&&document.getElementById('audit-remove').disabled&&document.getElementById('audit-run').disabled"));
       add('collection-snapshot-initial',await evalJS("document.getElementById('collection-snapshot-export').disabled&&document.getElementById('collection-snapshot-preview').hidden"));

       await appendAudit([aa]);
       add('worklist-collection-single-staged',await evalJS("document.getElementById('audit-staged-count').textContent.includes('1 / 80')&&document.getElementById('audit-run').disabled&&!document.getElementById('audit-remove').disabled"));
       await evalJS("document.getElementById('audit-remove').focus()");await key('Enter');
       add('worklist-collection-remove-last',await evalJS("document.getElementById('audit-staged-count').textContent.includes('0 / 80')&&document.getElementById('audit-remove').disabled"));
       await injectAudit([aa,bb]);await appendAudit(Array(9).fill(aa));
       add('worklist-collection-selection-limit-atomic',await evalJS("document.getElementById('audit-staged-count').textContent.includes('2 / 80')&&document.getElementById('audit-feedback').textContent.includes('1–8')"));
       const followups=[];for(let i=0;i<gapIds.length;i+=30)followups.push(await createReviewPlan(model,'preview',gapIds.slice(i,i+30)));
       for(let i=0;i<followups.length;i+=8)await appendAudit(followups.slice(i,i+8));
       add('worklist-collection-staged-full-scope',await evalJS("document.getElementById('audit-staged-count').textContent.includes('26 / 80')&&document.getElementById('audit-staged-slot').options.length===26&&document.getElementById('audit-results').hidden"));
       await appendAudit([{...aa,sha256:'0'.repeat(64)}]);await evalJS("document.getElementById('audit-run').focus()");await key('Enter');
       add('worklist-collection-partial-100-blocked',await wait("!document.getElementById('audit-results').hidden&&document.getElementById('audit-summary').textContent.includes('去重列入 715 / 715 筆')&&document.getElementById('audit-coverage-status').textContent.includes('100.00% · 無法確認完整選取覆蓋')&&document.getElementById('gap-generate').disabled"));
       add('collection-snapshot-partial-blocked',await evalJS("document.getElementById('collection-snapshot-export').disabled&&document.getElementById('collection-snapshot-feedback').textContent.includes('沒有無效檔案')"));

       await evalJS("document.getElementById('audit-input-filter').value='invalid';document.getElementById('audit-input-filter').dispatchEvent(new Event('change'))");
       add('worklist-collection-invalid-filter',await evalJS("document.querySelectorAll('#audit-inputs tr[data-audit-status]').length===1&&document.querySelector('#audit-inputs tr[data-audit-status]').dataset.auditSlot==='27'&&document.getElementById('audit-input-page').textContent.includes('1–1 / 1')"));
       await evalJS("document.querySelector('#audit-inputs button').focus()");await key('Enter');
       add('worklist-collection-remove-invalid',await evalJS("document.getElementById('audit-staged-count').textContent.includes('26 / 80')&&document.getElementById('audit-results').hidden&&document.getElementById('gap-generate').disabled&&document.getElementById('audit-feedback').textContent.includes('已移除 #27')"));
       await evalJS("document.getElementById('audit-run').click()");
       add('worklist-collection-complete-715',await wait("!document.getElementById('audit-results').hidden&&document.getElementById('audit-summary').textContent.includes('不同有效 26 · 完全重複 0 · 無效 0 · 去重列入 715 / 715 筆 · 重疊 1 筆 · 重複列入次數 1 · 未列入 0 筆')&&document.getElementById('audit-coverage-status').textContent.includes('已完整列入本批次的所有觀測；不表示實際覆核完成')"));
       add('worklist-collection-first-input-page',await evalJS("document.getElementById('audit-input-page').textContent.includes('1–20 / 26')&&document.querySelectorAll('#audit-inputs tr[data-audit-slot]').length===20"));
       await evalJS("document.getElementById('audit-input-next').focus()");await key('Enter');
       add('worklist-collection-last-input-page',await evalJS("document.getElementById('audit-input-page').textContent.includes('21–26 / 26')&&document.querySelector('#audit-inputs tr').dataset.auditSlot==='21'&&document.getElementById('audit-input-next').disabled"));
       await evalJS("document.getElementById('gap-generate').click()");
       add('worklist-collection-complete-gap-empty',await evalJS("document.getElementById('gap-summary').textContent.includes('核對未列入 0 筆 · 本次規劃 0 筆 · 篩選外 0 筆 · 0 組')&&document.getElementById('gap-download').disabled"));
       for(let i=0;i<54;i+=8)await appendAudit(Array(Math.min(8,54-i)).fill(aa));
       await appendAudit([bb]);
       add('worklist-collection-cap-atomic',await evalJS("document.getElementById('audit-staged-count').textContent.includes('80 / 80')&&document.getElementById('audit-results').hidden&&document.getElementById('audit-feedback').textContent.includes('最多 80')&&!document.getElementById('audit-run').disabled"));
       await evalJS("document.getElementById('audit-run').click()");
       add('worklist-collection-dedup-80',await wait("!document.getElementById('audit-results').hidden&&document.getElementById('audit-summary').textContent.includes('已核對 80 份 · 不同有效 26 · 完全重複 54 · 無效 0 · 去重列入 715 / 715 筆')&&document.getElementById('audit-coverage-status').textContent.includes('已完整列入')"));
       add('collection-snapshot-export-enabled',await evalJS("!document.getElementById('collection-snapshot-export').disabled"));
       await evalJS("(()=>{const original=URL.createObjectURL,click=HTMLAnchorElement.prototype.click;window.__collectionTest={original,click,blob:null,name:null};URL.createObjectURL=function(b){window.__collectionTest.blob=b;return original.call(URL,b)};HTMLAnchorElement.prototype.click=function(){if(this.download.startsWith('gese-wdi-worklist-collection-')){window.__collectionTest.name=this.download;return}return click.call(this)};document.getElementById('collection-snapshot-export').focus();return true})()");await key('Enter');
       add('collection-snapshot-download',await wait("window.__collectionTest.blob!==null&&window.__collectionTest.name!==null&&document.getElementById('collection-snapshot-feedback').textContent.includes('已觸發 80 份')"));
       const collectionText=await evalJS("window.__collectionTest.blob.text()"),{readCollectionSnapshot}=await import('../review/collection-snapshot.js');
       const checkedCollection=await readCollectionSnapshot(model,'preview',new Blob([collectionText]));
       add('collection-snapshot-exact-80-members',checkedCollection.snapshot.worklists.length===80&&checkedCollection.audit.distinctValid===26&&checkedCollection.audit.duplicates===54&&checkedCollection.audit.covered===715&&checkedCollection.audit.overlap===1&&await evalJS("window.__collectionTest.name==='gese-wdi-worklist-collection-preview-"+checkedCollection.snapshot.sha256.slice(0,12)+".json'"));
       await evalJS("URL.createObjectURL=window.__collectionTest.original;HTMLAnchorElement.prototype.click=window.__collectionTest.click;delete window.__collectionTest");

       await evalJS("document.getElementById('audit-input-filter').value='duplicate';document.getElementById('audit-input-filter').dispatchEvent(new Event('change'))");
       add('worklist-collection-duplicate-page',await evalJS("document.getElementById('audit-input-page').textContent.includes('1–20 / 54')&&document.querySelector('#audit-inputs tr').dataset.auditSlot==='27'&&[...document.querySelectorAll('#audit-inputs tr[data-audit-status]')].every(x=>x.dataset.auditStatus==='duplicate')"));
       await evalJS("document.getElementById('audit-staged-slot').value='3';document.getElementById('audit-remove').click()");
       add('worklist-collection-remove-reopens-gap',await evalJS("document.getElementById('audit-staged-count').textContent.includes('79 / 80')&&document.getElementById('audit-results').hidden&&document.getElementById('gap-download').disabled"));
       await evalJS("document.getElementById('audit-run').click()");
       add('worklist-collection-recomputed-gap',await wait("!document.getElementById('audit-results').hidden&&document.getElementById('audit-summary').textContent.includes('去重列入 685 / 715 筆')&&document.getElementById('audit-coverage-status').textContent.includes('仍有 30 筆')"));
       await evalJS("document.getElementById('audit-run').click();document.getElementById('audit-clear').click()");await sleep(150);
       add('worklist-collection-stale-read-cancelled',await evalJS("document.getElementById('audit-results').hidden&&document.getElementById('audit-staged-count').textContent.includes('0 / 80')&&document.getElementById('audit-feedback').textContent.includes('已清除')"));
       add('worklist-collection-preserves-workspace',await evalJS("document.querySelectorAll('#plan-rows tr[data-plan-id]').length===1&&document.getElementById('review-count-pending').textContent==='715'"));
       // Stage 40: parse and validate snapshot before explicit replacement; old selection remains on cancel/error.
       const injectCollection=async value=>evalJS("(()=>{const t=new DataTransfer();t.items.add(new File(["+JSON.stringify(value)+"],'collection.json',{type:'application/json'}));const f=document.getElementById('collection-snapshot-import');f.files=t.files;f.dispatchEvent(new Event('change'));return true})()");
       await injectAudit([aa,bb]);await evalJS("document.getElementById('audit-run').click()");
       await wait("!document.getElementById('audit-results').hidden&&document.getElementById('audit-summary').textContent.includes('去重列入 3 / 715 筆')");
       await injectCollection(JSON.stringify({...checkedCollection.snapshot,sha256:'0'.repeat(64)}));
       add('collection-snapshot-tamper-rejected',await wait("document.getElementById('collection-snapshot-feedback').textContent.includes('SHA-256 不符')&&document.getElementById('collection-snapshot-preview').hidden&&document.getElementById('audit-staged-count').textContent.includes('2 / 80')&&!document.getElementById('audit-results').hidden"));
       await injectCollection(collectionText);
       add('collection-snapshot-preview-only',await wait("!document.getElementById('collection-snapshot-preview').hidden&&document.getElementById('collection-snapshot-summary').textContent.includes('已驗證 80 份 · 不同有效 26 · 完全重複 54 · 去重列入 715 / 715 筆')&&document.getElementById('collection-snapshot-sha').textContent==="+JSON.stringify(checkedCollection.snapshot.sha256)+"&&document.getElementById('audit-staged-count').textContent.includes('2 / 80')&&document.getElementById('audit-summary').textContent.includes('去重列入 3 / 715 筆')"));
       add('collection-snapshot-preview-wrap',await evalJS("(()=>{const x=document.getElementById('collection-snapshot-sha'),r=x.getBoundingClientRect(),p=x.parentElement.getBoundingClientRect();return r.right<=p.right+1&&r.left>=p.left-1})()"));
       await evalJS("document.getElementById('collection-snapshot-cancel').focus()");await key('Enter');
       add('collection-snapshot-cancel-preserves',await evalJS("document.getElementById('collection-snapshot-preview').hidden&&document.getElementById('audit-staged-count').textContent.includes('2 / 80')&&document.getElementById('collection-snapshot-feedback').textContent.includes('已取消')"));
       await injectCollection(collectionText);await wait("!document.getElementById('collection-snapshot-preview').hidden");
       await evalJS("document.getElementById('collection-snapshot-apply').focus()");await key('Enter');
       add('collection-snapshot-explicit-restore',await evalJS("document.getElementById('collection-snapshot-preview').hidden&&document.getElementById('audit-staged-count').textContent.includes('80 / 80')&&document.getElementById('audit-results').hidden&&document.getElementById('collection-snapshot-export').disabled&&document.activeElement.id==='audit-run'"));
       await key('Enter');
       add('collection-snapshot-reaudit-exact',await wait("!document.getElementById('audit-results').hidden&&document.getElementById('audit-summary').textContent.includes('已核對 80 份 · 不同有效 26 · 完全重複 54 · 無效 0 · 去重列入 715 / 715 筆 · 重疊 1 筆 · 重複列入次數 1 · 未列入 0 筆')"));
       await evalJS("(()=>{const original=URL.createObjectURL,click=HTMLAnchorElement.prototype.click;window.__collectionTest={original,click,blob:null,name:null};URL.createObjectURL=function(b){window.__collectionTest.blob=b;return original.call(URL,b)};HTMLAnchorElement.prototype.click=function(){if(this.download.startsWith('gese-wdi-worklist-collection-')){window.__collectionTest.name=this.download;return}return click.call(this)};document.getElementById('collection-snapshot-export').click();document.getElementById('audit-clear').click();return true})()");await sleep(150);
       add('collection-snapshot-stale-export-cancelled',await evalJS("window.__collectionTest.blob===null&&window.__collectionTest.name===null&&document.getElementById('collection-snapshot-export').disabled"));
       await evalJS("URL.createObjectURL=window.__collectionTest.original;HTMLAnchorElement.prototype.click=window.__collectionTest.click;delete window.__collectionTest");
       await evalJS("(()=>{const t=new DataTransfer();t.items.add(new File(["+JSON.stringify(collectionText)+"],'collection.json',{type:'application/json'}));const f=document.getElementById('collection-snapshot-import');f.files=t.files;f.dispatchEvent(new Event('change'));const next=new DataTransfer();next.items.add(new File(["+JSON.stringify(JSON.stringify(aa))+"],'next.json',{type:'application/json'}));const a=document.getElementById('audit-append');a.files=next.files;a.dispatchEvent(new Event('change'));return true})()");await sleep(150);
       add('collection-snapshot-stale-import-cancelled',await evalJS("document.getElementById('collection-snapshot-preview').hidden&&document.getElementById('audit-staged-count').textContent.includes('1 / 80')&&document.getElementById('audit-run').disabled"));
       await evalJS("(()=>{const t=new DataTransfer();t.items.add(new File([new Uint8Array(2*1024*1024+1)],'too-large.json',{type:'application/json'}));const f=document.getElementById('collection-snapshot-import');f.files=t.files;f.dispatchEvent(new Event('change'));return true})()");
       add('collection-snapshot-size-gate',await wait("document.getElementById('collection-snapshot-feedback').textContent.includes('2 MiB')&&document.getElementById('collection-snapshot-preview').hidden&&document.getElementById('audit-staged-count').textContent.includes('1 / 80')"));
       await evalJS("document.getElementById('audit-clear').click()");
       add('collection-snapshot-preserves-workspace',await evalJS("document.getElementById('collection-snapshot-preview').hidden&&document.querySelectorAll('#plan-rows tr[data-plan-id]').length===1&&document.getElementById('review-count-pending').textContent==='715'"));
       // Stage 41: independent snapshot scope and explicit handoff, never changes Stage 39 or the existing workbench.
       const findingsFile=async(id,value)=>evalJS("(()=>{const t=new DataTransfer();t.items.add(new File(["+JSON.stringify(value)+"],'findings.json',{type:'application/json'}));const f=document.getElementById('findings-"+id+"');f.files=t.files;f.dispatchEvent(new Event('change'));return true})()");
       const {openFindingsScope,createFinding,createFindingsReport,readFindingsReport,CHECK_KEYS}=await import('../review/findings-model.js');
       const findingsScope=await openFindingsScope(model,'preview',new Blob([collectionText]));
       const findingId=findingsScope.rows.find(r=>r.crosschecked&&!r.missing).id;
       await evalJS("document.getElementById('review-findings-load').focus()");await key('Enter');
       add('review-lazy-findings-load',await wait("!!document.getElementById('findings-work')&&!document.getElementById('review-findings-load')&&document.activeElement.id==='review-findings'"));
       add('review-lazy-findings-isolation',await evalJS("!!document.getElementById('findings-reconciliation-load')&&!performance.getEntriesByType('resource').some(r=>/review\\/(?:findings-reconciliation-panel|remediation-progress-panel)\\.js$/.test(r.name))"));
       add('review-findings-initial',await evalJS("document.getElementById('findings-work').hidden&&document.getElementById('findings-export').disabled"));
       await findingsFile('scope',JSON.stringify({...checkedCollection.snapshot,sha256:'0'.repeat(64)}));
       add('review-findings-snapshot-tamper',await wait("document.getElementById('findings-feedback').textContent.includes('SHA-256 不符')&&document.getElementById('findings-preview').hidden&&document.getElementById('findings-work').hidden"));
       await findingsFile('scope',collectionText);
       add('review-findings-scope-preview',await wait("!document.getElementById('findings-preview').hidden&&document.getElementById('findings-work').hidden&&document.getElementById('findings-preview-text').textContent.includes('715/715')"));
       await evalJS("document.getElementById('findings-apply').focus()");await key('Enter');
       add('review-findings-scope-applied',await wait("!document.getElementById('findings-work').hidden&&document.getElementById('findings-summary').textContent.includes('待覆核 715')&&document.getElementById('findings-row').options.length===715"));
       await evalJS("document.getElementById('findings-row').value="+JSON.stringify(findingId)+";document.getElementById('findings-row').dispatchEvent(new Event('change'));document.getElementById('findings-state').value='verified';document.getElementById('findings-state').dispatchEvent(new Event('change'));document.getElementById('findings-add').click()");
       add('review-findings-unchecked-blocked',await evalJS("document.getElementById('findings-feedback').textContent.includes('全部核對項目')&&document.getElementById('findings-summary').textContent.includes('聲稱 0')"));
       await evalJS("document.querySelectorAll('#findings-checks input').forEach(x=>x.checked=true);document.getElementById('findings-add').focus()");await key('Enter');
       add('review-findings-recorded',await wait("document.getElementById('findings-summary').textContent.includes('人工聲稱一致 1')&&document.getElementById('findings-summary').textContent.includes('待覆核 714')&&!document.getElementById('findings-export').disabled"));
       await evalJS("(()=>{const original=URL.createObjectURL,click=HTMLAnchorElement.prototype.click;window.__findingTest={original,click,blob:null,name:null};URL.createObjectURL=function(b){window.__findingTest.blob=b;return original.call(URL,b)};HTMLAnchorElement.prototype.click=function(){if(this.download.startsWith('gese-wdi-review-findings-')){window.__findingTest.name=this.download;return}return click.call(this)};document.getElementById('findings-export').focus();return true})()");await key('Enter');
       add('review-findings-download',await wait("window.__findingTest.blob!==null&&window.__findingTest.name!==null"));
       const findingText=await evalJS("window.__findingTest.blob.text()"),findingReport=await readFindingsReport(findingsScope,new Blob([findingText]));
       add('review-findings-export-exact',findingReport.claims.length===1&&findingReport.claims[0].observationId===findingId&&findingReport.claims[0].state==='verified'&&findingReport.claims[0].evidenceSha256===findingsScope.rows.find(x=>x.id===findingId).evidenceSha256);
       await evalJS("URL.createObjectURL=window.__findingTest.original;HTMLAnchorElement.prototype.click=window.__findingTest.click;delete window.__findingTest");
       const conflicting=await createFindingsReport(findingsScope,[createFinding(findingsScope,{observationId:findingId,state:'disputed',reason:'citationMismatch',checks:Object.fromEntries(CHECK_KEYS.map(k=>[k,false]))})]);
       await findingsFile('import',JSON.stringify({...conflicting,sha256:'0'.repeat(64)}));
       add('review-findings-report-tamper',await wait("document.getElementById('findings-feedback').textContent.includes('SHA-256 不符')&&document.getElementById('findings-summary').textContent.includes('人工聲稱一致 1')&&document.getElementById('findings-preview').hidden"));
       await findingsFile('import',JSON.stringify(conflicting));
       add('review-findings-merge-preview',await wait("!document.getElementById('findings-preview').hidden&&document.getElementById('findings-preview-text').textContent.includes('1 筆衝突')&&document.getElementById('findings-summary').textContent.includes('人工聲稱一致 1')"));
       await evalJS("document.getElementById('findings-cancel').focus()");await key('Enter');
       add('review-findings-cancel',await evalJS("document.getElementById('findings-preview').hidden&&document.getElementById('findings-summary').textContent.includes('人工聲稱一致 1')"));
       await findingsFile('import',JSON.stringify(conflicting));await wait("!document.getElementById('findings-preview').hidden");await evalJS("document.getElementById('findings-apply').focus()");await key('Enter');
       add('review-findings-conflict-preserved',await wait("document.getElementById('findings-summary').textContent.includes('聲稱衝突 1')&&document.getElementById('findings-summary').textContent.includes('聲稱 2')&&document.querySelectorAll('#findings-claims li').length===2"));
       await findingsFile('import',findingText);await wait("!document.getElementById('findings-preview').hidden");
       add('review-findings-duplicate-preview',await evalJS("document.getElementById('findings-preview-text').textContent.includes('新增 0 個聲稱')"));
       await evalJS("document.getElementById('findings-apply').click();document.getElementById('findings-filter').value='conflict';document.getElementById('findings-filter').dispatchEvent(new Event('change'))");
       add('review-findings-filter-conflict',await evalJS("document.getElementById('findings-row').options.length===1&&document.getElementById('findings-row').value==="+JSON.stringify(findingId)));
       await evalJS("document.querySelector('#findings-claims button').focus()");await key('Enter');
       add('review-findings-remove-explicit',await wait("document.getElementById('findings-summary').textContent.includes('聲稱衝突 0')&&document.getElementById('findings-summary').textContent.includes('聲稱 1')"));
       await evalJS("document.getElementById('findings-clear').click()");
       add('review-findings-clear-isolation',await evalJS("document.getElementById('findings-work').hidden&&document.getElementById('findings-export').disabled&&document.querySelectorAll('#plan-rows tr[data-plan-id]').length===1&&document.getElementById('review-count-pending').textContent==='715'&&document.getElementById('audit-staged-count').textContent.includes('0 / 80')"));
       // Stage 42: independent, bounded multi-report reconciliation; no mutations of Stage 41.
       const reconcileScopeFile=async value=>evalJS("(()=>{const t=new DataTransfer();t.items.add(new File(["+JSON.stringify(value)+"],'scope.json',{type:'application/json'}));const f=document.getElementById('reconcile-scope');f.files=t.files;f.dispatchEvent(new Event('change'));return true})()");
       const reconcileFiles=async values=>evalJS("(()=>{const t=new DataTransfer();const vs="+JSON.stringify(values)+";vs.forEach((x,i)=>t.items.add(new File([JSON.stringify(x)],'report-'+i+'.json',{type:'application/json'})));const f=document.getElementById('reconcile-files');f.files=t.files;f.dispatchEvent(new Event('change'));return true})()");
       const {reconcileFindingsReports,createReconciliationReport}=await import('../review/findings-reconciliation.js');
       const [sharedId,partialId,singleId]=findingsScope.rows.filter(r=>r.id!==findingId).slice(0,3).map(r=>r.id),none=Object.fromEntries(CHECK_KEYS.map(k=>[k,false]));
       const claim=(observationId,state,reason)=>createFinding(findingsScope,{observationId,state,reason,checks:none});
       const shared=claim(sharedId,'deferred','timeNeeded'),partialA=claim(partialId,'needsEvidence','missingSource'),partialB=claim(partialId,'needsEvidence','unclearMethod');
       const reportA=await createFindingsReport(findingsScope,[findingReport.claims[0],shared,partialA,claim(singleId,'deferred','awaitClarification')]);
       const reportB=await createFindingsReport(findingsScope,[conflicting.claims[0],shared,partialB]);
       await evalJS("document.getElementById('findings-reconciliation-load').focus()");await key('Enter');
       add('review-lazy-reconciliation-load',await wait("!!document.getElementById('reconcile-work')&&!document.getElementById('findings-reconciliation-load')&&document.activeElement.id==='findings-reconciliation'"));
       add('review-lazy-workspace-preserved',await evalJS("document.getElementById('review-count-pending').textContent==='715'&&!!document.getElementById('audit-staged-count')&&!!document.getElementById('findings-work')"));
       add('findings-reconcile-initial',await evalJS("document.getElementById('reconcile-work').hidden&&document.getElementById('reconcile-export').disabled"));
       await reconcileScopeFile(JSON.stringify({...checkedCollection.snapshot,sha256:'0'.repeat(64)}));
       add('findings-reconcile-scope-tamper',await wait("document.getElementById('reconcile-feedback').textContent.includes('SHA-256 不符')&&document.getElementById('reconcile-preview').hidden"));
       await reconcileScopeFile(collectionText);
       add('findings-reconcile-scope-preview',await wait("!document.getElementById('reconcile-preview').hidden&&document.getElementById('reconcile-work').hidden&&document.getElementById('reconcile-preview-text').textContent.includes('715/715')"));
       await evalJS("document.getElementById('reconcile-cancel').focus()");await key('Enter');
       add('findings-reconcile-scope-cancel',await evalJS("document.getElementById('reconcile-preview').hidden&&document.getElementById('reconcile-work').hidden"));
       await reconcileScopeFile(collectionText);await wait("!document.getElementById('reconcile-preview').hidden");await evalJS("document.getElementById('reconcile-apply').focus()");await key('Enter');
       add('findings-reconcile-scope-confirm',await evalJS("!document.getElementById('reconcile-work').hidden&&document.getElementById('reconcile-binding').textContent.includes('715/715')&&document.getElementById('reconcile-run').disabled"));
       await reconcileFiles([reportA,reportB,{...reportB,sha256:'0'.repeat(64)}]);await evalJS("document.getElementById('reconcile-run').focus()");await key('Enter');
       add('findings-reconcile-invalid-gate',await wait("!document.getElementById('reconcile-results').hidden&&document.getElementById('reconcile-summary').textContent.includes('無效 1')&&document.getElementById('reconcile-export').disabled"));
       await reconcileFiles([reportA,reportA]);await evalJS("document.getElementById('reconcile-run').click()");
       add('findings-reconcile-duplicate-only-blocked',await wait("document.getElementById('reconcile-summary').textContent.includes('不同有效 1 · 完全重複 1')&&document.getElementById('reconcile-export').disabled&&document.getElementById('reconcile-summary').textContent.includes('不足兩份')"));
       await reconcileFiles([reportA,reportB,reportA]);
       await reconcileFiles(Array(9).fill(reportA));
       add('findings-reconcile-selection-atomic',await evalJS("document.getElementById('reconcile-staged').textContent.includes('3 / 8')&&document.getElementById('reconcile-feedback').textContent.includes('2–8')&&document.getElementById('reconcile-results').hidden"));
       await evalJS("document.getElementById('reconcile-run').click()");
       add('findings-reconcile-counts',await wait("!document.getElementById('reconcile-results').hidden&&document.getElementById('reconcile-summary').textContent.includes('不同有效 2 · 完全重複 1 · 無效 0 · 有聲稱 4/715')&&document.getElementById('reconcile-summary').textContent.includes('未見聲稱 711 · 單一報告聲稱 1 · 聲稱一致 1 · 部分一致 1 · 狀態衝突 1')&&document.getElementById('reconcile-summary').textContent.includes('需要證據 1')"));
       add('findings-reconcile-page-first',await evalJS("document.getElementById('reconcile-page').textContent.includes('1–25 / 715')&&document.querySelectorAll('#reconcile-rows tr[data-reconcile-id]').length===25"));
       await evalJS("document.getElementById('reconcile-next').focus()");await key('Enter');
       add('findings-reconcile-page-next',await evalJS("document.getElementById('reconcile-page').textContent.includes('26–50 / 715')"));
       await evalJS("document.getElementById('reconcile-class').value='conflict';document.getElementById('reconcile-class').dispatchEvent(new Event('change'))");
       add('findings-reconcile-conflict-filter',await evalJS("document.querySelectorAll('#reconcile-rows tr[data-reconcile-id]').length===1&&document.querySelector('#reconcile-rows tr').dataset.reconcileId==="+JSON.stringify(findingId)));
       await evalJS("document.querySelector('#reconcile-rows button').focus()");await key('Enter');
       add('findings-reconcile-claim-provenance',await evalJS("!document.getElementById('reconcile-detail').hidden&&document.querySelectorAll('#reconcile-claims li').length===2&&document.getElementById('reconcile-claims').textContent.includes('#1')&&document.getElementById('reconcile-claims').textContent.includes('#2')&&!document.getElementById('reconcile-claims').textContent.includes('#3')"));
       await evalJS("document.getElementById('reconcile-class').value='';document.getElementById('reconcile-evidence-only').checked=true;document.getElementById('reconcile-evidence-only').dispatchEvent(new Event('change'))");
       add('findings-reconcile-evidence-filter',await evalJS("document.querySelectorAll('#reconcile-rows tr[data-reconcile-id]').length===1&&document.querySelector('#reconcile-rows tr').dataset.reconcileId==="+JSON.stringify(partialId)));
       await evalJS("(()=>{const original=URL.createObjectURL,click=HTMLAnchorElement.prototype.click;window.__reconcileTest={original,click,blob:null,name:null};URL.createObjectURL=function(b){window.__reconcileTest.blob=b;return original.call(URL,b)};HTMLAnchorElement.prototype.click=function(){if(this.download.startsWith('gese-wdi-findings-reconciliation-')){window.__reconcileTest.name=this.download;return}return click.call(this)};document.getElementById('reconcile-export').focus();return true})()");await key('Enter');
       add('findings-reconcile-download',await wait("window.__reconcileTest.blob!==null&&window.__reconcileTest.name!==null"));
       const reconciliationText=await evalJS("window.__reconcileTest.blob.text()"),expectedReconciliation=await createReconciliationReport(findingsScope,await reconcileFindingsReports(findingsScope,[reportA,reportB,reportA].map(x=>new Blob([JSON.stringify(x)]))));
       add('findings-reconcile-download-exact',JSON.stringify(JSON.parse(reconciliationText))===JSON.stringify(expectedReconciliation)&&expectedReconciliation.rows.length===715);
       // Stage 43: replay prior summary against exact raw Stage 42 run, then preview and download one handoff.
       const followupFile=async value=>evalJS("(()=>{const t=new DataTransfer();t.items.add(new File(["+JSON.stringify(value)+"],'prior-summary.json',{type:'application/json'}));const f=document.getElementById('followup-file');f.files=t.files;f.dispatchEvent(new Event('change'));return true})()");
       add('conflict-followup-initial',await evalJS("!document.getElementById('reconcile-followup').hidden&&document.getElementById('followup-work').hidden&&document.getElementById('followup-verify').disabled"));
       await followupFile(JSON.stringify({...expectedReconciliation,sha256:'0'.repeat(64)}));await evalJS("document.getElementById('followup-verify').focus()");await key('Enter');
       add('conflict-followup-reject-tamper',await wait("document.getElementById('followup-status').textContent.includes('不符')&&document.getElementById('followup-work').hidden"));
       await followupFile(reconciliationText);
       add('conflict-followup-explicit-verify',await evalJS("document.getElementById('followup-work').hidden&&!document.getElementById('followup-verify').disabled"));
       await evalJS("document.getElementById('followup-verify').focus()");await key('Enter');
       add('conflict-followup-verified',await wait("!document.getElementById('followup-work').hidden&&document.getElementById('followup-summary').textContent.includes('建議再覆核 2 筆')&&document.getElementById('followup-results').hidden"));
       await evalJS("document.getElementById('followup-generate').focus()");await key('Enter');
       add('conflict-followup-deduplicated-plan',await evalJS("document.getElementById('followup-plan').textContent.includes('本次規劃 2 筆')&&document.querySelectorAll('#followup-rows tr[data-followup-id]').length===2"));
       await evalJS("document.getElementById('followup-mode').value='evidence';document.getElementById('followup-mode').dispatchEvent(new Event('change'))");
       add('conflict-followup-filter-invalidates-plan',await evalJS("document.getElementById('followup-results').hidden&&document.getElementById('followup-download').disabled"));
       await evalJS("document.getElementById('followup-generate').click()");
       add('conflict-followup-evidence-filter',await evalJS("document.querySelectorAll('#followup-rows tr[data-followup-id]').length===1&&document.querySelector('#followup-rows tr').dataset.followupId==="+JSON.stringify(partialId)));
       await evalJS("(()=>{const state=window.__reconcileTest,prior=HTMLAnchorElement.prototype.click;HTMLAnchorElement.prototype.click=function(){if(this.download.startsWith('gese-wdi-review-worklist-')){state.name=this.download;return}return prior.call(this)};state.blob=null;state.name=null;document.getElementById('followup-download').focus();return true})()");await key('Enter');
       add('conflict-followup-download',await wait("window.__reconcileTest.blob!==null&&window.__reconcileTest.name?.startsWith('gese-wdi-review-worklist-')"));
       const followupText=await evalJS("window.__reconcileTest.blob.text()"),followupHandoff=await createReviewPlan(model,'preview',[partialId]);
       add('conflict-followup-download-exact',JSON.stringify(JSON.parse(followupText))===JSON.stringify(followupHandoff));
       // Stage 44: exact current plan manifest, then audit actual Stage 36 handoffs.
       const {verifyReconciliationReplay,createConflictFollowupPlan}=await import('../review/conflict-followup.js'),{createFollowupManifest}=await import('../review/followup-manifest.js');
       const replay44=await reconcileFindingsReports(findingsScope,[reportA,reportB,reportA].map(x=>new Blob([JSON.stringify(x)]))),proof44=await verifyReconciliationReplay(findingsScope,replay44,new Blob([reconciliationText])),plan44=createConflictFollowupPlan(findingsScope,replay44,proof44,{mode:'evidence',size:30}),manifest44=await createFollowupManifest(model,'preview',findingsScope,replay44,proof44,plan44);
       const manifestFile=async value=>evalJS("(()=>{const t=new DataTransfer();t.items.add(new File(["+JSON.stringify(value)+"],'manifest.json',{type:'application/json'}));const f=document.getElementById('handoff-audit-manifest');f.files=t.files;f.dispatchEvent(new Event('change'));return true})()");
       const handoffFiles=async values=>evalJS("(()=>{const t=new DataTransfer();const vs="+JSON.stringify(values)+";vs.forEach((x,i)=>t.items.add(new File([JSON.stringify(x)],'handoff-'+i+'.json',{type:'application/json'})));const f=document.getElementById('handoff-audit-files');f.files=t.files;f.dispatchEvent(new Event('change'));return true})()");
       add('followup-manifest-initial',await evalJS("!document.getElementById('followup-manifest-panel').hidden&&document.getElementById('handoff-audit-work').hidden&&document.getElementById('handoff-audit-verify').disabled&&document.getElementById('handoff-audit-run').disabled"));
       await evalJS("(()=>{const t=window.__reconcileTest,prior=HTMLAnchorElement.prototype.click;HTMLAnchorElement.prototype.click=function(){if(this.download.startsWith('gese-wdi-followup-manifest-')){t.name=this.download;return}return prior.call(this)};t.blob=null;t.name=null;document.getElementById('handoff-audit-export').focus();return true})()");await key('Enter');
       add('followup-manifest-download',await wait("window.__reconcileTest.blob!==null&&window.__reconcileTest.name?.startsWith('gese-wdi-followup-manifest-')"));
       const manifestText=await evalJS("window.__reconcileTest.blob.text()");
       add('followup-manifest-download-exact',JSON.stringify(JSON.parse(manifestText))===JSON.stringify(manifest44));
       await manifestFile(JSON.stringify({...manifest44,sha256:'0'.repeat(64)}));await evalJS("document.getElementById('handoff-audit-verify').focus()");await key('Enter');
       add('followup-manifest-tamper-reject',await wait("document.getElementById('handoff-audit-status').textContent.includes('不符')&&document.getElementById('handoff-audit-work').hidden"));
       await manifestFile(manifestText);
       add('followup-manifest-explicit-verify',await evalJS("document.getElementById('handoff-audit-work').hidden&&!document.getElementById('handoff-audit-verify').disabled"));
       await evalJS("document.getElementById('handoff-audit-verify').focus()");await key('Enter');
       add('followup-manifest-verified',await wait("!document.getElementById('handoff-audit-work').hidden&&document.getElementById('handoff-audit-binding').textContent.includes('1 組 / 1 筆')"));
       const unexpected44=await createReviewPlan(model,'preview',[findingId]);
       await handoffFiles([unexpected44]);await evalJS("document.getElementById('handoff-audit-run').focus()");await key('Enter');
       add('followup-manifest-missing',await wait("document.getElementById('handoff-audit-summary').textContent.includes('選取交接未完整配對')&&document.getElementById('handoff-audit-summary').textContent.includes('缺漏分組 1')&&document.querySelectorAll('#handoff-audit-groups tr[data-handoff-group=missing]').length===1&&document.querySelectorAll('#handoff-audit-inputs tr[data-handoff-input=unexpected]').length===1"));
       await handoffFiles([followupHandoff,{...followupHandoff,sha256:'0'.repeat(64)}]);await evalJS("document.getElementById('handoff-audit-run').click()");
       add('followup-manifest-invalid-gate',await wait("document.getElementById('handoff-audit-summary').textContent.includes('選取交接未完整配對')&&document.getElementById('handoff-audit-summary').textContent.includes('無效 1')"));
       await handoffFiles([followupHandoff,followupHandoff]);await evalJS("document.getElementById('handoff-audit-run').click()");
       add('followup-manifest-complete-dedup',await wait("document.getElementById('handoff-audit-summary').textContent.includes('選取交接完整配對')&&document.getElementById('handoff-audit-summary').textContent.includes('觀測 1/1')&&document.getElementById('handoff-audit-summary').textContent.includes('重複 1')&&document.querySelectorAll('#handoff-audit-inputs tr[data-handoff-input=duplicate]').length===1"));
       await evalJS("document.getElementById('handoff-audit-run').click();document.getElementById('handoff-audit-clear-files').click()");await sleep(150);
       add('followup-manifest-stale-audit',await evalJS("document.getElementById('handoff-audit-result').hidden&&document.getElementById('handoff-audit-run').disabled&&!document.getElementById('handoff-audit-work').hidden"));
       await evalJS("window.__reconcileTest.blob=null;window.__reconcileTest.name=null;document.getElementById('handoff-audit-export').click();document.getElementById('followup-mode').value='all';document.getElementById('followup-mode').dispatchEvent(new Event('change'))");await sleep(150);
       add('followup-manifest-stale-export',await evalJS("window.__reconcileTest.blob===null&&window.__reconcileTest.name===null&&document.getElementById('followup-manifest-panel').hidden&&document.getElementById('handoff-audit-work').hidden"));
       await evalJS("document.getElementById('followup-mode').value='evidence';document.getElementById('followup-mode').dispatchEvent(new Event('change'));document.getElementById('followup-generate').click()");
       add('followup-manifest-regenerate',await evalJS("!document.getElementById('followup-manifest-panel').hidden&&document.getElementById('handoff-audit-work').hidden&&document.getElementById('review-count-pending').textContent==='715'"));
       await evalJS("window.__reconcileTest.blob=null;window.__reconcileTest.name=null;document.getElementById('followup-download').click();document.getElementById('followup-clear').click()");await sleep(150);
       add('conflict-followup-stale-download',await evalJS("window.__reconcileTest.blob===null&&window.__reconcileTest.name===null&&document.getElementById('followup-work').hidden"));
       await followupFile(reconciliationText);await evalJS("document.getElementById('followup-verify').click()");await wait("!document.getElementById('followup-work').hidden");
       add('conflict-followup-stage42-isolation',await evalJS("document.getElementById('reconcile-summary').textContent.includes('狀態衝突 1')&&document.getElementById('review-count-pending').textContent==='715'&&document.querySelectorAll('#plan-rows tr[data-plan-id]').length===1"));
       // Stage 45: two-group original replay, clean audit receipt and missing-only reissue.
       const {verifyFollowupManifest,auditFollowupHandoffs}=await import('../review/followup-manifest.js'),{createHandoffAuditReceipt}=await import('../review/handoff-audit-receipt.js');
       const ids45=findingsScope.rows.slice(0,12).map(r=>r.id),a45=await createFindingsReport(findingsScope,ids45.map(id=>claim(id,'needsEvidence','missingSource'))),b45=await createFindingsReport(findingsScope,ids45.map(id=>claim(id,'disputed','citationMismatch')));
       const result45=await reconcileFindingsReports(findingsScope,[a45,b45].map(x=>new Blob([JSON.stringify(x)]))),summary45=await createReconciliationReport(findingsScope,result45),summaryText45=JSON.stringify(summary45),proof45=await verifyReconciliationReplay(findingsScope,result45,new Blob([summaryText45])),plan45=createConflictFollowupPlan(findingsScope,result45,proof45,{size:10}),args45=[model,'preview',findingsScope,result45,proof45,plan45],manifest45=await createFollowupManifest(...args45),certificate45=await verifyFollowupManifest(...args45,new Blob([JSON.stringify(manifest45)])),handoffs45=await Promise.all(plan45.groups.map(g=>createReviewPlan(model,'preview',g.observationIds)));
       await reconcileFiles([a45,b45]);await evalJS("document.getElementById('reconcile-run').click()");
       add('handoff-receipt-source',await wait("document.getElementById('reconcile-summary').textContent.includes('有聲稱 12/715')&&!document.getElementById('reconcile-followup').hidden"));
       await followupFile(summaryText45);await evalJS("document.getElementById('followup-verify').click()");await wait("!document.getElementById('followup-work').hidden");
       await evalJS("document.getElementById('followup-size').value='10';document.getElementById('followup-size').dispatchEvent(new Event('change'));document.getElementById('followup-generate').click()");
       add('handoff-receipt-plan',await evalJS("document.getElementById('followup-plan').textContent.includes('2 組')&&!document.getElementById('followup-manifest-panel').hidden"));
       await manifestFile(JSON.stringify(manifest45));await evalJS("document.getElementById('handoff-audit-verify').click()");await wait("!document.getElementById('handoff-audit-work').hidden");
       const receiptFile=async value=>evalJS("(()=>{const t=new DataTransfer();t.items.add(new File(["+JSON.stringify(value)+"],'audit-receipt.json',{type:'application/json'}));const f=document.getElementById('handoff-receipt-file');f.files=t.files;f.dispatchEvent(new Event('change'));return true})()");
       await handoffFiles([handoffs45[0],{...handoffs45[1],sha256:'0'.repeat(64)}]);await evalJS("document.getElementById('handoff-audit-run').click()");
       add('handoff-receipt-invalid-gate',await wait("document.getElementById('handoff-audit-summary').textContent.includes('無效 1')&&document.getElementById('handoff-receipt-export').disabled&&document.getElementById('handoff-receipt-file').disabled"));
       await handoffFiles([handoffs45[0],handoffs45[0]]);await evalJS("document.getElementById('handoff-audit-run').click()");
       add('handoff-receipt-clean-gate',await wait("document.getElementById('handoff-audit-summary').textContent.includes('分組 1/2')&&document.getElementById('handoff-audit-summary').textContent.includes('缺漏觀測 2')&&!document.getElementById('handoff-receipt-export').disabled&&document.getElementById('handoff-receipt-work').hidden"));
       const audit45=await auditFollowupHandoffs(...args45,certificate45,[handoffs45[0],handoffs45[0]].map(x=>new Blob([JSON.stringify(x)]))),receipt45=await createHandoffAuditReceipt(...args45,certificate45,audit45);
       await evalJS("(()=>{const t=window.__reconcileTest,prior=HTMLAnchorElement.prototype.click;HTMLAnchorElement.prototype.click=function(){if(this.download.startsWith('gese-wdi-handoff-audit-receipt-')){t.name=this.download;return}return prior.call(this)};t.blob=null;t.name=null;document.getElementById('handoff-receipt-export').focus();return true})()");await key('Enter');
       add('handoff-receipt-export',await wait("window.__reconcileTest.blob!==null&&window.__reconcileTest.name?.startsWith('gese-wdi-handoff-audit-receipt-')"));
       const receiptText45=await evalJS("window.__reconcileTest.blob.text()");
       add('handoff-receipt-exact',JSON.stringify(JSON.parse(receiptText45))===JSON.stringify(receipt45));
       await receiptFile(JSON.stringify({...receipt45,sha256:'0'.repeat(64)}));await evalJS("document.getElementById('handoff-receipt-verify').focus()");await key('Enter');
       add('handoff-receipt-tamper',await wait("document.getElementById('handoff-receipt-status').textContent.includes('不符')&&document.getElementById('handoff-receipt-work').hidden"));
       await receiptFile(receiptText45);
       add('handoff-receipt-explicit',await evalJS("document.getElementById('handoff-receipt-work').hidden&&!document.getElementById('handoff-receipt-verify').disabled"));
       await evalJS("document.getElementById('handoff-receipt-verify').focus()");await key('Enter');
       add('handoff-receipt-missing-preview',await wait("!document.getElementById('handoff-receipt-repair').hidden&&document.getElementById('handoff-receipt-group').options.length===1&&document.getElementById('handoff-receipt-group').value==='2'&&document.querySelectorAll('#handoff-receipt-rows tr[data-receipt-id]').length===2"));
       await evalJS("window.__reconcileTest.blob=null;window.__reconcileTest.name=null;document.getElementById('handoff-receipt-download').focus()");await key('Enter');
       add('handoff-receipt-missing-download',await wait("window.__reconcileTest.blob!==null&&window.__reconcileTest.name?.startsWith('gese-wdi-review-worklist-')"));
       add('handoff-receipt-missing-exact',JSON.stringify(JSON.parse(await evalJS("window.__reconcileTest.blob.text()")))===JSON.stringify(handoffs45[1]));
       add('handoff-receipt-no-auto-coverage',await evalJS("document.getElementById('handoff-audit-summary').textContent.includes('分組 1/2')&&document.getElementById('review-count-pending').textContent==='715'"));
       await evalJS("window.__reconcileTest.blob=null;window.__reconcileTest.name=null;document.getElementById('handoff-receipt-download').click();document.getElementById('handoff-audit-clear-files').click()");await sleep(150);
       add('handoff-receipt-stale-download',await evalJS("window.__reconcileTest.blob===null&&window.__reconcileTest.name===null&&document.getElementById('handoff-receipt-panel').hidden&&document.getElementById('handoff-receipt-work').hidden"));
       await handoffFiles(handoffs45);await evalJS("document.getElementById('handoff-audit-run').click()");await wait("document.getElementById('handoff-audit-summary').textContent.includes('選取交接完整配對')");
       await receiptFile(receiptText45);await evalJS("document.getElementById('handoff-receipt-verify').click()");
       add('handoff-receipt-old-replay-rejected',await wait("document.getElementById('handoff-receipt-status').textContent.includes('不符')&&document.getElementById('handoff-receipt-work').hidden"));
       const complete45=await auditFollowupHandoffs(...args45,certificate45,handoffs45.map(x=>new Blob([JSON.stringify(x)]))),completeReceipt45=await createHandoffAuditReceipt(...args45,certificate45,complete45);
       await receiptFile(JSON.stringify(completeReceipt45));await evalJS("document.getElementById('handoff-receipt-verify').click()");
       add('handoff-receipt-complete-no-gap',await wait("!document.getElementById('handoff-receipt-work').hidden&&document.getElementById('handoff-receipt-repair').hidden&&document.getElementById('handoff-receipt-download').disabled&&document.getElementById('handoff-receipt-status').textContent.includes('沒有缺漏')"));
       // Stage 46: replay original selection from current files even when reordered; preserve duplicates.
       const {createRemediationProgress}=await import('../review/remediation-progress.js');
       const progressFile=async (id,value)=>evalJS("(()=>{const t=new DataTransfer();t.items.add(new File(["+JSON.stringify(value)+"],'progress.json',{type:'application/json'}));const f=document.getElementById("+JSON.stringify(id)+");f.files=t.files;f.dispatchEvent(new Event('change'));return true})()");
       await progressFile('remediation-prior',receiptText45);
       add('remediation-explicit',await evalJS("document.getElementById('remediation-result').hidden&&!document.getElementById('remediation-run').disabled"));
       await evalJS("document.getElementById('remediation-run').click()");
       add('remediation-retained-duplicates-gate',await wait("document.getElementById('remediation-status').textContent.includes('未保留')&&document.getElementById('remediation-result').hidden"));
       const files46=[handoffs45[1],handoffs45[0],handoffs45[0]],audit46=await auditFollowupHandoffs(...args45,certificate45,files46.map(x=>new Blob([JSON.stringify(x)]))),progress46=await createRemediationProgress(...args45,certificate45,audit46,new Blob([receiptText45]));
       await handoffFiles(files46);await evalJS("document.getElementById('handoff-audit-run').click()");await wait("document.getElementById('handoff-audit-summary').textContent.includes('重複 1')&&!document.getElementById('remediation-panel').hidden");
       await progressFile('remediation-prior',JSON.stringify({...receipt45,sha256:'0'.repeat(64)}));await evalJS("document.getElementById('remediation-run').click()");
       add('remediation-prior-tamper',await wait("document.getElementById('remediation-status').textContent.includes('不符')&&document.getElementById('remediation-result').hidden"));
       await progressFile('remediation-prior',receiptText45);await evalJS("document.getElementById('remediation-run').focus()");await key('Enter');
       add('remediation-reordered-exact-delta',await wait("!document.getElementById('remediation-result').hidden&&document.getElementById('remediation-summary').textContent.includes('新增 1 組／2 筆')&&document.querySelectorAll('[data-remediation-status=retained]').length===1&&document.querySelectorAll('[data-remediation-status=added]').length===1"));
       add('remediation-coverage-not-review',await evalJS("document.getElementById('remediation-summary').textContent.includes('非完成覆核')&&document.getElementById('review-count-pending').textContent==='715'"));
       await evalJS("(()=>{const t=window.__reconcileTest,prior=HTMLAnchorElement.prototype.click;HTMLAnchorElement.prototype.click=function(){if(this.download.startsWith('gese-wdi-remediation-progress-')){t.name=this.download;return}return prior.call(this)};t.blob=null;t.name=null;document.getElementById('remediation-export').focus();return true})()");await key('Enter');
       add('remediation-export',await wait("window.__reconcileTest.blob!==null&&window.__reconcileTest.name?.startsWith('gese-wdi-remediation-progress-')"));
       const progressText46=await evalJS("window.__reconcileTest.blob.text()");
       add('remediation-export-exact',JSON.stringify(JSON.parse(progressText46))===JSON.stringify(progress46));
       await progressFile('remediation-report',JSON.stringify({...progress46,sha256:'0'.repeat(64)}));await evalJS("document.getElementById('remediation-verify').click()");
       add('remediation-report-tamper',await wait("document.getElementById('remediation-status').textContent.includes('不符')"));
       await progressFile('remediation-report',progressText46);await evalJS("document.getElementById('remediation-verify').focus()");await key('Enter');
       add('remediation-report-verified',await wait("document.getElementById('remediation-status').textContent.includes('完全一致')"));
       await evalJS("document.getElementById('remediation-verify').click();document.getElementById('handoff-audit-clear-files').click()");await sleep(150);
       add('remediation-stale-replay',await evalJS("document.getElementById('remediation-panel').hidden&&document.getElementById('remediation-result').hidden&&document.getElementById('remediation-export').disabled&&document.getElementById('review-count-pending').textContent==='715'"));

       await evalJS("window.__reconcileTest.blob=null;window.__reconcileTest.name=null;document.getElementById('reconcile-export').click();document.getElementById('reconcile-clear-files').click()");await sleep(150);
       add('findings-reconcile-stale-download',await evalJS("window.__reconcileTest.blob===null&&window.__reconcileTest.name===null&&document.getElementById('reconcile-results').hidden&&document.getElementById('reconcile-followup').hidden&&document.getElementById('followup-work').hidden"));
       await evalJS("URL.createObjectURL=window.__reconcileTest.original;HTMLAnchorElement.prototype.click=window.__reconcileTest.click;delete window.__reconcileTest");
       await reconcileFiles([reportA,reportB]);await evalJS("document.getElementById('reconcile-run').click();document.getElementById('reconcile-clear').click()");await sleep(150);
       add('findings-reconcile-clear-isolation',await evalJS("document.getElementById('reconcile-work').hidden&&document.getElementById('reconcile-export').disabled&&document.getElementById('findings-work').hidden&&document.querySelectorAll('#plan-rows tr[data-plan-id]').length===1&&document.getElementById('review-count-pending').textContent==='715'&&document.getElementById('audit-staged-count').textContent.includes('0 / 80')"));




       // Stage 129 default entry. Search is local; the explicit comparison reuses both reads.
       chartTesting=true;chartRequests=0;
       try{
        await c.send('Page.navigate',{url:server.origin+'/'});
        add('explorer-default-map',await wait("location.pathname.endsWith('/wdi-review.html')&&document.querySelectorAll('#explorer-map [data-map-cluster]').length>0&&document.getElementById('map-economy').options.length===171&&!document.getElementById('map-explorer').hidden&&!document.getElementById('simple-query')")&&chartRequests===0);
        add('explorer-region-colors',await evalJS("document.querySelectorAll('.explorer-map-key li').length===6"));
        add('explorer-cluster-coverage',await evalJS("(()=>{const map=document.getElementById('explorer-map');return map.querySelectorAll('[data-map-code],[data-map-cluster]').length<100&&map.querySelectorAll('[data-map-code]').length+[...map.querySelectorAll('[data-map-cluster]')].reduce((sum,group)=>sum+Number(group.dataset.mapCluster),0)===169})()"));
        add('explorer-cluster-labels-fit',await evalJS(`(()=>{
         const map=document.querySelector('#explorer-map svg'),bounds=map.getBoundingClientRect();
         return [...map.querySelectorAll('[data-map-cluster]')].every(group=>{
          const r=group.getBoundingClientRect(),label=group.querySelector('text').getBoundingClientRect();
          return r.left>=bounds.left&&r.right<=bounds.right&&r.top>=bounds.top&&r.bottom<=bounds.bottom&&label.height>=10;
         });
        })()`));
        await evalJS("document.querySelector('#explorer-map [data-map-cluster]').focus()");await key('Enter');
        add('explorer-keyboard-cluster-members',await evalJS("!document.querySelector('.explorer-map-members').hidden&&document.querySelector('.explorer-map-members').contains(document.activeElement)&&document.getElementById('explorer-controls').hidden")&&chartRequests===0);
        await evalJS("document.getElementById('map-world-view').click()");
        await evalJS("(()=>{const search=document.getElementById('map-search');search.value='hong kong';search.dispatchEvent(new Event('input'))})()");
        add('explorer-search-does-not-query',await evalJS("document.querySelectorAll('#explorer-map [data-map-code]').length===1&&document.querySelector('#explorer-map [data-map-code=HKG]')&&document.getElementById('explorer-controls').hidden")&&chartRequests===0);
        const mapScroll=await evalJS("scrollTo({top:0,behavior:'instant'});scrollY");
        await evalJS("document.querySelector('#explorer-map [data-map-code=HKG]').dispatchEvent(new MouseEvent('click'))");
        const overviewReady="document.getElementById('explorer-metrics').getAttribute('aria-busy')==='false'&&document.querySelectorAll('.explorer-metric').length===3";
        add('explorer-fixed-overview',await wait(overviewReady+"&&document.getElementById('explorer-economy').textContent==='香港'&&!!document.querySelector('.explorer-plot svg')&&document.getElementById('explorer-indicator').value==='NY.GDP.MKTP.KD.ZG'")&&chartRequests===3);
        const reachedCard="document.activeElement.id==='explorer-economy'&&Math.abs(document.querySelector('.explorer-overview').getBoundingClientRect().top-12)<=2";
        add('explorer-map-card-scroll',viewport.id==='narrow'
         ?await wait(reachedCard)
         :await evalJS('scrollY==='+mapScroll+"&&document.querySelector('.explorer-overview').getBoundingClientRect().left>document.querySelector('.explorer-map').getBoundingClientRect().right"));
        await evalJS("(()=>{document.getElementById('explorer-add').click();const search=document.getElementById('map-search');search.value='';search.dispatchEvent(new Event('input'));const select=document.getElementById('map-economy');select.value='USA';select.dispatchEvent(new Event('change'))})()");
        add('explorer-map-switches-overview',await wait(overviewReady+"&&document.getElementById('explorer-economy').textContent==='美國'&&document.getElementById('explorer-selection').textContent.includes('香港')")&&chartRequests===6);
        await evalJS("document.getElementById('explorer-add').click();document.getElementById('explorer-compare').click()");
        add('explorer-full-width-comparison-reuses-data',await wait("document.querySelectorAll('#explorer-comparison .trend-smart tbody tr').length===2&&!document.getElementById('query-result').hidden&&document.getElementById('explorer-compare-status').hidden")&&chartRequests===6);
        await evalJS("(()=>{document.querySelector('.indicator-compare').open=true;const s=document.getElementById('indicator-extra-1');s.value='NY.GDP.PCAP.CD';s.dispatchEvent(new Event('change'));document.getElementById('indicator-compare-run').click()})()");
        add('indicators-inspection-uses-cached-series',await wait("document.querySelectorAll('.indicator-plots .query-year-highlight').length===2")&&chartRequests===6);
        const inspectedYear=year-1;
        await evalJS("(()=>{const s=document.getElementById('indicator-trend-year');s.value='"+inspectedYear+"';s.dispatchEvent(new Event('change'))})()");
        const linked="[...document.querySelectorAll('.indicator-plots .query-year-highlight')].every(mark=>mark.dataset.selectedYear==='"+inspectedYear+"')";
        add('indicators-inspection-links-years-and-shows-forecast',await evalJS(linked+"&&document.getElementById('indicator-trend-values').textContent.includes('F（預測）')")&&chartRequests===6);
        add('indicators-inspection-reveals-selected-year',await wait("[...document.querySelectorAll('.indicator-plots .query-year-highlight')].every(mark=>{const band=mark.getBoundingClientRect(),scroll=mark.closest('.indicator-graph').getBoundingClientRect();return band.width>0&&band.left>=scroll.left-1&&band.right<=scroll.right+1})"));
        await evalJS("document.querySelector('.indicator-plots [data-inspect-year=\""+year+"\"]').dispatchEvent(new MouseEvent('click'))");
        add('indicators-inspection-selects-a-gap',await evalJS("document.getElementById('indicator-trend-year').value==='"+year+"'&&document.getElementById('indicator-trend-values').textContent.includes('來源缺值')&&[...document.querySelectorAll('.indicator-plots .query-year-highlight')].every(mark=>mark.dataset.selectedYear==='"+year+"')")&&chartRequests===6);
        await evalJS("document.querySelector('.indicator-compare').open=false");
        const visible=`(()=>{
          const table=document.querySelector('#explorer-comparison .trend-smart table'),bounds=table.parentElement.getBoundingClientRect();
          const fits=rect=>rect.width>0&&rect.left>=bounds.left-1&&rect.right<=bounds.right+1;
          return document.documentElement.scrollWidth<=document.documentElement.clientWidth+1&&[...table.tBodies[0].rows].every(row=>{
           const value=row.cells[1],bar=value.querySelector('svg'),text=new Range();text.selectNode(value.firstChild);
           return fits(text.getBoundingClientRect())&&fits(bar.getBoundingClientRect());
          });
        })()`;
        add('explorer-comparison-visible-without-scroll',await evalJS(visible));
        if(viewport.id==='narrow'){
          await c.send('Emulation.setDeviceMetricsOverride',{width:320,height:viewport.height,deviceScaleFactor:1,mobile:false});
          try{
           add('explorer-comparison-visible-at-320px',await evalJS(visible)&&chartRequests===6);
           await evalJS("(()=>{const search=document.getElementById('map-search');search.value='USA';search.dispatchEvent(new Event('input'));scrollTo(0,0);document.querySelector('#explorer-map [data-map-code=USA]').dispatchEvent(new MouseEvent('click'))})()");
           add('explorer-selected-marker-scrolls-again-at-320px',await wait(reachedCard)&&chartRequests===6);
          }
          finally{await c.send('Emulation.setDeviceMetricsOverride',{width:viewport.width,height:viewport.height,deviceScaleFactor:1,mobile:false})}
        }
        await evalJS("(()=>{const search=document.getElementById('explorer-indicator-search');search.value='NY.GDP.MKTP.CD';search.dispatchEvent(new Event('input'))})()");
        add('explorer-indicator-filter-no-read',chartRequests===6&&await evalJS("!!document.querySelector('#explorer-indicator option[value=\"NY.GDP.MKTP.CD\"]')"));
        await evalJS("(()=>{const select=document.getElementById('explorer-indicator');select.value='NY.GDP.MKTP.CD';select.dispatchEvent(new Event('change'))})()");
        add('explorer-new-indicator-keeps-pinned-group',await wait(overviewReady+"&&document.querySelector('#explorer-trend-title')?.textContent.includes('名義 GDP')&&!document.getElementById('explorer-trend').hidden&&document.getElementById('query-result').hidden&&document.querySelectorAll('#explorer-selection li').length===2")&&chartRequests===7);
        add('explorer-summary-follows-indicator',await evalJS("document.querySelector('#explorer-metrics').textContent.includes('最新 · 名義 GDP')&&document.querySelector('#explorer-metrics').textContent.includes('區間最低值')&&document.querySelector('#explorer-metrics').textContent.includes('區間最高值')&&!document.querySelector('#explorer-metrics').textContent.includes('人均 GDP')"));
        await evalJS("(()=>{const search=document.getElementById('explorer-indicator-search'),indicator=document.getElementById('explorer-indicator');search.value='';search.dispatchEvent(new Event('input'));indicator.value='SP.POP.0014.TO.ZS';indicator.dispatchEvent(new Event('change'))})()");
        add('explorer-population-same-year',await wait("document.getElementById('population-structure-year')?.options.length===2&&document.querySelector('.explorer-plot').textContent.includes('15–64 歲 · 64%')")&&chartRequests===10);
        await evalJS("(()=>{const indicator=document.getElementById('explorer-indicator');indicator.value='NE.EXP.GNFS.CD';indicator.dispatchEvent(new Event('change'))})()");
        add('explorer-trade-compares-same-year',await wait("document.getElementById('trade-flows-year')?.options.length===2&&document.querySelector('.explorer-plot').textContent.includes('出口 · 75 美元')&&document.querySelector('.explorer-plot').textContent.includes('進口 · 42 美元')")&&chartRequests===12);
        await evalJS("document.querySelector('.explorer-plot > details:last-child').open=true");
        add('explorer-breakdown-history-reuses-values',await wait("!!document.querySelector('.explorer-plot > details:last-child svg')")&&chartRequests===12);
       }finally{chartTesting=false}

       // Active Pages transport. External World Bank requests remain blocked here.
       snapshotTesting=true;snapshotReads=0;populationReads=0;
       try{
        await c.send('Page.navigate',{url:server.origin+'/wdi-review.html?snapshot-smoke=1'});
        add('wdi-snapshot-cold',await wait("location.search.includes('snapshot-smoke=1')&&document.querySelector('#explorer-map [data-map-cluster]')")&&snapshotReads===0);
        const choose=code=>evalJS("(()=>{const e=document.getElementById('map-economy');e.value="+JSON.stringify(code)+";e.dispatchEvent(new Event('change'))})()");
        await choose('HKG');
        add('wdi-snapshot-shares-overview-shard',await wait("document.querySelectorAll('.explorer-metric').length===3&&document.getElementById('explorer-status').textContent.includes('快照擷取')")&&snapshotReads===2);
        add('population-shards-load-on-open',populationReads===0);
        await evalJS("document.querySelector('#explorer-population-pyramid > summary').click()");
        const pyramidReady="document.getElementById('population-pyramid-year')?.value==='2023'&&document.getElementById('population-pyramid-heading')?.textContent.includes('聯合國估計')&&document.querySelectorAll('#explorer-population-pyramid tbody tr').length===21";
        add('population-map-estimate',await wait(pyramidReady)&&populationReads===2);
        await evalJS("(()=>{const el=document.getElementById('population-pyramid-period');el.value='projection';el.dispatchEvent(new Event('change'))})()");
        add('population-map-projection-is-cached',await evalJS("document.getElementById('population-pyramid-year').value==='2024'&&document.getElementById('population-pyramid-heading').textContent.includes('聯合國中位推算')")&&populationReads===2);
        await evalJS("document.getElementById('explorer-add').click()");await choose('USA');
        add('wdi-snapshot-second-economy',await wait("document.getElementById('explorer-economy').textContent==='美國'&&document.querySelectorAll('.explorer-metric').length===3")&&snapshotReads===3);
        await evalJS("document.getElementById('explorer-add').click();document.getElementById('explorer-compare').click()");
        add('wdi-snapshot-comparison-reuses-shards',await wait("document.querySelectorAll('#explorer-comparison .trend-smart tbody tr').length===2&&document.querySelector('#explorer-comparison .trend-smart').textContent.includes('17.123456789')")&&snapshotReads===3);
        for(const retired of ['/wdi-review.html?query=1#simple-query','/wdi-review.html?archive=1','/wdi-review.html#simple-query','/wdi-review.html#wdi-query-v1=legacy','/index.html?archive=1','/index.html#gese-compare-v1=legacy']){
         await c.send('Page.navigate',{url:server.origin+retired});
         add('retired-route-'+encodeURIComponent(retired),await wait("location.href==="+JSON.stringify(server.origin+'/wdi-review.html')+"&&!!document.getElementById('map-economy')&&!document.getElementById('simple-query')&&document.getElementById('explorer-profile-action').hidden"));
        }
        await choose('CAN');
        add('map-profile-link-available',await wait("document.getElementById('explorer-profile-link').getAttribute('href')==='./wdi-review.html?profile=CAN'&&!document.getElementById('explorer-profile-action').hidden"));
        await evalJS("document.getElementById('explorer-profile-link').focus()");await key('Enter');
        add('wdi-basic-profile',await wait("location.search==='?profile=CAN'&&document.querySelector('main h1').textContent==='加拿大 · WDI 基本檔案'&&document.querySelector('.explorer-map').hidden&&document.getElementById('explorer-indicator').options.length===112&&document.querySelectorAll('.explorer-metric strong').length===3&&document.querySelector('.explorer-plot svg')"));
        await evalJS("document.querySelector('#explorer-population-pyramid > summary').click()");
        add('population-basic-profile-estimate',await wait(pyramidReady)&&populationReads===4);
        if(viewport.id==='narrow'){
         await c.send('Emulation.setDeviceMetricsOverride',{width:320,height:viewport.height,deviceScaleFactor:1,mobile:false});
         try{
          await evalJS("document.querySelector('#explorer-population-pyramid details').open=true");
          add('population-pyramid-fits-320',await evalJS("(()=>{const panel=document.getElementById('explorer-population-pyramid');return ['svg','table'].every(selector=>{const box=panel.querySelector(selector).getBoundingClientRect();return box.width>0&&box.left>=0&&box.right<=innerWidth})&&document.documentElement.scrollWidth<=document.documentElement.clientWidth+1})()")&&populationReads===4);
         }finally{await c.send('Emulation.setDeviceMetricsOverride',{width:viewport.width,height:viewport.height,deviceScaleFactor:1,mobile:false})}
        }
        await evalJS("document.querySelector('#explorer-population-pyramid > summary').click()");
        const beforeRaw=snapshotReads;
        await evalJS("document.getElementById('explorer-raw').click()");
        add('wdi-basic-profile-raw-reuses-shard',await wait("!document.getElementById('query-result').hidden&&document.getElementById('query-rows').textContent.includes('17.123456789')")&&snapshotReads===beforeRaw);
        await evalJS("(()=>{const s=document.getElementById('explorer-indicator');s.value='NY.GDP.MKTP.CD';s.dispatchEvent(new Event('change'))})()");
        add('wdi-profile-extra-indicator-on-demand',await wait("document.getElementById('explorer-trend-title').textContent.includes('名義 GDP')&&!document.getElementById('explorer-trend').hidden")&&snapshotReads===beforeRaw+1);
        add('wdi-profile-summary-follows-indicator',await evalJS("document.querySelector('#explorer-metrics').textContent.includes('最新 · 名義 GDP')&&!document.querySelector('#explorer-metrics').textContent.includes('人均 GDP')"));
        await evalJS("document.querySelector('.explorer-intro a').click()");
        add('profile-back-restores-economy',await wait("location.search==='?economy=CAN'&&document.getElementById('map-economy')?.value==='CAN'&&document.getElementById('explorer-profile-link').textContent==='前往經濟體檔案'"));
        await choose('USA');
        add('map-research-profile-link',await wait("document.getElementById('explorer-profile-link').getAttribute('href')==='./index.html?profile=USA'"));
        await evalJS("document.getElementById('explorer-profile-link').click()");
        add('map-opens-research-profile',await wait("location.pathname==='/index.html'&&location.search==='?profile=USA'&&document.getElementById('profile-economy-switch')?.value==='USA'&&!!document.getElementById('profile-coverage')"));
       }finally{snapshotTesting=false}
      }
      if(page==='index.html'){
       add('research-profile-shell',await evalJS("document.getElementById('profile-economy-switch').value==='USA'&&document.getElementById('brand-home-btn').getAttribute('href')==='./wdi-review.html?economy=USA'&&!document.querySelector('.nav-tab')"));
       add('research-coverage-available',await evalJS(`!!document.getElementById('profile-coverage')&&!!document.querySelector('a[href="#profile-coverage"]')`));
       const profileFits='document.documentElement.scrollWidth<=document.documentElement.clientWidth+1';
       add('research-profile-fits-viewport',await evalJS(profileFits));
       if(viewport.id==='narrow'){
        await c.send('Emulation.setDeviceMetricsOverride',{width:320,height:viewport.height,deviceScaleFactor:1,mobile:false});
        try{add('research-profile-fits-at-320px',await evalJS(profileFits))}
        finally{await c.send('Emulation.setDeviceMetricsOverride',{width:viewport.width,height:viewport.height,deviceScaleFactor:1,mobile:false})}
       }
       await evalJS("(()=>{const select=document.getElementById('profile-economy-switch');select.value='HKG';select.dispatchEvent(new Event('change'))})()");
       add('research-profile-switch',await wait("document.getElementById('profile-economy-switch')?.value==='HKG'&&document.getElementById('brand-home-btn').getAttribute('href')==='./wdi-review.html?economy=HKG'"));
       if(manifest.files.some(r=>r.path.startsWith('series/'))){
        const ids=Object.values((await import('../data/hk-series.js')).HK_SERIES).map(x=>x.rangeId);
        const ready=await wait(JSON.stringify(ids)+".every(id=>document.getElementById(id)?.options.length===2)");
        add('hk-series-ranges',ready);
        if(ready)add('hk-series-reuse',await evalJS(`(()=>{
         const reads=()=>performance.getEntriesByType('resource').filter(r=>new URL(r.name).pathname.startsWith('/series/')).length;
         const before=reads();
         return before>0&&${JSON.stringify(ids)}.every(id=>{
          const range=document.getElementById(id),chart=document.getElementById(range.getAttribute('aria-controls'));
          const initial=chart.innerHTML;
          range.selectedIndex=1;range.dispatchEvent(new Event('change'));
          const recent=chart.innerHTML;
          range.selectedIndex=0;range.dispatchEvent(new Event('change'));
          return initial!==recent&&chart.innerHTML===initial&&reads()===before;
         });
        })()`));
       }
       await evalJS("(()=>{const select=document.getElementById('workspace-mode');select.value='illustrative';select.dispatchEvent(new Event('change'))})()");
       add('research-profile-teaching-modules',await wait("document.getElementById('workspace-mode').value==='illustrative'&&document.querySelector('button[data-action*=selectProfileModule]')&&!!document.getElementById('profile-coverage')"));
      }
     }
    }catch{add('browser-operation',false)}
    row.exceptions=exceptions;row.failedResources=failedResources;row.blockedExternalRequests=blocked;row.expectedOfflineRequests=expectedBlocked;row.interceptErrors=interceptErrors;
    add('runtime-exceptions',exceptions===0);add('local-resource-load',failedResources===0);add('external-request-isolation',blocked===0&&interceptErrors===0);row.passed=row.checks.every(x=>x.passed);report.push(row)
   }
  }
  return {status:report.every(x=>x.passed)?'pass':'fail',reason:null,browser:browser.version,startup,viewports:VIEWPORTS,checks:report};
 }catch{return {status:'fail',reason:'browser-protocol-or-server-error',browser:browser.version,startup,viewports:VIEWPORTS,checks:report}}
 finally{c.close();await proc.close();if(server)await server.close()}
}
module.exports={VIEWPORTS,validateStartup,discoverBrowser,serveVerifiedFiles,browserSmoke,keyEvents,expectedOfflineRequest,chartFixture,CHART_URL};
