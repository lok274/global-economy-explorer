// Guard the exact reviewed workflow contract without an additional YAML dependency.
const assert=require('node:assert/strict'),{read}=require('../scripts/site-manifest');
const workflow=read('.github/workflows/research-validation.yml'),monitor=read('.github/workflows/data-observability.yml');
const trust="github.repository == 'lok274/global-economy-explorer' && github.ref == 'refs/heads/gh-pages' && (github.event_name == 'push' || github.event_name == 'workflow_dispatch')";
const expression=s=>'${{ '+s+' }}';
const step=name=>{
 const marker='      - name: '+name+'\n',start=workflow.indexOf(marker);
 assert.ok(start>=0,'Missing CI step: '+name);
 const next=workflow.indexOf('\n      - ',start+marker.length);
 return workflow.slice(start,next<0?undefined:next);
};
assert.ok(workflow.includes("  pull_request:\n    branches: [gh-pages]"));
assert.ok(workflow.includes('  push:\n    branches: [gh-pages]'));
assert.ok(workflow.includes('  workflow_dispatch:'));
assert.ok(workflow.includes('permissions:\n  contents: read\n'));
assert.ok(!/pull_request_target:|contents: write|actions: write|git push/.test(workflow));
assert.ok(workflow.includes('  group: research-validation-'+expression("github.event_name == 'pull_request' && format('pr-{0}', github.event.pull_request.number) || format('run-{0}', github.run_id)")));
assert.ok(workflow.includes('  cancel-in-progress: '+expression("github.event_name == 'pull_request'")));
assert.ok(workflow.includes('  RETAIN_FULL_RELEASE: '+expression(trust+" && 'yes' || 'no'")));
assert.equal((workflow.match(/RETAIN_FULL_RELEASE:/g)||[]).length,1);
const build=step('Prepare verified static release candidates for all environments');
assert.ok(!/^        if:/m.test(build),'Package creation/verification must not be event gated');
assert.ok(build.includes('mkdir -p release-output'));
assert.ok(build.includes('node scripts/release-management.js --package-all release-output'));
assert.equal((build.match(/node scripts\/release-management\.js/g)||[]).length,1,'One batch with three independent full package validations');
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
assert.ok(monitor.includes("cron: '17 3 * * *'")&&monitor.includes('cancel-in-progress: false'));
assert.ok(workflow.includes('persist-credentials: false')&&workflow.includes('tests/lean-ci-maintenance.test.js'));
console.log('Lean CI maintenance: exact trust gates, per-PR cancellation, unique production runs, all three packages, unchanged safety/quality/backup evidence, manifest-only PR storage verified.');
