import { researchRepository } from "../../data/repository.js";
import { COMPARISON_DATA_MODES, comparisonValidManualYear } from "../../data/comparison-engine.js";
import { comparisonSetKey, normalizeSavedComparison, SAVED_COMPARISON_LIMIT } from "../services/saved-comparison.js";
import { isPlainStateRecord } from "./state-store.js";

const STATE_CONTRACT_VERSION=1;
const oneOf=(...values)=>v=>values.includes(v);
const text=v=>typeof v==='string';
const bool=v=>typeof v==='boolean';
const integer=(min,max=Number.MAX_SAFE_INTEGER)=>v=>Number.isSafeInteger(v)&&v>=min&&v<=max;
const id=v=>typeof v==='string'&&/^[A-Za-z0-9_.:-]{1,128}$/.test(v)&&!['__proto__','prototype','constructor'].includes(v);
const exists=(v,list)=>id(v)&&list.some(x=>x.id===v);
const economy=v=>id(v)&&!!researchRepository.catalog.getEconomy(v);
const indicator=v=>id(v)&&!!researchRepository.catalog.getIndicator(v);
const moduleId=v=>exists(v,researchRepository.catalog.listModules());
const perspective=v=>exists(v,researchRepository.catalog.listPerspectives());
const identityList=(min,max)=>v=>Array.isArray(v)&&v.length>=min&&v.length<=max&&new Set(v).size===v.length&&v.every(economy);
const fields=(value,allowed)=>isPlainStateRecord(value)&&Object.keys(value).every(k=>Object.hasOwn(allowed,k)&&allowed[k](value[k]));
const quiz=v=>isPlainStateRecord(v)&&Object.entries(v).every(([k,choice])=>id(k)&&integer(0,99)(choice));
const filterGroup=v=>v==='all'||researchRepository.catalog.listResearchAngles().some(a=>a.group===v);
const coverageRules={
  query:text,economy:v=>v==='all'||economy(v),group:filterGroup,discipline:oneOf('all','economic','cross'),
  module:v=>v==='all'||moduleId(v),phase:oneOf('all','1','2','3','4'),status:oneOf('all','not_started','overview','prototype','evidence_pending','reviewed','not_applicable')
};
const storedSets=v=>{
  if(!Array.isArray(v)||v.length>SAVED_COMPARISON_LIMIT)return false;
  const ids=new Set(),keys=new Set();
  for(const row of v){
    const canonical=normalizeSavedComparison(row);
    if(!canonical||Object.keys(row).length!==Object.keys(canonical).length||Object.entries(canonical).some(([k,x])=>JSON.stringify(row[k])!==JSON.stringify(x))||ids.has(canonical.id)||keys.has(comparisonSetKey(canonical)))return false;
    ids.add(canonical.id);keys.add(comparisonSetKey(canonical));
  }
  return true;
};
const routeLoad=v=>fields(v,{status:oneOf('idle','loading','ready','error'),requestId:integer(0),error:x=>x===null||text(x)})&&Object.keys(v).length===3&&(v.status==='error'?typeof v.error==='string'&&v.error.length>0:v.error===null);
const stateRules=Object.freeze({
  view:oneOf('explore','profile','compare','research','learn'),
  searchQuery:text,regionFilter:oneOf('all','東亞及東南亞','歐洲','美洲','南亞','中東及北非','撒哈拉以南非洲'),incomeFilter:oneOf('all','高收入','中高收入','中低收入','不適用（區域聚合）'),entityTypeFilter:oneOf('all','economy','regional_aggregate'),showMobileFilters:bool,
  activeEconomyId:economy,activeModuleId:moduleId,activePerspectiveId:perspective,profileChartTableMode:bool,profileTrendIndicator:indicator,
  compareSubTab:oneOf('data','institution','timeline'),compareIds:identityList(0,4),compareIndicator:indicator,
  compareYearMode:oneOf('common','manual','latest'),compareDataMode:v=>typeof v==='string'&&Object.hasOwn(COMPARISON_DATA_MODES,v),compareManualYear:comparisonValidManualYear,
  compareManualYearDraft:v=>v===null||text(v),compareViewMode:oneOf('chart','table'),
  institutionTopic:oneOf('education','healthcare','housing'),institutionIds:identityList(2,4),institutionDimFilter:oneOf('all','design','eligibility','operation','outcomes'),
  institutionSubSelections:v=>isPlainStateRecord(v)&&Object.entries(v).every(([k,sub])=>{const [topic,ec,...rest]=k.split(':');return !rest.length&&['education','healthcare','housing'].includes(topic)&&economy(ec)&&id(sub);}),
  timelineIds:identityList(2,4),timelineEra:oneOf('all','pre1945','1945_1979','1980_1999','2000_plus'),timelineCategory:oneOf('all','制度轉折','產業貿易','社會福利','外部衝擊'),timelineViewMode:oneOf('timeline','network'),networkLayerId:oneOf('trade','diplomacy','migration','education_culture'),activeGlobalIssueId:id,
  savedComparisons:storedSets,workspaceStorageError:text,studyNotes:text,m12Query:text,m12SubMode:oneOf('qa','report','teacher'),reportTheme:oneOf('macro_gvc','institutions','future_aging'),
  teacherTaskTitle:text,teacherTaskPrompt:text,teacherTaskPerspective:perspective,teacherTaskEconomies:identityList(1,4),
  institutionLayout:oneOf('table','cards'),showPlannedInstTopics:bool,
  labSubTab:oneOf('stories','graph','resident','issues','scenario','assistant'),
  activeStoryId:id,activeStoryStep:integer(0),activeStoryRole:integer(0),smartphoneAccountingView:oneOf('tiva','gross'),
  activeGraphId:id,selectedGraphItem:v=>fields(v,{kind:oneOf('node','edge'),id})&&Object.keys(v).length===2,
  residentEconomyId:economy,residentRoleId:id,scenarioId:id,scenarioHorizon:oneOf('short','medium','long'),scenarioIntensity:integer(1,3),
  learnSubTab:oneOf('glossary','quiz','sources','coverage'),glossaryQuery:text,quizAnswers:quiz,
  coverageFilters:v=>fields(v,coverageRules),coveragePage:integer(1),coveragePageSize:oneOf(20,50,100),
  theme:oneOf('light','dark'),routeLoad
});
const navigationKeys=new Set(Object.keys(stateRules).filter(k=>!['view','savedComparisons','workspaceStorageError','studyNotes','quizAnswers','theme','routeLoad','compareManualYearDraft'].includes(k)));
function validateStateFields(patch){
  for(const [key,value] of Object.entries(patch)){
    if(!Object.hasOwn(stateRules,key)||!stateRules[key](value))return '不合法狀態欄位或值：'+key;
  }
  return null;
}
function navigationStatePatch(view,extra={}){
  if(!stateRules.view(view)||!isPlainStateRecord(extra))return null;
  const keys=Reflect.ownKeys(extra);
  if(keys.some(k=>typeof k!=='string'||!navigationKeys.has(k)||!Object.hasOwn(Object.getOwnPropertyDescriptor(extra,k),'value')))return null;
  return {...extra,view};
}
export { navigationStatePatch, STATE_CONTRACT_VERSION, validateStateFields };
