const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {spawnSync}=require('node:child_process');
const series=require('../scripts/publication/series-policy'),reg=require('../scripts/publication/series-policy-registry.json');
const documents=require('../scripts/publication/evidence-qualification-registry.json');
const p=require('../scripts/publication/pipeline'),machine=require('../scripts/publication/machine-engine');
const reference=require('../scripts/publication/reference-engine'),{preview}=require('../scripts/publication/reference-preview');
const acquisition=require('../scripts/publication/source-acquisition'),expansion=require('../scripts/publication/expansion-qualification');
let n=0;
const eq=(a,b)=>{assert.deepEqual(a,b);n++};
const rejects=async(f,re)=>{await assert.rejects(f,re);n++};
const throws=(f,re)=>{assert.throws(f,re);n++};
const digest=p.hash('fixture');
const services='NV.SRV.TOTL.ZS',growth='NY.GDP.MKTP.KD.ZG',ilo='SL.UEM.TOTL.ZS',cpi='FP.CPI.TOTL.ZG';
const files=[reference.LEDGER,reference.VIEW,'data/publication-ledger.json','data/publication-state.js',
 'scripts/publication/reference-policy-registry.json','schemas/contracts/registry.json'];
const read=()=>files.map(f=>fs.readFileSync(path.join(p.root,f)));

