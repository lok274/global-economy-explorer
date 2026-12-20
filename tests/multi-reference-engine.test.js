// Offline integration. Exercise the real preview builder with synthetic context hashes.
// Never add private captures, candidate JSON or source values to the repository.
const assert=require('node:assert/strict'),{mock}=require('node:test'),fs=require('node:fs'),path=require('node:path');
const {spawnSync}=require('node:child_process');
const engine=require('../scripts/publication/multi-reference-engine'),p=require('../scripts/publication/pipeline');
const reference=require('../scripts/publication/reference-engine'),release=require('../scripts/publication/reference-release');
const series=require('../scripts/publication/series-policy'),reg=require('../scripts/publication/series-policy-registry.json');
const machine=require('../scripts/publication/machine-engine'),{preview}=require('../scripts/publication/reference-preview');
const acquisition=require('../scripts/publication/source-acquisition'),expansion=require('../scripts/publication/expansion-qualification');
const base='1'.repeat(40),hash=p.hash;
const read=()=>[reference.LEDGER,reference.VIEW,'data/publication-ledger.json','data/publication-state.js',
 'schemas/evidence-bundle.schema.json','schemas/contracts/registry.json','data/evidence-active-router.js'].map(f=>fs.readFileSync(path.join(p.root,f)));

async function fixture(){
 const {audit,evidence}=await machine.registered(reg.batchId,'all');
 const audits=new Map(audit.rows.map(a=>[a.id,a])),decisions=[];
 for(const {id,observation:o} of evidence.drafts){
  const {seriesCode,economyId,year}=o;
  if(year!==2024||!Object.hasOwn(reg.nationalAccounts,economyId)||reg.series[seriesCode].referenceRule!=='reference-preview')continue;
  const {scopeKey,rightsKey,rawRecordSha256,observationSha256,citationSha256}=audits.get(id);
  decisions.push({id,economyId,seriesCode,scopeKey,rightsKey,rawRecordSha256,observationSha256,citationSha256,
   scopeContextSha256:hash(['fixture-scope',id]),rightsContextSha256:hash(['fixture-rights',id])});
 }
 const v=await preview(decisions,{policy:reg.policy,registrySha256:hash(reg),reportSha256:hash('fixture'),priorLedgerSha256:reg.referenceLedgerSha256});
 return {preview:v,bundleSha256:hash(v)};
}
(async()=>{
 const before=read(),prior=await reference.verifyGate(),source=await fixture();
 await assert.rejects(()=>engine.prepare(source,base),/Invalid private series/);
 await assert.rejects(()=>engine.prepare(source,'latest'),/Trusted/);
 // No working endpoints gives a verified diagnostics-only bundle. It can never enter a rehearsal.
 const offline={attempts:1,fetcher:async()=>new Response(null,{status:404})};
 const diagnostic=await series.prepare(await expansion.acquire(await acquisition.acquire('all',offline),offline));
 await assert.rejects(()=>engine.prepare(diagnostic,base),/Complete private/);
 await assert.rejects(()=>engine.prepare({...diagnostic,preview:source.preview},base),/tampered/);

 // Substitute only the completed Stage 64 acquisition step for this in-process fixture.
 // The command line and production verifier have no fixture flag or digest override.
 const stub=mock.method(series,'verify',async input=>{assert.deepEqual(input,source);return structuredClone(source)});
 let candidate;
 try{
  candidate=await engine.prepare(source,base);
  const {snapshot,summary,projection,journal}=candidate;
  assert.deepEqual(summary.counts,[5,15,5,15]);
  assert.equal(summary.unresolvedDrafts,10);assert.equal(summary.publishedReferences,5);
  assert.deepEqual(summary.formalCounts,{reported:0,estimate:0,forecast:0});
  assert(summary.snapshotRestored&&summary.publicHistoryUnchanged&&candidate.simulationOnly);
  for(const key of ['publicationAllowed','deploymentAllowed','comparisonAllowed','rankingAllowed','csvAllowed','researchRetrievalAllowed','aggregationAllowed'])assert.equal(candidate[key],false);
  const [original,append,rollback,restore]=journal.transactions;
  assert.deepEqual(original,prior.ledger.transactions[0]);
  assert.equal(append.snapshotSha256,hash(snapshot));assert.equal(rollback.snapshotSha256,hash(prior.bundle));
  assert.equal(restore.snapshotSha256,append.snapshotSha256);
  assert.equal(rollback.plan.target,original.id);assert.equal(restore.plan.target,append.id);
  assert.equal(projection.activeId,append.id);assert.equal(projection.rows.length,15);
  for(const [i,tx] of journal.transactions.entries()){
   if(!i)continue;
   const {id,...receipt}=tx;
   assert.equal(id,'REF.'+hash(receipt).slice(0,32));
   assert.equal(tx.plan.previousId,journal.transactions[i-1].id);
   assert.equal(tx.plan.priorJournalSha256,hash({...journal,transactions:journal.transactions.slice(0,i)}));
   assert.equal(tx.plan.priorSnapshotSha256,journal.transactions[i-1].snapshotSha256);
   assert.equal(tx.plan.sourceSha256,source.bundleSha256);assert.equal(tx.plan.baseSha,base);
  }
  const refs=snapshot.observations.source_published;
  assert(refs.slice(5).every(o=>o.publicationStatus==='draft'&&o.rightsProofSha256===null&&o.sourceProofSha256===source.preview.previewSha256));
  assert.deepEqual(refs.slice(5).map(o=>o.value),source.preview.additions.map(a=>a.value));
  assert.deepEqual(await engine.verify(candidate,base),candidate);
  await assert.rejects(()=>engine.verify(candidate,'2'.repeat(40)),/stale/);
  for(const edit of [
   b=>b.journal.transactions[0].count++,b=>b.journal.transactions[2].plan.target=null,b=>b.journal.transactions.pop(),
   b=>b.snapshot.observations.source_published[5].publicationStatus='published',
   b=>b.projection.rows[5].value++,b=>b.projection.rows.reverse(),b=>b.publicationAllowed=true,b=>b.summary.unresolvedDrafts=0
  ]){
   const b=structuredClone(candidate);edit(b);delete b.candidateSha256;b.candidateSha256=hash(b);
   await assert.rejects(()=>engine.verify(b,base),/tampered/);
  }
 }finally{stub.mock.restore()}
 await assert.rejects(()=>engine.verify(candidate,base),/Invalid private series/);
 await assert.rejects(()=>reference.replay(candidate.journal),/Invalid reference ledger/);
 await assert.rejects(()=>release.verifiedExport({...candidate,spec:{baseSha:base}},base),/Invalid reference candidate/);
 for(const arg of ['--activate','--export','--publish','--install','--deploy']){
  const run=spawnSync(process.execPath,['scripts/publication/multi-reference-engine.js',arg,'x'],{cwd:p.root,encoding:'utf8'});
  assert.equal(run.status,1);assert.match(run.stderr,/Use --prepare/);assert.equal(run.stdout,'');
 }
 assert.deepEqual(read(),before);
 console.log('Stage 65 private engine passed: source replay gate, 5/15/5/15, receipt chain, 8 rehashed mutations and no installation.');
})().catch(e=>{console.error(e);process.exitCode=1});
