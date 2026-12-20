const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{spawnSync}=require('node:child_process');
const resolver=require('../scripts/publication/source-evidence-resolution'),machine=require('../scripts/publication/machine-engine'),p=require('../scripts/publication/pipeline'),io=require('../scripts/publication/private-candidate');
const catalog=require('../scripts/publication/source-evidence-catalog.json');
let n=0;const eq=(a,b)=>{assert.deepEqual(a,b);n++},ok=x=>{assert.ok(x);n++},reject=async(f,r)=>{await assert.rejects(f,r);n++},throws=(f,r)=>{assert.throws(f,r);n++};
(async()=>{
 const state=await p.verifyReleaseGate(),files=Object.keys(p.generated(state)),before=files.map(f=>fs.readFileSync(path.join(p.root,f)));
 const pilot=await resolver.report('pilot'),all=await resolver.report('all');
 eq(pilot.counts.selected,13);eq(pilot.counts.productClassified,13);eq(pilot.counts.modeledSeries,0);
 eq(all.counts,{selected:715,eligible:0,blocked:715,missing:3,unspecified:712,reported:0,estimate:0,forecast:0,productClassified:715,modeledSeries:143,rowStatusResolved:0,rightsProven:0,scopeProven:0});
 eq(all.productCounts,{'ilo-modeled-estimate-series':143,'international-price-statistics':143,'mixed-source-national-accounts':429});
 eq(all.requirementCounts['exact-version-country-year-row-status'],712);
 eq(all.requirementCounts['versioned-aggregate-membership-and-overlap-policy'],55);
 eq(all.requirementCounts['versioned-non-calendar-period-policy'],33);
 eq(all.series.length,5);eq(new Set(all.rows.map(r=>r.id)).size,715);
 eq(all.rows.filter(r=>r.productClass==='ilo-modeled-estimate-series').map(r=>r.classification),Array(143).fill('unspecified'));
 ok(all.rows.every(r=>!r.eligible&&!r.rightsProofSha256&&!r.scopeProofSha256));
 const old=await machine.audit('all');eq(all.machineAuditSha256,old.auditSha256);
 eq(all.rows.map(r=>[r.id,r.classification,r.blockers,r.eligible]),old.rows.map(r=>[r.id,r.classification,r.blockers,r.eligible]));
 eq(all.publicationAllowed,false);eq(all.deploymentAllowed,false);eq(all.catalogSha256,p.hash(catalog));
 eq(await resolver.verify(pilot),pilot);eq(await resolver.verify(all),all);
 const ilo=all.series.find(s=>s.productClass==='ilo-modeled-estimate-series');
 eq(ilo.productEvidence,'exact-frozen-indicator-metadata');eq(ilo.scopeHint,'annual-frequency-reference');eq(ilo.rightsHint,'current-indicator-license-reference');
 const md={id:ilo.code,source:{id:'2'},name:ilo.title,sourceOrganization:ilo.organization};
 eq(resolver.product(ilo,md).productClass,ilo.productClass);
 eq(resolver.product({...ilo,metadataSha256:'0'.repeat(64)},md).productClass,'unresolved-product');
 eq(resolver.product(ilo,{...md,name:md.name+' revised'}).productClass,'unresolved-product');
 eq(resolver.product({...ilo,organization:'Other source'},{...md,sourceOrganization:'Other source'}).productClass,'unresolved-product');
 eq(resolver.product({...ilo,code:'OTHER'},{...md,id:'OTHER'}).productClass,'unresolved-product');
 throws(()=>resolver.product(ilo,{...md,source:{id:'7'}}),/identity mismatch/);
 for(const change of [
  x=>x.rows[0].classification='reported',
  x=>x.rows[0].eligible=true,
  x=>x.rows[0].rightsProofSha256='a'.repeat(64),
  x=>x.rows[0].scopeProofSha256='b'.repeat(64),
  x=>x.rows.pop(),
  x=>x.series[0].metadataSha256='c'.repeat(64),
  x=>x.references.terms.finding='unconditionally accepted',
  x=>x.counts.rowStatusResolved=715,
  x=>x.publicationAllowed=true,
  x=>x.verdict='approved',
  x=>x.batchId='old-batch',
  x=>x.machineAuditSha256='d'.repeat(64)
 ]){const edited=structuredClone(pilot);change(edited);delete edited.reportSha256;edited.reportSha256=p.hash(edited);await reject(()=>resolver.verify(edited),/stale, tampered/)}
 await reject(()=>resolver.report('external'),/pilot or all/);
 await reject(()=>resolver.verify({kind:'gese-source-evidence-resolution',selection:['pilot']}),/Invalid/);
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'gese-stage56-'));
 try{
  const file=path.join(dir,'evidence.json'),run=(...args)=>spawnSync(process.execPath,['scripts/wdi-publication.js',...args],{cwd:p.root,encoding:'utf8'});
  const summary=run('engine-evidence','pilot');eq(summary.status,0);eq(JSON.parse(summary.stdout).reportSha256,pilot.reportSha256);
  let result=run('engine-evidence-prepare','pilot',file);eq(result.status,0);eq(io.read(file),pilot);eq(fs.statSync(file).mode&0o777,0o600);
  result=run('engine-evidence-verify',file);eq(result.status,0);eq(JSON.parse(result.stdout).status,'verified-source-evidence');
  ok(run('engine-evidence-prepare','pilot',file).status!==0);
  ok(run('engine-evidence-prepare','pilot',path.join(p.root,'evidence.json')).status!==0);
  fs.writeFileSync(file,JSON.stringify({...pilot,publicationAllowed:true}));ok(run('engine-evidence-verify',file).status!==0);
  const link=path.join(dir,'link.json');fs.symlinkSync(file,link);ok(run('engine-evidence-verify',link).status!==0);
  ok(run('engine-evidence','pilot','extra').status!==0);
 }finally{fs.rmSync(dir,{recursive:true,force:true})}
 eq(files.map(f=>fs.readFileSync(path.join(p.root,f))),before);
 console.log('Stage 56 source evidence resolution: '+n+' checks passed; exact metadata, status separation, private replay, no formal writes.');
})().catch(e=>{console.error(e);process.exitCode=1});
