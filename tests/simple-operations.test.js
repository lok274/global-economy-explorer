const assert=require('node:assert/strict'),{htmlEntries,read,reachableModuleGraph}=require('../scripts/site-manifest');
(async()=>{
 const {summarizeBaseline,summarizeRun,mountOperations}=await import('../monitoring/console.js');
 const {MONITORING_BASELINE}=await import('../data/monitoring-baseline.js');
 const {getRuns}=await import('../monitoring/github.js');
 const now=new Date('2026-12-20T12:00:00Z'),time='2026-12-20T11:00:00Z';
 const r={id:123,sha:'a'.repeat(40),status:'completed',conclusion:'success',createdAt:time,updatedAt:time};
 const run=(patch={},daily=true)=>summarizeRun({...r,...patch},{now,daily});
 assert.equal(run().tone,'pass');assert.equal(run().url,'https://github.com/lok274/global-economy-explorer/actions/runs/123');
 assert.equal(run({conclusion:'failure'}).tone,'fail');assert.equal(run({conclusion:'timed_out'}).tone,'fail');
 assert.equal(run({status:'in_progress',conclusion:null}).tone,'unknown');assert.equal(run({conclusion:'cancelled'}).tone,'unknown');
 const stale={createdAt:'2026-12-18T12:00:00Z',updatedAt:'2026-12-18T12:00:00Z'};
 assert.equal(run(stale).tone,'warn');assert.equal(run(stale,false).tone,'pass');assert.equal(run({...stale,conclusion:'failure'}).tone,'fail');
 for(const patch of [{id:-1},{sha:'bogus'},{updatedAt:'2090-01-01'},{createdAt:'invalid'},{createdAt:'2026-12-20T11:30:00Z'}])assert.equal(run(patch).tone,'unknown');
 assert.equal(summarizeRun(null,{now}).tone,'unknown');
 const base=summarizeBaseline(MONITORING_BASELINE,now);assert.match(base.source,/World Bank WDI/);assert.match(base.source,/715 格中 3 格缺值/);assert.match(base.detail,/1430 \/ 1430/);assert.match(base.detail,/正式交易 0/);assert.equal(base.integrity,'部署基線通過');
 assert.equal(summarizeBaseline(null,now).tone,'unknown');const bad=structuredClone(MONITORING_BASELINE);bad.citations.linked--;assert.equal(summarizeBaseline(bad,now).tone,'fail');
 // Only the fixed bounded public endpoints, no authenticated or write request.
 const requests=[],fixture={workflow_runs:[{id:123,head_branch:'gh-pages',head_sha:r.sha,status:'completed',conclusion:'success',created_at:time,updated_at:time}]};
 const fetcher=async(url,options)=>{requests.push({url,options});return new Response(JSON.stringify(fixture))};
 for(const kind of ['monitor','publication'])assert.equal((await getRuns(kind,{limit:1,fetcher}))[0].id,123);
 assert.deepEqual(requests.map(x=>x.url),['data-observability.yml','research-validation.yml'].map(name=>'https://api.github.com/repos/lok274/global-economy-explorer/actions/workflows/'+name+'/runs?branch=gh-pages&per_page=1'));
 for(const x of requests){assert.equal(x.options.credentials,'omit');assert.equal(x.options.redirect,'error');assert.ok(!x.options.headers.Authorization)}
 await assert.rejects(()=>getRuns('monitor',{limit:31,fetcher}),/超出限制/);
 await assert.rejects(()=>getRuns('monitor',{limit:1,fetcher:async()=>new Response('blocked',{status:403})}),/HTTP 403/);
 const {file}=htmlEntries(read('monitoring.html'))[0];assert.equal(file,'monitoring/console.js');
 const files=reachableModuleGraph(file);assert.ok(!files.includes('monitoring/legacy-console.js'));assert.ok(!files.some(f=>/^(?:governance|security|recovery|release|performance|services|changes|incidents)\//.test(f)));
 const html=read('monitoring.html'),archive=html.slice(html.indexOf('<details'),html.indexOf('</details>'));
 for(const name of ['governance','security','lineage','metadata','contracts','migration','regression','configuration','release','recovery','incidents','changes','services','performance'])assert.ok(archive.includes('href="./'+name+'.html"'));
 for(const page of ['index.html','wdi-review.html','finops.html']){
  const text=read(page);assert.ok(text.includes('href="./monitoring.html"'));assert.ok(!/href="\.\/(?:performance|services|incidents|changes|release|configuration|regression|migration|contracts)\.html"/.test(text.slice(0,text.indexOf('</header>')+9)||text.slice(0,4500)));
 }
 // The automated core controls remain; obsolete samples and redundant daily checks stop.
 const workflow=read('.github/workflows/data-observability.yml'),checks=read('scripts/observability.js'),ci=read('.github/workflows/research-validation.yml');
 assert.ok(workflow.includes("cron: '17 3 * * *'")&&workflow.includes('contents: read')&&workflow.includes('persist-credentials: false')&&workflow.includes('path: monitoring-output/'));
 assert.ok(!workflow.includes('slo-sample.json'));assert.ok(!/contents: write|git push/.test(workflow));
 for(const key of ['security.preflight','citation.lineage','pipeline.recovery','pipeline.release','pipeline.regression','schema.lifecycle','pipeline.runtime','pipeline.changes'])assert.ok(checks.includes("['"+key+"'"));
 for(const key of ['pipeline.finops','pipeline.service-level','pipeline.incidents'])assert.ok(!checks.includes("['"+key+"'"));
 for(const name of ['service-level-management','finops-management','incident-management','change-management','disaster-recovery','security-framework','simple-operations'])assert.ok(ci.includes(name));
 // DOM simulation: concurrent refresh, partial/empty/unverified and clearing stale success.
 class El{constructor(){this.textContent='';this.hidden=false;this.disabled=false;this.href='';this.className='';this.events={};}addEventListener(e,f){this.events[e]=f}removeAttribute(a){delete this[a]}}
 const elements=new Map(),get=id=>{if(!elements.has(id))elements.set(id,new El());return elements.get(id)};
 let mode=0,calls=[];
 const loadRuns=async(kind,{limit})=>{calls.push([kind,limit]);if(mode===1&&kind==='monitor')throw Error('offline');if(mode===2)return [];return [{...r,conclusion:kind==='monitor'?'success':'failure'}]};
 const ui=mountOperations({getElementById:get},{loadRuns,now:()=>now});assert.equal(get('refresh-runs').disabled,true);await ui.ready;
 assert.deepEqual(calls,[['monitor',1],['publication',1]]);assert.match(get('monitor-status').textContent,/成功/);assert.match(get('ci-status').textContent,/失敗/);assert.equal(get('monitor-run').hidden,false);
 mode=1;const task=ui.refresh();await ui.refresh();await task;assert.equal(calls.length,4);assert.equal(get('monitor-status').textContent,'未驗證');assert.equal(get('monitor-run').hidden,true);assert.ok(!get('monitor-run').href);
 mode=2;await ui.refresh();assert.equal(get('ci-status').textContent,'未驗證');assert.equal(get('refresh-runs').disabled,false);
 console.log('Simplified operations: fixed read-only endpoints, truthful snapshot/run status, stale/failure/offline handling, archive navigation, safety and recovery retention, simulated DOM passed.');
})().catch(e=>{console.error(e);process.exitCode=1});
