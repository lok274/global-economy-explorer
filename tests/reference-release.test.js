const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const r=require('../scripts/publication/reference-engine'),p=require('../scripts/publication/pipeline'),release=require('../scripts/publication/reference-release');
(async()=>{
 let n=0;const eq=(a,b)=>{assert.deepEqual(a,b);n++},ok=x=>{assert.ok(x);n++},reject=async(f,re)=>{await assert.rejects(f,re);n++},throws=(f,re)=>{assert.throws(f,re);n++};
 const base='a'.repeat(40),date='2026-12-20',actual=await r.verifyGate(),legacy=await p.verifyReleaseGate(),context=await r.context();
 const protectedFiles=[r.LEDGER,r.VIEW,'data/publication-ledger.json','data/publication-state.js','data/evidence-registry.js','data/official-observations.js'],before=protectedFiles.map(f=>fs.readFileSync(path.join(p.root,f)));
 const genesis=await r.replay(r.genesis(),context),promote=await r.next(genesis,{kind:'promote',baseSha:base,date,target:null},context);
 const state=await r.replay({...r.genesis(),transactions:[promote.transaction]},context);
 const {referenceView,LABEL}=await import('../governance/reference-view.js'),view=r.projection(state),vm=referenceView(view);
 eq(vm.valid,true);eq(vm.rows.length,5);eq(vm.rows.map(r=>r.economyName),['印尼','印度','日本','新加坡','南非']);eq(vm.rows[1].periodLabel,'財政年度');eq(vm.rows[1].periodStart,'2024-04-01');eq(vm.rows[1].periodEnd,'2025-03-31');
 ok(vm.rows.every(r=>r.label===LABEL&&r.unit==='十億美元'&&r.license==='CC BY-4.0'&&r.sourceUrl.includes('api.worldbank.org')));
 for(const mutate of [v=>v.rows.push(v.rows[0]),v=>v.rows.pop(),v=>v.rows[0].value=Infinity,v=>v.rows[0].label='實績',v=>v.rows[1].periodStart='2024-01-01',v=>v.rows[0].sourceUrl='https://example.invalid/',v=>v.rows[0].license='CC0',v=>v.rows[0].economyId='EUU',v=>v.activeId=null,v=>v.transactions=0,v=>v.rows[0].diagnostic='private',v=>v.rows=null]){
  const x=structuredClone(view);mutate(x);eq(referenceView(x).valid,false);
 }
 eq(referenceView(r.projection(genesis)).valid,true);
 const files=release.publicFiles(state);eq(Object.keys(files).sort(),[r.LEDGER,r.VIEW].sort());
 ok(Object.values(files).every(s=>!s.includes('bodyBase64')&&!s.includes('candidateSha256')&&!s.includes('acquisition')));
 eq(JSON.parse(files[r.LEDGER]),state.ledger);eq(files[r.VIEW],r.generated(state));
 await reject(()=>release.verifiedExport({spec:{baseSha:base}},'b'.repeat(40)),/trusted base/);
 await reject(()=>release.verifiedExport({spec:{baseSha:base}},base),/Invalid reference candidate/);
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'reference-release-test-'));
 try{
  const dest=path.join(tmp,'public');eq(release.exportDirectory({files},dest),dest);eq(fs.readdirSync(path.join(dest,'data')).sort(),['reference-publication-ledger.json','reference-publication.js']);
  for(const [f,b] of Object.entries(files))eq(fs.readFileSync(path.join(dest,f),'utf8'),b);
  throws(()=>release.exportDirectory({files},dest),/New output directory/);
  throws(()=>release.exportDirectory({files:{...files,'private.json':'private'}},path.join(tmp,'bad')),/Unexpected export file/);
  throws(()=>release.exportDirectory({files},path.join(p.root,'private-output')),/outside checkout/);
 }finally{fs.rmSync(tmp,{recursive:true,force:true})}
 const actualView=referenceView(r.projection(actual));ok(actualView.valid);ok([0,5].includes(actualView.rows.length));
 if(actualView.rows.length===5){const report=await release.rehearse(base,date>actual.ledger.transactions.at(-1).plan.date?date:actual.ledger.transactions.at(-1).plan.date);eq(report.originalCount,5);eq(report.rolledBackCount,0);eq(report.restoredCount,5);ok(report.snapshotRestored&&report.ledgerUnchanged&&report.simulationOnly&&!report.deploymentAllowed);}
 eq((await p.verifyReleaseGate()).bundle,legacy.bundle);
 const {reachableModuleGraph,moduleGraph}=require('../scripts/site-manifest'),main=reachableModuleGraph('app/core/bootstrap.js');ok(!main.some(f=>/reference-view|reference-publication|evidence-active-router/.test(f)));ok(reachableModuleGraph('governance/console.js').includes('governance/reference-view.js'));ok(!moduleGraph('governance/console.js').some(f=>/reference-view|reference-publication/.test(f)));
 eq(protectedFiles.map(f=>fs.readFileSync(path.join(p.root,f))),before);
 console.log('Stage 62 reference release: '+n+' checks passed; exact public export, isolated rollback and restore, UI fail closed, legacy unchanged.');
})().catch(e=>{console.error(e);process.exitCode=1});
