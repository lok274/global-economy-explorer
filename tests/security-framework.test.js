const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{execFileSync}=require('node:child_process'),{webcrypto}=require('node:crypto');
const {root,read,reachableModuleGraph,htmlEntries}=require('../scripts/site-manifest'),s=require('../scripts/security-framework'),c=require('../scripts/security/classification'),access=require('../scripts/security/access'),{credentialSignals,assertPublicText}=require('../scripts/security/credential-check'),backup=require('../scripts/security/backup');
(async()=>{
 let n=0;const eq=(a,b)=>{assert.deepEqual(a,b);n++},ok=x=>{assert.ok(x);n++},throws=(f,p)=>{assert.throws(f,p);n++};
 // Construct non-real fixture strings only at runtime; no complete credential-shaped literal in tracked files.
 const fake='gh'+'p_'+'A'.repeat(36),fakePem='-----'+'BEGIN '+'PRIVATE KEY'+'-----';
 eq(credentialSignals(fake),['github-token']);eq(credentialSignals(fakePem),['private-key-marker']);eq(credentialSignals('AK'+'IA'+'Z'.repeat(16)),['aws-access-key']);
 eq(credentialSignals('ordinary WDI Source record'),[]);throws(()=>assertPublicText(fake),/Public content/);
 eq(c.classify('data/imports/wdi-core-001/manifest.json'),'public-staging');eq(c.classify('data/publication-ledger.json'),'public-formal');eq(c.classify('review-submissions/sample.json'),'public-review');eq(c.classify('data/partitions/teaching/overview.js'),'public-teaching');eq(c.classify('data/security-index.js'),'public-operations');eq(c.classify('examples/evidence-bundle.synthetic.json'),'public-teaching');ok(!c.mayPublish('examples/unreviewed.json'));
 for(const file of ['private/notes.md','.env.production','scripts/.env','credentials.json','test.pem','data/unknown.json','test.bundle','../../secret','data//catalog.js','data/../data/catalog.js'])ok(!c.mayPublish(file));
 for(const p of ['write','maintain','admin'])ok(access.isReviewerPermission(p));for(const p of ['maintain','admin'])ok(access.isAuthorizerPermission(p));
 for(const p of [undefined,null,'read','triage','owner','WRITE','__proto__',{},'write']){if(p!=='write')ok(!access.isReviewerPermission(p));ok(!access.isAuthorizerPermission(p))}
 ok(!fs.existsSync(path.join(root,'scripts/review/github-attestation.js')));ok(!require('../scripts/publication/pipeline').authorize);
 eq(s.checkPages(),[]);eq(s.checkWorkflows().findings,[]);eq(s.checkWorkflows().files,3);
 for(const page of s.PAGES){const policy=s.csp(page);ok(policy.includes("script-src 'self';"));ok(!policy.includes("script-src 'self' 'unsafe-inline'"));ok(policy.includes("object-src 'none'"));ok(policy.includes("form-action 'none'"));eq(policy.includes('https://api.github.com'),page==='monitoring.html');eq(policy.includes('https://api.worldbank.org'),page==='wdi-review.html');ok(read(page).includes(policy))}
 const proj=s.build();
 for(const [p,text] of Object.entries(proj.files))eq(read(p),text);
 ok(!proj.inventory.records.some(r=>r.path.includes('security-integrity')||r.path==='data/acceptance-release.js'||r.path==='data/acceptance-reviews.js'));ok(proj.inventory.records.some(r=>r.path==='data/publication-ledger.json'));ok(proj.inventory.records.some(r=>r.path.startsWith('data/imports/')));
 eq(s.immutableChanges('A\truntime/a.js\nM\tdata/catalog.js\nM\tdata/imports/wdi-core-001/manifest.json\nD\treview-submissions/a.json\nM\tdata/monitoring/coverage-anchor.json').map(x=>x.status),['M','D','M']);
 ok(!s.isImmutable('review-submissions/README.md'));ok(s.isImmutable('data/governance/releases/release-x.json'));
 const graph=reachableModuleGraph('security/console.js');ok(!graph.some(f=>/partitions\/(teaching|published)|evidence-registry|official-observations|wdi-core-staging|\/imports\//.test(f)));
 ok(!reachableModuleGraph('app/core/bootstrap.js').some(f=>f.startsWith('security/')||f.includes('security-index')));
 eq(htmlEntries(read('security.html'))[0].file,'security/console.js');
 const {SECURITY_INDEX}=await import('../security/current-index.js'),{SECURITY_INTEGRITY}=await import('../data/security-integrity.js');
 const {verifyInventory,verifyRecord}=await import('../security/integrity.js');
 const {SECURITY_INDEX:baseline}=await import('../data/security-index.js'),{INTEGRITY_SUMMARY}=await import('../security/integrity-summary.js');
 eq(SECURITY_INDEX.integrity,INTEGRITY_SUMMARY);eq(SECURITY_INDEX,JSON.parse(JSON.stringify(proj.index)));
 const {integrity:baseMetrics,...basePolicy}=baseline,{integrity:liveMetrics,...livePolicy}=SECURITY_INDEX;
 eq(livePolicy,(await import("../security/review-retirement.js")).retiredReviewPolicy(basePolicy));eq(Object.keys(INTEGRITY_SUMMARY).sort(),['bytes','groups','manifestSha256','total']);
 ok(!Object.hasOwn(proj.files,'data/security-index.js'));ok(Object.hasOwn(proj.files,'security/integrity-summary.js'));
 const records=await verifyInventory(SECURITY_INTEGRITY,SECURITY_INDEX,{digest:webcrypto.subtle});eq(records.length,SECURITY_INDEX.integrity.total);
 await assert.rejects(()=>verifyInventory({...SECURITY_INTEGRITY,records:SECURITY_INTEGRITY.records.map((r,i)=>i? r:{...r,path:'data/../other.js'})},SECURITY_INDEX,{digest:webcrypto.subtle}),/不合法/);n++;
 await assert.rejects(()=>verifyInventory(SECURITY_INTEGRITY,{...SECURITY_INDEX,integrity:{...SECURITY_INDEX.integrity,manifestSha256:'0'.repeat(64)}},{digest:webcrypto.subtle}),/SHA-256/);n++;
 const record=records.find(r=>r.path==='data/publication-ledger.json'),raw=fs.readFileSync(path.join(root,record.path));
 const base='https://example.org/project/',opt={base,digest:webcrypto.subtle,fetcher:async(url,opts)=>{eq(url,base+record.path);eq(opts.credentials,'omit');eq(opts.redirect,'error');return new Response(raw)}};
 eq((await verifyRecord(record,opt)).status,'pass');
 const changed=Buffer.from(raw);changed[0]^=1;
 eq((await verifyRecord(record,{...opt,fetcher:async()=>new Response(changed)})).status,'fail');
 eq((await verifyRecord(record,{...opt,fetcher:async()=>new Response(Buffer.concat([raw,Buffer.from('x')]))})).status,'fail');
 eq((await verifyRecord(record,{...opt,fetcher:async()=>new Response('',{status:404})})).status,'fail');
 eq((await verifyRecord(record,{...opt,fetcher:async()=>{throw Error('offline')}})).status,'unknown');
 eq((await verifyRecord({...record,path:'data/../outside.json'},opt)).status,'unknown');
 const temp=fs.mkdtempSync(path.join(os.tmpdir(),'gese-sec-test-'));
 try{
  const dir=path.join(temp,'scan');fs.mkdirSync(dir);fs.writeFileSync(path.join(dir,'README.md'),'normal');fs.writeFileSync(path.join(dir,'agent.md'),fake);
  fs.writeFileSync(path.join(dir,'.env'),'not a real credential');fs.writeFileSync(path.join(dir,'unexpected.json'),'{}');
  const r=s.scanPublicTree({base:dir,files:['README.md','agent.md','.env','unexpected.json']});
  eq(r.findings.map(x=>x.rule).sort(),['github-token','private-never-commit','unclassified'].sort());ok(!JSON.stringify(r).includes(fake));
  const fakePath='docs/'+fake+'.md';const a=s.scanPublicTree({base:dir,files:[fakePath]});eq(a.findings[0].file,'(redacted credential-shaped path)');ok(!JSON.stringify(a).includes(fake));
  const repo=path.join(temp,'repo');fs.mkdirSync(repo);
  const git=(...args)=>execFileSync('git',args,{cwd:repo,encoding:'utf8',stdio:['ignore','pipe','pipe']}).trim();
  git('init','-b','gh-pages');git('config','user.email','fixture@example.invalid');git('config','user.name','Security fixture');
  fs.mkdirSync(path.join(repo,'runtime'));fs.writeFileSync(path.join(repo,'runtime','old.js'),'// fixture');
  fs.writeFileSync(path.join(repo,'README.md'),'synthetic fixture, no production data');git('add','.');git('commit','-m','fixture base');const prior=git('rev-parse','HEAD');
  fs.writeFileSync(path.join(repo,'runtime','new.js'),'// new');git('add','.');git('commit','-m','append fixture');
  eq(s.verifyHistory(prior,{base:repo}),true);
  fs.writeFileSync(path.join(repo,'runtime','old.js'),'// changed');git('add','.');git('commit','-m','rewrite fixture');
  throws(()=>s.verifyHistory(prior,{base:repo}),/Immutable history violation/);
  const dest=path.join(temp,'private-bundle'),info=backup.create(repo,dest);eq(info.commit,git('rev-parse','HEAD'));eq(backup.verify(dest).commit,info.commit);
  throws(()=>backup.create(repo,dest),/new and outside/);throws(()=>backup.create(repo,path.join(repo,'unsafe')),/new and outside/);
  const restore=path.join(temp,'isolated');eq(backup.restore(repo,dest,restore).commit,info.commit);eq(execFileSync('git',['rev-parse','HEAD'],{cwd:restore,encoding:'utf8'}).trim(),info.commit);eq(execFileSync('git',['remote'],{cwd:restore,encoding:'utf8'}).trim(),'');
  fs.appendFileSync(path.join(dest,'gh-pages.bundle'),'damaged');throws(()=>backup.verify(dest),/mismatch/);
 }finally{fs.rmSync(temp,{recursive:true,force:true})}
 eq(s.scanPublicTree().findings,[]);
 console.log('Security framework: '+n+' checks passed (synthetic Git backup/restore; no production permission or secret audit claim).');
})().catch(e=>{console.error(e.message);process.exitCode=1});
