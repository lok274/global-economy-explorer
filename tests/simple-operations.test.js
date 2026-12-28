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
 const base=summarizeBaseline(MONITORING_BASELINE,now);assert.match(base.source,/World Bank WDI/);assert.match(base.source,/715 格中 3 格缺值/);assert.match(base.detail,/1430 \/ 1430/);assert.ok(base.detail.includes('正式交易 '+MONITORING_BASELINE.publication.transactions+' 筆'));assert.equal(base.integrity,'部署基線通過');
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
 for(const name of ['governance','security','lineage','metadata','contracts','migration','regression','configuration','release','recovery','incidents','changes','services','performance'])assert.ok(archive.includes('href="./'+name+'.html'+(['security','recovery'].includes(name)?'':'?archive=1')+'"'));
 for(const page of ['index.html','wdi-review.html']){
  const text=read(page);assert.ok(!/href="\.\/(?:finops|monitoring|performance|services|incidents|changes|release|configuration|regression|migration|contracts)\.html/.test(text.slice(0,text.indexOf('</header>')+9)));
 }
 assert.ok(htmlEntries(read('finops.html'))[0].archived);
 // Stage 110: inactive data blocks never start a legacy browser module unless explicitly requested.
 const vm=require('node:vm'),gate=read('app/core/archive-entry.js');
 const retired=['governance','monitoring','lineage','metadata','contracts','migration','regression','configuration','release','incidents','changes','services','performance','finops'];
 for(const name of retired){
  const html=read(name+'.html'),entries=htmlEntries(html),main=entries.find(e=>e.type==='module');
  assert.equal(main.archived,true);assert.equal(entries.at(-1).file,'app/core/archive-entry.js');
  assert.equal((html.match(/<script type="application\/x-gese-archive" data-src=/g)||[]).length,1);
  assert.ok(!/<script[^>]*type="module"[^>]*src=/.test(html));
  assert.throws(()=>htmlEntries(html.replace(/<script src="\.\/app\/core\/archive-entry\.js"[^>]*><\/script>/,'')),/Invalid archived page entry/);
 }
 for(const name of ['wdi-review','recovery','security'])assert.ok(!htmlEntries(read(name+'.html')).some(e=>e.archived));
 const route=(search,hash='',research=false)=>{
  const loads=[],redirects=[],loc={search,hash,replace:u=>redirects.push(u)},bootstrap='./runtime/test/console.js';
  const doc={querySelector:()=>({id:research?'research-archive':'',dataset:{src:bootstrap}}),createElement:t=>{assert.equal(t,'script');return {}},head:{append:e=>loads.push(e)}};
  vm.runInNewContext(gate,{document:doc,location:loc,URLSearchParams});
  return {loads,redirects};
 };
 for(const search of ['', '?archive=0','?archive=10','?archive=1x','?xarchive=1','?query=1','?other=archive=1']){
  const q=route(search);assert.deepEqual(q.redirects,['wdi-review.html']);assert.equal(q.loads.length,0);
 }
 for(const search of ['?archive=1','?archive=1&batch=example','?x=2&archive=1']){
  const q=route(search);assert.equal(q.redirects.length,0);assert.equal(q.loads.length,1);assert.equal(q.loads[0].type,'module');assert.equal(q.loads[0].src,'./runtime/test/console.js');
 }
 assert.deepEqual(route('','#gese-compare-v1=x').redirects,['wdi-review.html']);
 assert.ok(htmlEntries(read('index.html')).every(e=>!e.archived));
 assert.ok(read('wdi-review.js').includes("params.has('archive')")&&read('wdi-review.js').includes("params.get('review')==='1'"));
 assert.ok(!read('wdi-review.html').includes('href="./index.html?archive=1"')&&read('wdi-review.html').includes('href="./recovery.html"'));
 for(const page of ['governance/console.js','lineage/console.js','metadata/console.js']){
  assert.match(read(page),/wdi-review\.html\?review=1/);
 }
 assert.ok(read('release/policy.js').includes("p==='app/core/archive-entry.js'"));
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
 // Pages and the explorer snapshot are checked on demand, separate from CI and formal data.
 const {summarizeExplorer}=await import('../monitoring/console.js');
 const {latestPages,explorerSource}=await import('../monitoring/github.js');
 const pointer={mode:'snapshot',schema:1,version:'e'.repeat(64),economies:170,indicators:112,
  first:1960,last:2026,updated:'2026-12-16',fetchedAt:'2026-12-20T00:00:00.000Z'};
 assert.equal(summarizeExplorer(pointer,now).tone,'pass');
 assert.equal(summarizeExplorer(pointer,new Date('2027-01-05')).tone,'warn');
 for(const delta of [{economies:0},{indicators:111},{mode:'legacy'},{version:'old'},{updated:'2026-02-31'},{updated:'2026-12-21'},{fetchedAt:'future'}])
  assert.equal(summarizeExplorer({...pointer,...delta},now).tone,'unknown');
 const requests2=[];
 let state='skipped',blocked=false;
 const pagesFetch=async(url,o)=>{
  assert.equal(o.credentials,'omit');assert.equal(o.redirect,'error');assert.equal(o.cache,'no-store');
  requests2.push(url);
  if(blocked)return new Response('',{status:503});
  if(url==='./wdi-source.json')return Response.json(pointer);
  if(url.endsWith('wdi-pages.yml/runs?branch=gh-pages&per_page=1'))return Response.json(fixture);
  assert.ok(url.endsWith('/actions/runs/123/jobs?per_page=10'));
  return Response.json({jobs:[{run_id:123,head_sha:r.sha,name:'deploy',conclusion:state}]});
 };
 await assert.rejects(explorerSource(async()=>new Response(' '.repeat(4097))),/限制/);
 const inspector=mountOperations({getElementById:get},{loadRuns,now:()=>now,
  loadPages:()=>latestPages(pagesFetch),loadSource:()=>explorerSource(pagesFetch)});
 await inspector.ready;assert.equal(requests2.length,0);
 await Promise.all([inspector.checkPages(),inspector.checkPages()]);
 assert.equal(requests2.length,3);assert.match(get('pages-status').textContent,/略過/);
 assert.match(get('snapshot-detail').textContent,/170.*112/);
 state='success';await inspector.checkPages();assert.match(get('pages-status').textContent,/部署工作成功/);
 blocked=true;await inspector.checkPages();assert.equal(get('pages-run').hidden,true);
 assert.equal(get('pages-status').textContent,'未驗證');assert.equal(get('snapshot-status').textContent,'未驗證');
 assert.equal(get('check-pages').disabled,false);
 console.log('Simplified operations: fixed read-only endpoints, truthful snapshot/run status, stale/failure/offline handling, archive navigation, safety and recovery retention, simulated DOM passed.');
})().catch(e=>{console.error(e);process.exitCode=1});
