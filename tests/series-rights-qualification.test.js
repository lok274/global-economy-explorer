// Synthetic metadata shapes exercise the Stage 66 boundary without private captures.
// Real byte/hash replay is separately verified against the private Stage 65 bundle.
const assert=require('node:assert/strict'),{mock}=require('node:test'),fs=require('node:fs'),path=require('node:path');
const {spawnSync}=require('node:child_process');
const p=require('../scripts/publication/pipeline'),multi=require('../scripts/publication/multi-reference-engine');
const transport=require('../scripts/publication/source-acquisition-transport'),qualification=require('../scripts/publication/evidence-qualification');
const registry=require('../scripts/publication/series-rights-registry.json'),prior=require('../scripts/publication/series-policy-registry.json');
const docs=require('../scripts/publication/evidence-qualification-registry.json'),ref=require('../scripts/publication/reference-engine');
const {hash}=p,codes=Object.keys(registry.series),digest=hash('synthetic');
const copies=()=>[ref.LEDGER,ref.VIEW,'data/publication-ledger.json','data/publication-state.js','data/evidence-active-router.js',
 'schemas/contracts/registry.json','data/evidence-contracts-v3.js'].map(f=>fs.readFileSync(path.join(p.root,f)));
const failure=(id)=>({id,code:'HTTP_4XX',httpStatus:403,contentType:null,attempts:1,byteLength:0,sha256:null,bodyBase64:null});

