import path from 'node:path';
import {createHash,randomUUID} from 'node:crypto';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {mkdir,readFile,writeFile,rename,rm} from 'node:fs/promises';
import {setTimeout as sleep} from 'node:timers/promises';
import {ECONOMIES,INDICATORS} from '../../review/simple-query.js';
import {readBounded} from '../../review/query-transport.js';
import {collectIndicator,writeVersion,verifyCache} from './collect.js';

const root=process.env.WDI_BATCH_DIR;
if(!root||!path.isAbsolute(root))throw new Error('Provide an absolute WDI_BATCH_DIR');
await mkdir(root,{recursive:true});
const api='https://api.worldbank.org/v2/';
const codes=Object.keys(INDICATORS).sort();
const economies=Object.keys(ECONOMIES).sort();
const sha=input=>createHash('sha256').update(input).digest('hex');
const stamp=()=>new Date().toISOString();
const log=(message)=>console.log(stamp()+' '+message);
const size=8*1024*1024;
const exec=promisify(execFile);
async function request(url,options){
  if(process.env.WDI_BATCH_CLIENT!=='curl')return fetch(url,options);
  const scratch=path.join(root,'http-'+randomUUID()),header=scratch+'.headers';
  try{
    const {stdout}=await exec('curl',['--silent','--show-error','--proto','=https','--connect-timeout','12',
      '--max-time','27','--max-filesize',String(size),'--dump-header',header,'--output',scratch,
      '--write-out','%{http_code}',String(url)],{signal:options.signal,maxBuffer:16384});
    const status=Number(stdout);
    const headers=new Headers();
    for(const match of (await readFile(header,'utf8')).matchAll(/^retry-after:\s*([^\r\n]+)\r?$/gim))headers.set('retry-after',match[1].trim());
    const body=[204,205,304].includes(status)?null:await readFile(scratch);
    return new Response(body,{status,headers});
  }catch(error){
    if(error.code===28||error.name==='AbortError')throw new DOMException('WDI request exceeded its time limit','TimeoutError');
    if([6,7,18,35,52,55,56].includes(error.code))throw new TypeError('WDI transport error (curl '+error.code+')');
    throw error;
  }finally{
    await Promise.all([rm(scratch,{force:true}),rm(header,{force:true})]);
  }
}
async function revision(){
  let failure;
  for(let attempt=0;attempt<3;attempt++){
    try{
      const response=await request(api+'source/2?format=json',{signal:AbortSignal.timeout(15000),redirect:'error',credentials:'omit',headers:{Accept:'application/json'}});
      if(!response.ok){await response.body?.cancel();throw new Error('source metadata HTTP '+response.status)}
      const source=(await readBounded(response,size))?.[1]?.[0];
      if(String(source?.id)!=='2'||!/^\d{4}-\d{2}-\d{2}$/.test(source.lastupdated))throw new Error('Invalid source metadata');
      return source.lastupdated;
    }catch(err){failure=err;await sleep(1000*2**attempt)}
  }
  throw failure;
}
const fetchedAt=stamp(),last=new Date(fetchedAt).getUTCFullYear(),updated=await revision();
const work=path.join(root,'checkpoints',updated+'-'+last);
const pages=path.join(work,'pages'), completed=path.join(work,'complete');
await mkdir(pages,{recursive:true});await mkdir(completed,{recursive:true});
log('Transport '+(process.env.WDI_BATCH_CLIENT==='curl'?'curl':'Node')+'; WDI source '+updated+'; coverage 1960–'+last+'; '+economies.length+' economies × '+codes.length+' indicators.');
let requests=0, pagesSaved=0;
async function saveFile(pathname,data){
  const tmp=pathname+'.partial';
  await writeFile(tmp,data);
  await rename(tmp,pathname);
}
function validateResult(code,data){
  if(data.code!==code||data.updated!==updated||data.last!==last||data.sha256!==sha(JSON.stringify(data.rows))||!Array.isArray(data.rows)||data.rows.length!==economies.length)
    throw new Error('Invalid checkpoint: '+code);
  const result=new Map(data.rows);
  if(result.size!==economies.length||!economies.every(code=>result.has(code)&&Array.isArray(result.get(code))))throw new Error('Incomplete economy identities: '+code);
  return result;
}
const series=new Map();
for(const code of codes){
  try{const data=JSON.parse(await readFile(path.join(completed,code+'.json'),'utf8'));series.set(code,validateResult(code,data))}
  catch(err){if(err.code!=='ENOENT')throw err}
}
if(series.size)log('Resumed '+series.size+' previously verified indicators for this exact WDI revision.');

