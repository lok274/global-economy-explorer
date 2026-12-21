// Server-side/CLI ETL. This module is NEVER part of either browser runtime.
// No publication API, credentials, external dependencies or automated git writes.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'../..'),imports=path.join(root,'data/imports');
const catalogFile=path.join(root,'data/wdi-batch-catalog.js');
const baselineDir=path.join(imports,'wdi-core-001');
const json=v=>JSON.stringify(v,null,2)+'\n';
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const requireOk=(ok,msg)=>{if(!ok)throw Error(msg)};
const parse=(b,label)=>{try{return JSON.parse(b)}catch{throw Error('Invalid JSON: '+label)}};
const hex=/^[a-f0-9]{64}$/;
const date=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;
const folderPattern=/^wdi-core-(?:001|[a-f0-9]{24})$/;
const etlVersion='wdi-etl-1.0.0';
const REFRESH_MAX_AGE_MS=7*24*60*60*1000;
const legacyHash='a5418722f1bab5781b6fc4f9e4d5b14302fce005138518a3e5f4a705f403a83f';
const config=()=>{const b=fs.readFileSync(path.join(baselineDir,'manifest.json'));requireOk(sha(b)===legacyHash,'Legacy configuration was changed');return parse(b,'legacy manifest')};
const readFile=(dir,file)=>{
  requireOk(/^(?:(?:metadata|crosscheck|drafts)\/)?[A-Za-z0-9._-]+\.(?:json|csv)$/.test(file)&&!file.includes('..'),'Unsafe file path: '+file);
  const p=path.join(dir,file),st=fs.lstatSync(p);
  requireOk(st.isFile()&&!st.isSymbolicLink()&&st.size<=8*1024*1024&&fs.realpathSync(p)===path.resolve(p),'Invalid artifact file: '+file);
  return fs.readFileSync(p);
};
function pin(dir,file,hash){const b=readFile(dir,file);requireOk(hex.test(hash)&&sha(b)===hash,'SHA-256 mismatch: '+file);return b}
async function catalog(){
  const {WDI_BATCHES}=await import('../../data/wdi-batch-catalog.js');
  requireOk(WDI_BATCHES.length>0&&WDI_BATCHES[0].folder==='wdi-core-001','Missing baseline');
  const seen=new Set();
  for(const x of WDI_BATCHES){requireOk(folderPattern.test(x.folder)&&x.id===x.folder.toUpperCase()&&!seen.has(x.folder)&&hex.test(x.manifestSha256)&&hex.test(x.summarySha256),'Invalid batch catalog');seen.add(x.folder)}
  requireOk(WDI_BATCHES[0].manifestSha256===legacyHash,'Baseline manifest must remain immutable');
  return WDI_BATCHES;
}
function getRegistered(entry){
  const dir=path.join(imports,entry.folder),manifest=parse(pin(dir,'manifest.json',entry.manifestSha256),'registered manifest');
  requireOk(manifest.batchId===entry.id,'Catalog batch mismatch');
  pin(dir,'summary.json',entry.summarySha256);
  return {dir,manifest,entry};
}
function sourceDate(payload){const row=payload?.[1]?.[0];requireOk(row?.id==='2'&&date(row.lastupdated),'Invalid WDI source metadata');return row.lastupdated}
function params(first,last){
  const c=config();requireOk(Number.isSafeInteger(first)&&Number.isSafeInteger(last)&&first===c.firstYear&&last>=c.lastYear&&last-first+1<=38,'Requested year range must start at 2015 and fit one API page (max 38 years)');
  return c;
}
function requests(first,last){
  const c=params(first,last),prefix='https://api.worldbank.org/v2/',countries=c.economyIds.join(';');
  const list=[{file:'metadata/source.json',url:c.sourceMetadataUrl}];
  for(const s of c.series){
    const base=prefix+'country/'+countries+'/indicator/'+s.code;
    list.push({file:s.code+'.json',url:base+'?source=2&date='+first+':'+last+'&format=json&per_page=1000&footnote=y'},
      {file:'metadata/'+s.code+'.json',url:s.metadataUrl},
      {file:'crosscheck/'+s.code+'.json',url:base+'?date='+first+':'+last+'&format=json&source=2&per_page=500'});
  }
  list.push({file:'metadata/source-after.json',url:c.sourceMetadataUrl});
  return list;
}
async function fetchBytes(url,{fetcher=globalThis.fetch,timeoutMs=30000,wait=ms=>new Promise(r=>setTimeout(r,ms)),attempts=3,signal}={}){
  requireOk(new URL(url).origin==='https://api.worldbank.org','Only World Bank API is allowed');
  let last;
  for(let i=0;i<attempts;i++){
    try{
      const res=await fetcher(url,{signal:signal?AbortSignal.any([signal,AbortSignal.timeout(timeoutMs)]):AbortSignal.timeout(timeoutMs),redirect:'error',headers:{Accept:'application/json'}});
      if(!res.ok){const err=Error('HTTP '+res.status);err.permanent=res.status!==429&&res.status<500;throw err}
      requireOk(res.body,'Empty HTTP response');
      const reader=res.body.getReader(),parts=[];let size=0;
      const cancel=()=>{void reader.cancel().catch(()=>{})};
      if(signal?.aborted)cancel();else signal?.addEventListener('abort',cancel,{once:true});
      try{for(;;){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>8*1024*1024){const e=Error('API response exceeded 8 MiB');e.permanent=true;throw e}parts.push(Buffer.from(value))}}
      finally{signal?.removeEventListener('abort',cancel);await reader.cancel().catch(()=>{})}
      const b=Buffer.concat(parts);parse(b,url);return b;
    }catch(e){last=e;if(e.permanent||i===attempts-1)break;await wait(1000*2**i)}
  }
  throw Error('WDI extract failed: '+url+' — '+last.message,{cause:last});
}
async function extract(first,last,options={}){
  const snapshots=new Map();
  for(const r of requests(first,last)){
    options.log?.('Extract '+r.file);
    snapshots.set(r.file,r.file==='metadata/source.json'&&options.initialSource!==undefined?options.initialSource:await fetchBytes(r.url,options));
  }
  return snapshots;
}
// An unchanged source timestamp/metadata is only a bounded scheduling hint, not proof of unchanged rows.
function refreshDecision(previous,lastYear,now,initialSource){
  const m=previous.manifest,sourceLastUpdated=sourceDate(parse(initialSource,'refresh source'));
  requireOk(Number.isFinite(+now)&&sourceLastUpdated>=m.sourceLastUpdated&&sourceLastUpdated<=now.toISOString().slice(0,10),'Source refresh date regressed or is in the future');
  const acquired=Date.parse(m.retrievedAtUtc),age=+now-acquired;
  const comparable=m.etlVersion===etlVersion&&m.series.every(s=>s.crosscheck)&&hex.test(m.sourceMetadataAfterSha256||'');
  let reason='recent-verified-source-metadata-match';
  if(lastYear!==m.lastYear)reason='annual-coverage-expanded';
  else if(!comparable)reason='full-verification-required';
  else if(sourceLastUpdated!==m.sourceLastUpdated)reason='source-date-changed';
  else if(sha(initialSource)!==m.sourceMetadataSha256||sha(initialSource)!==m.sourceMetadataAfterSha256)reason='source-metadata-bytes-changed';
  else if(!Number.isFinite(age)||age<0||age>=REFRESH_MAX_AGE_MS)reason='full-verification-due';
  return {policy:'wdi-refresh-v1',action:reason==='recent-verified-source-metadata-match'?'defer':'full',reason,
    checkedAt:now.toISOString(),baselineId:previous.entry.id,baselineManifestSha256:previous.entry.manifestSha256,
    baselineRetrievedAtUtc:m.retrievedAtUtc??null,sourceLastUpdated,sourceMetadataSha256:sha(initialSource),requestedLastYear:lastYear,
    maxAgeDays:REFRESH_MAX_AGE_MS/86400000};
}
function manifestFor(snapshots,first,last,retrievedAtUtc,previous){
  const c=params(first,last),req=requests(first,last),get=f=>{const b=snapshots.get(f);requireOk(Buffer.isBuffer(b),'Missing snapshot '+f);return b};
  requireOk(snapshots.size===req.length,'Unexpected snapshots');
  const stamp=new Date(retrievedAtUtc);requireOk(Number.isFinite(+stamp)&&stamp.toISOString()===retrievedAtUtc,'Invalid retrieval timestamp');
  const sourceLastUpdated=sourceDate(parse(get('metadata/source.json'),'source'));
  requireOk(sourceLastUpdated===sourceDate(parse(get('metadata/source-after.json'),'source-after')),'WDI source updated during extraction; retry entire batch');
  requireOk(sourceLastUpdated>=previous.manifest.sourceLastUpdated&&sourceLastUpdated<=stamp.toISOString().slice(0,10)&&last<stamp.getUTCFullYear(),'Source date or requested annual period is invalid');
  const fingerprints=req.map(r=>({path:r.file,url:r.url,sha256:sha(get(r.file))}));
  const snapshotVersion=sha(json({etlVersion,first,last,fingerprints})),suffix=snapshotVersion.slice(0,24);
  const m={...c,batchId:'WDI-CORE-'+suffix.toUpperCase(),etlVersion,sourceVersion:'WDI-'+sourceLastUpdated+'-'+suffix,
    firstYear:first,lastYear:last,editor:'WDI ETL Pipeline',retrievedAt:stamp.toISOString().slice(0,10),retrievedAtUtc,sourceLastUpdated,
    sourceMetadataSha256:sha(get('metadata/source.json')),sourceMetadataAfterSha256:sha(get('metadata/source-after.json')),
    snapshotVersion,previousBatch:{id:previous.entry.id,manifestSha256:previous.entry.manifestSha256},
    series:c.series.map(s=>{
      const raw=req.find(r=>r.file===s.rawPath),cross=req.find(r=>r.file==='crosscheck/'+s.rawPath);
      return {...s,rawUrl:raw.url,rawSha256:sha(get(raw.file)),metadataSha256:sha(get(s.metadataPath)),
        crosscheck:{path:cross.file,url:cross.url,sha256:sha(get(cross.file)),matchedRows:c.economyIds.length*(last-first+1)}};
    })};
  return m;
}
function inputsFrom(m,get){
  const input={source:parse(get(m.sourceMetadataPath),'source'),raw:{},metadata:{},crosscheck:{}};
  for(const s of m.series){input.raw[s.code]=parse(get(s.rawPath),s.rawPath);input.metadata[s.code]=parse(get(s.metadataPath),s.metadataPath);if(s.crosscheck)input.crosscheck[s.code]=parse(get(s.crosscheck.path),s.crosscheck.path)}
  return input;
}
function previousInputs(previous){
  const {dir,manifest:m}=previous;
  const hashes=new Map([[m.sourceMetadataPath,m.sourceMetadataSha256]]);
  for(const s of m.series){hashes.set(s.rawPath,s.rawSha256);hashes.set(s.metadataPath,s.metadataSha256);if(s.crosscheck)hashes.set(s.crosscheck.path,s.crosscheck.sha256)}
  return inputsFrom(m,f=>pin(dir,f,hashes.get(f)));
}
function diffRows(m,inputs,old,oldInputs){
  const count={unchanged:0,added:0,removed:0,valueChanged:0,missingToValue:0,valueToMissing:0,statusOrFootnoteChanged:0};
  const changes=[],metadataChanges=[];
  for(const s of m.series){
    const key=r=>r.countryiso3code+':'+r.date,prior=new Map(oldInputs.raw[s.code][1].map(r=>[key(r),r]));
    for(const r of inputs.raw[s.code][1]){
      const before=prior.get(key(r));prior.delete(key(r));
      let kind=!before?'added':before.value===null&&r.value!==null?'missingToValue':before.value!==null&&r.value===null?'valueToMissing':before.value!==r.value?'valueChanged':(before.obs_status!==r.obs_status||(before.footnote||'')!==(r.footnote||''))?'statusOrFootnoteChanged':'unchanged';
      count[kind]++;
      if(kind!=='unchanged')changes.push({series:s.code,economy:r.countryiso3code,year:Number(r.date),kind,previous:before?{value:before.value,status:before.obs_status,footnote:before.footnote??null}:null,next:{value:r.value,status:r.obs_status,footnote:r.footnote??null}});
    }
    for(const r of prior.values()){count.removed++;changes.push({series:s.code,economy:r.countryiso3code,year:Number(r.date),kind:'removed',previous:{value:r.value,status:r.obs_status,footnote:r.footnote??null},next:null})}
    if(JSON.stringify(oldInputs.metadata[s.code])!==JSON.stringify(inputs.metadata[s.code]))metadataChanges.push(s.code);
  }
  return {baseline:old.batchId,counts:count,metadataChanges,changes};
}
async function derive(m,snapshots,previous){
  const {evidenceContext}=await import('../../data/evidence-contracts.js');
  const {compileVersionedEvidence}=await import('../../data/evidence-version-router.js');
  const {buildWdiCoreDraft,wdiDraftCsv}=await import('../../data/wdi-core-staging.js');
  const ctx=evidenceContext(),inputs=inputsFrom(m,f=>snapshots.get(f));
  for(const s of m.series){
    for(const response of [inputs.raw[s.code],inputs.crosscheck[s.code]])requireOk(Number(response?.[0]?.page)===1,'API page index must be 1');
  }
  const stage=buildWdiCoreDraft(m,inputs,ctx),b=stage.bundle,rows=Object.values(b.observations).flat();
  const projection=compileVersionedEvidence(b,ctx);
  requireOk(projection.valid&&projection.sources.length===0&&projection.citations.length===0&&projection.claims.length===0&&Object.values(projection.observations).flat().length===0,'Draft contract or publication isolation failed: '+JSON.stringify(projection.issues.slice(0,5)));
  requireOk(stage.summary.machineRechecked===rows.length,'All rows must pass same-provider second query');
  requireOk(rows.every(o=>o.publicationStatus==='draft'&&o.review===null&&o.publishedAt===null),'Non-draft observation');
  requireOk(rows.every(o=>o.value===null||(o.indicatorId!=='unemployment'||o.value>=0&&o.value<=100)&&(o.indicatorId!=='gdp_nominal'||o.value>=0)),'GDP or unemployment outside valid domain');
  const diff=diffRows(m,inputs,previous.manifest,previousInputs(previous));requireOk(diff.counts.removed===0,'Historical rows removed; shrinking coverage not allowed');
  const out=new Map(snapshots);
  out.set('manifest.json',Buffer.from(json(m)));
  const drafts=[];
  for(const s of m.series){
    const records=rows.filter(o=>o.seriesCode===s.code),ids=new Set(records.map(o=>o.id));
    const bundle={schemaVersion:b.schemaVersion,sources:b.sources,citations:b.citations.filter(c=>ids.has(c.target.id)),claims:[],observations:{reported:records.filter(o=>o.status==='reported'),estimate:records.filter(o=>o.status==='estimate'),forecast:[]}};
    const file='drafts/'+s.code+'.json',bytes=Buffer.from(JSON.stringify(bundle)+'\n');out.set(file,bytes);drafts.push({path:file,sha256:sha(bytes)});
  }
  out.set('summary.json',Buffer.from(json({batchId:m.batchId,sourceVersion:m.sourceVersion,publicationStatus:'draft',review:null,...stage.summary,drafts})));
  out.set('changes.json',Buffer.from(json(diff)));
  out.set('draft-review.csv',Buffer.from(wdiDraftCsv(b,m,rows,new Date(m.retrievedAtUtc))));
  out.set('quality.json',Buffer.from(json({etlVersion,batchId:m.batchId,snapshotVersion:m.snapshotVersion,publicationStatus:'draft',review:null,readyForHumanReview:true,approvedForFormalUse:false,records:rows.length,machineRechecked:stage.summary.machineRechecked,missing:stage.summary.missing,...{checks:['complete-grid','unique-records','pinned-raw-and-metadata','same-source-version-before-and-after','second-query-value-and-status','evidence-contract','zero-publication-projection','numeric-domain','revision-diff']},warnings:['Same-provider repeat query is not independent verification.','Review status, methodology, precise period, license and missing values independently.','Metadata and values may revise; proposed modes cannot be published automatically.']})));
  return out;
}
function previousFor(m,entries){
  const entry=entries.find(e=>e.id===m.previousBatch?.id&&e.manifestSha256===m.previousBatch?.manifestSha256);
  requireOk(entry,'Unknown or changed prior registered batch');
  return getRegistered(entry);
}
function enumerate(dir){
  const out=[];
  function visit(rel){for(const e of fs.readdirSync(path.join(dir,rel),{withFileTypes:true})){const name=path.posix.join(rel,e.name);requireOk(!e.isSymbolicLink(),'Symlink in artifact: '+name);if(e.isDirectory())visit(name);else{requireOk(e.isFile(),'Non-file: '+name);out.push(name)}}}
  visit('');return out.sort();
}
async function verify(dir,entries=undefined){
  entries??=await catalog();const m=parse(readFile(dir,'manifest.json'),'manifest'),previous=previousFor(m,entries);
  requireOk(m.etlVersion===etlVersion&&m.lastYear>=previous.manifest.lastYear,'ETL version or range mismatch');
  const snapshots=new Map(requests(m.firstYear,m.lastYear).map(r=>[r.file,readFile(dir,r.file)]));
  const expected=manifestFor(snapshots,m.firstYear,m.lastYear,m.retrievedAtUtc,previous);
  requireOk(json(m)===json(expected),'Manifest not reproducible from pinned inputs');
  const files=await derive(expected,snapshots,previous);
  requireOk(JSON.stringify(enumerate(dir))===JSON.stringify([...files.keys()].sort()),'Unexpected or missing artifact files');
  for(const [file,bytes] of files)requireOk(readFile(dir,file).equals(bytes),'Artifact differs: '+file);
  return {manifest:m,files};
}
function writeNew(dir,files){
  requireOk(!fs.existsSync(dir),'Refusing to overwrite '+dir);
  fs.mkdirSync(path.dirname(dir),{recursive:true});
  const temp=fs.mkdtempSync(path.join(path.dirname(dir),'.wdi-etl-'));
  try{
    for(const [file,bytes] of files){const p=path.join(temp,file);fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,bytes,{flag:'wx'})}
    requireOk(!fs.existsSync(dir),'Target appeared during write: '+dir);
    fs.renameSync(temp,dir);
  }finally{fs.rmSync(temp,{recursive:true,force:true})}
}
async function run({out,lastYear,clock=()=>new Date(),extractor=extract,log=console.log,mode='full',fetcher=globalThis.fetch,wait}){
  requireOk(mode==='full'||mode==='adaptive','Refresh mode must be full or adaptive');
  const entries=await catalog();await verifyRegistered(entries);
  const previous=getRegistered(entries.at(-1)),first=previous.manifest.firstYear,start=clock();
  lastYear??=start.getUTCFullYear()-1;
  requireOk(lastYear>=previous.manifest.lastYear&&lastYear<start.getUTCFullYear(),'Year must include previous coverage and be a completed UTC calendar year');
  const plan=requests(first,lastYear),options={log,fetcher,wait};
  let refresh={policy:'wdi-refresh-v1',action:'full',reason:'explicit-full-refresh',baselineId:previous.entry.id,requestedLastYear:lastYear};
  if(mode==='adaptive'){
    const initialSource=await fetchBytes(plan[0].url,options);
    refresh=refreshDecision(previous,lastYear,clock(),initialSource);
    if(refresh.action==='defer'){
      log('Deferred full acquisition: source metadata matches recent verified baseline; row freshness NOT checked.');
      return {status:'deferred-metadata-match',reused:false,refresh:{...refresh,mode,endpointCount:1,fullDataCheck:'not-performed',publicationStatus:'not-published'}};
    }
    options.initialSource=initialSource;
  }
  const snapshots=await extractor(first,lastYear,options);
  if(options.initialSource)requireOk(snapshots.get(plan[0].file)?.equals(options.initialSource),'Full refresh must retain the initial source response');
  const m=manifestFor(snapshots,first,lastYear,clock().toISOString(),previous),folder=m.batchId.toLowerCase();
  refresh={...refresh,mode,endpointCount:plan.length,fullDataCheck:'verified',sourceLastUpdated:m.sourceLastUpdated,publicationStatus:'draft'};
  const result=(dir,reused)=>({status:reused?'verified-existing-draft':'verified-new-draft',dir,reused,refresh});
  const registered=entries.find(e=>e.id===m.batchId);
  if(registered){const dir=path.join(imports,registered.folder);await verify(dir,entries);log('Already registered; no new batch: '+m.batchId);return result(dir,true)}
  const dir=path.resolve(out,folder);
  if(fs.existsSync(dir)){const existing=await verify(dir,entries);requireOk(existing.manifest.snapshotVersion===m.snapshotVersion&&existing.manifest.previousBatch.id===previous.entry.id,'Existing batch fingerprint or baseline mismatch');log('Existing verified draft reused: '+dir);return result(dir,true)}
  const files=await derive(m,snapshots,previous);
  writeNew(dir,files);await verify(dir,entries);log('Stored verified DRAFT: '+dir);return result(dir,false);
}
async function register(dir){
  const entries=await catalog(),result=await verify(path.resolve(dir),entries),m=result.manifest,folder=m.batchId.toLowerCase();
  requireOk(folderPattern.test(folder),'Unsafe batch folder');
  const existing=entries.find(e=>e.id===m.batchId);
  if(existing){getRegistered(existing);requireOk(existing.manifestSha256===sha(result.files.get('manifest.json')),'ID already registered with different manifest');return {folder,reused:true}}
  requireOk(m.previousBatch.id===entries.at(-1).id,'Batch baseline is not current; re-extract against latest registered batch');
  const item={id:m.batchId,folder,manifestSha256:sha(result.files.get('manifest.json')),summarySha256:sha(result.files.get('summary.json'))};
  writeNew(path.join(imports,folder),result.files);
  const next=[...entries,item];
  const content='// Registered immutable WDI drafts only; generated by the explicit ETL register command.\nconst WDI_BATCHES = Object.freeze('+json(next).trimEnd()+'.map(Object.freeze));\nexport { WDI_BATCHES };\n';
  const temp=catalogFile+'.tmp';fs.writeFileSync(temp,content,{flag:'wx'});
  try{fs.renameSync(temp,catalogFile)}finally{fs.rmSync(temp,{force:true})}
  return {folder,reused:false};
}
async function verifyRegistered(entries=undefined){
  entries??=await catalog();
  requireOk(JSON.stringify(fs.readdirSync(imports).sort())===JSON.stringify(entries.map(e=>e.folder).sort()),'Unregistered or missing import directory');
  for(let i=0;i<entries.length;i++){const entry=entries[i],{dir,manifest}=getRegistered(entry);
    if(i){requireOk(manifest.previousBatch?.id===entries[i-1].id,'Registered batch chain is not sequential');await verify(dir,entries)}
  }
  return entries.length;
}
module.exports={config,requests,fetchBytes,extract,manifestFor,derive,verify,run,register,verifyRegistered,catalog,getRegistered,sha,writeNew,diffRows,refreshDecision,REFRESH_MAX_AGE_MS};
