import { appConfiguration } from "./configuration.js";
import { createStateStore, isPlainStateRecord } from "./state-store.js";
import { validateStateFields } from "./state-contract.js";

/* Single transactional state store. The exported live binding is read-only. */
const initialState = {
  view: 'explore', // 'explore' | 'profile' | 'compare' | 'research' | 'learn'
  // M01 Explore filters
  searchQuery: '',
  regionFilter: 'all',
  incomeFilter: 'all',
  entityTypeFilter: 'all',
  showMobileFilters: false,
  // M02 Economy Profile
  activeEconomyId: 'HKG',
  activeModuleId: 'D01',
  activePerspectiveId: 'default',
  profileChartTableMode: false,
  profileTrendIndicator: 'gdp_growth',
  // M03 & M09 Compare
  compareSubTab: 'data', // 'data' | 'institution'
  compareIds: ['HKG', 'SGP', 'DEU'],
  compareIndicator: 'gdp_growth',
  compareYearMode: 'common', // 'common' | 'manual' | 'latest'
  compareDataMode: 'reported', // explicit illustrative / estimate / forecast opt-ins
  compareManualYearDraft: null, // unsubmitted input; never used for analysis
  compareManualYear: 2023, // Applied year; edits require explicit submit.
  compareViewMode: appConfiguration.settings.comparisonView, // 'chart' | 'table'
  institutionTopic: 'education', // 'education' | 'healthcare' | 'housing'
  institutionIds: ['HKG', 'SGP', 'DEU', 'JPN'], // 2–4 selectable jurisdictions in M09
  institutionDimFilter: 'all', // 'all' | 'design' | 'eligibility' | 'operation' | 'outcomes'
  institutionSubSelections: {}, // { 'topicId:entityKey': 'subId' }
  timelineIds: ['HKG', 'SGP', 'CHN', 'JPN'],
  timelineEra: 'all', // 'all' | 'pre1945' | '1945_1979' | '1980_1999' | '2000_plus'
  timelineCategory: 'all',
  timelineViewMode: 'timeline', // 'timeline' | 'network'
  networkLayerId: 'trade', // 'trade' | 'diplomacy' | 'migration' | 'education_culture'
  activeGlobalIssueId: 'issue_aging',
  savedComparisons: [],
  workspaceStorageError: '',
  studyNotes: '',
  m12Query: '為何出口總額不等於本地賺到的收入？',
  m12SubMode: 'qa', // 'qa' | 'report' | 'teacher'
  reportTheme: 'macro_gvc', // 'macro_gvc' | 'institutions' | 'future_aging'
  teacherTaskTitle: '比較香港與德國在高齡化下的醫療與長照責任分工',
  teacherTaskPrompt: '請比較香港「稅收安全網＋恆常化社區券」與德國「SGB XI 長照社保」在融資來源、家庭無酬照顧與輪候體驗上的差異。',
  teacherTaskPerspective: 'sociologist',
  teacherTaskEconomies: ['HKG', 'DEU', 'JPN'],
  institutionLayout: 'table', // 'table' | 'cards'
  showPlannedInstTopics: false,
  // M04 / M07 / M11-A / M05 Research & Lab
  labSubTab: 'stories', // 'stories' | 'graph' | 'resident' | 'scenario'
  activeStoryId: 'smartphone_gvc',
  activeStoryStep: 0,
  activeStoryRole: 0,
  smartphoneAccountingView: 'tiva', // 'tiva' | 'gross'
  activeGraphId: 'aging',
  selectedGraphItem: { kind: 'node', id: 'aging' },
  residentEconomyId: 'HKG',
  residentRoleId: 'family',
  scenarioId: 'energy_shock',
  scenarioHorizon: 'medium',
  scenarioIntensity: 2, // 1 溫和, 2 顯著, 3 劇烈
  // M06 Learn
  learnSubTab: 'glossary', // 'glossary' | 'quiz' | 'sources' | 'coverage'
  glossaryQuery: '',
  quizAnswers: {},
  coverageFilters: { query: '', economy: 'all', group: 'all', discipline: 'all', module: 'all', phase: 'all', status: 'all' },
  coveragePage: 1,
  coveragePageSize: appConfiguration.settings.coveragePageSize,
  theme: 'light',
  routeLoad: {status:'idle',requestId:0,error:null}
};

const store=createStateStore(initialState,{validate:validateStateFields,onListenerError:error=>console.error('State subscriber failed',error)});
let state=store.getState();
// Internal first subscriber keeps existing named imports live across commits.
store.subscribe(next=>{state=next;});
function getState(){return state;}
function getStateRevision(){return store.getRevision();}
function normalizePatch(patch){
  if(!isPlainStateRecord(patch))return patch;
  // Only derive the draft reset after validating the original patch.
  if(store.check(patch))return patch;
  if(Object.hasOwn(patch,'compareManualYear')||Object.hasOwn(patch,'compareYearMode')&&patch.compareYearMode!==state.compareYearMode)
    return {...patch,compareManualYearDraft:null};
  return patch;
}
function checkStatePatch(patch){
  if(isPlainStateRecord(patch)&&Object.hasOwn(patch,'routeLoad'))return '頁面載入狀態由路由管理。';
  return store.check(normalizePatch(patch));
}
function updateState(patch,reason='ui/update'){
  return !checkStatePatch(patch)&&store.update(normalizePatch(patch),reason).ok;
}
function beginRouteLoad(){
  const requestId=state.routeLoad.requestId+1;
  return store.update({routeLoad:{status:'loading',requestId,error:null}},'route/loading').ok?requestId:null;
}
function settleRouteLoad(requestId,status,error=null){
  if(state.routeLoad.requestId!==requestId||state.routeLoad.status!=='loading'||!['ready','error'].includes(status))return false;
  return store.update({routeLoad:{status,requestId,error}},'route/'+status).ok;
}
function subscribeState(listener,options){return store.subscribe(listener,options);}
export { beginRouteLoad, settleRouteLoad, checkStatePatch, getState, getStateRevision, state, subscribeState, updateState };
