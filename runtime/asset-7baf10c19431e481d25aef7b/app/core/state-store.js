// Framework-free, synchronous transactional store. Values are JSON-compatible;
// no DOM, Promise, repository data, or executable callbacks can live in state.
const blockedKeys=new Set(['__proto__','prototype','constructor']);
function isPlainStateRecord(value){
  if(!value||typeof value!=='object'||Array.isArray(value))return false;
  const proto=Object.getPrototypeOf(value);
  return proto===null||Object.getPrototypeOf(proto)===null;
}
function snapshotStateValue(value,ancestors=new Set()){
  if(value===null||typeof value==='string'||typeof value==='boolean'||(typeof value==='number'&&Number.isFinite(value)))return value;
  if(typeof value!=='object'||ancestors.has(value))throw Error('狀態必須是無循環的 JSON 資料。');
  if(!Array.isArray(value)&&!isPlainStateRecord(value))throw Error('狀態不得含非純資料物件。');
  ancestors.add(value);
  let next;
  if(Array.isArray(value)){
    if(Reflect.ownKeys(value).length!==value.length+1)throw Error('狀態陣列不得有缺格或額外屬性。');
    next=[];
    for(let i=0;i<value.length;i++){
      const descriptor=Object.getOwnPropertyDescriptor(value,String(i));
      if(!descriptor||!Object.hasOwn(descriptor,'value'))throw Error('不合法狀態陣列。');
      next.push(snapshotStateValue(descriptor.value,ancestors));
    }
  }else{
    const entries=[];
    for(const key of Reflect.ownKeys(value)){
      const descriptor=Object.getOwnPropertyDescriptor(value,key);
      if(typeof key!=='string'||blockedKeys.has(key)||!descriptor.enumerable||!Object.hasOwn(descriptor,'value'))throw Error('狀態含不安全屬性。');
      entries.push([key,snapshotStateValue(descriptor.value,ancestors)]);
    }
    next=Object.fromEntries(entries);
  }
  ancestors.delete(value);
  return Object.freeze(next);
}
function equalStateValue(a,b){
  if(Object.is(a,b))return true;
  if(!a||!b||typeof a!=='object'||typeof b!=='object'||Array.isArray(a)!==Array.isArray(b))return false;
  const keys=Object.keys(a);
  return keys.length===Object.keys(b).length&&keys.every(k=>Object.hasOwn(b,k)&&equalStateValue(a[k],b[k]));
}
function createStateStore(initial,{validate=()=>null,onListenerError=()=>{}}={}){
  let current=snapshotStateValue(initial),revision=0,notifying=false;
  const listeners=new Set();
  const initialError=validate(current,current);
  if(initialError)throw Error(initialError);
  function prepare(patch){
    if(!isPlainStateRecord(patch))throw Error('狀態更新必須為物件。');
    const safe=snapshotStateValue(patch);
    if(Object.keys(safe).some(k=>!Object.hasOwn(current,k)))throw Error('未知狀態欄位。');
    const error=validate(safe,current);
    if(error)throw Error(error);
    return safe;
  }
  function check(patch){try{prepare(patch);return null;}catch(error){return String(error.message||error);}}
  function update(patch,reason='state/update'){
    if(notifying)return Object.freeze({ok:false,revision,error:'不得在狀態通知期間再次更新。',changedKeys:Object.freeze([])});
    let safe;
    try{safe=prepare(patch);}catch(error){return Object.freeze({ok:false,revision,error:String(error.message||error),changedKeys:Object.freeze([])});}
    const changedKeys=Object.freeze(Object.keys(safe).filter(k=>!equalStateValue(current[k],safe[k])));
    if(!changedKeys.length)return Object.freeze({ok:true,revision,changedKeys,error:null});
    const previous=current;
    current=Object.freeze({...current,...Object.fromEntries(changedKeys.map(k=>[k,safe[k]]))});
    revision++;
    const event=Object.freeze({revision,reason:typeof reason==='string'?reason:'state/update',changedKeys,previous,next:current});
    notifying=true;
    try{
      for(const entry of [...listeners]){
        if(!listeners.has(entry))continue;
        try{
          const selected=entry.select(current);
          if(!entry.equals(entry.last,selected)){
            const before=entry.last;entry.last=selected;
            entry.fn(selected,before,event);
          }
        }catch(error){try{onListenerError(error);}catch{}}
      }
    }finally{notifying=false;}
    return Object.freeze({ok:true,revision,changedKeys,error:null});
  }
  function subscribe(fn,{select=s=>s,equals=Object.is}={}){
    if(typeof fn!=='function'||typeof select!=='function'||typeof equals!=='function')throw Error('不合法狀態訂閱。');
    const entry={fn,select,equals,last:select(current)};
    listeners.add(entry);
    return ()=>listeners.delete(entry);
  }
  return Object.freeze({getState:()=>current,getRevision:()=>revision,check,update,subscribe});
}
export { createStateStore, isPlainStateRecord, snapshotStateValue };
