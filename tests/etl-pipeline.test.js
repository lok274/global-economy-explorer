// Offline regression only: synthetic, deterministic response variants stay in OS temp.
// Do not register fixture artifacts in the real repository.
const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),crypto=require('node:crypto'),{execFileSync}=require('node:child_process');
const {config,requests,fetchBytes,manifestFor,derive,verify,run,catalog,getRegistered,sha,writeNew,verifyRegistered,refreshDecision,REFRESH_MAX_AGE_MS}=require('../scripts/etl/wdi');
const root=path.resolve(__dirname,'..'),baseDir=path.join(root,'data/imports/wdi-core-001');
const clock=()=>new Date('2026-12-18T02:00:00.000Z');
const read=(p)=>fs.readFileSync(path.join(baseDir,p));
const buffer=v=>Buffer.from(JSON.stringify(v));
let checks=0;
const ok=(value,message)=>{assert.ok(value,message);checks++};
const eq=(value,expected,message)=>{assert.deepEqual(value,expected,message);checks++};
const rejects=async(fn,pattern)=>{await assert.rejects(fn,pattern);checks++};
const throws=(fn,pattern)=>{assert.throws(fn,pattern);checks++};
(async()=>{
 const temp=fs.mkdtempSync(path.join(os.tmpdir(),'wdi-etl-test-'));
 try{
   const entries=await catalog(),previous=getRegistered(entries[0]),c=config(),query=requests(2015,2025),mock=new Map();
   eq(query.length,17,'source before and after, five raw, five metadata, five second queries');
   ok(query.every(x=>new URL(x.url).origin==='https://api.worldbank.org'),'provider origin pinned');
   for(const r of query){
     // ILO secondary query is a synthetic fixture derived from the first response, NOT new evidence.
     mock.set(r.file,fs.existsSync(path.join(baseDir,r.file))?read(r.file):r.file==='metadata/source-after.json'?read('metadata/source.json'):read('SL.UEM.TOTL.ZS.json'));
   }
   let tries=0;
   eq((await fetchBytes(query[0].url,{fetcher:async()=>{tries++;return tries<3?new Response('',{status:503}):new Response(mock.get(query[0].file))},wait:async()=>{}})).toString(),mock.get(query[0].file).toString(),'retry transient HTTP');
   eq(tries,3,'bounded retry');
   tries=0;await rejects(()=>fetchBytes(query[0].url,{fetcher:async()=>{tries++;return new Response('',{status:404})},wait:async()=>{}}),/HTTP 404/);
   eq(tries,1,'non-retryable HTTP errors');
   await rejects(()=>fetchBytes('https://example.com/',{}),/Only World Bank/);
   await rejects(()=>fetchBytes(query[0].url,{fetcher:async()=>new Response('not JSON'),wait:async()=>{},attempts:1}),/Invalid JSON/);
   throws(()=>requests(2016,2025),/range/);throws(()=>requests(2015,2053),/range/);
   const m=manifestFor(mock,2015,2025,clock().toISOString(),previous);
   ok(m.batchId.startsWith('WDI-CORE-')&&m.batchId!=='WDI-CORE-001','new content address');
   eq(m.publicationStatus,'draft');eq(m.review,null);eq(m.publishedAt,null);
   const files=await derive(m,mock,previous),summary=JSON.parse(files.get('summary.json')),quality=JSON.parse(files.get('quality.json')),diff=JSON.parse(files.get('changes.json'));
   eq(summary.records,715);eq(summary.values,712);eq(summary.missing,3);eq(summary.machineRechecked,715);eq(quality.approvedForFormalUse,false);eq(diff.counts.unchanged,715);eq(diff.counts.removed,0);
   eq(files.get('draft-review.csv')[0],239,'UTF-8 BOM');
   ok(files.get('draft-review.csv').toString().includes('"pending_human_review"'),'CSV stamped draft');
   const alt=new Map(mock),code='NY.GDP.MKTP.CD',r=JSON.parse(mock.get(code+'.json')),cross=JSON.parse(mock.get('crosscheck/'+code+'.json'));
   r[1][0].value+=100;cross[1].find(x=>x.date===r[1][0].date&&x.countryiso3code===r[1][0].countryiso3code).value=r[1][0].value;
   alt.set(code+'.json',buffer(r));alt.set('crosscheck/'+code+'.json',buffer(cross));
   const changed=manifestFor(alt,2015,2025,clock().toISOString(),previous);
   ok(changed.snapshotVersion!==m.snapshotVersion,'raw revision changes version');
   eq(JSON.parse((await derive(changed,alt,previous)).get('changes.json')).counts.valueChanged,1,'diff detects historical revision');
   const mismatch=new Map(alt);mismatch.set('crosscheck/'+code+'.json',mock.get('crosscheck/'+code+'.json'));
   await rejects(()=>derive(manifestFor(mismatch,2015,2025,clock().toISOString(),previous),mismatch,previous),/不一致/);
   const missing=new Map(mock),rr=JSON.parse(missing.get(code+'.json'));rr[1].pop();missing.set(code+'.json',buffer(rr));
   await rejects(()=>derive(manifestFor(missing,2015,2025,clock().toISOString(),previous),missing,previous),/記錄數/);
   const dup=new Map(mock),dd=JSON.parse(dup.get(code+'.json'));dd[1][1]=dd[1][0];dup.set(code+'.json',buffer(dd));
   await rejects(()=>derive(manifestFor(dup,2015,2025,clock().toISOString(),previous),dup,previous),/重複列/);
   const otherDate=new Map(mock),source=JSON.parse(mock.get('metadata/source-after.json'));source[1][0].lastupdated='2026-12-17';otherDate.set('metadata/source-after.json',buffer(source));
   throws(()=>manifestFor(otherDate,2015,2025,clock().toISOString(),previous),/updated during/);
   const metadata=new Map(mock),meta=JSON.parse(mock.get('metadata/'+code+'.json'));meta[1][0].sourceNote+=' Synthetic metadata change';metadata.set('metadata/'+code+'.json',buffer(meta));
   const metaManifest=manifestFor(metadata,2015,2025,clock().toISOString(),previous);
   ok(metaManifest.snapshotVersion!==m.snapshotVersion,'metadata revision changes version');
   eq(JSON.parse((await derive(metaManifest,metadata,previous)).get('changes.json')).metadataChanges,[code]);
   const out=path.join(temp,'out');
   // run() must compare with actual latest registered baseline; this fixture directly tests first-batch artifact.
   const fixture=path.join(temp,'fixture'),folder=m.batchId.toLowerCase();
   writeNew(fixture,files);await verify(fixture,entries);
   throws(()=>writeNew(fixture,files),/overwrite/);
   const tamper=path.join(fixture,'quality.json');fs.appendFileSync(tamper,' ');
   await rejects(()=>verify(fixture,entries),/Artifact differs/);fs.writeFileSync(tamper,files.get('quality.json'));
   fs.writeFileSync(path.join(fixture,'unexpected.json'),'{}');await rejects(()=>verify(fixture,entries),/Unexpected/);fs.unlinkSync(path.join(fixture,'unexpected.json'));
   const raw=path.join(fixture,code+'.json');fs.appendFileSync(raw,' ');await rejects(()=>verify(fixture,entries),/Manifest not reproducible/);fs.writeFileSync(raw,files.get(code+'.json'));
   const edited=JSON.parse(files.get('manifest.json'));edited.publicationStatus='published';fs.writeFileSync(path.join(fixture,'manifest.json'),buffer(edited));await rejects(()=>verify(fixture,entries),/Manifest not reproducible/);fs.writeFileSync(path.join(fixture,'manifest.json'),files.get('manifest.json'));
   // Registration is exercised in an isolated copy with an immutable legacy baseline.
   const clone=path.join(temp,'repo');fs.mkdirSync(clone);
   for(const p of ['scripts','data','package.json'])fs.cpSync(path.join(root,p),path.join(clone,p),{recursive:true});
   // CI can run after real batches are registered; remove only copies of later batches for deterministic fixture.
   for(const e of entries.slice(1))fs.rmSync(path.join(clone,'data/imports',e.folder),{recursive:true,force:true});
   const catalogText='const WDI_BATCHES=Object.freeze('+JSON.stringify([entries[0]])+'.map(Object.freeze));\nexport {WDI_BATCHES};\n';
   fs.writeFileSync(path.join(clone,'data/wdi-batch-catalog.js'),catalogText);
   const cli=(...args)=>execFileSync(process.execPath,['scripts/wdi-etl.js',...args],{cwd:clone,encoding:'utf8'}).trim();
   const partitions=()=>['reported','estimate','forecast'].map(p=>sha(fs.readFileSync(path.join(clone,'data/partitions/published',p+'.js'))));
   const before=partitions(),legacy=sha(fs.readFileSync(path.join(clone,'data/imports/wdi-core-001/manifest.json')));
   ok(cli('register',fixture).includes('Registered for review ONLY'),'explicit registration');
   ok(cli('verify-registered').includes('2'),'registered draft revalidated');
   eq(sha(fs.readFileSync(path.join(clone,'data/imports/wdi-core-001/manifest.json'))),legacy,'legacy retained');
   eq(partitions(),before,'formal partitions bit-identical');ok(cli('register',fixture).includes('"reused":true'),'idempotent registration');
   const verifyBrowser=execFileSync(process.execPath,['--input-type=module','-e',
     'import fs from "node:fs";import {webcrypto} from "node:crypto";import {createWdiStagingProvider} from "./data/providers/wdi-staging.js";import {createStagingRepository} from "./data/repositories/staging.js";const id=process.argv[1];const p=createWdiStagingProvider({batchId:id,fetcher:async url=>new Response(fs.readFileSync(url)),digest:webcrypto.subtle});const r=await createStagingRepository(p).readWdiBatch();console.log(JSON.stringify([r.manifest.batchId,r.stage.summary.records,r.stage.summary.machineRechecked]));',m.batchId],{cwd:clone,encoding:'utf8'});
   eq(JSON.parse(verifyBrowser),[m.batchId,715,715],'browser repository resolves registered batch independently');
   const runClone=execFileSync(process.execPath,['-e',
    'const fs=require("node:fs"),path=require("node:path");const {run,requests}=require("./scripts/etl/wdi");const source=process.argv[1];const snap=new Map(requests(2015,2025).map(r=>[r.file,fs.readFileSync(path.join(source,r.file))]));run({out:process.argv[2],lastYear:2025,clock:()=>new Date("2026-12-18T02:00:00.000Z"),extractor:async()=>snap,log:()=>{}}).then(r=>console.log(JSON.stringify(r))).catch(e=>{console.error(e);process.exitCode=1})',fixture,out],{cwd:clone,encoding:'utf8'});
   eq(JSON.parse(runClone).reused,true,'already registered snapshot reused, no overwrite');
   // Stage 73: real registered bytes are immutable fixtures; never contact the API.
   {
   const latest=getRegistered(entries.at(-1)),lm=latest.manifest,fullYear=lm.lastYear;
   const freshNow=new Date(Date.parse(lm.retrievedAtUtc)+60*60*1000),freshClock=()=>freshNow;
   const raw=fs.readFileSync(path.join(latest.dir,'metadata/source.json'));
   const after=fs.readFileSync(path.join(latest.dir,'metadata/source-after.json'));
   // Use actual latest registered bytes, and both source responses, for every mocked network call.
   const plan=requests(lm.firstYear,fullYear),urls=[];
   const fetcher=async url=>{
     const r=url===plan[0].url?(urls.includes(url)?plan.at(-1):plan[0]):plan.find(p=>p.url===url);
     urls.push(url);ok(r,'only pinned request URLs');
     return new Response(fs.readFileSync(path.join(latest.dir,r.file)));
   };
   const same=refreshDecision(latest,fullYear,freshNow,raw);
   // The frozen Stage 73 baseline has byte-identical before/after metadata. Future baselines
   // with differing metadata must conservatively fall back to full.
   eq(same.action,raw.equals(after)?'defer':'full');
   const deferredOut=path.join(temp,'adaptive');
   if(raw.equals(after)){
     const deferred=await run({out:deferredOut,lastYear:fullYear,mode:'adaptive',clock:freshClock,fetcher,log:()=>{}});
     eq(deferred.status,'deferred-metadata-match');eq(deferred.refresh.endpointCount,1);eq(deferred.refresh.fullDataCheck,'not-performed');
     eq(urls,[plan[0].url]);eq(fs.existsSync(deferredOut),false,'no draft or output directory on defer');
   }
   eq(refreshDecision(latest,fullYear+1,freshNow,raw).reason,'annual-coverage-expanded');
   const vintage=new Date(Date.parse(lm.retrievedAtUtc)+REFRESH_MAX_AGE_MS);
   eq(refreshDecision(latest,fullYear,vintage,raw).action,'full','exact expiry requires complete fetch');
   const changedMetadata=Buffer.concat([raw,Buffer.from(' ')]);
   eq(refreshDecision(latest,fullYear,freshNow,changedMetadata).reason,'source-metadata-bytes-changed','same-date byte changes trigger full');
   const changedSource=JSON.parse(raw);
   changedSource[1][0].lastupdated=new Date(Date.parse(lm.sourceLastUpdated)+86400000).toISOString().slice(0,10);
   const later=new Date(Math.max(+freshNow,Date.parse(changedSource[1][0].lastupdated)+86400000));
   eq(refreshDecision(latest,fullYear,later,buffer(changedSource)).reason,'source-date-changed');
   changedSource[1][0].lastupdated='2014-01-01';
   throws(()=>refreshDecision(latest,fullYear,freshNow,buffer(changedSource)),/regressed/);
   throws(()=>refreshDecision(latest,fullYear,freshNow,buffer([])),/Invalid WDI source metadata/);
   changedSource[1][0].lastupdated='2099-01-01';
   throws(()=>refreshDecision(latest,fullYear,freshNow,buffer(changedSource)),/future/);
   eq(refreshDecision({...latest,manifest:{...lm,etlVersion:'legacy'}},fullYear,freshNow,raw).reason,'full-verification-required');
   urls.length=0;
   const forced=await run({out:path.join(temp,'forced'),mode:'full',lastYear:fullYear,clock:freshClock,fetcher,log:()=>{}});
   eq(urls,plan.map(r=>r.url),'explicit full retains all 17 requests');eq(forced.status,'verified-existing-draft');eq(forced.refresh.fullDataCheck,'verified');
   urls.length=0;
   const due=await run({out:path.join(temp,'due'),mode:'adaptive',lastYear:fullYear,clock:()=>vintage,fetcher,log:()=>{}});
   eq(urls,plan.map(r=>r.url),'adaptive complete refresh reuses first probe, no 18th request');eq(due.refresh.endpointCount,17);eq(due.refresh.fullDataCheck,'verified');
   urls.length=0;
   const revisedOut=path.join(temp,'metadata-revision');
   const revised=await run({out:revisedOut,mode:'adaptive',lastYear:fullYear,clock:freshClock,log:()=>{},fetcher:async url=>{
     if(url===plan[0].url){urls.push(url);return new Response(changedMetadata)}
     return fetcher(url);
   }});
   eq(urls,plan.map(r=>r.url),'same-date source metadata byte change triggers exactly 17 calls');
   eq(revised.status,'verified-new-draft');eq(revised.refresh.reason,'source-metadata-bytes-changed');
   const revisedArtifact=await verify(revised.dir,entries);
   eq(revisedArtifact.manifest.publicationStatus,'draft');
   eq(revisedArtifact.manifest.sourceMetadataSha256,sha(changedMetadata),'original initial metadata retained in full draft');
   eq(JSON.parse(revisedArtifact.files.get('changes.json')).counts.unchanged,lm.series.length*lm.economyIds.length*(fullYear-lm.firstYear+1));
   eq(JSON.parse(revisedArtifact.files.get('quality.json')).approvedForFormalUse,false);
   urls.length=0;
   const dest=path.join(temp,'failed-refresh');
   await rejects(()=>run({out:dest,mode:'adaptive',lastYear:fullYear,clock:freshClock,fetcher:async()=>{urls.push('failed');return new Response('no',{status:404})},log:()=>{}}),/HTTP 404/);
   eq(urls.length,1);eq(fs.existsSync(dest),false);
   urls.length=0;
   // Drift after the initial metadata call must fail even when full extraction returns all rows.
   await rejects(()=>run({out:dest,mode:'adaptive',lastYear:fullYear,clock:()=>vintage,log:()=>{},fetcher:async url=>{
     if(url===plan[0].url&&urls.includes(url)){changedSource[1][0].lastupdated=new Date(Date.parse(lm.sourceLastUpdated)+86400000).toISOString().slice(0,10);return new Response(buffer(changedSource))}
     return fetcher(url);
   }}),/updated during extraction/);
   eq(fs.existsSync(dest),false);
   // CLI/workflow keep full mode available and all existing trust gates; no new scheduled or write paths.
   const wf=fs.readFileSync(path.join(root,'.github/workflows/wdi-etl.yml'),'utf8');
   ok(wf.includes('default: adaptive')&&wf.includes('options: [adaptive, full]')&&wf.includes('--mode "$REFRESH_MODE"'));
   ok(wf.includes('contents: read')&&wf.includes("github.ref == 'refs/heads/gh-pages' && github.repository == 'lok274/global-economy-explorer'"));
   ok(wf.includes('persist-credentials: false')&&wf.includes('cancel-in-progress: false')&&wf.includes('retention-days: 30'));
   ok(!/schedule:|contents: write|git push|\bregister\s/.test(wf),'no new cron or write paths');
   throws(()=>execFileSync(process.execPath,['scripts/wdi-etl.js','run','--out',dest,'--mode','invalid'],{cwd:root,stdio:'pipe'}),/Command failed/);
   throws(()=>execFileSync(process.execPath,['scripts/wdi-etl.js','run','--out',dest,'--mode','full','--mode','adaptive'],{cwd:root,stdio:'pipe'}),/Command failed/);
   }
   eq(await verifyRegistered(),entries.length,'real catalog is unchanged');
   console.log('Offline WDI ETL verified: '+checks+' checks. Synthetic fixtures were not registered or published in the real repository.');
 }finally{fs.rmSync(temp,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1});
