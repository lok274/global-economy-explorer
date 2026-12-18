// Publish the exact validated ESM closure under an immutable scope-specific URL.
// Prevent stale cached modules from linking to a newer lazy feature (or vice versa).
const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process');
const {root,read,reachableModuleGraph}=require('./site-manifest');
const main='app/core/bootstrap.js',html='index.html',writing=process.argv.includes('--write');
execFileSync(process.execPath,[path.join(root,'scripts/acceptance-release.js')],{cwd:root,stdio:'inherit'});
const scope=read('data/acceptance-release.js').match(/"(?<scope>scope-[0-9a-f]{16})"/)?.groups.scope;
if(!scope)throw Error('Invalid release scope.');
// Independent asset digest also covers acceptance-reviews.js (excluded from the acceptance scope).
const files=reachableModuleGraph(main),hash=require('node:crypto').createHash('sha256');
for(const file of [...files].sort()){const bytes=fs.readFileSync(path.join(root,file));hash.update(file+'\0'+bytes.length+'\0');hash.update(bytes);}
const assetId='asset-'+hash.digest('hex').slice(0,24),prefix='runtime/'+assetId+'/',entry=prefix+main,expected=new Set(files.map(f=>prefix+f)),
  entryPattern=/src="\.\/(?:runtime\/(?:scope-[0-9a-f]{16}|asset-[0-9a-f]{24})\/)?app\/core\/bootstrap\.js"/g;
const oldHtml=read(html),matches=oldHtml.match(entryPattern);
if(matches?.length!==1)throw Error('Expected exactly one main bootstrap.');
const newHtml=oldHtml.replace(entryPattern,'src="./'+entry+'"');
for(const file of files){
 const source=fs.readFileSync(path.join(root,file)),dest=path.join(root,prefix,file);
 if(!fs.existsSync(dest)){
   if(!writing)throw Error('Missing versioned asset '+prefix+file);
   fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,source,{flag:'wx'});
 }
 if(!fs.readFileSync(dest).equals(source))throw Error('Immutable asset differs: '+prefix+file+'; regenerate scope after source changes.');
}
function visit(dir){
 for(const e of fs.readdirSync(path.join(root,dir),{withFileTypes:true})){
  const p=path.posix.join(dir,e.name);
  if(e.isDirectory())visit(p);
  else if(!e.isFile()||!expected.has(p))throw Error('Unexpected published runtime asset '+p);
 }
}
visit(prefix);
const graph=reachableModuleGraph(entry);
if(graph.length!==files.length||graph.some(f=>!expected.has(f)))throw Error('Versioned assets import outside their scope.');
if(writing)fs.writeFileSync(path.join(root,html),newHtml);
else if(newHtml!==oldHtml)throw Error('HTML runtime scope is stale. Run node scripts/runtime-release.js --write.');
console.log('Immutable runtime release verified: '+assetId+' (acceptance '+scope+'); '+files.length+' versioned ESM files (no staging).');
