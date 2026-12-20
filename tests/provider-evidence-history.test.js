// Real Stage 68 intake with synthetic Stage 67 source and opaque response bytes.
// Actual Stage 68 zero-response baseline is replayed privately outside CI.
const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),crypto=require('node:crypto');
const {mock}=require('node:test'),{spawnSync}=require('node:child_process');
const p=require('../scripts/publication/pipeline'),prior=require('../scripts/publication/observation-provider-evidence');
const i=require('../scripts/publication/provider-evidence-intake'),e=require('../scripts/publication/provider-evidence-history');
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
 const before=protectedFiles(),tmp=fs.mkdtempSync(path.join(fs.realpathSync(os.tmpdir()),'gese-stage69-'));
 try{
  const raw=Buffer.from([0,255,7,9,22]),file=path.join(tmp,'opaque.bin');
  fs.writeFileSync(file,raw,{mode:0o600});assert.deepEqual(e.readBytes(file),raw);
  assert.throws(()=>e.readBytes(file,0),/byte bound/);assert.throws(()=>e.readBytes(file,4),/oversized/);
  assert.throws(()=>e.readBytes('relative.bin'),/absolute private/);
  assert.throws(()=>e.readBytes(path.join(p.root,'README.md')),/outside the checkout/);
  const nested=path.join(tmp,'another-worktree');fs.mkdirSync(nested);fs.writeFileSync(path.join(nested,'.git'),'gitdir: synthetic');
  const internal=path.join(nested,'private.bin');fs.writeFileSync(internal,raw);
  assert.throws(()=>e.readBytes(internal),/outside every Git checkout/);
  const empty=path.join(tmp,'empty.bin');fs.writeFileSync(empty,'');assert.throws(()=>e.readBytes(empty),/oversized/);
  const large=path.join(tmp,'large.bin');fs.writeFileSync(large,Buffer.alloc(reg.maxArtifactBytes+1));assert.throws(()=>e.readBytes(large),/oversized/);
  const link=path.join(tmp,'linked.bin');fs.symlinkSync(file,link);assert.throws(()=>e.readBytes(link));
  const dir=path.join(tmp,'directory');fs.mkdirSync(dir);assert.throws(()=>e.readBytes(dir),/nonregular/);
  const linkedParent=path.join(tmp,'linked-parent');fs.symlinkSync(tmp,linkedParent,'dir');assert.throws(()=>e.readBytes(path.join(linkedParent,'opaque.bin')),/symlink-free/);
  if(process.platform!=='win32'){
   const fifo=path.join(tmp,'fifo'),s=spawnSync('mkfifo',[fifo]);assert.equal(s.status,0);assert.throws(()=>e.readBytes(fifo),/nonregular/);
  }
  await assert.rejects(()=>e.init({}),/Invalid private provider intake bundle/);
  const stub=mock.method(prior,'verify',async s=>{assert.deepEqual(s,fixture);return structuredClone(fixture)});
  try{
   const plan=await i.prepare(fixture),baseline=await i.reconcile(fixture,i.template(plan));
   const j=await e.init(baseline);assert.equal(j.stage68Base,reg.stage68Base);assert.equal(j.entries.length,0);
   assert.equal(j.latestReport.summary.awaitingResponses,10);assert.equal(j.headSha256,j.genesis.genesisSha256);
   assert.deepEqual(await e.verify(j,j.headSha256),j);assert.deepEqual(await e.materialize(j,j.headSha256),baseline);
   await assert.rejects(()=>e.verify(j),/Expected external head/);
   await assert.rejects(()=>e.verify(j,hash('wrong head')),/Expected external head/);
   await assert.rejects(()=>e.descriptor(j,j.headSha256,hash('unknown request')),/Unknown request/);
   const desc=async(hist,idx,responseId='synthetic-reply',provider=null)=>{
    const d=await e.descriptor(hist,hist.headSha256,plan.requests[idx].requestSha256);
    assert.equal(d.responseId,null);assert.equal(d.receivedAtUtc,null);assert.equal(d.claimedSender,null);
    return {...d,responseId,receivedAtUtc:'2026-12-20T06:00:00.000Z',claimedSender:'Synthetic sender',
     claims:{...d.claims,providerName:provider},mediaType:'application/pdf'};
   };
   const a=await desc(j,0,'reply-a','Synthetic provider A'),j1=await e.append(j,j.headSha256,a,e.readBytes(file));
   assert.equal(j1.entries.length,1);assert.equal(j.entries.length,0);assert.equal(j1.entries[0].previousHeadSha256,j.headSha256);
   const response=j1.entries[0].response;assert.equal(response.observationId,plan.requests[0].observationId);
   assert.equal(response.lineageReceiptSha256,plan.requests[0].lineageReceiptSha256);
   assert.equal(response.artifact.sha256,sha(raw));assert.equal(response.artifact.bodyBase64,raw.toString('base64'));
   assert.equal(j1.latestReport.summary.rowsWithResponseContext,1);assert.equal(j1.latestReport.rows[0].state,'unregistered-response-context');
   assert.deepEqual(await e.verify(j1,j1.headSha256),j1);
   const m1=await e.materialize(j1,j1.headSha256);assert.deepEqual(await i.verify(m1),m1);assert.equal(m1.bundleSha256,j1.latestBundleSha256);
   // Old head or old descriptor cannot silently append to a changed history.
   await assert.rejects(()=>e.append(j1,j.headSha256,a,raw),/Expected external head/);
   await assert.rejects(()=>e.append(j1,j1.headSha256,a,raw),/stale file descriptor/);
   await assert.rejects(()=>e.verify(j,j1.headSha256),/Expected external head/);
   const j2=await e.append(j1,j1.headSha256,await desc(j1,0,'reply-a','Synthetic provider A'),raw);
   assert.equal(j2.latestReport.summary.duplicateOccurrences,1);assert.equal(j2.entries[1].inputRecords,2);
   assert.deepEqual(j2.entries[0],j1.entries[0]);assert.deepEqual(j2.baseline,j.baseline);
   const j3=await e.append(j2,j2.headSha256,await desc(j2,1,'reply-b','Another row'),raw);
   assert.equal(j3.latestReport.summary.sharedArtifacts,1);
   assert.equal(j3.latestReport.rows[0].state,'shared-artifact-needs-row-binding');assert.equal(j3.latestReport.rows[1].state,'shared-artifact-needs-row-binding');
   assert.equal(j3.entries.at(-1).changedRows.length,2);
   const j4=await e.append(j3,j3.headSha256,await desc(j3,0,'reply-a','Changed claimed provider'),Buffer.from('different opaque bytes'));
   assert.equal(j4.latestReport.summary.conflictingRows,1);assert.equal(j4.latestReport.rows[0].state,'conflicting-response-context');
   assert.equal(j4.latestReport.summary.exactProviderRows,0);assert.equal(j4.latestReport.summary.redistributionQualifiedRows,0);
   assert.equal(j4.latestReport.summary.referenceEligible,0);assert.equal(j4.latestReport.summary.formalEligible,0);
   assert.deepEqual(await e.verify(j4,j4.headSha256),j4);
   const fork=await e.append(j1,j1.headSha256,await desc(j1,2,'reply-fork'),Buffer.from('fork'));
   const diverged=await e.compare(j4,j4.headSha256,fork,fork.headSha256);assert.equal(diverged.state,'divergent-histories');
   assert.equal(diverged.commonEntries,1);assert.equal(diverged.automaticMergeAllowed,false);
   assert.equal((await e.compare(j1,j1.headSha256,j4,j4.headSha256)).state,'right-descends-from-left');
   assert.equal((await e.compare(j4,j4.headSha256,j1,j1.headSha256)).state,'left-descends-from-right');
   assert.equal((await e.compare(j4,j4.headSha256,j4,j4.headSha256)).state,'identical');
   const other=await e.init(m1);assert.equal((await e.compare(j4,j4.headSha256,other,other.headSha256)).state,'different-baseline');
   const baseD=await desc(j,0,'valid');
   for(const [mutate,pat] of [
    [d=>d.headSha256=hash('stale'),/stale/],[d=>d.requestSha256=hash('wrong'),/Unknown request/],
    [d=>d.sourceVersion='forged',/stale file descriptor/],[d=>d.artifact={sha256:hash('forged')},/stale file descriptor/],
    [d=>d.responseId=null,/claim shape/],[d=>d.receivedAtUtc='invalid',/claim shape/],[d=>d.claims.grant=true,/claim shape/],
    [d=>d.mediaType='text/html',/Invalid opaque/],[d=>d.claimedSender=null,/claim shape/],[d=>d.channel='authenticated',/claim shape/]
   ]){const d=structuredClone(baseD);mutate(d);await assert.rejects(()=>e.append(j,j.headSha256,d,raw),pat)}
   await assert.rejects(()=>e.append(j,j.headSha256,baseD,Buffer.alloc(0)),/invalid opaque document size/);
   await assert.rejects(()=>e.append(j,j.headSha256,baseD,Buffer.alloc(reg.maxArtifactBytes+1)),/invalid opaque document size/);
   // Tampering with a record, entry linkage, reconciliation or final public authority is detected even after rehashing the envelope.
   for(const mutate of [
    b=>b.genesis.planSha256=hash('forge'),b=>b.entries[0].sequence=2,
    b=>b.entries[1].previousHeadSha256=hash('forged'),b=>b.entries[0].response.artifact.sha256=hash('forged'),
    b=>b.entries[0].addedResponseSha256=hash('forged'),b=>b.entries[0].previousBundleSha256=hash('forged'),
    b=>b.entries[1].resultReportSha256=hash('forged'),b=>b.entries[2].changedRows=[],
    b=>b.latestBundleSha256=hash('forged'),b=>b.latestReport.rows[0].rightsProofSha256=hash('forged'),
    b=>b.latestReport.summary.referenceEligible=10,b=>b.publicationAllowed=true,b=>b.entries.pop()
   ]){const f=structuredClone(j4);mutate(f);delete f.journalSha256;f.journalSha256=hash(f);await assert.rejects(()=>e.verify(f,j4.headSha256),/differs|invalid|mismatch|tampered|does not match/)}
   // A forged chain rebuilt from modified input is not the saved head even if internally consistent.
   const altered=await e.append(j,j.headSha256,baseD,Buffer.from('different'));
   await assert.rejects(()=>e.verify(altered,j1.headSha256),/Expected external head/);
   let many=j;for(let n=0;n<reg.maxEntries;n++)many=await e.append(many,many.headSha256,await desc(many,0,'repeated'),raw);
   assert.equal(many.entries.length,16);assert.equal(many.latestReport.summary.duplicateOccurrences,15);
   await assert.rejects(async()=>e.append(many,many.headSha256,await desc(many,0,'extra'),raw),/entry limit/);
   const tooMany=structuredClone(many);tooMany.entries.push(tooMany.entries.at(-1));await assert.rejects(()=>e.verify(tooMany,many.headSha256),/oversized/);
   // Build an already-full Stage 68 byte budget without duplicating the real private source.
   const big=Buffer.alloc(reg.maxArtifactBytes,65),art={mediaType:'application/pdf',byteLength:big.length,sha256:sha(big),bodyBase64:big.toString('base64')};
   const fullInput={...baseline.input,responses:Array.from({length:8},(_,n)=>({...response,responseId:'large-'+n,artifact:art}))};
   const full=await e.init(await i.reconcile(fixture,fullInput));
   await assert.rejects(async()=>e.append(full,full.headSha256,await desc(full,0,'extra'),raw),/byte budget/);
  }finally{stub.mock.restore()}
  for(const flag of ['--send','--publish','--activate','--deploy','--grant','--install','--fetch','--merge','--truncate']){
   const r=spawnSync(process.execPath,['scripts/publication/provider-evidence-history.js',flag,'x'],{cwd:p.root,encoding:'utf8'});
   assert.equal(r.status,1);assert.match(r.stderr,/Use --init/);
  }
  assert.deepEqual(protectedFiles(),before);
  console.log('Stage 69 provider history passed: opaque direct-file safety, anchored append/replay, duplicates, shared/conflicting rows, forks, 13 rehashed mutations, bounds and no rights or messages.');
 }finally{fs.rmSync(tmp,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1});
