// Offline fixtures use committed observations and synthetic supplemental metadata.
// The preceding private Stage 66 bundle is separately verified with real captures.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {mock}=require('node:test'),{spawnSync}=require('node:child_process');
const p=require('../scripts/publication/pipeline'),engine=require('../scripts/publication/observation-provider-evidence');
const rights=require('../scripts/publication/series-rights-qualification'),machine=require('../scripts/publication/machine-engine');
const transport=require('../scripts/publication/source-acquisition-transport'),reg=require('../scripts/publication/observation-provider-registry.json');
const rr=require('../scripts/publication/series-rights-registry.json'),old=require('../scripts/publication/series-policy-registry.json');
const {hash}=p,doc=c=>({page:1,pages:1,source:[{id:'2',concept:c}]}),dig=hash('fixture');
const cap=(id,b)=>{const bytes=Buffer.isBuffer(b)?b:Buffer.from(JSON.stringify(b));return {id,code:'OK',httpStatus:200,contentType:'application/json',attempts:1,
 byteLength:bytes.length,sha256:crypto.createHash('sha256').update(bytes).digest('hex'),bodyBase64:bytes.toString('base64')}};
const fail=id=>({id,code:'HTTP_4XX',httpStatus:403,contentType:null,attempts:1,byteLength:0,sha256:null,bodyBase64:null});
const entry=d=>({doc:d,capture:{sha256:dig},state:'current-unregistered'});
const met=(id,value)=>({id,value}),variable=(id,fields)=>({id,metatype:fields});
const fields=(id,vs)=>({id,variable:vs});
const code=reg.series[0],id='IDN~'+code+'~YR2024',note=(...vs)=>entry(doc([fields('FootNote',vs)]));
const snapshot=()=>['data/reference-publication-ledger.json','data/publication-ledger.json','data/reference-publication.js','data/publication-state.js',
 'data/evidence-active-router.js','schemas/contracts/registry.json','data/evidence-contracts-v3.js'].map(f=>fs.readFileSync(path.join(p.root,f)));
