import { actionAttr } from "../core/action-markup.js";
import { escapeHtml, formatMetricValue } from "../core/format.js";

function comparisonStatusLabel(status){return ({reported:'已公布統計',estimate:'機構估計',forecast:'預測',illustrative:'教學示範',missing:'null 缺失'})[status]||'未確認';}
function comparisonRowSource(r){
  if(r.sourceId&&r.sourceUrl)return `${r.rowOrigin==='explicit_source_null'?'<div>來源明示缺失（非數值觀測）</div>':''}<a class="text-[var(--link)] hover:underline" href="${escapeHtml(r.sourceUrl)}" target="_blank" rel="noopener noreferrer">[${escapeHtml(r.sourceRef||r.sourceId)}] ${escapeHtml(r.sourceOrg||'')} ${escapeHtml(r.seriesCode||'')} ↗</a><div>${escapeHtml(r.sourceVersion||'')} · 發布 ${escapeHtml(r.releaseDate||'')}</div>${r.qualityNotes?.length?`<div>${escapeHtml(r.qualityNotes.join(' · '))}</div>`:''}${r.sourceRightsNote?`<div>${escapeHtml(r.sourceRightsNote)}</div>`:''}${r.primaryCitationId?`<div class="mt-1">[${escapeHtml(r.primaryCitationId)}] ${escapeHtml(r.citationLocator||'')}</div><div>觀測 ID：${escapeHtml(r.observationId||'')} · 擷取 ${escapeHtml(r.retrievedAt||'')}</div>`:''}`;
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

export { comparisonRowSource, comparisonStatusLabel, renderComparisonResultTable };
