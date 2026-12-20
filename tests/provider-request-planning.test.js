// Real Stage 68–70 replay with synthetic Stage 67 upstream fixture only.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {mock}=require('node:test'),{spawnSync}=require('node:child_process');
const p=require('../scripts/publication/pipeline'),prior=require('../scripts/publication/observation-provider-evidence');
const i=require('../scripts/publication/provider-evidence-intake'),e=require('../scripts/publication/provider-evidence-history');
const c=require('../scripts/publication/provider-evidence-continuity'),w=require('../scripts/publication/provider-request-planning');
const reg=require('../scripts/publication/provider-history-registry.json'),r68=require('../scripts/publication/provider-intake-registry.json');
const {hash}=p,sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const protectedFiles=()=>['data/reference-publication-ledger.json','data/publication-ledger.json','data/reference-publication.js','data/publication-state.js',
 'data/evidence-active-router.js','schemas/contracts/registry.json','data/evidence-contracts-v3.js'].map(f=>fs.readFileSync(path.join(p.root,f)));
const requests=r68.series.flatMap(seriesCode=>r68.economies.map(economyId=>{
 const id=['OBS',r68.sourceVersion,seriesCode,economyId,r68.year].join('.');
 return {id,seriesCode,economyId,year:r68.year,sourceVersion:r68.sourceVersion,rightsKey:hash([seriesCode,'rights']),
  lineageReceiptSha256:hash([id,'lineage']),locator:'https://api.worldbank.org/v2/country/'+economyId+'/indicator/'+seriesCode+'?source=2&date='+r68.year+'&format=json&footnote=y',
  contactContext:'https://datahelpdesk.worldbank.org/knowledgebase',requiredEvidence:['provider','release','conditions'],state:'evidence-required-not-submitted'};
}));
const fixture={kind:'gese-observation-provider-bundle',format:1,bundleSha256:hash('fixture bundle'),plan:{registrySha256:r68.stage67RegistrySha256},
 report:{registrySha256:r68.stage67RegistrySha256,reportSha256:hash('fixture report'),referenceLedgerSha256:r68.referenceLedgerSha256,
  legacyLedgerSha256:r68.legacyLedgerSha256,summary:{selected:10,existingReferences:5,exactProviderRows:0,redistributionQualifiedRows:0,referenceEligible:0,formalEligible:0},
  activationReady:false,evidenceRequests:requests,rows:requests.map(r=>({...r,providerOrigin:'unresolved',rightsProofSha256:null,referenceEligible:false,formalEligible:false}))}};
