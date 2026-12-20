// Synthetic responses only. Real Stage 67 offline replay and empty intake are tested separately.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {mock}=require('node:test'),{spawnSync}=require('node:child_process');
const p=require('../scripts/publication/pipeline'),prior=require('../scripts/publication/observation-provider-evidence');
const e=require('../scripts/publication/provider-evidence-intake'),reg=require('../scripts/publication/provider-intake-registry.json');
const {hash}=p,h=b=>crypto.createHash('sha256').update(b).digest('hex');
const protectedFiles=()=>['data/reference-publication-ledger.json','data/publication-ledger.json','data/reference-publication.js','data/publication-state.js',
 'data/evidence-active-router.js','schemas/contracts/registry.json','data/evidence-contracts-v3.js'].map(f=>fs.readFileSync(path.join(p.root,f)));
const keys=reg.claimFields,claims=(fields={})=>Object.fromEntries(keys.map(k=>[k,fields[k]??null]));
const artifact=(data='Synthetic unverified context',mediaType='text/plain')=>{const b=Buffer.from(data);return {mediaType,byteLength:b.length,sha256:h(b),bodyBase64:b.toString('base64')}};
const requests=reg.series.flatMap(seriesCode=>reg.economies.map(economyId=>{
 const id=['OBS',reg.sourceVersion,seriesCode,economyId,reg.year].join('.');
 return {id,seriesCode,economyId,year:reg.year,sourceVersion:reg.sourceVersion,rightsKey:hash([seriesCode,'rights']),
  lineageReceiptSha256:hash([id,'lineage']),locator:'https://api.worldbank.org/v2/country/'+economyId,
  contactContext:'https://datahelpdesk.worldbank.org/knowledgebase',requiredEvidence:['provider','release','conditions'],state:'evidence-required-not-submitted'};
}));
const fixture={kind:'gese-observation-provider-bundle',format:1,bundleSha256:hash('fixture bundle'),plan:{registrySha256:reg.stage67RegistrySha256},
 report:{registrySha256:reg.stage67RegistrySha256,reportSha256:hash('fixture report'),referenceLedgerSha256:reg.referenceLedgerSha256,
  legacyLedgerSha256:reg.legacyLedgerSha256,summary:{selected:10,existingReferences:5,exactProviderRows:0,redistributionQualifiedRows:0,referenceEligible:0,formalEligible:0},
  activationReady:false,evidenceRequests:requests,rows:requests.map(r=>({...r,providerOrigin:'unresolved',rightsProofSha256:null,referenceEligible:false,formalEligible:false}))}};
