const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const r=require('../scripts/publication/reference-engine'),p=require('../scripts/publication/pipeline');
(async()=>{
 let n=0;const eq=(a,b)=>{assert.deepEqual(a,b);n++},ok=x=>{assert.ok(x);n++},reject=async(f,re)=>{await assert.rejects(f,re);n++};
 const c=await r.context(),a=await r.audit(),state=await r.verifyGate(c),legacy=await p.verifyReleaseGate(),base='a'.repeat(40),date='2026-12-20';
 const files=[r.LEDGER,r.VIEW,'data/publication-ledger.json','data/publication-state.js','data/evidence-registry.js','data/official-observations.js'];
 const before=files.map(f=>fs.readFileSync(path.join(p.root,f)));
 eq(a.summary,{selected:13,eligible:5,blocked:8});
 eq(a.rows.filter(x=>x.policyEligible).map(x=>x.economyId).sort(),['IDN','IND','JPN','SGP','ZAF']);
 eq(a.rows.filter(x=>x.rightsState==='exact-redistribution-proof-qualified').length,13);
 ok(a.rows.every(x=>x.publicationAllowed===false));ok(a.rows.find(x=>x.economyId==='EUU').blockers.includes('aggregate-membership-unresolved'));
 const genesis=await r.replay(r.genesis(),c),spec={kind:'promote',baseSha:base,date,target:null},promoted=await r.next(genesis,spec,c);
 const ledger={...r.genesis(),transactions:[promoted.transaction]},published=await r.replay(ledger,c),view=r.projection(published);
 eq(view.rows.length,5);eq(view.transactions,1);
 eq(published.bundle.claims,[]);for(const m of ['reported','estimate','forecast'])eq(published.bundle.observations[m],[]);
 ok(view.rows.every(x=>x.label.includes('不等於實績')&&x.license==='CC BY-4.0'&&x.attribution.includes('OECD')&&x.transformation.includes('10⁻⁹')));
 ok(view.rows.some(x=>x.economyId==='IND'&&x.periodBasis==='fiscal'));
 const v1=await import('../data/evidence-contracts.js'),v2=await import('../data/evidence-contracts-v2.js'),active=await import('../data/evidence-active-router.js');
 eq(active.ACTIVE_EVIDENCE_RUNTIME_VERSION,'2.0.0');eq(active.READABLE_EVIDENCE_VERSIONS,['1.0.0','2.0.0']);
 ok(active.compileVersionedEvidence(legacy.bundle,v1.evidenceContext()).valid);ok(!v1.compileEvidenceBundle(published.bundle,v1.evidenceContext()).valid);
 const out=active.compileVersionedEvidence(published.bundle,v2.evidenceContext());ok(out.valid);eq(out.observations.source_published.length,5);eq(out.observations.reported,[]);
 for(const mutate of [l=>l.transactions[0].count++,l=>l.transactions[0].plan.selectedIds.push('EUU'),l=>l.transactions[0].plan.registrySha256='0'.repeat(64),l=>l.transactions[0].snapshotSha256='0'.repeat(64),l=>l.transactions[0].plan.sourceProofSha256='0'.repeat(64),l=>l.transactions[0].plan.priorLedgerSha256='0'.repeat(64),l=>l.transactions.push(l.transactions[0])]){
  const z=structuredClone(ledger);mutate(z);await reject(()=>r.replay(z,c),/tampered|already active/);
 }
 await reject(()=>r.next(published,spec,c),/already active/);
 await reject(()=>r.next(genesis,{...spec,date:'2026-02-30'},c),/Invalid/);
 await reject(()=>r.next(published,{...spec,kind:'rollback',target:'REF.'+'0'.repeat(32)},c),/Unknown/);
 await reject(()=>r.prepare(spec,{}),/Invalid source proof/);
 const rollback=await r.next(published,{...spec,kind:'rollback'},c),rolled=await r.replay({...ledger,transactions:[promoted.transaction,rollback.transaction]},c);
 eq(r.projection(rolled).rows,[]);eq(rolled.ledger.transactions.length,2);
 const restore=await r.next(rolled,{...spec,kind:'rollback',target:promoted.transaction.id},c),restored=await r.replay({...ledger,transactions:[promoted.transaction,rollback.transaction,restore.transaction]},c);
 eq(r.projection(restored).rows,view.rows);eq(restored.ledger.transactions.length,3);eq(r.generated(state),fs.readFileSync(path.join(p.root,r.VIEW),'utf8'));
 eq((await p.verifyReleaseGate()).bundle,legacy.bundle);eq(files.map(f=>fs.readFileSync(path.join(p.root,f))),before);
 const {reachableModuleGraph}=require('../scripts/site-manifest');ok(!reachableModuleGraph('app/core/bootstrap.js').some(f=>/reference-publication|evidence-active-router|evidence-contracts-v2/.test(f)));
 console.log('Stage 61 reference publication: '+n+' checks passed; no formal writes.');
})().catch(e=>{console.error(e);process.exitCode=1});
