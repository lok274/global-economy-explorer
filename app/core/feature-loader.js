import { createLazyResource } from "../../data/repositories/lazy-resource.js";
import { createCacheStore } from "../../data/repositories/cache-store.js";

// Literal allowlist: no imports derived from user data or URL parameters.
const featureStore=createCacheStore({capacity:16});
const modules=Object.freeze({
  explore:createLazyResource(()=>import("../features/explore.js"),{store:featureStore,key:'explore'}),
  profile:createLazyResource(()=>import("../features/profile/index.js"),{store:featureStore,key:'profile'}),
  officialProfile:createLazyResource(()=>import("../features/profile/official.js"),{store:featureStore,key:'officialProfile'}),
  compare:createLazyResource(()=>import("../features/compare/index.js"),{store:featureStore,key:'compare'}),
  compareData:createLazyResource(()=>import("../features/compare/data.js"),{store:featureStore,key:'compareData'}),
  compareHistory:createLazyResource(()=>import("../features/compare/history.js"),{store:featureStore,key:'compareHistory'}),
  compareInstitutions:createLazyResource(()=>import("../features/compare/institutions.js"),{store:featureStore,key:'compareInstitutions'}),
  compareWorkspace:createLazyResource(()=>import("../features/compare/workspace.js"),{store:featureStore,key:'compareWorkspace'}),
  research:createLazyResource(()=>import("../features/research/index.js"),{store:featureStore,key:'research'}),
  assistant:createLazyResource(()=>import("../features/research/assistant.js"),{store:featureStore,key:'assistant'}),
  graph:createLazyResource(()=>import("../features/research/causal-graph.js"),{store:featureStore,key:'graph'}),
  residentIssues:createLazyResource(()=>import("../features/research/resident-issues.js"),{store:featureStore,key:'residentIssues'}),
  scenario:createLazyResource(()=>import("../features/research/scenario.js"),{store:featureStore,key:'scenario'}),
  stories:createLazyResource(()=>import("../features/research/stories.js"),{store:featureStore,key:'stories'}),
  report:createLazyResource(()=>import("../services/research-report.js"),{store:featureStore,key:'report'}),
  learn:createLazyResource(()=>import("../features/learn.js"),{store:featureStore,key:'learn'}),
  coverage:createLazyResource(()=>import("../../coverage-matrix.js"),{store:featureStore,key:'coverage'})
});
function featureReady(key){return Object.hasOwn(modules,key)&&modules[key].ready();}
function loadedFeature(key){
  if(!featureReady(key))throw Error('功能尚未載入：'+key);
  return modules[key].peek();
}
function loadFeature(key){
  if(!Object.hasOwn(modules,key))return Promise.reject(Error('未知功能模組'));
  return modules[key].load();
}
export { featureReady, loadedFeature, loadFeature };
