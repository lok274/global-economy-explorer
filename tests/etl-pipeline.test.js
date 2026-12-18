// Offline regression only: synthetic, deterministic response variants stay in OS temp.
// Do not register fixture artifacts in the real repository.
const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),crypto=require('node:crypto'),{execFileSync}=require('node:child_process');
const {config,requests,fetchBytes,manifestFor,derive,verify,run,catalog,getRegistered,sha,writeNew,verifyRegistered}=require('../scripts/etl/wdi');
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
   eq(await verifyRegistered(),entries.length,'real catalog is unchanged');
   console.log('Offline WDI ETL verified: '+checks+' checks. Synthetic fixtures were not registered or published in the real repository.');
 }finally{fs.rmSync(temp,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1});