(async()=>{
 const before=read(),state=await reference.verifyGate(),plan=await expansion.plan();
 eq(state.activeId,reg.referenceReleaseId);eq(state.ledger.transactions.length,1);
 eq(state.ledger.transactions[0].plan.policy,reg.previousPolicy);
 eq(p.hash(state.ledger),reg.referenceLedgerSha256);
 const forged=structuredClone(state.ledger);forged.transactions[0].plan.policy=reg.policy;
 await rejects(()=>reference.replay(forged),/tampered/);
 series.checkPlan(plan);
 for(const k of ['policy','batchId','sourceVersion','year','manifestSha256','referenceLedgerSha256','legacyLedgerSha256','referenceReleaseId','machineAuditSha256','qualificationRegistrySha256'])
  throws(()=>series.checkPlan({...plan,[k]:'changed'}),/history changed/);
 const {evidence,audit}=await machine.registered(reg.batchId,'all');
 const selected=[],periods=[];
 // These synthetic inputs exercise the decision layer only. No live captures in CI.
 function fixture(code,id){
  const rule=reg.series[code],note=reg.nationalAccounts[id];
  const draft=evidence.drafts.find(d=>d.observation.year===2024&&d.observation.economyId===id&&d.observation.seriesCode===code);
  const a=audit.rows.find(a=>a.id===draft.id);
  const row={id:draft.id,economyId:id,seriesCode:code,year:2024,exact:true,sourceStatus:'',rightsContext:true,
   classification:'source-published-status-unspecified',scopeKey:a.scopeKey,rightsKey:a.rightsKey,blockers:[],
   rawRecordSha256:a.rawRecordSha256,citationSha256:a.citationSha256,observation:{match:true},dimension:{match:true},
   priorReference:plan.previouslyPublishedIds.includes(draft.id),
   countryNote:note?{captureSha256:documents.country.captureSha256,valueSha256:note.noteSha256}:null};
  const notes=new Map();
  if(note)notes.set(id,{sha256:note.noteSha256,pointer:'/fixture/country'});
  if(rule.exception)notes.set(rule.exception.variable,{sha256:rule.exception.noteSha256,pointer:'/fixture/series'});
  const metadata={captureSha256:rule.combinedMetadataSha256,topicSha256:p.hash(rule.topic),topicPointer:'/fixture/topic',notes};
  return [row,a,draft,metadata,true,{seriesCode:code,fixture:true}];
 }
 for(const code of Object.keys(reg.series)){
  for(const id of ['BRA','CHN','DEU','EUU','HKG','IDN','IND','JPN','MEX','SAU','SGP','USA','ZAF']){
   const args=fixture(code,id),r=series.assess(...args);
   const expected=['IDN','IND','JPN','SGP','ZAF'].includes(id)&&[growth,services].includes(code);
   eq(r.candidate,expected);eq(r.formalEligible,false);eq(r.newReferenceEligible,false);
   eq(Boolean(r.period.proof),expected||r.priorReference||(code===ilo&&id==='IND'));
   if(id==='EUU')eq(r.period.state,'aggregate-membership-and-overlap-required');
   if(code===cpi)eq(r.blockers.includes('imf-terms-unresolved'),true);
   if(code===ilo)eq(r.blockers.includes('ilo-terms-unresolved'),true);
   if(r.period.proof&&!r.priorReference)periods.push(r);
   if(expected){
    eq(r.blockers,[]);
    eq(r.period.proof.period,id==='IND'?{basis:'fiscal',start:'2024-04-01',end:'2025-03-31'}:
     {basis:'calendar',start:'2024-01-01',end:'2024-12-31'});
    selected.push(r);
   }
  }
 }
 eq(periods.length,11);eq(selected.length,10);eq(new Set(periods.map(r=>r.scopeContextSha256)).size,11);
 const india=periods.find(r=>r.seriesCode===ilo);
 eq(india.period.proof.period,{basis:'calendar',start:'2024-01-01',end:'2024-12-31'});
 eq(india.period.proof.countryNote,null);eq(india.period.proof.variable,'IND~SL.UEM.TOTL.ZS');
 const noIlo=fixture(ilo,'IND');noIlo[3].notes.delete('IND~SL.UEM.TOTL.ZS');
 eq(series.assess(...noIlo).period.proof,null);
 const [row,,draft,metadata]=fixture(growth,'IND');
 eq(series.resolvePeriod(row,{...draft.observation,periodEnd:'2024-12-31'},metadata,true).state,'registered-period-conflict');
 for(const change of [x=>x[0].exact=false,x=>x[0].sourceStatus='F',x=>x[0].classification='reported',
  x=>x[0].observation.match=false,x=>x[0].dimension.match=false,x=>x[0].rightsContext=false,
  x=>x[0].blockers.push('series-unit-context-not-reproduced'),x=>x[0].countryNote.valueSha256=digest,
  x=>x[1].blockers.push('other-policy-blocker'),x=>x[1].grade='B',x=>x[3]=null,
  x=>x[3].topicSha256=digest,x=>x[3].captureSha256=reg.series[services].combinedMetadataSha256,
  x=>x[3].notes.clear(),x=>x[3].notes.get('IND').sha256=digest,x=>x[4]=false,x=>x[5]=null]){
  const args=structuredClone(fixture(growth,'IND'));change(args);eq(series.assess(...args).candidate,false);
 }
 for(const k of ['scopeKey','rightsKey','citationSha256','rawRecordSha256']){
  const a=fixture(services,'JPN');a[0][k]=digest;throws(()=>series.assess(...a),/identity/);
 }

 const binding={policy:reg.policy,registrySha256:p.hash(reg),reportSha256:digest,priorLedgerSha256:p.hash(state.ledger)};
 const additions=selected.map(({id,economyId,seriesCode,scopeKey,rightsKey,rawRecordSha256,observationSha256,
  citationSha256,scopeContextSha256,rightsContextSha256})=>({id,economyId,seriesCode,scopeKey,rightsKey,rawRecordSha256,
  observationSha256,citationSha256,scopeContextSha256,rightsContextSha256}));
 const v=await preview(additions,binding);
 eq(await preview([...additions].reverse(),binding),v);eq(v.priorCount,5);eq(v.addedCount,10);eq(v.totalCount,15);
 eq(v.previousId,state.activeId);eq(v.priorSnapshotSha256,p.hash(state.bundle));
 for(const k of ['publicationAllowed','deploymentAllowed','comparisonAllowed','rankingAllowed','csvAllowed','researchRetrievalAllowed','aggregationAllowed'])eq(v[k],false);
 for(const r of v.additions){
  eq(r.unit,'%');eq(r.usage,'reference_only');eq(r.sourceStatus,'');
  eq(r.locator.seriesCode,r.seriesCode);eq(r.locator.periodEnd,r.periodEnd);
  eq(r.value,evidence.drafts.find(d=>d.id===r.id).observation.rawValue);
  eq(p.hash(r.attribution),documents.series[r.seriesCode].sourceOrganizationSha256);
 }
 await rejects(()=>preview(additions.slice(1),binding),/Complete/);
 await rejects(()=>preview([...additions.slice(1),additions[1]],binding),/Duplicate/);
 await rejects(()=>preview(additions,{...binding,policy:'reference-publication-1'}),/binding/);
 await rejects(()=>preview(additions,{...binding,priorLedgerSha256:digest}),/original/);
 for(const change of [a=>a[0].rightsKey=digest,a=>a[0].scopeKey=digest,a=>a[0].id=plan.previouslyPublishedIds[0],
  a=>a[0].seriesCode=cpi,a=>a[0].sourceStatus='F',a=>a[0].scopeContextSha256=null]){
  const a=structuredClone(additions);change(a);await rejects(()=>preview(a,binding),/Preview|overlapping|Complete/);
 }

 // Exercise the complete private boundary and original-byte replay with every endpoint unavailable.
 const offline={attempts:1,fetcher:async()=>new Response(null,{status:404})};
 const input=await expansion.acquire(await acquisition.acquire('all',offline),offline);
 const bundle=await series.prepare(input);
 eq(bundle.preview,null);eq(bundle.report.summary.privateCandidates,0);eq(bundle.report.summary.blocked,60);
 eq(bundle.report.unavailableAcquisitionEndpoints.length,41);eq(await series.verify(bundle),bundle);
 const fake=structuredClone(bundle);
 fake.report.summary.privateCandidates=10;fake.preview=v;fake.publicationAllowed=true;
 delete fake.report.reportSha256;fake.report.reportSha256=p.hash(fake.report);
 delete fake.bundleSha256;fake.bundleSha256=p.hash(fake);
 await rejects(()=>series.verify(fake),/tampered/);
 const bad=structuredClone(input);bad.report.series[0].rows[0].priorReference=true;
 await rejects(()=>series.prepare(bad),/tampered/);
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'gese-series-'));
 try{
  const src=path.join(dir,'expansion.json'),out=path.join(dir,'preview.json');
  const run=(...args)=>spawnSync(process.execPath,['scripts/publication/series-policy.js',...args],{cwd:p.root,encoding:'utf8'});
  fs.writeFileSync(src,p.json(input),{mode:0o600});
  const prepared=run('--prepare',src,out);
  eq(prepared.status,0);eq(JSON.parse(prepared.stdout).status,'diagnostics-only');
  eq(prepared.stdout.includes('OBS.'),false);eq(fs.statSync(out).mode&0o777,0o600);
  eq(run('--verify',out).status,0);eq(run('--prepare',src,out).status,1);
  eq(run('--prepare',src,path.join(p.root,'forbidden.json')).status,1);
  const link=path.join(dir,'link.json');fs.symlinkSync(out,link);eq(run('--verify',link).status,1);
  for(const cmd of ['--publish','--activate','--export'])eq(run(cmd,out).status,1);
 }finally{fs.rmSync(dir,{recursive:true,force:true})}
 eq(read(),before);
 console.log('Stage 64 series policy: '+n+' checks passed. Exact periods, private 5 + 10 preview, historical replay and publication isolation.');
})().catch(e=>{console.error(e);process.exitCode=1});
