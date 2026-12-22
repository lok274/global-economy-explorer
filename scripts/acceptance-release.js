// Build a deterministic *version token*, not a cryptographic signature.
const fs=require('node:fs');
const path=require('node:path');
const root=path.join(__dirname,'..');
const {siteScripts,reachableModuleGraph,normalizeRuntimeSource}=require('./site-manifest');
const {normalizePageScope}=require('./runtime-scope');
const fixedFiles=['README.md','docs/simple-wdi-query.md','tests/simple-query.test.js','agent.md','index.html','styles.css','data/csv-export.js','data/research-angles.js','data/research-coverage.js','coverage-matrix.js','data/research-progress.js','data/comparison-engine.js','data/catalog.js','data/illustrative-profiles.js','data/illustrative-research.js','data/official-observations.js','data/evidence-registry.js','data/evidence-contracts.js','data/evidence-ui.js','schemas/evidence-bundle.schema.json','scripts/export-evidence-schema.js','tests/evidence-contracts.test.js','data/observation-repository.js','tests/data-isolation.test.js','tests/research-coverage.test.js','tests/research-progress.test.js','tests/comparison-engine.test.js','tests/comparison-workspace.test.js','tests/csv-export.test.js','scripts/acceptance-release.js','data/wdi-core-staging.js','wdi-review.html','wdi-review.css','wdi-review.js','data/imports/wdi-core-001/manifest.json','data/imports/wdi-core-001/summary.json','scripts/validate-wdi-core.js','docs/wdi-core-import.md','data/m12-retrieval.js','tests/m12-retrieval.test.js','docs/m12-retrieval.md','docs/module-architecture.md','scripts/site-manifest.js','tests/module-boundaries.test.js','app/styles/theme.css'];
// Acceptance must include every loaded component, not only the old HTML shell.
// Exclude generated release token and review decisions (which refer to the release).
const excluded=new Set(['data/acceptance-release.js','data/acceptance-reviews.js']);
function scopeFiles(){return [...new Set([...fixedFiles,'docs/machine-quality-publication.md','scripts/publication/machine-quality.js','tests/machine-quality.test.js','tests/fixtures/legacy-publication-fixture.js','docs/first-release-rehearsal.md','scripts/publication/rehearsal.js','scripts/wdi-release-rehearsal.js','tests/release-rehearsal.test.js','docs/runtime-lifecycle.md','docs/runtime-retention.json','scripts/runtime-lifecycle.js','tests/runtime-lifecycle.test.js','docs/source-resilience.md','scripts/monitoring/probe-policy.js','scripts/monitoring/failure-classifier.js','scripts/monitoring/probe-engine.js','scripts/monitoring/diagnostic-replay.js','scripts/wdi-source-diagnostics.js','tests/source-resilience.test.js','docs/closure-bundle.md','scripts/review/closure-bundle.js','scripts/wdi-closure-bundle.js','tests/closure-bundle.test.js','docs/modular-review-tools.md','tests/modular-review-tools.test.js','docs/remediation-progress.md','tests/remediation-progress.test.js','docs/handoff-audit-receipt.md','tests/handoff-audit-receipt.test.js','docs/followup-manifest.md','tests/followup-manifest.test.js','docs/conflict-followup.md','tests/conflict-followup.test.js','docs/findings-reconciliation.md','tests/findings-reconciliation.test.js','docs/review-findings.md','tests/review-findings.test.js','docs/worklist-audit.md','tests/worklist-audit.test.js','docs/review-plan.md','tests/review-plan.test.js','docs/release-readiness.md','tests/release-readiness.test.js','docs/audit-receipt-crosscheck.md','tests/audit-receipt-crosscheck.test.js','docs/audit-report-review.md','tests/audit-report-review.test.js','docs/receipt-batch-audit.md','tests/receipt-batch-audit.test.js','docs/comparison-receipt.md','tests/comparison-receipt.test.js','docs/research-link.md','tests/research-link.test.js','docs/workspace-portability.md','tests/workspace-portability.test.js','docs/hosting-readiness.md','scripts/hosting-readiness.js','tests/hosting-readiness.test.js','docs/accessibility-management.md','scripts/accessibility-audit.js','scripts/browser-quality.js','scripts/accessibility-management.js','tests/accessibility-management.test.js','finops.html','finops.css','docs/finops-management.md','scripts/finops-management.js','tests/finops-management.test.js','tests/simple-cost-budget.test.js',...reachableModuleGraph('finops/console.js'),...reachableModuleGraph('finops/legacy-console.js'),'performance.html','performance.css','docs/performance-management.md','scripts/performance-management.js','tests/performance-management.test.js',...reachableModuleGraph('performance/console.js'),'services.html','services.css','docs/service-level-management.md','scripts/service-level-management.js','tests/service-level-management.test.js',...reachableModuleGraph('services/console.js'),'changes.html','changes.css','docs/change-management.md','scripts/change-management.js','tests/change-management.test.js',...reachableModuleGraph('changes/console.js'),'incidents.html','incidents.css','docs/incident-management.md','scripts/incident-management.js','tests/incident-management.test.js',...reachableModuleGraph('incidents/console.js'),'recovery.html','recovery.css','docs/disaster-recovery.md','scripts/disaster-recovery.js','tests/disaster-recovery.test.js',...reachableModuleGraph('recovery/console.js'),'release.html','release.css','docs/release-management.md','scripts/release-management.js','scripts/production-verification.js','tests/release-management.test.js',...reachableModuleGraph('release/console.js'),'configuration.html','configuration.css','docs/configuration-management.md','scripts/configuration-management.js','tests/configuration-management.test.js','data/configuration/registry.json',...reachableModuleGraph('configuration/console.js'),'regression.html','regression.css','docs/data-regression.md','scripts/regression-framework.js','tests/regression-framework.test.js','data/regression/baseline-v1.json',...reachableModuleGraph('regression/console.js'),'migration.html','migration.css','scripts/evidence-migration.js','docs/data-migration.md','tests/evidence-migration.test.js',...reachableModuleGraph('migration/console.js'),'contracts.html','contracts.css','scripts/contract-lifecycle.js','schemas/contracts/registry.json','docs/contract-lifecycle.md','tests/contract-lifecycle.test.js',...reachableModuleGraph('contracts/console.js'),'metadata.html','metadata.css','scripts/metadata-catalog.js','tests/metadata-catalog.test.js','docs/metadata-catalog.md',...reachableModuleGraph('metadata/console.js'),'lineage.html','lineage.css','scripts/lineage-index.js','tests/lineage.test.js','docs/lineage-provenance.md',...reachableModuleGraph('lineage/console.js'),'SECURITY.md','security.html','security.css','docs/security-framework.md','scripts/security-framework.js','scripts/security-backup.js','scripts/security/access.js','scripts/security/classification.js','scripts/security/credential-check.js','scripts/security/backup.js','tests/security-framework.test.js',...reachableModuleGraph('security/console.js'),'monitoring.html','monitoring.css','docs/observability-monitoring.md','scripts/observability.js','scripts/monitoring/source.js','tests/observability.test.js','tests/simple-operations.test.js','tests/lean-ci-maintenance.test.js','docs/simplified-operations.md','data/monitoring/coverage-anchor.json','.github/workflows/data-observability.yml',...reachableModuleGraph('monitoring/console.js'),...reachableModuleGraph('monitoring/legacy-console.js'),'governance.html','governance.css','docs/governance-console.md','scripts/governance-index.js','tests/governance-console.test.js',...reachableModuleGraph('governance/console.js'),'docs/publication-pipeline.md','scripts/publication/pipeline.js','scripts/wdi-publication.js','tests/publication-pipeline.test.js','data/publication-ledger.json','docs/quality-review-workflow.md','review-submissions/README.md','scripts/review/packet.js','scripts/wdi-review.js','tests/quality-review.test.js','docs/etl-pipeline.md','scripts/etl/wdi.js','scripts/wdi-etl.js','tests/etl-pipeline.test.js','.github/workflows/wdi-etl.yml','package.json','scripts/package.json','tests/package.json','scripts/run-tests.js','docs/module-dependencies.md','docs/data-access.md','docs/lazy-loading.md','docs/state-management.md','docs/data-partitions.md','docs/cache-management.md','tests/cache-management.test.js','data/partition-inventory.json','scripts/partition-inventory.js','scripts/runtime-release.js','scripts/runtime-scope.js','tests/runtime-growth.test.js','tests/data-partitions.test.js','docs/data-isolation.md','tests/state-store.test.js','tests/lazy-loading.test.js','tests/repository.test.js','tests/esm-harness.js','tests/render-actions.test.js','.github/workflows/research-validation.yml',...siteScripts().map(s=>s.file),...reachableModuleGraph('wdi-review.js')])].filter(file=>!excluded.has(file));}
function releaseToken(read,files) {
  let hi=0xcbf29ce4|0,lo=0x84222325|0;
  for(const file of files){
    const input=file+'\0'+read(file).replace(/\r\n/g,'\n')+'\0';
    // The existing FNV-1a-style token processes UTF-16 code units, not UTF-8 bytes.
    // 0x100000001b3 = 2^40 + 435. Split the low word into 16-bit halves
    // to obtain the exact carry of lo*435 without a wide multiplication.
    for(let i=0;i<input.length;i++){
      lo^=input.charCodeAt(i);
      const carry=(((lo>>>16)*435+(((lo&0xffff)*435)>>>16))>>>16);
      hi=(Math.imul(hi,435)+(lo<<8)+carry)|0;
      lo=Math.imul(lo,435);
    }
  }
  return 'scope-'+(hi>>>0).toString(16).padStart(8,'0')+(lo>>>0).toString(16).padStart(8,'0');
}
const readSource=p=>normalizeRuntimeSource(p,fs.readFileSync(path.join(root,p),'utf8'));
// The generated page scope itself is excluded, just like the canonical generated token.
// All other HTML bytes and the complete pre-existing acceptance inputs are still hashed.
const read=p=>p.endsWith('.html')?normalizePageScope(readSource(p)):readSource(p);
// Importing for compatibility tests must not regenerate any projections.
function main(){
 const write=process.argv.includes('--write');
 if(write){
  // Preserve the existing deterministic regeneration order before reading scope inputs.
  const {execFileSync}=require('node:child_process');
  for(const [script,flag] of [
   ['scripts/governance-index.js','--write'],
   ['scripts/observability.js','--write-baseline'],
   ['scripts/lineage-index.js','--write'],
   ['scripts/metadata-catalog.js','--write'],
   ['scripts/contract-lifecycle.js','--write'],
   ['scripts/regression-framework.js','--write-index'],
   ['scripts/configuration-management.js','--write'],
   ['scripts/security-framework.js','--write'],
   ['scripts/change-management.js','--write-index'],
  ])execFileSync(process.execPath,[path.join(root,script),flag],{cwd:root,stdio:'inherit'});
 }
 const expected='/* Generated by node scripts/acceptance-release.js --write */\nconst ACCEPTANCE_RELEASE_ID = '+JSON.stringify(releaseToken(read,scopeFiles()))+';\n\nexport { ACCEPTANCE_RELEASE_ID };\n';
 const target=path.join(root,'data/acceptance-release.js');
 if(write) {fs.writeFileSync(target,expected);console.log('Updated acceptance release token.');}
 else if(fs.readFileSync(target,'utf8').replace(/\r\n/g,'\n')!==expected){throw Error('Acceptance release token is stale; run node scripts/acceptance-release.js --write and commit the generated file.');}
 else console.log('Acceptance release token matches current scope.');
}
if(require.main===module)main();
module.exports={scopeFiles,releaseToken,read};
