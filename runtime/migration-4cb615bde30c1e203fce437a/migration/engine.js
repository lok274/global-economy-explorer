// Dependency-free, deterministic, fail-closed migration planner. Only trusted code
// can register version validators / semantic projections / adapters. No I/O or
// publication, no user-supplied functions, no network or arbitrary JSON Patch.
const POLICY='evidence-migration-1',LIMIT_BYTES=4*1024*1024,MAX_NODES=250000,MAX_DEPTH=40;
const VERSION=/^(0|[1-9]\d{0,5})\.(0|[1-9]\d{0,5})\.(0|[1-9]\d{0,5})$/;
const own=(o,k)=>Object.hasOwn(o,k),check=(v,m)=>{if(!v)throw Error(m);};
const tag=v=>typeof v==='string'&&VERSION.test(v);
const forbidden=new Set(['__proto__','prototype','constructor']);
const MODES=['reported','estimate','forecast'];
const utf8=s=>new TextEncoder().encode(s);
function canonicalJson(value){
 let count=0,budget=0;
 const bounded=s=>{budget+=utf8(s).length;check(budget<=LIMIT_BYTES,'JSON byte limit exceeded');return s;};
 function walk(v,depth){
  check(++count<=MAX_NODES&&depth<=MAX_DEPTH,'JSON complexity limit exceeded');
  if(v===null||typeof v==='boolean')return bounded(JSON.stringify(v));
  if(typeof v==='number'){check(Number.isFinite(v),'Non-finite number');return bounded(JSON.stringify(v));}
  if(typeof v==='string'){check(v.length<=262144,'String limit exceeded');return bounded(JSON.stringify(v));}
  check(v&&typeof v==='object','Not plain JSON');
  if(Array.isArray(v)){check(Object.getPrototypeOf(v)===Array.prototype&&Object.keys(v).length===v.length&&Object.getOwnPropertyNames(v).length===v.length+1&&Object.getOwnPropertySymbols(v).length===0,'Sparse or extended array');bounded('[]'+','.repeat(Math.min(v.length,MAX_NODES)));const values=[];for(let i=0;i<v.length;i++){const d=Object.getOwnPropertyDescriptor(v,String(i));check(d&&own(d,'value'),'Sparse array or accessor');values.push(walk(d.value,depth+1));}return '['+values.join(',')+']';}
  check(Object.getPrototypeOf(v)===Object.prototype||Object.getPrototypeOf(v)===null,'Not a plain JSON object');
  const keys=Object.keys(v).sort();
  check(Object.getOwnPropertyNames(v).length===keys.length&&Object.getOwnPropertySymbols(v).length===0,'Non-JSON properties');
  bounded('{}'+','.repeat(Math.min(keys.length,MAX_NODES)));return '{'+keys.map(k=>{check(!forbidden.has(k)&&k.length<=512,'Unsafe or oversized key');const d=Object.getOwnPropertyDescriptor(v,k);check(own(d,'value'),'Accessors are not JSON');return bounded(JSON.stringify(k)+':')+walk(d.value,depth+1);}).join(',')+'}';
 }
 const result=walk(value,0);check(utf8(result).length<=LIMIT_BYTES,'JSON byte limit exceeded');return result;
}
function parseInput(text){
 check(typeof text==='string'&&utf8(text).length<=LIMIT_BYTES,'Input exceeds 4 MiB or is not text');
 // Native parse establishes JSON grammar; scan the exact text to reject duplicate
 // object keys (including escaped aliases) before canonicalization can hide them.
 const result=JSON.parse(text);let i=0,n=0;
 const ws=()=>{while(i<text.length&&/[\t\r\n ]/.test(text[i]))i++;};
 function stringToken(){
  const start=i++;while(i<text.length){if(text[i]==='\\'){i+=2;continue;}if(text[i++]==='"')return text.slice(start,i);}
  throw Error('Invalid JSON string');
 }
 function scan(depth){
  check(depth<=MAX_DEPTH&&++n<=MAX_NODES,'JSON complexity limit exceeded');ws();
  if(text[i]==='{'){
   i++;ws();if(text[i]==='}'){i++;return;}const keys=new Set();
   while(true){ws();const key=JSON.parse(stringToken());check(!keys.has(key),'Duplicate JSON object key');keys.add(key);ws();i++;scan(depth+1);ws();if(text[i++]==='}')return;}
  }
  if(text[i]==='['){i++;ws();if(text[i]===']'){i++;return;}while(true){scan(depth+1);ws();if(text[i++]===']')return;}}
  if(text[i]==='"'){stringToken();return;}
  while(i<text.length&&!/[\t\r\n ,}\]]/.test(text[i]))i++;
 }
 scan(0);ws();check(i===text.length,'Invalid trailing JSON content');canonicalJson(result);return result;
}
const clone=v=>JSON.parse(canonicalJson(v));
async function sha256Bytes(bytes){
 check(globalThis.crypto?.subtle,'SHA-256 unavailable; refusing to produce unverifiable output');
 check(bytes instanceof Uint8Array,'Hash input must be bytes');
 const hash=await crypto.subtle.digest('SHA-256',bytes);
 return Array.from(new Uint8Array(hash),x=>x.toString(16).padStart(2,'0')).join('');
}
const digest=v=>sha256Bytes(utf8(canonicalJson(v)));
function summarize(bundle){
 const modes=Object.fromEntries(MODES.map(m=>{const rows=bundle.observations[m];return [m,{records:rows.length,missing:rows.filter(o=>o.value===null).length,zero:rows.filter(o=>o.value===0).length}];}));
 return {sources:bundle.sources.length,citations:bundle.citations.length,claims:bundle.claims.length,observations:modes};
}
function createMigrationEngine({versions,adapters,scope}){
 check(typeof scope==='string'&&scope.length>0&&Array.isArray(versions)&&versions.length>0&&versions.length<=12&&Array.isArray(adapters)&&adapters.length<=32,'Invalid migration configuration');
 const routes=new Map(),edges=new Map(),ids=new Set();
 for(const r of versions){
  check(tag(r.version)&&!routes.has(r.version)&&typeof r.validate==='function'&&typeof r.normalize==='function','Invalid or duplicate version reader');
  routes.set(r.version,{validate:r.validate,normalize:r.normalize});
 }
 for(const a of adapters){
  check(typeof a.id==='string'&&/^[a-z0-9._-]{1,100}$/.test(a.id)&&!ids.has(a.id)&&routes.has(a.from)&&routes.has(a.to)&&a.from!==a.to&&typeof a.transform==='function','Invalid adapter');
  const list=edges.get(a.from)||[];check(!list.some(x=>x.to===a.to),'Duplicate migration edge');ids.add(a.id);
  list.push({id:a.id,from:a.from,to:a.to,transform:a.transform});edges.set(a.from,list);
 }
 function plan(from,to){
  check(routes.has(from)&&routes.has(to),'Unsupported version; no executable reader');
  if(from===to)return [];
  // Only a unique shortest reviewed path is allowed; ambiguous paths fail closed.
  let queue=[{version:from,steps:[],visited:new Set([from])}];
  for(let depth=0;depth<routes.size;depth++){
   const next=[],matches=[];
   for(const item of queue)for(const edge of edges.get(item.version)||[])if(!item.visited.has(edge.to)){
    const steps=[...item.steps,edge];
    if(edge.to===to)matches.push(steps);else next.push({version:edge.to,steps,visited:new Set([...item.visited,edge.to])});
    check(next.length+matches.length<=256,'Migration route complexity exceeded');
   }
   check(matches.length<=1,'Ambiguous migration path; explicit reviewed route required');
   if(matches.length===1)return matches[0];queue=next;if(!queue.length)break;
  }
  throw Error('No registered migration path');
 }
 function validate(v,declared){
  check(v&&typeof v==='object'&&!Array.isArray(v)&&own(v,'schemaVersion')&&v.schemaVersion===declared,'Bundle version mismatch');
  const route=routes.get(declared);check(route,'Unregistered executable reader');
  const result=route.validate(clone(v));
  if(!result?.valid){
   const issue=result?.issues?.[0];const code=typeof issue?.code==='string'?issue.code:'invalid-contract';
   throw Error('Version '+declared+' rejected ('+code.slice(0,100)+')');
  }
  // Normalize only using a version-specific, reviewed code path. Comparison is
  // full canonical semantic payload (all evidence fields, IDs, modes, metadata).
  const semantic=route.normalize(clone(v));canonicalJson(semantic);
  return semantic;
 }
 async function dryRun(bundle,target){
  const original=canonicalJson(bundle),source=JSON.parse(original),from=source?.schemaVersion;
  check(tag(from)&&tag(target),'Explicit valid source and target versions required');
  const chain=plan(from,target),sourceSemantic=validate(source,from),originalSemantic=canonicalJson(sourceSemantic),semanticSha256=await digest(sourceSemantic);
  let current=source;const steps=[];
  for(const edge of chain){
   const before=await digest(current);
   const migrated=edge.transform(clone(current));
   const afterSemantic=validate(migrated,edge.to);
   check(canonicalJson(afterSemantic)===originalSemantic,'Migration changed evidence semantics; refused');
   const after=await digest(migrated);
   steps.push({adapterId:edge.id,from:edge.from,to:edge.to,inputSha256:before,outputSha256:after,semanticSha256,validated:true});
   current=clone(migrated);
  }
  const targetSemantic=validate(current,target);
  check(canonicalJson(targetSemantic)===originalSemantic,'Migration changed evidence semantics; refused');
  check(canonicalJson(bundle)===original,'Migration modified input; refused');
  const report={schemaVersion:'1.0.0',policyVersion:POLICY,scope,operation:'dry-run',status:'passed',fromVersion:from,toVersion:target,
   inputSha256:await digest(source),outputSha256:await digest(current),semanticSha256,steps,
   before:summarize(sourceSemantic),after:summarize(targetSemantic),checks:{sourceValidated:true,targetValidated:true,semanticEqual:true,inputUnchanged:true},notApproval:true,notPublication:true};
  return {report,candidate:clone(current)};
 }
 return Object.freeze({supportedVersions:Object.freeze([...routes.keys()].sort()),plan:(from,to)=>plan(from,to).map(({id,from,to})=>({id,from,to})),dryRun});
}
export {POLICY,LIMIT_BYTES,MODES,canonicalJson,parseInput,clone,digest,sha256Bytes,summarize,createMigrationEngine};
