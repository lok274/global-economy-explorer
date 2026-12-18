import { renderComparisonBarSvg, renderTrendLineSvg } from "../../components/charts.js";
import { openInspector, showToast } from "../../components/common.js";
import { actionAttr } from "../../core/action-markup.js";
import { escapeHtml, formatMetricValue } from "../../core/format.js";
import { render, setView, updateHeaderBadges } from "../../core/router.js";
import { state } from "../../core/state.js";
import { applyManualComparisonYear, comparisonYearEditPending } from "./workspace.js";
import { getCurrentComparison, getEconomyById } from "../../services/comparison.js";
import { SAVED_COMPARISON_LIMIT } from "../../services/saved-comparison.js";
import { INDICATORS, SOURCES } from "../../../data/catalog.js";
import { COMPARISON_DATA_MODES } from "../../../data/comparison-engine.js";
import { CSV_EXPORT_SCHEMA_VERSION, comparisonCsvDocument, downloadCsvFile } from "../../../data/csv-export.js";
import { getEvidencePublication } from "../../../data/evidence-contracts.js";
import { ECONOMIES } from "../../../data/illustrative-profiles.js";
import { isIllustrativeWorkspace, latestObservation, workspaceIndicatorExplanation } from "../../../data/observation-repository.js";

/* M03 quantitative table, controls, exact citations, inspector and CSV export. */
function comparisonStatusLabel(status){return ({reported:'已公布統計',estimate:'機構估計',forecast:'預測',illustrative:'教學示範',missing:'null 缺失'})[status]||'未確認';}
function comparisonExportLabel(result){return ({illustrative:'匯出教學示範 CSV',reported_comparison:'匯出已公布統計比較 CSV',estimate_diagnostic:'匯出機構估計／診斷 CSV',forecast_diagnostic:'匯出預測／診斷 CSV',diagnostic:'匯出資料／缺口診斷 CSV'})[result.exportKind]||'CSV 匯出';}
function comparisonExportNotice(result){return ({illustrative:'獨立教學檔案，禁止當成正式統計。',reported_comparison:'同期間、同契約的已公布統計；禁止加總。',estimate_diagnostic:'只含機構估計或缺值，不是已公布實績。',forecast_diagnostic:'只含預測或缺值，不是已公布實績。',diagnostic:'只作個別資料查閱或缺口診斷，不得冒稱可比實績。'})[result.exportKind]||'未有合法匯出結果。';}
function comparisonRowSource(r){
  if(r.sourceId&&r.sourceUrl)return `${r.rowOrigin==='explicit_source_null'?'<div>來源明示缺失（非數值觀測）</div>':''}<a class="text-[var(--link)] hover:underline" href="${escapeHtml(r.sourceUrl)}" target="_blank" rel="noopener noreferrer">[${escapeHtml(r.sourceRef||r.sourceId)}] ${escapeHtml(r.sourceOrg||'')} ${escapeHtml(r.seriesCode||'')} ↗</a><div>${escapeHtml(r.sourceVersion||'')} · 發布 ${escapeHtml(r.releaseDate||'')}</div>${r.primaryCitationId?`<div class="mt-1">[${escapeHtml(r.primaryCitationId)}] ${escapeHtml(r.citationLocator||'')}</div><div>觀測 ID：${escapeHtml(r.observationId||'')} · 擷取 ${escapeHtml(r.retrievedAt||'')}</div>`:''}`;
  return r.targetSourceId?`<span>候選來源 [${escapeHtml(r.targetSourceId)}] · 非實際觀測來源</span>`:'<span>未有觀測來源</span>';
}
function renderComparisonResultTable(aligned,indicator){
  if(!aligned.rows.length)return '<div class="p-4 text-sm text-[var(--muted-foreground)] border border-[var(--border)] rounded-lg">請先選擇有效的比較對象。</div>';
  return `<div class="overflow-x-auto" role="region" aria-label="逐經濟體比較資料，可水平捲動" tabindex="0">
    <table class="w-full text-xs text-left border-collapse min-w-[850px]" aria-label="逐經濟體觀測與口徑">
      <thead><tr class="border-b border-[var(--border)] text-[var(--muted-foreground)]"><th class="py-2.5 pr-3" scope="col">經濟體／類型</th><th class="py-2.5 px-3" scope="col">觀測期間</th><th class="py-2.5 px-3" scope="col">數值（${escapeHtml(indicator.unit)}）</th><th class="py-2.5 px-3" scope="col">資料狀態</th><th class="py-2.5 px-3" scope="col">來源／版本</th><th class="py-2.5 pl-3" scope="col">口徑與缺失說明</th></tr></thead>
      <tbody class="divide-y divide-[var(--border)]">${aligned.rows.map(r=>`<tr data-comparison-row="${escapeHtml(r.economy.id)}">
        <th scope="row" class="py-3 pr-3 text-left font-normal"><button type="button" ${actionAttr(["openEconomyProfile",r.economy.id])} class="font-semibold text-[var(--link)] hover:underline cursor-pointer">${escapeHtml(r.economy.name)}</button><div class="text-[var(--muted-foreground)]">${escapeHtml(r.economy.entityTypeLabel||r.economy.entityType)}</div></th>
        <td class="py-3 px-3">${escapeHtml(r.periodLabel)}${r.missingReason&&r.latestHint?`<div class="text-[var(--muted-foreground)]">${escapeHtml(r.latestHint)}</div>`:''}</td>
        <td class="py-3 px-3 font-semibold tabular-nums ${r.value!==null&&r.value<0?'text-[var(--error)]':''}" data-comparison-value="${r.value===null?'null':r.value}">${escapeHtml(formatMetricValue(r.value,indicator))}</td>
        <td class="py-3 px-3"><span class="px-2 py-0.5 rounded border border-[var(--border)]">${escapeHtml(comparisonStatusLabel(r.status))}</span></td>
        <td class="py-3 px-3 text-[var(--muted-foreground)]">${comparisonRowSource(r)}</td>
        <td class="py-3 pl-3 text-[var(--muted-foreground)]">${escapeHtml(r.missingReason||[r.scopeKey,r.geographyScope,r.status==='illustrative'?r.economy.fiscalNote:null].filter(Boolean).join('；'))}</td>
        </tr>`).join('')}</tbody>
    </table></div>`;
}

