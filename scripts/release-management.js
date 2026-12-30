// Read-only release preparation. No command deploys, pushes, changes Settings or restores formal data.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),{createHash,webcrypto}=require('node:crypto'),{execFileSync}=require('node:child_process');
const {root,read}=require('./site-manifest'),{repoFiles,scanPublicTree}=require('./security-framework'),{mayPublish}=require('./security/classification');
const config=require('./configuration-management'),lifecycle=require('./runtime-lifecycle');
const attachments=require('./local-attachments');
const series=require('./series-runtime');
const {SCOPE_FILE,readPageScope,verifyScopeBinding}=require('./runtime-scope');
const json=x=>JSON.stringify(x,null,2)+'\n',canonical=JSON.stringify,hash=b=>createHash('sha256').update(b).digest('hex');
const ensure=(ok,msg)=>{if(!ok)throw Error(msg)};
const digest=webcrypto.subtle;
const git=args=>execFileSync('git',args,{cwd:root,encoding:'utf8',timeout:10000,maxBuffer:8*1024*1024,stdio:['ignore','pipe','ignore']}).trim();
const marker='// Isolated package build identity. Never commit to production.\n';
const envBody=e=>marker+'const BUILD_ENVIRONMENT = '+JSON.stringify(e)+';\nexport { BUILD_ENVIRONMENT };\n';
function sourceCommit({requireClean=false}={}){
 let head=null;try{head=git(['rev-parse','HEAD'])}catch{}
 if(process.env.GITHUB_ACTIONS==='true'){
  ensure(process.env.GITHUB_REPOSITORY==='lok274/global-economy-explorer'&&/^[a-f0-9]{40}$/.test(head||'')&&head===process.env.GITHUB_SHA,'GitHub checkout identity mismatch');
  if(requireClean)ensure(git(['status','--porcelain','--untracked-files=all'])==='','CI package requires a clean checkout');
  return head;
 }
 if(head&&/^[a-f0-9]{40}$/.test(head)){try{if(!git(['status','--porcelain','--untracked-files=all']))return head}catch{}}
 return null; // dirty or non-Git local source; never claim exact Git provenance
}
function safeRead(base,rel,max=32*1024*1024){
 const dest=path.resolve(base,rel),st=fs.lstatSync(dest);
 ensure(dest.startsWith(base+path.sep)&&st.isFile()&&!st.isSymbolicLink()&&fs.realpathSync(dest)===dest&&st.size<=max,'Unsafe or oversized release file: '+rel);
 return fs.readFileSync(dest);
}
function currentBootstrap(html,main){
 const matches=[...html.matchAll(/<script\b[^>]*\bsrc="\.\/(runtime\/[a-z0-9-]+\/[A-Za-z0-9_./-]+\.js)"[^>]*>/g)].map(m=>m[1]).filter(f=>f.endsWith('/'+main));
 ensure(matches.length===1,'Expected exactly one versioned entry: '+main);return matches[0];
}
// Previous verified packages predate the scoped CSS, and remain readable.
// New source packages always bind the exact stylesheet to the same closure as JS.
function verifyWdiStylesheet(html,prefix,owned,canonicalCss,{requireScoped=false}={}){
 const expected=prefix+'wdi-review.css',scoped=owned.get('wdi-review.css');
 const links=[...html.matchAll(/<link\b[^>]*href="(?:\.\/)?([^"]*wdi-review\.css)"[^>]*>/g)].map(m=>m[1]);
 ensure(links.length===1,'Expected one WDI stylesheet');
 if(scoped){ensure(links[0]===expected&&scoped.equals(canonicalCss),'WDI stylesheet version or content mismatch');}
 else ensure(!requireScoped&&links[0]==='wdi-review.css','Missing versioned WDI stylesheet');
}
function runtimeId(contents){const h=createHash('sha256');for(const [rel,b] of [...contents].sort(([a],[b])=>a<b?-1:a>b?1:0)){h.update(rel+'\0'+b.length+'\0');h.update(b)}return h.digest('hex').slice(0,24)}
function markHtml(html,environment){
 const label=environment==='preview'?'預覽 PREVIEW':'開發 DEVELOPMENT';
 ensure(/<html\b[^>]*>/i.test(html)&&/<body\b[^>]*>/i.test(html),'Page marker cannot be applied');
 return html.replace(/<html\b([^>]*)>/i,'<html$1 data-release-environment="'+environment+'">').replace(/<title>/i,'<title>['+environment.toUpperCase()+'] ').replace(/<body\b([^>]*)>/i,'<body$1><div role="status" style="padding:10px 16px;background:#fff4d6;color:#653b00;font-weight:700;font-size:14px;border-bottom:1px solid #d9b36c">'+label+' · 本機隔離套件 · 非正式部署；治理頁為來源版本參考，禁止提交測試覆核封包。</div>');
}
// Only these unlinked guides stay out of preview and development. Their
// sources and the production candidate, including Pages, remain complete.
const LOCAL_DOC_OMISSIONS=new Set([
 'docs/conflict-followup.md','docs/followup-manifest.md','docs/handoff-audit-receipt.md',
 'docs/m12-retrieval.md','docs/modular-review-tools.md','docs/remediation-progress.md','docs/research-coverage.md'
]);
// These self-contained historical notes have one plain-text reference each.
// Move the original bytes into the local manual only after normal path checks.
const LOCAL_APPENDIX=new Map([
 ['docs/workspace-portability.md',29],['docs/research-link.md',30],
 ['docs/comparison-receipt.md',31],['docs/receipt-batch-audit.md',32],
 ['docs/audit-report-review.md',33],['docs/audit-receipt-crosscheck.md',34],
 ['docs/review-findings.md',41],['docs/findings-reconciliation.md',42],
 ['docs/closure-bundle.md',48]
]);
const LOCAL_ABSENT_PATHS=[...LOCAL_DOC_OMISSIONS,...LOCAL_APPENDIX.keys()];
function packLocalAppendix(contents){
 let manual=contents.get('agent.md').toString('utf8');
 const parts=[Buffer.from('\n\n---\n\n# 歷史指引附錄（只供查閱，以現行政策為準）\n')];
 for(const [file,stage] of LOCAL_APPENDIX){
  const bytes=contents.get(file),title='Stage '+stage;
  ensure(bytes&&bytes.toString('utf8').startsWith('# '+title+' '),'Missing or unexpected guide: '+file);
  ensure(!/\]\(|\b(?:src|href)\s*=|\.\.\/|^\s*\[[^\]]+\]:/im.test(bytes.toString('utf8')),'Guide requires its own link base: '+file);
  const reference='\n依 '+file;
  ensure(manual.includes(reference+' ')||manual.includes(reference+'，'),'Missing manual reference: '+file);
  manual=manual.replace(reference,'\n依本檔附錄 '+title);
  parts.push(Buffer.from('\n\n'),bytes);
  contents.delete(file);
 }
 contents.set('agent.md',Buffer.concat([Buffer.from(manual),...parts]));
}
function checkLocalDocLinks(file,bytes){
 // Check literal filenames regardless of relative directory, query or fragment.
 // The generated change inventory records paths as inert source metadata.
 let text=bytes.toString('utf8');
 const index=/^runtime\/changes-[a-f0-9]{24}\/changes\/impact-index\.js$/.test(file);
 if(index)for(const doc of LOCAL_ABSENT_PATHS)text=text.replace(JSON.stringify([doc,'public-code',[]]),'');
 text=text.replace(/%([a-f\d]{2})/gi,(_,hex)=>String.fromCharCode(parseInt(hex,16)));
 for(const doc of LOCAL_ABSENT_PATHS){
  ensure(!text.includes(path.posix.basename(doc)),'Local package references omitted guide: '+file+' -> '+doc);
 }
}
// Standalone planning never accepts a caller-supplied history audit; only the
// clean, exact-source batch below may share its freshly verified inventory.
async function createPlan(environment,options={}){return planRelease(environment,options);}
async function planRelease(environment,{commit=sourceCommit(),base=root,files=null,configuration=null,fullCompatibility=false}={},batchSource=null){
 const {TARGETS,PAGES,PAGE_MAIN,ROOT_FILES,payloadPath,RELEASE_POLICY}=await import('../release/policy.js');
 const {validateManifest,LOCAL_POLICY}=await import('../release/manifest.js');
 ensure(TARGETS.some(t=>t.id===environment),'Unknown release target');
 const b=configuration||await config.build(),inventory=batchSource?.files||files||repoFiles({base}),sourceScope=safeRead(base,'data/acceptance-release.js').toString('utf8').match(/"(?<id>scope-[a-f0-9]{16})"/)?.groups.id;
 ensure(sourceScope,'Invalid source acceptance scope');
 const pageInfo=PAGES.map(page=>{const html=safeRead(base,page).toString('utf8'),entry=currentBootstrap(html,PAGE_MAIN[page]);return {page,html,bootstrap:entry,prefix:entry.slice(0,-PAGE_MAIN[page].length)}});
 const active=pageInfo.map(p=>p.prefix),history=batchSource?.history||lifecycle.sourceInventory(base,inventory),{selected,retention}=lifecycle.selection(history,active,environment,fullCompatibility);
 // Every source runtime path and selected root was validated by the history
 // inventory. Use exact root membership rather than scanning the root array.
 const selectedRoots=new Set(selected),contents=new Map(),verifiedRuntimeDigests=new WeakMap();
 const resources=series.collect(pageInfo);
 for(const p of inventory){
  if(p.startsWith('series/')&&!resources.has(p))continue;
  if(!payloadPath(p))continue;
  if(!mayPublish(p))throw Error('Unclassified release path: '+p);
  if(environment!=='production'&&LOCAL_DOC_OMISSIONS.has(p))continue;
  if(p.startsWith('runtime/')&&!selectedRoots.has(lifecycle.runtimeRoot(p)))continue;
  const bytes=safeRead(base,p);
  // Never use cached source bytes. Bind every selected runtime read to the
  // shared audit before any preview/development transformation or packaging.
  if(batchSource&&p.startsWith('runtime/')){
   const expected=batchSource.records.get(p);
   ensure(expected&&bytes.length===expected.bytes&&hash(bytes)===expected.sha256,'Runtime source changed since batch audit: '+p);
   // Remember the digest of this freshly read, private buffer, not a path or
   // the historical inventory alone. Planning is synchronous from here to
   // manifest construction: transformations replace buffers, never mutate them.
   verifiedRuntimeDigests.set(bytes,expected.sha256);
  }
  contents.set(p,bytes);
 }
 for(const p of ROOT_FILES)ensure(contents.has(p),'Missing release root file: '+p);
 for(const p of resources)ensure(contents.has(p),'Missing pinned data: '+p);
 const wdi=pageInfo.find(p=>p.page==='wdi-review.html');
 verifyWdiStylesheet(wdi.html,wdi.prefix,new Map([['wdi-review.css',contents.get(wdi.prefix+'wdi-review.css')]]),contents.get('wdi-review.css'),{requireScoped:true});
 // Build alternate content-scoped main + review closures without touching source or historical runtime.
 if(environment!=='production'){
  for(const p of pageInfo){
   if(p.page==='index.html'||p.page==='wdi-review.html'){
    const kind=p.page==='index.html'?'asset':'review',owned=new Map([...contents].filter(([f])=>f.startsWith(p.prefix)).map(([f,v])=>[f.slice(p.prefix.length),v]));
    ensure(owned.has('data/build-environment.js'),'Missing build identity in scoped runtime');
    owned.set('data/build-environment.js',Buffer.from(envBody(environment)));
    if(kind==='asset'){
     ensure(owned.has('data/app-configuration.js'),'Missing production snapshot');
     const snapshot={schemaVersion:b.runtime.schemaVersion,revision:b.runtime.revision,revisionSha256:b.runtime.revisionSha256,environment,...b.state.active.profiles[environment]};
     owned.set('data/app-configuration.js',Buffer.from(config.moduleBody('APP_CONFIGURATION',snapshot)));
    }
    const nextPrefix='runtime/'+environment+'-'+kind+'-'+runtimeId(owned)+'/';
    for(const f of contents.keys())if(f.startsWith(p.prefix))contents.delete(f);
    for(const [rel,bytes] of owned)contents.set(nextPrefix+rel,bytes);
    if(kind==='review'){
     verifyWdiStylesheet(p.html,p.prefix,owned,contents.get('wdi-review.css'),{requireScoped:true});
     p.html=p.html.replace('href="./'+p.prefix+'wdi-review.css"','href="./'+nextPrefix+'wdi-review.css"');
    }
    const newEntry=nextPrefix+PAGE_MAIN[p.page];p.html=p.html.replace('src="./'+p.bootstrap+'"','src="./'+newEntry+'"');p.bootstrap=newEntry;
   }
   p.html=markHtml(p.html,environment);contents.set(p.page,Buffer.from(p.html));
  }
  packLocalAppendix(contents);
  for(const [file,bytes] of contents)checkLocalDocLinks(file,bytes);
 }
 const scopeBytes=contents.get(SCOPE_FILE),bound=readPageScope(pageInfo.find(p=>p.page==='index.html').html)!==null;
 for(const p of pageInfo)verifyScopeBinding(p.html,sourceScope,contents.get(p.bootstrap.slice(0,-PAGE_MAIN[p.page].length)+SCOPE_FILE),scopeBytes,{bound,primary:p.page==='index.html'});
 // Re-keyed, unchanged runtime buffers keep their freshly verified digest.
 // Newly generated environment/configuration buffers and every other payload
 // still hash independently; both write-time and reopened disk checks rehash.
 const local=environment==='production'?null:await attachments.pack(contents,pageInfo);
 const records=[...contents].map(([p,bytes])=>({path:p,bytes:bytes.length,sha256:verifiedRuntimeDigests.get(bytes)??hash(bytes)})).sort((a,b)=>a.path<b.path?-1:a.path>b.path?1:0);
 const body={schemaVersion:'1.0.0',policyVersion:RELEASE_POLICY,environment,sourceCommit:commit,sourceScope,configurationRevision:b.runtime.revision,configurationSha256:b.runtime.revisionSha256,pages:pageInfo.map(p=>({page:p.page,bootstrap:p.bootstrap})),files:records,totalBytes:records.reduce((n,r)=>n+r.bytes,0),payloadSha256:hash(canonical(records)),runtimeRetention:retention};
 if(local){body.policyVersion=LOCAL_POLICY;body.attachments=local}
 const manifest={...body,packageId:'release-'+hash(canonical(body))};
 await validateManifest(manifest,{digest});return {manifest,contents};
}
function preflight(){
 for(const [script,...args] of [['scripts/configuration-management.js','--verify'],['scripts/runtime-release.js'],['scripts/security-framework.js','--verify']]){
  execFileSync(process.execPath,[script,...args],{cwd:root,stdio:['ignore','pipe','pipe'],timeout:120000,maxBuffer:4*1024*1024});
 }
 const scan=scanPublicTree();ensure(scan.findings.length===0,'Repository public-content preflight failed');
}
function destination(dir,env){
 const dest=path.resolve(dir),parent=path.dirname(dest);
 ensure(fs.existsSync(parent)&&fs.realpathSync(parent)===parent,'Package parent must exist and not be a symlink');
 ensure(dest!==root&&!dest.startsWith(root+path.sep)||dest===path.join(root,'release-output',env),'Package must be outside repository or exact ignored release-output target');
 ensure(!fs.existsSync(dest),'Package destination must be new');return dest;
}
async function writePackage(plan,dir){
 const dest=destination(dir,plan.manifest.environment);
 fs.mkdirSync(dest);const site=path.join(dest,'site');fs.mkdirSync(site);
 for(const [rel,bytes] of plan.contents){
  const target=path.join(site,rel);ensure(target.startsWith(site+path.sep),'Package path escaped');fs.mkdirSync(path.dirname(target),{recursive:true});fs.writeFileSync(target,bytes,{flag:'wx'});
 }
 const m=json(plan.manifest);fs.writeFileSync(path.join(dest,'manifest.json'),m,{flag:'wx'});
 // READY only after exact payload verification; incomplete packages are never accepted.
 await verifyPayload(dest,plan.manifest);
 fs.writeFileSync(path.join(dest,'READY'),hash(m)+'\n',{flag:'wx'});
 return plan.manifest;
}
function walkSite(base,relative=''){
 const out=[];
 for(const e of fs.readdirSync(path.join(base,relative),{withFileTypes:true})){
  const p=path.posix.join(relative,e.name);ensure(!e.isSymbolicLink(),'Symlink in package');
  if(e.isDirectory()){const nested=walkSite(base,p);ensure(nested.length>0,'Unexpected empty directory: '+p);out.push(...nested)}
  else {ensure(e.isFile(),'Non-file in package');out.push(p)}
 }
 return out;
}
async function verifyPayload(dir,m){
 const site=path.join(dir,'site');ensure(fs.realpathSync(site)===site&&fs.lstatSync(site).isDirectory(),'Unsafe site folder');
 const {payloadPath,PAGE_MAIN,RELEASE_POLICY}=await import('../release/policy.js');
 const registry=config.parse(safeRead(site,'data/configuration/registry.json').toString('utf8'));
 const registered=await config.validateRegistry(registry,{readRelease:p=>safeRead(site,p).toString('utf8'),files:()=>fs.readdirSync(path.join(site,'data/configuration/releases'))});
 ensure(registered.active.revision===m.configurationRevision&&registered.activeDigest===m.configurationSha256,'Manifest configuration revision differs from archived registry');
 const scope=safeRead(site,'data/acceptance-release.js').toString('utf8').match(/"(?<id>scope-[a-f0-9]{16})"/)?.groups.id;
 ensure(scope===m.sourceScope,'Manifest acceptance scope differs from package');
 const files=walkSite(site).sort(),expected=m.files.map(r=>r.path);
 ensure(json(files)===json(expected),'Payload missing or extra paths');
 // Stage 100: use the existing bounded, byte-equality content digest only
 // within this independent disk verification. Never trust a manifest digest
 // or reuse an earlier package's bytes. Non-runtime files still hash directly.
 const runtimeDigest=lifecycle.createContentDigest();
 for(const r of m.files){
  ensure(payloadPath(r.path)&&mayPublish(r.path),'Blocked payload path');
  const bytes=safeRead(site,r.path);ensure(bytes.length===r.bytes&&(r.path.startsWith('runtime/')?runtimeDigest(bytes):hash(bytes))===r.sha256,'Payload integrity mismatch: '+r.path);
 }
 const {LOCAL_POLICY,PREVIOUS_LOCAL_POLICY}=await import('../release/manifest.js');
 if([RELEASE_POLICY,LOCAL_POLICY,PREVIOUS_LOCAL_POLICY].includes(m.policyVersion))lifecycle.verifyRetention(m,safeRead(site,lifecycle.REGISTRY,256*1024));
 await attachments.open(m,p=>safeRead(site,p));
 // Build root membership once per disk verification; do not reuse the
 // payload digest memo for closure checks. Re-read every active closure.
 const runtimeGroups=lifecycle.indexRoots(m.files);
 const resources=new Set();
 const sourceScopeBytes=safeRead(site,SCOPE_FILE),bound=readPageScope(safeRead(site,'index.html').toString('utf8'))!==null;
 for(const p of m.pages){
  const html=safeRead(site,p.page).toString('utf8');ensure(currentBootstrap(html,PAGE_MAIN[p.page])===p.bootstrap,'Page points to different runtime');
  const prefix=p.bootstrap.slice(0,-PAGE_MAIN[p.page].length),members=runtimeGroups.get(prefix);
  ensure(members?.length,'Missing active runtime group: '+p.page);
  const owned=new Map(members.map(r=>[r.path.slice(prefix.length),safeRead(site,r.path)]));
  ensure(prefix.endsWith('-'+runtimeId(owned)+'/'),'Runtime content ID mismatch: '+p.page);
  const links=series.checkPage(html,series.kindFor(p.page),owned,f=>safeRead(site,f));
  for(const [,f] of series.resources(links))resources.add(f);
  verifyScopeBinding(html,m.sourceScope,owned.get(SCOPE_FILE),sourceScopeBytes,{bound,primary:p.page==='index.html'});
  if(p.page==='wdi-review.html')verifyWdiStylesheet(html,prefix,owned,safeRead(site,'wdi-review.css'));
  ensure(m.environment==='production'?!/data-release-environment="(?:preview|development)"/.test(html):html.includes('data-release-environment="'+m.environment+'"'),'Page environment marker mismatch');
 }
 ensure(json([...resources].sort())===json(expected.filter(p=>p.startsWith('series/'))),'Unexpected or missing series resource');
 for(const page of ['index.html','wdi-review.html']){
  const p=m.pages.find(p=>p.page===page),prefix=p.bootstrap.slice(0,-PAGE_MAIN[page].length),identity=safeRead(site,prefix+'data/build-environment.js').toString('utf8');
  ensure(identity.includes('const BUILD_ENVIRONMENT = '+JSON.stringify(m.environment)+';'),'Runtime environment mismatch');
  if(page==='index.html'){
   const body=safeRead(site,prefix+'data/app-configuration.js').toString('utf8');
   const match=body.match(/^const APP_CONFIGURATION = (\{[\s\S]*?\n\});$/m);ensure(match,'Invalid scoped configuration');
   const c=JSON.parse(match[1]),{runtimeConfiguration}=await import('../config/contract.js'),resolved=runtimeConfiguration(c,m.environment);
   ensure(resolved.status==='valid'&&resolved.revision===m.configurationRevision&&resolved.revisionSha256===m.configurationSha256,'Scoped configuration identity mismatch');
   const expected={schemaVersion:registered.active.schemaVersion,revision:registered.active.revision,revisionSha256:registered.activeDigest,environment:m.environment,...registered.active.profiles[m.environment]};
   ensure(canonical(c)===canonical(expected),'Scoped profile differs from registered environment');
  }
 }
 return true;
}
async function verifyPackage(dir){
 const dest=path.resolve(dir),{validateManifest,MAX_MANIFEST_BYTES}=await import('../release/manifest.js');
 ensure(fs.realpathSync(dest)===dest&&json(fs.readdirSync(dest).sort())===json(['READY','manifest.json','site']),'Incomplete or unexpected package envelope');
 const bytes=safeRead(dest,'manifest.json',MAX_MANIFEST_BYTES),m=JSON.parse(bytes.toString('utf8'));
 ensure(json(m)===bytes.toString('utf8')&&safeRead(dest,'READY',256).toString('utf8')===hash(bytes)+'\n','Manifest canonical bytes or READY mismatch');
 await validateManifest(m,{digest});await verifyPayload(dest,m);return m;
}
// One shared source preflight and full runtime history audit, then independent
// plan/write/verify for each environment. Only digest records are shared; all
// selected bytes are re-read. Final READY verification still binds each package
// to the same clean SHA, with no persisted audit or cross-batch reuse.
async function packageAll(dir){
 const {TARGETS}=await import('../release/policy.js'),base=path.resolve(dir);
 ensure(fs.existsSync(base)&&fs.realpathSync(base)===base&&fs.lstatSync(base).isDirectory(),'Batch destination must be an existing real directory');
 ensure(fs.readdirSync(base).length===0,'Batch destination must be empty');
 const targets=TARGETS.map(({id})=>({environment:id,dir:destination(path.join(base,id),id)}));
 const commit=sourceCommit({requireClean:true});
 ensure(commit,'Batch preparation requires a clean exact Git checkout');
 const checkSource=()=>ensure(sourceCommit({requireClean:true})===commit,'Batch source changed during preparation');
 preflight();checkSource();
 const files=repoFiles(),history=lifecycle.sourceInventory(root,files);
 const batchSource={files,history,records:new Map(history.records.map(r=>[r.path,r]))};
 checkSource();
 const planned=[];
 for(const t of targets){
  checkSource();
  const p=await planRelease(t.environment,{commit},batchSource);
  checkSource();
  if(planned.length)ensure(p.manifest.sourceScope===planned[0].sourceScope&&p.manifest.configurationRevision===planned[0].configurationRevision&&p.manifest.configurationSha256===planned[0].configurationSha256,'Batch source scope or configuration changed');
  planned.push(await writePackage(p,t.dir));
 }
 const packages=[];
 for(const [i,t] of targets.entries()){
  const m=await verifyPackage(t.dir);
  ensure(m.packageId===planned[i].packageId&&m.environment===t.environment&&m.sourceCommit===commit,'Batch verification differs from expected package identity');
  const storage=m.attachments?{attachmentURLs:m.attachments.length,attachmentBytes:m.attachments.reduce((n,r)=>n+r.bytes,0)}:{};
  packages.push({packageId:m.packageId,environment:m.environment,files:m.files.length,totalBytes:m.totalBytes,...storage,status:'integrity-verified-not-deployed'});
 }
 checkSource();
 ensure(fs.readdirSync(base).sort().join('\0')===targets.map(t=>t.environment).sort().join('\0'),'Unexpected batch output');
 return {sourceCommit:commit,sourceScope:planned[0].sourceScope,sourcePreflightRuns:1,status:'all-candidates-verified-not-deployed',packages};
}
async function rollbackPlan(target,current){
 const {compareManifests}=await import('../release/manifest.js');
 const a=await verifyPackage(target),b=await verifyPackage(current);ensure(a.packageId!==b.packageId,'No release difference');
 let ancestry='not-verified';if(a.sourceCommit&&b.sourceCommit){try{execFileSync('git',['merge-base','--is-ancestor',a.sourceCommit,b.sourceCommit],{cwd:root,stdio:'ignore',timeout:10000});ancestry='ancestor'}catch{ancestry='not-proven'}}
 return {...compareManifests(a,b),ancestry,instruction:'Use a new reviewed forward-recovery PR. Never reset or redeploy old formal data/runtime/configuration history.'};
}
async function packageHandler(dir,m){
 const site=path.join(path.resolve(dir),'site'),lookup=await attachments.open(m,p=>safeRead(site,p));
 const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.css':'text/css; charset=utf-8','.md':'text/plain; charset=utf-8','.csv':'text/csv; charset=utf-8','.txt':'text/plain; charset=utf-8'};
 return (req,res)=>{
  try{
   if(!['GET','HEAD'].includes(req.method)||!req.url?.startsWith('/')||req.url.startsWith('//')||/[%\\]/.test(req.url.split('?')[0])||req.url.split('?')[0].split('/').includes('..')){res.writeHead(400);res.end();return}
   const p=req.url.split('?')[0].slice(1)||'index.html',bytes=lookup(p);
   if(!bytes){res.writeHead(404);res.end();return}
   res.writeHead(200,{'Content-Type':mime[path.extname(p)]||'text/plain','Content-Length':bytes.length,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'});
   res.end(req.method==='HEAD'?undefined:bytes);
  }catch{res.writeHead(409);res.end('Package integrity check failed')}
 };
}
async function servePackage(dir){
 const m=await verifyPackage(dir),{TARGETS}=await import('../release/policy.js'),port=TARGETS.find(t=>t.id===m.environment).port;
 const server=http.createServer(await packageHandler(dir,m));
 server.on('error',e=>{console.error('Local release server unavailable: '+e.code);process.exitCode=1});
 server.listen(port,'127.0.0.1',()=>console.log('Verified '+m.environment+' package at http://127.0.0.1:'+port+'/ (local only).'));
 return server;
}
function referenceProbeTargets(plan){
 const entry=plan.manifest.pages.find(p=>p.page==='governance.html')?.bootstrap;
 ensure(typeof entry==='string'&&/^runtime\/governance-[a-f0-9]{24}\/governance\/console\.js$/.test(entry),'Missing versioned governance entry');
 const prefix=entry.slice(0,-'governance/console.js'.length),ledger='data/reference-publication-ledger.json',view='data/reference-publication.js',runtimeView=prefix+view;
 const files=['governance.html',entry,prefix+'governance/reference-view.js',ledger,view,runtimeView];
 for(const f of files)ensure(Buffer.isBuffer(plan.contents.get(f)),'Missing reference probe file: '+f);
 const bytes=plan.contents.get(view);ensure(bytes.equals(plan.contents.get(runtimeView)),'Reference runtime projection differs from canonical bytes');
 const m=bytes.toString('utf8').match(/^\/\/ Generated isolated reference projection; never a comparison or claim input\.\nconst REFERENCE_PUBLICATION = (.+);\nexport \{ REFERENCE_PUBLICATION \};\n$/);
 ensure(m,'Invalid reference projection format');
 const ref=JSON.parse(m[1]),l=JSON.parse(plan.contents.get(ledger).toString('utf8')),last=l.transactions?.at(-1);
 ensure(l.schemaVersion==='2.0.0'&&ref.schemaVersion==='2.0.0'&&Array.isArray(l.transactions)&&Array.isArray(ref.rows)&&ref.activeId===(last?.id??null)&&ref.transactions===l.transactions.length&&ref.rows.length===(last?.count??0),'Reference ledger and projection differ');
 return {files,expectedReferenceId:ref.activeId,expectedReferenceCount:ref.rows.length};
}
async function probeProduction(plan,{fetcher=fetch}={}){
 const {PRODUCTION_URL}=await import('../release/policy.js');ensure(plan.manifest.environment==='production','Only production may be probed');
 const main=plan.manifest.pages.find(p=>p.page==='index.html').bootstrap,prefix=main.slice(0,-'app/core/bootstrap.js'.length),ref=referenceProbeTargets(plan),files=['index.html','release.html','styles.css',main,prefix+'data/app-configuration.js',...ref.files];
 const review=plan.manifest.pages.find(p=>p.page==='wdi-review.html').bootstrap,reviewPrefix=review.slice(0,-'wdi-review.js'.length);
 files.push('wdi-review.html',review,reviewPrefix+'wdi-review.css',reviewPrefix+'review/simple-query.js',reviewPrefix+'review/query-chart.js',reviewPrefix+'review/trend-model.js',reviewPrefix+'review/indicator-model.js',reviewPrefix+'review/indicator-comparison.js',reviewPrefix+'review/economy-map.js',reviewPrefix+'review/economy-map-model.js',reviewPrefix+'review/economy-map-data.js');
 const checks=[];
 for(const p of files){
  const expected=plan.contents.get(p);let status='unavailable';
  try{
   const res=await fetcher(PRODUCTION_URL+p,{credentials:'omit',redirect:'error',cache:'no-store',signal:AbortSignal.timeout(10000)});
   if(res.ok&&res.body){let len=0;const h=createHash('sha256'),reader=res.body.getReader();for(;;){const part=await reader.read();if(part.done)break;len+=part.value.byteLength;if(len>expected.length){await reader.cancel();break}h.update(part.value)}status=len===expected.length&&h.digest('hex')===hash(expected)?'match':'mismatch'}
  }catch{}
  checks.push({path:p,status});
 }
 const referenceMatched=checks.filter(c=>ref.files.includes(c.path)).every(c=>c.status==='match');
 return {schemaVersion:'1.0.0',scope:plan.manifest.sourceScope,packageId:plan.manifest.packageId,checkedAt:new Date().toISOString(),status:checks.every(c=>c.status==='match')?'match':'unverified',reference:{expectedReleaseId:ref.expectedReferenceId,expectedCount:ref.expectedReferenceCount,status:referenceMatched?'match':'unverified'},checks};
}
async function main(){
 const [flag,...args]=process.argv.slice(2);
 if(flag==='--verify-package'&&args.length===1){const m=await verifyPackage(args[0]);console.log(json({packageId:m.packageId,environment:m.environment,files:m.files.length,totalBytes:m.totalBytes,status:'integrity-verified-not-deployed'}));return}
 if(flag==='--plan-rollback'&&args.length===2){console.log(json(await rollbackPlan(args[0],args[1])));return}
 if(flag==='--serve'&&args.length===1){await servePackage(args[0]);return}
 if(flag==='--verify'&&!args.length){preflight();for(const e of ['production','preview','development']){const p=await createPlan(e);console.log('Release '+e+': '+p.manifest.files.length+' files, '+p.manifest.totalBytes+' bytes, manifest verified.')}return}
 if(flag==='--package-full-compat'&&args.length===1){preflight();const p=await createPlan('production',{commit:sourceCommit({requireClean:true}),fullCompatibility:true});const m=await writePackage(p,args[0]);await verifyPackage(args[0]);console.log(json({packageId:m.packageId,environment:m.environment,files:m.files.length,totalBytes:m.totalBytes,status:'full-compatibility-candidate-not-deployed'}));return}
 if(flag==='--package-all'&&args.length===1){console.log(json(await packageAll(args[0])));return}
 if(flag==='--package'&&args.length===2){preflight();const p=await createPlan(args[0],{commit:sourceCommit({requireClean:true})});const m=await writePackage(p,args[1]);await verifyPackage(args[1]);console.log(json({packageId:m.packageId,environment:m.environment,files:m.files.length,totalBytes:m.totalBytes,status:'candidate-not-deployed'}));return}
 if(flag==='--probe-production'&&!args.length){
  if(process.env.GITHUB_ACTIONS==='true')ensure(process.env.GITHUB_REF==='refs/heads/gh-pages'&&process.env.GITHUB_EVENT_NAME==='workflow_dispatch','Production probe requires trusted manual workflow');
  preflight();execFileSync(process.execPath,['tests/retained-reference.test.js'],{cwd:root,stdio:'pipe'});const r=await probeProduction(await createPlan('production'));console.log(json(r));if(r.status!=='match')process.exitCode=1;return
 }
 throw Error('Use --verify | --package-all EMPTY_DIR | --package ENV NEW_DIR | --package-full-compat NEW_DIR | --verify-package DIR | --serve DIR | --plan-rollback TARGET_DIR CURRENT_DIR | --probe-production');
}
if(require.main===module)main().catch(e=>{console.error('Release blocked: '+e.message);process.exitCode=1});
module.exports={sourceCommit,checkLocalDocLinks,createPlan,writePackage,verifyPackage,packageAll,rollbackPlan,servePackage,packageHandler,probeProduction,referenceProbeTargets,runtimeId};
