// Stage 65. Private cross-version rehearsal only. No export, activation or installation.
const {execFileSync}=require('node:child_process');
const p=require('./pipeline'),reference=require('./reference-engine'),machine=require('./machine-engine');
const io=require('./private-candidate'),series=require('./series-policy'),rules=require('./series-policy-registry.json');
const policy=require('./source-published-policy'),lifecycle=require('../contract-lifecycle');
const registry=require('../../schemas/contracts/registry.json'),{requireOk:ok}=require('../review/packet');
const KIND='gese-private-multi-reference-rehearsal',VERSION='3.0.0',hash=p.hash;
const tag=r=>({...structuredClone(r),schemaVersion:VERSION});
const same=(a,b)=>hash(a)===hash(b);

async function contract(){
 const state=await lifecycle.validateRegistry(registry);
 const reader=await import('../../data/evidence-contracts-v3.js');
 const active=await import('../../data/evidence-active-router.js');
 ok(state.active==='2.0.0'&&state.states.get(VERSION)==='draft'&&reader.EVIDENCE_CONTRACT_VERSION===VERSION&&
    active.ACTIVE_EVIDENCE_RUNTIME_VERSION===state.active&&!active.READABLE_EVIDENCE_VERSIONS.includes(VERSION)&&
    same(state.schemas.get(VERSION),reader.evidenceJsonSchema()),'Expected registered draft v3 with active v2');
 return {reader,active,registrySha256:hash(registry)};
}

async function migrate(prior,preview,{reader,active}){
 const {evidence,audit}=await machine.registered(rules.batchId,'all');
 ok(audit.auditSha256===rules.machineAuditSha256&&evidence.manifestSha256===rules.manifestSha256,'Machine evidence changed');
 const drafts=new Map(evidence.drafts.map(d=>[d.id,d]));
 const measured=o=>({...tag(o),referenceMeasure:reader.referenceMeasureFor(o.seriesCode)});
 const bundle=structuredClone(prior.bundle);
 bundle.schemaVersion=VERSION;
 bundle.sources=bundle.sources.map(tag);
 bundle.citations=bundle.citations.map(tag);
 const refs=bundle.observations.source_published.map(measured);
 bundle.observations.source_published=refs;
 for(const a of preview.additions){
  const d=drafts.get(a.id);
  ok(d&&hash(d.observation)===a.observationSha256&&hash(d.citation)===a.citationSha256,'Unregistered draft or citation');
  // A series declaration binds attribution. It never substitutes for redistribution proof.
  const decision={...a,periodState:'reference-period-qualified',rightsState:'redistribution-proof-unresolved',rightsProofSha256:null};
  refs.push(measured(policy.referenceRecord(d,null,decision,preview.previewSha256)));
  bundle.citations.push(tag(d.citation));
 }
 const context=reader.evidenceContext(),out=reader.compileEvidenceBundle(bundle,context);
 ok(out.valid&&refs.length===15&&out.claims.length===0&&['reported','estimate','forecast'].every(k=>!out.observations[k].length)&&
    same(out.observations.source_published.map(o=>o.id),prior.bundle.observations.source_published.map(o=>o.id))&&
    same(out.citations.map(c=>c.id),prior.bundle.citations.map(c=>c.id)),'Draft graph or published subset invalid');
 ok(!active.compileVersionedEvidence(bundle,context).valid,'Active router accepted prospective contract');
 return bundle;
}

// Keep the private preview distinct from the five records returned by the publishing filter.
function previewRows(bundle,prior,preview){
 const originals=reference.projection(prior).rows,details=new Map(preview.additions.map(a=>[a.id,a]));
 return bundle.observations.source_published.map((o,i)=>{
  const a=details.get(o.id);
  const row=a?{id:o.id,economyId:o.economyId,value:o.value,unit:o.unit,periodStart:o.periodStart,periodEnd:o.periodEnd,
   periodBasis:o.periodBasis,label:o.classificationLabel,sourceVersion:a.sourceVersion,sourceUrl:a.locator.url,
   license:a.license,licenseUrl:a.licenseUrl,attribution:a.attribution,transformation:o.transformation.note}:originals[i];
  return {...row,seriesCode:o.seriesCode,referenceMeasure:o.referenceMeasure};
 });
}

