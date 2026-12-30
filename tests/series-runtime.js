const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const series=require('../scripts/series-runtime');
const {root,read,RUNTIME_PAGES,reachableModuleGraph}=require('../scripts/site-manifest');
const {runtimeId}=require('../scripts/release-management');
const {isImmutable}=require('../scripts/security-framework');
const {classify}=require('../scripts/security/classification');
const {projectRuntimeFile}=require('../scripts/runtime-scope');
const {join}=require('node:path');
const bytes=p=>fs.readFileSync(join(root,p));
async function load(spec,html,fetch){
 const context=vm.createContext({document:{documentElement:{dataset:{series:html.match(/ data-series="([^"]*)"/)?.[1]}}},
  fetch,crypto:require('node:crypto').webcrypto,AbortSignal,Response,TransformStream,TextDecoder,TextEncoder,DecompressionStream,atob});
 const mod=new vm.SourceTextModule(series.adapter(spec).toString(),{context});
 await mod.link(()=>{throw Error('Unexpected adapter import')});
 await mod.evaluate();
 return JSON.stringify(mod.namespace);
}
async function checkBlocks(){
 const blocks=require('../scripts/series-blocks'),{gzipSync}=require('node:zlib');
 const asset=series.forKind('asset'),reported=asset.find(s=>s.key==='reported'),evidence=asset.find(s=>s.key==='evidence');
 const files=new Map(),store=b=>{const url=series.resource(series.sha(b));files.set(url,b);return url};
 const select=(spec,value)=>series.projectData(spec,value,(s,part)=>store(series.encode(s,part)));
 const reader=p=>files.get(p),fetch=async u=>new Response(reader(u.slice(2)));
 const links=new Map(asset.map(s=>[s.file,series.resource('0'.repeat(64))]));
 const page=(a,b)=>series.bind('<html>','asset',new Map(links).set(reported.file,a).set(evidence.file,b));
 // An oversized single source. Repeating and varying cells, escaped years,
 // actual nulls and revised records must all survive the column encoding.
 const rows=Array.from({length:2100},(_,i)=>({
  id:'obs-'+i,sourceRef:'s',year:2000+i%24,value:i%4?i/100:null,rawValue:i%4?i:null,
  currency:i%2?'HKD':'USD',unit:'million',parent:i?'obs-'+(i-1):null,
  transformation:{factor:0.01,note:'2014 ↔ 2000 \u0001 \\u0001'},citationIds:['b','a'],text:'x'.repeat(4060)
 }));
 const data={REPORTED_OBSERVATIONS:rows};
 assert.throws(()=>series.encode(reported,data),/oversized data/);
 const a=select(reported,data);
 assert.ok(a.urls.length>4&&a.urls.length<=16);
 const continued=select(reported,{REPORTED_OBSERVATIONS:[...rows,{sourceRef:'another',year:2024,value:null}]});
 assert.deepEqual(continued.urls.slice(0,-1),a.urls.slice(0,-1),'unchanged preceding blocks reused');
 const registry={EVIDENCE_REGISTRY:{
  sources:[{id:'s',revision:2},{id:'t',revision:1}],
  citations:[{id:'b',locator:{periodStart:'2024-10-01'},sourceRef:'t'},...rows.map(r=>({id:r.id,sourceRef:'s',detail:'中'.repeat(340)})),{id:'a',sourceRef:'s'}],
  claims:[{id:'scoped',citationIds:['a','b'],economyIds:['HKG','SGP']},{id:'global',economyIds:[]}]
 }};
 const b=select(evidence,registry),html=page(a,b);
 assert.ok(b.urls.length>=2);
 for(const [s,link,value] of [[reported,a,data],[evidence,b,registry]]){
  assert.deepEqual(series.readData(s,link,reader),value);
  assert.equal(await load(s,html,fetch),JSON.stringify(value));
  for(const bad of [link.urls.slice(1),[...link.urls].reverse()]){
   const sorted={...link,urls:bad};
   const body=s===reported?page(sorted,b):page(a,sorted);
   await assert.rejects(()=>load(s,body,fetch),/content mismatch/);
  }
 }
 assert.throws(()=>series.readData(reported,{...a,digest:b.digest},reader),/content mismatch/);
 assert.throws(()=>page(a,b.urls[0]),/mixed/);
 for(const ids of [[a.urls[0],a.urls[0]],Array.from({length:17},(_,i)=>series.resource(i.toString(16).padStart(64,'0')))]){
  assert.throws(()=>page({...a,urls:ids},b),/block list/);
  const broken=html.replace(a.urls.map(p=>p.slice(7,-5)).join('.'),ids.map(p=>p.slice(7,-5)).join('.'));
  await assert.rejects(()=>load(reported,broken,()=>assert.fail('invalid list fetched')),/Series ID|invalid or oversized/i);
 }
 const simple=[JSON.parse('{"__proto__":2024,"year":2024,"revision":"2024"}'),{k:{a:null}},{k:{a:null}}];
 for(const records of [[],simple]){
  const value={REPORTED_OBSERVATIONS:records},link=select(reported,value);
  const copy=series.readData(reported,link,reader).REPORTED_OBSERVATIONS;
  assert.deepEqual(copy,records);
  if(copy.length)assert.notEqual(copy[1].k,copy[2].k);
  assert.equal(await load(reported,page(link,b),fetch),JSON.stringify(value));
 }
 // The gzip boundary and the reconstructed JSON boundary are independent.
 function malicious(text){
  const url=store(Buffer.from(JSON.stringify(['reported-v2',gzipSync(text).toString('base64')])+'\n'));
  return {digest:a.digest,urls:[url]};
 }
 const overflow=malicious(' '.repeat(8388609));
 assert.throws(()=>series.readData(reported,overflow,reader),{code:'ERR_BUFFER_TOO_LARGE'});
 await assert.rejects(()=>load(reported,page(overflow,b),fetch),/Size/);
 for(const group of [
  [['x'],Array(5000).fill(2024),[JSON.stringify('中'.repeat(600))]],
  [['x','x'],[0],['1','2']], [['x'],[0,0],[[['1'],[0,1]]]],
  [['x'],[0],['\u0001']], [['x'],[10000],['1']]
 ]){
  const attack=malicious(JSON.stringify([[group]]));
  assert.throws(()=>series.readData(reported,attack,reader),/Invalid or oversized/);
  await assert.rejects(()=>load(reported,page(attack,b),fetch),/Invalid or oversized/);
 }
 const noncanonical=malicious(JSON.stringify([[[['x'],[0],[' 1']]]]));
 assert.throws(()=>series.readData(reported,noncanonical,reader),/noncanonical/);
 const sample={REPORTED_OBSERVATIONS:[{year:2026,value:'2026中'}]};
 const compact=blocks.pack('reported',sample),size=Buffer.byteLength(JSON.stringify(sample));
 assert.deepEqual(blocks.unpack('reported',compact,size),sample);
 assert.throws(()=>blocks.unpack('reported',compact,size-1),/oversized/);
 const masked=select(reported,{REPORTED_OBSERVATIONS:[{year:2026,value:'gh'+'p_'+'2026'.repeat(9)}]});
 assert.throws(()=>series.readData(reported,masked,reader),/unsafe/);
 console.log('Multi-block browser and server round trips, independent registries, append reuse, strict limits, order and rejected payloads verified.');
}
module.exports=async function checkSeries(){
 await checkBlocks();
 const prepared=series.generation(),seen=new Set();
 assert.equal(prepared.fresh.size,0);
 for(const page of RUNTIME_PAGES){
  const html=read(page.html),links=series.binding(html,page.kind);
  const files=reachableModuleGraph(page.main);
  if(page.stylesheet)files.push(page.stylesheet);
  const original=new Map(files.map(p=>[p,projectRuntimeFile(p,bytes(p),page.kind)]));
  const projected=new Map(original);
  assert.deepEqual(series.project(page.kind,projected,prepared.selected),links);
  const id=runtimeId(projected);
  assert.ok(html.includes('runtime/'+page.kind+'-'+id+'/'));
  const verify=(body,readFile=bytes)=>series.checkPage(body,page.kind,projected,readFile);
  assert.deepEqual(verify(html),links);
  if(page.kind==='governance'){
   // Keep the pinned summary and complete history paired even when the
   // replacement is itself a valid, correctly addressed archive.
   const spec=series.specs.find(s=>s.key==='governance');
   const swapped=structuredClone(series.values(spec));
   swapped.GOVERNANCE_INDEX.events.at(-1).detail+='!';
   const body=series.encode(spec,swapped),url=series.resource(series.sha(body));
   const mixed=series.bind(html,page.kind,new Map(links).set(spec.file,url));
   assert.throws(()=>verify(mixed,p=>p===url?body:bytes(p)),/governance history mismatch/);
   const oldFormat=html.replace(/state-[a-f0-9]{64} overview-/,'summary-');
   assert.throws(()=>verify(oldFormat),/adapter/);
  }
  if(!links.size)continue;
  const attr=html.match(/ data-series="[^"]+"/)[0];
  assert.equal(series.normalize(html).includes(' data-series='),false);
  assert.throws(()=>verify(series.normalize(html)),/adapter/);
  assert.throws(()=>verify(html.replace(attr,attr+attr)),/binding/);
  assert.throws(()=>verify(html.replace(attr,attr.replace(/[0-9a-f]{64}/,'../private'))),/digest/);
  assert.throws(()=>verify(html,()=>Buffer.from('bad')),/digest/);
  for(const s of series.forKind(page.kind)){
   const link=links.get(s.file);seen.add(s.key);
   for(const url of link.urls||[link]){
    assert.ok(isImmutable(url)&&classify(url)==='public-contract');
    assert.equal(series.resource(series.sha(bytes(url))),url);
   }
   assert.deepEqual(series.readData(s,link,bytes),series.values(s));
   // A data-only replacement, even when the old leaf was in the eager
   // closure, changes the exact data binding and never changes the JS root.
   const changed=new Map(original);
   changed.set(s.file,Buffer.from('changed data fixture'));
   const next=new Map(prepared.selected);
   const other=series.resource('1'.repeat(64));
   next.set(s.key,link.urls?{...link,urls:[other]}:other);
   const nextLinks=series.project(page.kind,changed,next);
   assert.equal(runtimeId(changed),id);
   assert.equal([...nextLinks].filter(([f,p])=>JSON.stringify(links.get(f))!==JSON.stringify(p)).length,1);
   const nextHtml=series.bind(html,page.kind,nextLinks);
   assert.notEqual(nextHtml,html);
   assert.equal(series.normalize(nextHtml),series.normalize(html));
   assert.deepEqual(series.binding(nextHtml,page.kind),nextLinks);
  }
 }
 assert.equal(seen.size,series.specs.length);
 assert.equal(classify('series/latest.json'),'unclassified');
 assert.ok(!series.forKind('review').some(s=>['evidence','reported','hk'].includes(s.key)));
 assert.deepEqual(series.forKind('governance').find(s=>s.key==='overview').fields,['GOVERNANCE_SUMMARY']);
 assert.deepEqual(series.forKind('governance').find(s=>s.key==='state').fields,['PUBLICATION_MAPPINGS','PUBLICATION_STATE']);
 // Read real records through the exact generated browser adapter. An older
 // HTML version must remain self-contained even after a subsequent release.
 const spec=series.specs.find(s=>s.key==='reported'),html=read('index.html');
 const links=series.binding(html,'asset'),link=links.get(spec.file),url=link.urls[0],old=series.values(spec);
 const next=structuredClone(old);next.REPORTED_OBSERVATIONS.at(-1).value+=1;
 const responses=new Map(link.urls.map(p=>[p,bytes(p)]));
 const select=(s,part)=>{
  const body=series.encode(s,part),p=series.resource(series.sha(body));responses.set(p,body);return p;
 };
 const nextLink=series.projectData(spec,next,select);
 assert.notDeepEqual(link,nextLink);
 const changed=series.bind(html,'asset',new Map(links).set(spec.file,nextLink));
 const payload=responses.get(nextLink.urls.at(-1));
 const reader=async u=>new Response(responses.get(u.slice(2)));
 assert.equal(await load(spec,changed,reader),JSON.stringify(next));
 assert.equal(await load(spec,html,reader),JSON.stringify(old));
 await assert.rejects(()=>load(spec,html,async()=>new Response(payload)),/Digest/);
 await assert.rejects(()=>load(spec,html,async()=>new Response(null,{status:404})),/unavailable/);
 await assert.rejects(()=>load(spec,html,async()=>new Response(Buffer.alloc(4*1024*1024+1))),/Size/);
 const wrong=series.bind(html,'asset',new Map(links).set(spec.file,{...link,urls:[links.get('data/catalog.js')]}));
 await assert.rejects(()=>load(spec,wrong,async u=>new Response(bytes(u.slice(2)))),/Slot/);
 assert.throws(()=>series.decode(url,bytes(url),'catalog'),/slot/);
 const secret=series.encode(spec,{REPORTED_OBSERVATIONS:['gh'+'p_'+'a'.repeat(38)]});
 assert.throws(()=>series.decode(series.resource(series.sha(secret)),secret,spec.key),/unsafe/);
 console.log('Immutable series: '+seen.size+' slots; stable JS roots, exact old/new browser replay, digest, bounds, separation, decoded scans and rejection paths verified.');
};
if(require.main===module)module.exports().catch(e=>{console.error(e);process.exitCode=1});