(async()=>{
 const before=protectedFiles();
 await assert.rejects(()=>e.prepare({}),/Invalid private observation provider bundle/);
 await assert.rejects(()=>e.verify({}),/Invalid private provider intake bundle/);
 const stub=mock.method(prior,'verify',async s=>{assert.deepEqual(s,fixture);return structuredClone(fixture)});
 try {
  const plan=await e.prepare(fixture);
  assert.equal(plan.stage67Base,reg.stage67Base);assert.equal(plan.requests.length,10);
  assert.equal(new Set(plan.requests.map(r=>r.requestSha256)).size,10);
  assert.equal(plan.planSha256,hash(Object.fromEntries(Object.entries(plan).filter(([k])=>k!=='planSha256'))));
  const template=e.template(plan),blank=await e.reconcile(fixture,template);
  assert.equal(blank.report.summary.awaitingResponses,10);assert.equal(blank.report.summary.uniqueReceipts,0);
  assert.equal(blank.report.summary.existingReferences,5);
  assert(blank.report.rows.every(r=>r.state==='awaiting-response-evidence'&&r.providerOrigin==='unresolved'&&!r.referenceEligible));
  assert.deepEqual(await e.verify(blank),blank);
  const response=(idx,responseId,c={},a=artifact(),rest={})=>{
   const q=plan.requests[idx];return {responseId,observationId:q.observationId,sourceVersion:q.sourceVersion,lineageReceiptSha256:q.lineageReceiptSha256,
    requestSha256:q.requestSha256,receivedAtUtc:'2026-12-20T06:00:00.000Z',channel:'claimed-provider-reply',claimedSender:'Synthetic sender',
    claimedLocator:null,claims:claims(c),artifact:a,...rest};
  };
  const batch=rs=>({...structuredClone(template),responses:rs});
  const full=Object.fromEntries(keys.map(k=>[k,'Synthetic claim '+k]));
  // Even a self-asserted complete grant/context remains unregistered and unauthenticated.
  const a=response(0,'reply-a',full,artifact('CC BY 4.0; this is synthetic and not a grant','message/rfc822'));
  const good=await e.reconcile(fixture,batch([a,a]));
  assert.equal(good.report.summary.awaitingResponses,9);assert.equal(good.report.summary.duplicateOccurrences,1);
  assert.equal(good.report.summary.uniqueReceipts,1);assert.equal(good.report.receipts[0].occurrences,2);
  assert.equal(good.report.rows[0].state,'unregistered-response-context');assert.deepEqual(good.report.rows[0].missingClaimFields,[]);
  assert.equal(good.report.receipts[0].authenticity,'not-authenticated');
  assert.equal(good.report.summary.exactProviderRows,0);assert.equal(good.report.summary.redistributionQualifiedRows,0);
  assert.equal(good.report.summary.referenceEligible,0);assert.equal(good.report.summary.formalEligible,0);
  assert(!JSON.stringify(good.report).includes('Synthetic claim')&&!JSON.stringify(good.report).includes(a.artifact.bodyBase64));
  assert.deepEqual(await e.verify(good),good);
  const shared=artifact('One synthetic document'),b=response(1,'reply-b',{providerName:'Synthetic provider B'},shared),
   c=response(2,'reply-c',{providerName:'Synthetic provider C'},shared),
   d=response(0,'reply-a',{providerName:'Another proposed provider'},artifact('Another document')),
   f=response(3,'reply-f',{providerName:'Provider X'},artifact('X')),
   g=response(3,'reply-g',{providerName:'Provider Y'},artifact('Y'));
  const conflict=await e.reconcile(fixture,batch([a,d,b,c,f,g]));
  const rows=conflict.report.rows;
  assert.equal(conflict.report.summary.responseIdentityConflicts,1);
  assert.equal(conflict.report.summary.conflictingRows,2);
  assert.equal(conflict.report.summary.sharedArtifacts,1);
  assert.equal(rows[0].state,'conflicting-response-context');assert.deepEqual(rows[0].conflictingResponseIds,['reply-a']);
  assert.deepEqual(rows[0].conflictingFields,['providerName']);
  assert.equal(rows[1].state,'shared-artifact-needs-row-binding');assert.equal(rows[2].state,'shared-artifact-needs-row-binding');
  assert.equal(rows[3].state,'conflicting-response-context');assert.deepEqual(rows[3].conflictingResponseIds,[]);
  assert.equal(rows[3].conflictingFields[0],'providerName');
  assert.equal(conflict.report.summary.rowsWithResponseContext,4);
  assert.equal(conflict.report.summary.referenceEligible,0);assert.equal(conflict.report.summary.formalEligible,0);
  assert.equal(conflict.report.summary.awaitingResponses,6);
  const reversed=await e.reconcile(fixture,batch([g,f,c,b,d,a]));
  assert.deepEqual(reversed.report,conflict.report); // deterministic reconciliation, independent of input order.
  const reuse=await e.reconcile(fixture,batch([a,response(4,'reply-a',{},artifact('another row'))]));
  assert.equal(reuse.report.summary.conflictingRows,2);
  const opaque=await e.reconcile(fixture,batch([response(5,'opaque',{},artifact(Buffer.from([0,255,7,9]),'application/pdf'))]));
  assert.equal(opaque.report.rows[5].state,'unregistered-response-context');assert.equal(opaque.report.rows[5].missingClaimFields.length,5);
  // Untrusted content is deliberately opaque; no JSON, PDF, email or embedded link is parsed/fetched.
  const denied=[
   [r=>r.observationId=plan.requests[1].observationId,/exact request/],
   [r=>r.requestSha256=plan.requests[1].requestSha256,/exact request/],
   [r=>r.sourceVersion+='-changed',/exact request/],
   [r=>r.lineageReceiptSha256=hash('different'),/exact request/],
   [r=>r.artifact.sha256=hash('false'),/byte\/hash mismatch/],
   [r=>r.artifact.bodyBase64+='\n',/byte\/hash mismatch/],
   [r=>r.artifact.byteLength++,/byte\/hash mismatch/],
   [r=>r.artifact.mediaType='text/html',/Invalid opaque/],
   [r=>r.artifact.byteLength=reg.limits.maxArtifactBytes+1,/Invalid opaque/],
   [r=>r.claims.permissionGranted=true,/claim shape/],
   [r=>r.claims.providerName='x'.repeat(1025),/claim shape/],
   [r=>r.claims.providerName='\tbad',/claim shape/],
   [r=>r.receivedAtUtc='2026-02-30T00:00:00.000Z',/claim shape/],
   [r=>r.channel='verified-provider',/claim shape/],
   [r=>r.responseId='../../x',/claim shape/],
   [r=>r.rightsProofSha256=hash('fake'),/claim shape/]
  ];
  for(const [mutate,pattern] of denied){const r=structuredClone(a);mutate(r);await assert.rejects(()=>e.reconcile(fixture,batch([r])),pattern)}
  await assert.rejects(()=>e.reconcile(fixture,{...template,planSha256:hash('old plan')}),/stale/);
  await assert.rejects(()=>e.reconcile(fixture,{...template,stage67BundleSha256:hash('old source')}),/stale/);
  await assert.rejects(()=>e.reconcile(fixture,batch(Array(65).fill(a))),/oversized/);
  const large=artifact(Buffer.alloc(reg.limits.maxArtifactBytes,0x61));
  await assert.rejects(()=>e.reconcile(fixture,batch(Array.from({length:9},(_,i)=>response(0,'large-'+i,{},large)))),/byte budget/);
  for(const mutate of [b=>b.plan.requests[0].requestSha256=hash('fake'),b=>b.report.rows[0].providerOrigin='qualified',
   b=>b.report.rows[0].rightsProofSha256=hash('fake'),b=>b.report.rows[0].referenceEligible=true,
   b=>b.report.receipts[0].authenticity='authenticated',b=>b.report.receipts[0].occurrences=2,
   b=>b.report.summary.redistributionQualifiedRows=10,b=>b.report.rows[0].conflictingFields=[],
   b=>b.report.rows[1].sharedArtifactSha256=[],b=>b.report.sentByTool=true,b=>b.activationReady=true,b=>b.publicationAllowed=true]){
   const tampered=structuredClone(conflict);mutate(tampered);
   delete tampered.report.reportSha256;tampered.report.reportSha256=hash(tampered.report);
   delete tampered.bundleSha256;tampered.bundleSha256=hash(tampered);
   await assert.rejects(()=>e.verify(tampered),/tampered/);
  }
 }finally{stub.mock.restore()}
 for(const flag of ['--send','--publish','--activate','--deploy','--grant','--install','--fetch']){
  const r=spawnSync(process.execPath,['scripts/publication/provider-evidence-intake.js',flag,'x'],{cwd:p.root,encoding:'utf8'});
  assert.equal(r.status,1);assert.match(r.stderr,/Use --plan/);
 }
 assert.deepEqual(protectedFiles(),before);
 console.log('Stage 68 provider intake passed: empty, unregistered complete context, deduplication, shared artifacts, conflicts, 16 invalid records, limits, 12 rehashed mutations and no authority or messages.');
})().catch(e=>{console.error(e);process.exitCode=1});
