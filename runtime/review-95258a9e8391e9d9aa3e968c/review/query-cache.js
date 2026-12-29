// Exact query results for the current document. Cancellable callers share transport shards.
import {querySpec} from './simple-query.js';

export function queryCache(query,now=()=>new Date()){
 const current=new Map(),pending=new Map(),TTL=5*60*1000;
 return function read(input,reuse=false,signal){
  const key=querySpec(input,now()).url,t=now().getTime(),entry=current.get(key);
  if(!signal&&pending.has(key))return pending.get(key);
  if(reuse&&entry&&t>=entry.at&&t-entry.at<TTL){
   current.delete(key);current.set(key,entry);return Promise.resolve(entry.result);
  }
  current.delete(key);
  const work=Promise.resolve().then(()=>query(input,signal?{signal}:undefined)).then(result=>{
   const spec=querySpec(input,now());
   if(result.economy!==spec.economy||result.indicator!==spec.indicator||result.first!==spec.first||result.last!==spec.last)throw Error('查詢範圍不符');
   // The verified WDI shard remains reusable; retry the unavailable overlay next time.
   if(result.supplementUnavailable)return result;
   current.set(key,{result,at:now().getTime()});if(current.size>32)current.delete(current.keys().next().value);
   return result;
  });
  if(signal)return work;
  const shared=work.finally(()=>pending.delete(key));
  pending.set(key,shared);return shared;
 }
}