function renderSavedComparisonControls() {
  return `<section class="rounded-lg border border-[var(--border)] bg-[var(--background)] p-3 space-y-3" aria-label="儲存比較組合">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <div><h2 class="text-sm font-semibold">已儲存比較組合（${state.savedComparisons.length} / ${SAVED_COMPARISON_LIMIT}）</h2>
      <p class="text-xs text-[var(--muted-foreground)]">保存經濟體、指標、資料模式、年份及檢視方式；只存於本機瀏覽器。</p></div>
      <button type="button" id="save-comparison-btn" ${actionAttr(["saveCurrentComparisonSet"])} ${state.compareIds.length<2||state.compareIds.length>4?'disabled':''} class="px-3 py-2 rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] text-xs font-semibold cursor-pointer disabled:opacity-50">儲存目前比較組合</button>
    </div>
    ${state.workspaceStorageError?`<p class="text-xs text-[var(--error)]" role="alert">${escapeHtml(state.workspaceStorageError)}</p>`:''}
    ${state.savedComparisons.length?`<ul class="space-y-2">${state.savedComparisons.map(entry=>`<li class="flex flex-wrap items-center justify-between gap-2 p-2 rounded-md border border-[var(--border)] bg-[var(--card)]">
      <span class="text-xs font-medium flex-1 min-w-0 break-words">${escapeHtml(entry.label)}</span>
      <div class="flex gap-2"><button type="button" ${actionAttr(["loadSavedComparisonSet",entry.id])} aria-label="載入 ${escapeHtml(entry.label)}" class="px-3 py-1.5 rounded border border-[var(--border)] text-[var(--link)] text-xs font-semibold cursor-pointer">載入</button>
      <button type="button" ${actionAttr(["deleteSavedComparisonSet",entry.id])} aria-label="刪除 ${escapeHtml(entry.label)}" class="px-3 py-1.5 rounded border border-[var(--border)] text-[var(--error)] text-xs cursor-pointer">刪除</button></div>
    </li>`).join('')}</ul>`:'<p class="text-xs text-[var(--muted-foreground)]">暫未儲存任何比較組合。</p>'}
  </section>`;
}