function transport(code){
  return async (url,options)=>{
    const u=new URL(url);
    const page=u.searchParams.get('page');
    if(u.origin!=='https://api.worldbank.org'||u.pathname!=='/v2/country/all/indicator/'+code||
      u.searchParams.get('source')!=='2'||u.searchParams.get('date')!=='1960:'+last||
      u.searchParams.get('footnote')!=='y'||u.searchParams.get('per_page')!=='4000'||!/^[1-9][0-9]?$/.test(page))
      throw new Error('Unexpected upstream query');
    const pathname=path.join(pages,code+'-'+page+'.json');
    try{
      const raw=await readFile(pathname);
      if(raw.length>size)throw new Error('Oversized checkpoint page');
      return new Response(raw,{headers:{'content-type':'application/json'}});
    }catch(err){if(err.code!=='ENOENT')throw err}
    const started=Date.now();requests++;
    try{
      const response=await request(u,options);
      if(!response.ok){log(code+' page '+page+' HTTP '+response.status);return response}
      const raw=await readBounded(response,size),m=raw?.[0],rows=raw?.[1];
      const n=Number(page),perPage=4000,total=Number(m?.total);
      const noRows=n===1&&m&&m.page===0&&m.pages===0&&m.total===0&&m.sourceid===null&&m.lastupdated===null&&rows===null;
      const valid=m&&String(m.sourceid)==='2'&&m.lastupdated===updated&&Number(m.page)===n&&Number.isSafeInteger(total)&&total>0&&
        Array.isArray(rows)&&rows.length===Math.min(perPage,total-(n-1)*perPage)&&rows.every(row=>row?.indicator?.id===code);
      if(!noRows&&!valid)throw new Error(code+' page '+page+' stopped: WDI revision, series or count mismatch');
      const body=JSON.stringify(raw);
      await saveFile(pathname,body);
      pagesSaved++;
      return new Response(body,{headers:{'content-type':'application/json'}});
    }catch(err){
      log(code+' page '+page+' '+err.name+' at '+Math.round((Date.now()-started)/1000)+'s: '+err.message);
      throw err;
    }
  };
}

async function batch(workItems){
  const errors=[];let next=0;
  await Promise.all(Array.from({length:3},async()=>{
    while(next<workItems.length){
      const code=workItems[next++];
      try{
        const rows=[...(await collectIndicator(code,last,updated,{fetcher:transport(code)}))];
        const data={code,updated,last,sha256:sha(JSON.stringify(rows)),rows};
        series.set(code,validateResult(code,data));
        await saveFile(path.join(completed,code+'.json'),JSON.stringify(data));
        log('Verified '+code+' ('+series.size+'/'+codes.length+' indicators; '+rows.reduce((n,[,v])=>n+v.length,0)+' returned rows in catalog)');
      }catch(err){errors.push(code);log('Deferred '+code+': '+err.message)}
    }
  }));
  return errors;
}
let pending=codes.filter(code=>!series.has(code)), skipped=[], noProgress=0;
for(let i=0;i<pending.length;i+=6){
  const items=pending.slice(i,i+6);
  log('Batch '+(1+i/6)+'/'+Math.ceil(pending.length/6)+' started ('+items.length+' indicators)');
  const before=series.size;
  skipped.push(...await batch(items));
  log('Batch '+(1+i/6)+' complete; '+series.size+'/'+codes.length+' verified; '+pagesSaved+' pages saved this run.');
  noProgress=series.size===before?noProgress+1:0;
  if(noProgress>=2){log('Stopped after two batches without a complete indicator. Checkpoints retained.');break}
}
if(series.size<codes.length&&noProgress<2&&skipped.length&&skipped.length<=18){
  log('Rechecking '+skipped.length+' deferred indicators using verified page checkpoints.');
  await batch(skipped);
}
if(series.size!==codes.length){
  log('Coverage incomplete: '+series.size+'/'+codes.length+' indicators, '+pagesSaved+' saved source pages, '+requests+' upstream requests. No full snapshot produced.');
  process.exitCode=2;
}else{
  if(await revision()!==updated)throw new Error('WDI updated during the collection');
  const working=path.join(root,'verified-snapshot.partial'),snapshot=path.join(root,'verified-snapshot');
  await mkdir(working);
  try{
    const meta=await writeVersion(working,{updated,last,fetchedAt,series});
    await writeFile(path.join(working,'latest.json'),JSON.stringify(meta)+'\n',{flag:'wx'});
    await verifyCache(working);
    await rename(working,snapshot);
    log('Verified complete live snapshot '+meta.version+' ('+meta.economies*meta.indicators+' economy/indicator combinations).');
  }finally{await rm(working,{recursive:true,force:true})}
}
