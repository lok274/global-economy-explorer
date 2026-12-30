import { configureRouter } from "./router.js";
import { featureReady, loadedFeature, loadFeature } from "./feature-loader.js";
import { prepareTeachingGroups, teachingGroupReady } from "../../data/repositories/teaching.js";

// Pure plan, keyed by desired state. No global prefetch; only selected page/tab.
// Candidate audit routes require declared candidate partitions even in formal mode; they are not evidence.
function routePlan(s){
  const demo=s.compareDataMode==='illustrative',features=[],data=[],binders=[];
  let render;
  const page=(key,fn,binder)=>{features.push(key);render=[key,fn];if(binder)binders.push([key,binder]);};
  const sub=(key,binder)=>{features.push(key);if(binder)binders.push([key,binder]);};
  if(s.view==='explore'){
    page('explore','renderExploreView','bindExploreEvents');
    if(demo)data.push('overview');
  }else if(s.view==='profile'){
    if(demo){
      page('profile','renderProfileView','bindProfileEvents');
      data.push('coverage','profile-economic','profile-living','profile-resilience','profile-future');
    }else page('officialProfile','renderOfficialProfileView','bindProfileEvents');
  }else if(s.view==='compare'){
    page('compare','renderCompareView');
    if(s.compareSubTab==='data'){sub('compareData','bindCompareEvents');sub('compareWorkspace');if(demo)data.push('overview');}
    else if(demo){
      if(s.compareSubTab==='institution'){sub('compareInstitutions');data.push('institutions','resident');}
      else {sub('compareHistory');data.push(s.timelineViewMode==='network'?'network':'history');}
    }
  }else if(s.view==='research'){
    page('research','renderResearchLabView');
    if(s.labSubTab==='assistant'){sub('assistant','bindM12Events');sub('report');if(demo){data.push('overview','learning','stories');if(s.m12SubMode==='report')data.push('profile-text');}}
    else if(demo){
      const key={stories:'stories',graph:'graph',resident:'residentIssues',issues:'residentIssues',scenario:'scenario'}[s.labSubTab]||'scenario';
      sub(key,key==='scenario'?'bindScenarioEvents':null);
      data.push(...({stories:['stories','learning'],graph:['graphs'],resident:['resident'],issues:['issues'],scenario:['scenarios']}[s.labSubTab]||['scenarios']));
    }
  }else if(s.view==='learn'){
    page('learn','renderLearnView','bindLearnEvents');
    if(s.learnSubTab==='sources'||s.learnSubTab==='coverage'){
      data.push(s.learnSubTab==='coverage'?'coverage':'audit');
      if(s.learnSubTab==='coverage')sub('coverage','bindCoverageEvents');
    }else if(demo)data.push('learning');
  }else throw Error('Unknown application view: '+s.view);
  return {features,data,render,binders};
}
function routeReady(plan){return plan.features.every(featureReady)&&plan.data.every(teachingGroupReady);}
function prepareRoute(plan){return Promise.all([Promise.all(plan.features.map(loadFeature)),prepareTeachingGroups(plan.data)]);}
function renderRoute(plan){const [k,fn]=plan.render;return loadedFeature(k)[fn]();}
function bindViewEvents(plan){for(const [k,fn] of plan.binders)loadedFeature(k)[fn]();}
function configureViews({allowView}={}){configureRouter({plan:routePlan,ready:routeReady,prepare:prepareRoute,draw:renderRoute,bind:bindViewEvents,allowView});}
export { bindViewEvents, configureViews, prepareRoute, routePlan, routeReady };