(async()=>{
 const before=copies(),engine=require('../scripts/publication/series-rights-qualification');
 const plan=await engine.plan();
 assert.equal(plan.requests.length,12);assert.equal(new Set(plan.requests.map(r=>r.id)).size,12);
 assert.equal(plan.requests[0].id,'source-before');assert.equal(plan.requests.at(-1).id,'source-after');
 assert.equal(plan.stage65Base,registry.stage65Base);assert.equal(plan.planSha256,hash(Object.fromEntries(Object.entries(plan).filter(([k])=>k!=='planSha256'))));
 assert(plan.requests.every(r=>r.url.startsWith('https://')&&(!r.id.startsWith('license:')||r.expectedSha256===null)));
 // The real replay rejects unbound source input before any network access.
 let network=0;
 await assert.rejects(()=>engine.acquire({},{fetcher:async()=>{network++;return new Response()}}),/Unexpected candidate/);
 assert.equal(network,0);
 await assert.rejects(()=>engine.verify({kind:'gese-series-rights-bundle',format:1,plan:{...plan,stage65Base:digest}}),/plan stale/);
 // Build exact-shape synthetic records. Only the already-tested Stage 65 verifier
 // and transport decoder for the registered metadata fixtures are substituted.
 const fields=(code)=>{
  const product=docs.series[code],rule=prior.series[code];
  const values={Dataset:'WB_WDI',IndicatorName:product.indicatorName,License_Type:registry.license,License_URL:registry.licenseUrl,
   Source:'synthetic provider metadata',Limitationsandexceptions:'synthetic statistical limitation',Periodicity:'Annual',Unitofmeasure:'%'};
  return Object.entries(values).map(([id,value])=>({id,value}));
 };
 const fieldHashes=(code)=>Object.fromEntries(fields(code).map(({id,value},i)=>[id,{value,pointer:'/fixture/'+i,
  sha256:id==='Source'?docs.series[code].sourceOrganizationSha256:id==='Limitationsandexceptions'?prior.series[code].limitationsSha256:hash(value)}]));
 const readStub=mock.method(qualification,'readFields',(_doc,_concept,code)=>fieldHashes(code));
 // Load the module again to bind the test-only reader before its destructuring import.
 delete require.cache[require.resolve('../scripts/publication/series-rights-qualification')];
 const e=require('../scripts/publication/series-rights-qualification');
 const history=plan.requests.map(r=>r.expectedSha256?{id:r.id,code:'OK',httpStatus:200,contentType:r.kind==='json'?'application/json':'text/html',
  attempts:1,byteLength:1,sha256:r.expectedSha256,bodyBase64:'eA=='}:failure(r.id));
 const decode=transport.decode,decodeStub=mock.method(transport,'decode',(req,c)=>{
  if(c.code==='OK'&&c.bodyBase64==='eA=='&&c.sha256===req.expectedSha256)return {bytes:Buffer.from('x'),doc:{}};
  return decode(req,c);
 });
 const series=codes.map(code=>({code,rightsContext:{sourceVersion:registry.sourceVersion,rightsKey:registry.series[code].rightsKey,
  metadataSha256:docs.series[code].captureSha256,combinedMetadataSha256:prior.series[code].combinedMetadataSha256,
  attributionSha256:docs.series[code].sourceOrganizationSha256,limitationsSha256:prior.series[code].limitationsSha256}}));
 const additions=series.flatMap(s=>registry.economies.map(economyId=>{
  const id=['OBS',registry.sourceVersion,s.code,economyId,2024].join('.');
  return {id,seriesCode:s.code,economyId,sourceVersion:registry.sourceVersion,
   rightsKey:registry.series[s.code].rightsKey,scopeKey:hash([id,'scope']),rawRecordSha256:hash([id,'raw']),
   observationSha256:hash([id,'observation']),citationSha256:hash([id,'citation']),scopeContextSha256:hash([id,'context']),
   rightsContextSha256:hash(s.rightsContext)};
 }));
 const candidate={kind:'synthetic-fixture',candidateSha256:digest,summary:{counts:[5,15,5,15],publishedReferences:5,unresolvedDrafts:10,
  snapshotRestored:true,publicHistoryUnchanged:true},source:{preview:{additions},report:{series},expansion:{acquisition:{plan:{requests:plan.requests},captures:history}}},
  snapshot:{observations:{source_published:additions.map(a=>({id:a.id,publicationStatus:'draft',publishedAt:null,review:null,rightsProofSha256:null,
   rightsQualification:'redistribution-proof-unresolved',usage:'reference_only',sourceStatus:'',scopeContextSha256:a.scopeContextSha256,
   rightsKey:a.rightsKey,registeredObservationSha256:a.observationSha256,registeredCitationSha256:a.citationSha256,rawRecordSha256:a.rawRecordSha256}))}}};
 const replayStub=mock.method(multi,'verify',async(input,base)=>{assert.equal(base,registry.stage65Base);assert.deepEqual(input,candidate);return structuredClone(candidate)});
 try{
  // Test actual transport failures. Historical declarations remain bound, fresh completeness fails.
  const offline=await e.acquire(candidate,{attempts:1,fetcher:async()=>new Response(null,{status:403})});
  assert.equal(offline.report.summary.rows,10);assert.equal(offline.report.summary.archivedDeclarations,2);
  assert.equal(offline.report.summary.recapturedDeclarations,0);assert.equal(offline.report.summary.endpointCounts.unavailable,12);
  assert.equal(offline.report.readiness.sourceAnchorsRecaptured,false);assert.equal(offline.report.readiness.activationReady,false);
  assert.deepEqual(await e.verify(offline),offline);
  // A synthetic successful metadata recapture still does not prove redistribution.
  const temp=mock.method(transport,'capture',async()=>structuredClone(history));
  let ready;
  try{ready=await e.acquire(candidate)}finally{temp.mock.restore()}
  assert.equal(ready.report.summary.recapturedDeclarations,2);assert.equal(ready.report.summary.newReferenceEligible,0);
  assert.equal(ready.report.readiness.allDeclarationsRecaptured,true);assert.equal(ready.report.readiness.registeredRedistributionProofs,0);
  assert.equal(ready.report.readiness.activationReady,false);assert.equal(ready.report.readiness.publicationReady,false);
  const rows=ready.report.series.flatMap(s=>s.rows);
  assert.equal(new Set(rows.map(r=>r.bindingSha256)).size,10);
  assert.equal(new Set(ready.report.series.map(s=>s.declarationReceiptSha256)).size,2);
  assert(rows.every(r=>r.declarationQualified&&r.recaptureMatched&&!r.referenceEligible&&!r.formalEligible&&!r.rightsProofSha256));
  assert.deepEqual(await e.verify(ready),ready);
  // A third-party document with a permissive phrase remains unregistered evidence.
  const bytes=Buffer.from('CC BY 4.0 synthetic fixture, this is not a permission record');
  const fake=structuredClone(ready);
  const r=fake.captures.find(c=>c.id==='restricted');
  Object.assign(r,{code:'OK',httpStatus:200,contentType:'text/plain',attempts:1,byteLength:bytes.length,
   sha256:require('node:crypto').createHash('sha256').update(bytes).digest('hex'),bodyBase64:bytes.toString('base64')});
  const doc=mock.method(transport,'capture',async()=>fake.captures);
  try{
   const current=await e.acquire(candidate);assert.equal(current.report.endpoints.find(x=>x.id==='restricted').state,'unregistered-document');
   assert.equal(current.report.summary.qualifiedRedistributionRows,0);assert.equal(current.report.readiness.publicationReady,false);
  }finally{doc.mock.restore()}
  for(const mutate of [
   b=>b.report.series[0].rows[0].rightsProofSha256=digest,b=>b.report.series[0].rows[0].referenceEligible=true,
   b=>b.report.series[0].rows[0].rightsKey=b.report.series[1].rows[0].rightsKey,
   b=>b.report.series[0].declarationReceiptSha256=b.report.series[1].declarationReceiptSha256,
   b=>b.report.series[0].providerEvidence[0].permissionSha256=digest,b=>b.report.summary.qualifiedRedistributionRows=10,
   b=>b.report.readiness.activationReady=true,b=>b.publicationAllowed=true,b=>b.report.series[0].rows.pop()
  ]){
   const f=structuredClone(ready);mutate(f);
   delete f.report.reportSha256;f.report.reportSha256=hash(f.report);
   delete f.bundleSha256;f.bundleSha256=hash(f);
   await assert.rejects(()=>e.verify(f),/tampered/);
  }
  const omitted=structuredClone(ready);omitted.captures.pop();
  await assert.rejects(()=>e.verify(omitted),/Incomplete rights captures/);
  const swapped=structuredClone(ready);[swapped.captures[0],swapped.captures[1]]=[swapped.captures[1],swapped.captures[0]];
  await assert.rejects(()=>e.verify(swapped),/Invalid capture record/);
 }finally{replayStub.mock.restore();decodeStub.mock.restore();readStub.mock.restore()}
 for(const flag of ['--activate','--publish','--export','--grant','--install','--deploy']){
  const r=spawnSync(process.execPath,['scripts/publication/series-rights-qualification.js',flag,'x'],{cwd:p.root,encoding:'utf8'});
  assert.equal(r.status,1);assert.match(r.stderr,/Use --plan/);
 }
 assert.deepEqual(copies(),before);
 console.log('Stage 66 rights qualification passed: fixed capture plan, partial failures, matching declarations, unregistered terms, 9 rehashed mutations, no public grants.');
})().catch(e=>{console.error(e);process.exitCode=1});
