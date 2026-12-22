const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),crypto=require('node:crypto'),{spawnSync}=require('node:child_process');
const etl=require('../scripts/etl/wdi');
const {POLICY,LEGACY_VERSION,options}=require('../scripts/monitoring/probe-policy');
const {classify,retryDelay}=require('../scripts/monitoring/failure-classifier');
const {fixedInputs,roleWindow,runEndpoints}=require('../scripts/monitoring/probe-engine');
const {probeWithDiagnostics}=require('../scripts/monitoring/source');
const {verifyDiagnostic,compareRecovery,createDiagnostic}=require('../scripts/monitoring/diagnostic-replay');
const {readReport}=require('../scripts/wdi-source-diagnostics');
const {reachableModuleGraph,read}=require('../scripts/site-manifest');
let n=0;const eq=(a,b)=>{assert.deepEqual(a,b);n++},ok=a=>{assert.ok(a);n++},throws=(fn,re)=>{assert.throws(fn,re);n++};
const resign=o=>{const {sha256,...body}=o;return {...body,sha256:crypto.createHash('sha256').update(JSON.stringify(body)).digest('hex')}};
(async()=>{
 const entries=await etl.catalog(),{manifest,dir}=etl.getRegistered(entries.at(-1));
 const inputs=fixedInputs(manifest),map=new Map(inputs.map(r=>[r.url,r.file])),target=inputs.find(r=>r.file==='SL.UEM.TOTL.ZS.json');
 eq(inputs.length,12);ok(!!target);
 const sourceUrl=inputs[0].url;
 const fixture=async(url,init)=>{ok(map.has(url));eq(init.redirect,'error');eq(init.credentials,'omit');const f=url===sourceUrl?'metadata/source.json':map.get(url);return new Response(fs.readFileSync(path.join(dir,f)))};
 const opts={fetcher:fixture,attempts:1,timeoutMs:500};
 const pack=async overrides=>(await probeWithDiagnostics(manifest,{...opts,...overrides})).diagnostic;
 const all=await pack({});eq(all.summary.health,'HEALTHY');eq(all.summary.reachable,12);eq(all.summary.attempts,12);eq(all.summary.freshness,'pass');eq(all.summary.schema,'pass');eq(verifyDiagnostic(manifest,all),all);eq(all.scope.batchId,manifest.batchId);
 const partial=await pack({fetcher:(u,i)=>u===target.url?new Response('down',{status:503}):fixture(u,i)});
 eq(partial.summary.reachable,11);eq(partial.summary.health,'DEGRADED');eq(partial.summary.availability,'fail');eq(partial.summary.schema,'unknown');eq(partial.rows.find(r=>r.id===target.file).transport,'HTTP_5XX');eq(partial.summary.byCode.HTTP_5XX,1);
 const zero=await pack({fetcher:async()=>new Response('unavailable',{status:403})});eq(zero.summary.reachable,0);eq(zero.summary.health,'UNAVAILABLE');eq(zero.summary.attempts,12);eq(zero.rows.every(r=>r.transport==='HTTP_4XX'&&r.attempts.length===1),true);
 const recovery=await pack({});eq(compareRecovery(manifest,partial,recovery).recovered,true);eq(compareRecovery(manifest,partial,recovery).resolved,[target.file]);throws(()=>compareRecovery(manifest,all,all),/distinct later/);
 let t=0,calls=0,sleeps=[];
 const retry=await pack({attempts:3,clock:()=>t,wait:async ms=>{sleeps.push(ms);t+=ms},fetcher:async(u,i)=>{
  if(u===target.url&&++calls<=2)return new Response('rate limited',{status:calls===1?429:503,headers:calls===1?{'Retry-After':'2'}:{}});
  return fixture(u,i);
 }});
 eq(calls,3);eq(sleeps,[2000,2000]);eq(retry.summary.health,'HEALTHY');eq(retry.summary.retried,1);eq(retry.summary.attempts,14);
 eq(retry.rows.find(r=>r.id===target.file).attempts.map(a=>[a.code,a.backoffMs]),[['RATE_LIMITED',2000],['HTTP_5XX',2000],['OK',0]]);
 let longCalls=0;
 const long=await pack({attempts:3,fetcher:async(u,i)=>u===target.url?(longCalls++,new Response('limit',{status:429,headers:{'Retry-After':'120'}})):fixture(u,i)});
 eq(longCalls,1);eq(long.summary.health,'DEGRADED');eq(long.rows.find(r=>r.id===target.file).transport,'RATE_LIMITED');
 let badCalls=0,waits=0;
 const invalid=await pack({attempts:3,wait:async()=>{waits++},fetcher:async(u,i)=>u===target.url?(badCalls++,new Response('not-json')):fixture(u,i)});
 eq(badCalls,1);eq(waits,0);eq(invalid.summary.schema,'fail');eq(invalid.rows.find(r=>r.id===target.file).transport,'INVALID_JSON');
 const badUtf=await pack({fetcher:async(u,i)=>u===target.url?new Response(Buffer.from([34,255,34])):fixture(u,i)});eq(badUtf.rows.find(r=>r.id===target.file).transport,'INVALID_JSON');
 const huge=await pack({fetcher:async(u,i)=>u===target.url?new Response(Buffer.alloc(POLICY.maxPayloadBytes+1,32)):fixture(u,i)});eq(huge.rows.find(r=>r.id===target.file).transport,'PAYLOAD_LIMIT');
 const empty=await pack({fetcher:async(u,i)=>u===target.url?new Response(null,{status:204}):fixture(u,i)});eq(empty.rows.find(r=>r.id===target.file).transport,'EMPTY_RESPONSE');
 const redirect=await pack({fetcher:async(u,i)=>u===target.url?new Response(null,{status:302,headers:{Location:'https://evil.invalid'}}):fixture(u,i)});eq(redirect.rows.find(r=>r.id===target.file).transport,'REDIRECT_REJECTED');
 const net=await pack({fetcher:async(u,i)=>{if(u===target.url)throw new TypeError('arbitrary secret error string');return fixture(u,i)}});eq(net.rows.find(r=>r.id===target.file).transport,'NETWORK_ERROR');ok(!JSON.stringify(net).includes('secret'));
 const timeout=await pack({timeoutMs:15,fetcher:async(u,i)=>u===target.url?new Promise(()=>{}):fixture(u,i)});eq(timeout.rows.find(r=>r.id===target.file).transport,'TIMEOUT');
 const stream=await pack({timeoutMs:15,fetcher:async(u,i)=>u===target.url?new Response(new ReadableStream({start(c){c.enqueue(Buffer.from('['))}})):fixture(u,i)});eq(stream.rows.find(r=>r.id===target.file).transport,'TIMEOUT');
 let clock=0;
 const budget=await pack({budgetMs:10,timeoutMs:10,attempts:3,clock:()=>clock,wait:async ms=>{clock+=ms},fetcher:async()=>{clock+=10;return new Response('down',{status:503})}});
 eq(budget.summary.unattempted,11);eq(budget.rows[0].transport,'BUDGET_EXCEEDED');eq(budget.summary.attempts,1);eq(budget.summary.health,'UNAVAILABLE');eq(budget.summary.availability,'fail');
 // Stage 96: reserve a first-attempt window for unvisited roles, without
 // relaxing the original caps or changing the fixed source-before/after order.
 const defaults=options();
 eq(roleWindow(defaults,180000,12,12),15000);
 eq(roleWindow(defaults,180000,11,12),30000);
 eq(roleWindow(defaults,1000,3,12),334);
 eq(roleWindow(defaults,1000,1,12),1000);
 eq(roleWindow(options({budgetMs:10}),10,12,12),10);
 eq(roleWindow(defaults,0,12,12),0);
 eq(POLICY.minRetryWindowMs,5000);
 const timeoutError=()=>Object.assign(new Error('synthetic timeout'),{name:'TimeoutError'});
 let fairClock=0;const fairCalls=[],fairSleeps=[],bySeries=new Map(),slowUrls=new Set(inputs.filter(r=>!r.file.startsWith('metadata/')).map(r=>r.url));
 const fair=await pack({attempts:3,timeoutMs:15000,clock:()=>fairClock,wait:async ms=>{fairSleeps.push(ms);fairClock+=ms},fetcher:async(u,i)=>{
  fairCalls.push(u);
  if(slowUrls.has(u)){const count=(bySeries.get(u)||0)+1;bySeries.set(u,count);fairClock+=count===1?15000:14000;throw timeoutError()}
  return fixture(u,i);
 }});
 // Each slow endpoint consumes at most its initial 15s + one 14s retry
 // and 1s backoff. All metadata including source-after is still inspected.
 eq(fair.summary.expected,12);eq(fair.summary.attempts,17);eq(fair.summary.retried,5);
 eq(fair.summary.unattempted,0);eq(fair.summary.reachable,7);eq(fair.summary.elapsedMs,150000);
 eq(fair.summary.availability,'fail');eq(fair.summary.freshness,'pass');eq(fair.summary.schema,'unknown');eq(fair.summary.health,'DEGRADED');
 eq(fair.rows.at(-1).id,'metadata/source-after.json');eq(fair.rows.at(-1).contract,'OK');
eq(fairCalls,inputs.flatMap(r=>slowUrls.has(r.url)?[r.url,r.url]:[r.url]));
 eq(fairSleeps,[1000,1000,1000,1000,1000]);
 ok(fair.rows.filter(r=>!r.id.startsWith('metadata/')).every(r=>r.attempts.length===2&&r.attempts.every(a=>a.code==='TIMEOUT')&&r.transport==='BUDGET_EXCEEDED'&&r.contract==='UNKNOWN'));
 eq(verifyDiagnostic(manifest,fair),fair);
 // A short retry window is skipped before any backoff; even the first role
 // cannot consume another role's reserve. Both following and final roles run.
 let shortClock=0,shortCalls=0,shortSleeps=[];
 const short=await pack({attempts:3,timeoutMs:15000,clock:()=>shortClock,wait:async ms=>{shortSleeps.push(ms);shortClock+=ms},fetcher:async(u,i)=>{
  if(u===sourceUrl&&++shortCalls===1){shortClock+=12000;throw timeoutError()}
  return fixture(u,i);
 }});
 eq(short.summary.attempts,12);eq(short.summary.unattempted,0);eq(shortCalls,2);eq(shortSleeps,[]);
 eq(short.rows[0].transport,'BUDGET_EXCEEDED');eq(short.rows[0].attempts,[{code:'TIMEOUT',httpStatus:null,elapsedMs:12000,backoffMs:0}]);
 eq(short.summary.health,'DEGRADED');eq(short.summary.freshness,'unknown');
 // A retry with exactly the required window is allowed; if waiting itself
 // overruns the useful window, no near-zero request is launched afterwards.
 for(const overrun of [false,true]){
  let k=0,c=0,delays=[];
  const boundary=await pack({attempts:3,timeoutMs:15000,clock:()=>k,wait:async ms=>{delays.push(ms);k+=ms+(overrun?100:0)},fetcher:async(u,i)=>{
   if(u===sourceUrl){c++;if(c===1){k+=9000;throw timeoutError()}if(c===2&&!overrun)k+=5000}
   return fixture(u,i);
  }});
  eq(delays,[1000]);eq(boundary.rows[0].attempts.length,overrun?1:2);eq(boundary.rows[0].transport,overrun?'BUDGET_EXCEEDED':'OK');
  eq(boundary.summary.health,overrun?'DEGRADED':'HEALTHY');eq(boundary.summary.unattempted,0);
  eq(c,overrun?2:3);eq(verifyDiagnostic(manifest,boundary),boundary);
 }
 // Retry-After is honored without spending another role's reserve; both
 // capped and non-retryable errors retain their original classifications.
 let limitedClock=0,limitedWaits=0,limitedCalls=0;
 const limited=await pack({attempts:3,timeoutMs:15000,clock:()=>limitedClock,wait:async ms=>{limitedWaits++;limitedClock+=ms},fetcher:async(u,i)=>{
  if(u===sourceUrl&&++limitedCalls===1){limitedClock+=6000;return new Response('limit',{status:429,headers:{'Retry-After':'5'}})}
  return fixture(u,i);
 }});
 eq(limitedWaits,0);eq(limitedCalls,2);eq(limited.rows[0].attempts[0].code,'RATE_LIMITED');eq(limited.rows[0].transport,'BUDGET_EXCEEDED');eq(limited.summary.unattempted,0);
 // Legacy diagnostics remain byte-identically replayable and can be compared
 // with a newer v2 recovery, but unknown policy versions are rejected.
 eq(all.policyVersion,POLICY.version);
 const legacy=createDiagnostic(manifest,{policyVersion:LEGACY_VERSION,policy:partial.policy,elapsedMs:partial.elapsedMs,rows:partial.rows,startedAt:partial.startedAt,completedAt:partial.completedAt,context:partial.context});
 eq(legacy.policyVersion,'wdi-source-resilience-v1');eq(verifyDiagnostic(manifest,legacy),legacy);eq(compareRecovery(manifest,legacy,recovery).recovered,true);
 throws(()=>verifyDiagnostic(manifest,resign({...all,policyVersion:'unknown-policy'})),/Unsupported diagnostic policy/);
 console.log('Stage 96: bounded fair first-probe reserve, useful retry window, source-after retention and v1/v2 replay verified; synthetic slow-source fixture 12/12 roles attempted, 150s budget use, 7/12 reachable (never falsely healthy).');
 const shape=await pack({fetcher:async(u,i)=>{if(u!==target.url)return fixture(u,i);const data=await (await fixture(u,i)).json();delete data[1][0].countryiso3code;return new Response(JSON.stringify(data))}});
 eq(shape.summary.reachable,12);eq(shape.summary.schema,'fail');eq(shape.rows.find(r=>r.id===target.file).contract,'SCHEMA_MISMATCH');
 let sourceCalls=0;
 const drift=await pack({fetcher:async(u,i)=>{
  const resp=await fixture(u,i);if(u!==sourceUrl||++sourceCalls===1)return resp;
  const data=await resp.json();data[1][0].lastupdated='2090-01-01';return new Response(JSON.stringify(data));
 }});
 eq(drift.summary.health,'DEGRADED');eq(drift.summary.freshness,'unknown');eq(drift.summary.schema,'unknown');eq(drift.rows.at(-1).contract,'SOURCE_VERSION_DRIFT');
 const changed=await pack({fetcher:async(u,i)=>{const resp=await fixture(u,i);if(u!==target.url)return resp;const data=await resp.json();data[0].lastupdated='2090-01-01';return new Response(JSON.stringify(data))}});
 eq(changed.rows.find(r=>r.id===target.file).contract,'SOURCE_VERSION_DRIFT');eq(changed.summary.schema,'unknown');
 const missing=await pack({fetcher:async(u,i)=>u===sourceUrl?new Response('down',{status:503}):fixture(u,i)});
 eq(missing.summary.freshness,'unknown');eq(missing.summary.schema,'unknown');eq(missing.rows.filter(r=>r.contract==='UNKNOWN').length,7);
 eq(retryDelay('RATE_LIMITED',1,'99999999999999999999999999999'),null);eq(retryDelay('RATE_LIMITED',1,'0'),1000);eq(retryDelay('HTTP_5XX',2,'1'),2000);
 eq(classify({cause:{name:'TimeoutError'}},null),'TIMEOUT');eq(classify({cause:{cause:{message:'unexpected redirect'}}},null),'REDIRECT_REJECTED');
 throws(()=>options({attempts:4}),/policy/);throws(()=>options({budgetMs:180001}),/policy/);throws(()=>options({timeoutMs:0}),/policy/);
 const mutate=(fn)=>{const v=structuredClone(partial);fn(v);return resign(v)};
 for(const fn of [
  v=>{v.summary.health='HEALTHY'},v=>{v.scope.batchId='fake'},v=>{v.rows.reverse()},v=>{v.rows[0].id='https://evil.invalid'},
  v=>{v.rows[0].attempts[0].httpStatus=503},v=>{v.rows[0].attempts[0].backoffMs=1000},v=>{v.rows[0].contract='SCHEMA_MISMATCH'},
  v=>{v.rows[1].extra='hidden'},v=>{v.rows[0].attempts.push(v.rows[0].attempts[0])},
  v=>{v.rows[0].sourceDate='2090-12-31'},v=>{v.rows[0].attempts[0].elapsedMs=POLICY.timeoutMs+1},
  v=>{v.policy.budgetMs=POLICY.budgetMs+1},v=>{v.context.runId=123},v=>{v.rows[3].attempts=[]},
  v=>{v.rows[0].transport='BUDGET_EXCEEDED'},v=>{v.elapsedMs=0;v.rows[0].attempts[0].elapsedMs=500},v=>{v.evidenceTrust='authenticated'},v=>{v.rows[0].attempts[0].payload='secret'}
 ])throws(()=>verifyDiagnostic(manifest,mutate(fn)),/./);
 throws(()=>verifyDiagnostic(manifest,{...all,sha256:'0'.repeat(64)}),/replay/);throws(()=>verifyDiagnostic({...manifest,sourceVersion:'fake'},all),/replay/);
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'gese-source49-'));
 try{
  const p=path.join(tmp,'test.json');fs.writeFileSync(p,JSON.stringify(all));eq(readReport(p),all);
  const cli=spawnSync(process.execPath,['scripts/wdi-source-diagnostics.js','verify',p],{encoding:'utf8'});eq(cli.status,0);eq(JSON.parse(cli.stdout).sha256,all.sha256);
  fs.writeFileSync(p,Buffer.alloc(POLICY.maxReportBytes+1));throws(()=>readReport(p),/size/);
  fs.writeFileSync(p,Buffer.from([255]));throws(()=>readReport(p),/Invalid/);
  if(process.platform!=='win32'){const symlink=path.join(tmp,'link');fs.symlinkSync(p,symlink);throws(()=>readReport(symlink),/symlink/)}
  throws(()=>readReport(tmp),/regular/);
 }finally{fs.rmSync(tmp,{recursive:true,force:true})}
 for(const entry of ['app/core/bootstrap.js','wdi-review.js','monitoring/console.js','security/console.js'])ok(!reachableModuleGraph(entry).some(p=>p.startsWith('scripts/monitoring/')||p.includes('wdi-source-diagnostics')));
 ok(!JSON.stringify(all).includes('https://'));ok(!JSON.stringify(all).includes('countryiso3code'));
 const wf=read('.github/workflows/data-observability.yml'),ci=read('.github/workflows/research-validation.yml');ok(ci.includes('      - name: Validate bounded WDI source resilience and diagnostic replay\n        run: node tests/source-resilience.test.js'));ok(wf.includes('run: node scripts/observability.js --run')&&!wf.includes('node tests/source-resilience.test.js'));ok(wf.includes('path: monitoring-output/'));ok(!/contents: write|continue-on-error|git push/.test(wf));
 console.log('Stage 49 source resilience: '+n+' checks passed; fixed endpoints, retry/deadline, diagnostics and bounded replay. Synthetic fixtures only; no live availability claim.');
})().catch(e=>{console.error(e);process.exitCode=1});
