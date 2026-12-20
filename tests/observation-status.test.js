const assert=require('node:assert/strict'),crypto=require('node:crypto'),fs=require('node:fs');
const a=require('../scripts/publication/ai-review'),s=require('../scripts/publication/observation-status');
const now=new Date('2026-12-20T00:00:00.000Z'),captureTime='2026-12-19T12:00:00.000Z';
const {privateKey,publicKey}=crypto.generateKeyPairSync('ed25519');
const id='fixture-status-agent',provider='Fixture AI',model='Fixture model';
const registry={policy:a.POLICY,agents:[{id,provider,model,publicKey:publicKey.export({type:'spki',format:'pem'}),enabled:true}]};
let n=0;const ok=v=>{assert.ok(v);n++},eq=(a,b)=>{assert.deepEqual(a,b);n++},throws=(f,r)=>{assert.throws(f,r);n++},reject=async(f,r)=>{await assert.rejects(f,r);n++};
(async()=>{
 const protectedPaths=['data/publication-ledger.json','data/evidence-registry.js','data/publication-state.js','scripts/publication/ai-review-trust.json','scripts/publication/ai-review.js','scripts/publication/ai-queue.js'],before=protectedPaths.map(p=>fs.readFileSync(p));
 const task=await s.buildTask();eq(task.rows.length,13);eq(task.aiTaskSha256,'18c5261b3f4c29a3cf422d888ab0ac6752db399b43939040e01164565afb4def');eq(task.statusTaskSha256,(await s.buildTask()).statusTaskSha256);
 eq(s.audit(task).counts,{reported:0,estimated:0,forecast:0,unspecified:13,missing:0});ok(task.rows.every(r=>r.rawStatus===''&&r.secondStatus===''&&r.proposedMode==='reported'));
 eq(s.classifyRaw({primary:{value:1,obsStatus:'E'},second:{value:1,obsStatus:'E'}}).classification,'unspecified');
 eq(s.classifyRaw({primary:{value:1,obsStatus:'A'},second:{value:1,obsStatus:'A'}}).classification,'unspecified');
 eq(s.classifyRaw({primary:{value:null,obsStatus:''},second:{value:null,obsStatus:''}}).classification,'missing');
 eq(s.classifyRaw({primary:{value:2,obsStatus:''},second:{value:1,obsStatus:''}}).reason,'second-retrieval-missing-or-conflict');
 const initial=()=>({...s.template(task),agent:{provider,model,runId:'synthetic-status-fixture'},completedAtUtc:now.toISOString()});
 const check=(v,opts={})=>s.verify(s.encode(v),now,{registry,...opts});
 const signed=v=>s.sign(v,id,privateKey);
 const frozen=await check(signed(initial()));eq(frozen.report.counts.unspecified,13);ok(frozen.report.signerVerified&&!frozen.report.allReportedAssertions&&!frozen.report.publicationAllowed&&!frozen.report.sourceAuthenticityVerified&&!frozen.report.independenceVerified);
 const h=s.suggestedChecks(frozen);ok(h.rows.every(r=>r.suggestedStatusCheck.outcome==='uncertain'));eq(h.aiTaskSha256,task.aiTaskSha256);
 await reject(()=>check(initial()),/registered signer/);ok(!(await check(initial(),{requireSigned:false})).signer);
 throws(()=>s.suggestedChecks({...frozen,signer:null}),/Signed status/);
 // Explicit SYNTHETIC fixture text is never real World Bank evidence.
 const row=task.rows[0],url='https://data.worldbank.org/indicator/NY.GDP.MKTP.CD';
 const excerpt=(r,c)=>['SYNTHETIC TEST ONLY; release',task.sourceVersionDate,'economy',r.economyId,'series',r.seriesCode,'year',r.year,'raw',r.rawValue,r.currency,'status: '+c].join(' ');
 function add(v,i,classification,override){
  const r=task.rows[i],str=override||excerpt(r,classification),d=s.makeDocument(url,Buffer.from(str+'\n'),captureTime);
  v.documents.push(d);v.rows[i]={...v.rows[i],classification,basis:'row-specific-status',evidence:[{documentSha256:d.sha256,classification,locator:'Synthetic record only',excerpt:str}],note:'Synthetic testing statement; not real research evidence.'};return d;
 }
 const p=initial();add(p,0,'reported');const rp=await check(signed(p));eq(rp.report.counts.reported,1);eq(s.suggestedChecks(rp).rows[0].suggestedStatusCheck.outcome,'pass');ok(!rp.report.allReportedAssertions);
 const e=initial();add(e,0,'estimated');eq((await check(signed(e))).report.counts.estimated,1);eq(s.suggestedChecks(await check(signed(e))).rows[0].suggestedStatusCheck.outcome,'fail');
 const f=initial();add(f,0,'forecast');eq(s.suggestedChecks(await check(signed(f))).rows[0].suggestedStatusCheck.outcome,'fail');
 const all=initial();for(let i=0;i<13;i++)add(all,i,'reported');const ra=await check(signed(all));ok(ra.report.allReportedAssertions&&ra.report.counts.reported===13&&!ra.report.publicationAllowed);ok(s.suggestedChecks(ra).rows.every(r=>r.suggestedStatusCheck.note.length<=600));
 const conflict=initial();const d1=add(conflict,0,'reported'),ev1=conflict.rows[0].evidence[0],d2=add(conflict,0,'estimated'),ev2=conflict.rows[0].evidence[0];conflict.rows[0]={...conflict.rows[0],classification:'unspecified',basis:'conflicting-evidence',evidence:[ev1,ev2]};eq((await check(signed(conflict))).report.counts.unspecified,13);
 const missingEv=initial();missingEv.rows[0].classification='reported';missingEv.rows[0].basis='row-specific-status';await reject(()=>check(signed(missingEv)),/Classification needs/);
 const testBad=async(change,re)=>{const v=structuredClone(p);change(v);await reject(()=>check(signed(v)),re)};
 await testBad(v=>v.rows.pop(),/coverage/);
 await testBad(v=>v.rows[1]=v.rows[0],/duplicate/);
 await testBad(v=>v.rows[0].primaryRecordSha256='0'.repeat(64),/frozen observation/);
 await testBad(v=>v.statusTaskSha256='0'.repeat(64),/stale status task/);
 await testBad(v=>v.documents[0].text+='tampered',/SHA-256/);
 await testBad(v=>v.rows[0].evidence[0].excerpt+=' invented',/not in captured/);
 await testBad(v=>v.rows[0].classification='estimated',/consistent evidence/);
 await testBad(v=>v.documents[0].url='https://example.org/fake',/captured document/);
 await testBad(v=>v.documents[0].retrievedAtUtc='2026-12-01T00:00:00.000Z',/stale captured/);
 await testBad(v=>v.rows[0].classification='missing',/Non-null/);
 await testBad(v=>v.documents.push(s.makeDocument(url,Buffer.from('Synthetic unattached only'),captureTime)),/Unreferenced/);
 const tampered=signed(p);tampered.rows[0].note='Tampered signed note should be rejected.';await reject(()=>check(tampered),/signature/);
 await reject(()=>check(signed(p),{registry:{policy:a.POLICY,agents:[{...registry.agents[0],enabled:false}]}}),/not currently registered/);
 for(const str of [excerpt(row,'reported').replace(task.sourceVersionDate,'2026-12-17'),excerpt(row,'reported').replace(String(row.rawValue),'123'),excerpt(row,'reported').replace(row.economyId,'ZZZ'),excerpt(row,'reported').replace(String(row.year),'2023'),excerpt(row,'reported').replace(row.seriesCode,'OTHER.CODE'),excerpt(row,'reported').replace(row.currency,'EUR')]){
  const v=initial();add(v,0,'reported',str);await reject(()=>check(signed(v)),/anchor exact/);
 }
 for(const str of [excerpt(row,'reported').replace('status: reported','status: provisional'),excerpt(row,'reported')+'; status: estimated',excerpt(row,'reported').replace('status: reported','official statistics and staff estimates'),excerpt(row,'reported').replace('status: reported','obs_status: unknown')]){const v=initial();add(v,0,'reported',str);await reject(()=>check(signed(v)),/explicit status/)}
 const generic=initial();add(generic,0,'reported','Synthetic source lists government statistics and World Bank estimates; status: reported');await reject(()=>check(signed(generic)),/anchor exact/);
 throws(()=>s.parse(Buffer.from('{"a":1,"a":1}')),/canonical/);throws(()=>s.parse(Buffer.alloc(s.MAX+1)),/bound/);
 for(const u of ['http://data.worldbank.org/a','https://worldbank.org.example.net/a','https://localhost/a','https://data.worldbank.org:8443/a',Object.assign(new URL(url),{username:'fixture',password:'fixture'}).href])ok(!s.publicUrl(u));
 ok(s.publicUrl(url));throws(()=>s.makeDocument(url,Buffer.alloc(s.DOC_MAX+1),captureTime),/capture/);
 const calls=[];const captured=await s.capture(url,{fetcher:async(u,o)=>{calls.push({u,o});return new Response('Synthetic fixture',{headers:{'content-type':'text/plain'}})},clock:()=>new Date(captureTime)});eq(captured.text,'Synthetic fixture');eq(calls[0].o.redirect,'error');eq(calls[0].u,url);ok(!Object.hasOwn(calls[0].o.headers,'Authorization'));
 await reject(()=>s.capture('https://example.org/'),/World Bank/);await reject(()=>s.capture(url,{fetcher:async()=>new Response('fixture',{status:503})}),/failed/);
 await reject(()=>s.capture(url,{fetcher:async()=>new Response('fixture',{headers:{'content-type':'application/pdf'}})}),/Unsupported/);
 await reject(()=>s.capture(url,{fetcher:async()=>new Response('x'.repeat(s.DOC_MAX+1),{headers:{'content-type':'text/plain'}})}),/bound/);
 protectedPaths.forEach((p,i)=>eq(fs.readFileSync(p),before[i]));
 console.log('Stage 53E: '+n+' checks passed; 13 real frozen rows remain unspecified. Synthetic document/key fixtures only, no live classification or publication.');
})().catch(e=>{console.error(e);process.exitCode=1});