// Only the first receipt is historical. The private journal cannot be installed as a v2 ledger.
async function simulate(baseSha,preview,sourceSha256){
 const prior=await reference.verifyGate(),legacy=await p.verifyReleaseGate();
 ok(preview?.kind==='gese-reference-append-preview'&&preview.policy===rules.policy&&preview.registrySha256===hash(rules)&&
    preview.previousId===prior.activeId&&prior.activeId===rules.referenceReleaseId&&prior.ledger.transactions.length===1&&
    preview.priorLedgerSha256===hash(prior.ledger)&&preview.priorSnapshotSha256===hash(prior.bundle)&&
    preview.legacyLedgerSha256===hash(legacy.ledger)&&preview.legacySnapshotSha256===hash(legacy.bundle)&&
    preview.priorCount===5&&preview.addedCount===10&&preview.totalCount===15&&preview.additions.length===10,
    'Complete private preview of the original five-row ledger required');
 const {referenceView}=await import('../../governance/reference-view.js');
 const draft=await contract(),snapshot=await migrate(prior,preview,draft);
 const original=reference.projection(prior),rows=previewRows(snapshot,prior,preview);
 const binding={baseSha,sourceSha256,previewSha256:preview.previewSha256,policy:preview.policy,
  policyRegistrySha256:preview.registrySha256,contractRegistrySha256:draft.registrySha256,
  legacyLedgerSha256:preview.legacyLedgerSha256,legacySnapshotSha256:preview.legacySnapshotSha256};
 const journal={simulationOnly:true,transactions:structuredClone(prior.ledger.transactions)};
 const snapshots=new Map([[prior.activeId,{bundle:prior.bundle,rows:original.rows}]]);
 let current=original;
 function transition(kind,target){
  const previousId=current.activeId,previous=snapshots.get(previousId);
  const next=kind==='append'?{bundle:snapshot,rows}:snapshots.get(target);
  ok(next&&previous&&target!==previousId,'Invalid simulation target');
  const plan={kind,target,previousId,...binding,simulationOnly:true,priorJournalSha256:hash(journal),
   priorSnapshotSha256:hash(previous.bundle),schemaVersion:next.bundle.schemaVersion,rowsSha256:hash(next.rows)};
  const receipt={plan,snapshotSha256:hash(next.bundle),count:next.rows.length};
  const id='REF.'+hash(receipt).slice(0,32);
  ok(!snapshots.has(id),'Duplicate simulation receipt');
  journal.transactions.push({id,...receipt});snapshots.set(id,next);
  current={schemaVersion:plan.schemaVersion,activeId:id,rows:next.rows,transactions:journal.transactions.length};
  ok(referenceView(current).valid,'Invalid isolated reference view');
  return current;
 }
 const projection=transition('append',null);
 const rolled=transition('rollback',prior.activeId);
 const restored=transition('restore',projection.activeId);
 const [,append,rollback,restore]=journal.transactions;
 ok(rollback.snapshotSha256===hash(prior.bundle)&&same(rolled.rows,original.rows)&&
    restore.snapshotSha256===append.snapshotSha256&&same(restored.rows,projection.rows)&&
    same(journal.transactions[0],prior.ledger.transactions[0]),'Reference restoration failed');
 const after=await reference.verifyGate(),formal=await p.verifyReleaseGate();
 ok(same(prior.ledger,after.ledger)&&same(prior.bundle,after.bundle)&&same(legacy.ledger,formal.ledger)&&
    same(legacy.bundle,formal.bundle),'Public history changed during simulation');
 return {journal,snapshot,projection,summary:{counts:journal.transactions.map(t=>t.count),publishedReferences:original.rows.length,
  unresolvedDrafts:preview.additions.length,formalCounts:p.counts(formal.bundle),snapshotRestored:true,publicHistoryUnchanged:true}};
}

async function prepare(input,baseSha){
 ok(typeof baseSha==='string'&&/^[0-9a-f]{40}$/.test(baseSha),'Trusted commit SHA required');
 // Rebuild the complete acquisition and policy report. Never accept detached rows or caller verdicts.
 const source=await series.verify(input);
 const rehearsal=await simulate(baseSha,source.preview,source.bundleSha256);
 const body={kind:KIND,format:1,baseSha,source,...rehearsal,simulationOnly:true,
  blockers:['draft-contract','unresolved-series-redistribution-proof'],...policy.BOUNDARY};
 return {...body,candidateSha256:hash(body)};
}
async function verify(candidate,baseSha){
 ok(candidate?.kind===KIND&&candidate.format===1&&candidate.baseSha===baseSha,'Unexpected candidate or stale base');
 const expected=await prepare(candidate.source,baseSha);
 ok(same(candidate,expected),'Private rehearsal incomplete or tampered');
 return expected;
}
function revision(){
 const git=(...args)=>execFileSync('git',args,{cwd:p.root,encoding:'utf8'}).trim();
 ok(!git('status','--porcelain'),'Use a clean checkout for private rehearsal');
 return git('rev-parse','HEAD');
}
async function main(){
 const [cmd,...args]=process.argv.slice(2);
 const create=cmd==='--prepare'&&args.length===2;
 ok(create||cmd==='--verify'&&args.length===1,'Use --prepare PRIVATE_STAGE64_JSON NEW_PRIVATE_JSON | --verify PRIVATE_JSON');
 if(create)io.location(args[1]);
 const base=revision(),input=io.read(args[0]);
 const b=await (create?prepare:verify)(input,base);
 ok(revision()===base,'Checkout changed during replay');
 if(create)io.write(args[1],b);
 console.log(p.json({status:'private-rehearsal-verified',baseSha:base,schemaVersion:VERSION,...b.summary,
  candidateSha256:b.candidateSha256,blockers:b.blockers,simulationOnly:true,...policy.BOUNDARY}));
}
if(require.main===module)main().catch(e=>{console.error(e instanceof SyntaxError?'Invalid private JSON':e.message);process.exitCode=1});
module.exports={prepare,verify};
