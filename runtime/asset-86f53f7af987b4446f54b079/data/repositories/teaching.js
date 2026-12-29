import { readStaticTeaching } from "../providers/static-teaching.js";
import { createLazyResource } from "./lazy-resource.js";
import { ownValue, readonlySnapshot, isReadonlyData } from "./readonly.js";
import { dataCache } from "./cache-registry.js";
import { TEACHING_GROUP_ALIASES, TEACHING_PARTITIONS } from "../partitions/teaching-manifest.js";

const EMPTY_LIST=Object.freeze([]),EMPTY_MAP=Object.freeze({});
const ARRAY_KEYS=new Set(['ECONOMIES','ECONOMY_OVERVIEWS','CAUSAL_GRAPHS','CONCEPTS','GLOBAL_ISSUES','GLOBAL_NETWORK_LAYERS','HISTORY_TIMELINE_ERAS','INSTITUTION_DIMENSION_FILTERS','M09_PLANNED_TOPICS','QUIZ_ITEMS','RESIDENT_ROLES','SCENARIOS','STORIES','STORY_CARE_MODELS']);
const keyOwner=new Map(Object.entries(TEACHING_PARTITIONS).flatMap(([group,keys])=>keys.map(key=>[key,group])));
function partitionResource(group,load){
  return createLazyResource(async()=>{
    const module=await load(),keys=TEACHING_PARTITIONS[group];
    if(Object.keys(module).length!==keys.length||!keys.every(k=>Object.hasOwn(module,k)&&module[k]&&typeof module[k]==='object'&&Array.isArray(module[k])===ARRAY_KEYS.has(k)))throw Error('教學資料分區契約不符：'+group);
    return readonlySnapshot(Object.fromEntries(keys.map(k=>[k,module[k]])));
  },{store:dataCache.region('partitions'),key:group,tags:['illustrative']});
}
const groups=Object.freeze({
  "overview":partitionResource("overview",()=>import("../partitions/teaching/overview.js")),
  "profile-text":partitionResource("profile-text",()=>import("../partitions/teaching/profile-text.js")),
  "profile-economic":partitionResource("profile-economic",()=>import("../partitions/teaching/profile-economic.js")),
  "profile-living":partitionResource("profile-living",()=>import("../partitions/teaching/profile-living.js")),
  "profile-resilience":partitionResource("profile-resilience",()=>import("../partitions/teaching/profile-resilience.js")),
  "profile-future":partitionResource("profile-future",()=>import("../partitions/teaching/profile-future.js")),
  "monetary":partitionResource("monetary",()=>import("../partitions/teaching/monetary.js")),
  "institutions":partitionResource("institutions",()=>import("../partitions/teaching/institutions.js")),
  "history":partitionResource("history",()=>import("../partitions/teaching/history.js")),
  "network":partitionResource("network",()=>import("../partitions/teaching/network.js")),
  "issues":partitionResource("issues",()=>import("../partitions/teaching/issues.js")),
  "graphs":partitionResource("graphs",()=>import("../partitions/teaching/graphs.js")),
  "stories":partitionResource("stories",()=>import("../partitions/teaching/stories.js")),
  "resident":partitionResource("resident",()=>import("../partitions/teaching/resident.js")),
  "scenarios":partitionResource("scenarios",()=>import("../partitions/teaching/scenarios.js")),
  "learning":partitionResource("learning",()=>import("../partitions/teaching/learning.js")),
});
const presets=readonlySnapshot(readStaticTeaching());
function productionValue(key){
  const group=keyOwner.get(key);
  if(!group)return ownValue(presets,key);
  const loaded=groups[group].peek();
  if(!loaded)throw Error('教學資料尚未載入：'+group);
  return ownValue(loaded,key);
}
const teachingIndexStore=dataCache.region('teachingIndex');
function teachingItem(rows,id){
  if(!Array.isArray(rows)||typeof id!=='string')return undefined;
  const build=()=>{const index=new Map();for(const row of rows)if(row?.id&&!index.has(row.id))index.set(row.id,row);return index;};
  const index=isReadonlyData(rows)?teachingIndexStore.read(rows,[],build,['derived','illustrative']):build();
  return index.get(id);
}
function teachingQueries(get,known,isArrayKey=key=>ARRAY_KEYS.has(key)){
  const scopedRead=(key,mode)=>{
    if(key==='M12_SAMPLE_QUESTIONS'||!known(key))return undefined;
    // Scope checked BEFORE touching any lazy partition.
    if(mode!=='illustrative')return isArrayKey(key)?EMPTY_LIST:EMPTY_MAP;
    return get(key);
  };
  return Object.freeze({
    read:scopedRead,
    getById:(key,id,mode)=>teachingItem(scopedRead(key,mode),id),
    sampleQuestions:()=>get('M12_SAMPLE_QUESTIONS')||EMPTY_LIST,
    quizItemCount:()=>get('QUIZ_ITEMS')?.length||0
  });
}
function teachingSnapshot(read){
  const raw=read();
  // Older custom providers supplied the complete ECONOMIES collection only.
  const overview=raw.ECONOMY_OVERVIEWS??raw.ECONOMIES?.map(({modules,...row})=>row);
  return readonlySnapshot(overview===undefined?raw:{...raw,ECONOMY_OVERVIEWS:overview});
}
function createTeachingRepository(read){
  const snapshot=teachingSnapshot(read);
  return teachingQueries(key=>ownValue(snapshot,key),key=>Object.hasOwn(snapshot,key),key=>Array.isArray(snapshot[key]));
}
function createCandidateInventory(read){
  const snapshot=teachingSnapshot(read);
  return Object.freeze({read:key=>ownValue(snapshot,key),getById:(key,id)=>teachingItem(ownValue(snapshot,key),id)});
}
let teachingRepository=teachingQueries(productionValue,key=>keyOwner.has(key)||Object.hasOwn(presets,key));
let candidateInventory=Object.freeze({read:productionValue,getById:(key,id)=>teachingItem(productionValue(key),id)});
function expandTeachingGroups(required){
  if(!Array.isArray(required))throw Error('資料群組必須為陣列。');
  return [...new Set(required.flatMap(key=>{
    if(Object.hasOwn(groups,key))return [key];
    if(Object.hasOwn(TEACHING_GROUP_ALIASES,key))return TEACHING_GROUP_ALIASES[key];
    throw Error('未知資料群組');
  }))];
}
function teachingGroupReady(group){
  try{return expandTeachingGroups([group]).every(k=>groups[k].ready());}catch{return false;}
}
function prepareTeachingGroups(required){
  return Promise.all(expandTeachingGroups(required).map(key=>groups[key].load())).then(()=>undefined);
}
export { candidateInventory, createCandidateInventory, createTeachingRepository, expandTeachingGroups, prepareTeachingGroups, teachingGroupReady, teachingRepository };
