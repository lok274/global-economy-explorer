import {createHash} from 'node:crypto';
import {mkdir,readFile,readdir,rename,rm,stat,writeFile,cp,lstat} from 'node:fs/promises';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {setTimeout as sleep} from 'node:timers/promises';
import {ECONOMIES,INDICATORS} from '../../review/simple-query.js';
import {FIRST_YEAR,GROUPS,MAX_SHARD_BYTES,SNAPSHOT_SCHEMA,validDate,validVersion,validateMetadata,validateShard} from '../../review/wdi-snapshot.js';
import {readBounded} from '../../review/query-transport.js';

const API='https://api.worldbank.org/v2/';
const ECONOMY_CODES=Object.keys(ECONOMIES).sort(),INDICATOR_CODES=Object.keys(INDICATORS).sort();
const PAGE_SIZE=4000,MAX_PAGES=12,MAX_API_BYTES=8*1024*1024;
const MAX_CACHE_BYTES=256*1024*1024;
const hex=bytes=>createHash('sha256').update(bytes).digest('hex');
const json=value=>JSON.stringify(value)+'\n';
const need=(ok,message)=>{if(!ok)throw Error(message)};
// A missing individual row is legitimate. A whole indicator disappearing is not
// safe to promote automatically, even when the provider returns HTTP 200.
const usable=(code,[,value,status])=>Number.isFinite(value)&&status!=='F'&&(code!=='AG.LND.TOTL.K2'||value>=0);
const filesExpected=ECONOMY_CODES.flatMap(economy=>GROUPS.map((_,group)=>economy+'/'+group+'.json'));

function isRefreshWeek(now){
 const monday=Date.UTC(1970,0,5);
 return Math.floor((+now-monday)/(7*86400000))%2===0;
}

async function requestJson(url,{fetcher=fetch,pause=sleep,signal}={}){
 let last;
 for(let attempt=0;attempt<3;attempt++){
  signal?.throwIfAborted();
  let wait=1000*2**attempt;
  try{
   const timeout=AbortSignal.timeout(30000);
   const res=await fetcher(url,{redirect:'error',credentials:'omit',signal:signal?AbortSignal.any([signal,timeout]):timeout,headers:{Accept:'application/json'}});
   if(res.ok)return await readBounded(res,MAX_API_BYTES);
   await res.body?.cancel().catch(()=>{});
   if(res.status!==429&&res.status<500)throw Object.assign(Error('WDI HTTP '+res.status),{permanent:true});
   const retry=res.headers.get('Retry-After');
   if(retry){
    const ms=/^\d+$/.test(retry)?Number(retry)*1000:Date.parse(retry)-Date.now();
    if(ms>60000)throw Object.assign(Error('WDI requested a longer retry window'),{permanent:true});
    if(Number.isFinite(ms))wait=Math.max(wait,ms);
   }
   last=Error('WDI HTTP '+res.status);
  }catch(error){
   signal?.throwIfAborted();
   if(error.permanent||error.code==='ERR_ENCODING_INVALID_ENCODED_DATA'||!['AbortError','TimeoutError','TypeError'].includes(error.name))throw error;
   last=error;
  }
  if(attempt<2)await pause(wait,undefined,{signal});
 }
 throw last;
}

async function readRevision(options){
 const reply=await requestJson(API+'source/2?format=json',options),source=reply?.[1]?.[0];
 need(Array.isArray(reply)&&reply.length===2&&Array.isArray(reply[1])&&reply[1].length===1&&
  (source?.id==='2'||source?.id===2)&&validDate(source.lastupdated),'WDI source metadata is incomplete or ambiguous');
 return source.lastupdated;
}

function collectPage(payload,{code,page,last,updated,prior},countries){
 const meta=payload?.[0],rows=payload?.[1];
 const noRows=meta&&[meta.page,meta.pages,meta.total].every(x=>x===0)&&meta.sourceid===null&&meta.lastupdated===null&&rows===null;
 need(!noRows,code+': empty WDI response');
 const pages=Number(meta?.pages),total=Number(meta?.total);
 need(Array.isArray(payload)&&payload.length===2&&String(meta?.sourceid)==='2'&&Number(meta.page)===page&&meta.lastupdated===updated&&
  Number.isSafeInteger(total)&&total>0&&Number.isSafeInteger(pages)&&pages===Math.ceil(total/PAGE_SIZE)&&pages<=MAX_PAGES&&page<=pages&&
  (!prior||prior.pages===pages&&prior.total===total)&&Array.isArray(rows)&&rows.length===Math.min(PAGE_SIZE,total-(page-1)*PAGE_SIZE),
  code+': incomplete or inconsistent WDI pagination');
 for(const row of rows){
  need(row?.indicator?.id===code&&typeof row.countryiso3code==='string','Unexpected WDI series identity');
  const group=countries.get(row.countryiso3code);
  if(!group)continue;
  const year=Number(row.date);
  need(typeof row.date==='string'&&/^\d{4}$/.test(row.date)&&year>=FIRST_YEAR&&year<=last&&!group.has(year)&&
   (row.value===null||typeof row.value==='number'&&Number.isFinite(row.value))&&
   typeof row.obs_status==='string'&&row.obs_status.length<=32&&
   (row.footnote==null||typeof row.footnote==='string'),code+': invalid or duplicate observation');
  group.set(year,[year,row.value,row.obs_status,(row.footnote||'').slice(0,2000)]);
 }
 return {pages,total,received:(prior?.received||0)+rows.length};
}

