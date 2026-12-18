const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{webcrypto}=require('node:crypto');
const {root,read,reachableModuleGraph,htmlEntries}=require('../scripts/site-manifest'),lineage=require('../scripts/lineage-index'),security=require('../scripts/security-framework');
(async()=>{
 let n=0;const eq=(a,b)=>{assert.deepEqual(a,b);n++},ok=x=>{assert.ok(x);n++},reject=async(f,p)=>{await assert.rejects(f,p);n++},throws=(f,p)=>{assert.throws(f,p);n++};
 const m=await import('../lineage/model.js'),{LINEAGE_INDEX:i}=await import('../data/lineage-index.js'),projection=await lineage.build();
 eq(i,JSON.parse(JSON.stringify(projection.index)));for(const [file,body] of Object.entries(projection.files))eq(read(file),body);
 const opts={base:'https://example.org/project/',digest:webcrypto.subtle,fetcher:async(url,options)=>{eq(options.credentials,'omit');eq(options.redirect,'error');return new Response(fs.readFileSync(path.join(root,new URL(url).pathname.replace('/project/',''))))}};
 const repo=m.createLineageRepository(opts);let rowsCount=0,missing=0,crosschecked=0;const all=new Set();let sample,missingSample;
 for(const b of i.batches)for(const s of b.series){
  const rows=await repo.load(b,s);eq(rows.length,s.counts.total);eq(await repo.load(b,s),rows);const raw=JSON.parse(read(s.raw.path)),cross=s.crosscheck?JSON.parse(read(s.crosscheck.path)):null;
  for(const r of rows){
   ok(!all.has(r.id));all.add(r.id);rowsCount++;if(r.rawValue===null){missing++;missingSample={b,s,r}}if(r.crossIndex!==null)crosschecked++;
   eq(m.verifyRawRow(raw,r,s).value,r.rawValue);if(cross)eq(m.verifyRawRow(cross,r,s,true).value,r.rawValue);
   const t=m.trace(b,s,r,i),nodeIds=new Set(t.nodes.map(x=>x.id));eq(nodeIds.size,t.nodes.length);ok(t.edges.every(x=>nodeIds.has(x.from)&&nodeIds.has(x.to)));eq(t.remoteAuthorityVerified,false);eq(t.notFormalStatisticalExport,true);ok(t.edges.some(x=>x.from===r.citationId&&x.to===r.id&&x.relation==='supports'));ok(t.nodes.some(x=>x.type==='Raw record'&&x.id.endsWith('#/1/'+r.rawIndex)));
   if(!r.lifecycle.trail.length)ok(!t.nodes.some(x=>x.type==='Release'||x.type==='Authorization'));
   if(!r.lifecycle.claims.length)ok(!t.nodes.some(x=>x.type==='Claim'));
   if(r.revision?.priorId)ok(t.edges.some(x=>x.from===r.revision.priorId&&x.relation==='baseline_for'));
   if(!sample&&r.rawValue!==null)sample={b,s,r,rows};
  }
 }
 eq(rowsCount,i.totals.observations);eq(all.size,i.totals.citations);eq(missing,i.totals.missing);eq(crosschecked,i.totals.crosschecked);ok(missingSample);eq(missingSample.r.value,null);
 const {b,s,r,rows}=sample;
 eq(m.matches(rows,{query:r.id}),[r]);eq(m.matches(rows,{query:r.citationId}),[r]);eq(m.matches(rows,{economy:r.economyId,year:r.year}),[r]);eq(m.matches(rows,{query:'unknown-identifier'}),[]);
 ok(m.matches(rows,{status:'missing'}).every(x=>x.value===null));ok(m.matches(rows,{status:'values'}).every(x=>x.value!==null));
 const body=JSON.parse(read(s.shard.path)),bad=structuredClone(body);bad.rows[0][5]=999999;throws(()=>m.decodeShard(bad,b,s),/轉換不符/);
 const wrong=structuredClone(body);wrong.batchId='unregistered';throws(()=>m.decodeShard(wrong,b,s),/版本/);
 const dup=structuredClone(body);dup.rows[1]=dup.rows[0];throws(()=>m.decodeShard(dup,b,s),/重複/);
 const wrongRaw=JSON.parse(read(s.raw.path));wrongRaw[1][r.rawIndex].value=9e99;throws(()=>m.verifyRawRow(wrongRaw,r,s),/不符/);
 throws(()=>m.verifyRawRow(JSON.parse(read(s.raw.path)),{...r,rawIndex:123456},s),/找不到/);
 await reject(()=>m.readPinned({...s.shard,path:'data/lineage/../private.json'},opts),/不合法/);
 await reject(()=>m.readPinned({...s.shard,sha256:'0'.repeat(64)},opts),/SHA-256/);
 await reject(()=>m.readPinned({...s.shard,bytes:s.shard.bytes-1},opts),/長度/);
 await reject(()=>m.readPinned(s.shard,{...opts,fetcher:async()=>new Response('',{status:404})}),/HTTP 404/);
 let calls=0;const cached=m.createLineageRepository({...opts,fetcher:async(...args)=>{calls++;return opts.fetcher(...args)}});await Promise.all([cached.load(b,s),cached.load(b,s)]);eq(calls,1);cached.clear();await cached.load(b,s);eq(calls,2);
 // Synthetic lifecycle only; never edit live data/ledger/approvals.
 const release={id:'release-fixture',kind:'promote',date:'2026-12-18',planSha256:'a'.repeat(64),review:{pr:123,reviewId:321,headSha:'b'.repeat(40)},authorization:{commentId:100}};
 const synth={...r,lifecycle:{state:'active',trail:[{releaseId:release.id,action:'published',other:'OBS.fixture.previous'}],signals:[{packet:'fixture-only.json',status:'candidate'}],claims:[{id:'CLM.fixture',citationIds:['CIT.fixture']}]}};
 const t=m.trace(b,s,synth,{...i,releases:[release]});ok(t.nodes.some(n=>n.type==='Review receipt'));ok(t.nodes.some(n=>n.type==='Authorization'));ok(t.nodes.some(n=>n.type==='Review packet'&&n.trust==='unattested'));ok(t.edges.some(x=>x.from===r.id&&x.to==='CLM.fixture'&&x.relation==='explicit_input_to_claim'));ok(t.edges.some(x=>x.from==='OBS.fixture.previous'&&x.relation==='superseded_by'));
 throws(()=>m.trace(b,s,synth,{...i,releases:[]}),/交易引用不符/);
 const state={bundle:{observations:{reported:[{id:r.id}],estimate:[],forecast:[]}},history:new Map([[null,{observations:{reported:[],estimate:[],forecast:[]}}],['release-fixture',{observations:{reported:[{id:r.id}],estimate:[],forecast:[]}}],['rollback-fixture',{observations:{reported:[],estimate:[],forecast:[]}}]]),ledger:{transactions:[{id:'release-fixture',plan:{kind:'promote',previousReleaseId:null,changes:[{id:r.id,replaces:null}]},authorization:{}},{id:'rollback-fixture',plan:{kind:'rollback',previousReleaseId:'release-fixture'},authorization:{}}]}};
 state.bundle=state.history.get('rollback-fixture');const h=lineage.history(state);eq(h.current.size,0);eq(h.trail[r.id].map(x=>x.action),['published','removed_by_rollback']);
 eq(htmlEntries(read('lineage.html'))[0].file,'lineage/console.js');ok(security.PAGES.includes('lineage.html'));ok(security.isImmutable(s.shard.path));
 const graph=reachableModuleGraph('lineage/console.js');ok(!graph.some(f=>/partitions\/(?:teaching|published)|evidence-registry|official-observations|wdi-core-staging|\/imports\//.test(f)));ok(!reachableModuleGraph('app/core/bootstrap.js').some(f=>f.startsWith('lineage/')||f.includes('lineage-index')));
 console.log('Lineage explorer: '+n+' checks passed across '+rowsCount+' versioned observations; synthetic lifecycle fixtures only.');
})().catch(e=>{console.error(e.message);process.exitCode=1});
