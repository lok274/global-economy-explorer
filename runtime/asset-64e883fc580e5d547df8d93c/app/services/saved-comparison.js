import { researchRepository } from "../../data/repository.js";
import { COMPARISON_DATA_MODES, comparisonValidManualYear } from "../../data/comparison-engine.js";

/* Storage contract for saved comparison sets. */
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
      entry.ids.some(id => !researchRepository.catalog.listEconomies().some(ec => ec.id === id)) ||
      typeof entry.indicator !== 'string' || !Object.hasOwn(researchRepository.catalog.indicatorMap(),entry.indicator)) return null;
  // Legacy sets omitted dataMode or viewMode; default safely to reported/chart.
  const dataMode = entry.dataMode ?? 'reported', yearMode = entry.yearMode ?? 'common';
  const viewMode = entry.viewMode ?? 'chart';
  if (typeof dataMode !== 'string' || !Object.hasOwn(COMPARISON_DATA_MODES,dataMode) || !['common','manual','latest'].includes(yearMode) ||
      !['chart','table'].includes(viewMode)) return null;
  const manualYear = entry.manualYear ?? (yearMode === 'manual' ? null : COMPARISON_DEFAULT_MANUAL_YEAR);
  if (!comparisonValidManualYear(manualYear)) return null;
  const names=entry.ids.map(id=>researchRepository.catalog.listEconomies().find(ec=>ec.id===id).name).join(' × ');
  const indicator=researchRepository.catalog.indicatorMap()[entry.indicator];
  const label=`${names} · ${indicator.shortName} · ${COMPARISON_DATA_MODES[dataMode]} · ${comparisonYearModeLabel(yearMode,manualYear)} · ${viewMode==='table'?'表格':'圖表'}`;
  return {id:entry.id,label,ids:[...entry.ids],indicator:entry.indicator,yearMode,dataMode,manualYear,viewMode};
}

function comparisonSetKey(entry) {
  return JSON.stringify([entry.ids,entry.indicator,entry.dataMode,entry.yearMode,
    entry.yearMode === 'manual' ? entry.manualYear : null,entry.viewMode]);
}

export { SAVED_COMPARISON_LIMIT, comparisonSetKey, normalizeSavedComparison, parseComparisonManualYear };
