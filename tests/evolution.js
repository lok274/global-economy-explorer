const assert=require('node:assert/strict');

module.exports=async function testEvolution(){
 const {evolution,history,transitions,standing}=await import('../review/evolution-model.js');
 const {gapRows,gapChange}=await import('../review/economic-gap.js');
 const {mountBenchmark}=await import('../review/benchmark.js');
 const {countries,individual,indicators,growth,inflation}=await import('../review/benchmark-model.js');
 const {RD_INDICATOR:rd}=await import('../review/rd-supplement.js');
 const keys={version:'a'.repeat(64),uis:'b'.repeat(64),schema:1};
 const blank=()=>countries.map(()=>null),year=y=>({...keys,year:y,supplements:{},values:Object.fromEntries(indicators.map(k=>[k,blank()]))});
 const put=(d,k,code,v)=>{d.values[k][countries.indexOf(code)]=v};
 const codes=['HKG','CAN','USA','SGP','JPN','FIN','FRA','GBR','EUU'];
 const write=(d,k,values)=>values.forEach((v,i)=>put(d,k,codes[i],v));
 const c='HKG',g=growth,a=year(1960),b=year(1963),m=year(1961),z=year(1962);
 write(a,g,[0,-2,4,0,3,null,9,1,10]);write(b,g,[2,3,1,5,2,8,null,1,11]);
 write(m,g,[1,null,2,1,1,1,3,2,6]);write(z,g,[2,0,2,1,3,4,5,2,2]);
 const r=evolution(a,b,g,c,'global');
 assert.equal(r.members.length,169);assert.equal(r.common.length,6);
 assert.deepEqual(r.up.sort(),['GBR','USA']);assert.deepEqual(r.down,['CAN']);
 assert.deepEqual(r.ties.sort(),['JPN','SGP']);
 assert.deepEqual([r.before.rank,r.after.rank],[4,3]);
 assert.deepEqual([r.before.gap,r.after.gap],[-.5,0]);
 assert.deepEqual([r.before.percentile,r.after.percentile],[30,50]);
 assert.equal(evolution(a,b,g,'EUU','global').before,null);
 assert.equal(evolution(a,b,g,'FRA','global').after,null);
 assert.equal(evolution(a,b,g,c,'region').common.length,3);
 assert.deepEqual(evolution(a,b,g,c,'peers').members,[]);
 assert.throws(()=>evolution(b,a,g,c,'global'));
 for(const bad of [{version:'x'},{uis:'none'},{year:a.year}])assert.throws(()=>evolution(a,{...b,...bad},g,c,'global'));
 // Only the end year determines peers. An unavailable member is not replaced.
 for(const k of ['NY.GDP.PCAP.CD','NY.GDP.MKTP.CD']){
  write(a,k,[2,2,2,2,2,200,2,2,2]);write(b,k,[1,2,3,4,5,6,7,8,1]);
 }
 const peer=evolution(a,b,g,c,'peers');
 assert.deepEqual(peer.members,codes.slice(0,6));assert.equal(peer.common.length,5);
 const locked=history([a,m,z,b],g,c,r.common,false);
 assert.deepEqual(locked.rows.map(x=>x.point?.rank),[4,undefined,2,3]);
 const full=history([a,m,z,b],g,c,r.common,true);
 assert.equal(full.members.length,5);assert.ok(!full.members.includes('CAN'));
 assert(full.rows.every(row=>row.point));
 assert(!history([a,m,z,b],g,c,['HKG','CAN'],true).rows.some(x=>x.point));
 const life='SP.DYN.LE00.IN',jobs='SL.UEM.TOTL.ZS';
 for(const k of [life,jobs]){
  write(a,k,[1,2,3,4,5,6]);write(b,k,[5,1,2,3,4,null]);
 }
 // Equal decimal gaps must survive cancellation, without rounding away a real change.
 const series=(economy,values,indicator=jobs)=>({economy,indicator,first:2024,last:2025,
  rows:values.map((value,i)=>({year:2024+i,value}))});
 const ref=series('CHN',[4.59,4.615]),isl=series('ISL',[3.6,3.625]);
 const equal=gapChange(gapRows(ref,isl,'%'),2024,2025);
 assert.equal(equal.change,0);assert.equal(equal.direction,'不變');
 assert.equal(gapChange(gapRows(ref,series('ISL',[3.6,3.625000001]),'%'),2024,2025).direction,'收窄');
 const relative=gapRows(series('CHN',[1e14,1e14]),series('ISL',[1e14,1e14+100]),'人','relative');
 assert.equal(gapChange(relative,2024,2025).direction,'擴大');
 const restricted=['SI.POV.NAHC','SI.POV.GINI'];
 for(const k of restricted){
  assert.throws(()=>gapRows(series('COL',[36.6,34.6],k),series('PER',[27.5,29],k),'%'));
  write(a,k,[36.6,27.5]);write(b,k,[34.6,29]);
  const result=evolution(a,b,k,c,'global');
  for(const point of [result.before,result.after]){
   assert.equal(point.rank,1);assert.equal(point.median,null);assert.equal(point.gap,null);
  }
 }
 const t=transitions(a,b,c,'global');
 assert.deepEqual(t,[{k:life,n:5,from:0,to:100},{k:jobs,n:5,from:100,to:0}]);
 assert.equal(transitions(a,b,'EUU','global').length,0);
 put(b,life,'USA',null);assert.equal(transitions(a,b,c,'global').length,1);
 assert.deepEqual([[75,75],[74,75],[75,26],[25,25],[26,25],[25,26],[30,30]].map(pair=>standing(...pair)),
  ['持續優勢','新進優勢','優勢減弱','持續偏低','轉入偏低','回到中段','維持中段']);
 write(a,rd,[2]);write(b,rd,[3,4]);b.supplements.HKG='provisional';
 assert.equal(evolution(a,b,rd,c,'global').before,null);
 const index={...keys,economies:countries,indicators,first:1960,last:1963,years:{},growth:{},inflation:{}};
 const data=[a,m,z,b];
 for(const d of data){
  index.years[d.year]=indicators.map(k=>individual.filter(code=>d.values[k][countries.indexOf(code)]!==null).length);
  index.growth[d.year]=d.values[g];index.inflation[d.year]=d.values[inflation];
 }
 const s={indicator:g,first:1960,last:1963,economy:c,snapshot:keys.version,uis:keys.uis,
  fetchedAt:'1963-12-31T00:00:00.000Z',updated:'1963-12-24',rows:[]};
 const doc={baseURI:'https://example.invalid/app/',createElementNS(ns,tag){return this.createElement(tag)},
  createElement(tag){return {tag,ownerDocument:doc,children:[],dataset:{},attributes:{},
   get firstChild(){return this.children[0]},setAttribute(k,v){this.attributes[k]=v},
   append(...nodes){if(tag==='select'&&!this.children.length)this.value=nodes[0].value;this.children.push(...nodes)},replaceChildren(...nodes){this.children=nodes},
   nodes(){return [this,...this.children.flatMap(x=>x.nodes())]}}}};
 const root=doc.createElement('div'),get=id=>root.nodes().find(x=>x.id===id);
 const text=id=>get(id).nodes().map(x=>x.textContent).join(' ');
 const toggle=async(id,state=true)=>{const d=get(id);d.open=state;await d.ontoggle()};
 const calls=[],controller=new AbortController(),saved=globalThis.fetch;
 let corrupt=1962,hold,finish,cancel;
 try{
  globalThis.fetch=async(url,opts)=>{
   const file=url.pathname.split('/').pop();calls.push(file);
   if(file==='index.json')return Response.json(index);
   const y=parseInt(file,10),d=data[y-1960];
   if(hold===y){
    hold=null;cancel=opts.signal;
    return new Promise(resolve=>{finish=()=>resolve(Response.json(d))});
   }
   return Response.json(y===corrupt?{...d,version:'bad'}:d);
  };
  await mountBenchmark(root,s,true,controller.signal);
  assert.deepEqual(calls,['index.json','1963.json']);assert(!get('evo-start'));
  await toggle('bench-evolution');assert(get('evo-retry'));
  corrupt=null;await get('evo-retry').onclick();
  assert.equal(get('evo-start').value,'1962');
  assert.ok(get('evo-5').disabled);assert.ok(!get('evo-3').disabled);
  const at=calls.length;await get('evo-3').onclick();
  assert.deepEqual(calls.slice(at),['1960.json']);assert.match(text('evo-results'),/第 4 名 → 第 3 名/);
  assert.match(text('evo-crossings'),/超越 2 地 · 被超越 1 地 · 並列變動 2 地/);
  assert(!text('evo-values').includes('WDI'));await toggle('evo-values');
  assert.equal(get('evo-values').nodes().filter(x=>x.tag==='a').length,12);
  corrupt=1961;await toggle('evo-trend');assert(get('evo-trend-retry'));
  corrupt=null;await get('evo-trend-retry').onclick();
  const marks=()=>get('evo-trend').nodes().filter(x=>x.tag==='circle');
  assert.equal(marks().length,3);
  assert.equal(get('evo-trend').nodes().filter(x=>x.attributes.class==='query-trend').length,1);
  const sample=get('evo-sample'),field=get('evo-field'),prior=calls.length;
  sample.value='full';sample.onchange();assert.equal(marks().length,4);
  for(const key of ['gap','percentile','rank']){field.value=key;field.onchange();assert.equal(marks().length,4)}
  assert.equal(calls.length,prior);
  // Reopen warm controls without a fetch. Force a cold directory for the
  // transport cancellation cases below so they still exercise real requests.
  await get('evo-1').onclick();await get('evo-3').onclick();await toggle('evo-trend');
  assert.equal(calls.length,prior);
  doc.baseURI='https://example.invalid/cold/';
  await mountBenchmark(root,s,true,controller.signal);
  corrupt=1962;await toggle('bench-evolution');assert(get('evo-retry'));
  corrupt=null;
  hold=1962;const stale=get('evo-1').onclick();await get('evo-3').onclick();assert(cancel.aborted);
  finish();await stale;assert.match(text('evo-results'),/第 4 名 → 第 3 名/);
  hold=1961;cancel=null;const pending=toggle('evo-trend');assert(cancel&&!cancel.aborted);
  await toggle('evo-trend',false);
  assert(cancel.aborted);finish();await pending;
  hold=1962;cancel=null;const change=get('evo-1').onclick();assert(cancel&&!cancel.aborted);
  const indicator=get('bench-indicator');
  indicator.value=rd;indicator.onchange();assert(cancel.aborted);finish();await change;assert(!get('evo-results'));
  await toggle('bench-evolution');await get('evo-3').onclick();
  assert.match(text('evo-results'),/少於兩地/);assert(!get('evo-trend'));
  await toggle('evo-values');const links=get('evo-values').nodes().filter(x=>x.tag==='a');
  assert.match(links[0].href,/worldbank/);assert.match(links[1].href,/wdi-supplements/);
  await toggle('bench-evolution',false);assert(!get('evo-start'));
  for(const k of restricted){
   indicator.value=k;indicator.onchange();
   assert(root.nodes().some(x=>String(x.textContent).includes('不計跨地差值')));
   assert(!root.nodes().some(x=>String(x.textContent).includes('本地減中位數')));
   assert.equal(get('bench-ranks').nodes().filter(x=>x.dataset.benchCode).length,2);
   await toggle('bench-evolution');await get('evo-3').onclick();
   assert.match(text('evo-results'),/本地原值 36.6 → 34.6 .*（-2 /);
   assert.doesNotMatch(text('evo-results'),/中位數|絕對差距|超越/);
   await toggle('evo-trend');
   assert.deepEqual(get('evo-field').children.map(x=>x.value),['rank','percentile']);
   assert.doesNotMatch(text('evo-trend'),/差距/);
  }
  await mountBenchmark(root,{...s,economy:'EUU'},true,controller.signal);
  assert.match(text('bench-evolution'),/歐盟/);assert(!get('evo-start'));
  const date=get('bench-year');date.value='1960';await date.onchange();
  await mountBenchmark(root,{...s,last:1960},true,controller.signal);
  assert.match(text('bench-evolution'),/首年/);
 }finally{controller.abort();globalThis.fetch=saved}
 console.log('Stage 145: fixed endpoints, peers, ties, changes in standing, yearly gaps, source links, lazy loading, retries and stale responses passed.');
};
