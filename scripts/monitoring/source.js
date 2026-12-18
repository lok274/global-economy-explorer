// Live monitoring probe; fixed World Bank WDI URLs only, bounded and read-only.
const etl=require('../etl/wdi');
const {performance}=require('node:perf_hooks');
async function probe(manifest,{fetcher=globalThis.fetch,timeoutMs=15000,attempts=2,wait=ms=>new Promise(r=>setTimeout(r,ms))}={}){
 const {check}=await import('../../monitoring/rules.js');
 const {wdiCheckSnapshot}=await import('../../data/wdi-core-staging.js');
 const inputs=etl.requests(manifest.firstYear,manifest.lastYear).filter(r=>!r.file.startsWith('crosscheck/'));
 const results=new Map(),started=performance.now();
 // Sequential source-before/source-after checks detect a mid-probe update; no snapshots persisted.
 for(const req of inputs){
  const start=performance.now();
  try{
   const raw=await etl.fetchBytes(req.url,{fetcher,timeoutMs,attempts,wait});
   results.set(req.file,{body:JSON.parse(raw),ms:Math.round(performance.now()-start)});
  }catch(e){results.set(req.file,{error:true,ms:Math.round(performance.now()-start),invalidJson:/Invalid JSON/.test(e.message)})}
 }
 const reachable=Array.from(results.values()).filter(x=>!x.error).length,unavailable=inputs.length-reachable;
 const errors=[],unverified=[];
 const before=results.get('metadata/source.json')?.body?.[1]?.[0],after=results.get('metadata/source-after.json')?.body?.[1]?.[0];
 const validSource=x=>x?.id==='2'&&typeof x.lastupdated==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x.lastupdated)&&Number.isFinite(Date.parse(x.lastupdated))&&new Date(x.lastupdated).toISOString().slice(0,10)===x.lastupdated;
 for(const name of ['metadata/source.json','metadata/source-after.json']){
  const r=results.get(name);if(r.error){if(r.invalidJson)errors.push(name);else unverified.push(name)}
  else if(!validSource(r.body?.[1]?.[0]))errors.push(name);
 }
 const stable=validSource(before)&&validSource(after)&&before.lastupdated===after.lastupdated;
 for(const s of manifest.series){
  const m=results.get('metadata/'+s.code+'.json'),d=results.get(s.code+'.json');
  if(m.error){if(m.invalidJson)errors.push('metadata/'+s.code);else unverified.push('metadata/'+s.code)}
  else {const x=m.body?.[1]?.[0];if(x?.id!==s.code||x.source?.id!=='2'||typeof x.sourceOrganization!=='string')errors.push('metadata/'+s.code)}
  if(d.error){if(d.invalidJson)errors.push(s.code);else unverified.push(s.code)}
  else {
   try{
    const liveDate=d.body?.[0]?.lastupdated;
    if(typeof liveDate!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(liveDate)||!Number.isFinite(Date.parse(liveDate)))throw Error('version');
    wdiCheckSnapshot(d.body,s,{...manifest,sourceLastUpdated:liveDate});
    if(d.body[1].some(r=>typeof r.unit!=='string'||!Number.isInteger(r.decimal)||typeof r.footnote!=='string'))throw Error('required raw fields');
    // An update during the probe is not concluded as a schema drift.
    if(stable&&liveDate!==before.lastupdated)unverified.push(s.code+' (版本不同)');
   }catch{errors.push(s.code)}
  }
 }
 const checks=[
  check('source.availability','source','WDI API 取得並解析回應',unavailable?'fail':'pass',reachable+'/'+inputs.length+' 個固定端點成功；耗時 '+Math.round((performance.now()-started)/1000)+' 秒',reachable,inputs.length),
  check('schema.live','schema','WDI 即時資料結構',errors.length?'fail':unverified.length?'unknown':'pass',errors.length?'契約不符：'+errors.join(', '):unverified.length?'未能檢查：'+unverified.join(', '):'5 系列資料格點、元資料及必要欄位符合目前契約',errors.length,0),
  check('freshness.upstream','freshness','WDI 來源版本',!stable?'unknown':before.lastupdated<manifest.sourceLastUpdated?'fail':before.lastupdated>manifest.sourceLastUpdated?'warn':'pass',!stable?'未取得一致來源日期；不可假定來源未更新':'已登記 '+manifest.sourceLastUpdated+'；來源 '+before.lastupdated+(before.lastupdated>manifest.sourceLastUpdated?'；請安排 ETL 擷取及人工覆核':'')),
 ];
 return checks;
}
module.exports={probe};