function exportCompareCsv() {
  if(comparisonYearEditPending()){showToast('請先套用指定年份，再匯出 CSV。');return null;}
  try{
    const aligned=getCurrentComparison();
    if(!aligned.rows.length){showToast('請選擇 2–4 個有效經濟體。');return null;}
    const file=comparisonCsvDocument(aligned,SOURCES,{publication:aligned.dataMode==='illustrative'?undefined:getEvidencePublication()});
    downloadCsvFile(file.csv,file.filename);
    showToast(`已開始下載 ${file.rowCount} 筆（${comparisonExportLabel(aligned)}）；請查看瀏覽器下載紀錄。`);
    return file.csv;
  }catch(error){showToast(error.message||'CSV 無法匯出。');return null;}
}

function toggleCompareEconomy(id) {
  const ec = getEconomyById(id);
  if (!ec) return;
  const idx = state.compareIds.indexOf(id);
  if (idx >= 0) {
    if (state.compareIds.length <= 2 && state.view === 'compare') {
      showToast('並排比較至少需保留 2 個經濟體。');
      return;
    }
    state.compareIds.splice(idx, 1);
    showToast(`已從比較清單移除「${ec.name}」。`);
  } else {
    if (state.compareIds.length >= 4) {
      showToast('一次最多比較 4 個經濟體，請先移除其中一項。');
      return;
    }
    state.compareIds.push(id);
    showToast(`已將「${ec.name}」加入比較（現共 ${state.compareIds.length}/4 個）。`);
  }
  updateHeaderBadges();
  render();
}

