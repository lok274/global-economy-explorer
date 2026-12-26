import {GROUP_BY_INDICATOR,MAX_SHARD_BYTES,validateMetadata,validateShard} from './wdi-snapshot.js';
import {readBounded,readQuery,SourceHttpError} from './query-transport.js';
import {RD_INDICATOR,RD_LIMIT,rdPath,validRDIndex,validateRDSupplement} from './rd-supplement.js';

const SHARD_CONCURRENCY=2;
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const transient=error=>error?.name==='TimeoutError'||error?.name==='AbortError'||error?.retry===true;

function createSnapshotReader(base,fetcher,{pause=wait}={}){
 const root=new URL('wdi-snapshots/',base),loaded=new Map(),pending=new Map(),queue=[];
 let version,rdSupplement,running=0;
 async function request(url,limit,cache='default'){
  let response;
  try{response=await fetcher(url.href,{method:'GET',credentials:'omit',redirect:'error',cache,signal:AbortSignal.timeout(12000),headers:{Accept:'application/json'}})}
  catch(error){
   if(error?.name==='TypeError')throw Object.assign(error,{retry:true});
   throw error;
  }
  if(!response.ok){const error=new SourceHttpError(response);await response.body?.cancel().catch(()=>{});throw error}
  return readBounded(response,limit);
 }
 function index(){
  version??=request(new URL('wdi-source.json',base),4096,'no-cache').then(source=>{
   if(source?.mode==='legacy'&&Object.keys(source).length===1)return null;
   if(source?.mode!=='snapshot')throw Error('來源快照驗證失敗：未登記的資料模式');
   return validateMetadata(source);
  }).catch(error=>{version=undefined;throw error});
  return version;
 }
 function readSupplement(meta){
  const index=meta.rdSupplement;
  rdSupplement??=request(new URL(rdPath(index.version),base),RD_LIMIT)
   .then(payload=>validateRDSupplement(payload,index,meta)).catch(()=>{
    rdSupplement=undefined;
    return null;
   });
  return rdSupplement;
 }
 function drain(){
  while(running<SHARD_CONCURRENCY&&queue.length){
   const job=queue.shift();
   if(!job.waiters.size){job.reject(new DOMException('查詢已取消','AbortError'));continue}
   running++;
   job.read().then(job.resolve,job.reject).finally(()=>{running--;drain()});
  }
 }
 function attempt(entry,read){
  return new Promise((resolve,reject)=>{queue.push({waiters:entry.waiters,read,resolve,reject});drain()});
 }
 function group(meta,economy,id,signal){
  const relative=economy+'/'+id,key=meta.version+'/'+relative;
  if(loaded.has(key)){
   const shard=loaded.get(key);loaded.delete(key);loaded.set(key,shard);
   return Promise.resolve(shard);
  }
  let entry=pending.get(key);
  if(!entry){
   entry={waiters:new Set()};
   const read=()=>request(new URL(key+'.json',root),MAX_SHARD_BYTES).then(shard=>validateShard(shard,meta,economy,id));
   // Let the first subscriber register before the shared request enters the queue.
   entry.result=Promise.resolve().then(()=>attempt(entry,read)).catch(async error=>{
    if(!entry.waiters.size||!transient(error))throw error;
    await pause(1000);
    return attempt(entry,read);
   })
    .then(shard=>{loaded.set(key,shard);if(loaded.size>32)loaded.delete(loaded.keys().next().value);return shard})
    .finally(()=>pending.delete(key));
   pending.set(key,entry);
  }
  return new Promise((resolve,reject)=>{
   const waiter={};
   const done=()=>{entry.waiters.delete(waiter);signal?.removeEventListener('abort',abort)};
   const abort=()=>{done();reject(signal.reason)};
   entry.waiters.add(waiter);
   signal?.addEventListener('abort',abort,{once:true});
   entry.result.then(value=>{done();resolve(value)},error=>{done();reject(error)});
  });
 }
 return async (spec,now,signal)=>{
  signal?.throwIfAborted();
  const meta=await index();
  signal?.throwIfAborted();
  // The branch-hosted site keeps the explicit legacy mode until Pages activation.
  if(!meta)return readQuery(spec,{fetcher,now,signal});
  const shard=await group(meta,spec.economy,GROUP_BY_INDICATOR.get(spec.indicator),signal);
  const byYear=new Map(shard.series[spec.indicator].map(row=>[row[0],row]));
  const rows=[];
  for(let year=spec.first;year<=spec.last;year++){
   const row=byYear.get(year);
   rows.push(row?{year,value:row[1],status:row[2],footnote:row[3],returned:true}:
    {year,value:null,status:'',footnote:'',returned:false,...(year>meta.last?{snapshotUncovered:true}:{})});
  }
  let supplementUnavailable=false;
  if(spec.indicator===RD_INDICATOR&&validRDIndex(meta.rdSupplement)&&meta.rdSupplement.economies.includes(spec.economy)&&
     rows.some(row=>row.value===null&&!row.snapshotUncovered)){
   const supplement=await readSupplement(meta);
   signal?.throwIfAborted();
   if(!supplement){
    // Preserve the WDI coverage flags. A failed overlay does not establish absence.
    supplementUnavailable=true;
    for(const row of rows)if(row.value===null&&!row.snapshotUncovered)row.supplementUnavailable=true;
   }else{
    for(const [year,value,status] of supplement.rows[spec.economy]){
     const row=rows[year-spec.first];
     if(row?.value===null){
      const {release,sourceVersion}=supplement;
      const footnote=`UNESCO UIS · EXPGDP.TOT · ${release} 版（${sourceVersion}）；WDI ${row.returned?'缺值':'未回傳'}`;
      rows[year-spec.first]={year,value,status:'',footnote,returned:true,supplement:{status,release,sourceVersion}};
     }
    }
   }
  }
  return {...spec,rows,...(supplementUnavailable?{supplementUnavailable}:{}),updated:meta.updated,fetchedAt:meta.fetchedAt,snapshot:meta.version,uis:meta.rdSupplement?.version??'none'};
 };
}

const readers=new WeakMap();
function readSnapshot(spec,{fetcher=globalThis.fetch,base=document.baseURI,now=()=>new Date(),signal}={}){
 let byBase=readers.get(fetcher);
 if(!byBase){byBase=new Map();readers.set(fetcher,byBase)}
 // Map navigation updates the query string. Only a different data directory
 // should select another pointer, shard cache and concurrency queue.
 const directory=new URL('.',base).href;
 if(!byBase.has(directory))byBase.set(directory,createSnapshotReader(directory,fetcher));
 return byBase.get(directory)(spec,now,signal);
}

export {createSnapshotReader,readSnapshot};
