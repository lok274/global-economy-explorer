const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{spawnSync}=require('node:child_process');
const proof=require('../scripts/publication/source-proof'),acq=require('../scripts/publication/source-acquisition'),machine=require('../scripts/publication/machine-engine'),p=require('../scripts/publication/pipeline'),io=require('../scripts/publication/private-candidate'),{sha256}=require('../scripts/review/packet');
let n=0;const eq=(a,b)=>{assert.deepEqual(a,b);n++},ok=x=>{assert.ok(x);n++},reject=async(f,r)=>{await assert.rejects(f,r);n++};
const json=x=>new Response(JSON.stringify(x),{headers:{'content-type':'application/json'}});
(async()=>{
 const state=await p.verifyReleaseGate(),files=Object.keys(p.generated(state)),before=files.map(f=>fs.readFileSync(path.join(p.root,f)));
 const plan=await proof.plan(),base=await acq.plan('pilot'),{listWdiBatches}=await import('../data/repositories/staging.js'),entry=listWdiBatches().at(-1),folder=path.join(p.root,'data/imports',entry.folder),manifest=JSON.parse(fs.readFileSync(path.join(folder,'manifest.json'))),bySha=new Map();
 for(const f of [manifest.sourceMetadataPath,'metadata/source-after.json',...manifest.series.flatMap(s=>[s.rawPath,s.metadataPath,s.crosscheck.path])]){const b=fs.readFileSync(path.join(folder,f));bySha.set(sha256(b),b)}
 const {evidence:e}=await machine.registered(entry.id,'pilot'),rows=e.rows,raw=JSON.parse(fs.readFileSync(path.join(folder,rows[0].primary.path)));
 const directDoc=r=>[{...raw[0],page:1,pages:1,total:1},[raw[1][Number(r.primary.jsonPointer.split('/').at(-1))]]];
 const dimensional={page:1,pages:1,total:13,lastupdated:plan.sourceLastUpdated,source:{id:'2',data:rows.map(r=>({variable:[{concept:'Country',id:r.economyId},{concept:'Series',id:r.seriesCode},{concept:'Time',id:'YR2024'}],value:r.primary.value}))}};
 eq(plan.requests.length,16);eq(new Set(plan.requests.map(r=>r.id)).size,16);eq(plan.requests.filter(r=>r.id.startsWith('citation:')).length,13);
 for(const r of rows){eq(plan.requests.find(x=>x.id==='citation:'+r.economyId).url,r.citation.url);eq(proof.direct(directDoc(r),r,plan).match,true)}
 eq(proof.status(1,'',true),'source-published-status-unspecified');eq(proof.status(1,'F',true),'explicit-forecast');eq(proof.status(1,'A',true),'unrecognized-source-status');eq(proof.status(1,'F',false),'unverified-source-row');eq(proof.status(null,'F',true),'missing');eq(proof.status(NaN,'F',true),'unverified-source-row');
 const r=rows[0],d=directDoc(r);
 for(const mutate of [x=>x[0].lastupdated='2000-01-01',x=>x[0].page=2,x=>x[0].sourceid='3',x=>x[1].push(x[1][0]),x=>x[1][0].date='2023',x=>x[1][0].countryiso3code='ZZZ',x=>delete x[1][0].obs_status]){
  const c=structuredClone(d);mutate(c);eq(proof.direct(c,r,plan),null)
 }
 for(const mutate of [x=>x[1][0].value+=1,x=>x[1][0].obs_status='F',x=>delete x[1][0].footnote,x=>x[1][0].footnote='changed']){
  const c=structuredClone(d);mutate(c);eq(proof.direct(c,r,plan).match,false)
 }
 eq(proof.dimensions(dimensional,rows,plan).size,13);
 for(const mutate of [x=>x.pages=2,x=>x.page=2,x=>x.total=12,x=>x.lastupdated='2000-01-01',x=>x.source.id='3',x=>x.source.data.pop(),x=>x.source.data[1]=x.source.data[0],x=>x.source.data[0].variable.push({concept:'Time',id:'YR2024'}),x=>x.source.data[0].variable[2].id='YR2023',x=>x.source.data[0].variable[1].id='OTHER',x=>x.source.data[0].value='1']){
  const c=structuredClone(dimensional);mutate(c);eq(proof.dimensions(c,rows,plan),null)
 }
 const wrong=structuredClone(dimensional);wrong.source.data[0].value+=1;eq(proof.dimensions(wrong,rows,plan).get(r.economyId).match,false);
 const source=await acq.acquire('pilot',{attempts:1,fetcher:async(url)=>{
  const req=base.requests.find(r=>r.url===url);assert.ok(req);
  if(req.expectedSha256)return new Response(bySha.get(req.expectedSha256),{headers:{'content-type':'application/json'}});
  return req.kind==='json'?json({fake:'unregistered metadata'}):new Response('Synthetic source documentation, not proof.',{headers:{'content-type':'text/plain'}});
 }});
 const fixtures=(override={})=>({attempts:1,fetcher:async(url,init)=>{
  eq(init.method,'GET');eq(init.credentials,'omit');eq(init.redirect,'manual');const req=plan.requests.find(r=>r.url===url);assert.ok(req);
  if(override[req.id])return override[req.id]();
  if(req.expectedSha256)return new Response(bySha.get(req.expectedSha256),{headers:{'content-type':'application/json'}});
  if(req.id==='dimensions')return json(dimensional);
  return json(directDoc(rows.find(r=>r.economyId===req.id.split(':')[1])));
 }});
 const bundle=await proof.acquire(source,fixtures()),summary=bundle.report.summary;
 eq(summary.directExact,13);eq(summary.dimensionalExact,13);eq(summary.exactRows,13);eq(summary.statusCounts,{'source-published-status-unspecified':13});eq(summary.eligible,0);eq(summary.rightsRequests,1);eq(summary.scopeRequests,13);eq(summary.statusRequests,13);eq(summary.rightsContextBound,0);eq(summary.periodContextBound,0);
 eq(bundle.report.selectionReady,false);eq(bundle.publicationAllowed,false);eq(await proof.verify(bundle),bundle);
 const mismatch=await proof.acquire(source,fixtures({'dimensions':()=>json(wrong)}));eq(mismatch.report.summary.exactRows,12);eq(mismatch.report.summary.eligible,0);
 const drift=await proof.acquire(source,fixtures({'source-before':()=>json({changed:true})}));eq(drift.report.summary.exactRows,0);eq(drift.report.summary.eligible,0);
 const bad=await proof.acquire(source,fixtures({'dimensions':()=>new Response('unavailable',{status:503})}));eq(bad.report.summary.dimensionalExact,0);eq(bad.report.summary.exactRows,0);
 const q={rightsKey:'r',scopeKey:'s',rightsProofSha256:null,scopeProofSha256:null,licenseDeclarationQualified:true,attributionCorroborated:true,currentLicenseTermsRecognized:true,seriesScopeState:'annual-unit-and-reference-range-corroborated',countryPeriod:{state:'country-period-context-corroborated',expected:{basis:'calendar'},noteSha256:'a'.repeat(64)}};
 const c=proof.candidates(q,{captureSha256:'b'.repeat(64),frozenMetadataSha256:'c'.repeat(64),references:{}},[],{sha256:'d'.repeat(64)},true);
 eq(c.rights.state,'exact-key-license-context-bound');eq(c.rights.formalProofSha256,null);eq(c.scope.state,'exact-key-period-context-bound');eq(c.scope.formalProofSha256,null);
 eq(proof.candidates(q,{},[],null,false).rights.state,'license-context-unresolved');eq(proof.candidates({...q,currentLicenseTermsRecognized:false},{},[],null,true).rights.state,'license-context-unresolved');
 for(const mutate of [x=>x.report.rows[0].classification='reported',x=>x.report.rows[0].eligible=true,x=>x.report.rows[0].rights.formalProofSha256='a'.repeat(64),x=>x.report.rows[0].scope.key='fake',x=>x.report.summary.eligible=13,x=>x.report.queue.scope.pop(),x=>x.report.selectionReady=true,x=>x.captures.pop(),x=>x.plan.requests[1].url='https://example.org/',x=>x.publicationAllowed=true]){
  const z=structuredClone(bundle);mutate(z);delete z.bundleSha256;z.bundleSha256=p.hash(z);await reject(()=>proof.verify(z),/stale|tampered|Incomplete/)
 }
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'gese-stage59-'));
 try{
  const file=path.join(dir,'proof.json'),run=(...args)=>spawnSync(process.execPath,['scripts/wdi-publication.js',...args],{cwd:p.root,encoding:'utf8'});
  io.write(file,bundle);eq(fs.statSync(file).mode&0o777,0o600);eq(run('engine-source-proof-plan').status,0);
  const v=run('engine-source-proof-verify',file);eq(v.status,0);eq(JSON.parse(v.stdout).summary.exactRows,13);
  ok(run('engine-source-proof-acquire',file,path.join(p.root,'bad.json')).status!==0);ok(run('engine-source-proof-acquire',file,file).status!==0);
  const link=path.join(dir,'link.json');fs.symlinkSync(file,link);ok(run('engine-source-proof-verify',link).status!==0);
 }finally{fs.rmSync(dir,{recursive:true,force:true})}
 eq(files.map(f=>fs.readFileSync(path.join(p.root,f))),before);
 console.log('Stage 59 exact source proof: '+n+' checks passed; citations, dimensions, source-specific status, private replay and fail-closed publication.');
})().catch(e=>{console.error(e);process.exitCode=1});