function inspectIndicator(indicatorId, economyId = null) {
  const ind = INDICATORS[indicatorId];
  if (!ind) return;
  const src = SOURCES[ind.sourceId];
  const ec = economyId ? getEconomyById(economyId) : null;

  openInspector(
    '指標口徑與來源追溯',
    ind.name,
    `
      <div class="p-3.5 rounded-lg border border-[var(--border)] bg-[var(--secondary)] space-y-2 text-xs">
        <div class="flex flex-wrap items-center gap-2">
          <span class="px-2 py-0.5 rounded font-semibold border border-[var(--border)]">${escapeHtml(COMPARISON_DATA_MODES[state.compareDataMode])}</span>
          <span class="text-[var(--muted-foreground)]">目標官方系列：<code class="text-[var(--code-foreground)]">${escapeHtml(ind.seriesCode)}</code></span>
        </div>
        <p class="text-[var(--muted-foreground)]">候選定義及目標系列不是實際觀測來源。正式觀測須通過契約；示範、估計與預測不混入其他模式。</p>
      </div>

      <dl class="grid grid-cols-2 gap-3 text-xs">
        <div class="p-3 rounded-lg border border-[var(--border)]">
          <dt class="text-[var(--muted-foreground)]">計量單位</dt>
          <dd class="font-semibold mt-0.5 text-[var(--foreground)]">${escapeHtml(ind.unit)}</dd>
        </div>
        <div class="p-3 rounded-lg border border-[var(--border)]">
          <dt class="text-[var(--muted-foreground)]">價格／統計基礎</dt>
          <dd class="font-semibold mt-0.5 text-[var(--foreground)]">${escapeHtml(ind.priceBasis)}</dd>
        </div>
        <div class="p-3 rounded-lg border border-[var(--border)]">
          <dt class="text-[var(--muted-foreground)]">發布頻率</dt>
          <dd class="font-semibold mt-0.5 text-[var(--foreground)]">${escapeHtml(ind.frequency)}</dd>
        </div>
        <div class="p-3 rounded-lg border border-[var(--border)]">
          <dt class="text-[var(--muted-foreground)]">允許負值</dt>
          <dd class="font-semibold mt-0.5 text-[var(--foreground)]">${ind.allowNegative ? '是（負值具實質經濟意義）' : '否（由零基線起計）'}</dd>
        </div>
      </dl>

      <div class="space-y-1.5">
        <h3 class="font-semibold text-[var(--foreground)]">候選指標定義</h3>
        <p class="text-[var(--muted-foreground)]">${escapeHtml(ind.definition)}</p>
      </div>

      <div class="grid gap-3">
        <div class="p-3.5 rounded-lg border border-[var(--border)] bg-[var(--background)]">
          <div class="text-xs font-semibold text-[var(--success)] mb-1">✓ 這些資料可以說明甚麼</div>
          <p class="text-xs text-[var(--foreground)]">${escapeHtml(workspaceIndicatorExplanation(ind,'can'))}</p>
        </div>
        <div class="p-3.5 rounded-lg border border-[var(--border)] bg-[var(--background)]">
          <div class="text-xs font-semibold text-[var(--warning)] mb-1">! 這些資料尚不能說明甚麼</div>
          <p class="text-xs text-[var(--foreground)]">${escapeHtml(workspaceIndicatorExplanation(ind,'cannot'))}</p>
        </div>
      </div>

      ${!isIllustrativeWorkspace()&&ec?renderComparisonResultTable({rows:[latestObservation(ec.id,ind.id,state.compareDataMode)]},ind):''}
      ${ec ? `
        <div class="p-3.5 rounded-lg border border-[var(--border)] space-y-1.5">
          <div class="text-xs font-semibold text-[var(--foreground)]">經濟體口徑備註：${escapeHtml(ec.name)}</div>
          <p class="text-xs text-[var(--muted-foreground)]">${escapeHtml(ec.scopeNote)}</p>
          <p class="text-xs text-[var(--muted-foreground)]">${escapeHtml(ec.fiscalNote)}</p>
        </div>
      ` : ''}

      <div class="p-3.5 rounded-lg border border-[var(--border)] space-y-1.5">
        <div class="text-xs font-semibold text-[var(--foreground)]">目標官方資料來源 [${escapeHtml(src.id)}]</div>
        <div class="text-xs text-[var(--foreground)]">${escapeHtml(src.org)} — ${escapeHtml(src.dataset)}</div>
        <div class="text-xs text-[var(--muted-foreground)]">涵蓋：${escapeHtml(src.scope)} · 更新周期：${escapeHtml(src.cycle)}</div>
        <div class="text-xs text-[var(--link)] break-all pt-1">${escapeHtml(src.url)}</div>
      </div>
    `
  );
}

