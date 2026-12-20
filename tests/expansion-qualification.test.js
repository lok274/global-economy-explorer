const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{spawnSync}=require('node:child_process');
const engine=require('../scripts/publication/expansion-qualification'),acq=require('../scripts/publication/source-acquisition'),machine=require('../scripts/publication/machine-engine'),ref=require('../scripts/publication/reference-engine'),p=require('../scripts/publication/pipeline'),io=require('../scripts/publication/private-candidate'),{sha256}=require('../scripts/review/packet');
const json=x=>new Response(JSON.stringify(x),{headers:{'content-type':'application/json'}});
let n=0;const eq=(a,b)=>{assert.deepEqual(a,b);n++},ok=x=>{assert.ok(x);n++},reject=async(f,re)=>{await assert.rejects(f,re);n++};
(async()=>{
 const legacy=await p.verifyReleaseGate(),reference=await ref.verifyGate(),files=[...Object.keys(p.generated(legacy)),ref.LEDGER,ref.VIEW],before=files.map(f=>fs.readFileSync(path.join(p.root,f)));
 const plan=await engine.plan(),base=await acq.plan('all'),{listWdiBatches}=await import('../data/repositories/staging.js'),entry=listWdiBatches().at(-1),folder=path.join(p.root,'data/imports',entry.folder),manifest=JSON.parse(fs.readFileSync(path.join(folder,'manifest.json'))),bySha=new Map();
 for(const f of [manifest.sourceMetadataPath,'metadata/source-after.json',...manifest.series.flatMap(s=>[s.rawPath,s.metadataPath,s.crosscheck.path])]){const b=fs.readFileSync(path.join(folder,f));bySha.set(sha256(b),b)}
 const {evidence}=await machine.registered(entry.id,'all'),rows=evidence.rows.filter(r=>r.year===2024),codes=[...new Set(rows.map(r=>r.seriesCode))].sort(),obs=new Map(),dim=new Map();
 for(const code of codes){
  const group=rows.filter(r=>r.seriesCode===code),raw=JSON.parse(fs.readFileSync(path.join(folder,group[0].primary.path)));
  obs.set(code,[{...raw[0],page:1,pages:1,total:13},group.map(r=>raw[1][Number(r.primary.jsonPointer.split('/').at(-1))])]);
  dim.set(code,{page:1,pages:1,total:13,lastupdated:plan.sourceLastUpdated,source:{id:'2',data:group.map(r=>({variable:[{concept:'Country',id:r.economyId},{concept:'Series',id:code},{concept:'Time',id:'YR2024'}],value:r.primary.value}))}});
  eq(engine.observations(obs.get(code),group,plan,code).size,13);eq(engine.dimensions(dim.get(code),group,plan,code).size,13);
 }
 eq(plan.requests.length,21);eq(new Set(plan.requests.map(r=>r.id)).size,21);
 eq(plan.previouslyPublishedIds,ref.projection(reference).rows.map(r=>r.id).sort());
 const code='NY.GDP.MKTP.CD',group=rows.filter(r=>r.seriesCode===code);
 for(const mutate of [x=>x[0].pages=2,x=>x[0].lastupdated='2000-01-01',x=>x[0].sourceid='3',x=>x[0].total=14,x=>x[1].pop(),x=>x[1][0]=x[1][1],x=>x[1][0].date='2023',x=>x[1][0].indicator.id='OTHER',x=>delete x[1][0].footnote]){
  const d=structuredClone(obs.get(code));mutate(d);eq(engine.observations(d,group,plan,code),null);
 }
 const changed=structuredClone(obs.get(code));changed[1][0].value+=1;
 eq([...engine.observations(changed,group,plan,code).values()].filter(v=>v.match).length,12);
 for(const mutate of [x=>x.pages=2,x=>x.lastupdated='2000-01-01',x=>x.source.id='3',x=>x.source.data.pop(),x=>x.source.data[0]=x.source.data[1],x=>x.source.data[0].variable[1].id='OTHER',x=>x.source.data[0].variable[2].id='YR2023',x=>x.source.data[0].variable.push({concept:'Time',id:'YR2024'}),x=>x.source.data[0].value='1']){
  const d=structuredClone(dim.get(code));mutate(d);eq(engine.dimensions(d,group,plan,code),null);
 }
 const changedDim=structuredClone(dim.get(code));changedDim.source.data[0].value+=1;
 eq([...engine.dimensions(changedDim,group,plan,code).values()].filter(v=>v.match).length,12);
 const fake=req=>req.kind==='json'?json({synthetic:'unregistered metadata'}):new Response('Fixture; not source permission.',{headers:{'content-type':'text/plain'}});
 const response=req=>req.expectedSha256?new Response(bySha.get(req.expectedSha256),{headers:{'content-type':'application/json'}}):fake(req);
 const source=await acq.acquire('all',{attempts:1,fetcher:async url=>response(base.requests.find(r=>r.url===url))});
 const fixtures=(override={})=>{let i=0;return {attempts:1,fetcher:async(url,init)=>{
  eq(init.method,'GET');eq(init.redirect,'manual');eq(init.credentials,'omit');
  const req=plan.requests[i++];eq(req?.url,url);
  if(override[req.id])return override[req.id]();
  if(req.id.startsWith('observations:'))return json(obs.get(req.id.split(':')[1]));
  if(req.id.startsWith('dimensions:'))return json(dim.get(req.id.split(':')[1]));
  return response(req);
 }}};
 const b=await engine.acquire(source,fixtures()),s=b.report.summary;
 eq(s.selected,65);eq(s.existingReferences,reference.bundle.observations.source_published.length);eq(s.expansionRows,65-s.existingReferences);
 eq(s.exactRows,65);eq(s.exactExpansionRows,s.expansionRows);eq(s.qualifiedRightsContext,0);eq(s.newReferenceEligible,0);eq(s.formalEligible,0);
 eq(b.report.queue.seriesPolicy.length,4);eq(b.report.queue.aggregate.length,5);eq(b.report.queue.period.length,s.expansionRows-5);eq(b.report.queue.sourceRetry.length,65);
 ok(b.report.series.flatMap(s=>s.rows).every(r=>!r.newReferenceEligible&&!r.formalEligible));
 eq(await engine.verify(b),b);
 const mismatch=await engine.acquire(source,fixtures({'observations:NY.GDP.MKTP.CD':()=>json(changed)}));eq(mismatch.report.summary.exactRows,64);
 const drift=await engine.acquire(source,fixtures({'source-after':()=>json({changed:true})}));eq(drift.report.summary.exactRows,0);
 const failed=await engine.acquire(source,fixtures({'dimensions:NY.GDP.MKTP.CD':()=>new Response('unavailable',{status:503})}));eq(failed.report.summary.exactRows,52);eq(failed.report.summary.newReferenceEligible,0);
 await reject(()=>engine.acquire({...source,plan:{...source.plan,selection:'pilot'}},fixtures()),/Full Stage 57/);
 for(const mutate of [x=>x.report.summary.newReferenceEligible=60,x=>x.report.series[0].rows[0].classification='reported',x=>x.report.series[0].rows[0].formalEligible=true,x=>x.report.queue.period.pop(),x=>x.plan.requests[1].url='https://example.org/',x=>x.captures.pop(),x=>x.publicationAllowed=true,x=>x.plan.referenceLedgerSha256='a'.repeat(64)]){
  const z=structuredClone(b);mutate(z);delete z.bundleSha256;z.bundleSha256=p.hash(z);await reject(()=>engine.verify(z),/stale|tampered|Incomplete/);
 }
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'gese-stage63-'));
 try{
  const file=path.join(dir,'expansion.json'),run=(...args)=>spawnSync(process.execPath,['scripts/publication/expansion-qualification.js',...args],{cwd:p.root,encoding:'utf8'});
  io.write(file,b);eq(fs.statSync(file).mode&0o777,0o600);
  const result=run('--verify',file);eq(result.status,0);eq(JSON.parse(result.stdout).summary.exactRows,65);
  eq(run('--plan').status,0);ok(run('--acquire',file,file).status!==0);ok(run('--acquire',file,path.join(p.root,'forbidden.json')).status!==0);
  const link=path.join(dir,'link.json');fs.symlinkSync(file,link);ok(run('--verify',link).status!==0);
  ok(run('--publish',file).status!==0);
 }finally{fs.rmSync(dir,{recursive:true,force:true})}
 eq(files.map(f=>fs.readFileSync(path.join(p.root,f))),before);
 console.log('Stage 63 expansion qualification: '+n+' checks passed; fixed population, exact two-channel replay, source drift and no publication.');
})().catch(e=>{console.error(e);process.exitCode=1});
