import { isFeatureEnabled } from "../../core/configuration.js";
import { showToast } from "../../components/common.js";
import { render, setView } from "../../core/router.js";
import { state, updateState } from "../../core/state.js";
import { saveLocalWorkspace } from "../../core/storage.js";
import { SAVED_COMPARISON_LIMIT, comparisonSetKey, normalizeSavedComparison, parseComparisonManualYear } from "../../services/saved-comparison.js";

/* Comparison workspace: validated saved configurations and explicit annual input. */
function comparisonYearEditPending() {
  return state.compareYearMode==='manual'&&state.compareManualYearDraft!==null&&parseComparisonManualYear(state.compareManualYearDraft)!==state.compareManualYear;
}

function applyManualComparisonYear(raw) {
  const year=parseComparisonManualYear(raw);
  if (year===null) {showToast('請輸入 1–9999 的整數年份。'); return false;}
  if(!updateState({compareManualYear:year},'workspace/compareManualYear'))return false;
  render();
  document.getElementById('compare-manual-year')?.focus();
  return true;
}

function saveCurrentComparisonSet() {
  if(!isFeatureEnabled("savedComparisonCreate")){showToast("目前設定已暫停新增比較組合；既有組合不受影響。");return false;}
  if (comparisonYearEditPending()) {
    showToast('請先套用指定年份，再儲存比較組合。');
    document.getElementById('compare-manual-year')?.focus();
    return false;
  }
  let id='cmp_'+Date.now(), suffix=0;
  while (state.savedComparisons.some(entry=>entry.id===id)) id='cmp_'+Date.now()+'_'+(++suffix);
  const entry=normalizeSavedComparison({id,ids:state.compareIds,indicator:state.compareIndicator,
    yearMode:state.compareYearMode,dataMode:state.compareDataMode,manualYear:state.compareManualYear,viewMode:state.compareViewMode});
  if (!entry) {showToast('請選擇 2–4 個有效且不重複的經濟體、指標及年份。');return false;}
  const existing=state.savedComparisons.find(x=>comparisonSetKey(x)===comparisonSetKey(entry));
  if(existing) {showToast('相同設定已儲存，沒有建立重複組合。');return false;}
  if(state.savedComparisons.length>=SAVED_COMPARISON_LIMIT){
    showToast(`最多儲存 ${SAVED_COMPARISON_LIMIT} 組；請先移除一組，不會自動覆蓋舊組合。`);return false;
  }
  const next=[entry,...state.savedComparisons];
  if(!saveLocalWorkspace(next)){showToast(state.workspaceStorageError);render();return false;}
  showToast(`已儲存比較組合至本機瀏覽器：「${entry.label}」`);
  render();
  return true;
}

function loadSavedComparisonSet(setId) {
  const found=normalizeSavedComparison(state.savedComparisons.find(x=>x.id===setId));
  if(!found){showToast('無法載入此組合：設定已失效。');return false;}
  // Loading is an explicit user choice, including the saved workspace/data mode.
  setView('compare',{compareSubTab:'data',compareIds:[...found.ids],compareIndicator:found.indicator,
    compareYearMode:found.yearMode,compareDataMode:found.dataMode,compareManualYear:found.manualYear,
    compareViewMode:found.viewMode});
  showToast(`已載入儲存組合：「${found.label}」`);
  return true;
}

function deleteSavedComparisonSet(setId) {
  const next=state.savedComparisons.filter(x=>x.id!==setId);
  if(next.length===state.savedComparisons.length)return false;
  if(!saveLocalWorkspace(next)){showToast(state.workspaceStorageError);render();return false;}
  showToast('已移除儲存組合。');
  render();
  return true;
}

export { applyManualComparisonYear, comparisonYearEditPending, deleteSavedComparisonSet, loadSavedComparisonSet, saveCurrentComparisonSet };
