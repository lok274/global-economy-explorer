// Real Stage 68/69 replay with synthetic Stage 67 upstream fixtures only.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {mock}=require('node:test'),{spawnSync}=require('node:child_process');
const p=require('../scripts/publication/pipeline'),prior=require('../scripts/publication/observation-provider-evidence');
const i=require('../scripts/publication/provider-evidence-intake'),e=require('../scripts/publication/provider-evidence-history');
const c=require('../scripts/publication/provider-evidence-continuity');
const reg=require('../scripts/publication/provider-history-registry.json'),r68=require('../scripts/publication/provider-intake-registry.json');
const {hash}=p,sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const protectedFiles=()=>['data/reference-publication-ledger.json','data/publication-ledger.json','data/reference-publication.js','data/publication-state.js',
 'data/evidence-active-router.js','schemas/contracts/registry.json','data/evidence-contracts-v3.js'].map(f=>fs.readFileSync(path.join(p.root,f)));
const requests=r68.series.flatMap(seriesCode=>r68.economies.map(economyId=>{
 const id=['OBS',r68.sourceVersion,seriesCode,economyId,r68.year].join('.');
 return {id,seriesCode,economyId,year:r68.year,sourceVersion:r68.sourceVersion,rightsKey:hash([seriesCode,'rights']),
  lineageReceiptSha256:hash([id,'lineage']),locator:'https://api.worldbank.org/v2/country/'+economyId,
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
  const cp=await c.init(j,j.headSha256);assert.equal(cp.segments.length,1);assert.equal(cp.entries,0);
  assert.equal(cp.summary.awaitingResponses,10);assert.equal(cp.appendCapacityAvailable,true);assert.equal(cp.rolloverAvailable,false);
  assert.deepEqual(await c.verify(cp,cp.checkpointSha256,[j]),cp);
  assert.deepEqual(await c.recover(cp,cp.checkpointSha256,[j]),baseline);
  await assert.rejects(()=>c.init(j,hash('wrong head')),/Expected external head/);
  await assert.rejects(()=>c.verify(cp,hash('wrong token'),[j]),/external checkpoint/);
  await assert.rejects(()=>c.verify(cp,cp.checkpointSha256,[]),/Missing, extra/);
  await assert.rejects(()=>c.verify(cp,cp.checkpointSha256,[j,j]),/Missing, extra/);
  await assert.rejects(()=>c.prepareRollover(cp,cp.checkpointSha256,[j]),/Rollover unavailable/);
  const add=async(hist,n=0,label='a',claim='Synthetic A',raw=Buffer.from('synthetic opaque bytes'))=>{
   const d=await e.descriptor(hist,hist.headSha256,plan.requests[n].requestSha256);
   return e.append(hist,hist.headSha256,{...d,responseId:label,receivedAtUtc:'2026-12-20T06:00:00.000Z',
    claimedSender:'synthetic sender',claims:{...d.claims,providerName:claim}},raw);
  };
  const a=await add(j),b=await add(a,1,'b'),fork=await add(j,2,'fork');
  const ca=await c.advance(cp,cp.checkpointSha256,[j],a,a.headSha256);
  assert.equal(ca.entries,1);assert.equal(ca.segments[0].genesisSha256,cp.segments[0].genesisSha256);
  await assert.rejects(()=>c.advance(ca,ca.checkpointSha256,[a],a,a.headSha256),/strict descendant/);
  await assert.rejects(()=>c.advance(ca,ca.checkpointSha256,[a],j,j.headSha256),/strict descendant/);
  await assert.rejects(()=>c.advance(ca,ca.checkpointSha256,[a],fork,fork.headSha256),/strict descendant/);
  await assert.rejects(()=>c.advance(ca,cp.checkpointSha256,[a],b,b.headSha256),/external checkpoint/);
  await assert.rejects(()=>c.advance(ca,ca.checkpointSha256,[a],b,a.headSha256),/Expected external head/);
  await assert.rejects(()=>c.verify(ca,ca.checkpointSha256,[j]),/Segment identity/);
  const cb=await c.advance(ca,ca.checkpointSha256,[a],b,b.headSha256);
  assert.equal(cb.summary.sharedArtifacts,1);
  let full=b;for(let n=2;n<16;n++)full=await add(full);
  const cf=await c.advance(cb,cb.checkpointSha256,[b],full,full.headSha256);
  assert.equal(cf.entries,16);assert.equal(cf.rolloverAvailable,true);assert.equal(cf.appendCapacityAvailable,false);
  const next=await c.prepareRollover(cf,cf.checkpointSha256,[full]);
  assert.equal(next.entries.length,0);assert.deepEqual(next.baseline,await e.materialize(full,full.headSha256));
  const notExact=await e.init(await e.materialize(b,b.headSha256));
  await assert.rejects(()=>c.advance(cf,cf.checkpointSha256,[full],notExact,notExact.headSha256),/exact preceding materialization/);
  const nextAdded=await add(next,0,'a','Synthetic conflicting claim',Buffer.from('different'));
  await assert.rejects(()=>c.advance(cf,cf.checkpointSha256,[full],nextAdded,nextAdded.headSha256),/explicit empty rollover/);
  const rolled=await c.advance(cf,cf.checkpointSha256,[full],next,next.headSha256);
  assert.equal(rolled.entries,16);assert.equal(rolled.segments.length,2);
  assert.deepEqual(rolled.segments[0],cf.segments[0]);assert.deepEqual(rolled.summary,cf.summary);
  const latest=await c.advance(rolled,rolled.checkpointSha256,[full,next],nextAdded,nextAdded.headSha256);
  assert.equal(latest.entries,17);assert.equal(latest.summary.inputRecords,17);assert.equal(latest.summary.conflictingRows,1);
  assert.equal(latest.summary.sharedArtifacts,1);assert.equal(latest.summary.duplicateOccurrences,14);
  assert.equal(latest.summary.exactProviderRows,0);assert.equal(latest.summary.redistributionQualifiedRows,0);
  assert.equal(latest.summary.referenceEligible,0);assert.equal(latest.summary.formalEligible,0);
  assert.deepEqual(await c.recover(latest,latest.checkpointSha256,[full,nextAdded]),await e.materialize(nextAdded,nextAdded.headSha256));
  assert.deepEqual(await c.verify(latest,latest.checkpointSha256,[full,nextAdded]),latest);
  await assert.rejects(()=>c.verify(latest,latest.checkpointSha256,[nextAdded,full]),/Segment identity/);
  await assert.rejects(()=>c.verify(latest,latest.checkpointSha256,[nextAdded]),/Missing, extra/);
  await assert.rejects(()=>c.verify(latest,latest.checkpointSha256,[full,next]),/Segment identity/);
  await assert.rejects(()=>c.verify(latest,latest.checkpointSha256,[full,full]),/Segment identity/);
  // Even a rehashed manifest cannot replace an external token or pass a mismatched replay.
  for(const mutate of [
   f=>f.segments[0].sequence=2,f=>f.segments[0].headSha256=hash('forged head'),
   f=>f.segments[0].latestBundleSha256=hash('forged bundle'),f=>f.segments[1].baselineBundleSha256=hash('forged base'),
   f=>f.entries=16,f=>f.initialRecords=1,f=>f.latestHeadSha256=hash('forged tail'),f=>f.sourceBundleSha256=hash('forged source'),
   f=>f.summary.referenceEligible=10,f=>f.summary.duplicateOccurrences=0,f=>f.publicationAllowed=true,
   f=>f.automaticMergeAllowed=true,f=>f.rolloverAvailable=true,f=>f.appendCapacityAvailable=false
  ]){
   const f=structuredClone(latest);mutate(f);delete f.checkpointSha256;f.checkpointSha256=hash(f);
   await assert.rejects(()=>c.verify(f,latest.checkpointSha256,[full,nextAdded]),/external checkpoint/);
   await assert.rejects(()=>c.verify(f,f.checkpointSha256,[full,nextAdded]),/differs|Expected external head/);
  }
  // Four segments, exactly 64 cumulative responses. Rollover never resets the Stage 68 limits.
  let tail=nextAdded,cur=latest,files=[full,tail];
  for(let segment=2;segment<=4;segment++){
   const old=tail;
   while(tail.entries.length<16)tail=await add(tail);
   cur=await c.advance(cur,cur.checkpointSha256,files,tail,tail.headSha256);
   files=[...files.slice(0,-1),tail];
   assert.equal(cur.summary.inputRecords,segment*16);
   if(segment<4){
    tail=await c.prepareRollover(cur,cur.checkpointSha256,files);
    cur=await c.advance(cur,cur.checkpointSha256,files,tail,tail.headSha256);
    files.push(tail);
   }
   assert.equal(old.baseline.bundleSha256,files[segment-1].baseline.bundleSha256);
  }
  assert.equal(cur.segments.length,4);assert.equal(cur.entries,64);
  assert.equal(cur.rolloverAvailable,false);assert.equal(cur.appendCapacityAvailable,false);
  assert.equal((await c.recover(cur,cur.checkpointSha256,files)).input.responses.length,64);
  await assert.rejects(()=>c.prepareRollover(cur,cur.checkpointSha256,files),/Rollover unavailable/);
  // A first checkpoint may legitimately contain preexisting Stage 68 response records; count once.
  const pre=await e.init(await e.materialize(a,a.headSha256)),pc=await c.init(pre,pre.headSha256);
  assert.equal(pc.initialRecords,1);assert.equal(pc.entries,0);assert.equal(pc.summary.inputRecords,1);
  const response=a.entries[0].response,big=Buffer.alloc(reg.maxArtifactBytes,65);
  const art={mediaType:'application/pdf',byteLength:big.length,sha256:sha(big),bodyBase64:big.toString('base64')};
  const fullInput={...baseline.input,responses:Array.from({length:8},(_,n)=>({...response,responseId:'large-'+n,artifact:art}))};
  const byteFull=await e.init(await i.reconcile(fixture,fullInput)),bc=await c.init(byteFull,byteFull.headSha256);
  assert.equal(bc.appendCapacityAvailable,false);assert.equal(bc.summary.totalArtifactBytes,reg.maxTotalArtifactBytes);
  // No action path for grant, merge, publish, source fetch or deployment.
 }finally{stub.mock.restore()}
 for(const flag of ['--grant','--send','--publish','--deploy','--activate','--install','--fetch','--merge','--truncate']){
  const r=spawnSync(process.execPath,['scripts/publication/provider-evidence-continuity.js',flag,'x'],{cwd:p.root,encoding:'utf8'});
  assert.equal(r.status,1);assert.match(r.stderr,/Use --init/);
 }
 assert.deepEqual(protectedFiles(),before);
 console.log('Stage 70 provider continuity passed: external checkpoint, strict descendants, full rollover, exact recovery, 4 segments/64 responses, conflicts, 14 rehashed mutations, cumulative bytes and closed gates.');
})().catch(e=>{console.error(e);process.exitCode=1});
