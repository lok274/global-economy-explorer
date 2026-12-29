const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{createHash}=require('node:crypto');
// Observe actual full-package validation calls without adding injectable
// validation bypasses to the production CLI. Keep the real verifier in use.
const release=require('../scripts/release-management'),{createPlan,writePackage,verifyPackage}=release;
const reads=[];let beforeRead=()=>{},afterRead=()=>{};
release.verifyPackage=async dir=>{
 const target=path.resolve(dir);
 reads.push({target,hostingReady:fs.existsSync(path.join(path.dirname(target),'READY'))});
 beforeRead(target);
 const m=await verifyPackage(dir);
 afterRead(target);
 return m;
};
let host;
try{host=require('../scripts/hosting-readiness')}finally{release.verifyPackage=verifyPackage}
const {firebaseConfig,responseHeaders,verifyPolicy,prepare,verifyCandidate,shellTargets,rehearse,prepareAndRehearse,MOUNTS}=host,{classify}=require('../scripts/security/classification'),{root}=require('../scripts/site-manifest');
(async()=>{
 let n=0;const eq=(x,y)=>{assert.deepEqual(x,y);n++},ok=x=>{assert.ok(x);n++},reject=async(fn,re)=>{await assert.rejects(fn,re);n++},throws=(fn,re)=>{assert.throws(fn,re);n++},sha=x=>createHash('sha256').update(x).digest('hex');
 const config=firebaseConfig();eq(config.hosting.public,'release/site');eq(config.hosting.cleanUrls,false);ok(!('rewrites' in config.hosting));ok(!('redirects' in config.hosting));ok(!('site' in config.hosting));ok(!('target' in config.hosting));ok(!('functions' in config));eq(responseHeaders('')['Cache-Control'],'no-cache');eq(responseHeaders('index.html')['Cache-Control'],'no-cache');eq(responseHeaders('data/example.js')['Cache-Control'],'no-cache');eq(responseHeaders('runtime/asset-x/app.js')['Cache-Control'],'public, max-age=31536000, immutable');eq(responseHeaders('index.html')['X-Frame-Options'],'DENY');ok(responseHeaders('index.html')['Content-Security-Policy'].includes("frame-ancestors 'none'"));throws(()=>verifyPolicy({files:[{path:'unreviewed.exe'}]}),/Cache policy/);
 const m={pages:[{page:'index.html'}],files:[{path:'index.html'},{path:'styles.css'},{path:'runtime/a/main.js'}]},html='<main><a href="#main">Skip</a><a href="https://github.com/lok274/global-economy-explorer">Reference</a><link href="./styles.css?v=1"><script src="./runtime/a/main.js"></script></main>';
 const targets=shellTargets(m,()=>html,'/');eq(targets,shellTargets(m,()=>html,'/global-economy-explorer/'));eq(targets.targets,['','index.html','runtime/a/main.js','styles.css?v=1']);eq(targets.references,4);eq(targets.externalAnchors,1);
 eq(verifyPolicy(m).hosting.headers,config.hosting.headers.filter(rule=>rule.source!=='series/**'));
 for(const s of ['/styles.css','../styles.css','//example.com/styles.css','https://example.com/x.js','./unknown.js'])throws(()=>shellTargets(m,()=>html.replace('./runtime/a/main.js',s),'/global-economy-explorer/'),/Nonrelative|escaped|Missing/);
 throws(()=>shellTargets(m,()=>'<base href="/">'+html,'/'),/Unsupported/);
 const {payloadPath}=await import('../release/policy.js');for(const p of ['hosting-output/firebase-candidate/firebase.json','docs/hosting-manifest.json','docs/hosting-assessment-test.json','data/firebase.json','.firebaserc','.firebase/cache']){eq(classify(p),'private-never-commit');ok(!payloadPath(p))}
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'gese-hosting-')),prod=path.join(tmp,'production'),preview=path.join(tmp,'preview'),dest=path.join(tmp,'candidate');
 try{
  const source=await writePackage(await createPlan('production',{commit:null}),prod),pre=await writePackage(await createPlan('preview',{commit:null}),preview);
  const series=source.files.filter(f=>f.path.startsWith('series/'));
  ok(series.length>0);
  const readPage=p=>fs.readFileSync(path.join(prod,'site',p),'utf8');
  for(const mount of MOUNTS){
   const plan=shellTargets(source,readPage,mount);
   eq(plan.targets.filter(p=>p.startsWith('series/')),series.map(f=>f.path));
   for(const f of series)eq(responseHeaders(f.path)['Cache-Control'],'public, max-age=31536000, immutable');
   throws(()=>shellTargets({...source,files:source.files.filter(f=>f!==series[0])},readPage,mount),/series resource/);
  }
  throws(()=>verifyPolicy({files:[{path:'series/latest.json'}]}),/Cache policy/);
  eq(pre.environment,'preview');await reject(()=>prepare(preview,dest),/Only verified production/);
  await reject(()=>prepare(prod,path.join(prod,'inside')),/separate/);
  await reject(()=>prepare(prod,path.join(root,'not-an-output')),/outside-repo/);
  const c=await prepare(prod,dest);eq(c.body.packageId,source.packageId);eq(c.body.files,source.files.length);eq(c.body.status,'candidate-not-deployed');eq(c.config,config);await reject(()=>prepare(prod,dest),/already exists/);
  const report=await rehearse(dest);const {reportSha256,...body}=report;eq(reportSha256,sha(JSON.stringify(body)));eq(report.providerVerification,'not-run');eq(report.deployment,'not-performed');eq(report.mounts.map(x=>x.mount),MOUNTS);ok(report.mounts.every(x=>x.pages===source.pages.length&&x.negativeRequests===11&&x.requests===x.verifiedHttpTargets+11&&x.status==='pass'));
  // Stage 80 routine: verify input, copy before READY, and fully reopened
  // candidate after READY. Then execute exactly the same two HTTP mounts.
  const batch=path.join(tmp,'batch'),batchRelease=path.join(batch,'release');
  reads.length=0;
  const batchReport=await prepareAndRehearse(prod,batch);
  eq(reads,[{target:prod,hostingReady:false},{target:batchRelease,hostingReady:false},{target:batchRelease,hostingReady:true}]);
  eq(batchReport,report);
  for(const name of ['firebase.json','hosting-manifest.json','READY'])eq(fs.readFileSync(path.join(batch,name)),fs.readFileSync(path.join(dest,name)));
  await reject(()=>prepareAndRehearse(prod,batch),/already exists/);
  eq(fs.readFileSync(path.join(batch,'READY')),fs.readFileSync(path.join(dest,'READY')));
  const blocked=path.join(tmp,'blocked-preview');
  await reject(()=>prepareAndRehearse(preview,blocked),/Only verified production/);ok(!fs.existsSync(blocked));
  // A corrupt source must fail before making a candidate. Never touch tracked source.
  const sourcePage=path.join(prod,'site','index.html'),sourceBytes=fs.readFileSync(sourcePage),badSource=path.join(tmp,'bad-source');
  fs.appendFileSync(sourcePage,' ');
  try{await reject(()=>prepareAndRehearse(prod,badSource),/integrity mismatch/);ok(!fs.existsSync(badSource))}
  finally{fs.writeFileSync(sourcePage,sourceBytes)}
  // Corrupt the isolated copy BEFORE its verification; READY must not be written.
  const badCopy=path.join(tmp,'bad-copy');
  beforeRead=target=>{if(target===path.join(badCopy,'release'))fs.appendFileSync(path.join(target,'site','index.html'),' ')};
  try{await reject(()=>prepareAndRehearse(prod,badCopy),/integrity mismatch/);ok(!fs.existsSync(path.join(badCopy,'READY')))}
  finally{beforeRead=()=>{}}
  // Corrupt the finished hosting metadata at the independent envelope reopen.
  const badEnvelope=path.join(tmp,'bad-envelope');
  beforeRead=target=>{if(target===path.join(badEnvelope,'release')&&fs.existsSync(path.join(badEnvelope,'READY')))fs.writeFileSync(path.join(badEnvelope,'firebase.json'),'{}')};
  try{await reject(()=>prepareAndRehearse(prod,badEnvelope),/Firebase configuration/)}
  finally{beforeRead=()=>{}}
  // A payload changed AFTER the final package read still fails at real HTTP.
  const badHttp=path.join(tmp,'bad-http');
  afterRead=target=>{if(target===path.join(badHttp,'release')&&fs.existsSync(path.join(badHttp,'READY')))fs.appendFileSync(path.join(target,'site','index.html'),' ')};
  try{await reject(()=>prepareAndRehearse(prod,badHttp),/Local HTTP byte mismatch/)}
  finally{afterRead=()=>{}}
  eq((await verifyPackage(prod)).packageId,source.packageId);eq(fs.readFileSync(sourcePage),sourceBytes);
  const cfg=path.join(dest,'firebase.json'),old=fs.readFileSync(cfg);fs.writeFileSync(cfg,JSON.stringify({...config,hosting:{...config.hosting,public:'.'}}));await reject(()=>verifyCandidate(dest),/Firebase configuration/);fs.writeFileSync(cfg,old);
  const ready=path.join(dest,'READY'),r=fs.readFileSync(ready);fs.writeFileSync(ready,'bad');await reject(()=>verifyCandidate(dest),/READY/);fs.writeFileSync(ready,r);
  const extra=path.join(dest,'.firebaserc');fs.writeFileSync(extra,'{}');await reject(()=>verifyCandidate(dest),/envelope/);fs.unlinkSync(extra);
  const payload=path.join(dest,'release','site','index.html'),h=fs.readFileSync(payload);fs.appendFileSync(payload,'tamper');await reject(()=>verifyCandidate(dest),/integrity mismatch/);fs.writeFileSync(payload,h);
  const leak=path.join(dest,'release','site','secret.json');fs.writeFileSync(leak,'{}');await reject(()=>verifyCandidate(dest),/missing or extra/);fs.unlinkSync(leak);
  eq((await verifyCandidate(dest)).manifest.packageId,source.packageId);
 }finally{fs.rmSync(tmp,{recursive:true,force:true})}
 console.log('Hosting readiness: '+n+' checks passed; exact release copy, isolated Firebase configuration, two-mount HTTP tests, 404s, header policy and tamper rejection. Stage 80: 3 full package verification calls, identical batch report, rejected corrupted source/copy/envelope and post-verification HTTP mutation. No provider deployment.');
})().catch(e=>{console.error(e);process.exitCode=1});
