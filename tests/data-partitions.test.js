const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {createModuleHarness}=require('./esm-harness');
const {root,moduleGraph,reachableModuleGraph}=require('../scripts/site-manifest');
(async()=>{
 let checks=0;const ok=(v,m)=>{assert.ok(v,m);checks++;},eq=(a,b,m)=>{assert.deepEqual(a,b,m);checks++;};
 const plain=v=>JSON.parse(JSON.stringify(v));
 const {TEACHING_PARTITIONS,TEACHING_GROUP_ALIASES}=await import('../data/partitions/teaching-manifest.js');
 const {publicationIndex}=await import('../data/repositories/publication-index.js');
 const {isolateObservationEconomies,createObservationRepository}=await import('../data/observation-repository.js');
 const {researchRepository}=await import('../data/repository.js');
 const {formatMetricValue}=await import('../app/core/format.js');
 for(const decimals of [1,1,0,2,3,undefined,1])for(const value of [0,-0,-0.01,45232.455,null,NaN]){
  const expected=Number.isFinite(value)?value.toLocaleString('en-US',{minimumFractionDigits:decimals,maximumFractionDigits:decimals})+'%':'缺失 (null)';
  eq(formatMetricValue(value,{decimals,unit:'%'}),expected,'unchanged table formatting');
 }
 // Each case is a fresh runtime. Render the actual requested page before
 // any unrelated teaching imports, and assert exact loaded file set.
 const cases=[
  ['formal explore',{view:'explore'},[]],
  ['formal compare',{view:'compare'},[]],
  ['formal M12',{view:'research',labSubTab:'assistant'},[]],
  ['formal gated graph',{view:'research',labSubTab:'graph'},[]],
  ['formal profile',{view:'profile'},[]],
  ['estimate profile',{view:'profile'},[],'estimate'],
  ['forecast profile',{view:'profile'},[],'forecast'],
  ['formal coverage',{view:'learn',learnSubTab:'coverage'},['coverage']],
  ['formal sources',{view:'learn',learnSubTab:'sources'},['audit']],
  ['demo explore',{view:'explore'},['overview'],'illustrative'],
  ['demo compare',{view:'compare'},['overview'],'illustrative'],
  ['demo profile',{view:'profile'},['coverage','profile-economic','profile-living','profile-resilience','profile-future'],'illustrative'],
  ['demo institution',{view:'compare',compareSubTab:'institution'},['institutions','resident'],'illustrative'],
  ['demo timeline',{view:'compare',compareSubTab:'timeline'},['history'],'illustrative'],
  ['demo network',{view:'compare',compareSubTab:'timeline',timelineViewMode:'network'},['network'],'illustrative'],
  ['demo stories',{view:'research',labSubTab:'stories'},['stories','learning'],'illustrative'],
  ['demo graph',{view:'research',labSubTab:'graph'},['graphs'],'illustrative'],
  ['demo resident',{view:'research',labSubTab:'resident'},['resident'],'illustrative'],
  ['demo issues',{view:'research',labSubTab:'issues'},['issues'],'illustrative'],
  ['demo scenario',{view:'research',labSubTab:'scenario'},['scenarios'],'illustrative'],
  ['demo M12 QA',{view:'research',labSubTab:'assistant'},['overview','learning','stories'],'illustrative'],
  ['demo M12 report',{view:'research',labSubTab:'assistant',m12SubMode:'report'},['overview','learning','stories','profile-text'],'illustrative'],
  ['demo glossary',{view:'learn',learnSubTab:'glossary'},['learning'],'illustrative'],
  ['demo quiz',{view:'learn',learnSubTab:'quiz'},['learning'],'illustrative'],
 ];
 const loads=[];
 for(const [label,patch,wanted,mode='reported'] of cases){
   const h=createModuleHarness();
   const {getState,updateState}=await h.load('app/core/state.js'),{routePlan,prepareRoute,routeReady}=await h.load('app/core/view-registry.js');
   const {loadedFeature}=await h.load('app/core/feature-loader.js');
   ok(updateState({...patch,compareDataMode:mode},'test/cold'),'set '+label);
   const plan=routePlan(getState());eq(plain(plan.data),wanted,'route groups '+label);
   ok(![...h.cache.keys()].some(f=>f.startsWith('data/partitions/teaching/')),'preparation has not loaded raw data '+label);
   await prepareRoute(plan);ok(routeReady(plan),'ready '+label);
   const [feature,draw]=plan.render,markup=loadedFeature(feature)[draw]();
   ok(typeof markup==='string'&&markup.length>100,'actual cold renderer '+label);
   const expected=[...new Set(wanted.flatMap(k=>TEACHING_GROUP_ALIASES[k]||[k]))].sort();
   const actual=[...h.cache.keys()].filter(f=>f.startsWith('data/partitions/teaching/')).map(f=>path.basename(f,'.js')).sort();
   eq(actual,expected,'physical partition load '+label);
   if(patch.view==='profile'&&mode!=='illustrative'){
    ok(h.cache.has('app/features/profile/official.js'),'official entry '+mode);
    ok(![...h.cache.keys()].some(f=>/^app\/features\/profile\/(index|panels-)|^data\/research-(coverage|progress)\.js/.test(f)),'no teaching renderer or inventory scan '+mode);
   }
   loads.push({label,partitions:actual.length,bytes:actual.reduce((n,g)=>n+fs.statSync(path.join(root,'data/partitions/teaching',g+'.js')).size,0)});
 }
 // Cold glossary -> concept inspector must load the story collection even if
 // the feature owner is already loaded. A stale delayed action must not execute.
 const elements=new Map(),doc={getElementById(id){if(!elements.has(id))elements.set(id,{textContent:'',innerHTML:'',classList:{add(){},remove(){}},focus(){}});return elements.get(id);}};
 const h=createModuleHarness({document:doc,setTimeout:()=>1,clearTimeout(){}});
 const st=await h.load('app/core/state.js'),vr=await h.load('app/core/view-registry.js'),act=await h.load('app/core/actions.js'),repo=(await h.load('data/repository.js')).researchRepository;
 st.updateState({view:'learn',learnSubTab:'glossary',compareDataMode:'illustrative'});
 await vr.prepareRoute(vr.routePlan(st.getState()));
 const concept=repo.teaching.read('CONCEPTS','illustrative').find(c=>c.relatedStoryId);
 ok(concept&&!h.cache.has('data/partitions/teaching/stories.js'),'cold glossary not loaded story');
 const pending=act.executeActions(JSON.stringify([['inspectConcept',concept.id]]));st.beginRouteLoad();
 eq(await pending,false,'stale delayed data action cancelled');ok(!doc.getElementById('inspector-body').innerHTML,'stale action never opens inspector');
 ok(await act.executeActions(JSON.stringify([['inspectConcept',concept.id]])),'cross-feature inspector action');ok(doc.getElementById('inspector-body').innerHTML.includes('M04')&&h.cache.has('data/partitions/teaching/stories.js'),'inspector gets declared dependency');
 const {prepareTeachingGroups,teachingGroupReady,candidateInventory}=await import('../data/repositories/teaching.js');
 await prepareTeachingGroups(['overview']);
 ok(teachingGroupReady('overview')&&!teachingGroupReady('profile-text'),'overview independent of narrative');
 const demo=researchRepository.teaching.getById('ECONOMY_OVERVIEWS','HKG','illustrative');
 ok(demo&&!Object.hasOwn(demo,'modules')&&Object.isFrozen(demo.observations),'lean immutable sample');
 for(const mode of ['reported','estimate','forecast','unknown'])eq(researchRepository.teaching.getById('ECONOMY_OVERVIEWS','HKG',mode),undefined,'mode gate '+mode);
 await assert.rejects(async()=>prepareTeachingGroups(['../private']),/未知/);checks++;
 await prepareTeachingGroups(['coverage']);
 const {getResearchCoverage,filterResearchCoverage,COVERAGE_STATUS}=await import('../data/research-coverage.js');
 const {PROFILE_SUMMARY:summary}=await import('../app/features/profile/summary.js');
 const {renderProfileResearchProgress,profileResearchProgress}=await import('../data/research-progress.js');
 const {renderProfileProgress}=await import('../app/components/profile-progress.js');
 const {isReadonlyData}=await import('../data/repositories/readonly.js');
 const model=getResearchCoverage();eq(model.cells.length,1300,'independent cells');
 ok(isReadonlyData(summary),'generated display data is deeply immutable');
 eq(summary.angles,model.catalog.map(a=>a.id),'ordered coverage columns');
 eq(Object.keys(summary.economies),researchRepository.catalog.listEconomies().map(e=>e.id),'all economy summaries');
 for(const e of researchRepository.catalog.listEconomies()){
  const {codes,...counts}=summary.economies[e.id],progress=profileResearchProgress(e.id);
  eq(codes.map((code,i)=>[summary.angles[i],summary.labels[code]]),model.forEconomy(e.id).map(c=>[c.angleId,COVERAGE_STATUS[c.status].label]),'every public coverage label '+e.id);
  eq(counts,Object.fromEntries(Object.keys(counts).map(k=>[k,progress[k]])),'progress totals '+e.id);
  eq(renderProfileProgress(e.id,counts),renderProfileResearchProgress(e.id),'exact progress markup '+e.id);
  eq(model.forEconomy(e.id),model.cells.filter(c=>c.economyId===e.id),'economy index '+e.id);
  for(const m of researchRepository.catalog.listModules()){
   const ids=new Set(model.catalog.filter(a=>a.moduleId===m.id).map(a=>a.id));
   eq(model.forEconomyModule(e.id,m.id),model.cells.filter(c=>c.economyId===e.id&&ids.has(c.angleId)),'module index '+e.id+' '+m.id);
  }
 }
 for(const status of ['not_started','overview','prototype','evidence_pending','reviewed','not_applicable','bad'])eq(model.forStatus(status),model.cells.filter(c=>c.status===status),'status '+status);
 const f={economy:'HKG',discipline:'economic',phase:'2',status:'prototype'};
 const angleIds=new Set(model.catalog.filter(a=>a.discipline==='economic'&&a.phases.includes(2)).map(a=>a.id));
 eq(filterResearchCoverage(f).matchingCells,model.cells.filter(c=>c.economyId==='HKG'&&c.status==='prototype'&&angleIds.has(c.angleId)),'facet intersection unchanged');
 ok(Object.isFrozen(model.cells)&&Object.isFrozen(model.cells[0])&&!model.byKey.set,'read-only coverage index');
 // Synthetic projection only: tests references, mode/period/ID buckets, version ordering,
 // null preservation, cross-economy claim scopes and invalid projection closure.
 const modes=['reported','estimate','forecast'],ids=['HKG','SGP','DEU'],indicators=['a','b'];
 const fake={valid:true,sources:[{id:'s',publicationStatus:'published'},{id:'draft',publicationStatus:'draft'}],citations:[{id:'c',publicationStatus:'published',sourceRef:'s'}],
  claims:[{id:'g',publicationStatus:'published',economyIds:[],observationMode:null},{id:'ab',publicationStatus:'published',economyIds:['HKG','SGP'],observationMode:'reported'},{id:'a',publicationStatus:'published',economyIds:['HKG'],observationMode:null},{id:'e',publicationStatus:'published',economyIds:['HKG'],observationMode:'estimate'}],
  observations:Object.fromEntries(modes.map(mode=>[mode,ids.flatMap(economyId=>indicators.flatMap(indicatorId=>[2023,2024,2024].map((year,i)=>({observationId:[mode,economyId,indicatorId,i].join(':'),economyId,indicatorId,year,status:mode,publicationStatus:'published',value:i===1?null:i}))))]))};
 fake.observations.reported.push({...fake.observations.estimate[0]});
 const index=publicationIndex(fake);
 for(const mode of modes)for(const id of ids)for(const indicator of indicators)for(const year of [undefined,2023,2024,2025]){
   eq(index.observations(mode,id,indicator,year),fake.observations[mode].filter(r=>r.status===mode&&r.economyId===id&&r.indicatorId===indicator&&(year===undefined||r.year===year)),'indexed series equals scan');
 }
 for(const mode of modes)for(const eids of [[],['HKG'],['HKG','SGP'],ids,undefined]){
   eq(index.claims(mode,eids),fake.claims.filter(c=>(!c.observationMode||c.observationMode===mode)&&(eids===undefined||c.economyIds.every(id=>eids.includes(id)))),'claim scope equals scan');
 }
 ok(index.source('s')===fake.sources[0]&&!index.source('draft')&&index.citation('c')===fake.citations[0],'published source/citation only');
 ok(!index.observation('reported',fake.observations.estimate[0].observationId),'misplaced observation not indexed');
 ok(index.observation('estimate',fake.observations.estimate[1].observationId).value===null,'null not converted');
 eq(publicationIndex({...fake,valid:false}).observations('reported','HKG','a'),[],'invalid whole projection closed');
 eq(index.observations('illustrative','HKG','a'),[],'unknown formal mode closed');
 ok(!index.observations('reported','HKG','a').push||Object.isFrozen(index.observations('reported','HKG','a')),'buckets frozen');
 const deepFreeze=v=>{if(v&&typeof v==='object'){Object.values(v).forEach(deepFreeze);Object.freeze(v);}return v;};
 const immutable=deepFreeze(structuredClone(fake));ok(publicationIndex(immutable)===publicationIndex(immutable),'immutable snapshot index reused');
 const mutable=structuredClone(fake);const before=publicationIndex(mutable);mutable.observations.reported=[];ok(before.observations('reported','HKG','a').length>0&&!publicationIndex(mutable).observations('reported','HKG','a').length,'mutating fixture does not reuse stale index');
 const rows=researchRepository.observations.listEconomies('reported'),row=researchRepository.observations.latest('HKG','gdp_growth','reported');
 ok(researchRepository.observations.getEconomy('HKG','reported')===rows[0]&&researchRepository.observations.latest('HKG','gdp_growth','reported')===row,'observation and latest cached by partition snapshot');
 for(const mode of [...modes,'illustrative']){
  const ec=researchRepository.observations.getEconomy('HKG',mode);
  for(const indicator of ['gdp_growth','gdp_nominal']){
   const latest=researchRepository.observations.latest('HKG',indicator,mode);
   ok(latest.economy===ec&&isReadonlyData(latest),'latest shares only the protected mode snapshot '+mode+' '+indicator);
   eq(Reflect.set(latest.economy,'id','invalid'),false,'cannot overwrite shared identity');
  }
 }
 const provider=structuredClone(fake),scoped=createObservationRepository({
  catalog:researchRepository.catalog,teaching:researchRepository.teaching,evidence:{listObservations:()=>provider.observations.reported}
 });
 const input=provider.observations.reported[0];
 input.indicatorId='gdp_growth';input.nested={note:'before'};
 const prior=scoped.latest('HKG','gdp_growth');
 input.nested.note='after';
 eq(prior.economy.comparisonObservations.gdp_growth[0].nested.note,'before','mutable provider cannot change existing rows');
 eq(scoped.latest('HKG','gdp_growth').economy.comparisonObservations.gdp_growth[0].nested.note,'after','mutable provider invalidates latest');
 ok(isReadonlyData(prior),'custom provider is detached and frozen');
 const isolated=isolateObservationEconomies({mode:'reported',identities:[{id:'HKG'}],illustrativeEconomies:[],officialObservations:{reported:fake.observations.reported},indicators:{a:{},b:{}}});
 eq(isolated[0].comparisonObservations.a,fake.observations.reported.filter(x=>x.status==='reported'&&x.economyId==='HKG'&&x.indicatorId==='a'),'one-pass isolation equals reference');
 console.log('Data partitions and indexes verified. '+JSON.stringify({checks,partitions:Object.keys(TEACHING_PARTITIONS).length,coldRoutes:loads},null,2));
})().catch(e=>{console.error(e);process.exitCode=1;});
