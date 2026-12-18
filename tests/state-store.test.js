const assert=require('node:assert/strict');
const {siteScripts,read}=require('../scripts/site-manifest');
(async()=>{
 const {createStateStore}=await import('../app/core/state-store.js');
 const {state:initial,getState,getStateRevision,updateState,subscribeState,checkStatePatch,beginRouteLoad,settleRouteLoad}=await import('../app/core/state.js');
 const {navigationStatePatch,STATE_CONTRACT_VERSION}=await import('../app/core/state-contract.js');
 const {parseActionPayload,executeActions}=await import('../app/core/actions.js');
 const {normalizeSavedComparison}=await import('../app/services/saved-comparison.js');
 let checks=0;
 function ok(v,m){assert.ok(v,m);checks++;}
 function eq(a,b,m){assert.deepEqual(a,b,m);checks++;}
 let errors=0,notifications=0;
 const input={name:'initial',items:[{key:'A'}],flag:false};
 const store=createStateStore(input,{validate:p=>Object.hasOwn(p,'flag')&&typeof p.flag!=='boolean'?'flag':null,onListenerError:()=>errors++});
 input.items[0].key='changed';eq(store.getState().items,[{key:'A'}],'initial detached');
 ok(Object.isFrozen(store.getState())&&Object.isFrozen(store.getState().items)&&Object.isFrozen(store.getState().items[0]),'deep readonly');
 assert.throws(()=>store.getState().items.push({key:'B'}),TypeError);checks++;
 const original=store.getState();
 const stop=store.subscribe((next,before,event)=>{
   notifications++;eq([before,next],['initial','updated'],'selector change');eq(event.changedKeys,['name','flag'],'atomic changed keys');
   ok(event.previous===original&&event.next===store.getState(),'complete snapshots');ok(!store.update({name:'reentrant'}).ok,'reentrant write refused');
 },{select:s=>s.name});
 const badListener=store.subscribe(()=>{throw Error('listener');});
 const following=store.subscribe(()=>{notifications++;});
 ok(store.update({name:'updated',flag:true},'test/batch').ok,'batch update');
 eq([store.getRevision(),notifications,errors],[1,2,1],'listener error isolated and revision once');
 ok(store.getState().items===original.items,'unchanged branch shares reference');
 stop();badListener();following();
 ok(store.update({name:'updated',flag:true}).ok&&store.getRevision()===1,'equal update does not emit or increment');
 const snap=store.getState();
 for(const invalid of [{name:'x',flag:1},{missing:true},JSON.parse('{"__proto__":{"polluted":true}}'),{items:[{constructor:'bad'}]},{items:[,1]},{name:()=>{}},{name:new Date()},{name:Infinity}]){
   ok(!store.update(invalid).ok&&store.getState()===snap,'reject invalid without partial write');
 }
 const cyclic={};cyclic.self=cyclic;ok(!store.update({items:cyclic}).ok,'cycles blocked');
 const accessor={get name(){throw Error('getter invoked');}};ok(!store.update(accessor).ok,'accessor denied');
 const items=[{key:'B'}];ok(store.update({items}).ok,'valid nested replacement');items[0].key='C';eq(store.getState().items,[{key:'B'}],'patch detached');
 ok(getState()===initial&&STATE_CONTRACT_VERSION===1,'application store initialized');
 eq(getState().compareDataMode,'reported','formal initial mode');
 const rev=getStateRevision();const originalApp=getState();
 for(const bad of [
   {view:'other'},{compareIds:['HKG','HKG']},{compareIds:['NO_SUCH_ID']},{compareIds:['HKG','SGP','DEU','JPN','IDN']},
   {compareIndicator:'bad'},{compareDataMode:'draft'},{compareYearMode:'future'},{compareManualYear:0},
   {activeModuleId:'D99'},{activePerspectiveId:'bad'},{institutionIds:['HKG']},{coverageFilters:{unknown:true}},
   {coverageFilters:{discipline:'bad'}},{coveragePage:0},{coveragePageSize:21},{scenarioIntensity:4},{quizAnswers:{q1:-1}},
   {routeLoad:{status:'ready',requestId:99,error:null}},{theme:'purple'},{unknown:'value'}
 ]){
   ok(Boolean(checkStatePatch(bad))&&!updateState({...bad,studyNotes:'must not commit'},'test/invalid')&&getState()===originalApp,'invalid atomic '+Object.keys(bad)[0]);
 }
 eq(getStateRevision(),rev,'invalid patches preserve revision');
 let observed=[];
 const unsubscribe=subscribeState((next,previous,event)=>observed.push({next,previous,keys:event.changedKeys}),{select:s=>[s.view,s.activeEconomyId,s.activeModuleId],equals:(a,b)=>a.every((x,i)=>x===b[i])});
 ok(updateState(navigationStatePatch('profile',{activeEconomyId:'IDN',activeModuleId:'D04'}),'route/test'),'atomic navigation');
 eq(observed.length,1,'one notification');eq(observed[0].next,['profile','IDN','D04'],'selector sees all new values');
 ok(updateState({studyNotes:'notes'},'test/notes')&&observed.length===1,'unrelated updates suppressed');
 unsubscribe();ok(updateState({activeEconomyId:'HKG'})&&observed.length===1,'unsubscribe');
 for(const extra of [{savedComparisons:[]},{studyNotes:'overwrite'},{quizAnswers:{}},{theme:'dark'},{routeLoad:{}},{view:'learn'},{compareManualYearDraft:'2020'},JSON.parse('{"__proto__":{}}')])
   eq(navigationStatePatch('compare',extra),null,'navigation rejects protected fields');
 const beforeActions=getState();
 ok(!executeActions('[["setView","profile",{"activeEconomyId":"DEU"}],["patchUiState","timelineEra","bad"]]'),'invalid later action stops entire sequence');
 ok(!executeActions('[["setView","profile",{"studyNotes":"erased"}]]')&&getState()===beforeActions,'bad navigation leaves store unchanged');
 ok(parseActionPayload('[["patchUiState","timelineEra","all"],["render"]]'),'valid UI action payload');
 ok(updateState({compareYearMode:'manual',compareManualYear:2023}),'set applied year');
 ok(updateState({compareManualYearDraft:'2021'}),'edit draft');
 eq([getState().compareManualYear,getState().compareManualYearDraft],[2023,'2021'],'draft not applied');
 ok(updateState({compareIndicator:'gini',compareDataMode:'estimate'}),'other settings change');
 eq(getState().compareManualYearDraft,'2021','draft survives other settings');
 ok(updateState({compareManualYear:2021}),'apply');eq(getState().compareManualYearDraft,null,'apply resets draft');
 ok(updateState({compareManualYearDraft:'bad'})&&updateState({compareYearMode:'common'}),'discard when year mode changes');
 eq(getState().compareManualYearDraft,null,'mode switch resets draft');
 const entry=normalizeSavedComparison({id:'cmp_test',ids:['HKG','SGP'],indicator:'gdp_growth',manualYear:2023});
 ok(updateState({savedComparisons:[entry]})&&!updateState({savedComparisons:[entry,entry]}),'saved sets validated and deduplicated');
 const first=beginRouteLoad(),second=beginRouteLoad();
 ok(second===first+1&&!settleRouteLoad(first,'ready'),'stale route cannot resolve');
 ok(settleRouteLoad(second,'error','network')&&getState().routeLoad.status==='error','route failure tracked');
 ok(!settleRouteLoad(second,'ready'),'settled request cannot change result');
 const retry=beginRouteLoad();ok(settleRouteLoad(retry,'ready')&&getState().routeLoad.error===null,'retry clears error');
 // Guard application write boundaries, including coverage module, with frozen
 // runtime snapshots backing the static check.
 const direct=/\bstate(?:\s*\.[A-Za-z_$][\w$]*|\s*\[[^\]\n]+\])+(?:\s*(?:=(?!=)|\+\+|--|\+=|-=)|\s*\.(?:push|pop|splice|sort|reverse|shift|unshift|fill|copyWithin)\s*\()|Object\.assign\(\s*state\b|delete\s+state\b/;
 for(const {file} of siteScripts().filter(s=>s.type==='module')){
   ok(!direct.test(read(file)),'no direct state mutation: '+file);
 }
 console.log('Unified state store and application contracts passed. '+JSON.stringify({checks,contractVersion:STATE_CONTRACT_VERSION,stateFields:Object.keys(initial).length,staticModules:siteScripts().filter(s=>s.type==='module').length},null,2));
})().catch(e=>{console.error(e);process.exitCode=1;});
