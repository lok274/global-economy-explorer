const assert=require('node:assert/strict');

module.exports=async function testBenchmark(){
 const {benchmark,cycle,signals,validateIndex,validateYear,countries,individual,indicators,growth,inflation}=await import('../review/benchmark-model.js');
 const {startYear,mountBenchmark,openAnnual}=await import('../review/benchmark.js');
 const {RD_INDICATOR}=await import('../review/rd-supplement.js');
 const keys={schema:1,version:'a'.repeat(64),uis:'b'.repeat(64)};
 const vector=()=>countries.map(()=>null);
 const annual=year=>({...keys,year,values:Object.fromEntries(indicators.map(k=>[k,vector()])),supplements:{}});
 const write=(d,k,code,n)=>{d.values[k][countries.indexOf(code)]=n};
 const d=annual(1961);
 const index={...keys,economies:countries,indicators,first:1960,last:1961,years:{},growth:{},inflation:{}};
 const flows=[['HKG',2,1],['CAN',0,3],['FIN',2,3],['SGP',-1,1],['JPN',1,3],['USA',null,3],['EUU',9,9]];
 const previous=annual(1960);
 for(const [c,x,z] of flows){
  write(d,growth,c,x);write(d,inflation,c,z);
  write(previous,growth,c,1);write(previous,inflation,c,2);
 }
 write(d,RD_INDICATOR,'CAN',1.2);d.supplements.CAN='provisional';
 for(const a of [previous,d]){
  index.years[a.year]=indicators.map(k=>individual.filter(c=>a.values[k][countries.indexOf(c)]!==null).length);
  index.growth[a.year]=a.values[growth];
  index.inflation[a.year]=a.values[inflation];
 }
 const ref={...keys,last:1961};
 assert.equal(validateIndex(index,ref),index);
 assert.equal(validateYear(d,index,1961),d);
 for(const bad of [{years:{...index.years,1962:[]}},{uis:'none'},{version:'x'},{schema:0},{economies:[...countries].reverse()},{indicators:[]},{last:1962}]){
  assert.throws(()=>validateIndex({...index,...bad},ref));
 }
 for(const bad of [{year:1960},{uis:'none'},{supplements:{CAN:'unknown'}},{supplements:{ESP:'provisional'}},
  {values:{...d.values,[inflation]:vector()}},{values:{...d.values,[growth]:d.values[growth].map(v=>v===2?9:v)}}]){
  assert.throws(()=>validateYear({...d,...bad},index,1961));
 }
 assert.deepEqual(flows.map(([c])=>cycle(index,1961,c)),[0,1,2,3,4,5,6]);
 assert.equal(cycle(index,1960,'HKG'),5);
 const global=benchmark(d,growth,'HKG');
 assert.equal(global.members.length,169);
 assert.deepEqual(global.rows.map(x=>[x.code,x.rank,x.percentile]),[
  ['FIN',1,87.5],['HKG',1,87.5],['JPN',3,50],['CAN',4,25],['SGP',5,0]]);
 assert.equal(global.mean,.8);assert.equal(global.median,1);
 assert.deepEqual(benchmark(d,growth,'HKG','region').rows.map(x=>x.code),['HKG','JPN','SGP']);
 assert.deepEqual(benchmark(d,growth,'EUU','region').members,[]);
 assert.deepEqual(benchmark(d,growth,'HKG','peers').members,[]);
 const sparse=benchmark(d,RD_INDICATOR,'HKG');
 assert.deepEqual(sparse.rows,[{code:'CAN',value:1.2,rank:null,percentile:null}]);
 const income='NY.GDP.PCAP.CD',gdp='NY.GDP.MKTP.CD';
 const other=annual(1961);
 for(const c of ['HKG','USA','CAN','FIN','SGP','JPN','GBR','ESP','DEU','FRA','EUU']){
  write(other,gdp,c,c==='ESP'?0:c==='FRA'?1000:100);
  write(other,income,c,c==='DEU'?null:10);
 }
 const peers=benchmark(other,growth,'HKG','peers');
 assert.deepEqual(peers.members,['HKG','CAN','FIN','GBR','JPN','SGP']);
 assert.deepEqual([peers.rows.length,peers.mean,peers.median],[0,null,null]);
 for(const [i,c] of peers.members.entries()){
  write(other,'SL.UEM.TOTL.ZS',c,i);
  write(other,'SP.DYN.LE00.IN',c,i);
 }
 const [advantages,concerns]=signals(other,'HKG','peers');
 assert.equal(advantages[0].k,'SL.UEM.TOTL.ZS');
 assert.equal(concerns[0].k,'SP.DYN.LE00.IN');
 const s={indicator:growth,first:1960,last:1961,economy:'HKG',snapshot:keys.version,uis:keys.uis,
  fetchedAt:'1961-12-31T00:00:00.000Z',updated:'1961-12-24',rows:[{year:1960,value:0},{year:1961,value:3,status:'F'}]};
 assert.equal(startYear(s,true,index),1961);
 assert.equal(startYear(s,false,index),1960);
 assert.equal(startYear({...s,rows:[]},false,index),1961);

 // Exercise the lazy panel against synthetic responses, with no network or document globals.
 const doc={baseURI:'https://example.invalid/app/',createElement(tag){
  return {tag,ownerDocument:doc,children:[],dataset:{},setAttribute(key,value){this[key]=value},
   append(...nodes){this.children.push(...nodes)},replaceChildren(...nodes){this.children=nodes},
   nodes(){return [this,...this.children.flatMap(x=>x.nodes())]}};
 }};
 const root=doc.createElement('div'),get=id=>root.nodes().find(e=>e.id===id);
 const saved=globalThis.fetch;
 try{
  const names=[],ctl=new AbortController();
  let late,corrupt=true;
  globalThis.fetch=async(url,opts)=>{
   assert.equal(opts.credentials,'omit');
   assert.equal(opts.redirect,'error');
   const file=url.pathname.split('/').at(-1);
   names.push(file);
   if(file==='index.json')return Response.json(index);
   if(file==='1960.json')return new Promise(resolve=>late=()=>resolve(Response.json(previous)));
   return Response.json(corrupt?{...d,year:1960}:d);
  };
  await mountBenchmark(root,s,true,ctl.signal);
  assert.deepEqual(names,['index.json','1961.json']);
  assert.ok(get('bench-retry'));assert.ok(!get('bench-ranks'));
  assert.ok(root.nodes().some(e=>String(e.textContent).includes('重新載入整個頁面')));
  corrupt=false;await get('bench-retry').onclick();
  assert.ok(get('bench-cycle'));assert.ok(get('bench-insights'));
  const group=get('bench-group'),date=get('bench-year');
  group.value='region';group.onchange();
  assert.equal(names.length,3);
  const rankCodes=()=>get('bench-ranks').nodes().map(x=>x.dataset.benchCode).filter(Boolean);
  assert.deepEqual(rankCodes(),['HKG','JPN','SGP']);
  date.value='1960';const pending=date.onchange();
  date.value='1961';await date.onchange();late();await pending;
  assert.deepEqual(rankCodes(),['HKG','JPN','SGP']);
  ctl.abort();
 }finally{globalThis.fetch=saved}
 // One document, many subscribers. This transport deliberately lets an aborted
 // request complete late so that the reader must protect the replacement job.
 const shared={baseURI:'https://example.invalid/app/wdi-review.html?economy=HKG'};
 const spec={...s,fetchedAt:'2000-12-31T00:00:00.000Z'};
 const blank={...index,last:2000,years:{},growth:{},inflation:{}};
 for(let y=1960;y<=blank.last;y++){
  blank.years[y]=indicators.map(()=>0);blank.growth[y]=vector();blank.inflation[y]=vector();
 }
 const requests=[],scope=new AbortController(),tick=()=>new Promise(resolve=>setImmediate(resolve));
 const open=(meta=spec,life=scope.signal,initial=life,ownerDocument=shared)=>
  openAnnual({ownerDocument},meta,life,initial);
 let held=false,failure,timer;
 async function exercise(){
  globalThis.fetch=async(url,{signal,credentials,redirect})=>{
   assert.equal(credentials,'omit');assert.equal(redirect,'error');
   const [version,uis,file]=new URL(url).pathname.split('/').slice(-3);
   const id=file.slice(0,-5),payload={...(id==='index'?blank:annual(+id)),version,uis};
   const job={id,signal,payload,url:String(url)};requests.push(job);
   if(failure){const response=failure;failure=null;return response}
   if(held)await new Promise(resolve=>job.finish=resolve);
   return Response.json(payload);
  };
  failure=Response.json({...blank,schema:0});
  await assert.rejects(open());
  held=true;
  const left=new AbortController(),right=new AbortController();
  const first=open(spec,scope.signal,left.signal);
  shared.baseURI='https://example.invalid/app/wdi-review.html?economy=CAN#topic';
  const second=open(spec,scope.signal,right.signal);
  await tick();assert.deepEqual(requests.map(j=>j.id),['index','index']);
  left.abort();await assert.rejects(first);
  assert(!requests[1].signal.aborted);requests[1].finish();
  const reader=await second;right.abort(); // Initial cancellation must not poison subsequent reads.
  const panel=new AbortController(),otherReader=await open(spec,panel.signal);
  const a=otherReader.read(1960),b=reader.read(1960);
  await tick();assert.equal(requests.length,3);
  panel.abort();await assert.rejects(a);
  assert(!requests[2].signal.aborted);requests[2].finish();
  assert.equal((await b).year,1960);
  await assert.rejects(otherReader.read(1960));
  await assert.rejects(reader.read(1960,AbortSignal.abort()));
  for(const invalid of [1959,2001,1961.5,'1960','../index'])await assert.rejects(reader.read(invalid));
  assert.equal(requests.length,3);

  const last=new AbortController(),abandoned=reader.read(1961,last.signal);
  await tick();const stale=requests.at(-1);
  last.abort();const replacement=reader.read(1961);
  await assert.rejects(abandoned);await tick();
  const fresh=requests.at(-1);
  assert(stale.signal.aborted&&!fresh.signal.aborted);
  stale.finish();await tick();
  const join=reader.read(1961);await tick();assert.equal(requests.length,5);
  // A valid but different EU aggregate distinguishes stale from fresh results.
  write(fresh.payload,gdp,'EUU',42);fresh.finish();
  for(const value of await Promise.all([replacement,join,reader.read(1961)])){
   assert.equal(value.values[gdp][countries.indexOf('EUU')],42);
  }
  const peer=await open(),cancel=new AbortController();
  const batch=[reader.read(1962),peer.read(1963),reader.read(1964),peer.read(1965),reader.read(1965)];
  const skipped=peer.read(1966,cancel.signal);
  await tick();assert.equal(requests.length,8);
  cancel.abort();await assert.rejects(skipped);
  held=false;for(const job of requests.slice(5))job.finish();
  assert.deepEqual((await Promise.all(batch)).map(d=>d.year),[1962,1963,1964,1965,1965]);
  assert.deepEqual(requests.slice(5).map(j=>j.id),['1962','1963','1964','1965']);

  for(const response of [new Response(null,{status:404}),new Response('{'),Response.json(annual(1968)),
   new Response(JSON.stringify(annual(1967)).padEnd(1024*1024+1))]){
   failure=response;await assert.rejects(reader.read(1967));
  }
  assert.equal((await peer.read(1967)).year,1967);
  const separate={baseURI:shared.baseURI},at=requests.length;
  const cache=await open(spec,scope.signal,scope.signal,separate);
  for(let y=1960;y<2000;y++)await cache.read(y);
  await cache.read(1960);await cache.read(2000);
  await (await open(spec,scope.signal,scope.signal,separate)).read(1960);
  assert.equal(requests.length-at,42); // Pinned index + 41 distinct years.
  await cache.read(1961);assert.equal(requests.length-at,43); // Least recently used.

  let current=reader,meta=spec;
  for(const change of [{snapshot:'c'.repeat(64)},{uis:'d'.repeat(64)},{uis:'none'},
   {fetchedAt:'2000-12-31T01:00:00.000Z'},{}]){
   if(!Object.keys(change).length)shared.baseURI='https://example.invalid/other/page.html';
   const before=requests.length;
   const cached=current.read(1960);
   meta={...meta,...change};
   const [next]=await Promise.all([open(meta),assert.rejects(cached)]);
   await assert.rejects(current.read(1960));
   const row=await next.read(1960);
   assert.equal(row.version,meta.snapshot);assert.equal(row.uis,meta.uis);
   assert.deepEqual(requests.slice(before).map(j=>j.url),['index','1960'].map(id=>
    new URL('./wdi-benchmarks/'+meta.snapshot+'/'+meta.uis+'/'+id+'.json',shared.baseURI).href));
   current=next;
  }
 }
 try{
  const timeout=new Promise((_,reject)=>timer=setTimeout(()=>reject(Error('Annual reader stalled')),5000));
  await Promise.race([exercise(),timeout]);
 }finally{clearTimeout(timer);scope.abort();globalThis.fetch=saved}
 console.log('Stage 144: same-year ranks, peers, ties, exclusions, cycle groups, sparse data and stale responses passed.');
 console.log('Stage 158: annual reader sharing, independent cancellation, queue, retry, 40-year LRU and snapshot isolation passed.');
};
