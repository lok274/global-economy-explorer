// Explicit policy inventory. All application data caches live in this release's
// ESM instance; feature code and the WDI draft entry use separate stores.
import { createCacheStore } from "./cache-store.js";

const CACHE_POLICIES=Object.freeze({
  catalog:Object.freeze({capacity:1}),
  publication:Object.freeze({capacity:1}),
  partitions:Object.freeze({capacity:16}),
  publicationIndex:Object.freeze({capacity:8}),
  teachingIndex:Object.freeze({capacity:48}),
  observations:Object.freeze({capacity:4}),
  latest:Object.freeze({capacity:256,ttlMs:300000}),
  coverage:Object.freeze({capacity:1}),
  audit:Object.freeze({capacity:1}),
  comparisons:Object.freeze({capacity:64,ttlMs:300000})
});
function createDataCacheRegistry({now=Date.now}={}){
  const stores=new Map(Object.entries(CACHE_POLICIES).map(([name,policy])=>[name,createCacheStore({...policy,now})]));
  const region=name=>{if(!stores.has(name))throw Error('Unknown cache region');return stores.get(name);};
  function invalidate(scope='derived'){
    // Formal publication is atomic: never invalidate only one of its three
    // observation partitions and retain a possibly incompatible registry.
    const tags={derived:['derived'],formal:['formal'],illustrative:['illustrative'],all:null};
    if(!Object.hasOwn(tags,scope))throw Error('Invalid cache invalidation scope');
    let removed=0;
    for(const store of stores.values())removed+=store.invalidate(tags[scope]??undefined);
    return removed;
  }
  function diagnostics(){return Object.freeze(Object.fromEntries([...stores].map(([name,store])=>[name,store.diagnostics()])));}
  return Object.freeze({region,invalidate,diagnostics});
}
const dataCache=createDataCacheRegistry();
const cacheModeTags=mode=>['derived',mode==='illustrative'?'illustrative':'formal'];
export { CACHE_POLICIES, createDataCacheRegistry, dataCache, cacheModeTags };
