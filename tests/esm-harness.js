// Real V8 ES-module linking/evaluation in an isolated context per test.
// Test-only overrides are intentionally limited to private seams; no fixture is exported to browser code.
const vm=require('node:vm'),cp=require('node:child_process');
const {read,siteScripts,resolveImport}=require('../scripts/site-manifest');
if(!vm.SourceTextModule){
 const child=cp.spawnSync(process.execPath,['--experimental-vm-modules',...process.argv.slice(1)],{stdio:'inherit'});
 process.exit(child.status??1);
}
function createModuleHarness(globals={},fixtures=false,configurationFixture=undefined){
 const context=vm.createContext({console,URL,Blob,setTimeout,clearTimeout,TextEncoder,TextDecoder,...globals});
 const cache=new Map();
 function get(file){
  if(cache.has(file))return cache.get(file);
  let source=read(file);
  if(fixtures&&configurationFixture!==undefined&&file==='data/app-configuration.js')source='const APP_CONFIGURATION = '+JSON.stringify(configurationFixture)+';\nexport { APP_CONFIGURATION };\n';
  if(fixtures&&file==='data/repositories/evidence.js')source=source.replace('function getEvidencePublication(){','function getEvidencePublication(){if(testPublicationOverride!==undefined)return testPublicationOverride;')+'\nlet testPublicationOverride;export const testEvidenceCache={get value(){return getEvidencePublication();},set value(v){testPublicationOverride=v;}};';
  if(fixtures&&file==='data/repositories/catalog.js')source+='\nexport function testCatalogRefresh(){catalogRepository=createCatalogRepository();}';
  if(fixtures&&file==='data/repositories/teaching.js')source+="\nimport { ECONOMY_OVERVIEWS, ILLUSTRATIVE_INDICATOR_EXPLANATIONS } from \"../partitions/teaching/overview.js\";\nimport { ECONOMIES } from \"../partitions/teaching/profile-text.js\";\nimport { INVISIBLE_LABOR_DATA, FIRM_ECOLOGY_DATA } from \"../partitions/teaching/profile-economic.js\";\nimport { MICRO_PPP_DATA, DEBT_ANATOMY_DATA, REGIONAL_DIVIDE_DATA, MIGRATION_TALENT_DATA, TAX_MIX_DATA } from \"../partitions/teaching/profile-living.js\";\nimport { CARBON_RESOURCE_DATA, DIGITAL_INFRA_DATA, STRATEGIC_CHOKEPOINTS_DATA, WORK_LIFE_SOLO_DATA, INSTITUTIONAL_TRUST_DATA, INTERGEN_WEALTH_DATA } from \"../partitions/teaching/profile-resilience.js\";\nimport { CLIMATE_RESILIENCE_DATA, HEALTH_SPAN_DATA, SCIENCE_CAPITAL_DATA, SKILLS_MISMATCH_DATA, GENDER_ECONOMY_DATA, URBAN_MOBILITY_DATA, SAVINGS_CONSUMPTION_DATA } from \"../partitions/teaching/profile-future.js\";\nimport { MONETARY_FX_DATA } from \"../partitions/teaching/monetary.js\";\nimport { COMPARABILITY_STATUS_META, INSTITUTION_DIMENSION_FILTERS, M09_PLANNED_TOPICS, INSTITUTION_COMPARE } from \"../partitions/teaching/institutions.js\";\nimport { HISTORY_TIMELINE_ERAS, HISTORY_TIMELINES } from \"../partitions/teaching/history.js\";\nimport { GLOBAL_NETWORK_LAYERS } from \"../partitions/teaching/network.js\";\nimport { GLOBAL_ISSUES } from \"../partitions/teaching/issues.js\";\nimport { CAUSAL_GRAPHS } from \"../partitions/teaching/graphs.js\";\nimport { STORIES } from \"../partitions/teaching/stories.js\";\nimport { RESIDENT_ROLES, RESIDENT_MATRIX } from \"../partitions/teaching/resident.js\";\nimport { SCENARIOS } from \"../partitions/teaching/scenarios.js\";\nimport { CONCEPTS, QUIZ_ITEMS } from \"../partitions/teaching/learning.js\";\nexport function testTeachingRefresh(){const read=()=>({...readStaticTeaching(),ECONOMY_OVERVIEWS, ILLUSTRATIVE_INDICATOR_EXPLANATIONS, ECONOMIES, INVISIBLE_LABOR_DATA, FIRM_ECOLOGY_DATA, MICRO_PPP_DATA, DEBT_ANATOMY_DATA, REGIONAL_DIVIDE_DATA, MIGRATION_TALENT_DATA, TAX_MIX_DATA, CARBON_RESOURCE_DATA, DIGITAL_INFRA_DATA, STRATEGIC_CHOKEPOINTS_DATA, WORK_LIFE_SOLO_DATA, INSTITUTIONAL_TRUST_DATA, INTERGEN_WEALTH_DATA, CLIMATE_RESILIENCE_DATA, HEALTH_SPAN_DATA, SCIENCE_CAPITAL_DATA, SKILLS_MISMATCH_DATA, GENDER_ECONOMY_DATA, URBAN_MOBILITY_DATA, SAVINGS_CONSUMPTION_DATA, MONETARY_FX_DATA, COMPARABILITY_STATUS_META, INSTITUTION_DIMENSION_FILTERS, M09_PLANNED_TOPICS, INSTITUTION_COMPARE, HISTORY_TIMELINE_ERAS, HISTORY_TIMELINES, GLOBAL_NETWORK_LAYERS, GLOBAL_ISSUES, CAUSAL_GRAPHS, STORIES, RESIDENT_ROLES, RESIDENT_MATRIX, SCENARIOS, CONCEPTS, QUIZ_ITEMS});teachingRepository=createTeachingRepository(read);candidateInventory=createCandidateInventory(read);}";
  if(fixtures&&file==='app/core/router.js')source+='\nexport const testRender={set value(fn){render=fn;}};';
  if(fixtures&&file==='app/components/common.js')source+='\nexport const testToast={set value(fn){showToast=fn;}};';
  const m=new vm.SourceTextModule(source,{identifier:file,context,importModuleDynamically:async(ref,parent)=>{const f=resolveImport(parent.identifier,ref);await load(f);return get(f);}});
  cache.set(file,m);return m;
 }
 const linker=async(ref,parent)=>get(resolveImport(parent.identifier,ref));
 let loading=Promise.resolve();
 async function load(file){const m=get(file);if(m.status==='evaluated')return m.namespace;const next=loading.then(async()=>{if(m.status==='unlinked')await m.link(linker);if(m.status==='linked')await m.evaluate();return m.namespace;});loading=next.catch(()=>{});return next;}
 async function virtual(source){const m=new vm.SourceTextModule(source,{identifier:'tests/virtual-test.js',context});await m.link(linker);await m.evaluate();return m.namespace;}
 return {context,load,virtual,cache};
}
async function runSiteTest(body,params=[],args=[]){
 // Behavioral regression suites exercise the original enabled feature contract even after a reviewed kill switch.
 // The dedicated configuration suite checks the ACTUAL deployed profile and disabled/fallback cases.
 const originalBytes=read('data/configuration/releases/0001.json'),original=JSON.parse(originalBytes);
 const baseline={schemaVersion:original.schemaVersion,revision:original.revision,revisionSha256:require('node:crypto').createHash('sha256').update(originalBytes).digest('hex'),environment:'production',...original.profiles.production};
 const harness=createModuleHarness({__testArguments:args},true,baseline);
 const runtime=siteScripts().filter(s=>s.role==='runtime');
 // Preserve all existing assertion bodies, with real named module bindings.
 // Each test runs in a fresh context; imports remain live bindings.
 const imports=runtime.flatMap(({file})=>{
  const names=[...read(file).matchAll(/^export \{ ([^}]+) \};$/gm)].flatMap(m=>m[1].split(', '));
  if(file==='data/repositories/evidence.js')names.push('testEvidenceCache');
  if(file==='data/repositories/catalog.js')names.push('testCatalogRefresh');
  if(file==='data/repositories/teaching.js')names.push('testTeachingRefresh');
  if(file==='app/core/router.js')names.push('testRender');
  if(file==='app/components/common.js')names.push('testToast');
  return names.length?['import { '+names.join(', ')+' } from "../'+file+'";']:[];
 });
 const testSource=imports.join('\n')+'\nconfigureViews();\nawait prepareTeachingGroups(["profiles","research"]);\nfor(const key of ["explore","profile","compare","compareData","compareHistory","compareInstitutions","compareWorkspace","research","assistant","graph","residentIssues","scenario","stories","report","learn","coverage"]) await loadFeature(key);\nexport const result=(function('+params.join(',')+'){\n'+body+'\n})(...__testArguments);';
 return (await harness.virtual(testSource)).result;
}
module.exports={createModuleHarness,runSiteTest};
