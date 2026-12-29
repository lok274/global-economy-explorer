import { createCacheStore } from "./cache-store.js";

// Cache store coalesces concurrent imports; a failed fetch or invalidated
// generation never commits a ready value. ESM itself may require reload.
function createLazyResource(loadValue,{store=createCacheStore(),key='resource',tags=[]}={}){
  return Object.freeze({
    ready:()=>store.ready(key),
    peek:()=>store.peek(key),
    load:()=>store.load(key,[],loadValue,tags)
  });
}
export { createLazyResource };
