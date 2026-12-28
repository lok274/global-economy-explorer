// Plain JSON-compatible snapshots. No raw reference escapes from a repository.
const trustedSnapshots=new WeakSet();
function readonlySnapshot(value){
  const seen=new WeakMap();
  function clone(v){
    if(v===null||typeof v!=='object')return v;
    if(seen.has(v))return seen.get(v);
    const output=Array.isArray(v)?[]:Object.fromEntries([]);
    seen.set(v,output);
    if(Array.isArray(v))for(const item of v)output.push(clone(item));
    else for(const [k,item] of Object.entries(v))Object.defineProperty(output,k,{value:clone(item),enumerable:true,writable:true,configurable:true});
    Object.freeze(output);trustedSnapshots.add(output);return output;
  }
  return clone(value);
}
// Only deeply immutable plain input can safely be identity-keyed. Check
// custom provider inputs, never trust a shallow Object.freeze or accessor.
function isReadonlyData(value){
  const visited=new WeakSet(),validated=[];
  function check(v){
    if(v===null||typeof v!=='object')return typeof v!=='function';
    if(trustedSnapshots.has(v)||visited.has(v))return true;
    if(!Object.isFrozen(v)||(!Array.isArray(v)&&Object.getPrototypeOf(v)!==Object.prototype&&Object.getPrototypeOf(v)!==null))return false;
    visited.add(v);
    for(const d of Object.values(Object.getOwnPropertyDescriptors(v)))if(!Object.hasOwn(d,'value')||!check(d.value))return false;
    validated.push(v);return true;
  }
  if(!check(value))return false;
  for(const v of validated)trustedSnapshots.add(v);return true;
}
function ownValue(map,key){return Object.hasOwn(map,key)?map[key]:undefined;}
export { ownValue, readonlySnapshot, isReadonlyData };
