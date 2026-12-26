const assert=require('node:assert/strict');
const {mkdtemp,mkdir,readFile,readdir,rm,writeFile}=require('node:fs/promises');
const os=require('node:os'),path=require('node:path');

module.exports=async function testBenchmarkBuild(){
 const {ECONOMIES,INDICATORS}=await import('../review/simple-query.js');
 const {GROUP_BY_INDICATOR}=await import('../review/wdi-snapshot.js');
 const {RD_INDICATOR,rdPath}=await import('../review/rd-supplement.js');
 const {digest}=await import('../review/portable-json.js');
 const {writeVersion,verifyCache}=await import('../scripts/wdi-snapshots/collect.js');
 const {writeBenchmarks}=await import('../scripts/wdi-snapshots/benchmarks.js');
 const economies=Object.keys(ECONOMIES),indicators=Object.keys(INDICATORS);
 const growth='NY.GDP.MKTP.KD.ZG',inflation='FP.CPI.TOTL.ZG';
 const series=new Map(indicators.map(code=>[code,new Map(economies.map(id=>[id,[]]))]));
 series.get(growth).set('HKG',[[1960,-0.3123456789012345,'',''],[2024,0,'',''],[2025,5,'F','forecast']]);
 series.get(growth).set('EUU',[[2024,2,'','']]);
 series.get(inflation).set('HKG',[[2024,-1.8,'','']]);
 series.get(inflation).set('USA',[[2024,null,'','']]);
 series.get(RD_INDICATOR).set('CAN',[[2023,0,'',''],[2024,2,'F',''],[2025,null,'','']]);
 const base=await mkdtemp(path.join(os.tmpdir(),'benchmark-test-'));
 const cache=path.join(base,'cache'),site=path.join(base,'site');
 try{
  await mkdir(cache);
  const meta=await writeVersion(cache,{updated:'2026-12-16',fetchedAt:'2026-12-24T10:00:00.000Z',last:2026,series});
  await writeFile(path.join(cache,'latest.json'),JSON.stringify(meta)+'\n');
  const {first,last,version}=meta;
  const uis={schema:1,wdiVersion:version,release:'2026-11-24',sourceVersion:'20261207-ffe9f8e4',rows:{
   CAN:[[2023,1,'unflagged'],[2024,2.5,'estimated'],[2025,1.80538,'provisional']],
   ESP:[[2024,1.50144,'unflagged']]
  }};
  const index={version:await digest(uis),economies:Object.keys(uis.rows)};
  const supplement=path.join(site,rdPath(index.version)),body=JSON.stringify(uis)+'\n';
  await mkdir(path.dirname(supplement),{recursive:true});
  await writeFile(supplement,body);
  for(const rd of [undefined,index]){
   const bytes=await writeBenchmarks(cache,meta,site,rd);
   const identity={schema:1,version,uis:rd?.version??'none'};
   const dir=path.join(site,'wdi-benchmarks',version,identity.uis);
   const years=Array.from({length:last-first+1},(_,i)=>first+i);
   assert.deepEqual((await readdir(dir)).sort(),[...years,'index'].map(x=>x+'.json'));
   let total=0;
   async function read(name){
    const text=await readFile(path.join(dir,name+'.json'),'utf8');
    const size=Buffer.byteLength(text);
    assert.ok(size<=1024*1024);
    total+=size;
    return JSON.parse(text);
   }
   const {years:counts,growth:gdp,inflation:cpi,...header}=await read('index');
   assert.deepEqual(header,{...identity,first,last,economies,indicators});
   for(const column of [counts,gdp,cpi])assert.deepEqual(Object.keys(column),years.map(String));
   for(const year of years){
    const {values,supplements,...head}=await read(year);
    assert.deepEqual(head,{...identity,year});
    assert.deepEqual(Object.keys(values),indicators);
    assert.deepEqual(supplements,rd&&year===2024?{ESP:'unflagged'}:rd&&year===2025?{CAN:'provisional'}:{});
    const wanted=Object.fromEntries(indicators.map(code=>[code,Array(economies.length).fill(null)]));
    const set=(code,id,v)=>{wanted[code][economies.indexOf(id)]=v};
    if(year===1960)set(growth,'HKG',-0.3123456789012345);
    if(year===2023)set(RD_INDICATOR,'CAN',0);
    if(year===2024){
     set(growth,'HKG',0);set(growth,'EUU',2);set(inflation,'HKG',-1.8);
     if(rd)set(RD_INDICATOR,'ESP',1.50144);
    }
    if(year===2025&&rd)set(RD_INDICATOR,'CAN',1.80538);
    assert.deepEqual(values,wanted);
    assert.deepEqual(gdp[year],wanted[growth]);
    assert.deepEqual(cpi[year],wanted[inflation]);
    const expected=indicators.map(code=>wanted[code].filter(Number.isFinite).length);
    if(year===2024)expected[indicators.indexOf(growth)]=1; // HKG zero counts, EUU does not.
    assert.deepEqual(counts[year],expected);
   }
   assert.equal(total,bytes);
   assert.ok(bytes<=32*1024*1024);
  }
  assert.deepEqual(await verifyCache(cache),meta);
  assert.equal(await readFile(supplement,'utf8'),body);
  const overlong={...meta,last:9999,fetchedAt:'9999-01-01T00:00:00.000Z'};
  await assert.rejects(writeBenchmarks(cache,overlong,site),/size limit/);
  await assert.rejects(writeBenchmarks(cache,meta,site,{...index,version:'../'}),/Invalid benchmark UIS index/);
  await writeFile(supplement,body.replace('1.80538','2.70538'));
  await assert.rejects(writeBenchmarks(cache,meta,site,index),/內容指紋/);
  const shard=path.join(cache,version,'HKG',GROUP_BY_INDICATOR.get(growth)+'.json');
  await writeFile(shard,JSON.stringify({version:'wrong'}));
  await assert.rejects(writeBenchmarks(cache,meta,site),/分片身分/);
 }finally{await rm(base,{recursive:true,force:true})}
};
