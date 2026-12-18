// No npm packages or browser build tool required; use Node 22+.
const {spawnSync}=require('node:child_process'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const files=['scripts/acceptance-release.js','scripts/runtime-release.js','scripts/accessibility-management.js','scripts/governance-index.js','scripts/lineage-index.js','scripts/metadata-catalog.js','scripts/contract-lifecycle.js','scripts/evidence-migration.js','scripts/regression-framework.js','scripts/configuration-management.js','scripts/release-management.js','scripts/disaster-recovery.js','scripts/incident-management.js','scripts/change-management.js','scripts/finops-management.js','scripts/performance-management.js','scripts/service-level-management.js','scripts/security-framework.js',...fs.readdirSync(path.join(root,'tests')).filter(f=>f.endsWith('.test.js')).sort().map(f=>'tests/'+f),'scripts/partition-inventory.js','scripts/export-evidence-schema.js','scripts/validate-wdi-core.js'];
for(const file of files){
 console.log('\n=== '+file+' ===');
 const result=spawnSync(process.execPath,[...(file.startsWith('tests/')?['--experimental-vm-modules']:[]),file,...(file==='scripts/accessibility-management.js'?['--verify-static']:[]),...(['scripts/disaster-recovery.js','scripts/incident-management.js','scripts/change-management.js','scripts/finops-management.js','scripts/performance-management.js','scripts/service-level-management.js'].includes(file)?['--verify-policy']:[]),...(['scripts/security-framework.js','scripts/lineage-index.js','scripts/metadata-catalog.js','scripts/contract-lifecycle.js','scripts/evidence-migration.js','scripts/regression-framework.js','scripts/configuration-management.js','scripts/release-management.js'].includes(file)?['--verify']:[])],{cwd:root,stdio:'inherit'});
 if(result.status!==0)process.exit(result.status??1);
}
const monitor=spawnSync(process.execPath,['scripts/observability.js','--verify-baseline'],{cwd:root,stdio:'inherit'});
if(monitor.status!==0)process.exit(monitor.status??1);
const registered=spawnSync(process.execPath,['scripts/wdi-etl.js','verify-registered'],{cwd:root,stdio:'inherit'});
if(registered.status!==0)process.exit(registered.status??1);
const submissions=spawnSync(process.execPath,['scripts/wdi-review.js','validate-submissions'],{cwd:root,stdio:'inherit'});
if(submissions.status!==0)process.exit(submissions.status??1);
console.log('\nAll '+(files.length+3)+' checks passed.');
