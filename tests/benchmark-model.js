const assert=require('node:assert/strict');

module.exports=async function testBenchmark(){
 const {benchmark,cycle,signals,validateIndex,validateYear,countries,individual,indicators,growth,inflation}=await import('../review/benchmark-model.js');
 const {startYear,mountBenchmark}=await import('../review/benchmark.js');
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
 console.log('Stage 144: same-year ranks, peers, ties, exclusions, cycle groups, sparse data and stale responses passed.');
};
