// WDI monitoring only. Preserve the original three v1 monitoring check IDs and statuses.
const {runEndpoints}=require('./probe-engine');
const {createDiagnostic,date}=require('./diagnostic-replay');
async function probeWithDiagnostics(manifest,opts={}){
 const {check}=await import('../../monitoring/rules.js');
 const {wdiCheckSnapshot}=await import('../../data/wdi-core-staging.js');
 const startedAt=new Date().toISOString(),r=await runEndpoints(manifest,opts);
 // Only transient in-memory bodies are inspected. No raw bytes, raw data or URLs in diagnostics.
 const series=new Map(manifest.series.map(s=>[s.code,s]));
 const rows=r.results.map(({id,attempts,transport,body},i)=>{
  let contract=transport==='INVALID_JSON'?'INVALID_JSON':'UNKNOWN',sourceDate=null;
  if(transport==='OK'){
   try{
    if(i===0||i===r.results.length-1){
     const x=body?.[1]?.[0];if(x?.id!=='2'||!date(x.lastupdated))throw Error('source');
     sourceDate=x.lastupdated;
    }else if(id.startsWith('metadata/')){
     const s=series.get(id.slice(9,-5)),x=body?.[1]?.[0];
     if(!s||x?.id!==s.code||x.source?.id!=='2'||typeof x.sourceOrganization!=='string')throw Error('metadata');
    }else{
     const s=series.get(id.slice(0,-5)),liveDate=body?.[0]?.lastupdated;
     if(!s||!date(liveDate))throw Error('date');
     wdiCheckSnapshot(body,s,{...manifest,sourceLastUpdated:liveDate});
     if(body[1].some(x=>typeof x.unit!=='string'||!Number.isInteger(x.decimal)||typeof x.footnote!=='string'))throw Error('raw fields');
     sourceDate=liveDate;
    }
    contract='OK';
   }catch{contract='SCHEMA_MISMATCH';sourceDate=null}
  }
  return {id,attempts,transport,contract,sourceDate};
 });
 const first=rows[0],last=rows.at(-1),both=date(first.sourceDate)&&date(last.sourceDate),stable=both&&first.sourceDate===last.sourceDate;
 if(both&&!stable)last.contract='SOURCE_VERSION_DRIFT';
 for(const row of rows.slice(1,-1).filter(x=>!x.id.startsWith('metadata/')&&date(x.sourceDate))){
  row.contract=stable?(row.sourceDate===first.sourceDate?'OK':'SOURCE_VERSION_DRIFT'):(both?'SOURCE_VERSION_DRIFT':'UNKNOWN');
 }
 const diagnostic=createDiagnostic(manifest,{policy:r.policy,elapsedMs:r.elapsedMs,rows,startedAt,completedAt:new Date().toISOString(),context:opts.context});
 const s=diagnostic.summary;
 const checks=[
  check('source.availability','source','WDI API 取得並解析回應',s.availability,s.reachable+'/'+s.expected+' 個固定端點成功；耗時 '+Math.round(s.elapsedMs/1000)+' 秒',s.reachable,s.expected),
  check('schema.live','schema','WDI 即時資料結構',s.schema,s.failures.length?'契約不符：'+s.failures.join(', '):s.unverified.length?'未能檢查：'+s.unverified.join(', '):'5 系列資料格點、元資料及必要欄位符合目前契約',s.failures.length,0),
  check('freshness.upstream','freshness','WDI 來源版本',s.freshness,!s.stable?'未取得一致來源日期；不可假定來源未更新':'已登記 '+manifest.sourceLastUpdated+'；來源 '+s.before+(s.freshness==='warn'?'；請安排 ETL 擷取及人工覆核':''))
 ];
 return {checks,diagnostic};
}
async function probe(manifest,opts){return (await probeWithDiagnostics(manifest,opts)).checks}
module.exports={probe,probeWithDiagnostics};
