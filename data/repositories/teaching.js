import { readStaticTeaching } from "../providers/static-teaching.js";
import { createLazyResource } from "./lazy-resource.js";
import { ownValue, readonlySnapshot } from "./readonly.js";

const EMPTY_LIST=Object.freeze([]),EMPTY_MAP=Object.freeze({});
const ARRAY_KEYS=new Set(['ECONOMIES','CAUSAL_GRAPHS','CONCEPTS','GLOBAL_ISSUES','GLOBAL_NETWORK_LAYERS','HISTORY_TIMELINE_ERAS','INSTITUTION_DIMENSION_FILTERS','M09_PLANNED_TOPICS','QUIZ_ITEMS','RESIDENT_ROLES','SCENARIOS','STORIES','STORY_CARE_MODELS']);
const PROFILE_KEYS=new Set(['CARBON_RESOURCE_DATA','CLIMATE_RESILIENCE_DATA','DEBT_ANATOMY_DATA','DIGITAL_INFRA_DATA','ECONOMIES','FIRM_ECOLOGY_DATA','GENDER_ECONOMY_DATA','HEALTH_SPAN_DATA','ILLUSTRATIVE_INDICATOR_EXPLANATIONS','INSTITUTIONAL_TRUST_DATA','INTERGEN_WEALTH_DATA','INVISIBLE_LABOR_DATA','MICRO_PPP_DATA','MIGRATION_TALENT_DATA','MONETARY_FX_DATA','REGIONAL_DIVIDE_DATA','SAVINGS_CONSUMPTION_DATA','SCIENCE_CAPITAL_DATA','SKILLS_MISMATCH_DATA','STRATEGIC_CHOKEPOINTS_DATA','TAX_MIX_DATA','URBAN_MOBILITY_DATA','WORK_LIFE_SOLO_DATA']);
const RESEARCH_KEYS=new Set(['CAUSAL_GRAPHS','COMPARABILITY_STATUS_META','CONCEPTS','GLOBAL_ISSUES','GLOBAL_NETWORK_LAYERS','HISTORY_TIMELINES','HISTORY_TIMELINE_ERAS','INSTITUTION_COMPARE','INSTITUTION_DIMENSION_FILTERS','M09_PLANNED_TOPICS','QUIZ_ITEMS','RESIDENT_MATRIX','RESIDENT_ROLES','SCENARIOS','STORIES']);
const groups=Object.freeze({
  profiles:createLazyResource(async()=>{const m=await import("../providers/static-teaching-profiles.js");return {snapshot:readonlySnapshot(m.readProfileTeaching()),read:m.readProfileTeaching};}),
  research:createLazyResource(async()=>{const m=await import("../providers/static-teaching-research.js");return {snapshot:readonlySnapshot(m.readResearchTeaching()),read:m.readResearchTeaching};})
});
const presets=readonlySnapshot(readStaticTeaching());
function keyGroup(key){return PROFILE_KEYS.has(key)?'profiles':RESEARCH_KEYS.has(key)?'research':null;}
function productionValue(key){
  const group=keyGroup(key);
  if(!group)return ownValue(presets,key);
  const loaded=groups[group].peek();
  if(!loaded)throw Error('教學資料尚未載入：'+group);
  return ownValue(loaded.snapshot,key);
}
function teachingQueries(get,known){
  return Object.freeze({
    read:(key,mode)=>{
      if(key==='M12_SAMPLE_QUESTIONS'||!known(key))return undefined;
      // Scope checked BEFORE reading loaded teaching data.
      if(mode!=='illustrative')return ARRAY_KEYS.has(key)?EMPTY_LIST:EMPTY_MAP;
      return get(key);
    },
    sampleQuestions:()=>get('M12_SAMPLE_QUESTIONS')||EMPTY_LIST,
    quizItemCount:()=>get('QUIZ_ITEMS')?.length||0
  });
}
function createTeachingRepository(read){
  const snapshot=readonlySnapshot(read());
  return Object.freeze({
    read:(key,mode)=>key==='M12_SAMPLE_QUESTIONS'||!Object.hasOwn(snapshot,key)?undefined:mode==='illustrative'?snapshot[key]:Array.isArray(snapshot[key])?EMPTY_LIST:EMPTY_MAP,
    sampleQuestions:()=>snapshot.M12_SAMPLE_QUESTIONS||EMPTY_LIST,
    quizItemCount:()=>snapshot.QUIZ_ITEMS?.length||0
  });
}
function createCandidateInventory(read){const snapshot=readonlySnapshot(read());return Object.freeze({read:key=>ownValue(snapshot,key)});}
let teachingRepository=teachingQueries(productionValue,key=>PROFILE_KEYS.has(key)||RESEARCH_KEYS.has(key)||Object.hasOwn(presets,key));
let candidateInventory=Object.freeze({read:productionValue});
function teachingGroupReady(group){return Object.hasOwn(groups,group)&&groups[group].ready();}
function prepareTeachingGroups(required){return Promise.all([...new Set(required)].map(key=>{
  if(!Object.hasOwn(groups,key))throw Error('未知資料群組');
  return groups[key].load();
})).then(()=>undefined);}
export { candidateInventory, createCandidateInventory, createTeachingRepository, prepareTeachingGroups, teachingGroupReady, teachingRepository };
