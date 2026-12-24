import {GROUP_BY_INDICATOR,MAX_SHARD_BYTES,validateMetadata,validateShard} from './wdi-snapshot.js';
import {readBounded,readQuery,SourceHttpError} from './query-transport.js';

function createSnapshotReader(base,fetcher){
 const root=new URL('wdi-snapshots/',base),loaded=new Map(),pending=new Map();
 let version;
 async function request(url,limit,cache='default'){
  const response=await fetcher(url.href,{method:'GET',credentials:'omit',redirect:'error',cache,signal:AbortSignal.timeout(12000),headers:{Accept:'application/json'}});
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
 function group(meta,economy,id){
  const key=economy+'/'+id;
  if(loaded.has(key)){
   const shard=loaded.get(key);loaded.delete(key);loaded.set(key,shard);
   return shard;
  }
  if(!pending.has(key)){
   const fetching=request(new URL(meta.version+'/'+key+'.json',root),MAX_SHARD_BYTES)
    .then(shard=>validateShard(shard,meta,economy,id))
    .then(shard=>{loaded.set(key,shard);if(loaded.size>32)loaded.delete(loaded.keys().next().value);return shard})
    .finally(()=>pending.delete(key));
   pending.set(key,fetching);
  }
  return pending.get(key);
 }
 return async (spec,now)=>{
  const meta=await index();
  // The branch-hosted site keeps the explicit legacy mode until Pages activation.
  if(!meta)return readQuery(spec,{fetcher,now});
  const shard=await group(meta,spec.economy,GROUP_BY_INDICATOR.get(spec.indicator));
  const byYear=new Map(shard.series[spec.indicator].map(row=>[row[0],row]));
  const rows=[];
  for(let year=spec.first;year<=spec.last;year++){
   const row=byYear.get(year);
   rows.push(row?{year,value:row[1],status:row[2],footnote:row[3],returned:true}:
    {year,value:null,status:'',footnote:'',returned:false,...(year>meta.last?{snapshotUncovered:true}:{})});
  }
  return {...spec,rows,updated:meta.updated,fetchedAt:meta.fetchedAt,snapshot:meta.version};
 };
}

const readers=new WeakMap();
function readSnapshot(spec,{fetcher=globalThis.fetch,base=document.baseURI,now=()=>new Date()}={}){
 let byBase=readers.get(fetcher);
 if(!byBase){byBase=new Map();readers.set(fetcher,byBase)}
 if(!byBase.has(base))byBase.set(base,createSnapshotReader(base,fetcher));
 return byBase.get(base)(spec,now);
}

export {createSnapshotReader,readSnapshot};
