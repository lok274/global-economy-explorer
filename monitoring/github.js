import { normalizeRuns,POLICY } from "./rules.js";
export const REPO="https://github.com/lok274/global-economy-explorer";
export const WORKFLOWS=Object.freeze({monitor:"data-observability.yml",etl:"wdi-etl.yml",publication:"research-validation.yml",pages:"wdi-pages.yml"});
export const workflowUrl=kind=>REPO+'/actions/workflows/'+WORKFLOWS[kind];
export const runUrl=id=>REPO+'/actions/runs/'+id;
export async function getRuns(kind,{fetcher=globalThis.fetch,signal=AbortSignal.timeout(12000),limit=POLICY.historyLimit}={}){
 if(!Object.hasOwn(WORKFLOWS,kind))throw Error('未知工作流');
 if(!Number.isSafeInteger(limit)||limit<1||limit>POLICY.historyLimit)throw Error('工作流紀錄數超出限制');
 const url='https://api.github.com/repos/lok274/global-economy-explorer/actions/workflows/'+WORKFLOWS[kind]+'/runs?branch=gh-pages&per_page='+limit;
 return normalizeRuns(await readJSON(url,fetcher,signal)).slice(0,limit);
}

async function readJSON(url,fetcher,signal,max=2*1024*1024){
 const res=await fetcher(url,{signal,redirect:'error',credentials:'omit',headers:{Accept:'application/vnd.github+json'},cache:'no-store'});
 if(!res.ok)throw Error('GitHub HTTP '+res.status);
 if(!res.body)throw Error('GitHub 回應為空');
 const reader=res.body.getReader(),decoder=new TextDecoder(),chunks=[];let size=0;
 try{for(;;){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>max)throw Error('GitHub 回應超過限制');chunks.push(decoder.decode(value,{stream:true}))}}
 finally{await reader.cancel().catch(()=>{})}
 chunks.push(decoder.decode());return JSON.parse(chunks.join(''));
}

// The most recent Pages run can be an off-week schedule or a preview.
export async function latestPages(fetcher=globalThis.fetch){
 const signal=AbortSignal.timeout(12000);
 const [run]=await getRuns('pages',{limit:1,fetcher,signal});
 if(!run||run.conclusion!=='success'||run.status!=='completed')return {run};
 const url='https://api.github.com/repos/lok274/global-economy-explorer/actions/runs/'+run.id+'/jobs?per_page=10';
 const {jobs}=await readJSON(url,fetcher,signal);
 const deploy=jobs.find(job=>job.name==='deploy'&&job.run_id===run.id&&job.head_sha===run.sha);
 return {run,deployed:deploy?.conclusion==='success',skipped:deploy?.conclusion==='skipped'};
}
export const explorerSource=(fetcher=globalThis.fetch)=>readJSON('./wdi-source.json',fetcher,AbortSignal.timeout(12000),4096);
