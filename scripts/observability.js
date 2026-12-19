// No git writes, data promotion, issue mutation or remote credential storage.
const fs=require('node:fs'),path=require('node:path'),{execFileSync,spawnSync}=require('node:child_process');
const {root,readModel,sha256}=require('./review/packet'),etl=require('./etl/wdi'),publisher=require('./publication/pipeline');
const {probeWithDiagnostics}=require('./monitoring/source');
const anchorPath=path.join(root,'data/monitoring/coverage-anchor.json'),baselinePath=path.join(root,'data/monitoring-baseline.js');
const json=x=>JSON.stringify(x,null,2)+'\n';
const read=p=>fs.readFileSync(p,'utf8');
async function coverageCells(){
 const {prepareTeachingGroups}=await import('../data/repositories/teaching.js');
 await prepareTeachingGroups(['profiles','research']);
 const {getResearchCoverage,coverageCounts}=await import('../data/research-coverage.js');
 const model=getResearchCoverage(),cells=model.cells.map(c=>({key:c.angleId+':'+c.economyId,status:c.status})).sort((a,b)=>a.key.localeCompare(b.key));
 return {cells,counts:coverageCounts(model.cells),angles:model.catalog.length,economies:new Set(model.cells.map(c=>c.economyId)).size};
}
async function buildBaseline(){
 const {coverageRegression,detectAnomalies,POLICY}=await import('../monitoring/rules.js');
 const anchorBytes=read(anchorPath),anchor=JSON.parse(anchorBytes);
 if(sha256(anchorBytes)!=='001afb5071ff4c6f29b011112384d655c8c3f4fe311db04f6f3acd1a0215d78b')throw Error('Fixed coverage anchor changed: requires explicit policy revision');
 if(anchor.schemaVersion!=='1.0.0'||!Array.isArray(anchor.cells)||!anchor.cells.length||anchor.cells.some(x=>!/^([A-Z][0-9]{2}):[A-Z0-9]{3}$/.test(x.key)||typeof x.status!=='string'))throw Error('Invalid fixed coverage anchor');
 const coverage=await coverageCells(),entries=await etl.catalog();
 await etl.verifyRegistered(entries);
 const state=await publisher.verifyReleaseGate();
 let latest=null,observations=0,linked=0;
 for(const entry of entries){
  const model=await readModel(entry.id);
  // Model creation verifies each observation's pinned citation, source, raw row, and compiled contracts.
  observations+=model.rows.length;
  linked+=model.rows.filter(o=>model.quality(o.id)?.citation.id===o.primaryCitationId&&o.citationIds.includes(o.primaryCitationId)).length;
  latest=model;
 }
 if(!latest)throw Error('No registered batch');
 const entry=entries.at(-1),{manifest}=etl.getRegistered(entry);
 const rows=latest.rows,total=rows.length,counts=publisher.counts(state.bundle);
 const valueCount=rows.filter(o=>o.value!==null).length;
 return {schemaVersion:'1.0.0',policyVersion:POLICY.version,batchCount:entries.length,
  batch:{id:entry.id,manifestSha256:entry.manifestSha256,sourceVersion:manifest.sourceVersion,sourceLastUpdated:manifest.sourceLastUpdated,retrievedAtUtc:latest.retrievedAtUtc,firstYear:manifest.firstYear,lastYear:manifest.lastYear,total,expected:manifest.economyIds.length*manifest.series.length*(manifest.lastYear-manifest.firstYear+1),economies:manifest.economyIds.length,series:manifest.series.length,values:valueCount,missing:total-valueCount,machineRechecked:latest.counts.crosschecked},
  coverage:{counts:coverage.counts,angles:coverage.angles,economies:coverage.economies,anchorSha256:sha256(anchorBytes),anchorCells:anchor.cells.length,regressions:coverageRegression(anchor.cells,coverage.cells)},
  citations:{observations,linked,scope:'registered snapshot observations (historical versions count separately)'},
  anomalies:detectAnomalies(rows,manifest.lastYear),
  publication:{activeReleaseId:state.activeId,transactions:state.ledger.transactions.length,snapshotSha256:publisher.hash(state.bundle),counts,total:Object.values(counts).reduce((n,v)=>n+v,0),authority:'not-checked-by-local-baseline'}};
}
function baselineBody(b){return '// Generated monitoring summary, no live probe results or approval claims.\nconst MONITORING_BASELINE = '+json(b).trimEnd()+';\nexport { MONITORING_BASELINE };\n'}
function step(script,args=[],env=process.env){
 const r=spawnSync(process.execPath,[script,...args],{cwd:root,encoding:'utf8',timeout:120000,maxBuffer:2*1024*1024,env});
 return r.status===0;
}
async function run({offline=false,onDiagnostic=()=>{}}={}){
 const {POLICY,check,snapshotChecks,validateReport}=await import('../monitoring/rules.js');
 const startedAt=new Date().toISOString(),checks=[];
 const isWorkflow=process.env.GITHUB_ACTIONS==='true';
 if(isWorkflow&&(process.env.GITHUB_REF!=='refs/heads/gh-pages'||process.env.GITHUB_REPOSITORY!==publisher.REPO))throw Error('Only trusted gh-pages monitoring workflow');
 let commit=process.env.GITHUB_SHA||null;
 if(!isWorkflow){try{commit=execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8',stdio:['ignore','pipe','ignore']}).trim()}catch{commit=null}}
 let b=null;
 try{
  b=await buildBaseline();
  checks.push(...snapshotChecks(b,new Date()));
  checks.push(check('pipeline.baseline','pipeline','靜態監控基線',read(baselinePath)===baselineBody(b)?'pass':'fail','從實際資料重建並比較部署基線'));
 }catch{
  checks.push(check('pipeline.baseline','pipeline','靜態監控基線','fail','不能重建或驗證已登記快照、覆蓋錨點或發布分區；請執行本地驗證命令'));
  // A failure to build must not be represented as fresh passing snapshot checks.
  for(const [id,group,label] of [['etl.integrity','pipeline','已登記 ETL 快照'],['freshness.retrieval','freshness','擷取重新檢查週期'],['quality.grid','quality','格點完整性'],['quality.values','quality','有值比例'],['quality.recheck','quality','同源複查比例'],['schema.contract','schema','本地資料契約'],['coverage.regression','coverage','研究角度覆蓋倒退'],['citation.integrity','citation','逐筆引證完整性'],['anomaly.annual','statistics','年度變動異常訊號'],['publication.integrity','publication','正式交易鏈及分區'],['publication.coverage','publication','WDI 正式資料規模']])if(!checks.some(c=>c.id===id))checks.push(check(id,group,label,'unknown','基線無法驗證，結果不可推定'));
 }
 for(const [id,group,label,script,args] of [
  ['security.preflight','security','公開資料安全與完整性預檢','scripts/security-framework.js',['--verify']],
  ['citation.lineage','citation','逐筆血緣與來源追溯驗證','scripts/lineage-index.js',['--verify']],
  ['pipeline.accessibility','pipeline','靜態無障礙入口規則','scripts/accessibility-management.js',['--verify-static']],
  ['pipeline.finops','pipeline','成本情境政策驗證','scripts/finops-management.js',['--verify-policy']],
  ['pipeline.performance','pipeline','效能預算與固定基線驗證','scripts/performance-management.js',['--verify-policy']],
  ['pipeline.service-level','pipeline','服務水平目標政策驗證','scripts/service-level-management.js',['--verify-policy']],
  ['pipeline.changes','pipeline','變更影響依賴索引驗證','scripts/change-management.js',['--verify-policy']],
  ['pipeline.incidents','pipeline','事故管理政策及流程驗證','scripts/incident-management.js',['--verify-policy']],
  ['pipeline.recovery','pipeline','災難復原政策及關鍵檔案','scripts/disaster-recovery.js',['--verify-policy']],
  ['pipeline.release','pipeline','發布環境及套件完整性','scripts/release-management.js',['--verify']],
  ['pipeline.configuration','pipeline','版本化設定及功能開關契約','scripts/configuration-management.js',['--verify']],
 ['pipeline.regression','pipeline','歷史資料回歸基線','scripts/regression-framework.js',['--verify']],
 ['schema.migration','schema','版本讀取及合成遷移演練','scripts/evidence-migration.js',['--verify']],
  ['schema.lifecycle','schema','資料契約與 Schema 版本政策','scripts/contract-lifecycle.js',['--verify']],
  ['pipeline.metadata','pipeline','元資料目錄驗證','scripts/metadata-catalog.js',['--verify']],
  ['pipeline.governance','pipeline','治理投影驗證','scripts/governance-index.js',[]],
  ['pipeline.runtime','pipeline','版本化資產驗證','scripts/runtime-release.js',[]],
  ['schema.evidence','schema','Evidence JSON Schema 一致性','scripts/export-evidence-schema.js',[]],
  ['coverage.matrix','coverage','研究矩陣契約','tests/research-coverage.test.js',[]],
  ['citation.m12','citation','研究助手檢索及逐筆引證測試','tests/m12-retrieval.test.js',[]],
 ]){
  // Use VM flag only where necessary; no untrusted subprocess arguments.
  const ok=script.startsWith('tests/')?spawnSync(process.execPath,['--experimental-vm-modules',script],{cwd:root,encoding:'utf8',timeout:120000,maxBuffer:2*1024*1024}).status===0:step(script,args);
  checks.push(check(id,group,label,ok?'pass':'fail',ok?'驗證命令通過':'驗證命令失敗；請於 GitHub CI 或本地重跑 '+script));
 }
 if(isWorkflow&&!offline&&process.env.GITHUB_TOKEN){
  const ok=step('scripts/wdi-publication.js',['verify-authority']);
  checks.push(check('publication.authority','publication','GitHub 正式發布證據',ok?'pass':'fail',ok?(b?.publication.transactions?'已執行歷史授權核驗':'無正式交易；核驗命令通過，沒有授權紀錄可核驗'):'歷史授權核驗失敗；不得推定發布有效'));
 }else checks.push(check('publication.authority','publication','GitHub 正式發布證據','unknown','沒有執行可信 GitHub 授權核驗'));
 if(offline){
  for(const [id,group,label] of [['source.availability','source','WDI API 取得並解析回應'],['schema.live','schema','WDI 即時資料結構'],['freshness.upstream','freshness','WDI 來源版本']])checks.push(check(id,group,label,'unknown','離線模式未連接官方 API'));
 }else{
  try{
   const entries=await etl.catalog(),{manifest}=etl.getRegistered(entries.at(-1));
   const context={origin:isWorkflow?'workflow':'local',commit,runId:isWorkflow?Number(process.env.GITHUB_RUN_ID):null,attempt:isWorkflow?Number(process.env.GITHUB_RUN_ATTEMPT):null};
   const {checks:sourceChecks,diagnostic}=await probeWithDiagnostics(manifest,{context});
   onDiagnostic(diagnostic);
   checks.push(...sourceChecks);
  }catch{
   for(const [id,group,label] of [['source.availability','source','WDI API 取得並解析回應'],['schema.live','schema','WDI 即時資料結構'],['freshness.upstream','freshness','WDI 來源版本']])checks.push(check(id,group,label,'unknown','無法執行固定端點監控；未驗證'));
  }
 }
 return validateReport({schemaVersion:'1.0.0',policyVersion:POLICY.version,origin:isWorkflow?'workflow':offline?'local-offline':'local',commit,runId:isWorkflow?Number(process.env.GITHUB_RUN_ID):null,attempt:isWorkflow?Number(process.env.GITHUB_RUN_ATTEMPT):null,startedAt,completedAt:new Date().toISOString(),checks});
}
function summary(r){
 const line=s=>String(s).replace(/[|\r\n]/g,' ').replace(/[<>]/g,'');
 return ['## Data Observability & Monitoring','',`Policy: ${r.policyVersion} | Result: **${r.status}** | Commit: ${r.commit||'local/unbound'}`,'','Monitor output only. No data promotion, approvals or repository writes.','',
 '| 檢查 | 結果 | 詳情 |','| --- | --- | --- |',...r.checks.map(c=>'| '+line(c.label)+' | '+c.status+' | '+line(c.detail)+' |'),
 '', '### Alerts (stable fingerprint; per-run, not centrally acknowledged)',...r.alerts.map(a=>'- '+a.id+' · '+a.severity+' · '+line(a.detail)), '', 'Download report.json from this run artifact for the monitoring console.','',''].join('\n');
}
async function main(){
 const args=process.argv.slice(2);
 if(args.length!==1&&!((args[0]==='--run')&&args.length===2&&args[1]==='--offline'))throw Error('Use --init-anchor | --write-baseline | --verify-baseline | --run [--offline]');
 if(args[0]==='--init-anchor'){
  const {cells}=await coverageCells();fs.writeFileSync(anchorPath,json({schemaVersion:'1.0.0',purpose:'Fixed coverage regression anchor; change only through explicit reviewed policy revision.',cells}),{flag:'wx'});
  console.log('Created fixed coverage anchor: '+cells.length+' cells. Do not regenerate routinely.');return;
 }
 if(args[0]==='--write-baseline'||args[0]==='--verify-baseline'){
  const b=await buildBaseline(),body=baselineBody(b);
  if(args[0]==='--write-baseline')fs.writeFileSync(baselinePath,body);
  else if(read(baselinePath)!==body)throw Error('Stale monitoring baseline; regenerate during acceptance release');
  console.log('Monitoring baseline: '+b.batch.total+' latest rows, '+b.coverage.counts.total+' coverage cells, '+b.anomalies.findings.length+' statistical signals.');
  return;
 }
 if(args[0]!=='--run')throw Error('Unknown observability command');
 const dir=path.join(root,'monitoring-output');fs.mkdirSync(dir,{recursive:false});
 const r=await run({offline:args[1]==='--offline',onDiagnostic:d=>fs.writeFileSync(path.join(dir,'source-diagnostic.json'),JSON.stringify(d)+'\n',{flag:'wx',mode:0o600})});fs.writeFileSync(path.join(dir,'report.json'),json(r),{flag:'wx'});fs.writeFileSync(path.join(dir,'summary.md'),summary(r),{flag:'wx'});
 if(process.env.GITHUB_STEP_SUMMARY)fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY,summary(r));
 for(const a of r.alerts)if(process.env.GITHUB_ACTIONS==='true')console.log('::'+(a.severity==='critical'?'error':'warning')+' title='+a.id+'::'+a.label);
 console.log('Monitoring report: '+r.status+'; '+r.alerts.length+' signals; monitoring-output/report.json');
 // Unknown required checks must not appear green in GitHub. Warnings remain visible but non-blocking.
 if(r.status==='fail'||r.status==='unknown')process.exitCode=1;
}
if(require.main===module)main().catch(e=>{console.error(e.message);process.exitCode=1});
module.exports={buildBaseline,baselineBody,coverageCells,run,summary};
