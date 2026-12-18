import { closeInspector } from "../components/common.js";
import { render, setView } from "./router.js";
import { state } from "./state.js";
import { resetLocalWorkspace } from "./storage.js";
import { exportCompareCsv, inspectIndicator, toggleCompareEconomy } from "../features/compare/data.js";
import { applyTimelinePreset, openTimelineWith, syncTimelineFromDataCompare, toggleTimelineEconomy } from "../features/compare/history.js";
import { applyInstitutionPreset, inspectInstitutionRecord, openInstitutionComparisonWith, selectInstitutionSubJurisdiction, syncInstitutionFromDataCompare, toggleInstitutionEntity } from "../features/compare/institutions.js";
import { deleteSavedComparisonSet, loadSavedComparisonSet, saveCurrentComparisonSet } from "../features/compare/workspace.js";
import { resetExploreFilters } from "../features/explore.js";
import { answerQuiz, inspectConcept } from "../features/learn.js";
import { openEconomyProfile, selectProfileModule, switchPerspective } from "../features/profile/index.js";
import { launchTeacherStudentPreview } from "../features/research/assistant.js";
import { selectCausalGraph, selectGraphItem } from "../features/research/causal-graph.js";
import { resetScenarioBaseline } from "../features/research/scenario.js";
import { inspectStoryCitations, openStory, selectStoryRole, selectStoryStep, setSmartphoneAccountingView } from "../features/research/stories.js";
import { downloadM12Report } from "../services/research-report.js";
import { coverageChooseGroup, coverageOpenProfile, downloadResearchCoverage, inspectCoverageAngle, inspectCoverageCell, openEconomyCoverage, resetCoverageFilters, setCoveragePage } from "../../coverage-matrix.js";

/* Event delegation. Only explicit actions can run; payloads are JSON, not code. */
const UI_PATCH_KEYS = new Set([
  'institutionDimFilter','institutionLayout','m12Query','m12SubMode',
  'networkLayerId','reportTheme','showPlannedInstTopics','timelineCategory',
  'timelineEra','timelineViewMode'
]);
function patchUiState(key,value) {
  if (!UI_PATCH_KEYS.has(key)) return;
  state[key] = value;
}
function focusExplorerSearch() {
  document.getElementById('explorer-search-input')?.focus();
}

const actionHandlers = new Map(Object.entries({
  answerQuiz,
  applyInstitutionPreset,
  applyTimelinePreset,
  closeInspector,
  coverageChooseGroup,
  coverageOpenProfile,
  deleteSavedComparisonSet,
  downloadM12Report,
  downloadResearchCoverage,
  exportCompareCsv,
  focusExplorerSearch,
  inspectConcept,
  inspectCoverageAngle,
  inspectCoverageCell,
  inspectIndicator,
  inspectInstitutionRecord,
  inspectStoryCitations,
  launchTeacherStudentPreview,
  loadSavedComparisonSet,
  openEconomyCoverage,
  openEconomyProfile,
  openInstitutionComparisonWith,
  openStory,
  openTimelineWith,
  patchUiState,
  render,
  resetCoverageFilters,
  resetExploreFilters,
  resetLocalWorkspace,
  resetScenarioBaseline,
  saveCurrentComparisonSet,
  selectCausalGraph,
  selectGraphItem,
  selectInstitutionSubJurisdiction,
  selectProfileModule,
  selectStoryRole,
  selectStoryStep,
  setCoveragePage,
  setSmartphoneAccountingView,
  setView,
  switchPerspective,
  syncInstitutionFromDataCompare,
  syncTimelineFromDataCompare,
  toggleCompareEconomy,
  toggleInstitutionEntity,
  toggleTimelineEconomy
}));
function parseActionPayload(payload,isChange=false) {
  let commands;
  try { commands=JSON.parse(payload); } catch { return null; }
  // Validate the entire sequence before running any action.
  if (!Array.isArray(commands)||!commands.length||commands.some(cmd=>
    !Array.isArray(cmd)||!actionHandlers.has(cmd[0])||
    (isChange ? cmd[0]!=='selectInstitutionSubJurisdiction' : cmd[0]==='selectInstitutionSubJurisdiction')||
    (cmd[0]==='patchUiState'&&!UI_PATCH_KEYS.has(cmd[1]))
  )) return null;
  return commands;
}
function executeActions(payload, eventValue, isChange=false) {
  const commands=parseActionPayload(payload,isChange);
  if (!commands) return false;
  for (const [name,...args] of commands) {
    actionHandlers.get(name)(...args,...(isChange?[eventValue]:[]));
  }
  return true;
}
function bindActions() {
  function delegated(event, attribute, keyboard=false) {
    const target=event.target?.closest?.('['+attribute+']');
    if (!target||target.disabled||target.getAttribute('aria-disabled')==='true') return;
    if (keyboard) {
      if (target.getAttribute('data-action-keyboard')!=='true'||!['Enter',' '].includes(event.key)) return;
      event.preventDefault();
    }
    executeActions(target.getAttribute(attribute),target.value,attribute==='data-change-action');
  }
  document.addEventListener('click', event=>delegated(event,'data-action'));
  document.addEventListener('change', event=>delegated(event,'data-change-action'));
  document.addEventListener('keydown', event=>delegated(event,'data-action',true));
}

export { bindActions, executeActions, parseActionPayload };
