const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),{spawnSync}=require('node:child_process');
const p=require('../scripts/publication/pipeline'),policy=require('../scripts/publication/source-published-policy'),proof=require('../scripts/publication/source-proof'),acq=require('../scripts/publication/source-acquisition'),machine=require('../scripts/publication/machine-engine'),io=require('../scripts/publication/private-candidate'),oldPolicy=require('../scripts/publication/machine-policy'),{sha256}=require('../scripts/review/packet');
let n=0;const eq=(a,b)=>{assert.deepEqual(a,b);n++},ok=v=>{assert.ok(v);n++},reject=async(fn,re)=>{await assert.rejects(fn,re);n++};
const json=x=>new Response(JSON.stringify(x),{headers:{'content-type':'application/json'}});
(async()=>{
 const state=await p.verifyReleaseGate(),files=Object.keys(p.generated(state)),before=files.map(f=>fs.readFileSync(path.join(p.root,f))),priorHash=p.hash(state.bundle),contract=await policy.registeredDraft();
 eq(contract.version,'2.0.0');eq(contract.activeVersion,'1.0.0');eq(contract.state,'draft');
 const v2=await import('../data/evidence-contracts-v2.js'),v1=await import('../data/evidence-contracts.js'),router=await import('../data/evidence-version-router.js');
 eq(router.READABLE_EVIDENCE_VERSIONS,['1.0.0']);eq(v2.evidenceJsonSchema(),JSON.parse(fs.readFileSync(path.join(p.root,'schemas/contracts/evidence-bundle/2.0.0.schema.json'))));
 const {compareSchemas}=await import('../contracts/compatibility.js'),compat=compareSchemas(v1.evidenceJsonSchema(),v2.evidenceJsonSchema(),'1.0.0','2.0.0');eq(compat.requiredBump,'major');eq(compat.passesPolicy,true);
 const upgraded=await policy.upgradeLegacy(state.bundle);eq(upgraded.observations.source_published,[]);eq(await policy.restoreLegacy(upgraded),state.bundle);eq(p.hash(await policy.restoreLegacy(upgraded)),priorHash);eq(router.compileVersionedEvidence(upgraded,v1.evidenceContext()).valid,false);
 const {evidence:e,audit}=await machine.registered(policy.RULES.batchId,'pilot'),rows=e.rows,plan=await proof.plan(),ap=await acq.plan('pilot'),{listWdiBatches}=await import('../data/repositories/staging.js'),entry=listWdiBatches().at(-1),folder=path.join(p.root,'data/imports',entry.folder),manifest=JSON.parse(fs.readFileSync(path.join(folder,'manifest.json'))),bySha=new Map();
 for(const f of [manifest.sourceMetadataPath,'metadata/source-after.json',...manifest.series.flatMap(s=>[s.rawPath,s.metadataPath,s.crosscheck.path])]){const bytes=fs.readFileSync(path.join(folder,f));bySha.set(sha256(bytes),bytes)}
 const raw=JSON.parse(fs.readFileSync(path.join(folder,rows[0].primary.path))),direct=r=>[{...raw[0],page:1,pages:1,total:1},[raw[1][Number(r.primary.jsonPointer.split('/').at(-1))]]];
 const dims={page:1,pages:1,total:13,lastupdated:plan.sourceLastUpdated,source:{id:'2',data:rows.map(r=>({variable:[{concept:'Country',id:r.economyId},{concept:'Series',id:r.seriesCode},{concept:'Time',id:'YR2024'}],value:r.primary.value}))}};
 const fixed=req=>new Response(bySha.get(req.expectedSha256),{headers:{'content-type':'application/json'}});
 const source=await acq.acquire('pilot',{attempts:1,fetcher:async url=>{
  const r=ap.requests.find(r=>r.url===url);assert.ok(r);return r.expectedSha256?fixed(r):r.kind==='json'?json({fixture:'not official metadata'}):new Response('fixture terms, not permission',{headers:{'content-type':'text/plain'}});
 }});
 const captures=await proof.acquire(source,{attempts:1,fetcher:async url=>{const r=plan.requests.find(x=>x.url===url);assert.ok(r);return r.expectedSha256?fixed(r):r.id==='dimensions'?json(dims):json(direct(rows.find(x=>x.economyId===r.id.split(':')[1])))}});
 const candidate=await policy.prepare(captures),preview=candidate.referencePreview;
 eq(candidate.report.summary,{selected:13,sourcePublished:13,referencePeriodQualified:0,rightsQualified:0,policyEligible:0,blocked:13,formalPublished:0,legacyCounts:{reported:0,estimate:0,forecast:0}});
 eq(candidate.report.selectionReady,false);eq(candidate.report.activationAllowed,false);eq(candidate.publicationAllowed,false);eq(await policy.verify(candidate),candidate);
 eq(preview.observations.source_published.length,13);eq(preview.observations.reported,[]);eq(preview.observations.estimate,[]);eq(preview.observations.forecast,[]);
 const valid=await policy.validateReferencePreview(preview);eq(valid.valid,true);eq(valid.legacyCounts,{reported:0,estimate:0,forecast:0});eq(valid.comparisonAllowed,false);eq(valid.csvAllowed,false);eq(valid.researchRetrievalAllowed,false);
 const legacyRejected=router.compileVersionedEvidence(preview,v1.evidenceContext());eq(legacyRejected.valid,false);eq(legacyRejected.observations.reported,[]);
 const retag=structuredClone(preview);retag.schemaVersion='1.0.0';eq(router.compileVersionedEvidence(retag,v1.evidenceContext()).valid,false);
 await reject(()=>policy.restoreLegacy(preview),/Cannot downgrade/);
 const {createEvidenceRepository}=await import('../data/repositories/evidence.js');eq(createEvidenceRepository(()=>preview,v1.evidenceContext()).publication().valid,false);
 for(const r of preview.observations.source_published){eq(r.status,'source_published');eq(r.sourceStatus,'');eq(r.originalDraftStatus,'reported');eq(r.publicationStatus,'draft');eq(r.value,e.drafts.find(d=>d.id===r.id).observation.value);eq(r.usage,'reference_only')}
 for(const [value,flag,exactBinding,expected] of [[0,'',true,'source_published'],[1,'F',true,'forecast'],[1,'A',true,'unspecified'],[null,'',true,'missing'],[1,'',false,'unverified'],[Infinity,'',true,'unverified']])eq(policy.classify({value,flag,exactBinding}),expected);
 // Synthetic policy-positive condition: no external rights verdict is accepted by prepare or verify.
 const row=rows.find(r=>r.economyId==='IND'),d=e.drafts.find(d=>d.id===row.observationId),a=audit.rows.find(a=>a.id===row.observationId),s=structuredClone(captures.report.rows.find(r=>r.id===row.observationId));
 s.scope.state='exact-key-period-context-bound';s.scope.evidence={period:{basis:d.observation.periodBasis,start:d.observation.periodStart,end:d.observation.periodEnd},noteSha256:'a'.repeat(64),countryCaptureSha256:'b'.repeat(64)};
 const period=policy.rowDecision(e,row,d,s,a);eq(period.periodState,'reference-period-qualified');eq(period.policyEligible,false);
 s.rights.state='exact-key-license-context-bound';s.rights.formalProofSha256='c'.repeat(64);
 const testAudit={...a,rightsProofSha256:'c'.repeat(64),blockers:a.blockers.filter(b=>b!=='source-rights-evidence-not-pinned')};
 const positive=policy.rowDecision(e,row,d,s,testAudit);eq(positive.policyEligible,true);eq(positive.publicationAllowed,false);eq(positive.rightsProofSha256,'c'.repeat(64));ok(positive.scopeContextSha256);
 eq(policy.rowDecision(e,row,d,{...s,exact:false},testAudit).policyEligible,false);
 eq(policy.rowDecision(e,row,d,s,{...testAudit,blockers:[...testAudit.blockers,'quality-or-second-retrieval-incomplete']}).policyEligible,false);
 eq(policy.rowDecision(e,row,d,{...s,rights:{...s.rights,formalProofSha256:'d'.repeat(64)}},testAudit).policyEligible,false);
 const wrongScope=structuredClone(s);wrongScope.scope.evidence.period.end='2024-12-31';eq(policy.rowDecision(e,row,d,wrongScope,testAudit).policyEligible,false);
 const badVersion={...e,sourceVersion:'other'};eq(policy.rowDecision(badVersion,row,d,s,testAudit).policyEligible,false);
 const eu=rows.find(r=>r.economyId==='EUU'),euD=e.drafts.find(d=>d.id===eu.observationId),euA=audit.rows.find(a=>a.id===eu.observationId),euS=captures.report.rows.find(r=>r.id===eu.observationId);eq(policy.rowDecision(e,eu,euD,euS,euA).periodState,'aggregate-membership-unresolved');
 // Prospective v2 reader keeps reference observations out of the 3 legacy modes even in a synthetic published fixture.
 const one=structuredClone(preview),ref=one.observations.source_published.find(x=>x.economyId==='IND');one.observations.source_published=[ref];one.citations=one.citations.filter(c=>c.id===ref.primaryCitationId);
 const publish=r=>Object.assign(r,{publicationStatus:'published',review:{reviewer:'Synthetic machine fixture',reviewedAt:'2026-12-20',evidenceNote:'Synthetic positive shape fixture; not permission'},publishedAt:'2026-12-20'});
 [ref,...one.sources,...one.citations].forEach(publish);eq(v2.compileEvidenceBundle(one,v2.evidenceContext()).valid,false);
 Object.assign(ref,{periodQualification:'reference-period-qualified',rightsQualification:'exact-redistribution-proof-qualified',scopeContextSha256:'a'.repeat(64),rightsProofSha256:'b'.repeat(64)});
 const v2p=v2.compileEvidenceBundle(one,v2.evidenceContext());eq(v2p.valid,true);eq(v2p.observations.source_published.length,1);eq(v2p.observations.reported,[]);eq(v2p.observations.estimate,[]);eq(v2p.observations.forecast,[]);eq(router.compileVersionedEvidence(one,v1.evidenceContext()).valid,false);await reject(()=>policy.validateReferencePreview(one),/non-draft/);
 for(const mutate of [b=>b.observations.source_published[0].sourceStatus='F',b=>b.observations.source_published[0].rawValue=null,b=>b.observations.source_published[0].value+=1,b=>b.observations.source_published[0].status='reported',b=>b.observations.source_published[0].registeredObservationSha256='a'.repeat(64),b=>b.citations[0].locator.url='https://example.com',b=>b.observations.source_published.push(b.observations.source_published[0])]){
  const z=structuredClone(preview);mutate(z);await reject(()=>policy.validateReferencePreview(z),/Invalid|differs|duplicate|validation/)
 }
 for(const mutate of [b=>b.report.rows[0].policyEligible=true,b=>b.report.selectionReady=true,b=>b.report.activationAllowed=true,b=>b.referencePreview.observations.source_published[0].rightsQualification='exact-redistribution-proof-qualified',b=>b.legacyUpgrade.observations.source_published.push(b.referencePreview.observations.source_published[0]),b=>b.report.contract.state='active',b=>b.publicationAllowed=true,b=>b.report.blockerCounts={}]){const z=structuredClone(candidate);mutate(z);delete z.bundleSha256;z.bundleSha256=p.hash(z);await reject(()=>policy.verify(z),/stale, tampered/)}
 // Nonempty legacy fixture through real v1 machine builder: lossless migration and no new release.
 const old=structuredClone(await machine.registered(e.batchId,[row.observationId]));const o=old.evidence;const rr=o.rows[0],dd=o.drafts[0];rr.primary.obsStatus='F';rr.second.obsStatus='F';rr.machine.footnoteStatus='match';dd.observation.periodBasis='calendar';dd.observation.periodStart='2024-01-01';dd.observation.periodEnd='2024-12-31';dd.citation.locator.periodStart='2024-01-01';dd.citation.locator.periodEnd='2024-12-31';rr.observationSha256=p.hash(dd.observation);rr.citation.sha256=p.hash(dd.citation);
 const keys=oldPolicy.keysFor(o,rr,dd),f={documentUrl:'https://data.worldbank.org/summary-terms-of-use',documentSha256:p.hash('synthetic'),evidenceNote:'Synthetic only'},aa=machine.auditEvidence(o,{...oldPolicy.RULES,rights:[{...f,key:keys.rightsKey,redistribution:'permitted'}],scope:[{...f,key:keys.scopeKey,exactPeriodAndScope:true}]});
 const legacy=(await machine.promote(machine.genesis(),o,aa,'a'.repeat(40),'2026-12-20')).bundle,changed=await policy.upgradeLegacy(legacy);eq(p.counts(await policy.restoreLegacy(changed)),{reported:0,estimate:0,forecast:1});eq(await policy.restoreLegacy(changed),legacy);
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'gese-stage60-'));
 try{const file=path.join(dir,'migration.json'),run=(...args)=>spawnSync(process.execPath,['scripts/wdi-publication.js',...args],{cwd:p.root,encoding:'utf8'});io.write(file,candidate);eq(fs.statSync(file).mode&0o777,0o600);eq(run('engine-source-published-plan').status,0);const v=run('engine-source-published-verify',file);eq(v.status,0);eq(JSON.parse(v.stdout).summary.sourcePublished,13);ok(run('engine-source-published-prepare',file,file).status!==0);ok(run('engine-source-published-prepare',file,path.join(p.root,'bad.json')).status!==0)}finally{fs.rmSync(dir,{recursive:true,force:true})}
 eq(files.map(f=>fs.readFileSync(path.join(p.root,f))),before);console.log('Stage 60 source-published policy migration: '+n+' checks passed; isolated v2 draft, exact classification, positive policy fixture, lossless legacy migration, no publication.');
})().catch(e=>{console.error(e);process.exitCode=1});
