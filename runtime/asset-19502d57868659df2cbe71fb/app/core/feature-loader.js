import { createLazyResource } from "../../data/repositories/lazy-resource.js";

// Literal allowlist: no imports derived from user data or URL parameters.
const modules=Object.freeze({
  explore:createLazyResource(()=>import("../features/explore.js")),
  profile:createLazyResource(()=>import("../features/profile/index.js")),
  compare:createLazyResource(()=>import("../features/compare/index.js")),
  compareData:createLazyResource(()=>import("../features/compare/data.js")),
  compareHistory:createLazyResource(()=>import("../features/compare/history.js")),
  compareInstitutions:createLazyResource(()=>import("../features/compare/institutions.js")),
  compareWorkspace:createLazyResource(()=>import("../features/compare/workspace.js")),
  research:createLazyResource(()=>import("../features/research/index.js")),
  assistant:createLazyResource(()=>import("../features/research/assistant.js")),
  graph:createLazyResource(()=>import("../features/research/causal-graph.js")),
  residentIssues:createLazyResource(()=>import("../features/research/resident-issues.js")),
  scenario:createLazyResource(()=>import("../features/research/scenario.js")),
  stories:createLazyResource(()=>import("../features/research/stories.js")),
  report:createLazyResource(()=>import("../services/research-report.js")),
  learn:createLazyResource(()=>import("../features/learn.js")),
  coverage:createLazyResource(()=>import("../../coverage-matrix.js"))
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