// Use the same coverage rules on completed source series and on the independently
// re-read snapshot. Only individual economies with usable observations count.
function addCoverage(stats,code,economy,rows){
 if(economy==='EUU')return;
 const count=rows.reduce((n,row)=>n+Number(usable(code,row)),0);
 if(count){stats.values+=count;stats.economies++}
}
function checkCoverage(code,stats,old){
 need(stats.values>0,code+': no usable WDI observations');
 if(old)need(stats.values*2>old.values&&stats.economies*2>old.economies,code+': WDI coverage regressed by at least half');
}
async function collectIndicator(code,last,updated,options,old){
 const rows=new Map(ECONOMY_CODES.map(code=>[code,new Map()]));
 let info,page=1;
 do{
  const route='country/all/indicator/'+code+'?source=2&date='+FIRST_YEAR+':'+last+'&format=json&per_page='+PAGE_SIZE+'&page='+page+'&footnote=y';
  info=collectPage(await requestJson(API+route,options),{code,page,last,updated,prior:info},rows);
  page++;
 }while(page<=info.pages);
 need(info.received===info.total,code+': row total mismatch');
 const series=new Map(),stats={values:0,economies:0};
 for(const [economy,years] of rows){
  const values=[...years.values()].sort((a,b)=>a[0]-b[0]);
  addCoverage(stats,code,economy,values);
  series.set(economy,values);
 }
 checkCoverage(code,stats,old);
 return series;
}

async function collect({now=()=>new Date(),fetcher=fetch,pause=sleep,concurrency=3}={},prior){
 need(Number.isInteger(concurrency)&&concurrency>=1&&concurrency<=4,'Invalid WDI concurrency');
 const started=now(),last=started.getUTCFullYear(),fetchedAt=started.toISOString();
 need(!prior||fetchedAt>=prior.meta.fetchedAt,'WDI retrieval date regressed');
 const updated=await readRevision({fetcher,pause});
 need(!prior||updated>=prior.meta.updated,'WDI source date regressed');
 need(updated<=fetchedAt.slice(0,10),'WDI source date exceeds retrieval date');
 const batch=new AbortController(),options={fetcher,pause,signal:batch.signal};
 const series=new Map();let next=0,failure;
 async function worker(){
  while(!failure&&next<INDICATOR_CODES.length){
   const code=INDICATOR_CODES[next++];
   try{series.set(code,await collectIndicator(code,last,updated,options,prior?.coverage.get(code)))}
   catch(error){
    if(!failure){
     failure=Error(code+': '+error.message,{cause:error});
     batch.abort();
    }
   }
  }
 }
 await Promise.all(Array.from({length:concurrency},worker));
 if(failure)throw failure;
 need(await readRevision({fetcher,pause})===updated,'WDI updated during the collection');
 return {updated,last,fetchedAt,series};
}

