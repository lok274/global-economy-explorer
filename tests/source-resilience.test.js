const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),crypto=require('node:crypto'),{spawnSync}=require('node:child_process');
const etl=require('../scripts/etl/wdi');
const {POLICY,options}=require('../scripts/monitoring/probe-policy');
const {classify,retryDelay}=require('../scripts/monitoring/failure-classifier');
const {fixedInputs,runEndpoints}=require('../scripts/monitoring/probe-engine');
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
