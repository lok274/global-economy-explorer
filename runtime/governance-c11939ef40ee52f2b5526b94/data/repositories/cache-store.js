// Shared in-memory cache primitive. No data/UI dependencies, timers, network or storage.
// A key is owned by one region; dependencies are compared by identity, not string coercion.
const sameDependencies=(a,b)=>a.length===b.length&&a.every((v,i)=>Object.is(v,b[i]));
class CacheInvalidatedError extends Error{
  constructor(){super('資料快取已失效；請重新查詢。');this.name='CacheInvalidatedError';}
}
function createCacheStore({capacity=1,ttlMs=Infinity,retain=true,now=Date.now}={}){
  if(!Number.isInteger(capacity)||capacity<1||!(ttlMs===Infinity||Number.isFinite(ttlMs)&&ttlMs>0)||typeof retain!=='boolean'||typeof now!=='function')throw Error('Invalid cache policy');
  const entries=new Map(),stats={hits:0,misses:0,joins:0,loads:0,errors:0,evictions:0,expirations:0,invalidations:0,discarded:0};
  function expired(entry){return entry.state==='ready'&&now()>=entry.expiresAt;}
  function removeExpired(){for(const [k,e] of entries)if(expired(e)){entries.delete(k);stats.expirations++;}}
  function lookup(key,deps){
    const e=entries.get(key);if(!e)return undefined;
    if(expired(e)){entries.delete(key);stats.expirations++;return undefined;}
    if(!sameDependencies(e.deps,deps)){entries.delete(key);stats.invalidations++;return undefined;}
    // LRU: most recently accessed keys at the end. Reads do not extend TTL.
    entries.delete(key);entries.set(key,e);return e;
  }
  function reserve(key,deps,tags){
    removeExpired();
    if(entries.size>=capacity){
      // Prefer evicting completed work. In-flight work is never allowed to
      // silently repopulate an invalidated/evicted slot.
      const ready=[...entries].find(([,e])=>e.state==='ready');
      const oldest=ready?ready[0]:entries.keys().next().value;
      entries.delete(oldest);stats.evictions++;
    }
    const entry={deps:[...deps],tags:new Set(tags),state:'pending',expiresAt:Infinity};
    entries.set(key,entry);return entry;
  }
  function finish(key,e,value){
    if(entries.get(key)!==e){stats.discarded++;throw new CacheInvalidatedError();}
    if(!retain){entries.delete(key);return value;}
    e.value=value;e.state='ready';e.expiresAt=ttlMs===Infinity?Infinity:now()+ttlMs;
    return value;
  }
  function fail(key,e,error){
    if(entries.get(key)===e)entries.delete(key);
    if(!(error instanceof CacheInvalidatedError))stats.errors++;
    throw error;
  }
  function read(key,deps,build,tags=[]){
    const hit=lookup(key,deps);
    if(hit?.state==='ready'){stats.hits++;return hit.value;}
    if(hit)throw Error('Cannot synchronously read an in-flight cache key');
    stats.misses++;stats.loads++;
    const e=reserve(key,deps,tags);
    try{return finish(key,e,build());}catch(error){return fail(key,e,error);}
  }
  function load(key,deps,build,tags=[]){
    const hit=lookup(key,deps);
    if(hit?.state==='ready'){stats.hits++;return Promise.resolve(hit.value);}
    if(hit){stats.joins++;return hit.promise;}
    stats.misses++;stats.loads++;
    const e=reserve(key,deps,tags);
    e.promise=Promise.resolve().then(build).then(value=>finish(key,e,value)).catch(error=>fail(key,e,error));
    return e.promise;
  }
  function peek(key,deps=[]){const e=lookup(key,deps);return e?.state==='ready'?e.value:undefined;}
  function ready(key,deps=[]){return lookup(key,deps)?.state==='ready';}
  function invalidate(tags){
    const selected=tags===undefined?null:new Set(tags);let count=0;
    for(const [key,e] of entries)if(!selected||[...e.tags].some(tag=>selected.has(tag))){entries.delete(key);count++;}
    stats.invalidations+=count;return count;
  }
  function diagnostics(){removeExpired();const pending=[...entries.values()].filter(e=>e.state==='pending').length;
    return Object.freeze({capacity,ttlMs:ttlMs===Infinity?null:ttlMs,retain,entries:entries.size,ready:entries.size-pending,pending,...stats});}
  return Object.freeze({read,load,peek,ready,invalidate,diagnostics});
}
export { CacheInvalidatedError, createCacheStore };
