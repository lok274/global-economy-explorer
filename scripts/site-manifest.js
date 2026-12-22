// Resolve the actual HTML entries and their static named imports.
// Imports must be local, canonical, relative paths; no manually maintained runtime list.
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');

// One Node-side registry for runtime generation, acceptance normalization and
// source-graph resolution. The public release/security policies remain independent
// and are checked against this registry by the existing runtime regression test.
const RUNTIME_PAGES=Object.freeze([
 {html:'index.html',main:'app/core/bootstrap.js',kind:'asset'},
 {html:'wdi-review.html',main:'wdi-review.js',kind:'review',stylesheet:'wdi-review.css'},
 ...['governance','monitoring','security','lineage','metadata','contracts','migration','regression','configuration','release','recovery','incidents','changes','finops','performance','services'].map(kind=>({html:kind+'.html',main:kind+'/console.js',kind}))
].map(Object.freeze));
const escapeRegex=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const versionDirectory=page=>page.kind==='asset'?'(?:scope-[0-9a-f]{16}|asset-[0-9a-f]{24})':escapeRegex(page.kind)+'-[0-9a-f]{24}';
const versionPrefix=page=>'runtime/'+versionDirectory(page)+'/';
function entryPattern(page,{versionedOnly=false}={}){
 const prefix=versionPrefix(page);
 return new RegExp('src="\\./'+(versionedOnly?prefix:'(?:'+prefix+')?')+escapeRegex(page.main)+'"','g');
}
function stylesheetPattern(page){
 if(!page.stylesheet)throw Error('No versioned stylesheet for '+page.html);
 return new RegExp('href="(?:\\./)?(?:'+versionPrefix(page)+')?'+escapeRegex(page.stylesheet)+'"','g');
}
function sourceBootstrap(file){
 for(const page of RUNTIME_PAGES)
  if(new RegExp('^'+versionPrefix(page)+escapeRegex(page.main)+'$').test(file))return page.main;
 return file;
}
function normalizeRuntimeSource(file,source){
 const page=RUNTIME_PAGES.find(p=>p.html===file);
 if(!page)return source;
 let result=source.replace(entryPattern(page,{versionedOnly:true}),'src="./'+page.main+'"');
 if(page.stylesheet)result=result.replace(stylesheetPattern(page),'href="'+page.stylesheet+'"');
 return result;
}

function staticImports(file,text){
 const imports=[...text.matchAll(/^import\s+\{[^}]+\}\s+from\s+["']([^"']+)["'];\s*$/gm)].map(m=>m[1]);
 const count=(text.match(/^import\b/gm)||[]).length;
 if(count!==imports.length)throw Error('Unsupported import declaration in '+file+' (use explicit named imports)');
 return imports.map(ref=>resolveImport(file,ref));
}
function moduleImports(file){return staticImports(file,read(file));}
function resolveImport(file,ref){
 if(!/^\.\.?\/[a-zA-Z0-9_./-]+\.js$/.test(ref)||ref.includes('//'))throw Error('Nonlocal or noncanonical import '+ref+' in '+file);
 const resolved=path.posix.normalize(path.posix.join(path.posix.dirname(file),ref));
 if(resolved.startsWith('../')||!fs.existsSync(path.join(root,resolved)))throw Error('Missing or out-of-root import '+ref+' in '+file);
 let canonical=path.posix.relative(path.posix.dirname(file),resolved);
 if(!canonical.startsWith('.'))canonical='./'+canonical;
 if(ref!==canonical)throw Error('Noncanonical import '+ref+' in '+file);
 return resolved;
}
function htmlEntries(html=read('index.html')){
 const entries=[...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)].map(([,attrs,body])=>{
  const m=attrs.match(/(?:^|\s)(src|data-src)="(?:\.\/)?([a-zA-Z0-9_./-]+\.js)(?:\?v=[^"]+)?"(?=\s|$)/);
  const archived=attrs.includes('type="application/x-gese-archive"');
  if(!m||body.trim()||m[2].split('/').includes('..')||/\b(?:defer|async)\b/.test(attrs)||(m[1]==='data-src')!==archived)throw Error('Unexpected script: '+attrs);
  const type=archived?'module':attrs.match(/\btype="([^"]+)"/)?.[1]||'classic';
  const role=attrs.match(/\bdata-site-role="([^"]+)"/)?.[1]||(type==='module'?'bootstrap':'runtime');
  const file=role==='bootstrap'&&type==='module'?sourceBootstrap(m[2]):m[2];
  if(!fs.existsSync(path.join(root,file)))throw Error('Missing script '+file);
  return {file,role,type,...(archived?{archived:true}:{})};
 });
 const archived=entries.filter(e=>e.archived),gates=entries.filter(e=>e.role==='archive-gate');
 if(archived.length||gates.length){
  if(archived.length!==1||gates.length!==1||gates[0].type!=='classic'||gates[0].file!=='app/core/archive-entry.js'||entries.at(-1)!==gates[0]||entries.filter(e=>e.type==='module').length!==1)throw Error('Invalid archived page entry');
 }
 return entries;
}

