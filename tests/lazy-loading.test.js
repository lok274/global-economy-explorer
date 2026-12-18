// Lazy graph, explicit route plans, deduplicated in-flight loads, failure retry,
// and stale-navigation prevention using the actual native router.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {root,siteScripts,moduleGraph,dynamicImports,reachableModuleGraph}=require('../scripts/site-manifest');
(async()=>{
 let checks=0;const ok=(v,label)=>{assert.ok(v,label);checks++;};const eq=(a,b,label)=>{assert.deepEqual(a,b,label);checks++;};
 const [{createLazyResource},{routePlan},{getState},{researchRepository},{prepareTeachingGroups,teachingGroupReady},{configureRouter,setView,whenRenderSettled}]=await Promise.all([
  import('../data/repositories/lazy-resource.js'),import('../app/core/view-registry.js'),import('../app/core/state.js'),import('../data/repository.js'),import('../data/repositories/teaching.js'),import('../app/core/router.js')
 ]);
 const staticGraph=moduleGraph('app/core/bootstrap.js'),all=reachableModuleGraph('app/core/bootstrap.js');
 const initial=[...new Set([...staticGraph,...moduleGraph('app/features/explore.js')])];
 const bytes=files=>files.reduce((n,f)=>n+fs.statSync(path.join(root,f)).size,0);
 ok(all.length>initial.length,'cold boot is a strict subset of full reachable graph');
 ok(!initial.some(f=>/partitions\/teaching\/|illustrative-profiles|illustrative-research|wdi|features\/(compare|profile|research)|coverage-matrix/.test(f)),'cold formal Explore excludes bulk data, audit, review and other features');
 ok(all.includes('data/partitions/teaching/stories.js')&&all.includes('data/partitions/teaching/profile-text.js')&&all.includes('coverage-matrix.js'),'release scope includes lazy data and feature targets');
 ok(!all.some(f=>/wdi-staging|staging\.js|\/imports\//.test(f)),'staging remains independent of app');
 ok(dynamicImports('data/repositories/teaching.js').length===16,'16 literal teaching partitions');
 const plan=(view,mode,patch={})=>routePlan({...getState(),view,compareDataMode:mode,...patch});
 eq(plan('explore','reported').data,[],'default data plan');eq(plan('explore','illustrative').data,['overview'],'illustrative Explore only overview');
 eq(plan('compare','reported',{compareSubTab:'data'}).features,['compare','compareData','compareWorkspace'],'formal compare exact route');
 eq(plan('compare','reported',{compareSubTab:'timeline'}).features,['compare'],'formal gated history not imported');
 eq(plan('research','reported',{labSubTab:'assistant'}).data,[],'formal M12 no teaching');
 eq(plan('research','reported',{labSubTab:'stories'}).features,['research'],'formal story gate no story import');
 eq(plan('research','illustrative',{labSubTab:'graph'}).features,['research','graph'],'only graph subfeature');
 eq(plan('learn','illustrative',{learnSubTab:'quiz'}).data,['learning'],'quiz does not require profiles');
 eq(plan('learn','reported',{learnSubTab:'coverage'}).data,['coverage'],'candidate audit explicitly requires coverage partitions');
 ok(!teachingGroupReady('profiles')&&!teachingGroupReady('research'),'teaching not evaluated by importing facade/router');
 eq(researchRepository.teaching.read('ECONOMIES','reported'),[],'formal read fail closed before loading');
 assert.throws(()=>researchRepository.teaching.read('ECONOMIES','illustrative'),/尚未載入/);checks++;
 await prepareTeachingGroups(['research','research']);
 ok(teachingGroupReady('research')&&!teachingGroupReady('profiles'),'one collection loaded, other remains deferred');
 ok(researchRepository.teaching.read('CONCEPTS','illustrative').length>0,'research data available');
 eq(researchRepository.teaching.read('CONCEPTS','forecast'),[],'mode gate remains after load');
 assert.throws(()=>researchRepository.teaching.read('ECONOMIES','illustrative'),/尚未載入/);checks++;
 await prepareTeachingGroups(['profiles']);ok(researchRepository.teaching.read('ECONOMIES','illustrative').length===13,'second collection ready');
 // Cache and retry on explicit provider rejection, not a fake empty response.
 let calls=0,release,rejectSlow;
 const resource=createLazyResource(()=>{calls++;return new Promise((res,rej)=>{release=res;rejectSlow=rej;});});
 const p=resource.load(),q=resource.load();ok(p===q,'same in-flight promise');await Promise.resolve();eq(calls,1,'one invocation for concurrent requests');
 rejectSlow(Error('network'));await assert.rejects(p,/network/);checks++;
 ok(!resource.ready()&&resource.peek()===undefined,'failed resource is not cached');
 const retry=resource.load();await Promise.resolve();release({verified:true});await retry;
 eq(calls,2,'retry re-invokes failed provider');ok(resource.ready()&&resource.peek().verified,'successful cache');await resource.load();eq(calls,2,'cache reused');
 // Route races and retry: user can navigate while the first import is unresolved.
 const elements=new Map(),history=[],binds=[];
 function el(id){if(!elements.has(id))elements.set(id,{id,textContent:'',attrs:{},events:{},setAttribute(k,v){this.attrs[k]=v;},addEventListener(k,fn){this.events[k]=fn;}});return elements.get(id);}
 const main=el('app-main');Object.defineProperty(main,'innerHTML',{set(v){history.push(v);this.html=v;},get(){return this.html;}});
 global.document={getElementById:el,querySelectorAll:()=>[]};global.window={scrollTo(){},location:{reload(){}}};
 let resolveSlow,fail=true;const available=new Set(['explore']);
 configureRouter({
  plan:s=>({key:s.view}),
  ready:p=>available.has(p.key),
  prepare:p=>p.key==='profile'?new Promise(resolve=>{resolveSlow=()=>{available.add('profile');resolve();};}):fail?Promise.reject(Error('synthetic network outage')):Promise.resolve().then(()=>available.add(p.key)),
  draw:p=>'rendered:'+p.key,
  bind:p=>binds.push(p.key)
 });
 const stale=setView('profile');await Promise.resolve();
 ok(getState().routeLoad.status==='loading','pending route stored');const oldRequest=getState().routeLoad.requestId;
 ok(main.attrs['aria-busy']==='true'&&main.innerHTML.includes('正在載入'),'loading indicator');
 eq(setView('explore'),true,'cached route renders synchronously');ok(main.innerHTML==='rendered:explore','new route committed');
 const newRequest=getState().routeLoad.requestId;ok(newRequest>oldRequest&&getState().routeLoad.status==='ready','newer route recorded');
 resolveSlow();eq(await stale,false,'late result discarded');eq(getState().routeLoad,{status:'ready',requestId:newRequest,error:null},'stale result cannot mutate route status');eq(main.innerHTML,'rendered:explore','late result cannot overwrite');eq(binds,['explore'],'no event binding on stale page');
 const orig=console.error;console.error=()=>{};
 try{eq(await setView('compare'),false,'network error returned');}finally{console.error=orig;}
 ok(getState().routeLoad.status==='error'&&getState().routeLoad.error,'route failure recorded');
 ok(main.innerHTML.includes('暫時無法載入')&&main.attrs['aria-busy']==='false','accessible failure, not empty or synthetic data');
 ok(typeof el('route-retry').events.click==='function','retry action attached');
 fail=false;el('route-retry').events.click();eq(await whenRenderSettled(),true,'retry works');eq(main.innerHTML,'rendered:compare','retry shows actual content');
 ok(getState().routeLoad.status==='ready'&&getState().routeLoad.error===null,'retry clears failure');
 eq(binds,['explore','compare'],'only successful current route binds');
 console.log('Lazy loading and navigation race tests passed. '+JSON.stringify({checks,initialModules:initial.length,allReachableModules:all.length,initialJSBytes:bytes(initial),fullJSBytes:bytes(all)},null,2));
})().catch(e=>{console.error(e);process.exitCode=1;});
