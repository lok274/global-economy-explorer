// Resolve the actual HTML entries and their static named imports.
// Imports must be local, canonical, relative paths; no manually maintained runtime list.
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
function moduleImports(file){
 const text=read(file);
 const imports=[...text.matchAll(/^import\s+\{[^}]+\}\s+from\s+["']([^"']+)["'];\s*$/gm)].map(m=>m[1]);
 const count=(text.match(/^import\b/gm)||[]).length;
 if(count!==imports.length)throw Error('Unsupported import declaration in '+file+' (use explicit named imports)');
 return imports.map(ref=>resolveImport(file,ref));
}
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
  const m=attrs.match(/(?:^|\s)src="(?:\.\/)?([a-zA-Z0-9_./-]+\.js)(?:\?v=[^"]+)?"(?=\s|$)/);
  if(!m||body.trim()||m[1].split('/').includes('..')||/\b(?:defer|async)\b/.test(attrs))throw Error('Unexpected script: '+attrs);
  const type=attrs.match(/\btype="([^"]+)"/)?.[1]||'classic';
  const role=attrs.match(/\bdata-site-role="([^"]+)"/)?.[1]||(type==='module'?'bootstrap':'runtime');
  const file=role==='bootstrap'&&type==='module'?m[1].replace(/^runtime\/(?:scope-[0-9a-f]{16}|asset-[0-9a-f]{24})\/(?=app\/core\/bootstrap\.js$)/,'').replace(/^runtime\/review-[0-9a-f]{24}\/(?=wdi-review\.js$)/,'').replace(/^runtime\/governance-[0-9a-f]{24}\/(?=governance\/console\.js$)/,'').replace(/^runtime\/monitoring-[0-9a-f]{24}\/(?=monitoring\/console\.js$)/,'').replace(/^runtime\/security-[0-9a-f]{24}\/(?=security\/console\.js$)/,'').replace(/^runtime\/finops-[0-9a-f]{24}\/(?=finops\/console\.js$)/,'').replace(/^runtime\/performance-[0-9a-f]{24}\/(?=performance\/console\.js$)/,'').replace(/^runtime\/services-[0-9a-f]{24}\/(?=services\/console\.js$)/,'').replace(/^runtime\/changes-[0-9a-f]{24}\/(?=changes\/console\.js$)/,'').replace(/^runtime\/incidents-[0-9a-f]{24}\/(?=incidents\/console\.js$)/,'').replace(/^runtime\/recovery-[0-9a-f]{24}\/(?=recovery\/console\.js$)/,'').replace(/^runtime\/release-[0-9a-f]{24}\/(?=release\/console\.js$)/,'').replace(/^runtime\/configuration-[0-9a-f]{24}\/(?=configuration\/console\.js$)/,'').replace(/^runtime\/regression-[0-9a-f]{24}\/(?=regression\/console\.js$)/,'').replace(/^runtime\/migration-[0-9a-f]{24}\/(?=migration\/console\.js$)/,'').replace(/^runtime\/contracts-[0-9a-f]{24}\/(?=contracts\/console\.js$)/,'').replace(/^runtime\/metadata-[0-9a-f]{24}\/(?=metadata\/console\.js$)/,'').replace(/^runtime\/lineage-[0-9a-f]{24}\/(?=lineage\/console\.js$)/,''):m[1];
  if(!fs.existsSync(path.join(root,file)))throw Error('Missing script '+file);
  return {file,role,type};
 });
 return entries;
}
function moduleGraph(entry){
 const seen=new Set(),active=new Set(),files=[];
 function walk(file){
  if(active.has(file))throw Error('Circular dependency: '+[...active,file].join(' -> '));
  if(seen.has(file))return;
  active.add(file);for(const dep of moduleImports(file))walk(dep);
  active.delete(file);seen.add(file);files.push(file);
 }
 walk(entry);return files;
}
function dynamicImports(file){
 const src=read(file);
 const refs=[...src.matchAll(/\bimport\s*\(\s*["']([^"']+)["']\s*\)/g)].map(m=>m[1]);
 const count=(src.match(/\bimport\s*\(/g)||[]).length;
 if(refs.length!==count)throw Error('Only literal dynamic import paths are allowed in '+file);
 return refs.map(ref=>resolveImport(file,ref));
}
function reachableModuleGraph(entry){
 // Dynamic back-edges are legal (e.g. router -> lazy feature -> router).
 // Each static closure must independently be acyclic.
 const seen=new Set();
 function visit(start){
  for(const file of moduleGraph(start)){
   if(seen.has(file))continue;
   seen.add(file);
   for(const dep of dynamicImports(file))visit(dep);
  }
 }
 visit(entry);return [...seen].filter(f=>f!==entry).concat(entry);
}
function siteScripts(html=read('index.html')){
 const entries=htmlEntries(html);
 if(entries.length!==2||entries[0].type!=='classic'||entries[0].role!=='prepaint'||entries[1].type!=='module'||entries[1].role!=='bootstrap')throw Error('Expected isolated classic prepaint and one native module entry');
 return [entries[0],...reachableModuleGraph(entries[1].file).map(file=>({file,role:file===entries[1].file?'bootstrap':'runtime',type:'module'}))];
}
// Source-text aggregate for *static assertions only*, not executable concatenation.
function siteTestSource(){return siteScripts().filter(s=>s.role==='runtime').map(s=>read(s.file)).join('\n');}
module.exports={root,read,moduleImports,resolveImport,htmlEntries,moduleGraph,dynamicImports,reachableModuleGraph,siteScripts,siteTestSource};
