const assert=require('node:assert/strict'),crypto=require('node:crypto'),fs=require('node:fs');
const a=require('../scripts/publication/ai-review'),q=require('../scripts/publication/ai-queue');
const {gitBlobSha}=require('../scripts/review/packet');
const base='a'.repeat(40),id='fixture-independent',provider='Fixture AI',model='Fixture model';
const {privateKey,publicKey}=crypto.generateKeyPairSync('ed25519');
const registry={policy:a.POLICY,agents:[{id,provider,model,publicKey:publicKey.export({type:'spki',format:'pem'}),enabled:true}]};
let n=0;const ok=v=>{assert.ok(v);n++},eq=(a,b)=>{assert.deepEqual(a,b);n++},throws=(f,r)=>{assert.throws(f,r);n++},reject=async(f,r)=>{await assert.rejects(f,r);n++};
function mock(j){
 const refs=new Map(),records=new Map(),prs=new Map(),calls=[];let live=base;
 const io={refs,records,prs,calls,move:sha=>{live=sha},base:async()=>live,assertBase:async sha=>{if(sha!==live)throw Error('base moved')},
  ref:async b=>refs.get(b)||null,
  createRef:async(b,sha)=>{calls.push(['createRef',b]);if(refs.has(b))return {created:false,sha:refs.get(b)};refs.set(b,sha);return {created:true,sha}},
  record:async b=>records.has(b)?structuredClone(records.get(b)):null,
  createRecord:async(b,p,bytes)=>{calls.push(['createRecord',b,p]);if(records.has(b))return {created:false,sha:'b'.repeat(40)};records.set(b,q.parse(bytes));return {created:true,sha:'b'.repeat(40)}},
  evidence:async(b,p,bytes)=>{calls.push(['evidence',b,p]);if(prs.has(b))return {number:7,created:false};prs.set(b,{p,bytes});return {number:7,created:true}},
  dispatch:async()=>{calls.push(['dispatch'])}
 };
 const pr=()=>{const [b,v]=[...prs][0];return {number:7,state:'open',draft:false,base:{ref:'gh-pages',sha:base,repo:{full_name:q.REPO}},head:{ref:b,sha:'b'.repeat(40),repo:{full_name:q.REPO}},user:{type:'Bot',id:7,login:'fixture[bot]'},changed_files:1}};
 io.reader={json:async p=>{if(p==='/pulls/7')return pr();throw Error('Unexpected mock route')},list:async p=>p.endsWith('/reviews')?[]:[{filename:[...prs.values()][0].p,status:'added',sha:gitBlobSha([...prs.values()][0].bytes)}],raw:async()=>[...prs.values()][0].bytes};
 return io;
}
(async()=>{
 const protectedPaths=['data/publication-ledger.json','data/evidence-registry.js','data/publication-state.js','scripts/publication/ai-review-trust.json'],before=protectedPaths.map(p=>fs.readFileSync(p));
 const {task}=await a.buildTask(),j=q.job({baseSha:base,task,agentId:id,registry});eq(task.rows.length,13);eq(q.job({baseSha:base,task,agentId:id,registry}).id,j.id);
 ok(q.job({baseSha:'f'.repeat(40),task,agentId:id,registry}).id!==j.id);
 throws(()=>q.job({baseSha:base,task,agentId:id,registry:{agents:[{...registry.agents[0],enabled:false}]}}),/not enabled/);
 const at=new Date('2026-12-19T00:00:00.000Z');let now=at;const clock=()=>now;
 const packet=()=>{const v=a.responseTemplate(task);v.agent={provider,model,runId:'synthetic-fixture'};v.completedAtUtc=now.toISOString();for(const k of [v.source,...v.rows.map(x=>x.checks)])for(const name of Object.keys(k))k[name]={outcome:'pass',reference:'https://data.worldbank.org/indicator/NY.GDP.MKTP.CD',note:'Synthetic test only; never actual independent review.'};return v};
 const io=mock(j);
 eq((await q.status(io,j,now)).state,'not-queued');eq((await q.claim(io,j,privateKey,clock)).state,'not-queued');
 ok((await q.enqueue(io,j)).created);ok(!(await q.enqueue(io,j)).created);
 eq((await q.status(io,j,now)).state,'queued');
 const [r1,r2]=await Promise.all([q.claim(io,j,privateKey,clock),q.claim(io,j,privateKey,clock)]);
 eq([r1.state,r2.state].sort(),['claim-lost','claimed']);const r=r1.state==='claimed'?r1:r2;eq((await q.status(io,j,now)).state,'leased');eq((await q.claim(io,j,privateKey,clock)).state,'leased');
 const wrong=crypto.generateKeyPairSync('ed25519').privateKey;await reject(()=>q.claim(io,j,wrong,clock),/does not match/);
 const bad=structuredClone(r.claim);bad.nonce='0'.repeat(64);throws(()=>q.validateClaim(bad,j,1,now),/signature/);
 await reject(()=>q.finish(io,j,privateKey,bad,packet(),clock),/not current/);
 const wrongPacket=packet();wrongPacket.rows[0].rawValue=0;await reject(()=>q.finish(io,j,privateKey,r.claim,wrongPacket,clock),/numeric value/);
 const stale=packet();stale.completedAtUtc=new Date(+now-1000).toISOString();await reject(()=>q.finish(io,j,privateKey,r.claim,stale,clock),/stale review/);
 const passed=await q.finish(io,j,privateKey,r.claim,packet(),clock);eq(passed.state,'passed');eq(passed.counts.candidate,13);
 eq((await q.status(io,j,now)).state,'passed');await reject(()=>q.finish(io,j,privateKey,r.claim,packet(),clock),/already completed/);
 const p=await q.reconcile(io,j,{clock,prepare:true});eq(p.state,'review-pr');eq(p.pr,7);ok(p.prepareRequested&&!p.independenceVerified&&!p.publicationAllowed);
 const p2=await q.reconcile(io,j,{clock,prepare:true});ok(!p2.prepareRequested);eq(io.prs.size,1);eq(io.calls.filter(c=>c[0]==='dispatch').length,1);
 const terminal=io.records.get(q.names(j).result);const tampered=structuredClone(terminal);tampered.packet.rows[0].checks.status.note='Tampered synthetic statement longer than twenty chars';io.records.set(q.names(j).result,tampered);
 await reject(()=>q.status(io,j,now),/signature/);io.records.set(q.names(j).result,terminal);
 io.move('f'.repeat(40));await reject(()=>q.reconcile(io,j,{clock}),/base moved/);io.move(base);
 const io2=mock(j);await q.enqueue(io2,j);const r3=await q.claim(io2,j,privateKey,clock);const uncertainty=packet();uncertainty.rows[0].checks.status.outcome='uncertain';
 const blocked=await q.finish(io2,j,privateKey,r3.claim,uncertainty,clock);eq(blocked.state,'blocked');eq(blocked.counts.candidate,12);eq(io2.records.get(q.names(j).result).packet,null);
 eq((await q.claim(io2,j,privateKey,clock)).state,'blocked');eq((await q.reconcile(io2,j,{clock})).state,'blocked');eq(io2.prs.size,0);
 const io3=mock(j);await q.enqueue(io3,j);const first=await q.claim(io3,j,privateKey,clock);now=new Date(+now+q.LEASE_MS);eq((await q.status(io3,j,now)).state,'retryable');
 const second=await q.claim(io3,j,privateKey,clock);eq(second.claim.attempt,2);await reject(()=>q.finish(io3,j,privateKey,first.claim,packet(),clock),/not current/);
 now=new Date(+now+q.LEASE_MS);const third=await q.claim(io3,j,privateKey,clock);eq(third.claim.attempt,3);
 now=new Date(+now+q.LEASE_MS);eq((await q.status(io3,j,now)).state,'exhausted');eq((await q.claim(io3,j,privateKey,clock)).state,'exhausted');
 const io4=mock(j);await q.enqueue(io4,j);let reviewerCalls=0;const w=await q.worker(io4,j,privateKey,async({task:t,responseTemplate,signal})=>{reviewerCalls++;eq(t.taskSha256,task.taskSha256);ok(responseTemplate.rows.length===13&&!signal.aborted);return packet()},{clock});
 eq(w.state,'review-pr');eq(reviewerCalls,1);eq((await q.worker(io4,j,privateKey,async()=>{throw Error('must not make second model call')},{clock})).state,'review-pr');
 const io5=mock(j);await q.enqueue(io5,j);await reject(()=>q.worker(io5,j,privateKey,async()=>{throw Error('fixture transient failure')},{clock}),/transient/);eq((await q.status(io5,j,now)).state,'leased');now=new Date(+now+q.LEASE_MS);eq((await q.status(io5,j,now)).state,'retryable');
 const io6=mock(j);await q.enqueue(io6,j);const invalid=q.makeClaim(j,2,privateKey,now);io6.records.set(q.names(j,2).claim,invalid);await reject(()=>q.status(io6,j,now),/Out-of-order/);
 throws(()=>q.parse(Buffer.from('{"a":1,"a":1}')),/canonical/);throws(()=>q.parse(Buffer.alloc(1024*1024+1)),/bounds/);
 // Exercise concrete GitHub ref transport, create-only conflict and fixed origin.
 let remote=null;const ghCalls=[],b=q.names(j).job,token='synthetic-test-credential';
 const gh=q.github(token,async(url,opts)=>{
  ghCalls.push({url,method:opts.method,redirect:opts.redirect});ok(opts.headers.Authorization==='Bearer '+token);
  const respond=(v,status=200)=>new Response(JSON.stringify(v),{status});
  if(url.endsWith('/git/ref/heads/gh-pages'))return respond({object:{type:'commit',sha:base}});
  if(url.endsWith('/git/ref/heads/'+b))return remote?respond({ref:'refs/heads/'+b,object:{type:'commit',sha:remote}}):respond({},404);
  if(url.endsWith('/git/refs')&&opts.method==='POST'){const req=JSON.parse(opts.body);eq(req.ref,'refs/heads/'+b);remote=req.sha;return respond({ref:req.ref,object:{sha:remote}},201)}
  throw Error('Unexpected mock route')
 });
 eq((await q.enqueue(gh,j)).created,true);eq((await q.enqueue(gh,j)).created,false);
 ok(ghCalls.every(c=>c.url.startsWith('https://api.github.com/repos/'+q.REPO+'/')&&c.redirect==='error'));
 await reject(()=>gh.createRef('gh-pages',base),/Invalid create-only/);await reject(()=>gh.ref('gh-pages'),/Forbidden queue ref/);
 protectedPaths.forEach((f,i)=>eq(fs.readFileSync(f),before[i]));
 console.log('Stage 53D: '+n+' checks passed; synthetic task signatures and GitHub only. No real review, queue writes, or publication.');
})().catch(e=>{console.error(e);process.exitCode=1});
