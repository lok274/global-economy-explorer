// The HTML binds immutable data to this release. Page code and literal
// imports stay inside the page's independent content-addressed runtime.
const fs=require('node:fs'),path=require('node:path'),{createHash}=require('node:crypto');
const {gzipSync,gunzipSync}=require('node:zlib');
const {root,RUNTIME_PAGES}=require('./site-manifest');
const sha=b=>createHash('sha256').update(b).digest('hex');
const need=(ok,reason)=>{if(!ok)throw Error('Series: '+reason)};
const MiB=1024*1024,encodedLimit=4*MiB,decodedLimit=8*MiB;
const all=['asset','review','migration','governance'];
// Each source is a dependency-free leaf. Only the main application gets
// observations, evidence and the local series display and retrieval rules.
const specs=[
 ['catalog',all,'data/catalog.js','BASIC_INFO_REVIEW_DATE CLAIM_TYPES CONTENT_MODULES ECONOMY_IDENTITIES INDICATORS PERSPECTIVES SOURCES YEARS'],
 ['angles',all,'data/research-angles.js','RESEARCH_ANGLE_CATALOG'],
 ['state',all,'data/publication-state.js','PUBLICATION_MAPPINGS PUBLICATION_STATE',true],
 ['overview',['governance'],'data/governance/overview.js','GOVERNANCE_SUMMARY',true],
 ['reported',['asset'],'data/partitions/published/reported.js','REPORTED_OBSERVATIONS',true],
 ['evidence',['asset'],'data/evidence-registry.js','EVIDENCE_REGISTRY',true],
 ['hk',['asset'],'data/hk-series.js','HK_SERIES'],
 ['governance',['governance'],'data/governance-index.js','GOVERNANCE_INDEX'],
 ['monitoring',['monitoring'],'data/monitoring-baseline.js','MONITORING_BASELINE'],
 ['lineage',['lineage'],'data/lineage-index.js','LINEAGE_INDEX'],
 ['metadata',['metadata'],'data/metadata-index.js','METADATA_INDEX'],
 ...['datasets','dictionary','angles'].map(id=>['meta'+id,['metadata'],'data/metadata/'+id+'.js','RECORDS']),
 ['integrity',['security'],'data/security-integrity.js','SECURITY_INTEGRITY'],
 ['integritysummary',['security'],'security/integrity-summary.js','INTEGRITY_SUMMARY'],
 ['impact',['changes'],'changes/impact-index.js','IMPACT_INDEX']
].map(([key,kinds,file,names,frozen=false])=>({key,kinds,file,fields:names.split(' '),frozen}));
const forKind=kind=>specs.filter(s=>s.kinds.includes(kind));
const byKey=new Map(specs.map(s=>[s.key,s]));
// Stage 189 pages had a single publication-state adapter without mappings.
// Decode and verify their original four-slot layout without generating it.
const legacySummary={key:'summary',file:'data/publication-state.js',fields:['PUBLICATION_STATE'],frozen:true};
byKey.set('summary',legacySummary);
const legacyGovernance=[byKey.get('catalog'),byKey.get('angles'),legacySummary,byKey.get('governance')];
const kindFor=html=>RUNTIME_PAGES.find(p=>p.html===html)?.kind;
const resource=id=>'series/'+id+'.json';
const isResource=p=>/^series\/[a-f0-9]{64}\.json$/.test(p);
const attr=/ data-series="([^"]*)"/g;
function binding(html,kind){
 if(!/\bdata-series\b/i.test(html))return new Map();
 const roots=html.match(/<html\b[^>]*>/gi)||[],matches=[...html.matchAll(attr)];
 need(roots.length===1&&matches.length===1&&html.match(/\bdata-series\b/gi).length===1&&roots[0].includes(matches[0][0]),'invalid page binding');
 const parts=matches[0][1].split(' '),list=kind==='governance'&&parts.length===legacyGovernance.length?legacyGovernance:forKind(kind);
 need(parts.length===list.length,'incomplete page binding');
 return new Map(list.map(({key,file},i)=>{
  const item=parts[i];
  need(item.startsWith(key+'-')&&/^[a-f0-9]{64}$/.test(item.slice(key.length+1)),'wrong slot or digest '+key);
  return [file,resource(item.slice(key.length+1))];
 }));
}
function normalize(html){return html.replace(attr,'')}
function bind(html,kind,assets){
 const list=forKind(kind);
 if(!list.length)return html;
 const ids=list.map(({key,file})=>{
  const p=assets.get(file);
  need(isResource(p),'unknown slot '+file);
  return key+'-'+p.slice(7,-5);
 });
 const result=normalize(html).replace(/<html\b[^>]*>/i,tag=>tag.slice(0,-1)+' data-series="'+ids.join(' ')+'">');
 binding(result,kind);
 return result;
}
// Fixed, generated leaf adapters. No eval, computed imports or mutable
// fallback. A stale HTML document keeps its own pinned URL even on lazy load.
function adapter({key,fields,frozen}){
 const names=fields.join(',');
 return Buffer.from([
  'const slot="@KEY-",v=document.documentElement.dataset.series.split(" ").filter(s=>s.startsWith(slot)),id=v[0]?.slice(slot.length);',
  'if(v.length!==1||!/^[a-f0-9]{64}$/.test(id))throw Error("Series ID");',
  'async function bytes(stream,max){return new Response(stream.pipeThrough(new TransformStream({transform(b,c){if((max-=b.length)<0)throw Error("Size");c.enqueue(b)}}))).arrayBuffer()}',
  'const r=await fetch("./series/"+id+".json",{credentials:"omit",redirect:"error",signal:AbortSignal.timeout(15000)});',
  'if(!r.ok)throw Error("Series unavailable");',
  'const b=await bytes(r.body,4194304);',
  'if(Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",b)),x=>x.toString(16).padStart(2,"0")).join("")!==id)throw Error("Digest");',
  'const parse=x=>JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(x)),[k,s]=parse(b);',
  'if(k!=="@KEY")throw Error("Slot");',
  'const raw=new Response(Uint8Array.from(atob(s),c=>c.charCodeAt(0))).body.pipeThrough(new DecompressionStream("gzip"));',
  'const data=parse(await bytes(raw,8388608));',
  ...(frozen?['for(const a of Object.values(data))Object.freeze(a);']:[]),
  'const {'+names+'}=data;export {'+names+'};',''
 ].join('\n').replaceAll('@KEY',key));
}
// Only the governance summary carries this bounded event preview. Keep the
// formal source, the other pages' state and the full history slot unchanged.
function governanceSummary(state,index){
 const {governanceOverview,matchesPublication}=require('../governance/model.js');
 need(matchesPublication(index,state),'governance publication mismatch');
 return Object.freeze({publication:state,overview:governanceOverview(index),historySha256:sha(JSON.stringify(index))});
}
function values(s){
 const mod=require(path.join(root,s.file));
 const data=Object.fromEntries(s.fields.map(f=>[f,mod[f]]));
 need(s.fields.every(f=>Object.hasOwn(mod,f))&&Object.keys(mod).length===s.fields.length,'unexpected exports '+s.file);
 return data;
}
function encode(s,data){
 const plain=Buffer.from(JSON.stringify(data));
 need(plain.length<=decodedLimit,'oversized data '+s.key);
 const zip=gzipSync(plain,{level:9});
 zip[9]=255;
 const bytes=Buffer.from(JSON.stringify([s.key,zip.toString('base64')])+'\n');
 need(bytes.length<=encodedLimit,'oversized envelope');
 return bytes;
}
function decode(p,bytes,slot){
 need(isResource(p)&&bytes.length<=encodedLimit&&resource(sha(bytes))===p,'resource digest mismatch '+p);
 const [key,text]=JSON.parse(bytes.toString('utf8')),s=byKey.get(key);
 need(s&&(!slot||s.key===slot)&&typeof text==='string'&&Buffer.from(JSON.stringify([key,text])+'\n').equals(bytes),'invalid envelope or slot');
 const raw=Buffer.from(text,'base64');
 need(raw.toString('base64')===text,'invalid encoding');
 const plain=gunzipSync(raw,{maxOutputLength:decodedLimit}),data=JSON.parse(plain.toString('utf8'));
 need(data&&JSON.stringify(Object.keys(data))===JSON.stringify(s.fields)&&Buffer.from(JSON.stringify(data)).equals(plain),'noncanonical fields');
 const scan=require('./security-framework').scanPublicTree({files:[p],contents:new Map([[p,plain]])});
 need(!scan.findings.length,'unsafe decoded data');
 return data;
}
function checkedFile(p){
 const dest=path.join(root,p),st=fs.lstatSync(dest);
 need(isResource(p)&&fs.realpathSync(dest)===dest&&st.isFile()&&st.size<=encodedLimit,'unsafe data file');
 return fs.readFileSync(dest);
}
// The digest is over the stored bytes. Reuse a verified previous encoding
// of the exact JSON across zlib versions instead of assigning a new URL.
function generation({writing=false,planning=false}={}){
 const folder=path.join(root,'series'),old=new Map(),fresh=new Map(),selected=new Map();
 if(fs.existsSync(folder)){
  need(fs.realpathSync(folder)===folder&&fs.lstatSync(folder).isDirectory(),'unsafe series folder');
  const names=fs.readdirSync(folder).sort();
  need(names.length<=4000,'history count');
  let total=0;
  for(const name of names){
   const p='series/'+name,b=checkedFile(p),data=decode(p,b);
   total+=b.length;need(total<=128*MiB,'history bytes');
   const key=JSON.parse(b)[0]+'-'+sha(JSON.stringify(data));
   need(!old.has(key),'duplicate immutable projection');old.set(key,p);
  }
 }
 for(const s of specs){
  const value=values(s),id=s.key+'-'+sha(JSON.stringify(value));
  let p=old.get(id);
  if(!p){
   need(writing||planning,'missing current data '+s.key);
   const b=encode(s,value);
   p=resource(sha(b));
   require('node:assert/strict').deepEqual(decode(p,b,s.key),value);
   fresh.set(p,b);
  }
  selected.set(s.key,p);
 }
 return {fresh,selected,write(){
  if(!fresh.size)return;
  need(writing,'not in generation mode');
  if(!fs.existsSync(folder))fs.mkdirSync(folder);
  need(fs.realpathSync(folder)===folder,'unsafe series folder');
  for(const [p,b] of fresh)fs.writeFileSync(path.join(root,p),b,{flag:'wx'});
 }};
}
function project(kind,files,selected){
 const bindings=new Map();
 for(const s of forKind(kind)){
  need(files.has(s.file),'unreachable source '+s.file+' in '+kind);
  files.set(s.file,adapter(s));
  bindings.set(s.file,selected.get(s.key));
 }
 return bindings;
}
function collect(pages){
 const result=new Set();
 for(const {html,page} of pages)for(const p of binding(html,kindFor(page)).values())result.add(p);
 return result;
}
function checkPage(html,kind,owned,read){
 const mapping=binding(html,kind);
 const legacy=kind==='governance'&&mapping.size===legacyGovernance.length;
 let summary,history,state;
 for(const s of legacy?legacyGovernance:forKind(kind)){
  const p=mapping.get(s.file),module=owned.get(s.file);
  const modern=module?.equals(adapter(s))??false;
  need(modern===Boolean(p),'missing or invalid adapter '+s.file);
  if(p){
   const data=decode(p,read(p),s.key);
   if(s.key==='overview')summary=data.GOVERNANCE_SUMMARY;
   if(s.key==='state')state=data.PUBLICATION_STATE;
   if(s.key==='governance')history=data.GOVERNANCE_INDEX;
  }
 }
 if(kind==='governance'&&mapping.size){
  need(owned.has('data/governance/overview.js')===!legacy,'governance layout mismatch');
  if(!legacy)need(JSON.stringify(summary)===JSON.stringify(governanceSummary(state,history)),'governance history mismatch');
 }
 return mapping;
}
module.exports={adapter,values,governanceSummary,encode,decode,forKind,kindFor,sha,resource,isResource,binding,normalize,bind,specs,generation,project,collect,checkPage};
