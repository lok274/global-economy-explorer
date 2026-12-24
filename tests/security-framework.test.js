const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{execFileSync}=require('node:child_process'),{webcrypto}=require('node:crypto');
const {root,read,reachableModuleGraph,htmlEntries}=require('../scripts/site-manifest'),s=require('../scripts/security-framework'),c=require('../scripts/security/classification'),access=require('../scripts/security/access'),{credentialSignals,assertPublicText,createPublicTextScanner}=require('../scripts/security/credential-check'),backup=require('../scripts/security/backup');
(async()=>{
 let n=0;const eq=(a,b)=>{assert.deepEqual(a,b);n++},ok=x=>{assert.ok(x);n++},throws=(f,p)=>{assert.throws(f,p);n++};
 // Construct non-real fixture strings only at runtime; no complete credential-shaped literal in tracked files.
 const fake='gh'+'p_'+'A'.repeat(36),fakePem='-----'+'BEGIN '+'PRIVATE KEY'+'-----';
 eq(credentialSignals(fake),['github-token']);eq(credentialSignals(fakePem),['private-key-marker']);eq(credentialSignals('AK'+'IA'+'Z'.repeat(16)),['aws-access-key']);
 eq(credentialSignals('ordinary WDI Source record'),[]);throws(()=>assertPublicText(fake),/Public content/);
 // Stage 95: a memo hit demands exact clean bytes, never size alone.
 const scanner=createPublicTextScanner(),clean=Buffer.from('x'.repeat(fake.length)),bad=Buffer.from(fake);
 eq(scanner(clean,true),{text:clean.toString(),rules:[],reused:false});
 eq(scanner(Buffer.from(clean),true),{text:null,rules:[],reused:true});
 eq(scanner(clean),{text:clean.toString(),rules:[],reused:false}); // Non-runtime paths always get text.
 eq(scanner(bad,true).rules,['github-token']);eq(scanner(bad,true).reused,false);
 const mutable=Buffer.from(clean);bad.copy(mutable);eq(scanner(mutable,true).rules,['github-token']);
 eq(scanner(clean,true).reused,true);eq(createPublicTextScanner()(clean,true).reused,false);
 const owned=Buffer.from('safe text'),fresh=createPublicTextScanner();
 eq(fresh(owned,true).reused,false);owned.fill(0);throws(()=>fresh(owned,true),/binary/);
 eq(fresh(Buffer.from('safe text'),true).reused,true);
 for(const invalid of [Buffer.from([0xff]),Buffer.from([0xc0,0x80]),Buffer.from([0]),Buffer.alloc(32*1024*1024+1),null,new Uint8Array([97])]){
  throws(()=>scanner(invalid,true),/invalid|encoded|UTF-8|binary/);throws(()=>scanner(invalid,true),/invalid|encoded|UTF-8|binary/);
 }
 eq(scanner(Buffer.from('\ufeffnormal'),true).text,'normal');eq(scanner(Buffer.from('普通資料'),true).text,'普通資料');
 const bucket=createPublicTextScanner();
 for(let i=0;i<128;i++)eq(bucket(Buffer.from(String(i).padStart(4,'0')),true).reused,false);
 eq(bucket(Buffer.from('0128'),true).reused,false);eq(bucket(Buffer.from('0128'),true).reused,false);eq(bucket(Buffer.from('0000'),true).reused,true);
 const groups=createPublicTextScanner();
 for(let i=0;i<1024;i++)groups(Buffer.from(String(i%64).padStart(4,'0')+'a'.repeat(1+Math.floor(i/64))),true);
 const overflow=Buffer.from('9999aaaa');eq(groups(overflow,true).reused,false);eq(groups(overflow,true).reused,false);
 eq(groups(Buffer.from('0000a'),true).reused,true);
 const large=createPublicTextScanner(),big1=Buffer.alloc(600*1024,97),big2=Buffer.alloc(600*1024,98);
 eq(large(big1,true).reused,false);eq(large(big2,true).reused,false);eq(large(big2,true).reused,false);eq(large(big1,true).reused,true);
 const huge=Buffer.alloc(1024*1024+1,97);eq(large(huge,true).reused,false);eq(large(huge,true).reused,false);
 const total=createPublicTextScanner();
 for(let i=0;i<16;i++)eq(total(Buffer.alloc(1024*1024-i,97),true).reused,false);
 const byteOverflow=Buffer.alloc(1024*1024-16,97);eq(total(byteOverflow,true).reused,false);eq(total(byteOverflow,true).reused,false);
 eq(total(Buffer.alloc(1024*1024,97),true).reused,true);
 eq(c.classify('data/imports/wdi-core-001/manifest.json'),'public-staging');eq(c.classify('data/publication-ledger.json'),'public-formal');eq(c.classify('review-submissions/sample.json'),'public-review');eq(c.classify('data/partitions/teaching/overview.js'),'public-teaching');eq(c.classify('data/security-index.js'),'public-operations');eq(c.classify('examples/evidence-bundle.synthetic.json'),'public-teaching');ok(!c.mayPublish('examples/unreviewed.json'));
 for(const file of ['private/notes.md','.env.production','scripts/.env','credentials.json','test.pem','data/unknown.json','test.bundle','../../secret','data//catalog.js','data/../data/catalog.js'])ok(!c.mayPublish(file));
 for(const p of ['write','maintain','admin'])ok(access.isReviewerPermission(p));for(const p of ['maintain','admin'])ok(access.isAuthorizerPermission(p));
 for(const p of [undefined,null,'read','triage','owner','WRITE','__proto__',{},'write']){if(p!=='write')ok(!access.isReviewerPermission(p));ok(!access.isAuthorizerPermission(p))}
 ok(!fs.existsSync(path.join(root,'scripts/review/github-attestation.js')));ok(!require('../scripts/publication/pipeline').authorize);
 eq(s.checkPages(),[]);eq(s.checkWorkflows().findings,[]);eq(s.checkWorkflows().files,4);
 const workflow='.github/workflows/wdi-pages.yml';
 ok(s.checkWorkflows([workflow],name=>read(name).replace('pages: write','contents: write')).findings.some(item=>item.rule==='pages-deploy-job-not-bounded'));
 ok(s.checkWorkflows([workflow],name=>read(name).replace("github.event.workflow_run.event == 'push'","github.event.workflow_run.event == 'pull_request'")).findings.some(item=>item.rule==='pages-source-not-trusted'));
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
 eq(livePolicy,(await import("../security/review-retirement.js")).snapshotPagesPolicy(basePolicy));eq(Object.keys(INTEGRITY_SUMMARY).sort(),['bytes','groups','manifestSha256','total']);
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
  // Same bytes under a review/ledger identity still receive their original
  // JSON and base64 semantic checks, not just the runtime body scan.
  const packet={events:[{note:fake}]},escaped=Buffer.from(JSON.stringify(packet).replace(fake,'\\u0067'+fake.slice(1)));
  const ledger=Buffer.from(JSON.stringify({transactions:[{packetBase64:Buffer.from(JSON.stringify(packet)).toString('base64')}]}));
  const bodyMap=new Map([
   ['runtime/a.js',clean],['runtime/b.js',Buffer.from(clean)],['runtime/c.js',bad],['runtime/d.js',Buffer.from(bad)],
   ['runtime/e.json',escaped],['review-submissions/sample.json',escaped],
   ['runtime/f.json',ledger],['data/publication-ledger.json',ledger],
   ['runtime/binary.js',Buffer.from([0])],['runtime/invalid.js',Buffer.from([255])],
   ['runtime/private/blocked.js',clean],['runtime/nontext.png',clean],
   ['runtime/malformed.json',Buffer.from('{')],['review-submissions/malformed.json',Buffer.from('{')],
   ['runtime/'+fake+'.js',clean]
  ]);
  const fixtureReport=s.scanPublicTree({files:[...bodyMap.keys(),'runtime/missing.js'],contents:bodyMap});
  eq(fixtureReport.findings.map(x=>[x.file,x.rule]),[
   ['(redacted credential-shaped path)','credential-shaped-filename'],
   ['data/publication-ledger.json','decoded-github-token'],['review-submissions/malformed.json','invalid-public-review-or-ledger-json'],
   ['review-submissions/sample.json','decoded-github-token'],
   ['runtime/binary.js','unreadable-nontext-or-oversized'],['runtime/c.js','github-token'],['runtime/d.js','github-token'],
   ['runtime/invalid.js','unreadable-nontext-or-oversized'],['runtime/missing.js','unreadable-nontext-or-oversized'],
   ['runtime/nontext.png','unreviewed-file-type'],['runtime/private/blocked.js','private-never-commit']
  ]);
  ok(!JSON.stringify(fixtureReport).includes(fake));
  const realRuntime=path.join(dir,'runtime');fs.mkdirSync(realRuntime);fs.writeFileSync(path.join(realRuntime,'a.js'),clean);
  fs.symlinkSync(path.join(realRuntime,'a.js'),path.join(realRuntime,'b.js'));
  eq(s.scanPublicTree({base:dir,files:['runtime/a.js','runtime/b.js']}).findings,[{file:'runtime/b.js',rule:'unreadable-nontext-or-oversized'}]);
  fs.writeFileSync(path.join(realRuntime,'a.js'),bad);
  eq(s.scanPublicTree({base:dir,files:['runtime/a.js']}).findings,[{file:'runtime/a.js',rule:'github-token'}]);
  console.log('Stage 95: exact clean-body reuse, same-size and mutable collisions, capacity fallbacks, every path/decoded note, and fresh disk checks verified.');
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
