const assert=require('node:assert/strict');
const {mkdtemp,mkdir,readFile,rm,writeFile}=require('node:fs/promises');
const os=require('node:os');
const path=require('node:path');

(async()=>{
 const {publishResearchDevelopment}=await import('../scripts/wdi-snapshots/research-development.js');
 const {createSnapshotReader}=await import('../review/snapshot-transport.js');
 const {ECONOMIES,INDICATORS,querySpec,statusLabel,uisSource}=await import('../review/simple-query.js');
 const {RD_INDICATOR,rdPath,validateRDSupplement}=await import('../review/rd-supplement.js');
 const {GROUPS,GROUP_BY_INDICATOR}=await import('../review/wdi-snapshot.js');

 const audit=JSON.parse(await readFile(path.join(__dirname,'../docs/wdi-rd-review.json'),'utf8'));
 assert.equal(audit.candidates.length,65);
 assert.equal(Object.keys(audit.nationalPortals).length,61);
 assert.equal(audit.candidates.filter(row=>row.decision==='include').length,34);
 assert.equal(audit.candidates.find(row=>row.economy==='KWT').reason,'incomplete-coverage');
 assert.equal(audit.candidates.find(row=>row.economy==='IRL').reason,'published-versions-diverge');
 const group=GROUP_BY_INDICATOR.get(RD_INDICATOR);
 const now=()=>new Date('2026-12-24T10:00:00.000Z');
 const wdi={schema:1,version:'1'.repeat(64),updated:'2026-12-16',fetchedAt:now().toISOString(),first:1960,last:2026,
  economies:Object.keys(ECONOMIES).length,indicators:Object.keys(INDICATORS).length};
 const dir=await mkdtemp(path.join(os.tmpdir(),'rd-supplement-test-'));
 const cache=path.join(dir,'cache'),site=path.join(dir,'site'),root='https://example.org/project/';
 const selection=new Set(['CAN','ESP','TUR','IRL','CHN','CRI']);
 const reviewed={...audit,candidates:audit.candidates.filter(row=>selection.has(row.economy))};
 const wdiRows={CAN:[[2024,0,'','WDI zero'],[2025,null,'',''] ],ESP:[],TUR:[[2024,1.55,'F','WDI forecast']],
  IRL:[],CHN:[[2024,2.7,'','WDI later value']],CRI:[]};
 try{
  for(const [economy,rows] of Object.entries(wdiRows)){
   const folder=path.join(cache,wdi.version,economy);
   await mkdir(folder,{recursive:true});
   const series=Object.fromEntries(GROUPS[group].map(code=>[code,code===RD_INDICATOR?rows:[]]));
   await writeFile(path.join(folder,`${group}.json`),JSON.stringify({version:wdi.version,group,economy,series}));
  }
  const result=await publishResearchDevelopment(reviewed,cache,wdi,site);
  assert.deepEqual(result.index.economies,['CAN','CRI','ESP']);
  assert.equal(result.observations,3);
  const filename=rdPath(result.index.version),text=await readFile(path.join(site,filename),'utf8');
  const verified=JSON.parse(text);
  assert.equal(await validateRDSupplement(verified,result.index,wdi),verified);
  assert.deepEqual(verified.rows.CAN,[[2025,1.80538,'provisional']]);
  const unchanged=await readFile(path.join(cache,wdi.version,'CAN',`${group}.json`),'utf8');
  assert.deepEqual(JSON.parse(unchanged).series[RD_INDICATOR],wdiRows.CAN);
  assert.equal(uisSource(audit.sourceVersion).endsWith('&version='+audit.sourceVersion),true);
  const invalid={...reviewed,candidates:reviewed.candidates.map(item=>item.economy==='IRL'?{...item,decision:'include'}:item)};
  await assert.rejects(publishResearchDevelopment(invalid,cache,wdi,site),/lacks comparable evidence/);

  const requests=[];
  let corrupt=false,unavailable=false;
  const fetcher=async url=>{
   assert.ok(url.startsWith(root));requests.push(url);
   if(url.endsWith('wdi-source.json'))return Response.json({mode:'snapshot',...wdi,rdSupplement:result.index});
   if(url.endsWith(filename)){
    if(unavailable)return new Response('',{status:503});
    if(corrupt)return Response.json({...verified,rows:{...verified.rows,CAN:[[2025,5,'unflagged']]}});
    return new Response(text);
   }
   return new Response(await readFile(path.join(cache,url.split('/wdi-snapshots/')[1])));
  };
  const spec=(economy,year=2024,indicator=RD_INDICATOR)=>querySpec({economy,indicator,from:String(year),to:String(year)},now());
  const read=createSnapshotReader(root,fetcher);
  assert.equal((await read(spec('CAN'),now)).rows[0].value,0);
  assert.equal((await read(spec('CHN'),now)).rows[0].value,2.7);
  assert.equal((await read(spec('TUR'),now)).rows[0].status,'F');
  assert.equal((await read(spec('IRL'),now)).rows[0].value,null);
  assert.equal((await read(spec('CAN',2025,'GC.DOD.TOTL.GD.ZS'),now)).rows[0].value,null);
  assert.equal(requests.filter(url=>url.endsWith(filename)).length,0);
  const [can,esp,cri]=await Promise.all([read(spec('CAN',2025),now),read(spec('ESP'),now),read(spec('CRI'),now)]);
  assert.equal(requests.filter(url=>url.endsWith(filename)).length,1);
  assert.equal(can.rows[0].value,1.80538);
  assert.equal(can.rows[0].supplement.sourceVersion,audit.sourceVersion);
  assert.match(can.rows[0].footnote,/WDI 缺值/);
  assert.match(statusLabel(can.rows[0]),/UIS 補充 · 暫定/);
  assert.equal(esp.rows[0].value,1.50144);
  assert.match(esp.rows[0].footnote,/WDI 未回傳/);
  assert.match(statusLabel(cri.rows[0]),/UIS 補充 · 估計/);

  const fresh=createSnapshotReader(root,fetcher);
  const {queryCache}=await import('../review/query-cache.js');
  const cached=queryCache(input=>fresh(querySpec(input,now()),now),now);
  const input={economy:'CAN',indicator:RD_INDICATOR,from:'2024',to:'2025'};
  corrupt=true;
  const partial=await cached(input,true);
  assert.equal(partial.supplementUnavailable,true);
  assert.equal(partial.rows[0].value,0);
  assert.ok(!partial.rows[0].supplementUnavailable);
  assert.equal(partial.rows[1].value,null);
  assert.match(statusLabel(partial.rows[1]),/WDI 缺值.*UIS 補充未核實/);
  corrupt=false;unavailable=true;
  const offline=await cached(input,true);
  assert.equal(offline.supplementUnavailable,true);
  assert.equal(offline.rows[1].value,null);
  assert.match(statusLabel((await fresh(spec('ESP'),now)).rows[0]),/WDI 未回傳.*UIS 補充未核實/);
  unavailable=false;
  const restored=await cached(input,true);
  assert.ok(!restored.supplementUnavailable);
  assert.equal(restored.rows[1].value,1.80538);
  assert.equal(await cached(input,true),restored);
 }finally{await rm(dir,{recursive:true,force:true})}
 console.log('Reviewed UIS supplement: scoped publication, version integrity, WDI precedence, concurrent reuse, status and fallback passed.');
})().catch(error=>{console.error(error);process.exitCode=1});
