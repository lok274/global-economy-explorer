// Use the real index.html script manifest in all tests. No duplicated script order.
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
function siteScripts(html=read('index.html')){
 const seen=new Set();
 return [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)].map(([,attrs,body])=>{
  const m=attrs.match(/(?:^|\s)src="\.\/([a-zA-Z0-9_./-]+\.js)(?:\?v=[^"]+)?"(?=\s|$)/);
  if(/(?:^|\s)(?:async|defer|type)(?=\s|=|$)/.test(attrs))throw Error('Main scripts must keep deterministic classic script order: '+attrs);
  if(!m||body.trim()||m[1].split('/').includes('..'))throw Error('Unexpected non-local or inline script in main shell: '+attrs);
  const file=m[1],role=attrs.match(/\bdata-site-role="([^"]+)"/)?.[1]||'runtime';
  if(seen.has(file))throw Error('Duplicate script '+file);
  if(!['runtime','prepaint','bootstrap'].includes(role))throw Error('Unknown script role '+role);
  if(!fs.existsSync(path.join(root,file)))throw Error('Missing script '+file);
  seen.add(file);return {file,role};
 });
}
function siteTestSource(){
 return siteScripts().filter(s=>s.role==='runtime').map(s=>read(s.file)).join('\n');
}
module.exports={root,read,siteScripts,siteTestSource};
