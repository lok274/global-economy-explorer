// Optional real Chromium smoke using DevTools Protocol; no npm dependencies or live website access.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),http=require('node:http'),{spawn,spawnSync}=require('node:child_process');
const {verifyPackage}=require('./release-management');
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
 const smart=['HKG','USA','JPN'].flatMap(e=>['NY.GDP.MKTP.CD','SP.POP.TOTL','NY.GDP.PCAP.CD','NY.GDP.MKTP.KD.ZG'].map(c=>[e,c])).find(([e,c])=>request.url===smartURL.replace('/HKG/','/'+e+'/').replace('/NY.GDP.MKTP.CD?', '/'+c+'?'));
 if(request.method==='GET'&&smart){
  const [economy,indicator]=smart,rows=[{date:String(year-3),value:3,obs_status:''},{date:String(year-2),value:0,obs_status:''},{date:String(year-1),value:9,obs_status:'F'},{date:String(year),value:null,obs_status:''}].map(row=>({...row,indicator:{id:indicator},countryiso3code:economy,footnote:''}));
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
function* discoverBrowsers(run=spawnSync){
 // Lazy, fixed installed commands only; never download/install software.
 for(const name of ['google-chrome','chromium','chromium-browser','google-chrome-stable']){
  const r=run(name,['--version'],{encoding:'utf8',timeout:5000,stdio:['ignore','pipe','ignore']});
  if(r.status===0&&/Chrom(?:ium|e)/i.test(r.stdout||''))yield {name,version:r.stdout.trim().slice(0,100)}
 }
}
function discoverBrowser(run=spawnSync){return discoverBrowsers(run).next().value??null}
async function serveVerifiedFiles(dir,manifest){
 const sites=path.join(path.resolve(dir),'site'),allowed=new Map(manifest.files.map(f=>[f.path,f])),mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.md':'text/plain; charset=utf-8'};
 const server=http.createServer((req,res)=>{
  let rel;try{const u=new URL(req.url,'http://127.0.0.1');rel=decodeURIComponent(u.pathname.slice(1))||'index.html';}catch{res.writeHead(400).end();return}
  if(req.method!=='GET'||!allowed.has(rel)){res.writeHead(404).end();return}
  res.writeHead(200,{'Content-Type':mime[path.extname(rel)]||'text/plain; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});
  const stream=fs.createReadStream(path.join(sites,rel));stream.on('error',()=>res.destroy());stream.pipe(res)
 });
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
async function launch(browser){
 const profile=fs.mkdtempSync(path.join(os.tmpdir(),'gese-browser-')),args=['--headless=new','--disable-gpu','--disable-dev-shm-usage','--disable-background-networking','--disable-sync','--disable-extensions','--no-first-run','--no-default-browser-check','--remote-debugging-address=127.0.0.1','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'];
 // Sandboxing stays enabled. A missing/broken sandbox is explicitly not-run, not success.
 const child=spawn(browser.name,args,{stdio:'ignore'});let dead=false;child.once('error',()=>{dead=true});child.once('exit',()=>{dead=true});
 const close=async()=>{if(!dead){child.kill('SIGTERM');for(let i=0;i<20&&!dead;i++)await sleep(50);if(!dead)child.kill('SIGKILL')}try{fs.rmSync(profile,{recursive:true,force:true})}catch{}};
 try{
  const file=path.join(profile,'DevToolsActivePort');for(let i=0;i<100&&!dead&&!fs.existsSync(file);i++)await sleep(100);
  if(dead||!fs.existsSync(file)){await close();return null}
  const port=Number(fs.readFileSync(file,'utf8').split('\n')[0]);need(Number.isInteger(port)&&port>0&&port<=65535,'Invalid local debug port');
  const targets=await (await fetch('http://127.0.0.1:'+port+'/json/list',{signal:AbortSignal.timeout(5000)})).json(),target=targets.find(x=>x.type==='page'),url=new URL(target.webSocketDebuggerUrl);need(url.protocol==='ws:'&&['127.0.0.1','localhost'].includes(url.hostname)&&Number(url.port)===port,'Unexpected local debug endpoint');
  return {cdp:await connect(url.href),close};
 }catch{await close();return null}
}
async function browserSmoke(dir,manifest,{browser:preferred,launchBrowser=launch,run=spawnSync}={}){
 const candidates=(preferred===undefined?discoverBrowsers(run):preferred?[preferred]:[])[Symbol.iterator]();
 let browser=candidates.next().value;
 if(!browser)return {status:'not-run',reason:'no-working-installed-chromium',browser:null,viewports:VIEWPORTS,checks:[]};
 let proc=await launchBrowser(browser);
 // Stage 91: a null launch result means no usable CDP session was acquired
 // and launch() has already completed its cleanup path. Try at most one
 // more installed command (or the same command with a fresh profile). A
 // working first launch never probes another command. After acquisition all
 // protocol, server, resource and page-test failures remain hard failures.
 if(!proc){
  browser=candidates.next().value||browser;
  proc=await launchBrowser(browser);
 }
 if(!proc)return {status:'not-run',reason:'browser-launch-unavailable',browser:browser.version,viewports:VIEWPORTS,checks:[]};
 const {GROUPS}=await import('../review/wdi-snapshot.js');
 const year=new Date().getUTCFullYear(),version='a'.repeat(64);
 const fixtureMode={mode:'snapshot',schema:1,version,first:1960,last:year,economies:170,indicators:112,updated:year+'-01-01',fetchedAt:year+'-01-02T00:00:00.000Z'};
 let snapshotTesting=false,snapshotReads=0;
 let server;const report=[];const c=proc.cdp;let exceptions=0,failedResources=0,blocked=0,expectedBlocked=0,interceptErrors=0,currentPage=null,retiredBootstrap=null,retiredRequests=0,chartTesting=false,chartRequests=0,mapRetryAttempts=0,trendRetryAttempts=0,indicatorRetryAttempts=0,snapshotRetryAttempts=0,crossRetryAttempts=0,primaryRetryResponses=[];
 const evalJS=async expression=>{const r=await c.send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error('Browser evaluation error');return r.result.value};
 const wait=async expression=>{for(let i=0;i<100;i++){try{if(await evalJS(expression))return true}catch{}await sleep(80)}return false};
 const key=async(key,modifiers=0)=>{for(const params of keyEvents(key,modifiers))await c.send('Input.dispatchKeyEvent',params)};
 try{
  server=await serveVerifiedFiles(dir,manifest);
  c.on('Runtime.exceptionThrown',()=>exceptions++);
  c.on('Network.requestWillBeSent',ev=>{if(retiredBootstrap&&ev.request.url===retiredBootstrap)retiredRequests++});
  c.on('Network.responseReceived',ev=>{if(ev.response.url.startsWith(server.origin+'/')&&ev.response.status>=400&&['Document','Script','Stylesheet'].includes(ev.type))failedResources++});
  // Block every external request. All tested pages and modules are the verified package.
  c.on('Fetch.requestPaused',ev=>{
   if(snapshotTesting&&ev.request.method==='GET'&&ev.request.url.startsWith(server.origin+'/')){
    const file=ev.request.url.slice(server.origin.length),match=new RegExp('^/wdi-snapshots/'+version+'/(HKG|USA)/(\\d+)\\.json$').exec(file);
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
    const archived=fs.readFileSync(path.join(dir,'site',page),'utf8').includes('type="application/x-gese-archive"'),url=server.origin+'/'+page+(archived||page==='wdi-review.html'?'?archive=1':'');
    try{
     if(archived){
      retiredBootstrap=server.origin+'/'+bootstrap;retiredRequests=0;
      await c.send('Page.navigate',{url:server.origin+'/'+(page==='index.html'?'':page)});
      add('personal-default-explorer',await wait("location.href==="+JSON.stringify(server.origin+'/wdi-review.html')+"&&document.readyState==='complete'&&document.getElementById('legacy-review')?.hidden&&document.querySelectorAll('#explorer-map [data-map-cluster]').length>0&&document.getElementById('map-economy').options.length===171"));
      add('retired-module-not-requested',retiredRequests===0&&blocked===0&&expectedBlocked===0);
      retiredBootstrap=null;
     }
     const nav=await c.send('Page.navigate',{url});need(!nav.errorText,'Browser navigation failed');
     const ready=await wait("location.href==="+JSON.stringify(url)+"&&document.readyState==='complete'&&!!document.querySelector('main h1')"+(page==='index.html'?"&&document.querySelector('main').getAttribute('aria-busy')==='false'&&document.querySelector('[data-nav=explore]').getAttribute('aria-current')==='page'&&!document.getElementById('route-retry')":page==='wdi-review.html'?"&&!document.getElementById('review-content').hidden":""));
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
        add('explorer-default-map',await wait("location.pathname.endsWith('/wdi-review.html')&&document.querySelectorAll('#explorer-map [data-map-cluster]').length>0&&document.getElementById('map-economy').options.length===171&&!document.getElementById('map-explorer').hidden&&document.getElementById('simple-query').hidden")&&chartRequests===0);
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
        await evalJS("(()=>{const select=document.getElementById('map-economy');select.value='HKG';select.dispatchEvent(new Event('change'))})()");
        add('explorer-fixed-overview',await wait("document.getElementById('explorer-economy').textContent==='香港'&&document.querySelectorAll('.explorer-metric').length===3&&!!document.querySelector('.explorer-plot svg')&&document.getElementById('explorer-indicator').value==='NY.GDP.MKTP.KD.ZG'")&&chartRequests===3);
        await evalJS("(()=>{document.getElementById('explorer-add').click();const search=document.getElementById('map-search');search.value='';search.dispatchEvent(new Event('input'));const select=document.getElementById('map-economy');select.value='USA';select.dispatchEvent(new Event('change'))})()");
        add('explorer-map-switches-overview',await wait("document.getElementById('explorer-economy').textContent==='美國'&&document.querySelectorAll('.explorer-metric').length===3&&document.getElementById('explorer-selection').textContent.includes('香港')")&&chartRequests===6);
        await evalJS("document.getElementById('explorer-add').click();document.getElementById('explorer-compare').click()");
        add('explorer-full-width-comparison-reuses-data',await wait("document.querySelectorAll('#explorer-comparison .trend-smart tbody tr').length===2&&!document.getElementById('query-result').hidden&&document.getElementById('explorer-compare-status').hidden")&&chartRequests===6);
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
          try{add('explorer-comparison-visible-at-320px',await evalJS(visible)&&chartRequests===6)}
          finally{await c.send('Emulation.setDeviceMetricsOverride',{width:viewport.width,height:viewport.height,deviceScaleFactor:1,mobile:false})}
        }
        await evalJS("(()=>{const search=document.getElementById('explorer-indicator-search');search.value='NY.GDP.MKTP.CD';search.dispatchEvent(new Event('input'))})()");
        add('explorer-indicator-filter-no-read',chartRequests===6&&await evalJS("!!document.querySelector('#explorer-indicator option[value=\"NY.GDP.MKTP.CD\"]')"));
        await evalJS("(()=>{const select=document.getElementById('explorer-indicator');select.value='NY.GDP.MKTP.CD';select.dispatchEvent(new Event('change'))})()");
        add('explorer-new-indicator-keeps-pinned-group',await wait("document.querySelector('#explorer-trend-title')?.textContent.includes('名義 GDP')&&!document.getElementById('explorer-trend').hidden&&document.getElementById('query-result').hidden&&document.querySelectorAll('#explorer-selection li').length===2")&&chartRequests===7);
       }finally{chartTesting=false}

       // Active Pages transport. External World Bank requests remain blocked here.
       snapshotTesting=true;snapshotReads=0;
       try{
        await c.send('Page.navigate',{url:server.origin+'/wdi-review.html?snapshot-smoke=1'});
        add('wdi-snapshot-cold',await wait("location.search.includes('snapshot-smoke=1')&&document.querySelector('#explorer-map [data-map-cluster]')")&&snapshotReads===0);
        const choose=code=>evalJS("(()=>{const e=document.getElementById('map-economy');e.value="+JSON.stringify(code)+";e.dispatchEvent(new Event('change'))})()");
        await choose('HKG');
        add('wdi-snapshot-shares-overview-shard',await wait("document.querySelectorAll('.explorer-metric').length===3&&document.getElementById('explorer-status').textContent.includes('快照擷取')")&&snapshotReads===2);
        await evalJS("document.getElementById('explorer-add').click()");await choose('USA');
        add('wdi-snapshot-second-economy',await wait("document.getElementById('explorer-economy').textContent==='美國'&&document.querySelectorAll('.explorer-metric').length===3")&&snapshotReads===3);
        await evalJS("document.getElementById('explorer-add').click();document.getElementById('explorer-compare').click()");
        add('wdi-snapshot-comparison-reuses-shards',await wait("document.querySelectorAll('#explorer-comparison .trend-smart tbody tr').length===2&&document.querySelector('#explorer-comparison .trend-smart').textContent.includes('17.123456789')")&&snapshotReads===3);
        const preset={economy:'HKG',indicator:'NY.GDP.MKTP.KD.ZG',period:'custom',from:String(year-3),to:String(year-1),comparisons:[],indicators:[]};
        await c.send('Page.navigate',{url:server.origin+'/wdi-review.html?wdi-snapshot-link=1#wdi-query-v1='+encodeURIComponent(JSON.stringify(preset))});
        add('wdi-snapshot-legacy-link-cold',await wait("document.getElementById('query-status').textContent.includes('已還原查詢連結')")&&snapshotReads===3);
        await evalJS("document.getElementById('query-run').click()");
        add('wdi-snapshot-legacy-link-reads',await wait("document.querySelector('#query-rows tr')&&document.getElementById('query-rows').textContent.includes('Synthetic observation')")&&snapshotReads===5);
       }finally{snapshotTesting=false}

       // Stage 61.1: test the public simple-query path, computed CSS (not just SVG nodes),
       // and the signed/zero/gap/forecast fixture in the actual packaged browser.
       const simpleUrl=server.origin+'/wdi-review.html?query=1#simple-query';
       chartTesting=true;chartRequests=0;mapRetryAttempts=trendRetryAttempts=indicatorRetryAttempts=snapshotRetryAttempts=crossRetryAttempts=0;
       try{
        await c.send('Page.navigate',{url:simpleUrl});
        add('personal-query-navigation',await wait("document.querySelector('header')?.querySelector('a[href=\"./index.html?archive=1\"]')&&!!document.querySelector('header a[href=\"./recovery.html\"]')&&!document.querySelector('header a[href*=\"finops.html\"],header a[href*=\"monitoring.html\"]')"));
        add('simple-query-ready',await wait("location.href==="+JSON.stringify(simpleUrl)+"&&document.readyState==='complete'&&document.getElementById('query-economy').options.length===170&&document.getElementById('query-indicator').options.length===112&&document.getElementById('legacy-review').hidden"));
        add('auto-query-enabled-default',await evalJS("document.getElementById('query-auto').checked&&document.getElementById('query-period').value==='smart'")&&chartRequests===0);
        // Existing manual-only regression fixtures explicitly use manual mode.
        await evalJS("(()=>{const a=document.getElementById('query-auto');a.checked=false;a.dispatchEvent(new Event('change'));const p=document.getElementById('query-period');p.value='5';p.dispatchEvent(new Event('change'))})()");
        const reviewPrefix=manifest.pages.find(p=>p.page==='wdi-review.html').bootstrap.slice(0,-'wdi-review.js'.length);
        const catalogHash=async()=>require('node:crypto').createHash('sha256').update(await evalJS("JSON.stringify(['query-economy','query-indicator'].map(id=>[...document.getElementById(id).children].map(g=>[g.label,[...g.children].map(o=>[o.value,o.textContent])])))")).digest('hex');
        const stage111CatalogHash='7d63fd77776c32af8b47621730757e065e8138e4dd00299d2ca3174ba5352044';
        add('query-catalog-parity',chartRequests===0&&await catalogHash()===stage111CatalogHash);
        await evalJS("(()=>{const q=document.getElementById('query-indicator-search');q.value='名義 ＧＤＰ（現價美元）';q.dispatchEvent(new Event('input'))})()");
        add('query-catalog-normalized-name',chartRequests===0&&await evalJS("document.getElementById('query-indicator').options.length===1&&document.getElementById('query-indicator').value==='NY.GDP.MKTP.CD'"));
        add('simple-query-versioned-css',await evalJS("(()=>{const href="+JSON.stringify(server.origin+'/'+reviewPrefix+'wdi-review.css')+";const css=[...document.styleSheets].find(s=>s.href===href);return !!css&&[...css.cssRules].some(r=>r.selectorText==='.query-trend')&&!performance.getEntriesByType('resource').some(r=>r.name==="+JSON.stringify(server.origin+'/wdi-review.css')+")})()"));
        add('simple-query-lazy-chart',chartRequests===0&&await evalJS("!performance.getEntriesByType('resource').some(r=>r.name.endsWith('/review/query-chart.js'))"));
        add('map-lazy-cold',chartRequests===0&&await evalJS("!performance.getEntriesByType('resource').some(r=>r.name.endsWith('/review/economy-map.js')||r.name.endsWith('/review/economy-map-data.js'))"));
        add('query-transport-lazy',await evalJS("!performance.getEntriesByType('resource').some(r=>r.name.endsWith('/review/query-transport.js'))"));
        add('query-result-lazy',chartRequests===0&&await evalJS("!performance.getEntriesByType('resource').some(r=>r.name.endsWith('/review/query-result.js'))"));
        await evalJS("(()=>{const q=document.getElementById('query-economy-search'),i=document.getElementById('query-indicator-search');q.value='FJI';q.dispatchEvent(new Event('input'));i.value='SH.H2O.BASW.ZS';i.dispatchEvent(new Event('input'))})()");
        add('query-catalog-search',chartRequests===0&&await evalJS("document.querySelector('#query-economy option[value=FJI]')&&document.querySelector('#query-indicator option[value=\"SH.H2O.BASW.ZS\"]')&&document.getElementById('query-run').disabled"));
        await evalJS("(()=>{const i=document.getElementById('query-indicator-search');i.value='no-match';i.dispatchEvent(new Event('input'));document.getElementById('query-run').click()})()");
        add('query-no-match-no-read',chartRequests===0&&await evalJS("document.getElementById('query-run').disabled&&document.getElementById('query-indicator').options.length===1"));
        add('query-result-no-load-on-search',chartRequests===0&&await evalJS("!performance.getEntriesByType('resource').some(r=>r.name.endsWith('/review/query-result.js'))"));
        add('comparison-ui-lazy',chartRequests===0&&await evalJS("!performance.getEntriesByType('resource').some(r=>r.name.endsWith('/review/comparison-ui.js'))"));
        await evalJS("(()=>{for(const id of ['query-economy','query-indicator']){const q=document.getElementById(id+'-search');q.value='';q.dispatchEvent(new Event('input'));const s=document.getElementById(id);s.value=id==='query-economy'?'HKG':'NY.GDP.MKTP.CD';s.dispatchEvent(new Event('input'))}})()");
        add('query-catalog-restored-parity',chartRequests===0&&await catalogHash()===stage111CatalogHash);
        add('regional-group-lazy',chartRequests===0&&await evalJS("!performance.getEntriesByType('resource').some(r=>r.name.endsWith('/review/regional-groups.js'))"));
        add('relationship-lazy',chartRequests===0&&await evalJS("!performance.getEntriesByType('resource').some(r=>r.name.endsWith('/review/indicator-relationship.js'))"));
        add('historical-rank-lazy',chartRequests===0&&await evalJS("!performance.getEntriesByType('resource').some(r=>r.name.endsWith('/review/historical-rank.js'))"));
        add('economic-gap-lazy',chartRequests===0&&await evalJS("!performance.getEntriesByType('resource').some(r=>r.name.endsWith('/review/economic-gap.js'))"));
        add('cross-trend-lazy',chartRequests===0&&await evalJS("!performance.getEntriesByType('resource').some(r=>r.name.endsWith('/review/cross-trend.js'))"));
        add('cross-snapshot-lazy',chartRequests===0&&await evalJS("!performance.getEntriesByType('resource').some(r=>r.name.endsWith('/review/cross-snapshot.js'))"));
        add('economy-snapshot-lazy',chartRequests===0&&await evalJS("!performance.getEntriesByType('resource').some(r=>r.name.endsWith('/review/economy-snapshot.js'))"));
        // Stage 112: favorites loaded only on demand, never execute a source query.
        add('favorites-lazy',chartRequests===0&&await evalJS("!performance.getEntriesByType('resource').some(r=>r.name.endsWith('/review/query-favorites.js'))"));
        await evalJS("document.getElementById('query-favorites').open=true");
        add('favorites-ready',await wait("!!document.getElementById('query-favorite-save')"));
        add('favorites-local-only',chartRequests===0&&await evalJS(`(()=>{
          const e=id=>document.getElementById(id),key='gese_query_presets_v1';e('query-favorite-save').click();
          const saved=JSON.parse(localStorage.getItem(key));if(saved.length!==1||saved[0].economy!==e('query-economy').value||Object.keys(saved[0]).length!==7)return false;
          const expected=e('query-indicator').value;e('query-indicator').value='SP.POP.TOTL';e('query-indicator').dispatchEvent(new Event('input'));e('query-favorite-apply').click();
          const applied=e('query-indicator').value===expected;e('query-favorite-remove').click();e('query-favorites').open=false;return applied&&localStorage.getItem(key)==='[]';
        })()`));
        // Stage 107: native select semantics and DOM reuse, without another WDI request.
        add('query-search-node-reuse',chartRequests===0&&await evalJS(`(()=>{
         const q=document.getElementById('query-economy-search'),s=document.getElementById('query-economy'),i=document.getElementById('query-indicator');
         const original=[...s.options],groups=[...s.children],other=[...i.options],search=v=>{q.value=v;q.dispatchEvent(new Event('input'))};
         search('FJI');const fiji=s.options[0],blank=s.options[1];
         if(fiji!==original.find(o=>o.value==='FJI')||s.value!==''||!document.getElementById('query-run').disabled)return false;
         s.value='FJI';s.dispatchEvent(new Event('input'));search('FJI');
         if(s.value!=='FJI'||s.options.length!==1||document.getElementById('query-run').disabled)return false;
         search('no-match');if(s.options[0]!==blank||blank.textContent!=='沒有符合選項'||s.value!=='')return false;
         search('');return s.value==='HKG'&&original.length===s.options.length&&original.every((o,j)=>o===s.options[j])&&groups.every((g,j)=>g===s.children[j])&&other.every((o,j)=>o===i.options[j]);
        })()`));
        add('query-search-equivalent-no-mutation',chartRequests===0&&await evalJS(`(()=>{
         const q=document.getElementById('query-economy-search'),s=document.getElementById('query-economy'),search=v=>{q.value=v;q.dispatchEvent(new Event('input'))};
         search('FJI');const observer=new MutationObserver(()=>{});observer.observe(s,{childList:true,subtree:true});
         search(' ＦＪＩ ');search('斐濟');const same=observer.takeRecords().length===0;
         search('no-match');observer.takeRecords();search('other-no-match');const empty=observer.takeRecords().length===0;
         observer.disconnect();search('');return same&&empty&&s.value==='HKG'&&s.options.length===170&&!document.getElementById('query-run').disabled;
        })()`));
        add('query-search-restored-catalog',chartRequests===0&&await catalogHash()===stage111CatalogHash);
        add('expanded-bilingual-discovery',chartRequests===0&&await evalJS(`(()=>{
         const search=(id,q)=>{const e=document.getElementById('query-'+id+'-search');e.value=q;e.dispatchEvent(new Event('input'));return [...document.getElementById('query-'+id).options].map(o=>o.value)};
         const ok=search('economy','Macau').includes('MAC')&&search('economy','Russia').includes('RUS')&&search('indicator','renewable electricity output').includes('EG.ELC.RNEW.ZS')&&search('indicator','教育').includes('SE.PRM.ENRR');
         search('economy','');search('indicator','');return ok&&document.getElementById('query-economy').options.length===170&&document.getElementById('query-indicator').options.length===112;
        })()`));



        await evalJS("document.getElementById('query-period').value='custom';document.getElementById('query-period').dispatchEvent(new Event('change'));document.getElementById('query-from').value='2019';document.getElementById('query-to').value='2025';document.getElementById('query-run').focus()");
        await key('Enter');
        add('simple-query-chart-visible',await wait("!document.getElementById('query-chart').hidden&&!!document.querySelector('#query-chart svg')"));
        add('simple-query-single-read',chartRequests===1);
        add('query-result-loaded-on-read',chartRequests===1&&await evalJS("performance.getEntriesByType('resource').some(r=>r.name.endsWith('/review/query-result.js'))&&document.querySelectorAll('#query-rows tr').length===7"));
        add('comparison-ui-loaded-on-chart',chartRequests===1&&await evalJS("performance.getEntriesByType('resource').filter(r=>r.name.endsWith('/review/comparison-ui.js')).length===1"));
        add('simple-query-geometry',await evalJS("document.querySelectorAll('#query-chart .query-trend').length===2&&document.querySelectorAll('#query-chart circle').length===6&&document.querySelectorAll('#query-chart .query-forecast').length===1&&document.querySelectorAll('#query-chart .query-zero').length===1&&document.querySelectorAll('#query-rows tr').length===7&&!document.querySelector('#query-chart [data-year=\"2021\"]')"));
        add('simple-query-computed-styles',await evalJS("(()=>{const marks=[...document.querySelectorAll('#query-chart .query-trend,#query-chart .query-axis,#query-chart .query-grid,#query-chart .query-zero')],f=document.querySelector('#query-chart .query-forecast'),d=document.querySelector('#query-chart .query-dot');return marks.length>0&&marks.every(e=>{const s=getComputedStyle(e);return s.stroke!=='none'&&parseFloat(s.strokeWidth)>0})&&!!f&&!!d&&getComputedStyle(f).fill!==getComputedStyle(d).fill&&getComputedStyle(f).stroke!=='none'})()"));
        // Stage 62: exercise the explicit secondary read and client-only modes.
        await evalJS("document.querySelector('#query-chart .trend-compare').open=true;document.getElementById('trend-economy-1').value='USA';document.getElementById('trend-economy-1').dispatchEvent(new Event('change'));document.getElementById('trend-compare-run').focus()");
        add('trend-comparison-explicit',chartRequests===1);
        await key('Enter');
        add('trend-comparison-visible',await wait("document.querySelectorAll('#query-chart circle').length===13&&!!document.getElementById('trend-series-1')&&document.querySelector('.trend-sources a').href.includes('/country/USA/')"));
        add('trend-comparison-bounded',chartRequests===2);
        // Stage 109: real pointer and year interactions preserve geometry and exact local values.
        add('trend-interaction-projection-consistency',chartRequests===2&&await evalJS(`(()=>{
          const graph=document.querySelector('#query-chart .trend-panel svg'),summary=document.querySelector('.trend-insights table'),dot=graph.querySelector('[data-economy="USA"][data-year="2020"]'),year=document.getElementById('trend-year');
          dot.dispatchEvent(new Event('pointerenter'));const hovered=year.value==='2020'&&document.querySelector('.trend-detail').textContent.includes('美國：12');
          year.value='2025';year.dispatchEvent(new Event('change'));
          return hovered&&document.querySelector('.trend-detail').textContent.includes('美國：22')&&graph===document.querySelector('#query-chart .trend-panel svg')&&summary===document.querySelector('.trend-insights table');
        })()`));

        add('trend-common-year-ready',await evalJS("!document.getElementById('trend-common-year').disabled&&document.getElementById('trend-common-year').textContent.includes('2025')"));
        await evalJS("document.getElementById('trend-mode').value='growth';document.getElementById('trend-mode').dispatchEvent(new Event('change'));document.getElementById('trend-year').value='2020';document.getElementById('trend-year').dispatchEvent(new Event('change'));document.getElementById('trend-common-year').click()");
        add('trend-common-year-jump',chartRequests===2&&await evalJS("document.getElementById('trend-mode').value==='raw'&&document.getElementById('trend-year').value==='2025'&&document.querySelector('.trend-detail').textContent.includes('香港：3')&&document.querySelector('.trend-detail').textContent.includes('美國：22')"));

        add('trend-summary-exact-coverage',await evalJS("(()=>{const rows=[...document.querySelectorAll('.trend-insights tbody tr')].map(r=>[...r.cells].map(c=>c.textContent));return rows.length===2&&JSON.stringify(rows[0].slice(0,9))===JSON.stringify(['香港','5 / 7','1','1','0','-2（2019）','3（2025）','-2（2019）','4（2022）'])&&rows[0][9].includes('首年非正值')&&JSON.stringify(rows[1].slice(0,9))===JSON.stringify(['美國','7 / 7','0','0','0','10（2019）','22（2025）','10（2019）','22（2025）'])&&rows[1][9]==='120 %'})()"));

        add('trend-palette-visible',await evalJS("new Set([...document.querySelectorAll('#query-chart circle.query-dot')].map(x=>getComputedStyle(x).fill)).size===2"));
        await evalJS("document.getElementById('trend-mode').value='growth';document.getElementById('trend-mode').dispatchEvent(new Event('change'));document.getElementById('trend-year').value='2020';document.getElementById('trend-year').dispatchEvent(new Event('change'))");
        add('trend-growth-mode',await evalJS("document.querySelector('.trend-detail').textContent.includes('美國：20 %')&&document.querySelector('.trend-detail').textContent.includes('2020 年')"));
        await evalJS("document.getElementById('trend-mode').value='index';document.getElementById('trend-mode').dispatchEvent(new Event('change'))");
        add('trend-index-common-base',await evalJS("document.querySelector('.trend-detail').textContent.includes('美國：120 指數')&&document.querySelector('.trend-detail').textContent.includes('起始年無合資格正值')"));
        add('trend-no-network-on-mode-switch',chartRequests===2);
        add('trend-summary-raw-on-mode-switch',await evalJS("document.querySelector('.trend-insights tbody tr:nth-child(2) td:last-child').textContent==='120 %'"));

        await evalJS("document.getElementById('trend-series-1').click()");
        add('trend-legend-toggle',await evalJS("document.getElementById('trend-series-1').getAttribute('aria-pressed')==='false'&&document.querySelectorAll('#query-chart circle').length===0"));
        add('trend-summary-follows-legend',await evalJS("document.querySelectorAll('.trend-insights tbody tr').length===1&&document.querySelector('.trend-insights tbody th').textContent==='香港'"));
        await evalJS("document.getElementById('trend-series-1').click();document.getElementById('trend-mode').value='raw';document.getElementById('trend-mode').dispatchEvent(new Event('change'))");
        add('trend-summary-contained',await evalJS("getComputedStyle(document.querySelector('.trend-insight-scroll')).overflowX==='auto'&&document.querySelector('.trend-insight-scroll').getBoundingClientRect().width<=document.documentElement.clientWidth"));
        add('simple-query-narrow-contained',await evalJS("document.documentElement.scrollWidth<=document.documentElement.clientWidth+1&&getComputedStyle(document.querySelector('.query-chart-scroll')).overflowX==='auto'"));
        // Stage 112: common-year sorted raw values and an explicit cache-only rerun.
        add('smart-common-year-sort',chartRequests===2&&await evalJS(`(()=>{
          const e=id=>document.getElementById(id),rows=()=>[...document.querySelectorAll('.trend-smart tbody tr')].map(r=>[r.cells[0].textContent,r.cells[1].textContent]);
          if(e('trend-smart-year')?.value!=='2025'||JSON.stringify(rows())!==JSON.stringify([['美國','22'],['香港','3']]))return false;
          e('trend-smart-year').value='2020';e('trend-smart-year').dispatchEvent(new Event('change'));e('trend-smart-sort').value='change';e('trend-smart-sort').dispatchEvent(new Event('change'));
          const ok=rows()[0][0]==='美國'&&document.querySelector('.trend-smart table').getAttribute('aria-label').includes('2020');e('trend-smart-year').value='2025';e('trend-smart-year').dispatchEvent(new Event('change'));e('trend-smart-sort').value='value';e('trend-smart-sort').dispatchEvent(new Event('change'));return ok;
        })()`));
        const smartComparisonFits=`(()=>{
          const scroll=document.querySelector('.trend-smart .scroll'),rows=[...scroll.querySelectorAll('tbody tr')];
          const viewport=scroll.getBoundingClientRect();
          const fits=box=>box.width>0&&box.left>=viewport.left-1&&box.right<=viewport.right+1;
          return scroll.scrollLeft===0&&rows.length===2&&rows.every(row=>{
            const value=row.cells[1],bar=value.querySelector('svg'),text=new Range();
            if(!bar||value.firstChild.nodeType!==Node.TEXT_NODE)return false;
            text.selectNode(value.firstChild);
            return fits(row.cells[0].getBoundingClientRect())&&fits(text.getBoundingClientRect())&&fits(bar.getBoundingClientRect());
          });
        })()`;
        add('smart-common-year-values-and-complete-bars-visible',await evalJS(smartComparisonFits));
        if(viewport.id==='narrow'){
          await c.send('Emulation.setDeviceMetricsOverride',{width:320,height:viewport.height,deviceScaleFactor:1,mobile:false});
          try{
            add('smart-common-year-320px-visible',await evalJS(smartComparisonFits)&&chartRequests===2);
          }finally{
            await c.send('Emulation.setDeviceMetricsOverride',{width:viewport.width,height:viewport.height,deviceScaleFactor:1,mobile:false});
          }
        }
        const priorReuseSource=await evalJS("document.querySelector('.trend-sources details').textContent");
        await evalJS("document.getElementById('trend-compare-reuse').click()");
        add('smart-reuse-ready',await wait("document.querySelector('.trend-compare [role=status]').textContent.includes('重用 1 項')"));
        add('smart-reuse-no-network',chartRequests===2&&priorReuseSource===await evalJS("document.querySelector('.trend-sources details').textContent"));
        // Stage 64: theme selection is local, intentional reads only; no mixed raw units.
        await evalJS("document.querySelector('.indicator-compare').open=true;document.getElementById('indicator-theme').value='growth';document.getElementById('indicator-theme').dispatchEvent(new Event('change'))");
        add('indicator-theme-local',chartRequests===2&&await evalJS("document.getElementById('indicator-extra-1').value==='NY.GDP.MKTP.KD.ZG'"));
        await evalJS("['NY.GDP.PCAP.CD','SP.POP.TOTL','NY.GDP.MKTP.KD.ZG',''].forEach((v,i)=>{const s=document.getElementById('indicator-extra-'+(i+1));s.value=v;s.dispatchEvent(new Event('change'))});document.getElementById('indicator-compare-run').focus()");
        await key('Enter');
        add('indicator-raw-independent',await wait("document.querySelectorAll('.indicator-plots svg').length===4&&document.getElementById('indicator-year').value==='2025'"));
        add('indicator-explicit-bounded',chartRequests===5);
        add('indicator-raw-table-before-charts',await evalJS(`(()=>{
          const evidence=document.querySelector('.indicator-out>.trend-sources'),summary=evidence.firstElementChild;
          if(!summary.textContent.includes('原值表')||!evidence.nextElementSibling.classList.contains('indicator-plots'))return false;
          summary.click();const indicator=evidence.querySelector('details');indicator.firstElementChild.click();
          const opened=evidence.open&&indicator.open&&indicator.querySelector('tbody tr').getBoundingClientRect().height>0;
          summary.click();return opened;
        })()`)&&chartRequests===5);
        add('indicator-charts-passive-cursor',await evalJS(`(()=>{
          const type=document.getElementById('indicator-chart-type'),plot=document.querySelector('.indicator-plots');
          const line=plot.querySelector('circle'),linePassive=line&&getComputedStyle(line).cursor!=='pointer';
          type.value='columns';type.dispatchEvent(new Event('change'));
          const bar=plot.querySelector('.query-column'),barPassive=bar&&getComputedStyle(bar).cursor!=='pointer';
          type.value='auto';type.dispatchEvent(new Event('change'));
          return linePassive&&barPassive&&getComputedStyle(document.querySelector('.trend-main-plot .query-dot')).cursor==='pointer';
        })()`)&&chartRequests===5);
        await evalJS("document.getElementById('indicator-year').value='2020';document.getElementById('indicator-year').dispatchEvent(new Event('change'))");
        add('indicator-common-year-exact',await evalJS("(()=>{const rows=[...document.querySelectorAll('.indicator-common tbody tr')].map(r=>[...r.cells].map(c=>c.textContent));return rows.length===4&&rows[0][1]==='0'&&rows[1][1]==='12'&&rows[1][2]==='美元／人'&&rows[2][1]==='120'&&rows[3][1]==='3'})()"));
        await evalJS("document.getElementById('indicator-mode').value='index';document.getElementById('indicator-mode').dispatchEvent(new Event('change'))");
        add('indicator-index-qualified',await evalJS("document.querySelectorAll('.indicator-plots svg').length===1&&document.querySelectorAll('.indicator-plots svg circle').length===13&&document.querySelector('.indicator-plots').textContent.includes('百分比指標不轉為基準指數')&&document.querySelector('.indicator-plots').textContent.includes('共同起始年無非 F 正值')"));
        add('indicator-switch-no-network',chartRequests===5);
        add('indicator-narrow-contained',await evalJS("document.documentElement.scrollWidth<=document.documentElement.clientWidth+1&&getComputedStyle(document.querySelector('.indicator-graph')).overflowX==='auto'"));
        await evalJS("document.getElementById('indicator-compare-clear').click()");
        add('indicator-clear-no-network',chartRequests===5&&await evalJS("document.querySelector('.indicator-out').children.length===0"));
        await evalJS("document.getElementById('economy-map').open=true");
        add('map-169-offline-points',await wait("document.querySelectorAll('.map-vector circle').length===169&&document.querySelector('.map-vector path').getAttribute('d').length>10000&&document.getElementById('map-economy').options.length===170"));
        add('map-open-no-api',chartRequests===5);
        // Stage 108: reuse native list, physical land, projected dots and keyboard focus.
        add('map-render-node-reuse',chartRequests===5&&await evalJS(`(()=>{
         const g=document.querySelector('.map-vector'),land=g.querySelector('path'),s=document.getElementById('map-economy'),q=document.getElementById('map-search'),dots=[...g.querySelectorAll('circle')],opts=[...s.options];
         const search=v=>{q.value=v;q.dispatchEvent(new Event('input'))};
         search('USA');const us=g.querySelector('circle'),opt=s.options[0],observer=new MutationObserver(()=>{});
         observer.observe(g,{childList:true,attributes:true,subtree:true});observer.observe(s,{childList:true,subtree:true});
         search(' ＵＳＡ ');search('Washington D.C.');const unchanged=observer.takeRecords().length===0;
         observer.disconnect();document.getElementById('map-focus-region').click();search('USA');
         const reset=g.getAttribute('viewBox')==='0 0 720 360'&&g.querySelector('circle')===us&&s.options[0]===opt;
         search('no-match');const none=s.options.length===0&&g.querySelectorAll('circle').length===0&&document.getElementById('map-apply').disabled;
         search('EUU');const eu=s.value==='EUU'&&g.querySelectorAll('circle').length===0&&document.getElementById('map-add').disabled;
         search('');const restored=document.querySelector('.map-vector')===g&&g.querySelector('path')===land&&dots.every((d,i)=>d===g.querySelectorAll('circle')[i])&&opts.every((o,i)=>o===s.options[i]);
         s.value='HKG';s.dispatchEvent(new Event('change'));
         return unchanged&&reset&&none&&eu&&restored&&us===dots.find(d=>d.dataset.mapCode==='USA');
        })()`));
        add('map-render-keyboard-filter-order',chartRequests===5&&await evalJS(`(()=>{
         const region=document.getElementById('map-region'),s=document.getElementById('map-economy'),g=document.querySelector('.map-vector');
         region.value='東亞及東南亞';region.dispatchEvent(new Event('change'));
         const hk=g.querySelector('[data-map-code=HKG]'),cn=g.querySelector('[data-map-code=CHN]'),key=(d,k)=>d.dispatchEvent(new KeyboardEvent('keydown',{key:k,bubbles:true,cancelable:true}));
         hk.focus();key(hk,'ArrowRight');const forward=document.activeElement===cn&&s.value==='CHN'&&cn.getAttribute('aria-pressed')==='true'&&hk.getAttribute('tabindex')==='-1';
         key(cn,'ArrowLeft');const back=document.activeElement===hk&&s.value==='HKG'&&hk.getAttribute('tabindex')==='0';
         region.value='';region.dispatchEvent(new Event('change'));return forward&&back&&g.querySelector('[data-map-code=HKG]')===hk&&g.querySelectorAll('circle').length===169;
        })()`));

        await evalJS("(()=>{const r=document.getElementById('map-region');r.value='東亞及東南亞';r.dispatchEvent(new Event('change'));document.getElementById('map-focus-region').click()})()");
        add('map-region-zoom',await evalJS("document.querySelectorAll('.map-vector circle').length===18&&['MAC','TLS','PRK'].every(c=>document.querySelector('[data-map-code='+c+']'))&&document.querySelector('.map-vector').getAttribute('viewBox')!=='0 0 720 360'"));
        await evalJS("(()=>{document.getElementById('map-world-view').click();const r=document.getElementById('map-region');r.value='';r.dispatchEvent(new Event('change'));const q=document.getElementById('map-search');q.value='USA';q.dispatchEvent(new Event('input'))})()");
        add('map-search-selection',await evalJS("document.querySelectorAll('.map-vector circle').length===1&&document.getElementById('map-economy').value==='USA'"));
        await evalJS("(()=>{document.getElementById('map-apply').click();document.getElementById('map-add').click();const q=document.getElementById('map-search');q.value='';q.dispatchEvent(new Event('input'));const s=document.getElementById('map-economy');s.value='JPN';s.dispatchEvent(new Event('change'));document.getElementById('map-add').click();const y=document.getElementById('map-year');y.value='2025';y.dispatchEvent(new Event('change'));document.getElementById('map-run').focus()})()");
        add('map-apply-no-api',chartRequests===5&&await evalJS("document.getElementById('query-economy').value==='USA'&&document.getElementById('query-status').textContent.includes('上一次查詢')"));
        await key('Enter');
        add('map-exact-sample',await wait("document.querySelectorAll('table[aria-label=地圖同年原始數據] tbody tr').length===3&&document.querySelector('[data-map-code=HKG]').getAttribute('data-map-state')==='value'&&document.querySelector('[data-map-code=USA]').getAttribute('data-map-state')==='value'&&document.querySelector('[data-map-code=JPN]').getAttribute('data-map-state')==='forecast'"));
        add('map-bounded-read',chartRequests===8);
        add('map-year-snapshot-exact',await evalJS("(()=>{const rows=[...document.querySelectorAll('.map-snapshot tbody tr')];return rows.map(r=>r.dataset.snapshotCode).join(',')==='HKG,USA,JPN'&&rows.map(r=>r.dataset.snapshotState).join(',')==='value,value,forecast'&&rows[0].cells[3].textContent==='3'&&rows[1].cells[3].textContent==='22'&&rows[2].cells[3].textContent==='33'&&rows[2].cells[1].textContent==='F 預測'&&rows[2].querySelectorAll('[data-snapshot-bar]').length===0})()"));
        add('map-snapshot-shared-zero',await evalJS("(()=>{const bars=[...document.querySelectorAll('.map-snapshot [data-snapshot-bar]')];return bars.length===2&&bars.every(r=>Number(r.getAttribute('x'))===5)&&Math.abs(Number(bars[0].getAttribute('width'))/200-3/22)<1e-8&&Number(bars[1].getAttribute('width'))===200})()"));
        add('map-snapshot-contained-no-extra-read',chartRequests===8&&await evalJS("document.querySelector('.map-snapshot').parentElement.getBoundingClientRect().width<=document.documentElement.clientWidth&&document.documentElement.scrollWidth<=document.documentElement.clientWidth+1"));
        add('map-narrow-contained',await evalJS("document.documentElement.scrollWidth<=document.documentElement.clientWidth+1&&getComputedStyle(document.querySelector('.map-scroll')).overflowX==='auto'"));
        await evalJS("(()=>{const y=document.getElementById('map-year');y.value='2024';y.dispatchEvent(new Event('input'))})()");
        add('map-stale-cleared-no-api',chartRequests===8&&await evalJS("!document.querySelector('.map-snapshot')&&!document.querySelector('table[aria-label=地圖同年原始數據]')&&document.querySelector('[data-map-code=USA]').getAttribute('data-map-state')==='unqueried'"));
        // Stage 67: first USA 2024 read returns HTTP 503; only its explicit retry is successful.
        await evalJS("document.getElementById('map-run').click()");
        add('map-partial-failure',await wait("document.querySelector('[data-snapshot-code=USA]')?.dataset.snapshotState==='failed'&&!document.getElementById('map-retry').disabled"));
        add('map-safe-failure-bounded',chartRequests===11&&mapRetryAttempts===1&&await evalJS("(()=>{const r=document.querySelector('[data-snapshot-code=USA]');return r.cells[5].textContent==='HTTP 503'&&!r.querySelector('[data-snapshot-bar]')&&!document.getElementById('map-retry').hidden&&document.querySelector('[data-snapshot-code=HKG]').cells[3].textContent==='3'})()"));
        const retainedBefore=await evalJS("JSON.stringify([...document.querySelectorAll('.map-snapshot tbody tr')].filter(r=>r.dataset.snapshotCode!=='USA').map(r=>[...r.cells].slice(2,8).map(c=>c.textContent)))");
        await evalJS("document.getElementById('map-retry').click()");
        add('map-recovery',await wait("document.querySelector('[data-snapshot-code=USA]')?.dataset.snapshotState==='value'&&document.getElementById('map-retry').hidden"));
        add('map-retry-only-failure',chartRequests===12&&mapRetryAttempts===2&&await evalJS("(()=>{const rows=[...document.querySelectorAll('.map-snapshot tbody tr')];return rows.map(r=>r.dataset.snapshotCode).join(',')==='HKG,USA,JPN'&&rows.every(r=>r.dataset.snapshotState==='value')&&rows[1].cells[3].textContent==='22'&&document.getElementById('map-retry').disabled&&document.documentElement.scrollWidth<=document.documentElement.clientWidth+1})()"));
        add('map-retains-original-values-times',retainedBefore===await evalJS("JSON.stringify([...document.querySelectorAll('.map-snapshot tbody tr')].filter(r=>r.dataset.snapshotCode!=='USA').map(r=>[...r.cells].slice(2,8).map(c=>c.textContent)))"));
        await evalJS("document.getElementById('map-clear').click()");
        add('map-retry-clear-no-api',chartRequests===12&&await evalJS("!document.querySelector('.map-snapshot')&&document.getElementById('map-retry').hidden&&document.getElementById('map-retry').disabled"));
        // Stage 68: explicit failed-only recovery for comparison queries, using synthetic HTTP 503.
        await evalJS("(()=>{const a=document.getElementById('trend-economy-1'),b=document.getElementById('trend-economy-2');a.value='JPN';a.dispatchEvent(new Event('change'));b.value='USA';b.dispatchEvent(new Event('change'));document.getElementById('trend-compare-run').click()})()");
        add('trend-partial-failure',await wait("!document.getElementById('trend-compare-retry').hidden&&!document.getElementById('trend-compare-retry').disabled&&document.getElementById('trend-series-1').textContent.includes('美國')"));
        add('trend-failure-bounded',chartRequests===14&&trendRetryAttempts===1);
        add('trend-common-year-blocks-partial',await evalJS("document.getElementById('trend-common-year').disabled"));
        const trendBefore=await evalJS("document.querySelector('.trend-sources details').textContent");
        await evalJS("document.getElementById('trend-compare-retry').click()");
        add('trend-failure-recovery',await wait("document.getElementById('trend-compare-retry').hidden&&document.getElementById('trend-series-1')?.textContent.includes('日本')&&document.getElementById('trend-series-2')?.textContent.includes('美國')"));
        add('trend-common-year-after-retry',await evalJS("!document.getElementById('trend-common-year').disabled"));
        add('trend-retry-only-failure',chartRequests===15&&trendRetryAttempts===2&&trendBefore===await evalJS("document.querySelectorAll('.trend-sources details')[1].textContent"));
        await evalJS("document.getElementById('trend-compare-clear').click()");
        add('trend-retry-clear-no-api',chartRequests===15&&await evalJS("document.getElementById('trend-compare-retry').hidden&&!document.getElementById('trend-series-1')&&document.getElementById('trend-common-year').hidden"));
        await evalJS("(()=>{const a=document.getElementById('indicator-extra-1'),b=document.getElementById('indicator-extra-2');a.value='SP.POP.GROW';a.dispatchEvent(new Event('change'));b.value='NY.GDP.PCAP.CD';b.dispatchEvent(new Event('change'));document.getElementById('indicator-compare-run').click()})()");
        add('indicator-partial-failure',await wait("!document.getElementById('indicator-compare-retry').hidden&&!document.getElementById('indicator-compare-retry').disabled&&!document.getElementById('indicator-year')"));
        add('indicator-failure-bounded',chartRequests===17&&indicatorRetryAttempts===1);
        const indBefore=await evalJS("document.querySelector('table[aria-label=多指標覆蓋及原始來源] tbody tr:nth-child(2)').textContent");
        await evalJS("document.getElementById('indicator-compare-retry').click()");
        add('indicator-failure-recovery',await wait("document.getElementById('indicator-compare-retry').hidden&&document.getElementById('indicator-year')?.value==='2025'&&document.querySelectorAll('.indicator-common tbody tr').length===3"));
        add('indicator-retry-only-failure',chartRequests===18&&indicatorRetryAttempts===2&&indBefore===await evalJS("document.querySelector('table[aria-label=多指標覆蓋及原始來源] tbody tr:nth-child(3)').textContent"));
        await evalJS("document.getElementById('indicator-compare-clear').click()");
        add('indicator-retry-clear-no-api',chartRequests===18&&await evalJS("document.getElementById('indicator-compare-retry').hidden&&document.querySelector('.indicator-out').children.length===0&&document.documentElement.scrollWidth<=document.documentElement.clientWidth+1"));
        await evalJS("(()=>{const e=document.getElementById('query-economy'),p=document.getElementById('query-period');e.value='HKG';e.dispatchEvent(new Event('input'));p.value='latest-nf';p.dispatchEvent(new Event('input'));p.dispatchEvent(new Event('change'))})()");
        add('query-non-f-explicit',chartRequests===18&&await evalJS("document.getElementById('query-status').textContent.includes('上一次查詢')&&document.getElementById('query-to').value===String(new Date().getUTCFullYear())"));
        await evalJS("document.getElementById('query-run').click()");
        add('query-non-f-latest',await wait("document.querySelector('#query-rows tr td:nth-child(2)')?.textContent==='0'&&document.querySelector('#query-chart .query-value strong')?.textContent==='0 美元'&&document.querySelector('#query-chart .query-value p')?.textContent.includes('最新非 F 有值')&&document.querySelector('#query-rows tr td:first-child')?.textContent===String(new Date().getUTCFullYear()-2)"));
        add('query-non-f-single-read',chartRequests===19&&await evalJS("document.getElementById('query-status').textContent.includes('1 / 40 年非 F 有值')"));
        await evalJS("(()=>{const e=document.getElementById('query-economy');e.value='JPN';e.dispatchEvent(new Event('input'));document.getElementById('query-run').click()})()");
        add('query-non-f-forecast-only',await wait("document.getElementById('query-chart').hidden&&document.querySelector('#query-rows').children.length===0&&document.getElementById('query-status').textContent.includes('無非 F 有值年份')"));
        await evalJS("(()=>{const p=document.getElementById('query-period');p.value='latest';p.dispatchEvent(new Event('input'));p.dispatchEvent(new Event('change'));document.getElementById('query-run').click()})()");
        add('query-legacy-latest-forecast',await wait("document.querySelector('#query-rows tr td:nth-child(2)')?.textContent==='9'&&document.querySelector('#query-rows tr td:nth-child(4)')?.textContent.includes('預測')&&document.querySelector('#query-chart .query-value strong')?.textContent==='9 美元'"));
        add('query-latest-bounded-and-contained',chartRequests===21&&await evalJS("document.documentElement.scrollWidth<=document.documentElement.clientWidth+1"));
        // Stage 113: independent snapshot uses the existing range and explicit bounded reads.
        await evalJS("(()=>{const e=id=>document.getElementById(id);e('query-economy').value='HKG';e('query-economy').dispatchEvent(new Event('input'));e('query-period').value='custom';e('query-period').dispatchEvent(new Event('change'));e('query-from').value='2019';e('query-to').value='2025';e('economy-snapshot').open=true})()");
        add('economy-snapshot-ready',await wait("!!document.getElementById('snapshot-run')&&!document.getElementById('snapshot-run').disabled"));
        add('economy-snapshot-open-no-api',chartRequests===21);
        await evalJS("document.getElementById('snapshot-run').click()");
        add('economy-snapshot-partial',await wait("document.getElementById('snapshot-retry')?.hidden===false&&!document.getElementById('snapshot-retry').disabled&&document.querySelectorAll('[data-snapshot-indicator]').length===5&&!document.querySelector('#snapshot-year')"));
        add('economy-snapshot-bounded',chartRequests===26&&snapshotRetryAttempts===1&&await evalJS("document.querySelector('[data-snapshot-indicator=\"SL.UEM.TOTL.ZS\"]').textContent.includes('讀取失敗')"));
        await evalJS("document.getElementById('snapshot-retry').click()");
        add('economy-snapshot-common-year',await wait("document.getElementById('snapshot-year')?.value==='2025'&&document.getElementById('snapshot-retry').hidden&&document.querySelector('[data-snapshot-indicator=\"NY.GDP.MKTP.CD\"] td').textContent==='3'"));
        add('economy-snapshot-failure-only-retry',chartRequests===27&&snapshotRetryAttempts===2);
        add('economy-snapshot-context-and-zero',chartRequests===27&&await evalJS(`(()=>{
          const year=document.getElementById('snapshot-year');year.value='2020';year.dispatchEvent(new Event('change'));const row=document.querySelector('[data-snapshot-indicator="NY.GDP.MKTP.CD"]');
          row.querySelector('details').open=true;return row.cells[1].textContent==='0'&&row.cells[2].textContent==='美元'&&row.cells[3].textContent.includes('2020')&&row.querySelector('a').href==='https://data.worldbank.org/indicator/NY.GDP.MKTP.CD'&&row.querySelector('details p').textContent.includes('匯率')&&document.documentElement.scrollWidth<=document.documentElement.clientWidth+1;
        })()`));
        add('economy-snapshot-change-clears',chartRequests===27&&await evalJS("(()=>{const s=document.getElementById('snapshot-theme');s.value='health';s.dispatchEvent(new Event('change'));return !document.querySelector('[data-snapshot-indicator]')&&document.getElementById('snapshot-retry').hidden})()"));
        // Stage 114: bounded cross-economy matrix, common years, signed raw bars and explicit reuse.
        await evalJS("document.getElementById('cross-snapshot').open=true");
        add('cross-snapshot-ready',await wait("!!document.getElementById('cross-snapshot-run')&&document.getElementById('cross-snapshot-run').disabled"));
        add('cross-snapshot-open-no-api',chartRequests===27);
        add('regional-group-catalog',chartRequests===27&&await evalJS("document.querySelectorAll('#cross-snapshot-economy-1 optgroup').length===7&&document.querySelector('#cross-snapshot-economy-1 optgroup:last-child option[value=EUU]')!==null"));
        await evalJS("(()=>{const s=document.getElementById('cross-snapshot-economy-1');s.value='USA';s.dispatchEvent(new Event('change'));document.getElementById('cross-snapshot-run').click()})()");
        add('cross-snapshot-partial',await wait("document.getElementById('cross-snapshot-retry')?.hidden===false&&!document.getElementById('cross-snapshot-retry').disabled&&document.querySelectorAll('[data-cross-indicator]').length===4&&!document.getElementById('cross-snapshot-year')"));
        add('cross-snapshot-bounded-safe-fallback',chartRequests===35&&crossRetryAttempts===1&&await evalJS(`(()=>{
          const a=document.querySelector('[data-cross-indicator="NY.GDP.PCAP.CD"]'),b=document.querySelector('[data-cross-indicator="NY.GDP.MKTP.CD"]');return !a.querySelector('svg')&&a.textContent.includes('讀取失敗')&&b.querySelectorAll('[data-cross-bar]').length===2;
        })()`));
        add('cross-trend-partial-local',await evalJS(`(()=>{
          document.getElementById('cross-trend-NY.GDP.PCAP.CD').click();const t=document.getElementById('cross-trend');return !t.hidden&&t.textContent.includes('不作全組共同基準')&&!document.getElementById('cross-trend-from')&&t.querySelectorAll('svg circle[data-economy=USA]').length===0;
        })()`)&&chartRequests===35);
        add('economic-gap-partial-blocked',await evalJS("(()=>{const g=document.getElementById('economic-gap');g.open=true;return g.textContent.includes('全組讀取成功')&&!document.getElementById('gap-reference')})()")&&chartRequests===35);
        await evalJS("document.getElementById('regional-groups').open=true");
        add('regional-group-partial',await wait("!!document.getElementById('regional-group-mode')")&&await evalJS("document.getElementById('regional-groups').textContent.includes('讀取未完成')&&document.getElementById('regional-groups').textContent.includes('並非全組同年可比')")&&chartRequests===35);
        await evalJS("document.getElementById('historical-rank').open=true");
        add('historical-rank-partial',await wait("!!document.getElementById('historical-rank-mode')")&&await evalJS("document.getElementById('historical-rank').textContent.includes('共同非 F 有值 0 / 7 年')&&document.getElementById('historical-rank').textContent.includes('讀取未完成')&&!document.getElementById('historical-rank').querySelector('svg')")&&chartRequests===35);
        add('relationship-on-demand',chartRequests===35&&await evalJS("!!document.getElementById('indicator-relationship')&&!document.getElementById('indicator-relationship').open&&!document.getElementById('relationship-x')"));
        await evalJS("document.getElementById('indicator-relationship').open=true");
        add('relationship-open-local',await wait("!!document.getElementById('relationship-x')&&document.getElementById('relationship-stat').textContent.includes('配對年份 5 / 7')")&&chartRequests===35);
        add('relationship-paired-only',await evalJS(`(()=>{
         const g=document.getElementById('indicator-relationship');return g.querySelectorAll('circle[data-paired-year]').length===5&&g.querySelector('circle[data-paired-year="2020"] title').textContent.includes('0 美元')&&!g.querySelector('circle[data-paired-year="2021"]')&&!g.querySelector('circle[data-paired-year="2023"]')&&document.documentElement.scrollWidth<=document.documentElement.clientWidth+1;
        })()`)&&chartRequests===35);
        add('relationship-failed-pair-local',await evalJS(`(()=>{
         const g=document.getElementById('indicator-relationship'),s=document.getElementById('relationship-economy');s.value='USA';s.dispatchEvent(new Event('change'));return g.textContent.includes('所選指標讀取未完成')&&!g.querySelector('circle[data-paired-year]')&&!g.textContent.includes('Pearson r =');
        })()`)&&chartRequests===35);
        await evalJS("document.getElementById('cross-snapshot-retry').click()");
        add('cross-snapshot-common-year',await wait("document.getElementById('cross-snapshot-year')?.value==='2025'&&document.getElementById('cross-snapshot-retry').hidden"));
        add('cross-snapshot-failure-only-retry',chartRequests===36&&crossRetryAttempts===2);
        add('historical-rank-retry-clears',await evalJS("!document.getElementById('historical-rank')")&&chartRequests===36);
        add('relationship-retry-clears',await evalJS("!document.getElementById('relationship-x')&&!document.getElementById('indicator-relationship').open")&&chartRequests===36);
        await evalJS("document.getElementById('indicator-relationship').open=true");
        add('relationship-recovered-source',await wait("!!document.getElementById('relationship-economy')")&&await evalJS(`(()=>{
          const g=document.getElementById('indicator-relationship'),s=document.getElementById('relationship-economy');s.value='USA';s.dispatchEvent(new Event('change'));return g.textContent.includes('配對年份 6 / 7')&&g.textContent.includes('Pearson r = 1')&&g.querySelectorAll('circle[data-paired-year]').length===6;
        })()`)&&chartRequests===36);
        add('relationship-same-indicator-reject',await evalJS(`(()=>{
          const g=document.getElementById('indicator-relationship'),x=document.getElementById('relationship-x'),y=document.getElementById('relationship-y');y.value=x.value;y.dispatchEvent(new Event('change'));return g.textContent.includes('請選擇兩個不同指標')&&!g.querySelector('circle[data-paired-year]')&&document.getElementById('relationship-year').disabled;
        })()`)&&chartRequests===36);
        add('relationship-change-pair-year-local',await evalJS(`(()=>{
          const g=document.getElementById('indicator-relationship'),s=document.getElementById('relationship-economy'),y=document.getElementById('relationship-y'),u=document.getElementById('relationship-year');s.value='HKG';s.dispatchEvent(new Event('change'));y.value='NY.GDP.PCAP.CD';y.dispatchEvent(new Event('change'));u.value='2023';u.dispatchEvent(new Event('change'));return g.textContent.includes('不納入配對')&&g.textContent.includes('預測')&&!g.querySelector('circle[data-paired-year="2023"]');
        })()`)&&chartRequests===36);
        await evalJS("document.getElementById('indicator-relationship').open=false");
        add('relationship-close-local',await wait("!document.getElementById('relationship-x')")&&chartRequests===36);
        await evalJS("document.getElementById('indicator-relationship').open=true");
        add('relationship-reopen-local',await wait("!!document.getElementById('relationship-x')")&&chartRequests===36);
        add('cross-snapshot-zero-local',chartRequests===36&&await evalJS(`(()=>{
          const y=document.getElementById('cross-snapshot-year');y.value='2020';y.dispatchEvent(new Event('change'));const r=document.querySelector('[data-cross-indicator="NY.GDP.MKTP.CD"]'),c=r.querySelector('[data-cross-economy=HKG]');return c.querySelector('strong').textContent==='0'&&!!c.querySelector('[data-cross-zero]')&&document.documentElement.scrollWidth<=document.documentElement.clientWidth+1;
        })()`));
        add('cross-trend-raw-local',await evalJS(`(()=>{
          document.getElementById('cross-trend-NY.GDP.MKTP.CD').click();const t=document.getElementById('cross-trend');return !t.hidden&&t.querySelector('svg .query-forecast[data-year="2023"]')&&t.querySelector('svg .query-dot[data-economy=HKG][data-year="2020"]')&&document.documentElement.scrollWidth<=document.documentElement.clientWidth+1;
        })()`)&&chartRequests===36);
        add('economic-gap-on-demand',chartRequests===36&&await evalJS("!!document.getElementById('economic-gap')&&!document.getElementById('economic-gap').open&&!document.getElementById('gap-reference')"));
        await evalJS("document.getElementById('economic-gap').open=true");
        add('economic-gap-open-local',await wait("!!document.getElementById('gap-reference')&&document.getElementById('gap-reference').value==='HKG'")&&chartRequests===36);
        add('economic-gap-signed-and-missing',await evalJS(`(()=>{
          const g=document.getElementById('economic-gap'),p=y=>g.querySelector('circle[data-year="'+y+'"] title');return p(2019).textContent.includes('12 美元')&&p(2020).textContent.includes('12 美元')&&!p(2021)&&!p(2023)&&document.documentElement.scrollWidth<=document.documentElement.clientWidth+1;
        })()`)&&chartRequests===36);
        add('economic-gap-relative-zero-denominator',await evalJS(`(()=>{
          const g=document.getElementById('economic-gap'),m=document.getElementById('gap-mode'),y=document.getElementById('gap-year');m.value='relative';m.dispatchEvent(new Event('change'));y.value='2020';y.dispatchEvent(new Event('change'));return !g.querySelector('circle[data-year="2020"]')&&g.textContent.includes('相對差距需要基準正值');
        })()`)&&chartRequests===36);
        add('economic-gap-reference-change',await evalJS(`(()=>{
          const g=document.getElementById('economic-gap'),r=document.getElementById('gap-reference');r.value='USA';r.dispatchEvent(new Event('change'));return g.querySelector('circle[data-year="2020"] title').textContent.includes('-100 %')&&g.querySelector('circle[data-economy=HKG]')&&!g.querySelector('circle[data-economy=USA]');
        })()`)&&chartRequests===36);
        add('economic-gap-magnitude-change',await evalJS(`(()=>{
          const g=document.getElementById('economic-gap'),m=document.getElementById('gap-mode');m.value='absolute';m.dispatchEvent(new Event('change'));return g.textContent.includes('差距幅度擴大')&&g.textContent.includes('19 美元');
        })()`)&&chartRequests===36);
        await evalJS("document.getElementById('economic-gap').open=false");
        add('economic-gap-close-local',await wait("!document.getElementById('gap-reference')")&&chartRequests===36);
        add('cross-trend-index-local',await evalJS(`(()=>{
          document.getElementById('cross-trend-SP.POP.TOTL').click();const m=document.getElementById('cross-trend-mode');m.value='index';m.dispatchEvent(new Event('change'));const b=document.getElementById('cross-trend-base');b.value='2020';b.dispatchEvent(new Event('change'));const t=document.getElementById('cross-trend'),p=[...t.querySelectorAll('circle[data-year="2020"] title')];return p.length===2&&p.every(e=>e.textContent.includes('100'))&&!t.querySelector('circle[data-year="2019"]');
        })()`)&&chartRequests===36);
        add('cross-trend-period-local',await evalJS(`(()=>{
          const a=document.getElementById('cross-trend-from'),b=document.getElementById('cross-trend-to');a.value='2020';a.dispatchEvent(new Event('change'));b.value='2021';b.dispatchEvent(new Event('change'));const table=document.getElementById('cross-trend-period-caption')?.parentElement;return table?.textContent.includes('+16.666667')&&!!table.querySelector('svg rect');
        })()`)&&chartRequests===36);
        add('cross-trend-percent-local',await evalJS(`(()=>{
          document.getElementById('cross-trend-NY.GDP.MKTP.KD.ZG').click();const m=document.getElementById('cross-trend-mode');if([...m.options].some(o=>o.value==='index'))return false;m.value='growth';m.dispatchEvent(new Event('change'));return document.getElementById('cross-trend').textContent.includes('百分點');
        })()`)&&chartRequests===36);
        await evalJS("document.getElementById('economic-gap').open=true");
        add('economic-gap-percentage-points',await wait("!!document.getElementById('gap-mode')")&&await evalJS("(()=>{const m=document.getElementById('gap-mode'),g=document.getElementById('economic-gap');return m.options.length===1&&g.querySelector('circle[data-year=\"2019\"] title').textContent.includes('2 百分點')})()")&&chartRequests===36);
        const cellBefore=await evalJS("document.querySelector('[data-cross-indicator=\"NY.GDP.MKTP.CD\"] [data-cross-economy=HKG] details').textContent");
        await evalJS("(()=>{const s=document.getElementById('cross-snapshot-economy-2');s.value='JPN';s.dispatchEvent(new Event('change'));document.getElementById('cross-snapshot-reuse').click()})()");
        add('economic-gap-stale-cleared',await evalJS("!document.getElementById('gap-mode')")&&chartRequests<=40);
        add('cross-trend-stale-cleared',await evalJS("!document.getElementById('cross-trend-mode')"));
        add('cross-snapshot-reuse-ready',await wait("document.getElementById('cross-snapshot-status').textContent.includes('重用 8 項')&&document.querySelectorAll('[data-cross-economy]').length===12"));
        add('cross-snapshot-reuse-only-new',chartRequests===40&&cellBefore===await evalJS("document.querySelector('[data-cross-indicator=\"NY.GDP.MKTP.CD\"] [data-cross-economy=HKG] details').textContent"));
        await evalJS("document.getElementById('cross-trend-NY.GDP.MKTP.CD').click()");
        add('relationship-selection-clears',chartRequests===40&&await evalJS("!!document.getElementById('indicator-relationship')&&!document.getElementById('indicator-relationship').open&&!document.getElementById('relationship-x')"));
        add('historical-rank-on-demand',chartRequests===40&&await evalJS("!!document.getElementById('historical-rank')&&!document.getElementById('historical-rank').open&&!document.getElementById('historical-rank-mode')"));
        await evalJS("document.getElementById('historical-rank').open=true");
        add('historical-rank-open-local',await wait("!!document.getElementById('historical-rank-mode')&&document.getElementById('historical-rank-status').textContent.includes('共同非 F 有值 5 / 7 年')")&&chartRequests===40);
        add('historical-rank-ties-axis',await evalJS(`(()=>{
          const g=document.getElementById('historical-rank'),y=document.getElementById('historical-rank-year');y.value='2019';y.dispatchEvent(new Event('change'));const p=e=>g.querySelector('circle[data-economy="'+e+'"][data-year="2019"]');return g.textContent.includes('香港：第 3 名；原值 -2 美元')&&g.textContent.includes('日本：第 1 名（並列）')&&g.textContent.includes('美國：第 1 名（並列）')&&+p('JPN').getAttribute('cy')<+p('HKG').getAttribute('cy')&&p('JPN').getAttribute('cy')===p('USA').getAttribute('cy')&&document.documentElement.scrollWidth<=document.documentElement.clientWidth+1;
        })()`)&&chartRequests===40);
        add('historical-rank-zero-and-movement',await evalJS(`(()=>{
          const g=document.getElementById('historical-rank'),y=document.getElementById('historical-rank-year');y.value='2020';y.dispatchEvent(new Event('change'));return g.textContent.includes('香港：第 3 名；原值 0 美元')&&g.textContent.includes('較上年名次不變');
        })()`)&&chartRequests===40);
        add('historical-rank-fixed-sample-gaps',await evalJS(`(()=>{
          const g=document.getElementById('historical-rank'),y=document.getElementById('historical-rank-year');y.value='2021';y.dispatchEvent(new Event('change'));return !g.querySelector('circle[data-year="2021"]')&&!g.querySelector('circle[data-year="2023"]')&&g.textContent.includes('固定樣本不完整');
        })()`)&&chartRequests===40);
        add('historical-rank-no-bridged-change',await evalJS(`(()=>{
          const g=document.getElementById('historical-rank'),y=document.getElementById('historical-rank-year');y.value='2022';y.dispatchEvent(new Event('change'));return g.querySelector('circle[data-year="2022"]')&&!g.textContent.includes('較上年');
        })()`)&&chartRequests===40);
        add('historical-rank-direction-local',await evalJS(`(()=>{
          const g=document.getElementById('historical-rank'),y=document.getElementById('historical-rank-year'),m=document.getElementById('historical-rank-mode');y.value='2019';y.dispatchEvent(new Event('change'));m.value='ascending';m.dispatchEvent(new Event('change'));const p=e=>g.querySelector('circle[data-economy="'+e+'"][data-year="2019"]');return g.textContent.includes('香港：第 1 名；原值 -2 美元')&&g.textContent.includes('日本：第 2 名（並列）')&&+p('HKG').getAttribute('cy')<+p('JPN').getAttribute('cy');
        })()`)&&chartRequests===40);
        await evalJS("document.getElementById('historical-rank').open=false");
        add('historical-rank-close-local',await wait("!document.getElementById('historical-rank-mode')")&&chartRequests===40);
        await evalJS("document.getElementById('historical-rank').open=true");
        add('historical-rank-reopen-local',await wait("document.getElementById('historical-rank-mode')?.value==='descending'")&&chartRequests===40);
        add('regional-group-on-demand',chartRequests===40&&await evalJS("!!document.getElementById('regional-groups')&&!document.getElementById('regional-groups').open&&!document.getElementById('regional-group-mode')"));
        await evalJS("document.getElementById('regional-groups').open=true");
        add('regional-group-open-local',await wait("!!document.getElementById('regional-group-mode')&&document.getElementById('regional-group-mode').value==='region'")&&chartRequests===40);
        add('regional-group-sample-mean',await evalJS(`(()=>{
          const g=document.getElementById('regional-groups'),y=document.getElementById('regional-group-year');y.value='2019';y.dispatchEvent(new Event('change'));return g.textContent.includes('香港、日本')&&g.textContent.includes('樣本平均 4 美元')&&g.textContent.includes('範圍 -2 – 10 美元')&&g.querySelector('circle[data-economy="region-0"][data-year="2019"] title').textContent.includes('4 美元')&&document.documentElement.scrollWidth<=document.documentElement.clientWidth+1;
        })()`)&&chartRequests===40);
        add('regional-group-no-changing-composition',await evalJS(`(()=>{
          const g=document.getElementById('regional-groups'),y=document.getElementById('regional-group-year');y.value='2021';y.dispatchEvent(new Event('change'));return !g.querySelector('circle[data-economy="region-0"][data-year="2021"]')&&!g.querySelector('circle[data-economy="region-0"][data-year="2023"]')&&g.textContent.includes('固定樣本不完整')&&g.textContent.includes('非 F 有值 1 / 2');
        })()`)&&chartRequests===40);
        add('regional-group-type-local',await evalJS(`(()=>{
          const g=document.getElementById('regional-groups'),m=document.getElementById('regional-group-mode'),y=document.getElementById('regional-group-year');m.value='type';m.dispatchEvent(new Event('change'));y.value='2019';y.dispatchEvent(new Event('change'));return g.textContent.includes('只有一個分組')&&g.textContent.includes('樣本平均 6 美元')&&g.querySelector('circle[data-economy="individual-sample"][data-year="2019"]');
        })()`)&&chartRequests===40);
        await evalJS("document.getElementById('regional-groups').open=false");
        add('regional-group-close-local',await wait("!document.getElementById('regional-group-mode')")&&chartRequests===40);
        await evalJS("document.getElementById('regional-groups').open=true");
        add('regional-group-reopen-local',await wait("!!document.getElementById('regional-group-mode')")&&chartRequests===40);
        // Manual change to an already-allowlisted official aggregate. The group panel itself reads nothing.
        await evalJS("(()=>{const s=document.getElementById('cross-snapshot-economy-2');s.value='EUU';s.dispatchEvent(new Event('change'));document.getElementById('cross-snapshot-reuse').click()})()");
        add('historical-rank-selection-clears',await evalJS("!document.getElementById('historical-rank')&&!document.getElementById('historical-rank-mode')"));
        add('regional-group-change-clears',await evalJS("!document.getElementById('regional-groups')&&!document.getElementById('regional-group-mode')"));
        add('regional-group-manual-eu-read',await wait("document.getElementById('cross-snapshot-status').textContent.includes('重用 8 項')&&!!document.querySelector('[data-cross-economy=EUU]')")&&chartRequests===44);
        await evalJS("document.getElementById('cross-trend-NY.GDP.MKTP.CD').click();document.getElementById('regional-groups').open=true");
        add('regional-group-aggregate-isolated',await wait("!!document.getElementById('regional-group-mode')")&&await evalJS(`(()=>{
          const g=document.getElementById('regional-groups'),m=document.getElementById('regional-group-mode'),y=document.getElementById('regional-group-year');m.value='type';m.dispatchEvent(new Event('change'));y.value='2019';y.dispatchEvent(new Event('change'));return g.textContent.includes('樣本平均 4 美元')&&g.textContent.includes('官方聚合原值：10 美元')&&g.querySelector('circle[data-economy="aggregate-EUU"][data-year="2019"]')&&!g.textContent.includes('香港、美國、歐盟');
        })()`)&&chartRequests===44);
        await evalJS("document.getElementById('historical-rank').open=true");
        add('historical-rank-aggregate-excluded',await wait("!!document.getElementById('historical-rank-mode')")&&await evalJS(`(()=>{
          const g=document.getElementById('historical-rank');return g.textContent.includes('固定樣本 2 個')&&g.textContent.includes('排除官方聚合：歐盟')&&!g.querySelector('circle[data-economy="EUU"]')&&g.querySelector('circle[data-economy="USA"]');
        })()`)&&chartRequests===44);
        add('cross-snapshot-clear',chartRequests===44&&await evalJS("(()=>{document.getElementById('cross-snapshot-clear').click();return !document.querySelector('[data-cross-indicator]')&&!document.getElementById('indicator-relationship')&&!document.getElementById('historical-rank')&&document.getElementById('cross-snapshot-reuse').hidden})()"));





        // Stage 120 — a fresh page verifies the default automatic path independently.
        chartRequests=0;
        await c.send('Page.navigate',{url:server.origin+'/wdi-review.html?query=1&auto-smoke=1#simple-query'});
        const smartYear=String(new Date().getUTCFullYear()-2);
        add('auto-query-cold-no-prefetch',await wait("location.search.includes('auto-smoke=1')&&document.getElementById('query-economy').options.length===170&&document.getElementById('query-auto').checked")&&chartRequests===0);
        const autoChoose=async(id,value)=>evalJS(`(()=>{const s=document.getElementById(${JSON.stringify(id)});s.value=${JSON.stringify(value)};s.dispatchEvent(new Event('input'));s.dispatchEvent(new Event('change'))})()`);
        // Multiple committed edits within the debounce window issue one final request.
        await evalJS("(()=>{const e=document.getElementById('query-economy'),i=document.getElementById('query-indicator');for(const v of ['USA','JPN','HKG']){e.value=v;e.dispatchEvent(new Event('input'));e.dispatchEvent(new Event('change'))}for(const v of ['SP.POP.TOTL','NY.GDP.MKTP.CD']){i.value=v;i.dispatchEvent(new Event('input'));i.dispatchEvent(new Event('change'))}})()");
        add('auto-query-debounce-latest-nf',await wait("document.getElementById('trend-year')?.value==="+JSON.stringify(smartYear)+"&&document.getElementById('query-status').textContent.includes('自動查詢')")&&chartRequests===1);
        await autoChoose('trend-economy-1','USA');
        add('auto-query-comparison-common-year',await wait("document.getElementById('trend-smart-year')?.value==="+JSON.stringify(smartYear))&&chartRequests===2);
        await autoChoose('trend-economy-1','');
        await autoChoose('trend-economy-1','USA');
        add('auto-query-comparison-cache',await wait("document.getElementById('trend-smart-year')?.value==="+JSON.stringify(smartYear))&&chartRequests===2);
        await autoChoose('indicator-extra-1','SP.POP.TOTL');
        add('auto-query-indicator-common-year',await wait("document.getElementById('indicator-year')?.value==="+JSON.stringify(smartYear))&&chartRequests===3);
        // The exact same primary query is already in the page cache (from the comparison).
        await autoChoose('query-indicator','SP.POP.TOTL');
        add('auto-query-cross-panel-cache',await wait("document.getElementById('query-title').textContent.includes('總人口')&&document.getElementById('trend-year')?.value==="+JSON.stringify(smartYear))&&chartRequests===3);
        await autoChoose('query-indicator','NY.GDP.MKTP.CD');
        add('auto-query-primary-cache',await wait("document.getElementById('query-title').textContent.includes('名義 GDP')&&!document.getElementById('query-run').disabled")&&chartRequests===3);
        await evalJS("(()=>{const a=document.getElementById('query-auto');a.checked=false;a.dispatchEvent(new Event('change'))})()");
        await autoChoose('query-economy','USA');await new Promise(r=>setTimeout(r,500));
        add('auto-query-manual-off',chartRequests===3&&await evalJS("document.getElementById('query-title').textContent.includes('香港')&&document.getElementById('query-status').textContent.includes('上一次查詢')"));
        await evalJS("document.getElementById('query-run').click()");
        add('auto-query-manual-refresh',await wait("document.getElementById('query-title').textContent.includes('美國')&&!document.getElementById('query-run').disabled")&&chartRequests===4);
        await evalJS("(()=>{const a=document.getElementById('query-auto');a.checked=true;a.dispatchEvent(new Event('change'));const s=document.getElementById('query-indicator-search');s.value='invalid-no-result';s.dispatchEvent(new Event('input'))})()");await new Promise(r=>setTimeout(r,500));
        add('auto-query-invalid-no-fetch',chartRequests===4&&await evalJS("document.getElementById('query-run').disabled"));
        // Stage 121: browser favorites retain only selection, refresh exclusively after visible return.
        chartRequests=0;
        await c.send('Page.navigate',{url:server.origin+'/wdi-review.html?query=1&favorite-smoke=1#simple-query'});
        add('saved-refresh-cold',await wait("location.search.includes('favorite-smoke=1')&&document.getElementById('query-economy').options.length===170")&&chartRequests===0);
        await autoChoose('query-economy','HKG');
        add('saved-refresh-primary',await wait("!!document.getElementById('trend-year')")&&chartRequests===1);
        await autoChoose('trend-economy-1','USA');
        add('saved-refresh-comparison',await wait("!!document.getElementById('trend-smart-year')")&&chartRequests===2);
        await evalJS("document.getElementById('query-favorites').open=true");
        add('saved-refresh-opt-in-default',await wait("!!document.getElementById('query-favorite-refresh')&&!document.getElementById('query-favorite-refresh').checked")&&chartRequests===2);
        await evalJS(`(()=>{const e=id=>document.getElementById(id);e('query-favorite-save').click();e('query-favorite-apply').click();return true})()`);
        await new Promise(r=>setTimeout(r,1000));
        add('saved-refresh-applied-cache',await wait("!!document.getElementById('trend-smart-year')&&document.getElementById('query-favorite-status').textContent.includes('已套用')")&&chartRequests===2);
        // Only the test browser clock advances; no production timer/interval is introduced.
        await evalJS(`(()=>{const Native=Date;window.__favNative=Native;window.__favTime=Native.now()+16*60000;window.Date=class extends Native{constructor(...a){super(...(a.length?a:[window.__favTime]))}static now(){return window.__favTime}};window.__favVisibility='visible';Object.defineProperty(document,'visibilityState',{configurable:true,get:()=>window.__favVisibility});return true})()`);
        const returnTab=async()=>evalJS("(()=>{window.__favVisibility='hidden';document.dispatchEvent(new Event('visibilitychange'));window.__favVisibility='visible';document.dispatchEvent(new Event('visibilitychange'))})()");
        await returnTab();await new Promise(r=>setTimeout(r,500));
        add('saved-refresh-disabled-no-fetch',chartRequests===2);
        await evalJS("(()=>{const c=document.getElementById('query-favorite-refresh');c.checked=true;c.dispatchEvent(new Event('change'));window.__favVisibility='hidden';document.dispatchEvent(new Event('visibilitychange'))})()");await new Promise(r=>setTimeout(r,500));
        add('saved-refresh-hidden-no-fetch',chartRequests===2);
        const earlier=await evalJS("document.getElementById('query-source-date').textContent");
        await evalJS("window.__favVisibility='visible';document.dispatchEvent(new Event('visibilitychange'))");
        add('saved-refresh-return-primary',await wait("document.getElementById('query-source-date').textContent!=="+JSON.stringify(earlier)+"&&document.getElementById('query-favorite-status').textContent.includes('已返回分頁')"));
        add('saved-refresh-return-comparison',await wait("!!document.getElementById('trend-smart-year')&&!document.getElementById('trend-economy-1').disabled")&&chartRequests===4);
        await returnTab();await new Promise(r=>setTimeout(r,500));add('saved-refresh-cooldown',chartRequests===4);
        await evalJS("(()=>{const a=document.getElementById('query-auto');a.checked=false;a.dispatchEvent(new Event('change'));window.__favTime+=16*60000})()");await returnTab();await new Promise(r=>setTimeout(r,500));
        add('saved-refresh-manual-mode',chartRequests===4);
        await autoChoose('trend-economy-1','JPN');await evalJS("document.getElementById('query-favorite-replace').click()");
        add('saved-refresh-replace-selection-only',chartRequests===4&&await evalJS(`(()=>{const rows=JSON.parse(localStorage.getItem('gese_query_presets_v1'));const p=rows[Number(document.getElementById('query-favorite-list').value)];return p.comparisons.join()==='JPN'&&Object.keys(p).length===7&&document.documentElement.scrollWidth<=document.documentElement.clientWidth+1})()`));
        await evalJS("window.Date=window.__favNative;delete document.visibilityState;document.getElementById('query-favorite-remove').click()");
        // Stage 122 — synthetic gateway failures affect only the explicitly tested primary request.
        chartRequests=0;primaryRetryResponses=[{status:503},{status:200}];
        await c.send('Page.navigate',{url:server.origin+'/wdi-review.html?query=1&retry-smoke=1#simple-query'});
        add('primary-retry-cold',await wait("location.search.includes('retry-smoke=1')&&document.getElementById('query-economy').options.length===170")&&chartRequests===0);
        await evalJS("document.getElementById('query-run').click()");
        add('primary-retry-visible',await wait("document.getElementById('query-status').textContent.includes('稍候重試一次')")&&chartRequests===1);
        add('primary-retry-recovered',await wait("document.getElementById('query-status').textContent.includes('一次重試後讀取成功')&&!!document.getElementById('trend-year')")&&chartRequests===2);
        const oldDate=await evalJS("document.getElementById('query-source-date').textContent");
        const failedPrimary=async(expected,count)=>add('primary-retry-'+expected,await wait("!document.getElementById('query-run').disabled&&document.getElementById('query-status').textContent.includes('上一次成功查詢')&&document.getElementById('query-source-date').textContent==="+JSON.stringify(oldDate))&&chartRequests===count);
        primaryRetryResponses=[{status:502},{status:504}];await evalJS("document.getElementById('query-run').click()");await failedPrimary('bounded',4);
        primaryRetryResponses=[{status:429}];await evalJS("document.getElementById('query-run').click()");await failedPrimary('rate-limit',5);
        add('primary-retry-limit-label',await evalJS("document.getElementById('query-status').textContent.includes('HTTP 429')&&document.getElementById('query-status').textContent.includes('來源限流')"));
        primaryRetryResponses=[{status:503,retryAfter:true}];await evalJS("document.getElementById('query-run').click()");await failedPrimary('retry-after',6);
        primaryRetryResponses=[{status:503}];await evalJS("document.getElementById('query-run').click()");
        add('primary-retry-hidden-prepare',await wait("document.getElementById('query-status').textContent.includes('稍候重試一次')")&&chartRequests===7);
        await evalJS("Object.defineProperty(document,'visibilityState',{configurable:true,get:()=> 'hidden'})");
        await failedPrimary('hidden',7);await evalJS("delete document.visibilityState");
        primaryRetryResponses=[{status:200}];await evalJS("document.getElementById('query-run').click()");
        add('primary-retry-manual-recovery',await wait("!document.getElementById('query-run').disabled&&document.getElementById('query-status').textContent.includes('已讀取')&&!!document.getElementById('trend-year')")&&chartRequests===8);
        // Stage 123 — portable selections, cold restore and explicit first WDI read.
        chartRequests=0;
        await c.send('Page.navigate',{url:server.origin+'/wdi-review.html?query=1&link-smoke=1#simple-query'});
        add('query-link-cold',await wait("location.search.includes('link-smoke=1')&&document.getElementById('query-economy').options.length===170")&&chartRequests===0);
        await autoChoose('query-economy','USA');
        add('query-link-primary',await wait("!!document.getElementById('trend-year')&&document.getElementById('query-title').textContent.includes('美國')")&&chartRequests===1);
        await autoChoose('trend-economy-1','JPN');await autoChoose('indicator-extra-1','SP.POP.TOTL');
        add('query-link-comparisons',await wait("!!document.getElementById('trend-smart-year')&&document.getElementById('indicator-year')?.value==="+JSON.stringify(smartYear))&&chartRequests===3);
        await evalJS("document.getElementById('query-favorites').open=true");
        await wait("!!document.getElementById('query-favorite-link')");
        const savedBeforeLink=await evalJS("localStorage.getItem('gese_query_presets_v1')");
        await evalJS("document.getElementById('query-favorite-link').click()");
        const queryLink=await evalJS("document.getElementById('query-favorite-link-url').value");
        add('query-link-generate',await evalJS(`(()=>{const e=document.getElementById('query-favorite-link-url'),u=new URL(e.value),p=JSON.parse(decodeURIComponent(u.hash.slice('#wdi-query-v1='.length)));return e.readOnly&&u.origin===location.origin&&!u.search&&p.economy==='USA'&&p.comparisons.join()==='JPN'&&p.indicators.join()==='SP.POP.TOTL'&&Object.keys(p).length===7&&document.documentElement.scrollWidth<=document.documentElement.clientWidth+1&&localStorage.getItem('gese_query_presets_v1')===${JSON.stringify(savedBeforeLink)}})()`)&&chartRequests===3);
        chartRequests=0;await c.send('Page.navigate',{url:queryLink});
        add('query-link-restore',await wait("document.getElementById('query-status').textContent.includes('已還原查詢連結')&&document.getElementById('query-economy').value==='USA'&&document.getElementById('query-auto').checked&&document.getElementById('query-chart').getAttribute('data-compare-preset').endsWith('JPN|;|SP.POP.TOTL')"));
        await new Promise(r=>setTimeout(r,600));add('query-link-no-prefetch',chartRequests===0);
        await evalJS("document.getElementById('query-run').click()");
        add('query-link-explicit-comparison',await wait("!!document.getElementById('trend-smart-year')&&document.getElementById('indicator-year')?.value==="+JSON.stringify(smartYear)+"&&document.getElementById('trend-economy-1').value==='JPN'&&document.getElementById('indicator-extra-1').value==='SP.POP.TOTL'")&&chartRequests===3);
        await c.send('Page.navigate',{url:queryLink.replace('USA','ZZZ')});
        add('query-link-invalid',await wait("document.getElementById('query-status').textContent.includes('查詢連結無效')&&document.getElementById('query-economy').value==='USA'")&&chartRequests===3);
        // Stage 124 — memory-only recent successful primary selections, no extra reads.
        chartRequests=0;
        await c.send('Page.navigate',{url:server.origin+'/wdi-review.html?query=1&recent-smoke=1#simple-query'});
        await wait("location.search.includes('recent-smoke=1')&&document.getElementById('query-economy').options.length===170");
        const openRecent=async()=>{await evalJS("document.getElementById('query-favorites').open=true");await wait("!!document.getElementById('query-recent')");await evalJS("document.getElementById('query-recent').open=true")};
        await openRecent();
        const recentBefore=await evalJS("localStorage.getItem('gese_query_presets_v1')");
        add('recent-query-empty',await evalJS("document.getElementById('query-recent-list').options.length===0&&document.getElementById('query-recent-apply').disabled&&document.getElementById('query-recent-clear').disabled")&&chartRequests===0);
        await evalJS("document.getElementById('query-run').click()");
        add('recent-query-first',await wait("!!document.getElementById('trend-year')&&document.getElementById('query-recent-list').options.length===1")&&chartRequests===1);
        await autoChoose('query-economy','USA');
        add('recent-query-live-list',await wait("document.getElementById('query-title').textContent.includes('美國')&&document.getElementById('query-recent-list').options.length===2&&JSON.parse(document.getElementById('query-recent-list').options[0].value)[0]==='USA'")&&chartRequests===2);
        primaryRetryResponses=[{status:429}];await autoChoose('query-economy','JPN');
        add('recent-query-failure-not-recorded',await wait("document.getElementById('query-status').textContent.includes('HTTP 429')&&document.getElementById('query-recent-list').options.length===2")&&chartRequests===3);
        await evalJS("(()=>{const s=document.getElementById('query-recent-list');s.value=s.options[1].value;document.getElementById('query-recent-apply').click()})()");
        await new Promise(r=>setTimeout(r,600));
        add('recent-query-restore-no-fetch',chartRequests===3&&await evalJS("document.getElementById('query-economy').value==='HKG'&&document.getElementById('query-auto').checked&&document.getElementById('query-title').textContent.includes('美國')&&document.getElementById('query-status').textContent.includes('上一次查詢')&&document.getElementById('query-recent-status').textContent.includes('已還原')"));
        await evalJS("document.getElementById('query-run').click()");
        add('recent-query-explicit-deduplicate',await wait("document.getElementById('query-title').textContent.includes('香港')&&document.getElementById('query-recent-list').options.length===2&&JSON.parse(document.getElementById('query-recent-list').options[0].value)[0]==='HKG'")&&chartRequests===4);
        await evalJS("document.getElementById('query-recent-clear').click()");
        add('recent-query-clear-isolated',chartRequests===4&&await evalJS(`document.getElementById('query-recent-list').options.length===0&&document.getElementById('query-recent-apply').disabled&&document.getElementById('query-economy').value==='HKG'&&!document.getElementById('query-result').hidden&&localStorage.getItem('gese_query_presets_v1')===${JSON.stringify(recentBefore)}&&document.documentElement.scrollWidth<=document.documentElement.clientWidth+1`));
        await evalJS("document.getElementById('query-run').click()");await wait("document.getElementById('query-recent-list').options.length===1&&!document.getElementById('query-run').disabled");
        await c.send('Page.navigate',{url:server.origin+'/wdi-review.html?query=1&recent-smoke=2#simple-query'});
        await wait("location.search.includes('recent-smoke=2')&&document.getElementById('query-economy').options.length===170");await openRecent();
        add('recent-query-page-memory-only',chartRequests===5&&await evalJS("document.getElementById('query-recent-list').options.length===0&&document.getElementById('query-recent-apply').disabled"));
        // Stage 125 — independent coverage categories over the existing raw table.
        chartRequests=0;await c.send('Page.navigate',{url:server.origin+'/wdi-review.html?query=1&coverage-smoke=1#simple-query'});
        add('coverage-filter-cold',await wait("location.search.includes('coverage-smoke=1')&&document.getElementById('query-economy').options.length===170&&!document.getElementById('query-table-options')")&&chartRequests===0);
        await evalJS("document.getElementById('query-run').click()");
        add('coverage-filter-default',await wait("!!document.getElementById('trend-year')&&!document.getElementById('query-table-options').hidden&&document.querySelectorAll('#query-rows tr').length===10")&&chartRequests===1);
        const yearNow=new Date().getUTCFullYear(),coverageSource=await evalJS("document.getElementById('query-source-date').textContent"),coverageStatus=await evalJS("document.getElementById('query-status').textContent");
        for(const [key,years] of [['non-f',[yearNow-3,yearNow-2]],['forecast',[yearNow-1]],['missing',[yearNow]],['unreturned',Array.from({length:6},(_,i)=>yearNow-9+i)],['all',Array.from({length:10},(_,i)=>yearNow-9+i)]]){
         await autoChoose('query-table-filter',key);
         add('coverage-filter-'+key,await evalJS(`JSON.stringify([...document.querySelectorAll('#query-rows tr')].map(r=>Number(r.cells[0].textContent)))===${JSON.stringify(JSON.stringify(years))}&&document.getElementById('query-table-filter-status').textContent.includes('${years.length} / 10 年')`)&&chartRequests===1);
        }
        await autoChoose('query-table-filter','missing');await new Promise(r=>setTimeout(r,600));
        add('coverage-filter-view-only',chartRequests===1&&await evalJS(`document.getElementById('query-source-date').textContent===${JSON.stringify(coverageSource)}&&document.getElementById('query-status').textContent===${JSON.stringify(coverageStatus)}&&document.getElementById('trend-year').value==='${yearNow-2}'&&document.documentElement.scrollWidth<=document.documentElement.clientWidth+1`));
        add('smart-chart-auto-line',await evalJS("document.getElementById('trend-chart-type').value==='auto'&&!!document.querySelector('.trend-main-plot .query-trend')")&&chartRequests===1);
        await autoChoose('trend-view-to',String(yearNow-3));
        add('smart-chart-sparse-columns',await evalJS("document.getElementById('trend-chart-type').value==='auto'&&document.querySelectorAll('.trend-main-plot .query-column').length===1")&&chartRequests===1);
        // Stage 126: use the same intercepted response for chart type, zoom and year inspection.
        await autoChoose('trend-chart-type','columns');
        await autoChoose('trend-view-from',String(yearNow-4));
        await autoChoose('trend-view-to',String(yearNow-1));
        add('advanced-chart-window-and-columns',await evalJS(`(()=>{
         const graph=document.querySelector('.trend-main-plot svg'),bars=[...graph.querySelectorAll('.query-column')];
         return graph.getAttribute('aria-label').includes('從零起算')&&bars.length===3&&bars[1].getAttribute('height')==='2'&&bars[2].hasAttribute('stroke-dasharray')&&document.getElementById('trend-year').options.length===4;
        })()`));
        const target=await evalJS(`(()=>{
         const mark=document.querySelector('.query-year-target[data-inspect-year="${yearNow-4}"]');
         mark.scrollIntoView({block:'center',inline:'center'});const r=mark.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2};
        })()`);
        await c.send('Input.dispatchMouseEvent',{type:'mouseMoved',...target});
        add('advanced-chart-pointer-year',await evalJS(`document.getElementById('trend-year').value==='${yearNow-4}'&&document.querySelector('.trend-detail').textContent.includes('API 未回傳')`));
        await evalJS("document.getElementById('trend-year').focus()");
        await c.send('Input.dispatchKeyEvent',{type:'keyDown',key:'ArrowDown',code:'ArrowDown',windowsVirtualKeyCode:40});
        await c.send('Input.dispatchKeyEvent',{type:'keyUp',key:'ArrowDown',code:'ArrowDown',windowsVirtualKeyCode:40});
        add('advanced-chart-keyboard-year',await evalJS(`document.getElementById('trend-year').value==='${yearNow-3}'&&document.querySelector('.trend-detail').textContent.includes('香港：3')`));
        await evalJS("document.getElementById('trend-view-reset').focus()");await key('Enter');
        add('advanced-chart-restore-without-source',chartRequests===1&&await evalJS(`document.getElementById('trend-year').options.length===10&&document.getElementById('trend-chart-type').value==='columns'&&document.getElementById('query-table-filter').value==='missing'&&document.querySelectorAll('#query-rows tr').length===1&&document.getElementById('query-source-date').textContent===${JSON.stringify(coverageSource)}&&document.documentElement.scrollWidth<=document.documentElement.clientWidth+1`));
        // Stage 127 — period change uses only the existing chart window and response.
        await autoChoose('trend-view-from',String(yearNow-3));await autoChoose('trend-view-to',String(yearNow-2));
        await evalJS("document.querySelector('#trend-period-change summary').focus()");await key('Enter');
        add('period-change-local-zoom',await wait(`(()=>{
         const view=document.getElementById('trend-period-change'),row=view.querySelector('tbody tr');
         return view.open&&view.querySelector('caption')?.textContent.includes('${yearNow-3}–${yearNow-2}')&&row?.cells[2].textContent==='-100'&&row.cells[3].textContent==='3'&&row.cells[4].textContent==='0'&&!!row.querySelector('svg rect');
        })()`)&&chartRequests===1);
        await autoChoose('trend-view-to',String(yearNow-3));
        add('period-change-needs-two-years',await evalJS("document.getElementById('trend-period-change').textContent.includes('兩個不同')&&!document.querySelector('#trend-period-change table')"));
        await autoChoose('trend-view-to',String(yearNow-1));
        add('period-change-excludes-forecast',await evalJS("document.querySelector('#trend-period-change tbody tr').cells[4].textContent.includes('預測')&&!document.querySelector('#trend-period-change svg')"));
        await evalJS("document.getElementById('trend-series-0').click()");
        add('period-change-legend-no-fetch',chartRequests===1&&await evalJS(`document.getElementById('trend-period-change').textContent.includes('從圖例選擇')&&document.getElementById('query-table-filter').value==='missing'&&document.getElementById('query-source-date').textContent===${JSON.stringify(coverageSource)}&&document.documentElement.scrollWidth<=document.documentElement.clientWidth+1`));
        primaryRetryResponses=[{status:429}];await evalJS("document.getElementById('query-run').click()");
        add('coverage-filter-failure-preserves',await wait("document.getElementById('query-status').textContent.includes('上一次成功查詢')&&document.getElementById('query-table-filter').value==='missing'&&document.querySelectorAll('#query-rows tr').length===1")&&chartRequests===2);
        await evalJS("document.getElementById('query-run').click()");
        add('coverage-filter-reset-success',await wait("document.getElementById('query-status').textContent.includes('已讀取')&&document.getElementById('query-table-filter').value==='all'&&document.querySelectorAll('#query-rows tr').length===10")&&chartRequests===3);
        add('advanced-chart-reset-on-new-result',await wait("document.getElementById('trend-chart-type')?.value==='auto'&&document.getElementById('trend-year').options.length===10"));
        add('period-change-reset-on-new-result',await evalJS("!document.getElementById('trend-period-change').open&&!document.querySelector('#trend-period-change table')"));
        await autoChoose('query-period','latest-nf');
        add('coverage-filter-latest-hidden',await wait("document.getElementById('query-table-options').hidden&&document.querySelectorAll('#query-rows tr').length===1&&document.querySelector('#query-rows tr td').textContent==="+JSON.stringify(String(yearNow-2)))&&chartRequests===4);
       }finally{chartTesting=false}
      }
      if(page==='index.html'){
       add('compare-button-focus',await evalJS("document.querySelector('[data-nav=compare]').focus();document.activeElement===document.querySelector('[data-nav=compare]')"));await key('Enter');
       add('keyboard-navigation',await wait("document.querySelector('[data-nav=compare]').getAttribute('aria-current')==='page'&&document.querySelector('main').getAttribute('aria-busy')==='false'&&document.querySelector('main h1')?.textContent.includes('Compare')"));
       const old=await evalJS("document.documentElement.getAttribute('data-theme')");add('theme-button-focus',await evalJS("document.getElementById('theme-toggle-btn').focus();document.activeElement===document.getElementById('theme-toggle-btn')"));await key('Enter');add('keyboard-theme-switch',await wait("document.documentElement.getAttribute('data-theme')!=="+JSON.stringify(old)));
       // Stage 30: generated link, cold deep-link entry, version acknowledgement, explicit apply.
       const {createResearchFragment,currentResearchReference}=await import('../app/services/research-link.js');
       const query={ids:['HKG','SGP'],indicator:'gdp_nominal',dataMode:'reported',yearMode:'manual',manualYear:2021,viewMode:'table'};
       const share=createResearchFragment(query,{environment:'preview'});
       const earlier=createResearchFragment(query,{environment:'preview',reference:{...currentResearchReference(),scope:'scope-0000000000000000'}});
       const wrongEnv=createResearchFragment(query,{environment:'production'});
       add('research-link-generate',await evalJS("document.getElementById('research-link').open=true;document.getElementById('research-link-generate').click();(()=>{const u=new URL(document.getElementById('research-link-output').value);return u.origin===location.origin&&!u.search&&u.hash.startsWith('#gese-compare-v1=')&&!document.getElementById('research-link-copy').disabled})()"));
       const storedPreview=await evalJS("localStorage.getItem('gese_phase4_workspace_v1::preview')");
       const storedProduction=await evalJS("localStorage.getItem('gese_phase4_workspace_v1')");
       await evalJS("location.hash="+JSON.stringify(share)+";true");
       add('research-link-hash-navigation',await wait("document.getElementById('research-link-status')?.textContent.includes('版本參考一致')&&document.getElementById('research-link').open"));
       await c.send('Page.navigate',{url:server.origin+'/index.html'+share});
       add('research-link-cold-preview',await wait("document.readyState==='complete'&&document.getElementById('research-link-status')?.textContent.includes('版本參考一致')&&document.getElementById('compare-indicator-select')?.value==='gdp_growth'&&document.getElementById('compare-year-mode')?.value==='common'"));
       const pasteLink=fragment=>evalJS("(()=>{const input=document.getElementById('research-link-input');input.value="+JSON.stringify(fragment)+";input.dispatchEvent(new Event('input',{bubbles:true}));document.getElementById('research-link-preview').click();return true})()");
       await pasteLink(wrongEnv);
       add('research-link-environment-gate',await evalJS("document.getElementById('research-link-apply').disabled&&document.getElementById('research-link-status').textContent.includes('環境不同')"));
       await pasteLink(earlier);
       add('research-link-version-gate',await evalJS("document.getElementById('research-link-apply').disabled&&!document.getElementById('research-link-version-warning').hidden&&!document.getElementById('research-link-accept-version').disabled"));
       add('research-link-version-ack',await evalJS("document.getElementById('research-link-accept-version').click();!document.getElementById('research-link-apply').disabled"));
       await pasteLink(share);
       add('research-link-explicit-preview',await evalJS("!document.getElementById('research-link-apply').disabled&&document.getElementById('compare-indicator-select').value==='gdp_growth'&&localStorage.getItem('gese_phase4_workspace_v1::preview')==="+JSON.stringify(storedPreview)));
       await evalJS("document.getElementById('research-link-apply').focus()");await key('Enter');
       add('research-link-apply-without-storage',await wait("document.getElementById('compare-indicator-select')?.value==='gdp_nominal'&&document.getElementById('compare-year-mode')?.value==='manual'&&document.getElementById('compare-manual-year')?.value==='2021'&&document.getElementById('compare-data-mode')?.value==='reported'&&location.hash===''&&localStorage.getItem('gese_phase4_workspace_v1::preview')==="+JSON.stringify(storedPreview)+"&&localStorage.getItem('gese_phase4_workspace_v1')==="+JSON.stringify(storedProduction)));
       // Stage 31: generate an actual receipt in the isolated preview, recheck without applying its query.
       const receiptReady=await evalJS("document.getElementById('comparison-receipt').open=true;document.getElementById('comparison-receipt-generate').click();true");
       add('comparison-receipt-generated',receiptReady&&await wait("document.getElementById('comparison-receipt-output')?.value.includes('gese-comparison-result-receipt')&&!document.getElementById('comparison-receipt-download').disabled"));
       const generatedReceipt=await evalJS("document.getElementById('comparison-receipt-output').value");
       const storedReceiptPreview=await evalJS("localStorage.getItem('gese_phase4_workspace_v1::preview')");
       const storedReceiptProduction=await evalJS("localStorage.getItem('gese_phase4_workspace_v1')");
       const chooseReceipt=text=>evalJS("(()=>{const input=document.getElementById('comparison-receipt-file'),dt=new DataTransfer();dt.items.add(new File(["+JSON.stringify(text)+"],'synthetic-receipt.json',{type:'application/json'}));input.files=dt.files;input.dispatchEvent(new Event('change',{bubbles:true}));return true})()");
       await chooseReceipt(generatedReceipt);
       add('comparison-receipt-preview-no-apply',await wait("document.getElementById('comparison-receipt-preview')?.textContent.includes('收據完整性通過')&&!document.getElementById('comparison-receipt-verify').disabled&&!document.getElementById('comparison-receipt-result').textContent&&document.getElementById('compare-indicator-select').value==='gdp_nominal'"));
       await evalJS("document.getElementById('comparison-receipt-verify').focus()");await key('Enter');
       add('comparison-receipt-match-no-storage',await wait("document.getElementById('comparison-receipt-result')?.textContent.includes('比較表及逐列指紋一致；版本參考一致')&&localStorage.getItem('gese_phase4_workspace_v1::preview')==="+JSON.stringify(storedReceiptPreview)+"&&localStorage.getItem('gese_phase4_workspace_v1')==="+JSON.stringify(storedReceiptProduction)));
       const {createComparisonReceipt}=await import('../app/services/comparison-receipt.js');
       const otherReceipt=await createComparisonReceipt({...query,indicator:'gdp_growth'},{environment:'preview',reference:{...currentResearchReference(),scope:'scope-0000000000000000'},createdAt:'2026-12-18T00:00:00.000Z'});
       await chooseReceipt(otherReceipt);
       add('comparison-receipt-version-gate',await wait("document.getElementById('comparison-receipt-preview')?.textContent.includes('來源版本不同')&&document.getElementById('comparison-receipt-verify').disabled&&!document.getElementById('comparison-receipt-accept-version').disabled"));
       await evalJS("document.getElementById('comparison-receipt-accept-version').click();document.getElementById('comparison-receipt-verify').focus()");await key('Enter');
       add('comparison-receipt-recheck-without-navigation',await wait("document.getElementById('comparison-receipt-result')?.textContent.includes('版本參考不同；不是歷史結果還原')&&document.getElementById('compare-indicator-select')?.value==='gdp_nominal'"));
       const {sha256:oldDigest,...forged}=JSON.parse(generatedReceipt);
       forged.result.rows[0].sha256='0'.repeat(64);
       const checksum=require('node:crypto').createHash('sha256').update(JSON.stringify(forged)).digest('hex');
       await chooseReceipt(JSON.stringify({...forged,sha256:checksum},null,2)+'\n');
       add('comparison-receipt-unattested-integrity-only',await wait("document.getElementById('comparison-receipt-preview')?.textContent.includes('收據完整性通過')&&!document.getElementById('comparison-receipt-verify').disabled"));
       await evalJS("document.getElementById('comparison-receipt-verify').focus()");await key('Enter');
       add('comparison-receipt-forged-result-refused',await wait("document.getElementById('comparison-receipt-result')?.textContent.includes('指紋不同')&&document.getElementById('comparison-receipt-result').textContent.includes('HKG')&&localStorage.getItem('gese_phase4_workspace_v1::preview')==="+JSON.stringify(storedReceiptPreview)+"&&localStorage.getItem('gese_phase4_workspace_v1')==="+JSON.stringify(storedReceiptProduction)));
       // Stage 32: batch selection, explicit replay, mixed outcomes, report and replacement isolation.
       const batchForeign=await createComparisonReceipt(query,{environment:'production',createdAt:'2026-12-18T00:00:00.000Z'});
       const forgedReceipt=JSON.stringify({...forged,sha256:checksum},null,2)+'\n';
       const chooseBatch=items=>evalJS("(()=>{const input=document.getElementById('receipt-batch-files'),dt=new DataTransfer();for(const [i,t] of "+JSON.stringify(items)+".entries())dt.items.add(new File([t],'synthetic-'+i+'.json',{type:'application/json'}));input.files=dt.files;input.dispatchEvent(new Event('change',{bubbles:true}));return true})()");
       await evalJS("document.getElementById('receipt-batch-audit').open=true");
       await chooseBatch([generatedReceipt,otherReceipt,forgedReceipt,'not a receipt',batchForeign,generatedReceipt]);
       add('receipt-batch-preview',await wait("document.getElementById('receipt-batch-status')?.textContent.includes('3 份有效且不重複')&&document.getElementById('receipt-batch-preview').children.length===6&&document.getElementById('receipt-batch-preview').textContent.includes('完全重複')&&!document.getElementById('receipt-batch-output').value"));
       add('receipt-batch-version-gate',await evalJS("document.getElementById('receipt-batch-run').disabled&&!document.getElementById('receipt-batch-warning').hidden&&!document.getElementById('receipt-batch-accept').disabled"));
       await evalJS("document.getElementById('receipt-batch-accept').click();document.getElementById('receipt-batch-run').focus()");await key('Enter');
       add('receipt-batch-mixed-report',await wait("(()=>{const out=document.getElementById('receipt-batch-output').value;if(!out)return false;const s=JSON.parse(out).summary;return s.selected===6&&s.recalculationAttempted===3&&s.match===1&&s.projection_match_reference_changed===1&&s.different===1&&s.invalid===1&&s.foreign_environment===1&&s.duplicate===1&&!document.getElementById('receipt-batch-download').disabled})()"));
       add('receipt-batch-isolation',await evalJS("document.getElementById('compare-indicator-select').value==='gdp_nominal'&&localStorage.getItem('gese_phase4_workspace_v1::preview')==="+JSON.stringify(storedReceiptPreview)+"&&localStorage.getItem('gese_phase4_workspace_v1')==="+JSON.stringify(storedReceiptProduction)+"&&!document.getElementById('receipt-batch-output').value.includes('synthetic-')"));
       // Stage 33: inspect Stage 32 output without reapplying or recomputing any query.
       const auditReport=await evalJS("document.getElementById('receipt-batch-output').value");
       const chooseAudit=(id,t)=>evalJS("(()=>{const input=document.getElementById("+JSON.stringify(id)+"),dt=new DataTransfer();dt.items.add(new File(["+JSON.stringify(t)+"],'synthetic-review.json',{type:'application/json'}));input.files=dt.files;input.dispatchEvent(new Event('change',{bubbles:true}));return true})()");
       await evalJS("document.getElementById('audit-report-review').open=true");
       await chooseAudit('audit-review-a',auditReport);
       add('audit-review-single',await wait("document.getElementById('audit-review-status').textContent.includes('報告 A 通過')&&document.getElementById('audit-review-results').children.length===7"));
       await chooseAudit('audit-review-b',auditReport);
       add('audit-review-pair',await wait("document.getElementById('audit-review-status').textContent.includes('兩份報告通過')&&document.getElementById('audit-review-results').children.length===6&&document.getElementById('audit-review-results').textContent.includes('狀態相同')"));
       await chooseAudit('audit-review-b','invalid-private-review-fixture');
       add('audit-review-invalid-clears',await wait("document.getElementById('audit-review-status').textContent.includes('UTF-8 JSON')&&document.getElementById('audit-review-results').children.length===0&&!document.getElementById('audit-review-status').textContent.includes('invalid-private-review-fixture')"));
       await evalJS("document.getElementById('audit-review-clear').focus()");await key('Enter');
       add('audit-review-clear-isolation',await evalJS("document.getElementById('audit-review-status').textContent.includes('尚未選取')&&!document.getElementById('audit-review-a').value&&!document.getElementById('audit-review-b').value&&document.getElementById('compare-indicator-select').value==='gdp_nominal'&&localStorage.getItem('gese_phase4_workspace_v1::preview')==="+JSON.stringify(storedReceiptPreview)+"&&localStorage.getItem('gese_phase4_workspace_v1')==="+JSON.stringify(storedReceiptProduction)));
       // Stage 34: match exact original receipts against Stage 32 report claims.
       const chooseCross=items=>evalJS("(()=>{const input=document.getElementById('audit-cross-receipts'),dt=new DataTransfer();for(const [i,t] of "+JSON.stringify(items)+".entries())dt.items.add(new File([t],'synthetic-cross-'+i+'.json',{type:'application/json'}));input.files=dt.files;input.dispatchEvent(new Event('change',{bubbles:true}));return true})()");
       await evalJS("document.getElementById('audit-receipt-crosscheck').open=true");
       await chooseAudit('audit-cross-report',auditReport);
       await chooseCross([forgedReceipt,generatedReceipt,otherReceipt,generatedReceipt,'private-invalid-cross',batchForeign]);
       add('audit-cross-mixed',await wait("document.getElementById('audit-cross-status').textContent.includes('聲稱一致 3、矛盾 0、缺少原收據 0')&&document.getElementById('audit-cross-status').textContent.includes('重複 1、無效 1、環境不同 1')&&document.getElementById('audit-cross-results').children.length===7"));
       await chooseCross([generatedReceipt]);
       add('audit-cross-reselection',await wait("document.getElementById('audit-cross-status').textContent.includes('聲稱一致 1、矛盾 0、缺少原收據 2')&&document.getElementById('audit-cross-results').children.length===4"));
       await chooseAudit('audit-cross-report','private-invalid-report-cross');
       add('audit-cross-invalid-clears',await wait("document.getElementById('audit-cross-status').textContent.includes('UTF-8 JSON')&&document.getElementById('audit-cross-results').children.length===0&&!document.getElementById('audit-cross-status').textContent.includes('private-invalid-report-cross')"));
       await evalJS("document.getElementById('audit-cross-clear').focus()");await key('Enter');
       add('audit-cross-clear-isolation',await evalJS("document.getElementById('audit-cross-status').textContent.includes('尚未選取')&&!document.getElementById('audit-cross-report').value&&!document.getElementById('audit-cross-receipts').value&&document.getElementById('compare-indicator-select').value==='gdp_nominal'&&localStorage.getItem('gese_phase4_workspace_v1::preview')==="+JSON.stringify(storedReceiptPreview)+"&&localStorage.getItem('gese_phase4_workspace_v1')==="+JSON.stringify(storedReceiptProduction)));
       await chooseBatch(['not a receipt',batchForeign]);
       add('receipt-batch-reselection-clears',await wait("document.getElementById('receipt-batch-status')?.textContent.includes('0 份有效且不重複')&&document.getElementById('receipt-batch-run').disabled&&document.getElementById('receipt-batch-download').disabled&&!document.getElementById('receipt-batch-output').value&&document.getElementById('receipt-batch-warning').hidden"));
       // Synthetic notes only, against the isolated preview package. No private data is read or uploaded.
       await evalJS("document.getElementById('open-methodology-btn').focus()");await key('Enter');
       const panelReady=await wait("!!document.getElementById('workspace-portability')&&document.querySelector('main').getAttribute('aria-busy')==='false'");
       add('workspace-backup-panel',panelReady);
       if(panelReady){
        const fixture='Stage 29 browser fixture';
        const {createWorkspaceBackup}=await import('../app/services/workspace-backup.js');
        const backup=await createWorkspaceBackup({savedComparisons:[],studyNotes:fixture,quizAnswers:{}},['studyNotes'],{environment:'preview',createdAt:'2026-12-18T00:00:00.000Z'});
        add('workspace-private-export-opt-in',await evalJS("document.getElementById('workspace-portability').open=true;document.getElementById('workspace-backup-savedComparisons').checked&&!document.getElementById('workspace-backup-studyNotes').checked&&!document.getElementById('workspace-backup-quizAnswers').checked"));
        const before=await evalJS("localStorage.getItem('gese_phase4_workspace_v1::preview')");
        const production=await evalJS("localStorage.getItem('gese_phase4_workspace_v1')");
        await evalJS("(()=>{const input=document.getElementById('workspace-backup-file'),dt=new DataTransfer();dt.items.add(new File(["+JSON.stringify(backup)+"],'synthetic.json',{type:'application/json'}));input.files=dt.files;input.dispatchEvent(new Event('change',{bubbles:true}));return true})()");
        add('workspace-preview-validated',await wait("document.getElementById('workspace-backup-status').textContent.includes('SHA-256')&&!document.getElementById('workspace-backup-confirm').disabled"));
        add('workspace-preview-no-write',await evalJS("localStorage.getItem('gese_phase4_workspace_v1::preview')==="+JSON.stringify(before)+"&&document.getElementById('workspace-backup-apply').disabled"));
        await evalJS("document.getElementById('workspace-backup-confirm').click();document.getElementById('workspace-backup-apply').focus()");await key('Enter');
        add('workspace-restore-preview-only',await wait("document.getElementById('study-notes-input')?.value==="+JSON.stringify(fixture)+"&&JSON.parse(localStorage.getItem('gese_phase4_workspace_v1::preview')||'{}').studyNotes==="+JSON.stringify(fixture)+"&&localStorage.getItem('gese_phase4_workspace_v1')==="+JSON.stringify(production)));
        // Clean the synthetic fixture from the disposable browser profile for the next viewport.
        await evalJS("localStorage.removeItem('gese_phase4_workspace_v1::preview');true");
       }

      }
     }
    }catch{add('browser-operation',false)}
    row.exceptions=exceptions;row.failedResources=failedResources;row.blockedExternalRequests=blocked;row.expectedOfflineRequests=expectedBlocked;row.interceptErrors=interceptErrors;
    add('runtime-exceptions',exceptions===0);add('local-resource-load',failedResources===0);add('external-request-isolation',blocked===0&&interceptErrors===0);row.passed=row.checks.every(x=>x.passed);report.push(row)
   }
  }
  return {status:report.every(x=>x.passed)?'pass':'fail',reason:null,browser:browser.version,viewports:VIEWPORTS,checks:report};
 }catch{return {status:'fail',reason:'browser-protocol-or-server-error',browser:browser.version,viewports:VIEWPORTS,checks:report}}
 finally{c.close();await proc.close();if(server)await server.close()}
}
module.exports={VIEWPORTS,discoverBrowser,serveVerifiedFiles,browserSmoke,keyEvents,expectedOfflineRequest,chartFixture,CHART_URL};