(async()=>{
 const before=protectedFiles(),stub=mock.method(prior,'verify',async s=>{assert.deepEqual(s,fixture);return structuredClone(fixture)});
 try{
  const plan=await i.prepare(fixture),baseline=await i.reconcile(fixture,i.template(plan)),j=await e.init(baseline);
  const cp=await c.init(j,j.headSha256),list=await w.prepare(cp,cp.checkpointSha256,[j]);
  assert.equal(list.tasks.length,10);assert.equal(list.summary.awaitingResponses,10);assert.equal(list.summary.missingDeclarations,50);
  assert.equal(list.summary.actions['obtain-original-evidence'],10);assert.equal(list.bySeries.length,2);
  assert(list.bySeries.every(g=>g.requests===5&&g.actions['obtain-original-evidence']===5&&g.missingDeclarations===25));
  assert(list.tasks.every(t=>t.questions.length===5&&t.questions.every(q=>q.context==='missing-declaration')));
  assert.deepEqual(await w.verify(list,cp,cp.checkpointSha256,[j]),list);
  const q0=list.tasks[0].requestSha256,packet=await w.packet(list,q0,cp,cp.checkpointSha256,[j]);
  assert.equal(packet.requestSha256,q0);assert.equal(packet.deliveryState,'unsent-local-draft');assert.equal(packet.sentByTool,false);
  assert.match(packet.draftText,/Economy code: IDN/);assert.match(packet.draftText,/Indicator code: NV.SRV.TOTL.ZS/);
  assert.match(packet.draftText,/Observation year: 2024/);assert.match(packet.draftText,/Archived WDI snapshot date: 2026-12-16/);
  assert.match(packet.draftText,/version-specific terms/);assert.match(packet.draftText,/no redistribution permission or publication approval is assumed/);
  for(const secret of [cp.checkpointSha256,list.worklistSha256,packet.requestSha256,packet.lineageReceiptSha256,list.tasks[0].rightsKey])
   assert(!packet.draftText.includes(secret),'Draft leaked private identity');
  assert.deepEqual(await w.verifyPacket(packet,list,cp,cp.checkpointSha256,[j]),packet);
  for(const t of list.tasks){
   const z=await w.packet(list,t.requestSha256,cp,cp.checkpointSha256,[j]);
   assert(z.draftText.includes('Economy code: '+t.economyId));assert(z.draftText.includes('Indicator code: '+t.seriesCode));
   assert.equal(z.requestSha256,t.requestSha256);
  }
  await assert.rejects(()=>w.prepare(cp,hash('wrong token'),[j]),/external checkpoint/);
  await assert.rejects(()=>w.prepare(cp,cp.checkpointSha256,[]),/Missing, extra/);
  await assert.rejects(()=>w.prepare(cp,cp.checkpointSha256,[j,j]),/Missing, extra/);
  await assert.rejects(()=>w.packet(list,hash('wrong request'),cp,cp.checkpointSha256,[j]),/Unknown request/);
  const row=async(hist,n,label,claims,raw)=>{
   const d=await e.descriptor(hist,hist.headSha256,plan.requests[n].requestSha256);
   return e.append(hist,hist.headSha256,{...d,responseId:label,receivedAtUtc:'2026-12-20T06:00:00.000Z',
    claimedSender:'private-sender-fixture',claimedLocator:'private-locator-fixture',claims:{...d.claims,...claims}},Buffer.from(raw));
  };
  const a=await row(j,0,'private-id-a',{providerName:'private-untrusted-claim-A'},'private-opaque-data');
  const dup=await row(a,0,'private-id-a',{providerName:'private-untrusted-claim-A'},'private-opaque-data');
  const b=await row(dup,1,'private-id-b',{providerName:'private-untrusted-claim-B'},'private-opaque-data');
  const conflicted=await row(b,0,'private-id-a',{providerName:'private-untrusted-claim-C'},'private-different-doc');
  const allClaims=Object.fromEntries(r68.claimFields.map(k=>[k,'private-claim-'+k]));
  const full=await row(conflicted,2,'private-id-c',allClaims,'private-other-doc');
  const mixed=await row(full,3,'private-id-d',{providerRelease:'private-claim-release'},'private-last-doc');
  const next=await c.advance(cp,cp.checkpointSha256,[j],mixed,mixed.headSha256);
  const work=await w.prepare(next,next.checkpointSha256,[mixed]),[t0,t1,t2,t3]=work.tasks;
  assert.equal(work.summary.awaitingResponses,6);assert.equal(work.summary.inputRecords,6);
  assert.equal(work.summary.actions['obtain-original-evidence'],6);
  assert.equal(work.summary.actions['resolve-declared-conflicts'],1);
  assert.equal(work.summary.actions['obtain-exact-row-binding'],1);
  assert.equal(work.summary.actions['obtain-authoritative-corroboration'],2);
  assert.equal(work.summary.sharedBindingGaps,2);assert.equal(work.summary.conflictingRows,1);
  assert.equal(work.summary.missingDeclarations,42);assert.equal(t0.uniqueResponseReceipts,2);
  assert.equal(t0.identityConflict,true);assert.equal(t0.sharedArtifactNeedsRowBinding,true);
  assert.deepEqual(t0.questions.map(q=>q.id).slice(-3),['identityConflict','fieldConflict','sharedArtifact']);
  assert.equal(t0.questions[0].context,'conflicting-declarations');assert.equal(t1.questions.at(-1).id,'sharedArtifact');
  assert.equal(t2.questions.length,5);assert(t2.questions.every(q=>q.context==='declared-not-authenticated'));
  assert.equal(t2.missingClaimFields.length,0);assert.equal(t2.referenceEligible,false);assert.equal(t2.formalEligible,false);
  assert.equal(t3.questions.find(q=>q.id==='providerRelease').context,'declared-not-authenticated');
  assert.equal(t3.questions.find(q=>q.id==='redistributionBasis').context,'missing-declaration');
  assert.equal(work.summary.exactProviderRows,0);assert.equal(work.summary.redistributionQualifiedRows,0);assert.equal(work.summary.referenceEligible,0);
  const draft=await w.packet(work,q0,next,next.checkpointSha256,[mixed]);
  assert.match(draft.draftText,/clarify the authoritative source/);assert.match(draft.draftText,/exact row or scope/);
  for(const secret of ['private-sender-fixture','private-locator-fixture','private-id-a','private-untrusted-claim-A','private-untrusted-claim-C','private-claim-providerName',Buffer.from('private-opaque-data').toString('base64'),sha(Buffer.from('private-opaque-data'))]){
   assert(!JSON.stringify(work).includes(secret));assert(!JSON.stringify(draft).includes(secret));
  }
  for(const receipt of mixed.latestReport.receipts)assert(!JSON.stringify(work).includes(receipt.receiptSha256));
  await assert.rejects(()=>w.verify(list,next,next.checkpointSha256,[mixed]),/Stale, incomplete/);
  await assert.rejects(()=>w.verifyPacket(packet,work,next,next.checkpointSha256,[mixed]),/Stale, incomplete/);
  for(const mutate of [
   f=>f.tasks.pop(),f=>f.tasks.reverse(),f=>f.tasks[0].requestSha256=hash('forge'),f=>f.tasks[0].questions=[],
   f=>f.tasks[0].state='unregistered-response-context',f=>f.tasks[0].blockers=[],f=>f.tasks[0].action='obtain-original-evidence',
   f=>f.summary.referenceEligible=10,f=>f.summary.missingDeclarations=0,f=>f.bySeries[0].requests=9,
   f=>f.checkpointSha256=hash('fake checkpoint'),f=>f.publicationAllowed=true,f=>f.sentByTool=true
  ]){
   const f=structuredClone(work);mutate(f);delete f.worklistSha256;f.worklistSha256=hash(f);
   await assert.rejects(()=>w.verify(f,next,next.checkpointSha256,[mixed]),/Stale, incomplete/);
  }
  for(const mutate of [
   f=>f.draftText+='\nClaimed approval',f=>f.requestSha256=work.tasks[1].requestSha256,
   f=>f.checkpointSha256=hash('wrong'),f=>f.deliveryState='sent',f=>f.sentByTool=true,f=>f.publicationAllowed=true
  ]){
   const f=structuredClone(draft);mutate(f);delete f.packetSha256;f.packetSha256=hash(f);
   await assert.rejects(()=>w.verifyPacket(f,work,next,next.checkpointSha256,[mixed]),/Stale, incomplete/);
  }
  assert.deepEqual(await w.verifyPacket(draft,work,next,next.checkpointSha256,[mixed]),draft);
 }finally{stub.mock.restore()}
 for(const flag of ['--send','--publish','--grant','--activate','--install','--fetch','--merge','--deploy','--mark-sent']){
  const r=spawnSync(process.execPath,['scripts/publication/provider-request-planning.js',flag,'x'],{cwd:p.root,encoding:'utf8'});
  assert.equal(r.status,1);assert.match(r.stderr,/Use --prepare/);
 }
 assert.deepEqual(protectedFiles(),before);
 console.log('Stage 71 provider request planning passed: 10 exact requests, 2 series, 4 action classes, privacy projection, duplicate/conflict/sharing preservation, 19 rehashed mutations, stale checkpoint rejection, unsent packets and closed gates.');
})().catch(e=>{console.error(e);process.exitCode=1});
