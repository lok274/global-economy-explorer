const assert=require('node:assert/strict');

module.exports=async function testRecovery(){
 const {metrics,assess,compareRecovery,distribution}=await import('../review/recovery-model.js');
 const {countries,individual,indicators,growth,inflation}=await import('../review/benchmark-model.js');
 const {mountBenchmark}=await import('../review/benchmark.js');
 const [gdp,perCapita,unemployment,employment]=metrics,c='HKG';
 const keys={version:'a'.repeat(64),uis:'none',schema:1};
 const annual=y=>({...keys,year:y,supplements:{},values:Object.fromEntries(indicators.map(k=>[k,countries.map(()=>null)]))});
 const data=Array.from({length:66},(_,i)=>annual(1960+i)),years=data.slice(-7);
 const set=(series,k,code,values)=>values.forEach((v,i)=>{series[i].values[k][countries.indexOf(code)]=v});
 set(years,gdp,c,[100,80,95,90,100,99,102]);
 set(years,gdp,'CAN',[200,160,170,190,175,170,180]);
 set(years,gdp,'SGP',[100,110,90,100,100,105,108]);
 set(years,gdp,'JPN',[100,100,101,102,100,103,104]);
 set(years,gdp,'FRA',[100,99,null,102,103,105,108]);
 set(years,gdp,'EUU',[200,120,190,200,200,225,213]);
 set(years,perCapita,c,[42,0,45,45,45,46,47]);
 set(years,unemployment,c,[2.83,2.22,4,2.9,2.83,3,2]);
 set(years,unemployment,'VEN',[11.77,11.16,12,10,9,8,8]);
 set(years,employment,c,[50,45,48,47,48,49,49]);
 const r=compareRecovery(years,gdp,c);
 assert.equal(r.members.length,169);assert.equal(r.missing.length,165);
 assert.deepEqual(r.rows.map(p=>[p.code,p.rank]),[['SGP',1],['JPN',2],['CAN',3],['HKG',3]]);
 assert.deepEqual(r.impacted.map(p=>p.code),['CAN','HKG']);
 assert.deepEqual(distribution(years,r.impacted),[{year:2023,codes:[c]},{year:null,codes:['CAN']}]);
 const p=r.own;
 assert.deepEqual([p.onset,p.recovered,p.years,p.second,p.relapse,p.below],[2020,2023,3,2022,2024,false]);
 assert.equal(p.worstYear,2020);assert.equal(p.dropYear,2020);
 assert(Math.abs(p.worst+20)<1e-10);assert(Math.abs(p.drop+20)<1e-10);
 assert.deepEqual(p.points.map(x=>x.value),[100,80,95,90,100,99,102]);
 const [delay,steady,notYet]=r.rows;
 assert.deepEqual([delay.shock,delay.onset,delay.recovered,delay.years],[false,2021,2022,1]);
 assert.deepEqual([steady.onset,steady.recovered,steady.dropYear,steady.worst],[null,null,2023,0]);
 assert.deepEqual([notYet.recovered,notYet.years,notYet.below],[null,null,true]);
 assert.equal(compareRecovery(years,gdp,'EUU').own.rank,undefined);
 assert.equal(compareRecovery(years,gdp,'EUU','region').rows.length,0);
 assert.equal(compareRecovery(years,gdp,c,'region').rows.length,3);
 assert.equal(compareRecovery(years,gdp,c,'peers').members.length,0);
 for(const key of ['NY.GDP.MKTP.CD','NY.GDP.PCAP.CD']){
  for(const [i,code] of [c,'FRA','CAN','JPN','GBR','DEU','SGP'].entries()){
   set(years,key,code,[i+1,8-i,8-i,8-i,8-i,8-i,8-i]);
  }
 }
 const peers=compareRecovery(years,gdp,c,'peers');
 assert.deepEqual(peers.members,[c,'FRA','CAN','JPN','GBR','DEU']);
 assert(!peers.rows.some(x=>x.code==='SGP'));
 const u=compareRecovery(years,unemployment,c);
 assert.deepEqual(u.rows.map(x=>x.rank),[1,1]);assert.equal(u.own.change,-.61);
 assert.deepEqual([u.own.onset,u.own.recovered,u.own.relapse],[2021,2023,2024]);
 assert.equal(u.own.worst,1.17);assert.equal(u.own.drop,1.78);
 const j=compareRecovery(years,employment,c);
 assert.equal(j.own.rank,null);assert.equal(j.own.change,-5);assert.equal(j.own.shock,true);
 assert.equal(assess(years,perCapita,c),null);
 for(const v of [-1,NaN,Infinity,null]){
  const bad=annual(2019);set([bad],gdp,c,[v]);
  assert.equal(assess([bad,years[1]],gdp,c),null);
 }
 for(const v of [-1,101,NaN,null]){
  const bad=annual(2019);set([bad],employment,c,[v]);
  assert.equal(assess([bad,years[1]],employment,c),null);
 }
 for(const bad of [[],[years[0]],[years[0],years[2]],[...years].reverse(),
  [years[0],{...years[1],uis:'other'}],[years[0],{...years[1],version:'other'}]])
  assert.throws(()=>assess(bad,gdp,c));
 assert.throws(()=>assess(years,growth,c));

 // Exercise real disclosure, load and cancellation paths with synthetic annual files.
 const index={...keys,economies:countries,indicators,first:1960,last:2025,years:{},growth:{},inflation:{}};
 for(const d of data){
  index.years[d.year]=indicators.map(k=>individual.filter(code=>d.values[k][countries.indexOf(code)]!==null).length);
  index.growth[d.year]=d.values[growth];index.inflation[d.year]=d.values[inflation];
 }
 const s={indicator:gdp,first:2019,last:2025,economy:c,snapshot:keys.version,uis:keys.uis,
  fetchedAt:'2025-12-31T00:00:00.000Z',updated:'2025-12-24',rows:[]};
 const doc={baseURI:'https://example.invalid/app/',createElementNS(ns,tag){return this.createElement(tag)},
  createElement(tag){return {tag,ownerDocument:doc,children:[],dataset:{},attributes:{},
   setAttribute(k,v){this.attributes[k]=v},
   append(...nodes){if(tag==='select'&&!this.children.length)this.value=nodes[0].value;this.children.push(...nodes)},
   replaceChildren(...nodes){this.children=nodes},
   nodes(){return [this,...this.children.flatMap(x=>x.nodes())]}}}};
 const root=doc.createElement('div'),get=id=>root.nodes().find(x=>x.id===id);
 const text=id=>get(id).nodes().map(x=>x.textContent).join(' ');
 const toggle=async(id,state=true)=>{const d=get(id);d.open=state;await d.ontoggle()};
 const calls=[],ctl=new AbortController(),saved=globalThis.fetch;
 let corrupt=2020,hold,finish,cancel;
 try{
  globalThis.fetch=async(url,options)=>{
   assert.equal(options.credentials,'omit');assert.equal(options.redirect,'error');
   const file=url.pathname.split('/').pop();calls.push(file);
   if(file==='index.json')return Response.json(index);
   const y=parseInt(file,10),d=data[y-1960];
   if(hold===y){
    hold=null;cancel=options.signal;
    return new Promise(resolve=>{finish=()=>resolve(Response.json(d))});
   }
   return Response.json(y===corrupt?{...d,version:'bad'}:d);
  };
  await mountBenchmark(root,s,true,ctl.signal);
  assert.deepEqual(calls,['index.json','2025.json']);assert(!get('rec-metric'));
  await toggle('bench-evolution');
  assert.deepEqual(calls,['index.json','2025.json','2024.json']);
  await toggle('bench-recovery');assert(get('rec-retry'));assert(!get('rec-summary'));
  corrupt=null;await get('rec-retry').onclick();
  assert.match(text('rec-summary'),/2023 年首次恢復/);
  assert.equal(calls.filter(f=>f==='2025.json').length,1);
  assert.equal(calls.filter(f=>f==='2024.json').length,1);
  assert.equal(calls.filter(f=>f==='2020.json').length,2);
  assert.equal(get('rec-annual').nodes().filter(x=>x.tag==='a').length,7);
  assert.equal(get('rec-group').nodes().filter(x=>x.dataset.recCode).length,4);
  assert.match(text('rec-group'),/2021 年轉差 · 2022 年首次恢復/);
  assert.match(text('rec-distribution'),/加拿大/);assert.match(text('rec-results'),/2022 年再次收縮/);
  const before=calls.length,k=get('rec-metric');
  k.value=perCapita;await k.onchange();assert.match(text('rec-summary'),/資料不足/);assert(!get('rec-plot'));
  k.value=employment;await k.onchange();assert.match(text('rec-summary'),/尚未恢復/);
  assert.equal(before,calls.length);
  corrupt=1996;await toggle('rec-crises');assert(get('rec-crises-retry'));
  corrupt=null;await get('rec-crises-retry').onclick();assert.match(text('rec-crises'),/全球金融危機/);
  const covered=calls.length;
  await get('rec-2007').onclick();assert.equal(calls.length,covered);assert.equal(get('rec-last').value,'2013');
  const from=get('rec-first'),to=get('rec-last');
  from.value='2016';from.onchange();await get('rec-run').onclick();
  assert(!get('rec-summary'));assert.equal(calls.length,covered);
  hold=2016;to.value='2025';const late=get('rec-run').onclick();
  await get('rec-2019').onclick();assert(cancel.aborted);finish();await late;
  assert.match(text('rec-summary'),/2019–2025/);
  hold=2016;from.value='2016';const pending=get('rec-run').onclick();
  const group=get('bench-group');group.value='region';group.onchange();
  assert(cancel.aborted);finish();await pending;assert(!get('rec-results'));
  await toggle('bench-recovery');assert.match(text('rec-summary'),/3 \/ 3/);
  await toggle('bench-recovery',false);assert(!get('rec-results'));
 }finally{ctl.abort();globalThis.fetch=saved}
 console.log('Stage 146: shocks, delayed recovery, relapse, rate ties, peers, fixed cohorts, lazy years, retry and cancellation passed.');
};
