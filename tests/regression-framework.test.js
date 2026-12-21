const assert=require('node:assert/strict'),fs=require('node:fs');
const {read,htmlEntries,reachableModuleGraph}=require('../scripts/site-manifest');
const {replayHistory,compareHistory,canonical,buildIndex,verify,indexBody,runCheck,run}=require('../scripts/regression-framework');
const {classify}=require('../scripts/security/classification');
const {immutableChanges}=require('../scripts/security-framework');
(async()=>{
 let n=0;const eq=(a,b)=>{assert.deepEqual(a,b);n++},ok=a=>{assert.ok(a);n++},throws=(f,re)=>{assert.throws(f,re);n++},reject=async(f,re)=>{await assert.rejects(f,re);n++};
 const {SUITES}=await import('../regression/suites.js');
 const {validateReport,readReport}=await import('../regression/report.js');
 const {ACCEPTANCE_RELEASE_ID}=await import('../data/acceptance-release.js');
 const {REGRESSION_INDEX}=await import('../data/regression-index.js');
 const baseline=JSON.parse(read('data/regression/baseline-v1.json')),actual=await replayHistory();
 eq(actual,baseline);eq(actual.batches.length,2);eq(actual.batches.reduce((v,b)=>v+b.rows,0),1430);
 for(const b of actual.batches){eq(b.missing,3);eq(b.zero,1);eq(b.grades.A+b.grades.B+b.grades.C,b.rows);ok(/^[a-f0-9]{64}$/.test(b.normalizedSha256))}
 eq(canonical({b:2,a:[1,null,0]}),'{"a":[1,null,0],"b":2}');
 for(const [key,value] of [['rows',714],['missing',0],['zero',0],['crosschecked',999],['sourceVersion','other'],['normalizedSha256','0'.repeat(64)],['manifestSha256','0'.repeat(64)],['grades',{A:0,B:0,C:715}]]){
  const bad=structuredClone(actual);bad.batches[0][key]=value;throws(()=>compareHistory(baseline,bad),/Historical data regression/);
 }
 const altered=structuredClone(baseline);altered.batches.reverse();throws(()=>compareHistory(altered,actual),/inventory/);
 throws(()=>compareHistory({...baseline,batches:[]},actual),/Invalid historical/);
 eq(await verify(),REGRESSION_INDEX);eq(indexBody(await buildIndex()),read('data/regression-index.js'));
 eq(classify('data/regression/baseline-v1.json'),'public-operations');eq(classify('regression-output/report.json'),'private-never-commit');
 eq(immutableChanges('M\tdata/regression/baseline-v1.json\nD\tdata/regression/baseline-v2.json\nA\tdata/regression/baseline-v3.json').length,2);
 ok(SUITES.every(s=>fs.existsSync(s.file)));eq(new Set(SUITES.map(s=>s.id)).size,SUITES.length);eq(SUITES.length,15);
 const mockSpawn=result=>(binary,args,options)=>{eq(binary,process.execPath);eq(args[0],'scripts/regression-framework.js');eq(options.timeout,120000);ok(!Object.hasOwn(options.env,'GITHUB_TOKEN'));eq(options.stdio,['ignore','pipe','pipe']);return result};
 for(const [result,status,code] of [[{status:0},'pass',0],[{status:1},'fail',1],[{status:null,error:{code:'ETIMEDOUT'}},'timeout',null],[{status:null,signal:'SIGTERM'},'error',null],[{status:null,error:{code:'ENOBUFS'}},'error',null]]){
  const check=runCheck(SUITES[0],{spawn:mockSpawn(result)});eq(check.status,status);eq(check.exitCode,code);ok(check.durationMs>=0);
 }
 // Stage 79: CI now delegates these files exclusively to this runner. Verify
 // that each receives the same complete test entry point and VM support.
 for(const suite of SUITES.filter(s=>s.file.startsWith('tests/'))){
  const check=runCheck(suite,{spawn:(binary,args,options)=>{
   eq(binary,process.execPath);eq(args,['--experimental-vm-modules',suite.file]);eq(options.timeout,120000);
   eq(options.maxBuffer,2*1024*1024);eq(options.stdio,['ignore','pipe','pipe']);ok(!Object.hasOwn(options.env,'GITHUB_TOKEN'));
   return {status:0};
  }});
  eq(check.id,suite.id);eq(check.status,'pass');eq(check.exitCode,0);
 }
 const context={releaseId:ACCEPTANCE_RELEASE_ID,baselineSha256:REGRESSION_INDEX.baselineSha256};
 const local={origin:'local',commit:null,runId:null,attempt:null};
 const check=(s,status='pass')=>({id:s.id,status,exitCode:status==='pass'?0:1,durationMs:10});
 const success=await run({execute:s=>check(s),context:local});
 eq(validateReport(success,context).status,'pass');
 let ran=0;const failure=await run({execute:s=>{ran++;return check(s,s.id==='history'?'fail':'pass')},context:local});
 eq(ran,SUITES.length);eq(failure.status,'fail');
 const bads=[
  {...success,status:'fail'}, {...failure,status:'pass'}, {...success,releaseId:'scope-'+'0'.repeat(16)}, {...success,baselineSha256:'0'.repeat(64)},
  {...success,profile:'unknown'}, {...success,checks:success.checks.slice(1)}, {...success,checks:[...success.checks].reverse()},
  {...success,checks:[{...success.checks[0],exitCode:1},...success.checks.slice(1)]},
  {...success,checks:[{...success.checks[0],durationMs:-1},...success.checks.slice(1)]},
  {...success,checks:[{...success.checks[0],details:'untrusted'},...success.checks.slice(1)]},
  {...success,runId:'1'}, {...success,origin:'workflow'}, {...success,completedAt:'2000-01-01T00:00:00.000Z'},
  {...success,unexpected:'extra'}
 ];
 bads.forEach(r=>throws(()=>validateReport(r,context),/./));
 const workflow={...success,origin:'workflow',commit:'a'.repeat(40),runId:'123',attempt:'1'};eq(validateReport(workflow,context).origin,'workflow');
 const blob=r=>new Blob([JSON.stringify(r)],{type:'application/json'});
 eq((await readReport(blob(success),context)).status,'pass');
 await reject(()=>readReport(null,context),/64 KiB/);await reject(()=>readReport(new Blob(['x'.repeat(65537)]),context),/64 KiB/);
 await reject(()=>readReport(new Blob([new Uint8Array([255])]),context),/UTF-8 JSON/);
 await reject(()=>readReport(blob(bads[2]),context),/版本/);
 // DOM controller with local file import, failure display, clearing and stale import protection.
 const {mountRegressionConsole}=await import('../regression/console.js');
 class Element{constructor(){this.children=[];this.textContent='';this.events={};this.value='';this.files=[]}appendChild(x){this.children.push(x)}replaceChildren(...x){this.children=x}addEventListener(e,f){this.events[e]=f}}
 const nodes=new Map(),doc={getElementById:id=>{if(!nodes.has(id))nodes.set(id,new Element());return nodes.get(id)},createElement:()=>new Element()};
 const get=doc.getElementById;mountRegressionConsole(doc);eq(get('run-state').textContent,'未匯入報告');eq(get('rows').textContent,'1430');eq(get('suite-list').children.length,SUITES.length);
 get('report-file').files=[blob(failure)];await get('import').events.click();eq(get('run-state').textContent,'匯入報告：有測試失敗');eq(get('run-count').textContent,'14 / 15');
 get('report-file').files=[blob(bads[2])];await get('import').events.click();ok(get('feedback').textContent.includes('拒絕報告'));eq(get('run-state').textContent,'未匯入報告');
 let resolve;const bytes=await blob(success).arrayBuffer();get('report-file').files=[{size:bytes.byteLength,arrayBuffer:()=>new Promise(r=>resolve=r)}];
 const pending=get('import').events.click();get('clear').events.click();resolve(bytes);await pending;eq(get('run-state').textContent,'未匯入報告');eq(get('run-count').textContent,'—');
 const graph=reachableModuleGraph('regression/console.js');
 ok(graph.every(f=>/^(regression\/|data\/(regression-index|acceptance-release)\.js$)/.test(f)));
 ok(!reachableModuleGraph('app/core/bootstrap.js').some(f=>f.startsWith('regression/')||f==='data/regression-index.js'));
 eq(htmlEntries(read('regression.html'))[0].file,'regression/console.js');ok(read('monitoring.html').includes('./regression.html'));
 const wf=read('.github/workflows/research-validation.yml');ok(wf.includes('regression-framework.js --run'));ok(wf.includes('path: regression-output/report.json'));ok(wf.includes('if: always()'));ok(wf.includes('contents: read'));ok(!wf.includes('contents: write'));
 console.log('Regression framework: '+n+' checks passed (offline historical replay, failure injection, report and simulated DOM).');
})().catch(e=>{console.error(e);process.exitCode=1});
