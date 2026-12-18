/* Comparison workspace: validated saved configurations and explicit annual input. */
const SAVED_COMPARISON_LIMIT = 6;
const COMPARISON_DEFAULT_MANUAL_YEAR = 2023;

function parseComparisonManualYear(value) {
  const text = String(value ?? '').trim();
  if (!/^\d{1,4}$/.test(text)) return null;
  const year = Number(text);
  return comparisonValidManualYear(year) ? year : null;
}

function comparisonYearModeLabel(mode,year) {
  return mode === 'manual' ? `指定 ${year} 年` : mode === 'latest' ? '各自最新期間' : '最近共同相容期間';
}

// Stored labels are derived from the stable catalogue, never trusted from localStorage.
function normalizeSavedComparison(entry) {
  if (!entry || typeof entry !== 'object' || Array.isArray(entry) ||
      typeof entry.id !== 'string' || !/^[a-zA-Z0-9_-]{1,80}$/.test(entry.id) ||
      !Array.isArray(entry.ids) || entry.ids.length < 2 || entry.ids.length > 4 ||
      new Set(entry.ids).size !== entry.ids.length ||
      entry.ids.some(id => !ECONOMIES.some(ec => ec.id === id)) ||
      typeof entry.indicator !== 'string' || !Object.hasOwn(INDICATORS,entry.indicator)) return null;
  // Legacy sets omitted dataMode or viewMode; default safely to reported/chart.
  const dataMode = entry.dataMode ?? 'reported', yearMode = entry.yearMode ?? 'common';
  const viewMode = entry.viewMode ?? 'chart';
  if (typeof dataMode !== 'string' || !Object.hasOwn(COMPARISON_DATA_MODES,dataMode) || !['common','manual','latest'].includes(yearMode) ||
      !['chart','table'].includes(viewMode)) return null;
  const manualYear = entry.manualYear ?? (yearMode === 'manual' ? null : COMPARISON_DEFAULT_MANUAL_YEAR);
  if (!comparisonValidManualYear(manualYear)) return null;
  const names=entry.ids.map(id=>ECONOMIES.find(ec=>ec.id===id).name).join(' × ');
  const indicator=INDICATORS[entry.indicator];
  const label=`${names} · ${indicator.shortName} · ${COMPARISON_DATA_MODES[dataMode]} · ${comparisonYearModeLabel(yearMode,manualYear)} · ${viewMode==='table'?'表格':'圖表'}`;
  return {id:entry.id,label,ids:[...entry.ids],indicator:entry.indicator,yearMode,dataMode,manualYear,viewMode};
}

function comparisonSetKey(entry) {
  return JSON.stringify([entry.ids,entry.indicator,entry.dataMode,entry.yearMode,
    entry.yearMode === 'manual' ? entry.manualYear : null,entry.viewMode]);
}

function comparisonYearEditPending() {
  if (state.compareYearMode !== 'manual' || typeof document === 'undefined') return false;
  const field=document.getElementById('compare-manual-year');
  return Boolean(field && parseComparisonManualYear(field.value)!==state.compareManualYear);
}

function applyManualComparisonYear(raw) {
  const year=parseComparisonManualYear(raw);
  if (year===null) {showToast('請輸入 1–9999 的整數年份。'); return false;}
  state.compareManualYear=year;
  render();
  document.getElementById('compare-manual-year')?.focus();
  return true;
}

function saveCurrentComparisonSet() {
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
  state.savedComparisons=next;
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
  state.savedComparisons=next;
  showToast('已移除儲存組合。');
  render();
  return true;
}