function versionFor(metadata,files){return hex(json({metadata,files:files.map(({path,digest,bytes})=>({path,digest,bytes}))}))}
async function safeRead(file,limit){
 const info=await lstat(file);
 need(info.isFile()&&!info.isSymbolicLink()&&info.size<=limit,'Invalid snapshot file');
 return readFile(file);
}
async function regularDirectory(file){
 const info=await lstat(file);
 need(info.isDirectory()&&!info.isSymbolicLink(),'Invalid snapshot directory');
}
async function writeVersion(dir,{updated,last,fetchedAt,series}){
 const bare={schema:SNAPSHOT_SCHEMA,updated,fetchedAt,first:FIRST_YEAR,last,economies:ECONOMY_CODES.length,indicators:INDICATOR_CODES.length};
 const shards=[],files=[];
 for(const economy of ECONOMY_CODES){
  for(let group=0;group<GROUPS.length;group++){
   const shard={economy,group,series:Object.fromEntries(GROUPS[group].map(code=>[code,series.get(code)?.get(economy)]))};
   const body=json(shard);
   shards.push(shard);
   files.push({path:economy+'/'+group+'.json',digest:hex(body),bytes:Buffer.byteLength(body)});
  }
 }
 const version=versionFor(bare,files),meta=validateMetadata({...bare,version});
 const target=path.join(dir,version);
 await mkdir(target);
 let currentEconomy;
 for(let i=0;i<files.length;i++){
  const data={version,...shards[i]},entry=files[i];
  validateShard(data,meta,data.economy,data.group);
  if(currentEconomy!==data.economy){currentEconomy=data.economy;await mkdir(path.join(target,currentEconomy))}
  const body=json(data);
  need(Buffer.byteLength(body)<=MAX_SHARD_BYTES,'Snapshot shard exceeds its transport limit');
  await writeFile(path.join(target,entry.path),body,{flag:'wx'});
 }
 await writeFile(path.join(target,'manifest.json'),json({...meta,files}),{flag:'wx'});
 return meta;
}
async function verifyVersion(dir,version){
 const target=path.join(dir,version);
 await regularDirectory(target);
 const m=validateMetadata(JSON.parse(await safeRead(path.join(target,'manifest.json'),1024*1024)));
 const {files,version:actual,...bare}=m;
 need(actual===version&&Array.isArray(files)&&files.length===filesExpected.length&&versionFor(bare,files)===version,'Snapshot manifest identity mismatch');
 need(JSON.stringify((await readdir(target)).sort())===JSON.stringify([...ECONOMY_CODES,'manifest.json'].sort()),'Unexpected snapshot members');
 let total=0;
 const coverage=new Map(INDICATOR_CODES.map(code=>[code,{values:0,economies:0}]));
 for(const economy of ECONOMY_CODES){
  const folder=path.join(target,economy);await regularDirectory(folder);
  need(JSON.stringify((await readdir(folder)).sort())===JSON.stringify(GROUPS.map((_,i)=>i+'.json').sort()),'Unexpected economy shards');
 }
 for(const [i,entry] of files.entries()){
  need(entry.path===filesExpected[i]&&validVersion(entry.digest),'Unexpected snapshot file declaration');
  const body=await safeRead(path.join(target,entry.path),MAX_SHARD_BYTES);
  const [economy,group]=entry.path.split('/');
  const {version:shardVersion,...shard}=JSON.parse(body);
  const canonical=json(shard);
  need(shardVersion===version&&body.equals(Buffer.from(json({version,...shard})))&&hex(canonical)===entry.digest&&Buffer.byteLength(canonical)===entry.bytes,'Snapshot shard bytes mismatch');
  validateShard({version:shardVersion,...shard},m,economy,Number(group.slice(0,-5)));
  for(const [code,rows] of Object.entries(shard.series))addCoverage(coverage.get(code),code,economy,rows);
  need((total+=body.length)<=MAX_CACHE_BYTES,'Snapshot exceeds its storage limit');
 }
 return {meta:bare,total,coverage};
}
// Structural verification also serves sparse offline fixtures. The refresh,
// import and Pages paths additionally require publishable coverage.
function verifyCoverage(current,prior){
 if(prior)need(current.meta.updated>=prior.meta.updated&&current.meta.fetchedAt>=prior.meta.fetchedAt,
  'WDI source or retrieval date regressed');
 for(const [code,stats] of current.coverage)checkCoverage(code,stats,prior?.coverage.get(code));
}
async function inspectCache(dir,{forRelease=false}={}){
 await regularDirectory(dir);
 const pointer=validateMetadata(JSON.parse(await safeRead(path.join(dir,'latest.json'),4096)));
 const versions=(await readdir(dir)).filter(name=>name!=='latest.json').sort();
 need(versions.length>=1&&versions.length<=2&&versions.every(validVersion)&&versions.includes(pointer.version),'Invalid snapshot retention');
 let bytes=0,current,prior;
 for(const version of versions){
  const result=await verifyVersion(dir,version);
  bytes+=result.total;
  if(version===pointer.version){
   const {version,...bare}=pointer;
   need(json(bare)===json(result.meta),'Snapshot pointer differs from its version');
   current=result;
  }else prior=result;
 }
 need(bytes<=MAX_CACHE_BYTES,'Snapshot cache exceeds its storage limit');
 if(forRelease)verifyCoverage(current,prior);
 return {pointer,current};
}
async function verifyCache(dir,options){
 return (await inspectCache(dir,options)).pointer;
}

async function refresh(destination,previous,options={}){
 const cache=previous?await inspectCache(previous,{forRelease:true}):null;
 const work=destination+'.partial';
 try{await lstat(destination);throw Error('Snapshot destination already exists')}
 catch(error){if(error.code!=='ENOENT')throw error}
 await mkdir(work);
 try{
  const current=await writeVersion(work,await collect(options,cache?.current));
  const prior=cache?.pointer.version;
  if(prior&&prior!==current.version)await cp(path.join(previous,prior),path.join(work,prior),{recursive:true,errorOnExist:true,force:false});
  await writeFile(path.join(work,'latest.json'),json(current),{flag:'wx'});
  await verifyCache(work,{forRelease:true});
  await rename(work,destination);
  return current;
 }finally{await rm(work,{recursive:true,force:true})}
}

async function main(){
 const [mode,output,previous]=process.argv.slice(2);
 if(mode==='--due'){process.stdout.write(isRefreshWeek(new Date())?'true\n':'false\n');return}
 if(mode==='--verify'&&output){console.log(json(await verifyCache(output,{forRelease:true})));return}
 if(mode==='--refresh'&&output){console.log(json(await refresh(output,previous)));return}
 throw Error('Use --due | --verify DIR | --refresh NEW_DIR [PREVIOUS_CACHE]');
}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href){
 main().catch(error=>{console.error('WDI snapshot: '+error.message);process.exitCode=1});
}
export {isRefreshWeek,collect,collectIndicator,writeVersion,verifyCache,refresh};
