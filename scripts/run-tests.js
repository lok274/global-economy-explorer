// No npm packages or browser build tool required; use Node 22+.
const {spawnSync}=require('node:child_process'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
function buildCommands(){
 // Runtime verification first verifies the acceptance token; do not repeat it.
 return [
  ['scripts/runtime-release.js'],
  ['scripts/accessibility-management.js','--verify-static'],
  ['scripts/governance-index.js'],
  ['scripts/lineage-index.js','--verify'],
  ['scripts/metadata-catalog.js','--verify'],
  ['scripts/contract-lifecycle.js','--verify'],
  ['scripts/evidence-migration.js','--verify'],
  ['scripts/regression-framework.js','--verify'],
  ['scripts/configuration-management.js','--verify'],
  ['scripts/release-management.js','--verify'],
  ['scripts/disaster-recovery.js','--verify-policy'],
  ['scripts/incident-management.js','--verify-policy'],
  ['scripts/change-management.js','--verify-policy'],
  ['scripts/finops-management.js','--verify-policy'],
  ['scripts/performance-management.js','--verify-policy'],
  ['scripts/service-level-management.js','--verify-policy'],
  ['scripts/security-framework.js','--verify'],
  ...fs.readdirSync(path.join(root,'tests')).filter(f=>f.endsWith('.test.js')).sort().map(f=>['--experimental-vm-modules','tests/'+f]),
  ['scripts/partition-inventory.js'],
  ['scripts/export-evidence-schema.js'],
  ['scripts/validate-wdi-core.js'],
  ['scripts/observability.js','--verify-baseline'],
  ['scripts/wdi-etl.js','verify-registered'],
  ['scripts/wdi-review.js','validate-submissions']
 ];
}
function runTests({spawn=spawnSync,log=console.log}={}){
 const commands=buildCommands();
 for(const args of commands){
  log('\n=== '+args.find(a=>a.endsWith('.js'))+' ===');
  const result=spawn(process.execPath,args,{cwd:root,stdio:'inherit'});
  if(result.status!==0)return result.status??1;
 }
 log('\nAll '+commands.length+' checks passed.');
 return 0;
}
if(require.main===module){
 const delta=require('./runtime-delta');
 delta.verifyTree(delta.catalog(),true);
 process.exitCode=runTests();
}
module.exports={buildCommands,runTests};
