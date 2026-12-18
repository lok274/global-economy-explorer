// Deterministic, offline historical replay and bounded, read-only suite runner.
// The checked-in golden baseline is NEVER rewritten by this command.
const fs=require('node:fs'),path=require('node:path'),{createHash}=require('node:crypto'),{spawnSync}=require('node:child_process');
const {readModel}=require('./review/packet');
const root=path.resolve(__dirname,'..'),anchor='data/regression/baseline-v1.json',index='data/regression-index.js';
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
const hash=s=>createHash('sha256').update(s).digest('hex');
const canonical=v=>Array.isArray(v)?'['+v.map(canonical).join(',')+']':v!==null&&typeof v==='object'?'{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+canonical(v[k])).join(',')+'}':JSON.stringify(v);
const json=v=>JSON.stringify(v,null,2)+'\n';
const assert=(ok,msg)=>{if(!ok)throw Error(msg)};
const BASELINE_ID='stage18-wdi-history-v1';
const BATCH_IDS=['WDI-CORE-001','WDI-CORE-921E25BD81C51A40EC453299'];
async function replayBatch(id){
 const m=await readModel(id);
 // Preserve actual normalized statistical records, full citations, source and quality grade.
 // Current comparison mapping approval is intentionally not frozen by this historical test.
 const records=m.rows.map(row=>{
  const q=m.quality(row.id);
  return {observation:row,citation:q.citation,grade:q.grade,crosschecked:q.crosschecked,missing:q.missing};
 }).sort((a,b)=>a.observation.id<b.observation.id?-1:a.observation.id>b.observation.id?1:0);
 assert(records.length===new Set(records.map(r=>r.observation.id)).size,'Duplicate replay row: '+id);
 return {id,manifestSha256:m.key.manifestSha256,sourceVersion:m.key.sourceVersion,
  rows:records.length,missing:m.counts.missing,zero:records.filter(r=>r.observation.value===0).length,
  crosschecked:m.counts.crosschecked,grades:{A:m.counts.A,B:m.counts.B,C:m.counts.C},
  normalizedSha256:hash(canonical({source:m.source,records}))};
}
async function replayHistory(){return {schemaVersion:'1.0.0',baselineId:BASELINE_ID,batches:await Promise.all(BATCH_IDS.map(replayBatch))}}
function compareHistory(expected,actual){
 assert(expected?.schemaVersion==='1.0.0'&&expected.baselineId===BASELINE_ID&&Array.isArray(expected.batches)&&expected.batches.length===BATCH_IDS.length,'Invalid historical baseline');
 assert(expected.batches.every((b,i)=>b?.id===BATCH_IDS[i]),'Historical baseline batch inventory differs');
 for(let i=0;i<BATCH_IDS.length;i++)assert(canonical(expected.batches[i])===canonical(actual.batches[i]),'Historical data regression: '+BATCH_IDS[i]+' (normalized records, source, citations, status, missing/zero or quality changed)');
 assert(canonical(expected)===canonical(actual),'Historical baseline envelope differs');
}
async function buildIndex(){
 const bytes=read(anchor),expected=JSON.parse(bytes);
 compareHistory(expected,await replayHistory());
 const {REGRESSION_PROFILE,SUITES}=await import('../regression/suites.js');
 return {schemaVersion:'1.0.0',profile:REGRESSION_PROFILE,baselineId:BASELINE_ID,baselineSha256:hash(bytes),batches:expected.batches,suites:SUITES.map(({id,label})=>({id,label}))};
}
const indexBody=i=>'// Generated historical regression inventory; not a test run or approval.\nconst REGRESSION_INDEX = '+json(i).trimEnd()+';\nexport { REGRESSION_INDEX };\n';
async function verify(){const i=await buildIndex();assert(read(index)===indexBody(i),'Regression inventory stale: regenerate acceptance scope; do not rewrite baseline');return i}
function runCheck(s,{spawn=spawnSync}={}){
 const start=Date.now();
 const r=spawn(process.execPath,[...(s.file.startsWith('tests/')?['--experimental-vm-modules']:[]),s.file,...s.args],{
  cwd:root,stdio:['ignore','pipe','pipe'],timeout:120000,maxBuffer:2*1024*1024,
  env:{PATH:process.env.PATH||'',HOME:process.env.HOME||'',TZ:'UTC',LC_ALL:'C',NODE_ENV:'test'}
 });
 const status=r.error?.code==='ETIMEDOUT'?'timeout':r.error||r.signal||!Number.isInteger(r.status)||r.status<0||r.status>255?'error':r.status===0?'pass':'fail';
 // Never emit subprocess contents, paths, environments or exception details.
 return {id:s.id,status,exitCode:status==='pass'||status==='fail'?r.status:null,durationMs:Math.min(1200000,Math.max(0,Date.now()-start))};
}
function identity(){
 if(process.env.GITHUB_ACTIONS==='true'){
  const commit=process.env.GITHUB_SHA,runId=process.env.GITHUB_RUN_ID,attempt=process.env.GITHUB_RUN_ATTEMPT;
  assert(/^[a-f0-9]{40}$/.test(commit||'')&&/^[1-9][0-9]{0,19}$/.test(runId||'')&&/^[1-9][0-9]{0,8}$/.test(attempt||''),'Invalid workflow context');
  const head=spawnSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8',timeout:3000,maxBuffer:4096});
  assert(head.status===0&&head.stdout.trim()===commit,'Workflow commit does not match checkout');
  return {origin:'workflow',commit,runId,attempt};
 }
 const r=spawnSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8',timeout:3000,maxBuffer:4096});
 const sha=r.stdout?.trim();
 return {origin:'local',commit:r.status===0&&/^[a-f0-9]{40}$/.test(sha)?sha:null,runId:null,attempt:null};
}
async function run({execute=runCheck,context=identity()}={}){
 const {REGRESSION_PROFILE,SUITES}=await import('../regression/suites.js');
 const {ACCEPTANCE_RELEASE_ID}=await import('../data/acceptance-release.js');
 const {REGRESSION_INDEX}=await import('../data/regression-index.js');
 const {validateReport}=await import('../regression/report.js');
 const startedAt=new Date().toISOString();
 const checks=SUITES.map(s=>execute(s));
 const report={schemaVersion:'1.0.0',profile:REGRESSION_PROFILE,releaseId:ACCEPTANCE_RELEASE_ID,baselineSha256:hash(read(anchor)),...context,startedAt,completedAt:new Date().toISOString(),checks,status:checks.every(c=>c.status==='pass')?'pass':'fail'};
 // Bind to the actual checked-in baseline and inventory, not a self-declared report verdict.
 validateReport(report,{releaseId:ACCEPTANCE_RELEASE_ID,baselineSha256:REGRESSION_INDEX.baselineSha256});
 return report;
}
async function main(){
 const args=process.argv.slice(2);
 if(args.length!==1)throw Error('Use --verify | --write-index | --run');
 if(args[0]==='--verify'){const i=await verify();console.log('Historical regression: '+i.batches.length+' batches, '+i.batches.reduce((n,b)=>n+b.rows,0)+' rows verified.');return}
 if(args[0]==='--write-index'){fs.writeFileSync(path.join(root,index),indexBody(await buildIndex()));console.log('Updated historical regression inventory (baseline unchanged).');return}
 if(args[0]==='--run'){const report=await run();process.stdout.write(json(report));if(report.status!=='pass')process.exitCode=1;return}
 throw Error('Unknown regression command');
}
if(require.main===module)main().catch(e=>{console.error('Regression blocked: '+e.message);process.exitCode=1});
module.exports={canonical,replayHistory,compareHistory,buildIndex,indexBody,verify,runCheck,run};
