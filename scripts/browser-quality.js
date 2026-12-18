// Optional real Chromium smoke using DevTools Protocol; no npm dependencies or live website access.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),http=require('node:http'),{spawn,spawnSync}=require('node:child_process');
const {verifyPackage}=require('./release-management');
const sleep=ms=>new Promise(r=>setTimeout(r,ms)),need=(ok,msg)=>{if(!ok)throw Error(msg)};
const VIEWPORTS=Object.freeze([{id:'desktop',width:1280,height:800},{id:'narrow',width:390,height:844}]);
function discoverBrowser(run=spawnSync){
 // Only installed standard browser commands; never download/install software.
 for(const name of ['google-chrome','chromium','chromium-browser','google-chrome-stable']){
  const r=run(name,['--version'],{encoding:'utf8',timeout:5000,stdio:['ignore','pipe','ignore']});
  if(r.status===0&&/Chrom(?:ium|e)/i.test(r.stdout||''))return {name,version:r.stdout.trim().slice(0,100)}
 }
 return null;
}
async function serveVerifiedFiles(dir,manifest){
 const sites=path.join(path.resolve(dir),'site'),allowed=new Map(manifest.files.map(f=>[f.path,f])),mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.md':'text/plain; charset=utf-8'};
 const server=http.createServer((req,res)=>{
  let rel;try{const u=new URL(req.url,'http://127.0.0.1');rel=decodeURIComponent(u.pathname.slice(1));}catch{res.writeHead(400).end();return}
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
async function browserSmoke(dir,manifest,{browser=discoverBrowser(),launchBrowser=launch}={}){
 if(!browser)return {status:'not-run',reason:'no-working-installed-chromium',browser:null,viewports:VIEWPORTS,checks:[]};
 const proc=await launchBrowser(browser);if(!proc)return {status:'not-run',reason:'browser-launch-unavailable',browser:browser.version,viewports:VIEWPORTS,checks:[]};
 let server;const report=[];const c=proc.cdp;let exceptions=0,failedResources=0,blocked=0;
 const evalJS=async expression=>{const r=await c.send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error('Browser evaluation error');return r.result.value};
 const wait=async expression=>{for(let i=0;i<100;i++){try{if(await evalJS(expression))return true}catch{}await sleep(80)}return false};
 const key=async(key,modifiers=0)=>{const code=key==='Tab'?'Tab':key==='Enter'?'Enter':'Escape',windowsVirtualKeyCode=key==='Tab'?9:key==='Enter'?13:27;for(const type of ['keyDown','keyUp'])await c.send('Input.dispatchKeyEvent',{type,key,code,windowsVirtualKeyCode,modifiers})};
 try{
  server=await serveVerifiedFiles(dir,manifest);
  c.on('Runtime.exceptionThrown',()=>exceptions++);
  c.on('Network.responseReceived',ev=>{if(ev.response.url.startsWith(server.origin+'/')&&ev.response.status>=400&&['Document','Script','Stylesheet'].includes(ev.type))failedResources++});
  // Block every external request. All tested pages and modules are the verified package.
  c.on('Fetch.requestPaused',ev=>{const url=ev.request.url,local=url.startsWith(server.origin+'/')||/^(?:data|blob):/.test(url);if(!local)blocked++;c.send(local?'Fetch.continueRequest':'Fetch.failRequest',local?{requestId:ev.requestId}:{requestId:ev.requestId,errorReason:'BlockedByClient'}).catch(()=>{})});
  for(const m of ['Page.enable','Runtime.enable','Network.enable'])await c.send(m);await c.send('Fetch.enable',{patterns:[{urlPattern:'*'}]});
  await c.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
  for(const viewport of VIEWPORTS){
   await c.send('Emulation.setDeviceMetricsOverride',{width:viewport.width,height:viewport.height,deviceScaleFactor:1,mobile:false});
   for(const {page} of manifest.pages){
    const row={page,viewport:viewport.id,checks:[],horizontalOverflowPx:null,exceptions:0,failedResources:0,blockedExternalRequests:0};const add=(id,pass)=>row.checks.push({id,passed:Boolean(pass)});exceptions=failedResources=blocked=0;
    const url=server.origin+'/'+page;
    try{
     const nav=await c.send('Page.navigate',{url});need(!nav.errorText,'Browser navigation failed');
     const ready=await wait("location.href==="+JSON.stringify(url)+"&&document.readyState==='complete'&&!!document.querySelector('main h1')"+(page==='index.html'?"&&document.querySelector('main').getAttribute('aria-busy')==='false'":page==='wdi-review.html'?"&&!document.getElementById('review-content').hidden":""));
     add('document-ready',ready);
     if(ready){
      await c.send('Page.bringToFront');await key('Tab');
      add('first-keyboard-focus',await evalJS("document.activeElement?.matches('a.skip[href]')===true"));
      await key('Enter');
      add('skip-focus-target',await wait("document.activeElement===document.querySelector('main')"));
      row.horizontalOverflowPx=await evalJS('Math.max(0,document.documentElement.scrollWidth-document.documentElement.clientWidth)');
      if(page==='index.html'){
       await evalJS("document.querySelector('[data-nav=compare]').focus()");await key('Enter');
       add('keyboard-navigation',await wait("document.querySelector('[data-nav=compare]').getAttribute('aria-current')==='page'&&document.querySelector('main').getAttribute('aria-busy')==='false'&&document.querySelector('main h1')?.textContent.includes('Compare')"));
       const old=await evalJS("document.documentElement.getAttribute('data-theme')");await evalJS("document.getElementById('theme-toggle-btn').focus()");await key('Enter');add('keyboard-theme-switch',await wait("document.documentElement.getAttribute('data-theme')!=="+JSON.stringify(old)));
      }
     }
    }catch{add('browser-operation',false)}
    row.exceptions=exceptions;row.failedResources=failedResources;row.blockedExternalRequests=blocked;
    add('runtime-exceptions',exceptions===0);add('local-resource-load',failedResources===0);add('external-request-isolation',blocked===0);row.passed=row.checks.every(x=>x.passed);report.push(row)
   }
  }
  return {status:report.every(x=>x.passed)?'pass':'fail',reason:null,browser:browser.version,viewports:VIEWPORTS,checks:report};
 }catch{return {status:'fail',reason:'browser-protocol-or-server-error',browser:browser.version,viewports:VIEWPORTS,checks:report}}
 finally{c.close();await proc.close();if(server)await server.close()}
}
module.exports={VIEWPORTS,discoverBrowser,serveVerifiedFiles,browserSmoke};
