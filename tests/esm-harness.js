// Real V8 ES-module linking/evaluation in an isolated context per test.
// Test-only overrides are intentionally limited to private seams; no fixture is exported to browser code.
const vm=require('node:vm'),cp=require('node:child_process');
const {read,siteScripts,resolveImport}=require('../scripts/site-manifest');
if(!vm.SourceTextModule){
 const child=cp.spawnSync(process.execPath,['--experimental-vm-modules',...process.argv.slice(1)],{stdio:'inherit'});
 process.exit(child.status??1);
}
function createModuleHarness(globals={},fixtures=false){
 const context=vm.createContext({console,URL,Blob,setTimeout,clearTimeout,TextEncoder,TextDecoder,...globals});
 const cache=new Map();
 function get(file){
  if(cache.has(file))return cache.get(file);
  let source=read(file);
  if(fixtures&&file==='data/repositories/evidence.js')source+='\nexport const testEvidenceCache={get value(){return cachedEvidencePublication;},set value(v){cachedEvidencePublication=v;}};';
  if(fixtures&&file==='data/repositories/catalog.js')source+='\nexport function testCatalogRefresh(){catalogRepository=createCatalogRepository();}';
  if(fixtures&&file==='data/repositories/teaching.js')source+='\nexport function testTeachingRefresh(){const read=()=>({...readStaticTeaching(),...groups.profiles.peek().read(),...groups.research.peek().read()});teachingRepository=createTeachingRepository(read);candidateInventory=createCandidateInventory(read);}';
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
 const harness=createModuleHarness({__testArguments:args},true);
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
