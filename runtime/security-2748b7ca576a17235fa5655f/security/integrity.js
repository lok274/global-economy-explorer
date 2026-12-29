// Read-only on-demand current served source data verification. The manifest itself is not a signature.
const hex=/^[a-f0-9]{64}$/;
const digestHex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
export async function verifyInventory(inventory,summary,{digest=globalThis.crypto?.subtle,maxTotal=128*1024*1024}={}){
 if(!digest||!inventory||inventory.schemaVersion!=='1.0.0'||inventory.policyVersion!==summary.policyVersion||!Array.isArray(inventory.records)||inventory.records.length!==summary.integrity.total||inventory.records.length>4000)throw Error('完整性索引不可驗證');
 const seen=new Set(),groups=new Map();let bytes=0;
 for(const r of inventory.records){
  if(typeof r.path!=='string'||! /^(?:data|schemas)\/[A-Za-z0-9_.\/-]+\.(?:js|json|csv)$/.test(r.path)||r.path.split('/').some(x=>!x||x==='.'||x==='..')||seen.has(r.path)||!hex.test(r.sha256)||!Number.isSafeInteger(r.bytes)||r.bytes<0||r.bytes>32*1024*1024||!Object.hasOwn(summary.integrity.groups,r.group))throw Error('不合法的資料路徑／雜湊／大小');
  seen.add(r.path);bytes+=r.bytes;const g=groups.get(r.group)||{count:0,bytes:0};g.count++;g.bytes+=r.bytes;groups.set(r.group,g);
 }
 if(bytes>maxTotal||bytes!==summary.integrity.bytes||Object.entries(summary.integrity.groups).some(([key,g])=>!groups.has(key)||g.count!==groups.get(key).count||g.bytes!==groups.get(key).bytes))throw Error('資料清單數量或大小不符');
 const actual=digestHex(await digest.digest('SHA-256',new TextEncoder().encode(JSON.stringify(inventory,null,2)+'\n')));
 if(actual!==summary.integrity.manifestSha256)throw Error('清單 SHA-256 不符');
 return inventory.records;
}
export async function verifyRecord(record,{base,fetcher=globalThis.fetch,digest=globalThis.crypto?.subtle,signal}={}){
 const fail=(status,detail)=>({path:record.path,status,detail});
 if(!digest||!base||! /^(?:data|schemas)\/[A-Za-z0-9_.\/-]+\.(?:js|json|csv)$/.test(record.path)||record.path.split('/').some(x=>!x||x==='.'||x==='..')||!Number.isSafeInteger(record.bytes)||record.bytes<0||record.bytes>32*1024*1024||!hex.test(record.sha256))return fail('unknown','不合法資料路徑或驗證環境');
 const root=new URL(base),url=new URL(record.path,root);
 if(url.origin!==root.origin||!url.pathname.startsWith(root.pathname)||root.protocol!=='https:'&&root.protocol!=='http:')return fail('unknown','超出網站資料範圍');
 let response;
 try{response=await fetcher(url.href,{signal:signal?AbortSignal.any([signal,AbortSignal.timeout(15000)]):AbortSignal.timeout(15000),redirect:'error',cache:'no-store',credentials:'omit'})}
 catch{return fail('unknown','無法取得回應（連線／逾時／取消）')}
 if(!response.ok)return fail(response.status===404?'fail':'unknown','HTTP '+response.status);
 if(!response.body)return fail('unknown','無可讀取的回應');
 const reader=response.body.getReader(),parts=[];let size=0;
 try{for(;;){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>record.bytes)return fail('fail','回應長度大於清單');parts.push(value)}}
 catch{return fail('unknown','讀取未完成')}
 finally{await reader.cancel().catch(()=>{})}
 if(size!==record.bytes)return fail('fail','回應位元組數不符');
 const all=new Uint8Array(size);let offset=0;for(const p of parts){all.set(p,offset);offset+=p.length}
 try{return digestHex(await digest.digest('SHA-256',all))===record.sha256?fail('pass','SHA-256 一致'):fail('fail','SHA-256 不符')}
 catch{return fail('unknown','雜湊運算不可用')}
}
