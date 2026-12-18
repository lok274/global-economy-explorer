// Plain JSON-compatible snapshots. No raw reference escapes from a repository.
function readonlySnapshot(value){
  if(value===null||typeof value!=='object')return value;
  if(Array.isArray(value))return Object.freeze(value.map(readonlySnapshot));
  return Object.freeze(Object.fromEntries(Object.entries(value).map(([k,v])=>[k,readonlySnapshot(v)])));
}
function ownValue(map,key){return Object.hasOwn(map,key)?map[key]:undefined;}
export { ownValue, readonlySnapshot };
