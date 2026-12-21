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
function projectRuntimeFile(file,bytes){return file===SCOPE_FILE?Buffer.from(PAGE_SCOPE_MODULE):bytes}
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
