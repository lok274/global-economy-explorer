// Guard the exact reviewed workflow contract without an additional YAML dependency.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{root,read}=require('../scripts/site-manifest');
const workflow=read('.github/workflows/research-validation.yml'),monitor=read('.github/workflows/data-observability.yml');
const trust="github.repository == 'lok274/global-economy-explorer' && github.ref == 'refs/heads/gh-pages' && (github.event_name == 'push' || github.event_name == 'workflow_dispatch')";
const expression=s=>'${{ '+s+' }}';
const step=(name,source=workflow)=>{
 const marker='      - name: '+name+'\n',start=source.indexOf(marker);
 assert.ok(start>=0,'Missing CI step: '+name);
 const next=source.indexOf('\n      - ',start+marker.length);
 return source.slice(start,next<0?undefined:next);
};
// Stage 93: consolidate historical/advanced compatibility step wrappers only.
// Keep every complete test in its original order and independent Node process.
const legacyGroups=[
 ['Validate legacy review and closure compatibility',[
  'closure-bundle','modular-review-tools','remediation-progress',
  'handoff-audit-receipt','followup-manifest','conflict-followup',
  'findings-reconciliation','review-findings','collection-snapshot',
  'worklist-collection','gap-plan','worklist-audit','review-plan'
 ]],
 ['Validate advanced research receipt compatibility',[
  'audit-receipt-crosscheck','audit-report-review','receipt-batch-audit','comparison-receipt'
 ]]
];
function verifyLegacyGroups(source){
 for(const [name,files] of legacyGroups){
  const marker='      - name: '+name+'\n';
  assert.equal(source.split(marker).length-1,1,'Exactly one legacy compatibility group');
  const expected=marker+'        shell: bash\n        run: |\n          set -euo pipefail\n'+files.map(f=>'          node tests/'+f+'.test.js').join('\n');
  assert.equal(step(name,source).trimEnd(),expected,'Keep the complete ordered fail-closed compatibility group: '+name);
 }
 const names=[
  'Validate bounded WDI source resilience and diagnostic replay',
  legacyGroups[0][0],
  'Validate isolated official-data release readiness and research activation',
  legacyGroups[1][0],
  'Validate research query sharing and version reproducibility'
 ];
 const positions=names.map(name=>{step(name,source);return source.indexOf('      - name: '+name+'\n')});
 assert.deepEqual(positions,[...positions].sort((a,b)=>a-b),'Keep independent source, activation and query gates in place');
}
verifyLegacyGroups(workflow);
for(const [name,files] of legacyGroups){
 const original=step(name),line='          node tests/'+files[0]+'.test.js',second='          node tests/'+files[1]+'.test.js';
 const rejectBlock=changed=>assert.throws(()=>verifyLegacyGroups(workflow.replace(original,changed)));
 for(const gate of ['if: false','continue-on-error: true'])rejectBlock(original.replace('        shell: bash','        '+gate+'\n        shell: bash'));
 rejectBlock(original.replace('shell: bash','shell: sh'));
 rejectBlock(original.replace('          set -euo pipefail\n',''));
 rejectBlock(original.replace(line+'\n',''));
 rejectBlock(original.replace(line,line+' || true'));
 rejectBlock(original.replace(line,line+'\n'+line));
 rejectBlock(original.replace(line+'\n'+second,second+'\n'+line));
 rejectBlock(original.replace(line,line.replace('node tests/','node --no-warnings tests/')));
 assert.throws(()=>verifyLegacyGroups(workflow.replace(original,original+original)));
}
console.log('Stage 93: 17 full compatibility test processes in two ordered fail-closed groups; missing, duplicate, reordered, conditional or masked execution rejected.');
assert.ok(workflow.includes("  pull_request:\n    branches: [gh-pages]"));
assert.ok(workflow.includes('  push:\n    branches: [gh-pages]'));
assert.ok(workflow.includes('  workflow_dispatch:'));
assert.ok(workflow.includes('permissions:\n  contents: read\n'));
assert.ok(!/pull_request_target:|contents: write|actions: write|git push/.test(workflow));
assert.ok(workflow.includes('  group: research-validation-'+expression("github.event_name == 'pull_request' && format('pr-{0}', github.event.pull_request.number) || format('run-{0}', github.run_id)")));
assert.ok(workflow.includes('  cancel-in-progress: '+expression("github.event_name == 'pull_request'")));
assert.ok(workflow.includes('  RETAIN_FULL_RELEASE: '+expression(trust+" && 'yes' || 'no'")));
assert.equal((workflow.match(/RETAIN_FULL_RELEASE:/g)||[]).length,1);
// Stage 89: the real package batch supersedes the standalone read-only
// verification in CI, not the independent release/history regression tests.
const releaseContractsName='Validate release environment isolation, package and recovery contracts';
const releaseBuildName='Prepare verified static release candidates for all environments';
const releaseContractCommands=[
 'node --experimental-vm-modules tests/release-management.test.js',
 'node scripts/runtime-lifecycle.js --audit',
 'node tests/runtime-lifecycle.test.js'
];
function verifyReleaseCost(source){
 const contracts=step(releaseContractsName,source),build=step(releaseBuildName,source);
 for(const block of [contracts,build])assert.ok(!/^        (?:if|continue-on-error):/m.test(block),'Release contracts and actual package validation must block CI on every event');
 const commands=block=>block.split('\n').filter(line=>/^ {10}[^ #]/.test(line)).map(line=>line.trim());
 assert.ok(contracts.includes('        run: |\n'));
 assert.ok(build.includes('        run: |\n'));
 assert.deepEqual(commands(contracts),releaseContractCommands,'Keep independent release and full history audit tests');
 assert.deepEqual(commands(build),['mkdir -p release-output','node scripts/release-management.js --package-all release-output'],'Keep the mandatory full three-environment package batch');
 assert.equal((source.match(/^ +(?:run: )?node scripts\/release-management\.js --package-all\b/gm)||[]).length,1);
 assert.ok(!/^ +(?:run: )?node scripts\/release-management\.js --verify(?: |$)/m.test(source),'Do not repeat the read-only preflight and three plans in CI');
 assert.ok(source.indexOf(contracts)<source.indexOf(build),'Run independent release contracts before package creation');
}
verifyReleaseCost(workflow);
const rejectRelease=bad=>assert.throws(()=>verifyReleaseCost(bad));
for(const name of [releaseContractsName,releaseBuildName]){
 for(const gate of ['if: false','continue-on-error: true']){
  const marker='      - name: '+name+'\n';
  rejectRelease(workflow.replace(marker,marker+'        '+gate+'\n'));
 }
}
for(const command of releaseContractCommands)rejectRelease(workflow.replace('          '+command+'\n',''));
rejectRelease(workflow.replace('node scripts/release-management.js --package-all release-output','node scripts/release-management.js --verify'));
rejectRelease(workflow.replace('          mkdir -p release-output\n','          mkdir -p release-output\n          node scripts/release-management.js --verify\n'));
rejectRelease(workflow.replace('          mkdir -p release-output\n','          mkdir -p release-output\n          node scripts/release-management.js --package-all release-output\n'));
console.log('Stage 89: mandatory independent release/history checks and one fail-closed three-environment package batch; duplicate or weakened validation rejected.');
const store=step('Store release verification manifests or trusted full candidates (no deployment)');
assert.ok(!/^        if:/m.test(store),'Each validated run must keep the appropriate evidence');
assert.ok(store.includes('name: '+expression("env.RETAIN_FULL_RELEASE == 'yes' && 'release-candidates' || 'release-manifests'")+'-'+expression('github.run_id')+'-'+expression('github.run_attempt')));
assert.ok(store.includes('path: '+expression("env.RETAIN_FULL_RELEASE == 'yes' && 'release-output/' || 'release-output/*/manifest.json'")));
assert.ok(store.includes('if-no-files-found: error')&&store.includes('retention-days: 30'));
for(const name of [
 'Prepare and rehearse Firebase hosting candidate without deployment',
 'Assess verified preview accessibility and available real browser',
 'Measure verified candidate packages and enforce performance budgets',
 'Create verified source snapshot and rehearse isolated restoration',
 'Validate disaster recovery policy and isolated restore',
 'Verify security classification, CSP, action pins and integrity',
 'Execute fixed historical and cross-module data regression profile',
 'Replay formal publication ledger locally',
 'Validate lean CI retention and run isolation'
])assert.ok(!/^        if:/m.test(step(name)),name+' must run for PR and trusted acceptance');
for(const name of [
 'Store hosting readiness evidence without cloud deployment',
 'Store frontend quality evidence (browser may explicitly be not-run)',
 'Store performance and capacity assessment without deployment',
 'Store recovery rehearsal evidence (not deployment)',
 'Store data regression report even when checks fail'
])assert.ok(step(name).includes('retention-days: 30'));
const hosting=step('Prepare and rehearse Firebase hosting candidate without deployment');
assert.ok(hosting.includes('mkdir -p hosting-output')&&hosting.includes('node scripts/hosting-readiness.js --prepare-and-rehearse release-output/production hosting-output/firebase-candidate > hosting-output/hosting-assessment.json'));
assert.equal((hosting.match(/node scripts\/hosting-readiness\.js/g)||[]).length,1,'One batch with full source/copy/envelope and HTTP checks');
const hostingArtifact=step('Store hosting readiness evidence without cloud deployment');
assert.ok(hostingArtifact.includes('if: always()')&&hostingArtifact.includes('hosting-output/hosting-assessment.json')&&hostingArtifact.includes('hosting-output/firebase-candidate/firebase.json')&&hostingArtifact.includes('hosting-output/firebase-candidate/hosting-manifest.json')&&hostingArtifact.includes('retention-days: 30'));
const recovery=step('Create verified source snapshot and rehearse isolated restoration');
assert.ok(recovery.includes('node scripts/disaster-recovery.js --backup-and-drill recovery-output/snapshot recovery-output/restored > recovery-output/capacity.json'));
assert.equal((recovery.match(/node scripts\/disaster-recovery\.js/g)||[]).length,1,'One full backup + exact-ID disk reopen + restore; no redundant independent verify invocation');
assert.ok(recovery.includes('cat recovery-output/capacity.json')&&recovery.includes('cat recovery-output/restored/report.json'));
const rehearsal=step('Store recovery rehearsal evidence (not deployment)');
assert.ok(rehearsal.includes('recovery-output/snapshot/manifest.json')&&rehearsal.includes('recovery-output/capacity.json')&&rehearsal.includes('recovery-output/restored/report.json'));
const backup=step('Retain classified public source snapshot on trusted branch only');
assert.ok(backup.includes("github.ref == 'refs/heads/gh-pages' && github.repository == 'lok274/global-economy-explorer' && (github.event_name == 'push' || github.event_name == 'workflow_dispatch')"));
assert.ok(backup.includes('path: recovery-output/snapshot/')&&backup.includes('include-hidden-files: true')&&backup.includes('retention-days: 30'));
const probe=step('Manually probe deployed production bytes on trusted branch');
assert.ok(probe.includes("github.event_name == 'workflow_dispatch' && github.ref == 'refs/heads/gh-pages' && github.repository == 'lok274/global-economy-explorer'"));
assert.ok(probe.includes('node scripts/production-verification.js --verify "$GITHUB_SHA"')&&probe.includes('recovery-output/snapshot recovery-output/restored/report.json')&&probe.includes('release-output/production-probe.json'));
assert.equal((workflow.match(/production-verification\.js --verify /g)||[]).length,1,'No automatic live verification on push or PR');
// Stage 94: a single final presentation step, not an artifact or replacement gate.
const summaryName='Consolidate operational evidence in job summary';
const summaryStep='      - name: '+summaryName+'\n        if: success()\n        run: node scripts/production-verification.js --summary >> "$GITHUB_STEP_SUMMARY"';
function verifySummary(source){
 assert.equal(source.split('      - name: '+summaryName+'\n').length-1,1);
 assert.equal(step(summaryName,source).trimEnd(),summaryStep);
 assert.ok(source.trimEnd().endsWith(summaryStep),'Summary must follow all independent evidence and upload steps');
 assert.equal((source.match(/uses: actions\/upload-artifact@/g)||[]).length,9,'No new or removed evidence artifacts');
}
verifySummary(workflow);
for(const changed of [summaryStep.replace('if: success()','if: always()'),summaryStep.replace('if: success()','continue-on-error: true'),summaryStep+' || true','',summaryStep+'\n'+summaryStep])assert.throws(()=>verifySummary(workflow.replace(summaryStep,changed)));
assert.ok(monitor.includes("cron: '17 3 * * *'")&&monitor.includes('cancel-in-progress: false'));
assert.ok(workflow.includes('persist-credentials: false')&&workflow.includes('tests/lean-ci-maintenance.test.js'));
// Scope: the fixed workflow's deliberately simple run-step syntax. A test file
// belongs either to the existing fail-closed regression profile OR to a direct
// unconditional step, never both. Discover every checked-in top-level test.
const profileName='Execute fixed historical and cross-module data regression profile';
const directPattern=/^ +(?:run: )?node (?:--experimental-vm-modules )?(tests\/[a-z0-9-]+\.test\.js)$/gm;
function verifyCoverage(source,suites,files){
 assert.ok(!/^ +continue-on-error:/m.test(source),'Acceptance failures must block CI');
 const profile=step(profileName,source);
 assert.ok(!/^        if:/m.test(profile),'Regression profile must always run');
 assert.ok(profile.includes('run: |\n          mkdir -p regression-output\n          node scripts/regression-framework.js --run > regression-output/report.json'),'Fixed runner and report required');
 assert.equal((source.match(/regression-framework\.js --run\b/g)||[]).length,1,'Run the profile once');
 const artifact=step('Store data regression report even when checks fail',source);
 assert.ok(artifact.includes('if: always()')&&artifact.includes('path: regression-output/report.json')&&artifact.includes('retention-days: 30'),'Preserve failure evidence');
 const history=suites.filter(s=>!s.file.startsWith('tests/'));
 assert.deepEqual(history.map(s=>[s.id,s.file,s.args]),[['history','scripts/regression-framework.js',['--verify']]],'Retain historical replay');
 const owned=suites.filter(s=>s.file.startsWith('tests/'));
 assert.ok(owned.every(s=>s.args.length===0),'Regression-owned tests must run the complete test file');
 const direct=[];
 for(const block of source.split(/(?=^      - )/m).slice(1)){
  const found=[...block.matchAll(directPattern)].map(m=>m[1]);
  if(found.length)assert.ok(!/^        if:/m.test(block),'Direct tests must always run');
  direct.push(...found);
 }
 // Sorted multisets catch missing, duplicate, unknown and cross-owner files.
 assert.deepEqual([...direct,...owned.map(s=>s.file)].sort(),[...files].sort(),'Every test file must have exactly one CI owner');
 return {direct:direct.length,regression:owned.length};
}
(async()=>{
 const {SUITES}=await import('../regression/suites.js');
 const files=fs.readdirSync(path.join(root,'tests')).filter(f=>f.endsWith('.test.js')).map(f=>'tests/'+f);
 const counts=verifyCoverage(workflow,SUITES,files);
 // Stage 84: preserve every local CLI argument and test owner, removing only
 // the standalone acceptance check already required by runtime-release.js.
 const commands=require('../scripts/run-tests');
 const runtime=step('Validate immutable runtime release assets');
 assert.ok(!/^        if:/m.test(runtime));
 assert.ok(runtime.split('\n').includes('        run: node scripts/runtime-release.js'));
 assert.ok(!/^ +(?:run: )?node scripts\/acceptance-release\.js$/m.test(workflow));
 const packageScripts=JSON.parse(read('package.json')).scripts;
 assert.equal(packageScripts.test,'node scripts/run-tests.js');
 assert.equal(packageScripts['maintenance:prepare'],'node scripts/acceptance-release.js --write && node scripts/runtime-release.js --plan');
 assert.equal(packageScripts['maintenance:apply'],'node scripts/runtime-release.js --write');
 const expected=[
  'scripts/runtime-release.js',
  'scripts/accessibility-management.js --verify-static',
  'scripts/governance-index.js',
  'scripts/lineage-index.js --verify',
  'scripts/metadata-catalog.js --verify',
  'scripts/contract-lifecycle.js --verify',
  'scripts/evidence-migration.js --verify',
  'scripts/regression-framework.js --verify',
  'scripts/configuration-management.js --verify',
  'scripts/release-management.js --verify',
  'scripts/disaster-recovery.js --verify-policy',
  'scripts/incident-management.js --verify-policy',
  'scripts/change-management.js --verify-policy',
  'scripts/finops-management.js --verify-policy',
  'scripts/performance-management.js --verify-policy',
  'scripts/service-level-management.js --verify-policy',
  'scripts/security-framework.js --verify',
  ...[...files].sort().map(f=>'--experimental-vm-modules '+f),
  'scripts/partition-inventory.js',
  'scripts/export-evidence-schema.js',
  'scripts/validate-wdi-core.js',
  'scripts/observability.js --verify-baseline',
  'scripts/wdi-etl.js verify-registered',
  'scripts/wdi-review.js validate-submissions'
 ];
 assert.deepEqual(commands.buildCommands().map(args=>args.join(' ')),expected);
 for(const [status,stop] of [[0,expected.length],[7,2],[null,1]]){
  const seen=[];
  const result=commands.runTests({log:()=>{},spawn:(exe,args,options)=>{
   assert.equal(exe,process.execPath);assert.deepEqual(options,{cwd:root,stdio:'inherit'});
   seen.push(args.join(' '));
   return {status:seen.length===stop?status:0};
  }});
  assert.equal(result,status??1);assert.deepEqual(seen,expected.slice(0,stop));
 }
 console.log('Stage 84: '+expected.length+' ordered local checks, maintenance commands, consolidated CI gate and fail-fast exit handling verified.');
 // The former mixed steps still execute their distinct real-data CLI checks.
 for(const [name,cmd] of [
  ['Validate offline ETL, registered drafts and publication isolation','node scripts/wdi-etl.js verify-registered'],
  ['Validate data quality and review workflow, submissions and formal WDI publication gate','node scripts/wdi-review.js validate-submissions'],
  ['Replay formal publication ledger locally','node scripts/wdi-publication.js machine-audit'],
  ['Replay formal publication ledger locally','node scripts/wdi-publication.js verify'],
  ['Verify registered data lineage, pinned shards and evidence graph','node scripts/lineage-index.js --verify'],
  ['Verify metadata catalog, registered mappings and coverage','node scripts/metadata-catalog.js --verify'],
  ['Verify contract registry, structural compatibility and schema drift','node scripts/contract-lifecycle.js --verify'],
  ['Verify registered version readers and isolated migration rehearsal','node scripts/evidence-migration.js --verify']
 ]){
  const block=step(name);
  assert.ok(!/^        if:/m.test(block)&&block.split('\n').some(l=>l.trim()===cmd||l.trim()==='run: '+cmd),'Independent CLI check missing: '+cmd);
 }
 const direct='        run: node tests/source-resilience.test.js';
 const mustReject=bad=>assert.throws(()=>verifyCoverage(bad,SUITES,files));
 mustReject(workflow.replace(direct,'        run: |\n          node tests/source-resilience.test.js\n          node tests/repository.test.js'));
 mustReject(workflow.replace(direct,'        run: echo skipped'));
 mustReject(workflow.replace(direct,'        if: false\n'+direct));
 mustReject(workflow.replace(direct,'        continue-on-error: true\n'+direct));
 mustReject(workflow.replace('      - name: '+profileName+'\n','      - name: '+profileName+'\n        if: false\n'));
 mustReject(workflow.replace('regression-framework.js --run','regression-framework.js --verify'));
 mustReject(workflow.replace('      - name: Store data regression report even when checks fail\n        if: always()','      - name: Store data regression report even when checks fail\n        if: success()'));
 assert.throws(()=>verifyCoverage(workflow,SUITES.slice(1),files));
 assert.throws(()=>verifyCoverage(workflow,SUITES.slice(0,-1),files));
 assert.throws(()=>verifyCoverage(workflow,[...SUITES,SUITES[1]],files));
 console.log('Lean CI maintenance: exact trust gates, per-PR cancellation, unique production runs, all three packages, unchanged safety/quality/backup evidence, manifest-only PR storage verified.');
 console.log('Stage 79: '+files.length+'/'+files.length+' test files owned exactly once ('+counts.direct+' direct, '+counts.regression+' regression), plus historical replay; conditional, missing, duplicate and nonblocking runs rejected.');
})().catch(e=>{console.error(e);process.exitCode=1});
