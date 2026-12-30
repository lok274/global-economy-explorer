// Publish separate exact ESM closures under immutable content-scoped URLs.
// Prevent stale cached modules from linking to a newer lazy feature (or vice versa).
const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process');
const {root,read,reachableModuleGraph,RUNTIME_PAGES,entryPattern,stylesheetPattern}=require('./site-manifest');
const {bindPageScope,projectRuntimeFile}=require('./runtime-scope');
const args=process.argv.slice(2),writing=args[0]==='--write',planning=args[0]==='--plan';
if(args.length>1||args.length===1&&!writing&&!planning)throw Error('Use --write | --plan | no arguments');
const growth={newRoots:0,newFiles:0,newBytes:0,updatedPages:0,reusedRoots:0};
execFileSync(process.execPath,[path.join(root,'scripts/acceptance-release.js')],{cwd:root,stdio:'inherit'});
const scope=read('data/acceptance-release.js').match(/"(?<scope>scope-[0-9a-f]{16})"/)?.groups.scope;
if(!scope)throw Error('Invalid release scope.');
const delta=require('./runtime-delta'),archive=delta.catalog(),pending=new Map(),pages=new Map();
delta.verifyTree(archive,writing);
const series=require('./series-runtime'),generation=series.generation({writing,planning});
function verifyRuntime(page){
 const {main,html,kind,stylesheet}=page,pattern=entryPattern(page);
 const modules=reachableModuleGraph(main),files=stylesheet?[...modules,stylesheet]:modules,projected=new Map(files.map(file=>[file,projectRuntimeFile(file,fs.readFileSync(path.join(root,file)),kind)])),hash=require('node:crypto').createHash('sha256');
 const bindings=series.project(kind,projected,generation.selected);
 // Independent content ID includes acceptance-reviews.js without forcing a new review scope.
 for(const file of [...files].sort()){const bytes=projected.get(file);hash.update(file+'\0'+bytes.length+'\0');hash.update(bytes);}
 const assetId=kind+'-'+hash.digest('hex').slice(0,24),prefix='runtime/'+assetId+'/',entry=prefix+main,expected=new Set(files.map(f=>prefix+f));
 const oldHtml=read(html),matches=oldHtml.match(pattern);
 if(matches?.length!==1)throw Error('Expected exactly one bootstrap for '+html);
 let newHtml=bindPageScope(oldHtml.replace(pattern,'src="./'+entry+'"'),scope);
 newHtml=series.bind(newHtml,kind,bindings);
 const exists=fs.existsSync(path.join(root,prefix));if(exists)growth.reusedRoots++;else growth.newRoots++;let missing=0;
 if(stylesheet){
  const stylePattern=stylesheetPattern(page);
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
    if(!planning&&!writing)throw Error('Missing versioned asset '+prefix+file);
    if(exists)throw Error('Incomplete existing root '+prefix);
    pending.set(prefix+file,source);
    continue;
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
 if(!missing){const graph=reachableModuleGraph(entry);if(graph.length!==modules.length||graph.some(f=>!expected.has(f)))throw Error('Versioned assets import outside their scope.');}
 if(newHtml!==oldHtml){growth.updatedPages++;if(writing)pages.set(html,newHtml);else if(!planning)throw Error('HTML runtime scope is stale. Run node scripts/runtime-release.js --write.');}
 if(!planning&&!missing)console.log('Immutable '+kind+' runtime release verified: '+assetId+' (acceptance '+scope+'); '+modules.length+' versioned ESM files'+(stylesheet?' and a stylesheet.':'.'));
}
for(const page of RUNTIME_PAGES)verifyRuntime(page);
if(planning&&pending.size)growth.runtimeArchive=delta.planAppend(archive,pending);
if(writing){
 generation.write();
 if(pending.size)growth.runtimeArchive=delta.append(archive,pending);
 for(const [html,body] of pages)fs.writeFileSync(path.join(root,html),body);
 if(pending.size||generation.fresh.size)execFileSync(process.execPath,[__filename],{cwd:root,stdio:'inherit'});
}

if(planning||writing){
 if(generation.fresh.size){
  growth.newDataFiles=generation.fresh.size;
  growth.newDataBytes=[...generation.fresh.values()].reduce((n,b)=>n+b.length,0);
 }
 console.log(JSON.stringify(growth));
}
