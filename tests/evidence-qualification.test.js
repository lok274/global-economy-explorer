const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{spawnSync}=require('node:child_process');
const q=require('../scripts/publication/evidence-qualification'),acq=require('../scripts/publication/source-acquisition'),machine=require('../scripts/publication/machine-engine'),quality=require('../scripts/publication/machine-quality'),p=require('../scripts/publication/pipeline'),io=require('../scripts/publication/private-candidate'),registry=require('../scripts/publication/evidence-qualification-registry.json'),{sha256}=require('../scripts/review/packet');
let n=0;const eq=(a,b)=>{assert.deepEqual(a,b);n++},ok=x=>{assert.ok(x);n++},reject=async(f,r)=>{await assert.rejects(f,r);n++};
const json=x=>new Response(JSON.stringify(x),{headers:{'content-type':'application/json'}});
const variable=(concept,id,fields)=>({page:1,pages:1,total:Object.keys(fields).length,source:[{id:'2',concept:[{id:concept,variable:[{id,metatype:Object.entries(fields).map(([id,value])=>({id,value}))}]}]}]});
(async()=>{
 const state=await p.verifyReleaseGate(),files=Object.keys(p.generated(state)),before=files.map(f=>fs.readFileSync(path.join(p.root,f)));
 const plan=await acq.plan('all'),pilotPlan=await acq.plan('pilot'),{listWdiBatches}=await import('../data/repositories/staging.js'),entry=listWdiBatches().at(-1),folder=path.join(p.root,'data/imports',entry.folder);
 const manifest=JSON.parse(fs.readFileSync(path.join(folder,'manifest.json'))),bySha=new Map();
 for(const f of [manifest.sourceMetadataPath,'metadata/source-after.json',...manifest.series.flatMap(s=>[s.rawPath,s.metadataPath,s.crosscheck.path])]){const b=fs.readFileSync(path.join(folder,f));bySha.set(sha256(b),b)}
 const e=await quality.registeredEvidence(entry.id,'all'),s=e.series.find(s=>s.code==='NY.GDP.MKTP.CD'),o=e.drafts.find(d=>d.observation.economyId==='USA'&&d.observation.seriesCode===s.code&&d.observation.year===2024).observation;
 const rule=registry.series[s.code],mf={Dataset:'WB_WDI',IndicatorName:rule.indicatorName,Source:s.organization,License_Type:'CC BY-4.0',License_URL:'https://datacatalog.worldbank.org/public-licenses#cc-by',Periodicity:'Annual',Unitofmeasure:'current US$',Referenceperiod:rule.referencePeriod};
 const anyFixture=(plan,override={})=>async(url,init)=>{
  const req=plan.requests.find(r=>r.url===url);assert.ok(req);assert.equal(init.method,'GET');
  if(override[req.id])return override[req.id]();
  if(req.expectedSha256)return new Response(bySha.get(req.expectedSha256),{headers:{'content-type':'application/json'}});
  if(req.id.startsWith('series:')){
   const code=req.id.split(':')[1],r=registry.series[code],ss=e.series.find(x=>x.code===code);
   return json(variable('Series',code,{...mf,IndicatorName:r.indicatorName,Source:ss.organization,Unitofmeasure:r.unit,Referenceperiod:r.referencePeriod}));
  }
  if(req.kind==='json')return json(variable('Country','USA',{ExternaldebtReportingstatus:'Actual',SpecialNotes:'Synthetic country note'}));
  return new Response('<html><body>Fixture declares CC BY 4.0; not an official proof.</body></html>',{headers:{'content-type':'text/html'}});
 };
 // Pure evaluator positive path: synthetic rules and metadata are never installed, only used to test the rule logic.
 const src=variable('Series',s.code,mf),f=q.readFields(src,'Series',s.code),syntheticSha=sha256(Buffer.from(JSON.stringify(src))),testRule={...rule,captureSha256:syntheticSha},capture={code:'OK',sha256:syntheticSha};
 const product=q.seriesEvidence(testRule,s,capture,f,true);
 eq(product.licenseDeclared,true);eq(product.scopeDeclared,true);eq(product.sourceAttributionCorroborated,true);eq(product.references.License_Type.valueSha256,p.hash('CC BY-4.0'));
 eq(q.seriesEvidence(rule,s,capture,f,true).licenseDeclared,false);eq(q.seriesEvidence(testRule,s,capture,f,false).licenseDeclared,false);
 eq(q.seriesEvidence(testRule,{...s,metadataSha256:'d'.repeat(64)},capture,f,true).licenseDeclared,false);
 eq(q.seriesEvidence(testRule,{...s,organization:'different'},capture,f,true).licenseDeclared,false);
 for(const [key,value] of [['Dataset','OTHER'],['IndicatorName','Other'],['Source','Other'],['License_Type','CC BY-NC'],['License_URL','https://other.example/']]){
  const changed=q.readFields(variable('Series',s.code,{...mf,[key]:value}),'Series',s.code);eq(q.seriesEvidence(testRule,s,capture,changed,true).licenseDeclared,false)
 }
 for(const [key,value] of [['Referenceperiod','2025-2026'],['Periodicity','Monthly'],['Unitofmeasure','%']]){
  const changed=q.readFields(variable('Series',s.code,{...mf,[key]:value}),'Series',s.code);eq(q.seriesEvidence(testRule,s,capture,changed,true).scopeDeclared,false)
 }
 eq(q.readFields(src,'Country',s.code),Object.create(null));eq(q.readFields({...src,pages:2},'Series',s.code),Object.create(null));
 const dup=structuredClone(src);dup.source[0].concept[0].variable.push(dup.source[0].concept[0].variable[0]);eq(q.readFields(dup,'Series',s.code),Object.create(null));
 eq(q.unitScope(product,o),'annual-unit-and-reference-range-corroborated');
 eq(q.unitScope(product,{...o,year:2030}),'declared-series-scope-conflict');eq(q.unitScope(product,{...o,transformation:{factor:1,kind:'identity'}}),'declared-series-scope-conflict');
 const note='Fiscal year end: March 31; reporting period for national accounts data: CY.',fields=q.readFields(variable('Country','JPN',{SpecialNotes:note}),'Country','JPN'),cc={code:'OK',sha256:registry.country.captureSha256};
 const pr=registry.country.notes.JPN,cy={...o,economyId:'JPN'},expected={basis:'calendar',start:'2024-01-01',end:'2024-12-31'};
 eq(q.periodEvidence(pr,cc,fields,true,true,cy),{state:'country-period-context-corroborated',expected,noteSha256:pr.noteSha256});
 eq(q.periodEvidence(pr,cc,fields,true,true,{...cy,periodBasis:'fiscal'}).state,'declared-country-period-conflict');
 eq(q.periodEvidence(pr,cc,fields,true,false,cy).state,'exact-period-source-unresolved');
 eq(q.periodEvidence(pr,{...cc,sha256:'1'.repeat(64)},fields,true,true,cy).state,'exact-period-source-unresolved');
 eq(q.periodEvidence(pr,cc,fields,true,true,{...cy,year:2023}).state,'outside-pilot-period-rule');
 const fakePeriod='The reporting period is fiscal year-based (fiscal year-end: March 31).',fyFields=q.readFields(variable('Country','IND',{SpecialNotes:fakePeriod}),'Country','IND'),fyRule={mode:'fiscal-march',noteSha256:p.hash(fakePeriod)},fy={...o,economyId:'IND',periodBasis:'fiscal',periodStart:'2024-04-01',periodEnd:'2025-03-31'};
 eq(q.periodEvidence(fyRule,cc,fyFields,true,true,fy).expected,{basis:'fiscal',start:'2024-04-01',end:'2025-03-31'});
 eq(q.periodEvidence(fyRule,cc,fyFields,true,true,cy).state,'declared-country-period-conflict');
 const article='<section class="uvFaq typeset">Synthetic period article</section>',articleHash=sha256(Buffer.from(article));
 eq(q.periodArticleSha(Buffer.from('dynamic shell '+article+' footer')),articleHash);
 eq(q.periodArticleSha(Buffer.from('other shell '+article+' other footer')),articleHash);
 eq(q.periodArticleSha(Buffer.from(article+article)),null);
 eq(q.periodArticleSha(Buffer.from('<section class="uvFaq typeset">missing close')),null);
 eq(q.periodArticleSha(Buffer.from('<section class="uvFaq typeset"><section>nested</section></section>')),null);
 eq(q.periodArticleSha(Buffer.from('<section class="uvFaq typeset">'+ 'a'.repeat(16385)+'</section>')),null);
 ok(q.periodArticleSha(Buffer.from(article.replace('period','other')))!==articleHash);
 const euFields=q.readFields(variable('Country','EUU',{SpecialNotes:'European Union aggregate.'}),'Country','EUU');
 eq(q.periodEvidence(registry.country.notes.EUU,cc,euFields,true,true,{...o,economyId:'EUU'}).state,'aggregate-context-corroborated-membership-unresolved');
 // Test the exact Stage55 proof gate, not an alternative publication authorization mechanism.
 const old=(await machine.audit('pilot')).rows.find(r=>r.id===o.id),a={...old,classification:'forecast',sourceStatus:'F',rightsProofSha256:'b'.repeat(64),scopeProofSha256:'c'.repeat(64),eligible:true,blockers:[]},binding={exactFrozenBinding:true},period={state:'exact-period-source-unresolved',expected:null,noteSha256:null};
 eq(q.assessRow(a,binding,product,o,period,true).eligible,true);
 for(const mod of [{classification:'unspecified'},{rightsProofSha256:null},{scopeProofSha256:null},{eligible:false},{blockers:['aggregate-not-supported-v1']}]){
  eq(q.assessRow({...a,...mod},binding,product,o,period,true).eligible,false)
 }
 eq(q.assessRow(a,{exactFrozenBinding:false},product,o,period,true).eligible,false);
 eq(q.assessRow(a,binding,product,o,{state:'declared-country-period-conflict'},true).eligible,false);
 eq(q.assessRow(old,binding,product,o,period,true).eligible,false);
 // Fully replayable acquisition fixtures with all exact frozen source bytes but fabricated plausible license declarations.
 const x=await acq.acquire('all',{fetcher:anyFixture(plan),attempts:1});eq(x.binding.summary.exactFrozenRows,715);
 const all=await q.qualify(x,'all'),pilot=await q.qualify(x,'pilot');
 eq(all.summary,{selected:715,exactFrozenRows:715,qualifiedLicenseDeclarations:0,attributionCorroborated:0,recognizedCurrentTerms:0,seriesScopeCorroborated:0,countryPeriodCorroborated:0,aggregateContextOnly:0,rowStatusQualified:0,missing:3,unspecified:712,exactRightsQualified:0,exactScopeQualified:0,eligible:0,blocked:715});
 eq(pilot.summary.selected,13);eq(pilot.summary.exactFrozenRows,13);eq(pilot.summary.qualifiedLicenseDeclarations,0);eq(pilot.summary.unspecified,13);eq(pilot.selectionReady,false);eq(pilot.registryApplicable,true);
 const oldAll=await machine.audit('all');eq(all.machineAuditSha256,oldAll.auditSha256);eq(all.rows.map(r=>r.blockers),oldAll.rows.map(r=>r.blockers));
 const b=await q.prepare(x,'pilot');eq(await q.verify(b),b);eq(b.report,pilot);eq(b.publicationAllowed,false);
 const xp=await acq.acquire('pilot',{fetcher:anyFixture(pilotPlan),attempts:1});await reject(()=>q.qualify(xp,'all'),/not covered/);
 const drift=await acq.acquire('pilot',{fetcher:anyFixture(pilotPlan,{'source-before':()=>json({changed:true})}),attempts:1}),dr=await q.qualify(drift,'pilot');eq(dr.registryApplicable,false);eq(dr.summary.exactFrozenRows,0);eq(dr.summary.eligible,0);ok(dr.rows.every(r=>r.blockers.includes('current-exact-source-binding-incomplete')));
 for(const mutate of [x=>x.report.summary.eligible=13,x=>x.report.rows[0].licenseDeclarationQualified=true,x=>x.report.rows[0].rightsGate='exact-policy-proof-qualified',x=>x.report.rows[0].countryPeriod.state='country-period-context-corroborated',x=>x.report.registrySha256='b'.repeat(64),x=>x.report.rows.pop(),x=>x.report.selectionReady=true,x=>x.publicationAllowed=true,x=>x.report.machineAuditSha256='a'.repeat(64),x=>x.acquisition.binding.rows[0].eligible=true]){
  const z=structuredClone(b);mutate(z);delete z.bundleSha256;z.bundleSha256=p.hash(z);await reject(()=>q.verify(z),/stale, tampered|tampered or incomplete/)
 }
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'gese-stage58-'));
 try{
  const ac=path.join(dir,'ac.json'),out=path.join(dir,'qualified.json'),run=(...args)=>spawnSync(process.execPath,['scripts/wdi-publication.js',...args],{cwd:p.root,encoding:'utf8'});
  io.write(ac,xp);const summary=run('engine-qualify','pilot',ac);eq(summary.status,0);eq(JSON.parse(summary.stdout).summary.selected,13);
  const prepared=run('engine-qualification-prepare','pilot',ac,out);eq(prepared.status,0);eq(fs.statSync(out).mode&0o777,0o600);
  const verified=run('engine-qualification-verify',out);eq(verified.status,0);eq(JSON.parse(verified.stdout).status,'verified-qualification-not-publication-authorization');
  ok(run('engine-qualification-prepare','pilot',ac,out).status!==0);ok(run('engine-qualify-live','pilot',out).status!==0);
  ok(run('engine-qualify-live','pilot',path.join(p.root,'bad.json')).status!==0);
  const link=path.join(dir,'symlink.json');fs.symlinkSync(out,link);ok(run('engine-qualification-verify',link).status!==0);
 }finally{fs.rmSync(dir,{recursive:true,force:true})}
 eq(files.map(f=>fs.readFileSync(path.join(p.root,f))),before);
 console.log('Stage 58 evidence qualification: '+n+' checks passed; exact declaration qualification, false authority rejection, scope and status separation, private replay, no formal writes.');
})().catch(e=>{console.error(e);process.exitCode=1});
