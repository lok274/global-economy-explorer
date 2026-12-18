import { isActionEnabled } from "./configuration.js";
import { featureReady, loadedFeature, loadFeature } from "./feature-loader.js";
import { closeInspector, showToast } from "../components/common.js";
import { navigationRevision, render, setView } from "./router.js";
import { state, checkStatePatch, updateState } from "./state.js";
import { navigationStatePatch } from "./state-contract.js";
import { resetLocalWorkspace } from "./storage.js";
import { researchRepository } from "../../data/repository.js";
import { prepareTeachingGroups, teachingGroupReady } from "../../data/repositories/teaching.js";

/* Event delegation. Only explicit actions can run; payloads are JSON, not code. */
const UI_PATCH_KEYS = new Set([
  'institutionDimFilter','institutionLayout','m12Query','m12SubMode',
  'networkLayerId','reportTheme','showPlannedInstTopics','timelineCategory',
  'timelineEra','timelineViewMode'
]);
function patchUiState(key,value) {
  if (!UI_PATCH_KEYS.has(key)) return false;
  return updateState({[key]:value},'ui/patch');
}
function focusExplorerSearch() {
  document.getElementById('explorer-search-input')?.focus();
}

function rebuildResearchCache(){
  // Cache reset is not a workspace reset. Advance route requestId via render
  // so an already queued action/load may not draw data from the old generation.
  closeInspector();
  researchRepository.cache.invalidate('all');
  const result=render();
  const done=ok=>{if(ok){document.getElementById('data-cache-management')?.setAttribute('open','');showToast('資料快取已重新建立；研究筆記及已儲存比較組合不受影響。');}return ok;};
  return result&&typeof result.then==='function'?result.then(done):done(result);
}
const directActions=Object.freeze({closeInspector, focusExplorerSearch, patchUiState, rebuildResearchCache, render, resetLocalWorkspace, setView});
const lazyActions=Object.freeze({
  answerQuiz:"learn",
  applyInstitutionPreset:"compareInstitutions",
  applyTimelinePreset:"compareHistory",
  coverageChooseGroup:"coverage",
  coverageOpenProfile:"coverage",
  deleteSavedComparisonSet:"compareWorkspace",
  downloadM12Report:"report",
  downloadResearchCoverage:"coverage",
  exportCompareCsv:"compareData",
  inspectConcept:"learn",
  inspectCoverageAngle:"coverage",
  inspectCoverageCell:"coverage",
  inspectIndicator:"compareData",
  inspectInstitutionRecord:"compareInstitutions",
  inspectStoryCitations:"stories",
  launchTeacherStudentPreview:"assistant",
  loadSavedComparisonSet:"compareWorkspace",
  openEconomyCoverage:"coverage",
  openEconomyProfile:"profile",
  openInstitutionComparisonWith:"compareInstitutions",
  openStory:"stories",
  openTimelineWith:"compareHistory",
  resetCoverageFilters:"coverage",
  resetExploreFilters:"explore",
  resetScenarioBaseline:"scenario",
  saveCurrentComparisonSet:"compareWorkspace",
  selectCausalGraph:"graph",
  selectGraphItem:"graph",
  selectInstitutionSubJurisdiction:"compareInstitutions",
  selectProfileModule:"profile",
  selectStoryRole:"stories",
  selectStoryStep:"stories",
  setCoveragePage:"coverage",
  setSmartphoneAccountingView:"stories",
  switchPerspective:"profile",
  syncInstitutionFromDataCompare:"compareInstitutions",
  syncTimelineFromDataCompare:"compareHistory",
  toggleCompareEconomy:"compareData",
  toggleInstitutionEntity:"compareInstitutions",
  toggleTimelineEconomy:"compareHistory",
});
const teachingActionGroups=Object.freeze({
  inspectConcept:['learning','stories'],openStory:['stories'],inspectStoryCitations:['stories'],
  inspectInstitutionRecord:['institutions','resident'],answerQuiz:['learning'],
  selectCausalGraph:['graphs'],selectStoryStep:['stories'],selectStoryRole:['stories'],
  applyInstitutionPreset:['institutions'],selectInstitutionSubJurisdiction:['institutions'],
  toggleInstitutionEntity:['institutions'],downloadM12Report:['overview','profile-text']
});
const coverageActions=new Set(['inspectCoverageAngle','inspectCoverageCell','downloadResearchCoverage','coverageChooseGroup','setCoveragePage','resetCoverageFilters']);
function knownAction(name){return Object.hasOwn(directActions,name)||Object.hasOwn(lazyActions,name);}
function parseActionPayload(payload,isChange=false) {
  let commands;
  try { commands=JSON.parse(payload); } catch { return null; }
  // Validate the entire sequence before running any action.
  if (!Array.isArray(commands)||!commands.length||commands.some(cmd=>
    !Array.isArray(cmd)||!knownAction(cmd[0])||!isActionEnabled(cmd[0])||
    (isChange ? cmd[0]!=='selectInstitutionSubJurisdiction' : cmd[0]==='selectInstitutionSubJurisdiction')||
    (cmd[0]==='patchUiState'&&(cmd.length!==3||!UI_PATCH_KEYS.has(cmd[1])||checkStatePatch({[cmd[1]]:cmd[2]})))||
    (cmd[0]==='setView'&&(cmd.length<2||cmd.length>3||!navigationStatePatch(cmd[1],cmd[2])||checkStatePatch(navigationStatePatch(cmd[1],cmd[2]))))
  )) return null;
  return commands;
}
function executeActions(payload, eventValue, isChange=false) {
  const commands=parseActionPayload(payload,isChange);
  if (!commands) return false;
  // Loaded actions remain synchronous for ordinary UI interactions. A first-use
  // action loads its fixed owner; a newer navigation cancels that delayed action.
  function run(index){
    if(index>=commands.length)return true;
    const [name,...args]=commands[index],params=[...args,...(isChange?[eventValue]:[])];
    const owner=lazyActions[name],direct=directActions[name];
    const invoke=fn=>{
      const result=fn(...params);
      if(result===false)return false;
      return result&&typeof result.then==='function'?result.then(ok=>ok===false?false:run(index+1)):run(index+1);
    };
    if(direct)return invoke(direct);
    const data=coverageActions.has(name)?['coverage']:state.compareDataMode==='illustrative'?(teachingActionGroups[name]||[]):[];
    if(featureReady(owner)&&data.every(teachingGroupReady))return invoke(loadedFeature(owner)[name]);
    const token=navigationRevision();
    showToast('正在載入所需功能…');
    return Promise.all([loadFeature(owner),prepareTeachingGroups(data)]).then(([module])=>{
      if(token!==navigationRevision())return false;
      return invoke(module[name]);
    }).catch(error=>{if(token!==navigationRevision())return false;console.error('Action load failed',error);showToast('功能未成功載入，請再試一次；若仍失敗請重新整理網頁。');return false;});
  }
  return run(0);
}
let lastAction=Promise.resolve(true);
function whenActionsSettled(){return lastAction;}
function bindActions() {
  function delegated(event, attribute, keyboard=false) {
    const target=event.target?.closest?.('['+attribute+']');
    if (!target||target.disabled||target.getAttribute('aria-disabled')==='true') return;
    if (keyboard) {
      if (target.getAttribute('data-action-keyboard')!=='true'||!['Enter',' '].includes(event.key)) return;
      event.preventDefault();
    }
    lastAction=Promise.resolve(executeActions(target.getAttribute(attribute),target.value,attribute==='data-change-action'));
  }
  document.addEventListener('click', event=>delegated(event,'data-action'));
  document.addEventListener('change', event=>delegated(event,'data-change-action'));
  document.addEventListener('keydown', event=>delegated(event,'data-action',true));
}

export { bindActions, executeActions, parseActionPayload, whenActionsSettled };
