const assert=require('node:assert/strict');
const {mkdtemp,rm,readFile,writeFile}=require('node:fs/promises');
const os=require('node:os'),path=require('node:path');

(async()=>{
 const {collect,collectIndicator,refresh,verifyCache,isRefreshWeek}=await import('../scripts/wdi-snapshots/collect.js');
 const {createSnapshotReader,readSnapshot}=await import('../review/snapshot-transport.js');
 const {mapMarkerGroups}=await import('../review/map-marker-groups.js');
 const {LOCATIONS}=await import('../review/economy-map-data.js');
 const {project}=await import('../review/economy-map-model.js');
 const {querySpec,statusLabel}=await import('../review/simple-query.js');
 const {ECONOMIES}=await import('../review/simple-query.js');
 const {RESEARCH_PROFILES,profileHref}=await import('../review/profile-route.js');
 const {researchRepository}=await import('../data/repository.js');
 const {GROUP_BY_INDICATOR}=await import('../review/wdi-snapshot.js');
 const {pagesInventory,smokePages}=await import('../scripts/wdi-snapshots/pages.js');
 const {writeBenchmarks}=await import('../scripts/wdi-snapshots/benchmarks.js');
 const {writeLandArea}=await import('../scripts/wdi-snapshots/land-area.js');
 const now=()=>new Date('2026-12-24T10:00:00.000Z'),updated='2026-12-16',GDP='NY.GDP.MKTP.KD.ZG';
 const when=date=>isRefreshWeek(new Date(date+'T05:30:00Z'));
 assert.equal(when('2025-12-29'),!when('2026-01-05'));
 assert.equal(when('2025-12-29'),when('2026-01-12'));
 assert.equal(when('2026-01-05'),when('2026-01-19'));
 assert.deepEqual([...RESEARCH_PROFILES],researchRepository.catalog.listEconomies().map(row=>row.id).sort());
 for(const code of Object.keys(ECONOMIES)){
  assert.equal(profileHref(code),(researchRepository.catalog.getEconomy(code)?'./index.html':'./wdi-review.html')+'?profile='+code);
 }

 function source({transient=0,outage=false,duplicate=false,value=0,nextRevision=false,revision=updated,filter}={}){
  let metadata=0;
  return async url=>{
   const p=new URL(url);
   assert.equal(p.origin,'https://api.worldbank.org');
   if(p.pathname==='/v2/source/2'){
    metadata++;
    return Response.json([{},[{id:'2',lastupdated:nextRevision&&metadata>1?'2026-12-17':revision}]]);
   }
   if(transient-- > 0)return new Response('',{status:429,headers:{'Retry-After':'1'}});
   if(outage)return new Response('',{status:503});
   const code=p.pathname.split('/').at(-1);
   assert.equal(p.searchParams.get('date'),'1960:2026');
   assert.equal(p.searchParams.get('footnote'),'y');
   const row=(country,year,v,status='',footnote='')=>({countryiso3code:country,date:String(year),indicator:{id:code},value:v,obs_status:status,footnote});
   const rows=[row('HKG',1960,-1),row('HKG',2024,value),row('HKG',2025,2,'F','World Bank source note'),row('USA',2025,null),row('EUU',2025,5)];
   if(code==='AG.LND.TOTL.K2')rows.push(row('USA',2024,77));
   if(duplicate)rows.push(rows[0]);
   const result=filter?filter(code,rows):rows;
   return Response.json([{sourceid:'2',page:1,pages:1,total:result.length,lastupdated:revision},result]);
  };
 }
 // A permanent failure must interrupt both another download and a retry wait.
 // Hold the first response until the other two workers are in those states.
 const {setImmediate:turn}=require('node:timers/promises');
 const stopped=[],requestsBeforeStop=[];
 const hold=async(label,signal)=>{
  try{await turn(undefined,{signal})}
  catch(error){assert.equal(error.name,'AbortError');stopped.push(label);throw error}
  throw Error('Worker was not cancelled');
 };
 await assert.rejects(()=>collect({now,fetcher:async(url,{signal})=>{
  requestsBeforeStop.push(url);
  switch(requestsBeforeStop.length){
   case 1:return source()(url);
   case 2:await turn();return new Response('',{status:403});
   case 3:return new Response('',{status:503});
   case 4:return hold('download',signal);
   default:throw Error('Unexpected request');
  }
 },pause:(ms,_,{signal})=>{
  assert.equal(ms,1000);
  return hold('backoff',signal);
 }}),/WDI HTTP 403/);
 assert.deepEqual(stopped.sort(),['backoff','download']);
 assert.equal(requestsBeforeStop.length,4);
 // A malformed payload cannot become valid through a transport retry.
 for(const [response,reason] of [
  [Response.json([{},[{id:2,lastupdated:updated},{id:2,lastupdated:updated}]]),/ambiguous/],
  [new Response(Uint8Array.of(255)),{code:'ERR_ENCODING_INVALID_ENCODED_DATA'}],
  [new Response('{'),/JSON/],
  [new Response('',{status:429,headers:{'Retry-After':'61'}}),/longer retry window/]
 ]){
  let calls=0;
  await assert.rejects(()=>collect({now,fetcher:async()=>{calls++;return response},pause:async()=>assert.fail('unexpected retry')}),reason);
  assert.equal(calls,1);
 }
 const retryDelays=[];
 let attempts503=0;
 await assert.rejects(()=>collect({now,fetcher:async()=>{attempts503++;return new Response('',{status:503})},
  pause:async delay=>retryDelays.push(delay)}),/WDI HTTP 503/);
 assert.equal(attempts503,3);
 assert.deepEqual(retryDelays,[1000,2000]);
 const dir=await mkdtemp(path.join(os.tmpdir(),'wdi-snapshot-test-'));
 try{
  const a=path.join(dir,'wdi-snapshots'),b=path.join(dir,'b'),c=path.join(dir,'c'),bad=path.join(dir,'failed');
  const delays=[];
  const first=await refresh(a,null,{now,fetcher:source({transient:1}),pause:async delay=>{delays.push(delay)}});
  assert.deepEqual(delays,[1000]);
  assert.equal(first.economies*first.indicators,19040);
  assert.deepEqual(await verifyCache(a),first);
  await writeLandArea(a,first,dir);
  const land=JSON.parse(await readFile(path.join(dir,'wdi-land-area.json'),'utf8'));
  assert.equal(land.version,first.version);
  assert.deepEqual(land.economies,Object.keys(LOCATIONS).sort());
  assert.deepEqual(Object.keys(land.years),['2024']);
  assert.equal(land.years[2024][land.economies.indexOf('HKG')],0);
  assert.equal(land.years[2024][land.economies.indexOf('USA')],77);
  assert.equal(land.years[2024][land.economies.indexOf('JPN')],null);
  const layer=path.join(dir,'wdi-land-area.json');
  const before=await pagesInventory(dir);
  assert.equal(before.pagesFiles,Object.keys(ECONOMIES).length*new Set(GROUP_BY_INDICATOR.values()).size+3);
  const mode=JSON.stringify({mode:'snapshot',...first})+'\n';
  await writeFile(path.join(dir,'wdi-source.json'),mode);
  const annualBytes=await writeBenchmarks(a,first,dir);
  assert.deepEqual(await pagesInventory(dir),{pagesFiles:before.pagesFiles+first.last-first.first+3,pagesBytes:before.pagesBytes+Buffer.byteLength(mode)+annualBytes});
  assert.deepEqual(await smokePages(dir,first,false),{checkedYear:2024,populationChecked:false});
  await assert.rejects(()=>smokePages(dir,first,true),/population-source/);
  await writeFile(layer,JSON.stringify({...land,years:{}}));
  await assert.rejects(()=>smokePages(dir,first,false),/land layer/);
  await writeLandArea(a,first,dir);
  const root='https://example.org/project/';
  const requests=[];
  const read=createSnapshotReader(root,async url=>{
   assert.ok(url.startsWith(root));requests.push(url);
   if(url.endsWith('/wdi-source.json'))return Response.json({mode:'snapshot',...first});
   return new Response(await readFile(path.join(a,url.split('/wdi-snapshots/')[1])));
  });
  const spec=(economy,indicator,from=2023,to=2026)=>querySpec({economy,indicator,from,to},now());
  // replaceState updates the visible economy without repinning the snapshot.
  const visited=[];
  const routeRead=async url=>{
   visited.push(url);
   if(url.endsWith('/wdi-source.json'))return Response.json({mode:'snapshot',...first});
   return new Response(await readFile(path.join(a,url.split('/wdi-snapshots/')[1])));
  };
  for(const code of ['HKG','USA','HKG']){
   const base=root+'wdi-review.html?economy='+code+'#map';
   const r=await readSnapshot(spec(code,GDP),{base,now,fetcher:routeRead});
   assert.equal(r.economy,code);
  }
  assert.deepEqual(visited,[root+'wdi-source.json',...['HKG','USA'].map(c=>root+'wdi-snapshots/'+first.version+'/'+c+'/0.json')]);
  await readSnapshot(spec('HKG',GDP),{base:root+'other/wdi-review.html',now,fetcher:routeRead});
  assert.equal(visited.length,5);
  assert.equal(visited[3],root+'other/wdi-source.json');
  const [hk,pop]=await Promise.all([read(spec('HKG',GDP),now),read(spec('HKG','SP.POP.TOTL'),now)]);
  assert.equal(requests.length,2,'one mode request and one common shard for the three overview measures');
  assert.equal(hk.rows[0].returned,false);
  assert.equal(hk.rows[1].value,0);
  assert.equal(hk.rows[2].status,'F');
  assert.equal(hk.rows[2].footnote,'World Bank source note');
  assert.equal(pop.snapshot,hk.snapshot);
  assert.equal(hk.fetchedAt,first.fetchedAt);
  assert.equal((await read(spec('USA',GDP),now)).rows[2].returned,true);
  assert.equal((await read(spec('USA',GDP),now)).rows[2].value,null);
  const uncovered=(await read(querySpec({economy:'EUU',indicator:GDP,from:2025,to:2027},new Date('2027-01-01')),now)).rows.at(-1);
  assert.equal(statusLabel(uncovered),'快照尚未收錄此年份');
  assert.equal((await read(spec('JPN',GDP),now)).rows.every(row=>!row.returned),true);
  await read(spec('HKG','SL.UEM.TOTL.ZS'),now);
  assert.ok(requests.some(url=>url.endsWith('/HKG/'+GROUP_BY_INDICATOR.get('SL.UEM.TOTL.ZS')+'.json')));
  const unavailable=[];
  const offline=createSnapshotReader(root,async url=>{
   unavailable.push(url);
   return url.endsWith('/wdi-source.json')?Response.json({mode:'snapshot',...first}):new Response('',{status:503});
  },{pause:async()=>{}});
  await assert.rejects(()=>offline(spec('USA',GDP),now),/HTTP 503/);
  assert.equal(unavailable.length,3);assert.ok(unavailable.every(url=>url.startsWith(root)));

  const attempts=new Map(),inFlight=new Map(),pauses=[];
  const shardFiles=new Map(await Promise.all(['HKG','USA','CAN'].map(async code=>{
   const file=`${first.version}/${code}/${GROUP_BY_INDICATOR.get(GDP)}.json`;
   return [file,await readFile(path.join(a,file))];
  })));
  const flush=()=>new Promise(resolve=>setImmediate(resolve));
  let highWater=0;
  const batched=createSnapshotReader(root,async url=>{
   if(url.endsWith('/wdi-source.json'))return Response.json({mode:'snapshot',...first});
   const file=url.split('/wdi-snapshots/')[1],code=file.split('/')[1];
   attempts.set(code,(attempts.get(code)||0)+1);
   const status=await new Promise(resolve=>{inFlight.set(code,resolve);highWater=Math.max(highWater,inFlight.size)});
   inFlight.delete(code);
   if(status===504)return new Response('',{status});
   assert.ok(shardFiles.has(file));
   return new Response(shardFiles.get(file));
  },{pause:async ms=>pauses.push(ms)});
  const cancelled=new AbortController();
  const work=['HKG','USA','CAN'].map(code=>batched(spec(code,GDP),now));
  const sameShard=batched(spec('HKG','SP.POP.TOTL'),now);
  const stale=assert.rejects(batched(spec('JPN',GDP),now,cancelled.signal),{name:'AbortError'});
  await flush();
  assert.deepEqual([...inFlight.keys()],['HKG','USA']);
  cancelled.abort();await stale;
  inFlight.get('USA')(504);
  await flush();
  assert.deepEqual([...inFlight.keys()],['HKG','CAN']);
  inFlight.get('CAN')(200);inFlight.get('HKG')(200);
  await flush();
  assert.deepEqual([...inFlight.keys()],['USA']);
  inFlight.get('USA')(200);
  await Promise.all([...work,sameShard]);
  assert.equal(highWater,2);
  assert.deepEqual([...attempts],[['HKG',1],['USA',2],['CAN',1]]);
  assert.deepEqual(pauses,[1000]);

  await assert.rejects(()=>refresh(b,a,{now,fetcher:source({outage:true}),pause:async()=>{}}),/503/);
  await assert.rejects(()=>verifyCache(b),/ENOENT/);
  assert.deepEqual(await verifyCache(a),first);
  await assert.rejects(()=>refresh(bad,a,{now,fetcher:source({nextRevision:true})}),/updated during/);
  await assert.rejects(()=>refresh(bad,a,{now,fetcher:source({duplicate:true})}),/duplicate observation/);
  await assert.rejects(()=>collectIndicator(GDP,2026,updated,{fetcher:async()=>Response.json([{sourceid:'2',lastupdated:updated,page:1,pages:2,total:4001},[]])}),/pagination/);
  const empty=async()=>Response.json([{page:0,pages:0,total:0,sourceid:null,lastupdated:null},null]);
  await assert.rejects(()=>collectIndicator(GDP,2026,updated,{fetcher:empty}),/empty WDI/);
  const rejectRefresh=async(options,reason,clock=now)=>{
   const requests=[],fetch=source(options);
   await assert.rejects(()=>refresh(bad,a,{now:clock,concurrency:1,fetcher:url=>{requests.push(new URL(url).pathname);return fetch(url)}}),reason);
   await assert.rejects(()=>readFile(path.join(bad,'latest.json')),/ENOENT/);
   await assert.rejects(()=>readFile(path.join(bad+'.partial','latest.json')),/ENOENT/);
   return requests;
  };
  await rejectRefresh({filter:(code,rows)=>code===GDP?rows.slice(2):rows},/no usable WDI/); // F, null, aggregate
  const fewerRows=await rejectRefresh({filter:(code,rows)=>code===GDP?rows.slice(1):rows},/coverage regressed/); // half the points
  assert.equal(fewerRows.at(-1),'/v2/country/all/indicator/'+GDP);
  const fewerPeers=await rejectRefresh({filter:(code,rows)=>code==='AG.LND.TOTL.K2'?rows.filter(r=>r.countryiso3code!=='USA'):rows},/coverage regressed/);
  assert.equal(fewerPeers.at(-1),'/v2/country/all/indicator/AG.LND.TOTL.K2');
  await rejectRefresh({filter:(code,rows)=>code==='AG.LND.TOTL.K2'?[rows[0]]:rows},/no usable WDI/); // negative area
  assert.deepEqual(await rejectRefresh({},/date regressed/,()=>new Date('2026-12-24T17:59:59+08:00')),[]);
  assert.deepEqual(await rejectRefresh({revision:'2026-12-15'},/date regressed/),['/v2/source/2']);
  assert.deepEqual(await rejectRefresh({revision:'2026-12-25'},/exceeds retrieval date/),['/v2/source/2']);
  assert.deepEqual(await verifyCache(a,{forRelease:true}),first);
  const unchanged=await refresh(path.join(dir,'same'),a,{now:()=>new Date('2026-12-24T18:00:00+08:00'),fetcher:source()});
  assert.deepEqual(unchanged,first);
  // An unchanged provider date must still allow corrected observations.
  const next=await refresh(b,a,{now,fetcher:source({value:1})});
  assert.notEqual(next.version,first.version);
  await readFile(path.join(b,first.version,'HKG','0.json'));
  const latest=await refresh(c,b,{now,fetcher:source({value:2})});
  assert.notEqual(latest.version,next.version);
  await readFile(path.join(c,next.version,'HKG','0.json'));
  await assert.rejects(()=>readFile(path.join(c,first.version,'HKG','0.json')),/ENOENT/);
  // An upstream correction in one cell remains legitimate. An empty map cannot be published.
  for(const economy of ['HKG','USA']){
   const file=path.join(b,next.version,economy,GROUP_BY_INDICATOR.get('AG.LND.TOTL.K2')+'.json');
   const shard=JSON.parse(await readFile(file));
   shard.series['AG.LND.TOTL.K2']=[];
   await writeFile(file,JSON.stringify(shard));
  }
  await assert.rejects(()=>writeLandArea(b,next,dir),/no usable observations/);
  const shard=path.join(c,latest.version,'HKG','0.json');
  const tampered=JSON.parse(await readFile(shard,'utf8'));tampered.series[GDP][0][1]=42;
  await writeFile(shard,JSON.stringify(tampered));
  await assert.rejects(()=>verifyCache(c),/bytes mismatch/);
 }finally{await rm(dir,{recursive:true,force:true})}

 const points=new Map(Object.entries(LOCATIONS).map(([id,location])=>[id,{point:project(...location)}]));
 for(const width of [266,336,700]){
  const groups=mapMarkerGroups([...points.keys()],points,width/720,28);
  assert.ok(groups.length<100);
  assert.deepEqual(groups.flatMap(group=>group.members).sort(),[...points.keys()].sort());
  assert.deepEqual(groups,mapMarkerGroups([...points.keys()].reverse(),points,width/720,28));
  for(const [i,a] of groups.entries())for(const b of groups.slice(i+1)){
   const [x,y]=points.get(a.anchor).point,[ox,oy]=points.get(b.anchor).point;
   assert.ok(Math.hypot(x-ox,y-oy)*width/720>=28);
  }
 }
 console.log('Verified early date and coverage guards, batch cancellation and retry limits, Pages inventory and smoke, fortnight boundaries, WDI collection and full catalog, outage/partial isolation, two-version retention, snapshot-only sharing and map spacing.');
})().catch(error=>{console.error(error);process.exitCode=1});
