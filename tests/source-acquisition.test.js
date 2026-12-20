const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{spawnSync}=require('node:child_process');
const a=require('../scripts/publication/source-acquisition'),t=require('../scripts/publication/source-acquisition-transport'),p=require('../scripts/publication/pipeline'),io=require('../scripts/publication/private-candidate'),{sha256}=require('../scripts/review/packet');
let n=0;const eq=(x,y)=>{assert.deepEqual(x,y);n++},ok=x=>{assert.ok(x);n++},reject=async(f,r)=>{await assert.rejects(f,r);n++},throws=(f,r)=>{assert.throws(f,r);n++};
const json=(x)=>new Response(JSON.stringify(x),{headers:{'content-type':'application/json'}});
const metadata=(concept,variables)=>({page:1,pages:1,total:variables.length,source:[{id:'2',concept:[{id:concept,variable:variables.map(id=>({id,metatype:[{id:'Periodicity',value:'Annual'},{id:'Source',value:'Synthetic fixture only'}]}))}]}]});
(async()=>{
 const state=await p.verifyReleaseGate(),files=Object.keys(p.generated(state)),before=files.map(f=>fs.readFileSync(path.join(p.root,f)));
 const pilot=await a.plan('pilot'),all=await a.plan('all');eq(pilot.requests.length,16);eq(all.requests.length,41);
 eq(pilot,await a.plan('pilot'));ok(pilot.requests.every(r=>r.url.startsWith('https://')));eq(pilot.requests[0].id,'source-before');eq(pilot.requests.at(-1).id,'source-after');
 const {listWdiBatches}=await import('../data/repositories/staging.js'),entry=listWdiBatches().at(-1),folder=path.join(p.root,'data/imports',entry.folder);
 const manifest=JSON.parse(fs.readFileSync(path.join(folder,'manifest.json'))),bySha=new Map();
 for(const f of [manifest.sourceMetadataPath,'metadata/source-after.json',...manifest.series.flatMap(s=>[s.rawPath,s.metadataPath,s.crosscheck.path])]){const b=fs.readFileSync(path.join(folder,f));bySha.set(sha256(b),b)}
 const fixture=(plan,override={})=>async(url,init)=>{
  const req=plan.requests.find(r=>r.url===url);
  assert.ok(req);assert.equal(init.method,'GET');assert.equal(init.credentials,'omit');assert.equal(init.redirect,'manual');
  assert.ok(!Object.keys(init.headers).some(k=>['authorization','cookie'].includes(k.toLowerCase())));
  if(override[req.id])return override[req.id]();
  if(req.expectedSha256)return new Response(bySha.get(req.expectedSha256),{headers:{'content-type':'application/json'}});
  if(req.id==='country')return json(metadata('Country',manifest.economyIds));
  if(req.id.startsWith('country-series:'))return json(metadata('Country-Series',manifest.economyIds.map(x=>x+'~'+req.id.split(':')[1])));
  if(req.id.startsWith('series:'))return json(metadata('Series',[req.id.split(':')[1]]));
  return new Response('<html><body>Fixture only; not a permission grant.</body></html>',{headers:{'content-type':'text/html'}});
 };
 const b=await a.acquire('pilot',{fetcher:fixture(pilot),attempts:1});eq(b.binding.summary.selected,13);eq(b.binding.summary.successfulEndpoints,16);eq(b.binding.summary.exactFrozenEndpoints,5);eq(b.binding.summary.exactFrozenRows,13);
 eq(b.binding.summary.rowsWithMetadataCandidates,13);eq(b.binding.summary.rowsWithDocumentCandidates,13);eq(b.binding.summary.eligible,0);eq(b.binding.version,'exact-frozen-anchors');eq(b.binding.summary.newRightsProofs,0);eq(b.binding.summary.newScopeProofs,0);eq(b.binding.summary.newRowClassifications,0);
 ok(b.binding.rows.every(r=>r.classification==='unspecified'&&!r.eligible&&r.metadataCandidates.length===3&&r.rawRecord.match&&r.secondRecord.match));
 eq(b.binding.metadataRegistry.length,27);eq(await a.verify(b),b);eq(b.publicationAllowed,false);eq(b.deploymentAllowed,false);
 const big=await a.acquire('all',{fetcher:fixture(all),attempts:1});eq(big.binding.summary.exactFrozenRows,715);eq(big.binding.summary.exactFrozenEndpoints,17);eq(big.binding.summary.successfulEndpoints,41);eq(big.binding.summary.eligible,0);eq(big.binding.metadataRegistry.length,83);ok(Buffer.byteLength(JSON.stringify(big))<32*1024*1024);eq(await a.verify(big),big);
 // Exact values are not enough: a source anchor or byte change blocks frozen binding.
 const rawId='raw:NY.GDP.MKTP.CD',sourceId='source-before',raw=bySha.get(pilot.requests.find(r=>r.id===rawId).expectedSha256),doc=JSON.parse(raw);
 const format=await a.acquire('pilot',{fetcher:fixture(pilot,{[rawId]:()=>new Response(JSON.stringify(doc,null,2),{headers:{"content-type":"application/json"}})}),attempts:1});eq(format.binding.summary.exactFrozenRows,0);ok(format.binding.rows.every(r=>r.rawRecord.match));
 const changed=structuredClone(doc);changed[1].find(r=>r.countryiso3code==='USA'&&r.date==='2024').value+=1;
 const drift=await a.acquire('pilot',{fetcher:fixture(pilot,{[rawId]:()=>json(changed)}),attempts:1});eq(drift.binding.rows.find(r=>r.economyId==='USA').rawRecord.match,false);eq(drift.binding.summary.exactFrozenRows,0);
 const anchor=await a.acquire('pilot',{fetcher:fixture(pilot,{[sourceId]:()=>json([{page:1},[{id:'2',lastupdated:'2026-12-17'}]])}),attempts:1});eq(anchor.binding.version,'source-version-or-bytes-differ');eq(anchor.binding.summary.exactFrozenRows,0);
 const badMeta=await a.acquire('pilot',{fetcher:fixture(pilot,{'country-series:NY.GDP.MKTP.CD':()=>json(metadata('Country-Series',['USA~OTHER']))}),attempts:1});ok(badMeta.binding.rows.every(r=>r.metadataCandidates.length===2));eq(badMeta.binding.endpoints.find(r=>r.id==='country-series:NY.GDP.MKTP.CD').semanticState,'no-exact-variable-metadata');
 const m=metadata('Country',['USA']);eq(a.metadataFields(m,'Country','USA').length,2);eq(a.metadataFields(m,'Country','JPN'),[]);eq(a.metadataFields({...m,pages:2},'Country','USA'),[]);
 const duplicate=structuredClone(m);duplicate.source[0].concept[0].variable.push(duplicate.source[0].concept[0].variable[0]);eq(a.metadataFields(duplicate,'Country','USA'),[]);
 const malformed=structuredClone(m);malformed.source[0].concept[0].variable[0].metatype.push(null);eq(a.metadataFields(malformed,'Country','USA'),[]);
 const one=pilot.requests.slice(0,1),run=(fetcher,opts={})=>t.capture(one,{fetcher,attempts:1,...opts});
 for(const [factory,code] of [
  [()=>new Response(null,{status:302,headers:{location:'https://evil.example/'}}),'REDIRECT_REJECTED'],
  [()=>new Response('',{status:403}),'HTTP_4XX'],
  [()=>new Response('',{status:503}),'HTTP_5XX'],
  [()=>new Response('',{status:429}),'RATE_LIMITED'],
  [()=>new Response('not json',{headers:{'content-type':'application/json'}}),'INVALID_JSON'],
  [()=>new Response('<html>',{headers:{'content-type':'text/html'}}),'INVALID_CONTENT_TYPE'],
  [()=>new Response(new Uint8Array([0xff]),{headers:{'content-type':'application/json'}}),'INVALID_UTF8'],
  [()=>new Response('',{headers:{'content-type':'application/json'}}),'EMPTY_RESPONSE'],
  [()=>{throw Error('test secret error never persisted')},'NETWORK_ERROR'],
  [()=>new Promise(()=>{}),'TIMEOUT']
 ]){const [x]=await run(factory,{timeoutMs:20});eq(x.code,code);eq(x.bodyBase64,null);eq(x.sha256,null);ok(!JSON.stringify(x).includes('test secret'))}
 const [oversize]=await run(()=>json({x:'long'}),{maxResponseBytes:3});eq(oversize.code,'PAYLOAD_LIMIT');
 let calls=0;const [retry]=await run(()=>{calls++;return calls===1?new Response('',{status:503,headers:{'retry-after':'0'}}):json({ok:true})},{attempts:2,wait:async()=>{}});eq(retry.code,'OK');eq(retry.attempts,2);
 calls=0;const [rate]=await run(()=>{calls++;return new Response('',{status:429,headers:{'retry-after':'3600'}})},{attempts:2,wait:async()=>{}});eq(rate.code,'RATE_LIMITED');eq(calls,1);
 const small=await t.capture(pilot.requests.slice(0,2),{fetcher:()=>json({}),attempts:1,maxTotalBytes:2});eq(small.map(x=>x.code),['OK','TOTAL_PAYLOAD_LIMIT']);
 await reject(()=>t.capture([{...one[0],url:'https://evil.example/'}],{fetcher:()=>json({})}),/official HTTPS/);
 await reject(()=>t.capture(one,{fetcher:()=>json({}),timeoutMs:10001}),/override exceeds/);
 await reject(()=>t.capture(one.concat(one),{fetcher:()=>json({})}),/Invalid acquisition plan/);
 for(const mutate of [x=>x.binding.rows[0].eligible=true,x=>x.binding.summary.newRightsProofs=1,x=>x.plan.requests[0].url='https://evil.example',x=>x.captures[0].bodyBase64='e30=',x=>x.captures.reverse(),x=>x.captures.pop(),x=>x.binding.version='unconditional',x=>x.publicationAllowed=true,x=>x.provenance='authenticated',x=>x.plan.batchId='old']){
  const z=structuredClone(b);mutate(z);delete z.bundleSha256;z.bundleSha256=p.hash(z);await reject(()=>a.verify(z),/tampered|mismatch|Invalid capture|coverage|stale/);
 }
 await reject(()=>a.plan('external'),/pilot or all/);
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'gese-stage57-'));
 try{
  const file=path.join(dir,'acquisition.json'),run=(...args)=>spawnSync(process.execPath,['scripts/wdi-publication.js',...args],{cwd:p.root,encoding:'utf8'});
  io.write(file,b);eq(fs.statSync(file).mode&0o777,0o600);eq(JSON.parse(run('engine-acquisition-verify',file).stdout).status,'replayed-captured-bytes-not-origin-authentication');
  eq(JSON.parse(run('engine-acquisition-plan','pilot').stdout),pilot);
  ok(run('engine-acquire','pilot',file).status!==0);ok(run('engine-acquire','pilot',path.join(p.root,'bad.json')).status!==0);
  const link=path.join(dir,'link.json');fs.symlinkSync(file,link);ok(run('engine-acquisition-verify',link).status!==0);
  throws(()=>io.write(file,b),/EEXIST/);
 }finally{fs.rmSync(dir,{recursive:true,force:true})}
 eq(files.map(f=>fs.readFileSync(path.join(p.root,f))),before);
 console.log('Stage 57 source acquisition & binding: '+n+' checks passed; fixtures only, exact source replay, redirects and transport limits, no formal writes.');
})().catch(e=>{console.error(e);process.exitCode=1});
