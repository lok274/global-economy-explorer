// Real Stage 68–71 replay with synthetic Stage 67 upstream fixture only.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {mock}=require('node:test'),{spawnSync}=require('node:child_process');
const p=require('../scripts/publication/pipeline'),prior=require('../scripts/publication/observation-provider-evidence');
const i=require('../scripts/publication/provider-evidence-intake'),e=require('../scripts/publication/provider-evidence-history');
const c=require('../scripts/publication/provider-evidence-continuity'),w=require('../scripts/publication/provider-request-planning');
const b=require('../scripts/publication/provider-request-batch');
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
  const packetSet=async(l,checkpoint,hist)=>{
   const out=[];
   for(const t of l.tasks)out.push(await w.packet(l,t.requestSha256,checkpoint,checkpoint.checkpointSha256,[hist]));
   return out;
  };
  const packets=await packetSet(list,cp,j),batch=await b.prepare(list,cp,cp.checkpointSha256,[j],packets);
  assert.equal(batch.groups.length,2);assert.equal(batch.summary.coveredRequests,10);assert.equal(batch.summary.verifiedIndividualPackets,10);
  assert.equal(batch.summary.questionApplications,50);assert.equal(batch.summary.missingDeclarations,50);
  assert.equal(batch.summary.awaitingResponses,10);assert.equal(batch.summary.existingReferences,5);assert.equal(batch.sentByTool,false);
  for(const g of batch.groups){
   assert.equal(g.rowCount,5);assert.equal(g.questionApplications,25);
   assert.deepEqual(g.rows.map(x=>x.economyId),r68.economies);
   assert(g.rows.every(x=>x.seriesCode===g.seriesCode&&x.questionIds.length===5));
   assert.match(g.draftText,/separately for EACH observation/);
   assert.match(g.draftText,/do not assume a common provider, source release or redistribution basis/);
   assert.match(g.draftText,/No redistribution permission or publication approval is assumed/);
   for(const row of g.rows){
    assert(g.draftText.includes('Economy code: '+row.economyId));
    assert(g.draftText.includes(row.locator));
    assert(g.draftText.includes('Q1, Q2, Q3, Q4 and Q5 for '+row.economyId));
    for(const v of [row.requestSha256,row.taskSha256,row.lineageReceiptSha256,row.packetSha256,row.observationId,row.sourceVersion])
     assert(!g.draftText.includes(v),'Draft text leaked private binding');
   }
   assert.equal((g.draftText.match(/Economy code:/g)||[]).length,5);assert(g.draftText.includes('Archived WDI snapshot date: 2026-12-16'));
   assert(!g.draftText.includes(cp.checkpointSha256));assert(!g.draftText.includes(list.worklistSha256));
   assert.equal(sha(Buffer.from(g.draftText)),g.draftTextSha256);assert.equal(Buffer.byteLength(g.draftText),g.draftTextBytes);
   const text=await b.render(batch,g.seriesCode,list,cp,cp.checkpointSha256,[j],packets);
   assert.deepEqual(text,Buffer.from(g.draftText));assert.equal((await b.verifyText(text,batch,g.seriesCode,list,cp,cp.checkpointSha256,[j],packets)).textSha256,g.draftTextSha256);
  }
  const [g0,g1]=batch.groups;
  assert.deepEqual(await b.verify(batch,list,cp,cp.checkpointSha256,[j],[...packets].reverse()),batch);
  await assert.rejects(()=>b.prepare(list,cp,cp.checkpointSha256,[j],packets.slice(1)),/exactly ten/);
  await assert.rejects(()=>b.prepare(list,cp,cp.checkpointSha256,[j],[...packets,packets[0]]),/exactly ten/);
  await assert.rejects(()=>b.prepare(list,cp,cp.checkpointSha256,[j],[...packets.slice(1),packets[1]]),/duplicate individual/);
  const wrong=structuredClone(packets[0]);wrong.requestSha256=hash('other request');delete wrong.packetSha256;wrong.packetSha256=hash(wrong);
  await assert.rejects(()=>b.prepare(list,cp,cp.checkpointSha256,[j],[wrong,...packets.slice(1)]),/do not cover exact/);
  const forge=structuredClone(packets[0]);forge.draftText+='\nUnauthorized approval';delete forge.packetSha256;forge.packetSha256=hash(forge);
  await assert.rejects(()=>b.prepare(list,cp,cp.checkpointSha256,[j],[forge,...packets.slice(1)]),/Stale, incomplete/);
  await assert.rejects(()=>b.prepare(list,cp,hash('wrong checkpoint'),[j],packets),/external checkpoint/);
  await assert.rejects(()=>b.render(batch,'unknown',list,cp,cp.checkpointSha256,[j],packets),/exact registered series/);
  for(const raw of [Buffer.from(g0.draftText+'\n'),Buffer.from(g0.draftText.replace('IDN','XXX')),Buffer.from(g1.draftText)]){
   await assert.rejects(()=>b.verifyText(raw,batch,g0.seriesCode,list,cp,cp.checkpointSha256,[j],packets),/modified batch text/);
  }
  await assert.rejects(()=>b.verifyText(Buffer.alloc(0),batch,g0.seriesCode,list,cp,cp.checkpointSha256,[j],packets),/Invalid text bytes/);
  await assert.rejects(()=>b.verifyText(Buffer.alloc(16385),batch,g0.seriesCode,list,cp,cp.checkpointSha256,[j],packets),/Invalid text bytes/);
  const add=async(hist,n,label,claims,raw)=>{
   const d=await e.descriptor(hist,hist.headSha256,plan.requests[n].requestSha256);
   return e.append(hist,hist.headSha256,{...d,responseId:label,receivedAtUtc:'2026-12-20T06:00:00.000Z',claimedSender:'private-secret-sender',
    claimedLocator:'private-secret-locator',claims:{...d.claims,...claims}},Buffer.from(raw));
  };
  const a=await add(j,0,'private-secret-id',{providerName:'private-secret-claim-A'},'private-secret-artifact');
  const shared=await add(a,1,'private-secret-id-b',{providerName:'private-secret-claim-B'},'private-secret-artifact');
  const conflict=await add(shared,0,'private-secret-id',{providerName:'private-secret-claim-C'},'private-secret-doc');
  const allClaims=Object.fromEntries(r68.claimFields.map(k=>[k,'private-secret-'+k]));
  const mixed=await add(conflict,5,'private-secret-id-c',allClaims,'private-secret-other');
  const next=await c.advance(cp,cp.checkpointSha256,[j],mixed,mixed.headSha256),work=await w.prepare(next,next.checkpointSha256,[mixed]);
  const nextPackets=await packetSet(work,next,mixed),v=await b.prepare(work,next,next.checkpointSha256,[mixed],nextPackets);
  assert.equal(v.summary.questionApplications,54);assert.equal(v.summary.conflictingRows,1);assert.equal(v.summary.sharedBindingGaps,2);
  assert.equal(v.summary.missingDeclarations,43);assert.equal(v.summary.awaitingResponses,7);
  const [first,second]=v.groups;
  assert.deepEqual(first.rows[0].questionIds.slice(-3),['identityConflict','fieldConflict','sharedArtifact']);
  assert.deepEqual(first.rows[1].questionIds.slice(-1),['sharedArtifact']);
  assert.equal(first.questionApplications,29);assert.equal(second.questionApplications,25);
  assert.equal((first.draftText.match(/Additional question for IDN:/g)||[]).length,3);
  assert.equal((first.draftText.match(/Additional question for IND:/g)||[]).length,1);
  assert(!second.draftText.includes('Additional question'));assert.equal(second.rows[0].missingDeclarations,0);
  assert.equal(v.summary.exactProviderRows,0);assert.equal(v.summary.redistributionQualifiedRows,0);assert.equal(v.summary.referenceEligible,0);assert.equal(v.summary.formalEligible,0);
  for(const secret of ['private-secret-sender','private-secret-locator','private-secret-id','private-secret-claim',Buffer.from('private-secret-artifact').toString('base64'),sha(Buffer.from('private-secret-artifact'))]){
   assert(!JSON.stringify(v).includes(secret));
  }
  for(const receipt of mixed.latestReport.receipts)assert(!JSON.stringify(v).includes(receipt.receiptSha256));
  await assert.rejects(()=>b.verify(batch,work,next,next.checkpointSha256,[mixed],nextPackets),/Stale, incomplete/);
  await assert.rejects(()=>b.verify(batch,list,next,next.checkpointSha256,[mixed],packets),/Stale, incomplete/);
  await assert.rejects(()=>b.prepare(work,next,next.checkpointSha256,[mixed],packets),/Stale, incomplete/);
  for(const mutate of [
   f=>f.groups.pop(),f=>f.groups.reverse(),f=>f.groups[0].rows.pop(),f=>f.groups[0].rows.reverse(),
   f=>f.groups[0].rows[0].packetSha256=hash('fake packet'),f=>f.groups[0].rows[0].questionIds=[],
   f=>f.groups[0].draftText+='\nClaimed approval',f=>f.groups[0].draftTextSha256=hash('other'),
   f=>f.summary.coveredRequests=9,f=>f.summary.questionApplications=1,f=>f.checkpointSha256=hash('other cp'),
   f=>f.publicationAllowed=true,f=>f.sentByTool=true,f=>f.groups[0].deliveryState='sent'
  ]){
   const f=structuredClone(v);mutate(f);
   for(const g of f.groups){delete g.groupSha256;g.groupSha256=hash({policy:f.policy,...g})}
   delete f.batchSha256;f.batchSha256=hash(f);
   await assert.rejects(()=>b.verify(f,work,next,next.checkpointSha256,[mixed],nextPackets),/Stale, incomplete/);
  }
  assert.deepEqual(await b.verify(v,work,next,next.checkpointSha256,[mixed],nextPackets),v);
 }finally{stub.mock.restore()}
 for(const flag of ['--send','--submit','--mark-sent','--publish','--grant','--activate','--install','--fetch','--deploy','--merge']){
  const r=spawnSync(process.execPath,['scripts/publication/provider-request-batch.js',flag,'x'],{cwd:p.root,encoding:'utf8'});
  assert.equal(r.status,1);assert.match(r.stderr,/Use --prepare/);
 }
 assert.deepEqual(protectedFiles(),before);
 console.log('Stage 72 provider request batch passed: 10 exact packets, two series, 50 row-question applications, targeted follow-ups, 14 rehashed mutations, exact UTF-8 text, stale/duplicate/incomplete rejection, closed gates.');
})().catch(e=>{console.error(e);process.exitCode=1});
