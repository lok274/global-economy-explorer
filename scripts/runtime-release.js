// Publish separate exact ESM closures under immutable content-scoped URLs.
// Prevent stale cached modules from linking to a newer lazy feature (or vice versa).
const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process');
const {root,read,reachableModuleGraph}=require('./site-manifest');
const {bindPageScope,projectRuntimeFile}=require('./runtime-scope');
const args=process.argv.slice(2),writing=args[0]==='--write',planning=args[0]==='--plan';
if(args.length>1||args.length===1&&!writing&&!planning)throw Error('Use --write | --plan | no arguments');
const growth={newRoots:0,newFiles:0,newBytes:0,updatedPages:0,reusedRoots:0};
execFileSync(process.execPath,[path.join(root,'scripts/acceptance-release.js')],{cwd:root,stdio:'inherit'});
const scope=read('data/acceptance-release.js').match(/"(?<scope>scope-[0-9a-f]{16})"/)?.groups.scope;
if(!scope)throw Error('Invalid release scope.');
function verifyRuntime({main,html,kind,entryPattern,stylesheet}){
 const modules=reachableModuleGraph(main),files=stylesheet?[...modules,stylesheet]:modules,projected=new Map(files.map(file=>[file,projectRuntimeFile(file,fs.readFileSync(path.join(root,file)))])),hash=require('node:crypto').createHash('sha256');
 // Independent content ID includes acceptance-reviews.js without forcing a new review scope.
 for(const file of [...files].sort()){const bytes=projected.get(file);hash.update(file+'\0'+bytes.length+'\0');hash.update(bytes);}
 const assetId=kind+'-'+hash.digest('hex').slice(0,24),prefix='runtime/'+assetId+'/',entry=prefix+main,expected=new Set(files.map(f=>prefix+f));
 const oldHtml=read(html),matches=oldHtml.match(entryPattern);
 if(matches?.length!==1)throw Error('Expected exactly one bootstrap for '+html);
 let newHtml=bindPageScope(oldHtml.replace(entryPattern,'src="./'+entry+'"'),scope);
 const exists=fs.existsSync(path.join(root,prefix));if(exists)growth.reusedRoots++;else growth.newRoots++;let missing=0;
 if(stylesheet){
  const stylePattern=/href="(?:\.\/)?(?:runtime\/review-[0-9a-f]{24}\/)?wdi-review\.css"/g;
  if(oldHtml.match(stylePattern)?.length!==1)throw Error('Expected exactly one WDI stylesheet');
  newHtml=newHtml.replace(stylePattern,'href="./'+prefix+stylesheet+'"');
 }
 for(const file of files){
  if(kind!=='release'&&!(['performance','finops'].includes(kind)&&file==='release/policy.js')&&file.startsWith('release/'))throw Error('Release console leaked into other runtime '+file);
  if(kind==='release'&&!/^(?:release\/|data\/acceptance-release\.js$)/.test(file))throw Error('Unexpected release console dependency '+file);
  if(!['performance','finops'].includes(kind)&&file.startsWith('performance/'))throw Error('Performance tooling leaked into other runtime '+file);
  if(kind!=='finops'&&file.startsWith('finops/'))throw Error('FinOps tooling leaked into other runtime '+file);
  if(kind==='finops'&&!/^(?:finops\/|performance\/|release\/policy\.js$|incidents\/)/.test(file))throw Error('Unexpected FinOps dependency '+file);
  if(kind==='performance'&&!/^(?:performance\/|release\/policy\.js$|incidents\/)/.test(file))throw Error('Unexpected performance runtime dependency '+file);
  if(kind!=='configuration'&&(file.startsWith('configuration/')||file==='data/configuration-index.js'))throw Error('Configuration console leaked into other runtime '+file);
  if(kind!=='asset'&&(file==='data/app-configuration.js'||file==='app/core/configuration.js'))throw Error('Application configuration leaked into other runtime '+file);
  if(kind==='configuration'&&!/^(?:configuration\/|config\/contract\.js$|data\/(?:configuration-index|acceptance-release)\.js$)/.test(file))throw Error('Unexpected configuration console dependency '+file);
  if(kind!=='regression'&&(file.startsWith('regression/')||file==='data/regression-index.js'))throw Error('Regression tooling leaked into other runtime '+file);
  if(kind==='regression'&&!/^(?:regression\/|data\/(?:regression-index|acceptance-release)\.js$)/.test(file))throw Error('Unexpected regression runtime dependency '+file);
  if(kind!=='migration'&&file.startsWith('migration/'))throw Error('Migration rehearsal leaked into other runtime '+file);
  if(kind==='asset'&&/wdi-review|wdi-core-staging|wdi-batch-catalog|quality-review|review\/workspace|repositories\/staging|providers\/wdi-staging|\/imports\//.test(file))throw Error('Staging leaked into main runtime '+file);
  if((kind==='review'||kind==='governance'||kind==='monitoring'||kind==='security'||kind==='lineage'||kind==='metadata'||kind==='contracts'||kind==='migration')&&/partitions\/(?:teaching|published)|repositories\/evidence\.js|evidence-registry|official-observations|\/imports\//.test(file))throw Error('Publication or teaching data leaked into review runtime '+file);
  const source=projected.get(file),dest=path.join(root,prefix,file);
  if(!fs.existsSync(dest)){
    missing++;growth.newFiles++;growth.newBytes+=source.length;
    if(planning)continue;
    if(!writing)throw Error('Missing versioned asset '+prefix+file);
    fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,source,{flag:'wx'});
  }
  if(!fs.readFileSync(dest).equals(source))throw Error('Immutable asset differs: '+prefix+file+'; regenerate after source changes.');
 }
 function visit(dir){
  for(const e of fs.readdirSync(path.join(root,dir),{withFileTypes:true})){
   const p=path.posix.join(dir,e.name);
   if(e.isDirectory())visit(p);
   else if(!e.isFile()||!expected.has(p))throw Error('Unexpected published runtime asset '+p);
  }
 }
 if(fs.existsSync(path.join(root,prefix)))visit(prefix);
 if(!planning||!missing){const graph=reachableModuleGraph(entry);if(graph.length!==modules.length||graph.some(f=>!expected.has(f)))throw Error('Versioned assets import outside their scope.');}
 if(newHtml!==oldHtml){growth.updatedPages++;if(writing)fs.writeFileSync(path.join(root,html),newHtml);else if(!planning)throw Error('HTML runtime scope is stale. Run node scripts/runtime-release.js --write.');}
 if(!planning)console.log('Immutable '+kind+' runtime release verified: '+assetId+' (acceptance '+scope+'); '+modules.length+' versioned ESM files'+(stylesheet?' and a stylesheet.':'.'));
}
verifyRuntime({main:'app/core/bootstrap.js',html:'index.html',kind:'asset',entryPattern:/src="\.\/(?:runtime\/(?:scope-[0-9a-f]{16}|asset-[0-9a-f]{24})\/)?app\/core\/bootstrap\.js"/g});
verifyRuntime({main:'wdi-review.js',html:'wdi-review.html',kind:'review',stylesheet:'wdi-review.css',entryPattern:/src="\.\/(?:runtime\/review-[0-9a-f]{24}\/)?wdi-review\.js"/g});

verifyRuntime({main:'governance/console.js',html:'governance.html',kind:'governance',entryPattern:/src="\.\/(?:runtime\/governance-[0-9a-f]{24}\/)?governance\/console\.js"/g});

verifyRuntime({main:'monitoring/console.js',html:'monitoring.html',kind:'monitoring',entryPattern:/src="\.\/(?:runtime\/monitoring-[0-9a-f]{24}\/)?monitoring\/console\.js"/g});

verifyRuntime({main:'security/console.js',html:'security.html',kind:'security',entryPattern:/src="\.\/(?:runtime\/security-[0-9a-f]{24}\/)?security\/console\.js"/g});

verifyRuntime({main:'lineage/console.js',html:'lineage.html',kind:'lineage',entryPattern:/src="\.\/(?:runtime\/lineage-[0-9a-f]{24}\/)?lineage\/console\.js"/g});

verifyRuntime({main:'metadata/console.js',html:'metadata.html',kind:'metadata',entryPattern:/src="\.\/(?:runtime\/metadata-[0-9a-f]{24}\/)?metadata\/console\.js"/g});

verifyRuntime({main:'contracts/console.js',html:'contracts.html',kind:'contracts',entryPattern:/src="\.\/(?:runtime\/contracts-[0-9a-f]{24}\/)?contracts\/console\.js"/g});

verifyRuntime({main:'migration/console.js',html:'migration.html',kind:'migration',entryPattern:/src="\.\/(?:runtime\/migration-[0-9a-f]{24}\/)?migration\/console\.js"/g});

verifyRuntime({main:'regression/console.js',html:'regression.html',kind:'regression',entryPattern:/src="\.\/(?:runtime\/regression-[0-9a-f]{24}\/)?regression\/console\.js"/g});

verifyRuntime({main:'configuration/console.js',html:'configuration.html',kind:'configuration',entryPattern:/src="\.\/(?:runtime\/configuration-[0-9a-f]{24}\/)?configuration\/console\.js"/g});

verifyRuntime({main:'release/console.js',html:'release.html',kind:'release',entryPattern:/src="\.\/(?:runtime\/release-[0-9a-f]{24}\/)?release\/console\.js"/g});

verifyRuntime({main:'recovery/console.js',html:'recovery.html',kind:'recovery',entryPattern:/src="\.\/(?:runtime\/recovery-[0-9a-f]{24}\/)?recovery\/console\.js"/g});

verifyRuntime({main:'incidents/console.js',html:'incidents.html',kind:'incidents',entryPattern:/src="\.\/(?:runtime\/incidents-[0-9a-f]{24}\/)?incidents\/console\.js"/g});

verifyRuntime({main:'changes/console.js',html:'changes.html',kind:'changes',entryPattern:/src="\.\/(?:runtime\/changes-[0-9a-f]{24}\/)?changes\/console\.js"/g});

verifyRuntime({main:'finops/console.js',html:'finops.html',kind:'finops',entryPattern:/src="\.\/(?:runtime\/finops-[0-9a-f]{24}\/)?finops\/console\.js"/g});
verifyRuntime({main:'performance/console.js',html:'performance.html',kind:'performance',entryPattern:/src="\.\/(?:runtime\/performance-[0-9a-f]{24}\/)?performance\/console\.js"/g});
verifyRuntime({main:'services/console.js',html:'services.html',kind:'services',entryPattern:/src="\.\/(?:runtime\/services-[0-9a-f]{24}\/)?services\/console\.js"/g});

if(planning||writing)console.log(JSON.stringify(growth));
