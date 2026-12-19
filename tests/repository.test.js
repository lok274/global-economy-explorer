// Native ESM, real providers, instrumented source boundaries, and pinned staging transport.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{webcrypto}=require('node:crypto');
const {siteScripts,moduleGraph,reachableModuleGraph,moduleImports,read,root}=require('../scripts/site-manifest');
(async()=>{
 let checks=0;
 const ok=(value,label)=>{assert.ok(value,label);checks++;};
 const eq=(a,b,label)=>{assert.deepEqual(a,b,label);checks++;};
 const rejects=async(fn,pattern)=>{await assert.rejects(fn,pattern);checks++;};
 const [{researchRepository:r},{createCatalogRepository},{createTeachingRepository,createCandidateInventory},{createObservationRepository},{createEvidenceRepository,registeredEvidenceBundle},{createWdiStagingProvider,WDI_STAGING_BASE},{createStagingRepository},{updateState},{workspaceTeaching},{runM12GroundedRetrieval}]=await Promise.all([
  import('../data/repository.js'),import('../data/repositories/catalog.js'),import('../data/repositories/teaching.js'),import('../data/observation-repository.js'),import('../data/repositories/evidence.js'),import('../data/providers/wdi-staging.js'),import('../data/repositories/staging.js'),import('../app/core/state.js'),import('../app/services/data-access.js'),import('../data/m12-retrieval.js')
 ]);
 const {prepareTeachingGroups}=await import('../data/repositories/teaching.js');
 await prepareTeachingGroups(['profiles','research']);
 const main=siteScripts().map(x=>x.file),review=reachableModuleGraph('wdi-review.js');
 const raw=new Set(['data/catalog.js','data/illustrative-profiles.js','data/illustrative-research.js','data/ui-presets.js','data/research-angles.js','data/evidence-registry.js','data/official-observations.js']);
 for(const f of [...new Set([...main,...review])]){
  for(const dep of moduleImports(f)){
   ok((!raw.has(dep)&&!dep.startsWith('data/partitions/teaching/'))||f.startsWith('data/providers/')||f.startsWith('data/partitions/teaching/')&&(dep==='data/catalog.js'||dep==='data/partitions/teaching/overview.js'),'raw data only in providers/source assembly: '+f+' -> '+dep);
   if(f.startsWith('app/')||['coverage-matrix.js','wdi-review.js'].includes(f))ok(!dep.startsWith('data/providers/')&&(!dep.includes('/repositories/teaching.js')||['app/core/view-registry.js','app/core/actions.js'].includes(f)),'feature does not bypass repository: '+f);
   if(f.startsWith('data/repositories/')||f.startsWith('data/providers/')||['data/repository.js','data/observation-repository.js','data/m12-retrieval.js','data/evidence-contracts.js'].includes(f))ok(!dep.startsWith('app/'),'data access independent from UI: '+f);
  }
 }
 ok(!main.some(f=>/wdi-staging|repositories\/staging|\/imports\//.test(f)),'main graph cannot import staging');
 ok(!review.some(f=>/partitions\/teaching|illustrative-|static-teaching|repositories\/teaching|static-evidence|evidence-registry|official-observations|repositories\/evidence/.test(f)),'review graph imports neither teaching nor live publication');
 const identities=r.catalog.listEconomies(),indicators=r.catalog.indicatorMap();
 eq(identities.length,13,'identity count');eq(Object.keys(indicators).length,50,'indicator count');eq(r.catalog.listResearchAngles().length,100,'angle count');
 ok(Object.isFrozen(identities)&&Object.isFrozen(identities[0])&&Object.isFrozen(indicators.gdp_growth),'nested immutable catalog');
 eq(r.catalog.getEconomy('__proto__'),undefined,'unknown IDs do not resolve inherited values');
 eq(r.catalog.getIndicator('constructor'),undefined,'unknown indicator');eq(r.catalog.getSourceCandidate('toString'),undefined,'unknown source');
 ok(r.catalog.getEconomy('HKG')===identities.find(e=>e.id==='HKG'),'stable lookup reference');
 ok(identities.every(e=>!('observations'in e)&&!('modules'in e)),'identities contain no teaching observations or modules');
 let reads=0;
 const rawCatalog={ECONOMY_IDENTITIES:[{id:'TEST',name:'Original'}],INDICATORS:{test:{id:'test'}},SOURCES:{},CONTENT_MODULES:[],PERSPECTIVES:[],RESEARCH_ANGLE_CATALOG:[],CLAIM_TYPES:{},YEARS:[2024],BASIC_INFO_REVIEW_DATE:'2026-12-18'};
 const alternate=createCatalogRepository(()=>{reads++;return rawCatalog;});
 rawCatalog.ECONOMY_IDENTITIES[0].name='Changed';
 eq(alternate.getEconomy('TEST').name,'Original','provider mutation cannot change snapshot');eq(reads,1,'one provider read');eq(r.catalog.getEconomy('TEST'),undefined,'provider instance isolated');
 const teaching=createTeachingRepository(()=>({ECONOMIES:[{id:'TEST',observations:{test:{2024:7}}}],CONCEPTS:[{term:'demo'}],M12_SAMPLE_QUESTIONS:['prompt']}));
 const candidates=createCandidateInventory(()=>({CONCEPTS:[{term:'candidate'}]}));
 eq(candidates.read('CONCEPTS')[0].term,'candidate','coverage audit has independent candidate API');
 for(const mode of ['reported','estimate','forecast','draft','unknown',undefined]){
  eq(teaching.read('CONCEPTS',mode),[],'teaching denied '+mode);
  eq(r.teaching.read('ECONOMIES',mode),[],'profiles denied '+mode);
  eq(r.teaching.read('INSTITUTION_COMPARE',mode),{},'institution samples denied '+mode);
 }
 eq(teaching.read('unknown','illustrative'),undefined,'unknown teaching collection');eq(teaching.read('M12_SAMPLE_QUESTIONS','illustrative'),undefined,'prompts not evidence');eq(teaching.sampleQuestions(),['prompt'],'mode-independent prompt');
 eq(r.teaching.quizItemCount(),r.teaching.read('QUIZ_ITEMS','illustrative').length,'quiz progress metadata independent of scope');
 ok(Object.isFrozen(teaching.read('ECONOMIES','illustrative')[0].observations.test),'nested teaching values frozen');
 const calls=[];
 const deps={catalog:alternate,teaching:{read:(key,mode)=>{calls.push('teaching:'+mode);return teaching.read(key,mode);}},evidence:{listObservations:mode=>{calls.push('evidence:'+mode);return [{status:'forecast',economyId:'TEST',indicatorId:'test'}];}}};
 const observations=createObservationRepository(deps);
 eq(observations.listEconomies('unknown'),[],'unknown mode closed');eq(calls,[],'invalid mode no provider read');
 const reported=observations.listEconomies('reported');
 eq(calls,['evidence:reported'],'reported touches only published provider');eq(Object.keys(reported[0].comparisonObservations),[],'misplaced forecast rejected');
 const demo=observations.listEconomies('illustrative');
 eq(calls,['evidence:reported','teaching:illustrative'],'demo touches only teaching provider');eq(demo[0].observations.test[2024],7,'demo sample');ok(Object.isFrozen(demo[0].observations.test),'observation data read-only');
 const live=r.evidence.publication();
 ok(live.valid&&Object.isFrozen(live)&&Object.isFrozen(live.observations.reported),'published snapshot frozen');
 const invalid=createEvidenceRepository(()=>({schemaVersion:'bad'}));
 ok(!invalid.publication().valid,'invalid bundle fail closed');eq(invalid.listObservations('reported'),[],'invalid bundle no observations');eq(invalid.listClaims(['HKG'],'reported'),[],'invalid bundle no claims');
 eq(r.evidence.listObservations('illustrative'),[],'formal publication cannot read demo');eq(r.evidence.resolveClaimCitations({id:'fake',citationIds:[]}),[],'unregistered claim rejected');
 for(const mode of ['reported','estimate','forecast']){
  ok(r.observations.listEconomies(mode).every(e=>!Object.hasOwn(e,'observations')),'formal identity does not carry sample '+mode);
  eq(r.observations.latest('HKG','gdp_growth',mode).dataMode,mode,'explicit mode');
 }
 if(!updateState({compareDataMode:'illustrative'},'test/setup'))throw Error('invalid test state: compareDataMode');
 ok(workspaceTeaching('CONCEPTS').length>0,'adapter uses UI state');
 eq(runM12GroundedRetrieval('香港 2024 GDP growth').mode,'reported','M12 default independent of UI');
 eq(runM12GroundedRetrieval('香港 2024 GDP growth','illustrative').mode,'illustrative','M12 explicit illustrative');
 if(!updateState({compareDataMode:'reported'},'test/setup'))throw Error('invalid test state: compareDataMode');eq(workspaceTeaching('CONCEPTS'),[],'adapter follows explicit switch');
 // Real HTTP transport interface with local pinned bytes and actual webcrypto SHA-256.
 let tamper=false,badPath=false,requested=[];
 const fetcher=async(url,options)=>{
  ok(url.startsWith(WDI_STAGING_BASE)&&options.cache==='no-store','staging constrained fetch path/cache');
  requested.push(url);
  let bytes=fs.readFileSync(path.join(root,url));
  if(badPath&&url.endsWith('/manifest.json')){
   const m=JSON.parse(bytes);m.sourceMetadataPath='../catalog.js';bytes=Buffer.from(JSON.stringify(m));
  }else if(tamper&&!url.endsWith('/manifest.json'))bytes=Buffer.concat([bytes,Buffer.from(' ')]);
  return new Response(bytes);
 };
 const repo=createStagingRepository(createWdiStagingProvider({fetcher,digest:webcrypto.subtle}));
 const draft=await repo.readWdiBatch();
 eq(draft.stage.summary.records,715,'staging exact grid');eq(draft.stage.summary.values,712,'staging values');eq(draft.stage.summary.missing,3,'staging source nulls');
 ok(Object.isFrozen(draft.stage.bundle)&&Object.isFrozen(draft.stage.bundle.citations[0]),'draft snapshot immutable');
 ok(Object.values(draft.stage.bundle.observations).flat().every(o=>o.publicationStatus==='draft'&&o.review===null),'staging only draft observations');
 const {wdiDraftCsv}=await import('../data/wdi-core-staging.js');
 const immutableRows=Object.values(draft.stage.bundle.observations).flat();
 ok(wdiDraftCsv(draft.stage.bundle,draft.manifest,immutableRows.slice(0,1)).includes('pending_human_review'),'immutable staging rows export with canonical references');
 ok(r.evidence.publication()===live,'reading draft does not mutate published cache');
 eq(Object.values(registeredEvidenceBundle().observations).flat().length,Object.values(live.observations).flat().length,'registered data unchanged');
 const fetched=requested.length;
 tamper=true;await rejects(()=>repo.readWdiBatch(),/SHA-256 不符/);tamper=false;
 badPath=true;await rejects(()=>repo.readWdiBatch(),/SHA-256 不符/);
 const {listWdiBatches,createStagingRepositoryForBatch}=await import('../data/repositories/staging.js');
 ok(listWdiBatches().length>=1&&Object.isFrozen(listWdiBatches()),'registered catalogue is read-only');
 assert.throws(()=>createStagingRepositoryForBatch('../catalog.js'),/未知待覆核批次/);checks++;
 await rejects(()=>createStagingRepository(createWdiStagingProvider({fetcher,digest:null})).readWdiBatch(),/HTTPS/);
 console.log('Unified repository tests passed. '+JSON.stringify({checks,staticModules:main.length-1,reviewModules:review.length,stagingRequests:fetched,draftRecords:715,officialRecords:Object.values(live.observations).flat().length},null,2));
})().catch(err=>{console.error(err);process.exitCode=1;});
