// Hosting portability: a deterministic candidate and offline HTTP policy rehearsal, never deployment.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),{createHash}=require('node:crypto');
const {root}=require('./site-manifest'),{verifyPackage}=require('./release-management'),{parseShell}=require('./accessibility-audit');
const {binding,kindFor,isResource,resources}=require('./series-runtime');
const POLICY='hosting-portability-v1',MOUNTS=['/','/global-economy-explorer/'];
const json=x=>JSON.stringify(x,null,2)+'\n',sha=x=>createHash('sha256').update(x).digest('hex'),need=(ok,msg)=>{if(!ok)throw Error(msg)};
const MUTABLE='no-cache',IMMUTABLE='public, max-age=31536000, immutable';
const SECURITY={'X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY','Referrer-Policy':'no-referrer','Permissions-Policy':'camera=(), microphone=(), geolocation=(), payment=()','Content-Security-Policy':"frame-ancestors 'none'; object-src 'none'; base-uri 'none'; form-action 'none'"};
const MUTABLE_PATTERNS=['/','*.html','*.css','*.json','*.md','app/**','data/**','schemas/**','docs/**','examples/**','review-submissions/**'];
const headers=o=>Object.entries(o).map(([key,value])=>({key,value}));
const cache=(source,value)=>({source,headers:headers({'Cache-Control':value})});
function firebaseConfig(withSeries=true){
 // Older sealed hosting candidates bind the exact pre-series policy bytes.
 const rules=[{source:'**',headers:headers(SECURITY)},...MUTABLE_PATTERNS.map(s=>cache(s,MUTABLE)),cache('runtime/**',IMMUTABLE)];
 if(withSeries)rules.push(cache('series/**',IMMUTABLE));
 return {hosting:{public:'release/site',ignore:['firebase.json','**/.*','**/node_modules/**'],cleanUrls:false,headers:rules}};
}
// Exact supported subset of the generated globs, not a Firebase emulator or general glob parser.
function matches(pattern,p){if(pattern==='**')return true;if(pattern==='/')return p==='';if(pattern.endsWith('/**'))return p.startsWith(pattern.slice(0,-2));if(pattern.startsWith('*.'))return !p.includes('/')&&p.endsWith(pattern.slice(1));throw Error('Unsupported hosting pattern')}
function responseHeaders(p,config=firebaseConfig()){
 const result=Object.create(null);for(const rule of config.hosting.headers)if(matches(rule.source,p))for(const h of rule.headers){need(!Object.hasOwn(result,h.key),'Overlapping header rule');result[h.key]=h.value}
 return result;
}
function verifyPolicy(manifest){
 const config=firebaseConfig(manifest.files.some(f=>f.path.startsWith('series/')));need(!Object.hasOwn(config.hosting,'rewrites')&&!Object.hasOwn(config.hosting,'redirects')&&config.hosting.cleanUrls===false,'Hosting URL policy changed');
 for(const p of ['',...manifest.files.map(x=>x.path)]){const h=responseHeaders(p,config);need(h['Cache-Control']===(p.startsWith('runtime/')||isResource(p)?IMMUTABLE:MUTABLE),'Cache policy missing or inconsistent: '+p);need(Object.entries(SECURITY).every(([k,v])=>h[k]===v),'Missing security header')}
 return config;
}
function member(base,rel,max=32*1024*1024){
 const f=path.join(base,rel),st=fs.lstatSync(f);need(st.isFile()&&!st.isSymbolicLink()&&fs.realpathSync(f)===f&&st.size<=max,'Unsafe candidate file');return fs.readFileSync(f);
}
function destination(dir){
 const dest=path.resolve(dir),parent=path.dirname(dest);
 need(fs.existsSync(parent)&&fs.realpathSync(parent)===parent,'Candidate parent must exist and be real');
 need((dest!==root&&!dest.startsWith(root+path.sep))||dest===path.join(root,'hosting-output','firebase-candidate'),'Use a new outside-repo directory or exact ignored candidate path');
 need(!fs.existsSync(dest),'Candidate directory already exists');return dest;
}
function hostingManifest(m,config){return {schemaVersion:'1.0.0',kind:'firebase-hosting-candidate',policyVersion:POLICY,environment:m.environment,sourceCommit:m.sourceCommit,sourceScope:m.sourceScope,packageId:m.packageId,payloadSha256:m.payloadSha256,files:m.files.length,totalBytes:m.totalBytes,configSha256:sha(json(config)),status:'candidate-not-deployed'};}
async function prepare(input,output){
 const m=await verifyPackage(input);need(m.environment==='production','Only verified production package is a hosting candidate');const config=verifyPolicy(m),dest=destination(output),source=path.resolve(input);
 need(!dest.startsWith(source+path.sep)&&!source.startsWith(dest+path.sep),'Candidate must be separate from the input package');
 fs.mkdirSync(dest);fs.cpSync(path.resolve(input),path.join(dest,'release'),{recursive:true,errorOnExist:true,force:false});
 const copied=await verifyPackage(path.join(dest,'release'));need(copied.packageId===m.packageId,'Copied release differs');
 fs.writeFileSync(path.join(dest,'firebase.json'),json(config),{flag:'wx'});
 const body=json(hostingManifest(m,config));fs.writeFileSync(path.join(dest,'hosting-manifest.json'),body,{flag:'wx'});
 fs.writeFileSync(path.join(dest,'READY'),sha(body)+'\n',{flag:'wx'});
 // Reopen the complete written envelope after READY. Bind the independently
 // verified copy to the exact package originally accepted.
 const candidate=await verifyCandidate(dest);
 need(candidate.manifest.packageId===m.packageId,'Copied release differs');
 return candidate;
}
async function verifyCandidate(dir){
 const base=path.resolve(dir);need(fs.realpathSync(base)===base&&json(fs.readdirSync(base).sort())===json(['READY','firebase.json','hosting-manifest.json','release']),'Invalid hosting envelope');
 const m=await verifyPackage(path.join(base,'release'));need(m.environment==='production','Non-production release rejected');
 const config=verifyPolicy(m),body=hostingManifest(m,config);
 need(member(base,'firebase.json',256*1024).toString()===json(config),'Firebase configuration differs from fixed policy');
 need(member(base,'hosting-manifest.json',256*1024).toString()===json(body)&&member(base,'READY',128).toString()===sha(json(body))+'\n','Hosting manifest/READY mismatch');return {base,manifest:m,config,body};
}
function shellTargets(manifest,read,mount){
 const known=new Map(manifest.files.map(f=>[f.path,f])),targets=new Set(['',...manifest.pages.map(p=>p.page)]);let references=0,externalAnchors=0;
 for(const {page} of manifest.pages){
  const html=read(page);
  for(const [,resource] of resources(binding(html,kindFor(page)))){
   const record=known.get(resource);
   need(record&&isResource(resource)&&resource==='series/'+record.sha256+'.json','Missing or invalid series resource');
   const u=new URL(resource,'http://127.0.0.1'+mount+page);
   need(u.pathname===mount+resource,'Series URL escaped deployment mount');
   targets.add(resource);references++;
  }
  for(const n of parseShell(html)){
   need(n.name!=='base'&&!Object.hasOwn(n.attr,'srcset'),'Unsupported shell URL behavior');
   for(const k of ['href','src',...(n.name==='script'&&n.attr.type==='application/x-gese-archive'?['data-src']:[])]){
    if(!Object.hasOwn(n.attr,k))continue;const s=n.attr[k];references++;
    if(k==='href'&&n.name==='a'&&s.startsWith('https://')){externalAnchors++;continue}
    if(s.startsWith('#')&&k==='href'&&n.name==='a')continue;
    need(s&&/^[A-Za-z0-9_.\/-]+(?:\?[^#]*)?(?:#.*)?$/.test(s)&&!s.startsWith('/')&&!s.includes('\\')&&!s.includes('//'),'Nonrelative or unsupported shell URL');
    const u=new URL(s,'http://127.0.0.1'+mount+page);
    need(u.origin==='http://127.0.0.1'&&u.pathname.startsWith(mount),'URL escaped deployment mount');
    const rel=u.pathname.slice(mount.length);need(known.has(rel),'Missing local shell resource: '+rel);targets.add(rel+u.search);
   }
  }
 }
 return {targets:[...targets].sort(),references,externalAnchors};
}
const MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.css':'text/css; charset=utf-8','.md':'text/plain; charset=utf-8','.csv':'text/csv; charset=utf-8','.txt':'text/plain; charset=utf-8'};
async function serveCandidate(candidate,mount){
 need(MOUNTS.includes(mount),'Unsupported mount');const {base,manifest,config}=candidate,inventory=new Map(manifest.files.map(f=>[f.path,f])),site=path.join(base,'release','site');
 const server=http.createServer((req,res)=>{
  const raw=(req.url||'').split('?')[0];
  if(req.method!=='GET'){res.writeHead(405,{'Cache-Control':'no-store'}).end();return}
  const rel=raw.startsWith(mount)?raw.slice(mount.length):null,p=rel===''?'index.html':rel;
  if(!inventory.has(p)){res.writeHead(404,{'Cache-Control':'no-store','Content-Type':'text/plain; charset=utf-8'}).end('Not found');return}
  try{const b=member(site,p),record=inventory.get(p);need(b.length===record.bytes&&sha(b)===record.sha256,'Candidate mutated');const h=responseHeaders(rel,config);res.writeHead(200,{'Content-Type':MIME[path.extname(p)],...h});res.end(b)}catch{res.writeHead(500,{'Cache-Control':'no-store'}).end()}
 });
 await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve)});
 return {origin:'http://127.0.0.1:'+server.address().port,close:()=>new Promise(resolve=>{server.closeAllConnections();server.close(resolve)})};
}
async function rehearseVerified(c){
 // Private helper: c must come from a fresh, complete verifyCandidate pass
 // in this invocation. The server still hashes every actual HTTP payload.
 const site=path.join(c.base,'release','site'),inventory=new Map(c.manifest.files.map(x=>[x.path,x])),results=[];
 for(const mount of MOUNTS){
  const plan=shellTargets(c.manifest,p=>member(site,p).toString('utf8'),mount),server=await serveCandidate(c,mount);
  let requests=0,bytesChecked=0;
  const req=async(p,method='GET')=>{requests++;return fetch(server.origin+mount+p,{method,redirect:'manual',signal:AbortSignal.timeout(7000)})};
  try{
   for(const target of plan.targets){
    const rel=target.split('?')[0],file=rel||'index.html',record=inventory.get(file),r=await req(target),b=Buffer.from(await r.arrayBuffer()),h=responseHeaders(rel,c.config);
    need(r.status===200&&b.length===record.bytes&&sha(b)===record.sha256,'Local HTTP byte mismatch: '+file);
    need(r.headers.get('content-type')===MIME[path.extname(file)]&&Object.entries(h).every(([k,v])=>r.headers.get(k)===v),'Local HTTP header mismatch: '+file);bytesChecked+=b.length;
   }
   for(const f of ['firebase.json','hosting-manifest.json','manifest.json','READY','.git/config','scripts/release-management.js','unknown-route','runtime/missing.js','index.html/missing','%2e%2e%2fREADY']){
    const r=await req(f);need(r.status===404,'Unexpected route or envelope exposure: '+f);await r.arrayBuffer();
   }
   const post=await req('index.html','POST');need(post.status===405,'Unexpected POST acceptance');await post.arrayBuffer();
   results.push({mount,pages:c.manifest.pages.length,staticReferences:plan.references,externalAnchorsNotFetched:plan.externalAnchors,verifiedHttpTargets:plan.targets.length,negativeRequests:11,requests,bytesChecked,status:'pass'});
  }finally{await server.close()}
 }
 const report={...c.body,kind:'hosting-readiness-assessment',coverage:'local-http-policy-rehearsal-not-provider-emulator',providerVerification:'not-run',deployment:'not-performed',mounts:results,status:'pass'};
 return {...report,reportSha256:sha(JSON.stringify(report))};
}
async function rehearse(dir){return rehearseVerified(await verifyCandidate(dir));}
async function prepareAndRehearse(input,output){
 // prepare verifies the source, checks the copy before READY, and independently
 // reopens the finished candidate. Use that final disk verification immediately
 // for the same two-mount HTTP rehearsal, not two additional full passes.
 return rehearseVerified(await prepare(input,output));
}
async function main(){
 const [op,...args]=process.argv.slice(2);let result;
 if(op==='--prepare-and-rehearse'&&args.length===2)result=await prepareAndRehearse(...args);
 else if(op==='--prepare'&&args.length===2)result=(await prepare(...args)).body;
 else if(op==='--verify'&&args.length===1)result=(await verifyCandidate(args[0])).body;
 else if(op==='--rehearse'&&args.length===1)result=await rehearse(args[0]);
 else throw Error('Use --prepare-and-rehearse VERIFIED_PRODUCTION NEW_DIR | --prepare VERIFIED_PRODUCTION NEW_DIR | --verify DIR | --rehearse DIR');
 console.log(json(result));
}
if(require.main===module)main().catch(e=>{console.error('Hosting preparation rejected: '+e.message);process.exitCode=1});
module.exports={firebaseConfig,responseHeaders,verifyPolicy,prepare,verifyCandidate,shellTargets,serveCandidate,rehearse,prepareAndRehearse,MOUNTS};
