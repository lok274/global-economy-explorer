// The acceptance ID is still calculated over the full source by acceptance-release.js.
// Only the browser's copy of that generated module is projected to the HTML-bound ID.
// Keep this adapter dependency-free and smaller than the old literal module.
const SCOPE_FILE='data/acceptance-release.js';
const PAGE_SCOPE_MODULE=Buffer.from('const s=document.documentElement.dataset.releaseScope;if(!/^scope-[a-f0-9]{16}(?![\\s\\S])/.test(s))throw Error("Scope");export{s as ACCEPTANCE_RELEASE_ID};\n');
const validScope=s=>typeof s==='string'&&s.length===22&&/^scope-[a-f0-9]{16}$/.test(s);
const need=(ok,msg)=>{if(!ok)throw Error('Runtime scope: '+msg)};
function pageTag(html){
 const tags=[...html.matchAll(/<html\b[^>]*>/gi)];
 need(tags.length===1,'expected exactly one HTML root');
 const tag=tags[0][0],uses=[...html.matchAll(/\bdata-release-scope\b/gi)],attrs=[...tag.matchAll(/ data-release-scope="(scope-[a-f0-9]{16})"/g)];
 need(uses.length===attrs.length&&attrs.length<=1,'duplicate, noncanonical or misplaced page scope');
 return {tag,scope:attrs[0]?.[1]??null,attribute:attrs[0]?.[0]??''};
}
function readPageScope(html){return pageTag(html).scope}
function normalizePageScope(html){
 const {tag,attribute}=pageTag(html);
 return attribute?html.replace(tag,tag.replace(attribute,'')):html;
}
function bindPageScope(html,scope){
 need(validScope(scope),'invalid acceptance scope');
 const stripped=normalizePageScope(html),{tag}=pageTag(stripped);
 return stripped.replace(tag,tag.slice(0,-1)+' data-release-scope="'+scope+'">');
}
// The WDI build already includes the catalog via its optional review tools.
// Keep the checked-in source and all other page closures byte-for-byte intact.
function compactAngleCatalog(bytes){
 const source=bytes.toString('utf8');
 const match=/^const RESEARCH_ANGLE_CATALOG = (\[[\s\S]*\]);$/m.exec(source);
 need(match&&Buffer.from(source).equals(bytes),'unexpected angle catalog module');
 const records=JSON.parse(match[1]);
 // Reject lossy parsing (e.g. repeated keys) and non-data expressions.
 need(JSON.stringify(records,null,2)===match[1].replace(/\r\n/g,'\n'),'expected canonical angle catalog JSON');
 const compact='[\n'+records.map(record=>' '+JSON.stringify(record)).join(',\n')+'\n]';
 const start=match.index+match[0].indexOf('[');
 return Buffer.from(source.slice(0,start)+compact+source.slice(start+match[1].length));
}
// The two public entrypoints already ship the reference catalogue. Only
// compact the two canonical JSON literals. Never rewrite executable JS.
function compactCatalog(bytes){
 const source=bytes.toString('utf8');
 need(Buffer.from(source).equals(bytes),'invalid UTF-8 catalogue');
 const seen=new Set();
 const output=source.replace(/^const (INDICATORS|ECONOMY_IDENTITIES) = ([\s\S]*?);$/gm,(_,name,json)=>{
  const records=JSON.parse(json);
  need(!seen.has(name)&&JSON.stringify(records,null,2)===json,'expected canonical '+name);
  seen.add(name);
  return 'const '+name+' = '+JSON.stringify(records)+';';
 });
 need(seen.size===2,'incomplete catalogue');
 return Buffer.from(output);
}
function projectRuntimeFile(file,bytes,kind){
 if((kind==='review'||kind==='asset')&&file==='data/catalog.js')return compactCatalog(bytes);
 if(file===SCOPE_FILE)return Buffer.from(PAGE_SCOPE_MODULE);
 if(kind==='review'&&file==='data/research-angles.js')return compactAngleCatalog(bytes);
 return bytes;
}
function verifyScopeBinding(html,sourceScope,runtimeBytes,sourceBytes,{bound,primary=false}){
 need(validScope(sourceScope),'invalid package source scope');
 const actual=readPageScope(html);
 if(bound){
  need(actual===sourceScope,'page scope differs from package acceptance scope');
  if(primary||runtimeBytes!==undefined)need(Buffer.isBuffer(runtimeBytes)&&runtimeBytes.equals(PAGE_SCOPE_MODULE),'page-bound runtime adapter mismatch');
 }else{
  need(actual===null,'unexpected page scope in legacy package');
  if(primary)need(Buffer.isBuffer(runtimeBytes)&&runtimeBytes.equals(sourceBytes),'legacy runtime acceptance scope differs from source');
  else if(runtimeBytes!==undefined)need(!runtimeBytes.equals(PAGE_SCOPE_MODULE),'page-bound adapter without page scope');
 }
}
module.exports={SCOPE_FILE,PAGE_SCOPE_MODULE,validScope,readPageScope,normalizePageScope,bindPageScope,projectRuntimeFile,verifyScopeBinding};