function renderDataComparison() {
  const indicator = INDICATORS[state.compareIndicator] || INDICATORS.gdp_growth;
  const aligned = getCurrentComparison();
  const trendSeries = aligned.trendSeries;

  return `
        <!-- Economy Picker (2–4 economies) -->
        <section class="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="text-xs font-semibold text-[var(--foreground)]">
              已選取比較對象（${state.compareIds.length} / 4，至少 2 個）
            </div>
            <div class="flex flex-wrap gap-1.5">
              ${ECONOMIES.map(ec => {
                const active = state.compareIds.includes(ec.id);
                return `
                  <button type="button" ${actionAttr(["toggleCompareEconomy",ec.id])} class="px-2.5 py-1 rounded-full border text-xs transition-colors cursor-pointer ${active ? 'pill-active' : 'border-[var(--border)] bg-[var(--background)] text-[var(--foreground)] hover:border-[var(--primary)]'}">
                    ${active ? '✓ ' : '+ '}${escapeHtml(ec.name)}${ec.entityType === 'regional_aggregate' ? ' [聚合]' : ''}
                  </button>
                `;
              }).join('')}
            </div>
          </div>

          ${aligned.overlaps.map(o=>`<div class="p-3 rounded-lg border border-[var(--warning)] bg-[var(--background)] text-xs"><strong class="text-[var(--warning)]">區域聚合與成員重疊：</strong> ${escapeHtml(o.description)}${o.sourceId?' ['+escapeHtml(o.sourceId)+']':''}</div>`).join('')}
        </section>

        <!-- Controls: Indicator, Year Alignment Mode (§6.3), View Mode -->
        <section class="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 sm:p-5 space-y-5">
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div class="space-y-1">
              <label for="compare-data-mode" class="block text-xs font-semibold text-[var(--foreground)]">1. 資料來源類型</label>
              <select id="compare-data-mode" class="w-full px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--background)] text-xs text-[var(--foreground)]">
                ${Object.entries(COMPARISON_DATA_MODES).map(([id,label])=>`<option value="${id}" ${state.compareDataMode===id?'selected':''}>${escapeHtml(label)}</option>`).join('')}
              </select>
              <p class="text-xs text-[var(--muted-foreground)]">正式統計為預設；示範、估計與預測須明示選取。</p>
            </div>
            <div>
              <label for="compare-indicator-select" class="block text-xs font-semibold text-[var(--foreground)] mb-1">2. 選擇指標</label>
              <select id="compare-indicator-select" class="w-full px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--background)] text-xs text-[var(--foreground)]">
                ${Object.values(INDICATORS).map(ind => `<option value="${ind.id}" ${ind.id === indicator.id ? 'selected' : ''}>${escapeHtml(ind.name)} (${escapeHtml(ind.unit)})</option>`).join('')}
              </select>
              <div class="mt-1 text-xs text-[var(--muted-foreground)]">提示：試試切換「基尼系數」觀察缺失年份與共同年份演算法！</div>
            </div>

            <div>
              <label for="compare-year-mode" class="block text-xs font-semibold text-[var(--foreground)] mb-1">3. 期間對齊規則（§6.3）</label>
              <select id="compare-year-mode" class="w-full px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--background)] text-xs text-[var(--foreground)]">
                <option value="common" ${state.compareYearMode === 'common' ? 'selected' : ''}>最近共同相容期間（示範按年份標籤）</option>
                <option value="manual" ${state.compareYearMode === 'manual' ? 'selected' : ''}>指定年份（缺失保留 null）</option>
                <option value="latest" ${state.compareYearMode === 'latest' ? 'selected' : ''}>各自最新（只查閱、不直接比較）</option>
              </select>
              ${state.compareYearMode === 'manual' ? `
                <form id="compare-manual-year-form" class="space-y-1 mt-2">
                  <label for="compare-manual-year" class="text-xs text-[var(--muted-foreground)]">指定年份（1–9999）</label>
                  <div class="flex flex-wrap items-center gap-2">
                    <input id="compare-manual-year" type="number" min="1" max="9999" step="1" required list="compare-year-suggestions" value="${state.compareManualYear}" aria-describedby="compare-year-help compare-year-pending" class="w-24 min-w-0 px-2 py-1.5 rounded border border-[var(--border)] bg-[var(--background)] text-xs">
                    <datalist id="compare-year-suggestions">${aligned.availableYears.slice().reverse().map(y=>`<option value="${y}"></option>`).join('')}</datalist>
                    <button type="submit" class="px-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--secondary)] text-xs font-semibold cursor-pointer">套用年份</button>
                  </div>
                  <p id="compare-year-help" class="text-xs text-[var(--muted-foreground)]">目前比較：${state.compareManualYear} 年。可輸入沒有觀測的年份；缺失保留 null。</p>
                  <p id="compare-year-pending" class="text-xs text-[var(--warning)]" aria-live="polite"></p>
                </form>
              ` : ''}
            </div>

            <div>
              <span class="block text-xs font-semibold text-[var(--foreground)] mb-1">4. 檢視方式與口徑查核</span>
              <div class="flex items-center gap-2">
                <button type="button" ${actionAttr(["setView",'compare',{compareViewMode:'chart'}])} class="flex-1 py-2 px-3 rounded-lg border text-xs font-medium cursor-pointer ${state.compareViewMode === 'chart' ? 'pill-active' : 'border-[var(--border)] bg-[var(--background)]'}">
                  圖表檢視
                </button>
                <button type="button" ${actionAttr(["setView",'compare',{compareViewMode:'table'}])} class="flex-1 py-2 px-3 rounded-lg border text-xs font-medium cursor-pointer ${state.compareViewMode === 'table' ? 'pill-active' : 'border-[var(--border)] bg-[var(--background)]'}">
                  完整數據表
                </button>
              </div>
              <button type="button" ${actionAttr(["inspectIndicator",indicator.id])} class="mt-2 text-xs text-[var(--link)] hover:underline cursor-pointer">
                檢視「${escapeHtml(indicator.shortName)}」完整定義、限制與來源 →
              </button>
            </div>
          </div>

          ${renderSavedComparisonControls()}

          <!-- Single normalized result for UI, CSV and report -->
          <div class="rounded-lg border border-[var(--border)] bg-[var(--secondary)] p-3 space-y-2 text-xs" aria-label="比較判定結果">
            <div class="flex flex-wrap justify-between items-center gap-2">
              <strong data-comparison-status="${aligned.status}">${aligned.status==='aligned'?(aligned.dataMode==='illustrative'?'示範對齊（非正式比較）':'期間及契約相容'):aligned.status==='context_only'?'只作個別資料查閱':aligned.status==='no_data'?'未有可用的共同／指定資料':'比較已暫停'}</strong>
              <span class="px-2 py-0.5 rounded border border-[var(--border)]">${escapeHtml(COMPARISON_DATA_MODES[aligned.dataMode]||'未選擇')}</span>
            </div>
            <p>${escapeHtml(aligned.ruleText)}</p>
            <div class="flex flex-wrap gap-x-4 gap-y-1 text-[var(--muted-foreground)]">
              <span>可用觀測：${aligned.validCount||0} / ${aligned.rows.length}</span><span>共同期間年份標籤：${aligned.commonYears.length?escapeHtml(aligned.commonYears.join('、')):'無'}</span>
              <span>${aligned.rankingAllowed?'排名：僅限本次樣本，數值高低不代表優劣':'正式排名已停用'}</span>
              <span>直接加總：禁止</span>
            </div>
            ${aligned.warnings.length?`<ul class="list-disc pl-5 space-y-1 text-[var(--muted-foreground)]">${aligned.warnings.map(w=>`<li>${escapeHtml(w)}</li>`).join('')}</ul>`:''}
            ${aligned.dataMode!=='illustrative'&&aligned.validCount===0?`<p>本次條件未有可用的正式狀態觀測。系統不會自動將示範數據填入正式比較。</p><button type="button" ${actionAttr(["setView",'compare',{compareDataMode:'illustrative'}])} class="px-3 py-2 rounded-lg border border-[var(--primary)] text-[var(--primary)] font-semibold cursor-pointer">切換至教學示範數據</button>`:''}
            <div class="flex flex-wrap items-center gap-2"><button type="button" ${actionAttr(["exportCompareCsv"])} ${aligned.rows.length?'':'disabled'} class="px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--card)] text-[var(--link)] font-semibold cursor-pointer disabled:opacity-50">${escapeHtml(comparisonExportLabel(aligned))}</button><span class="text-[var(--muted-foreground)]">${aligned.rows.length} 筆 · ${escapeHtml(comparisonExportNotice(aligned))}</span></div><div class="flex flex-wrap gap-x-3 gap-y-1 text-[var(--muted-foreground)]"><span>CSV v${CSV_EXPORT_SCHEMA_VERSION} · 指定與觀測年份分欄；保留原值、引證、缺值與限制。</span><a class="text-[var(--link)] hover:underline" href="https://github.com/lok274/global-economy-explorer/blob/gh-pages/docs/csv-export.md" target="_blank" rel="noopener noreferrer">CSV 匯出規則與欄位字典 ↗</a><a class="text-[var(--link)] hover:underline" href="./wdi-review.html">首批官方統計待覆核資料區 ↗</a></div>
          </div>
          ${state.compareViewMode==='chart'&&aligned.comparisonAllowed?`
            <div class="space-y-2">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <h2 class="font-semibold text-sm">${escapeHtml(indicator.name)} — ${aligned.dataMode==='illustrative'?'教學示範長條圖（不可作正式比較或排名）':'同契約並排比較'}（${escapeHtml(indicator.unit)}）</h2>
                <span class="text-xs text-[var(--muted-foreground)]">零基準 · 依選取順序</span>
              </div>
              ${renderComparisonBarSvg(aligned,indicator)}
            </div>`:''}
          ${aligned.rankingAllowed?`<div class="rounded-lg border border-[var(--border)] p-3 text-xs"><strong>本次樣本數值排序（非全球排名、非優劣評分）</strong><ol class="mt-2 space-y-1">${aligned.rankings.map(r=>`<li>${r.rank}. ${escapeHtml(aligned.rows.find(x=>x.economy.id===r.economyId).economy.name)} · ${escapeHtml(formatMetricValue(r.value,indicator))}</li>`).join('')}</ol></div>`:''}
          ${renderComparisonResultTable(aligned,indicator)}
          ${state.compareViewMode==='chart'&&aligned.trendAllowed?`<div class="pt-5 border-t border-[var(--border)] space-y-2"><h2 class="font-semibold text-sm">教學示範歷年趨勢（年份為未核實標籤）</h2><p class="text-xs text-[var(--muted-foreground)]">${escapeHtml(indicator.priceBasis)}；不將各年示範值當作正式統計，不補缺失年份。</p>${renderTrendLineSvg(trendSeries,indicator)}</div>`:state.compareViewMode==='chart'&&aligned.dataMode!=='illustrative'?`<p class="text-xs text-[var(--muted-foreground)]">正式跨時間趨勢待實際期間及版本序列接入；不混入原型歷年快照。</p>`:''}

          <!-- Indicator Can / Cannot Explain Footer -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4 border-t border-[var(--border)] text-xs">
            <div class="p-3 rounded-lg bg-[var(--background)] border border-[var(--border)]">
              <strong class="text-[var(--success)]">✓ 可說明：</strong>${escapeHtml(workspaceIndicatorExplanation(indicator,'can'))}
            </div>
            <div class="p-3 rounded-lg bg-[var(--background)] border border-[var(--border)]">
              <strong class="text-[var(--warning)]">! 限制與注意：</strong>${escapeHtml(workspaceIndicatorExplanation(indicator,'cannot'))}
            </div>
          </div>
        </section>
      `;
}
function bindCompareEvents(){
  const cmpInd = document.getElementById('compare-indicator-select');
  if (cmpInd) cmpInd.addEventListener('change', e => { state.compareIndicator = e.target.value; render(); });
  const cmpDataMode = document.getElementById('compare-data-mode');
  if(cmpDataMode)cmpDataMode.addEventListener('change',e=>setView('compare',{compareDataMode:e.target.value}));
  const cmpMode = document.getElementById('compare-year-mode');
  if (cmpMode) cmpMode.addEventListener('change', e => { state.compareYearMode = e.target.value; render(); });
  const cmpManYear = document.getElementById('compare-manual-year');
  const cmpYearForm=document.getElementById('compare-manual-year-form');
  if(cmpManYear && cmpYearForm){
    cmpManYear.addEventListener('input',()=>{
      document.getElementById('compare-year-pending').textContent=comparisonYearEditPending()?'年份尚未套用；請按「套用年份」或 Enter。':'';
    });
    cmpYearForm.addEventListener('submit',e=>{e.preventDefault();applyManualComparisonYear(cmpManYear.value);});
  }
}

export { bindCompareEvents, comparisonRowSource, comparisonStatusLabel, exportCompareCsv, inspectIndicator, renderComparisonResultTable, renderDataComparison, toggleCompareEconomy };