(async()=>{
 const before=snapshot(),plan=await engine.plan();
 assert.equal(plan.requests.length,12);assert.equal(new Set(plan.requests.map(r=>r.id)).size,12);
 assert.equal(plan.stage66Base,reg.stage66Base);assert.equal(plan.requests[0].id,'source-before');assert.equal(plan.requests.at(-1).id,'source-after');
 assert.equal(plan.planSha256,hash(Object.fromEntries(Object.entries(plan).filter(([k])=>k!=='planSha256'))));
 assert.equal(plan.requests.find(r=>r.id==='concepts').expectedSha256,reg.conceptsSha256);
 assert(plan.requests.every(r=>r.url.startsWith('https://api.worldbank.org/')));
 assert(plan.requests.filter(r=>r.id.startsWith('year-metadata:')).every(r=>r.url.includes('/country/idn;ind;jpn;sgp;zaf/')&&r.url.includes('/time/YR2024/')));
 let network=0;await assert.rejects(()=>engine.acquire({},{fetcher:async()=>{network++;return new Response()}}),/Invalid private rights bundle/);assert.equal(network,0);
 await assert.rejects(()=>engine.verify({kind:'gese-observation-provider-bundle',format:1,plan:{...plan,stage66Base:dig}}),/plan stale/);
 const state=d=>engine.metadataFor(d,code,'IDN'),exact=state(note(variable(id,[met('FootNote','synthetic provider claim')])));
 assert.equal(exact.state,'current-exact-footnote-context-unregistered');assert.equal(exact.fields[0].sha256,hash('synthetic provider claim'));
 assert.equal(exact.fields[0].pointer,'/source/0/concept/0/variable/0/metatype/0/value');
 assert.equal(state(note(variable(id,[met('FootNote','  ')]))).state,'exact-footnote-fields-blank');
 assert.equal(state(note(variable(id.replace('IDN','JPN'),[met('FootNote','other')]))).state,'no-exact-footnote-variable-in-response');
 assert.equal(state(note(variable(id.replace('2024','2023'),[met('FootNote','old')]))).state,'no-exact-footnote-variable-in-response');
 assert.equal(state(note(variable(id,[]),variable(id.replace('YR',''),[]))).state,'ambiguous-exact-variable');
 assert.equal(state(note(variable(id,[]),variable(id,[]))).state,'invalid-or-incomplete');
 assert.equal(state(note(variable(id,[met('x','1'),met('x','2')]))).state,'invalid-or-incomplete');
 assert.equal(state(entry(doc([fields('Series',[variable(id,[met('Source','series only')])])]))).state,'no-exact-footnote-variable-in-response');
 assert.equal(state(entry({page:1,pages:2,source:[]})).state,'invalid-or-incomplete');
 assert.equal(state({state:'unavailable',capture:{sha256:null},doc:null}).state,'unavailable');
 const concepts=entry(doc(reg.concepts.map(id=>({id}))));
 assert.equal(engine.catalogue({...concepts,state:'exact-registered'},entry(doc([{id:'FootNote',metatype:[{id:'FootNote'}]}]))).conceptState,'recognized-catalogue');
 assert.equal(engine.catalogue(concepts,entry(doc([{id:'FootNote',metatype:[{id:'x'},{id:'x'}]}]))).metatypeState,'invalid-or-incomplete');
 const {evidence}=await machine.registered(old.batchId,'all'),dir=path.join(p.root,'data/imports',old.batchId.toLowerCase());
 const get=id=>plan.requests.find(r=>r.id===id),history=[],series=[];
 const ep={sourceLastUpdated:reg.sourceLastUpdated,requests:[]};
 const ap={requests:[]},ac=[];
 for(const code of reg.series){
  const records=evidence.rows.filter(r=>r.year===reg.year&&r.seriesCode===code);
  const archive=JSON.parse(fs.readFileSync(path.join(dir,records[0].primary.path)));
  const obs=[{...archive[0],total:records.length},archive[1].filter(r=>r.date===String(reg.year))];
  const dim={page:1,pages:1,total:13,lastupdated:reg.sourceLastUpdated,source:{id:'2',data:records.map(r=>({variable:[
   {concept:'Country',id:r.economyId},{concept:'Series',id:code},{concept:'Time',id:'YR2024'}],value:r.primary.value}))}};
  const o=cap('observations:'+code,obs),d=cap('dimensions:'+code,dim);
  for(const c of [o,d]){history.push(c);ep.requests.push(get(c.id))}
  const meta=cap('country-series:'+code,doc([fields('Series',[variable(code,[met('Source','synthetic attribution')])]),
   fields('Country',reg.economies.map(id=>variable(id,[met('SpecialNotes','country context')])))]));
  ac.push(meta);ap.requests.push(get(meta.id));
  const observed=engine.obsEvidence({doc:obs,capture:o},{doc:dim,capture:d},records,ep,code,'IDN');
  assert.equal(observed.footnote.state,'explicit-empty');
  const changed=structuredClone(obs);changed[1].find(r=>r.countryiso3code==='IDN').footnote='altered';
  assert.equal(engine.obsEvidence({doc:changed,capture:o},{doc:dim,capture:d},records,ep,code,'IDN'),null);
  const wrong=structuredClone(dim);wrong.source.data.find(r=>r.variable[0].id==='IDN').variable[2].id='YR2023';
  assert.equal(engine.obsEvidence({doc:obs,capture:o},{doc:wrong,capture:d},records,ep,code,'IDN'),null);
  const rows=reg.economies.map(economyId=>{const id=['OBS',reg.sourceVersion,code,economyId,reg.year].join('.');
   return {id,economyId,seriesCode:code,sourceVersion:reg.sourceVersion,rightsKey:rr.series[code].rightsKey,
    bindingSha256:hash([id,'binding']),rawRecordSha256:records.find(r=>r.economyId===economyId).primary.recordSha256,
    citationSha256:hash([id,'citation']),scopeContextSha256:hash([id,'scope']),providerOrigin:'unresolved',
    rightsQualification:'redistribution-proof-unresolved',rightsProofSha256:null,referenceEligible:false,formalEligible:false}});
  series.push({code,rows,archivedDeclaration:{combinedMetadataSha256:meta.sha256},authority:{sourceAttributionSha256:hash('synthetic attribution')}});
 }
 const fixture={kind:'synthetic-rights-fixture',bundleSha256:dig,plan:{registrySha256:reg.rightsRegistrySha256},source:{source:{expansion:{
  plan:ep,captures:history,acquisition:{plan:ap,captures:ac}}}},report:{referenceLedgerSha256:reg.referenceLedgerSha256,legacyLedgerSha256:reg.legacyLedgerSha256,
  summary:{rows:10,existingReferences:5,qualifiedRedistributionRows:0,newReferenceEligible:0},readiness:{activeContract:'2.0.0',draftContract:'3.0.0'},series}};
 const stub=mock.method(rights,'verify',async input=>{assert.deepEqual(input,fixture);return structuredClone(fixture)});
 try{
  const off=await engine.acquire(fixture,{attempts:1,fetcher:async()=>new Response(null,{status:403})});
  assert.deepEqual(off.report.summary.endpointStates,{unavailable:12});assert.equal(off.report.summary.archivedEmptyFootnotes,10);
  assert.equal(off.report.summary.freshObservationMatches,0);assert.equal(off.report.summary.metadataStates.unavailable,10);
  assert.deepEqual(await engine.verify(off),off);
  const source=fs.readFileSync(path.join(dir,'metadata/source.json'));
  const fresh=plan.requests.map(r=>r.id.startsWith('source-')?cap(r.id,source):
   history.find(c=>c.id===r.id)||ac.find(c=>c.id===r.id)||(r.id.startsWith('year-metadata:')?
     cap(r.id,doc([fields('FootNote',[variable('IDN~'+r.id.split(':')[1]+'~YR2024',[met('FootNote','unregistered statement')])])])):fail(r.id)));
  const recapture=mock.method(transport,'capture',async()=>structuredClone(fresh));
  let ready;try{ready=await engine.acquire(fixture)}finally{recapture.mock.restore()}
  assert.equal(ready.report.summary.freshObservationMatches,10);assert.equal(ready.report.summary.archivedEmptyFootnotes,10);
  assert.equal(ready.report.summary.metadataStates['current-exact-footnote-context-unregistered'],2);
  assert.equal(ready.report.summary.exactProviderRows,0);assert.equal(ready.report.summary.redistributionQualifiedRows,0);
  assert.equal(ready.report.summary.referenceEligible,0);assert.equal(ready.report.summary.existingReferences,5);
  assert(ready.report.rows.every(r=>r.archived.footnote.state==='explicit-empty'&&r.sourceReproduced&&r.providerOrigin==='unresolved'&&!r.referenceEligible));
  assert.equal(new Set(ready.report.rows.map(r=>r.lineageReceiptSha256)).size,10);
  assert(ready.report.evidenceRequests.every(r=>r.state==='evidence-required-not-submitted'&&r.requiredEvidence.length===3));
  assert.deepEqual(await engine.verify(ready),ready);
  for(const mutate of [b=>b.report.rows[0].providerOrigin='qualified',b=>b.report.rows[0].rightsProofSha256=dig,
   b=>b.report.rows[0].referenceEligible=true,b=>b.report.rows[0].fresh=b.report.rows[1].fresh,
   b=>b.report.rows[0].yearMetadata=b.report.rows[1].yearMetadata,b=>b.report.evidenceRequests[0].state='submitted',
   b=>b.report.summary.exactProviderRows=10,b=>b.report.activationReady=true,b=>b.publicationAllowed=true,b=>b.report.rows.pop()]){
   const forged=structuredClone(ready);mutate(forged);delete forged.report.reportSha256;forged.report.reportSha256=hash(forged.report);
   delete forged.bundleSha256;forged.bundleSha256=hash(forged);await assert.rejects(()=>engine.verify(forged),/tampered/);
  }
  const omit=structuredClone(ready);omit.captures.pop();await assert.rejects(()=>engine.verify(omit),/Incomplete provider captures/);
  const swapped=structuredClone(ready);[swapped.captures[0],swapped.captures[1]]=[swapped.captures[1],swapped.captures[0]];
  await assert.rejects(()=>engine.verify(swapped),/Invalid capture record/);
 }finally{stub.mock.restore()}
 for(const flag of ['--publish','--activate','--grant','--install','--send','--deploy']){
  const r=spawnSync(process.execPath,['scripts/publication/observation-provider-evidence.js',flag,'x'],{cwd:p.root,encoding:'utf8'});
  assert.equal(r.status,1);assert.match(r.stderr,/Use --plan/);
 }
 assert.deepEqual(snapshot(),before);
 console.log('Stage 67 provider evidence passed: fixed plan, exact and adverse metadata shapes, dual observation replay, unavailable captures, 10 rehashed mutations, no grants or messages.');
})().catch(e=>{console.error(e);process.exitCode=1});
