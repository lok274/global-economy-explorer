import { normalizeRuns,POLICY } from "./rules.js";
export const REPO="https://github.com/lok274/global-economy-explorer";
export const WORKFLOWS=Object.freeze({monitor:"data-observability.yml",etl:"wdi-etl.yml",publication:"research-validation.yml"});
export const workflowUrl=kind=>REPO+'/actions/workflows/'+WORKFLOWS[kind];
export const runUrl=id=>REPO+'/actions/runs/'+id;
export async function getRuns(kind,{fetcher=globalThis.fetch,signal=AbortSignal.timeout(12000),limit=POLICY.historyLimit}={}){
 if(!Object.hasOwn(WORKFLOWS,kind))throw Error('未知工作流');
 if(!Number.isSafeInteger(limit)||limit<1||limit>POLICY.historyLimit)throw Error('工作流紀錄數超出限制');
 const url='https://api.github.com/repos/lok274/global-economy-explorer/actions/workflows/'+WORKFLOWS[kind]+'/runs?branch=gh-pages&per_page='+limit;
 const res=await fetcher(url,{signal,redirect:'error',credentials:'omit',headers:{Accept:'application/vnd.github+json'},cache:'no-store'});
 if(!res.ok)throw Error('GitHub HTTP '+res.status);
 if(!res.body)throw Error('GitHub 回應為空');
 const reader=res.body.getReader(),decoder=new TextDecoder(),chunks=[];let size=0;
 try{for(;;){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>2*1024*1024)throw Error('GitHub 回應超過限制');chunks.push(decoder.decode(value,{stream:true}))}}
 finally{await reader.cancel().catch(()=>{})}
 chunks.push(decoder.decode());return normalizeRuns(JSON.parse(chunks.join(''))).slice(0,limit);
}