function staticClosure(entry,imports,accepted){
 const seen=new Set(),active=new Set(),files=[];
 function walk(file){
  if(active.has(file))throw Error('Circular dependency: '+[...active,file].join(' -> '));
  if(seen.has(file)||accepted?.has(file))return;
  active.add(file);for(const dep of imports(file))walk(dep);
  active.delete(file);seen.add(file);files.push(file);
 }
 walk(entry);return files;
}
function moduleGraph(entry){return staticClosure(entry,moduleImports);}
function literalImports(file,src){
 const refs=[...src.matchAll(/\bimport\s*\(\s*["']([^"']+)["']\s*\)/g)].map(m=>m[1]);
 const count=(src.match(/\bimport\s*\(/g)||[]).length;
 if(refs.length!==count)throw Error('Only literal dynamic import paths are allowed in '+file);
 return refs.map(ref=>resolveImport(file,ref));
}
function dynamicImports(file){return literalImports(file,read(file));}
function reachableModuleGraph(entry){
 // Dynamic back-edges are legal (e.g. router -> lazy feature -> router).
 // Validate the static closure before following any of its dynamic imports.
 // Only files already emitted have a completely validated, emitted static
 // dependency closure, so later visits can stop at them without hiding a
 // static cycle. Keep first-read source/dependencies only within this call.
 const seen=new Set(),pending=new Map();
 function imports(file){
  if(!pending.has(file)){
   const source=read(file);
   pending.set(file,{source,imports:staticImports(file,source)});
  }
  return pending.get(file).imports;
 }
 function visit(start){
  for(const file of staticClosure(start,imports,seen)){
   if(seen.has(file))continue;
   const {source}=pending.get(file);
   pending.delete(file);
   seen.add(file);
   for(const dep of literalImports(file,source))visit(dep);
  }
 }
 visit(entry);return [...seen].filter(f=>f!==entry).concat(entry);
}
function siteScripts(html=read('index.html')){
 const entries=htmlEntries(html);
 if(entries.length!==2&&entries.length!==3||entries[0].type!=='classic'||entries[0].role!=='prepaint'||entries[1].type!=='module'||entries[1].role!=='bootstrap'||entries.length===3&&entries[2].role!=='archive-gate')throw Error('Expected isolated classic prepaint and one native module entry');
 return [entries[0],...entries.slice(2),...reachableModuleGraph(entries[1].file).map(file=>({file,role:file===entries[1].file?'bootstrap':'runtime',type:'module'}))];
}
// Source-text aggregate for *static assertions only*, not executable concatenation.
function siteTestSource(){return siteScripts().filter(s=>s.role==='runtime').map(s=>read(s.file)).join('\n');}
module.exports={root,read,RUNTIME_PAGES,entryPattern,stylesheetPattern,sourceBootstrap,normalizeRuntimeSource,moduleImports,resolveImport,htmlEntries,moduleGraph,dynamicImports,reachableModuleGraph,siteScripts,siteTestSource};
