import { researchRepository } from "../../../data/repository.js";
import { renderTrendLineSvg } from "../../components/charts.js";
import { escapeHtml, formatMetricValue } from "../../core/format.js";

function renderOfficialGDPTrend(economy, latest, mode) {
  if (mode !== 'reported' || latest.sourceId !== 'HK-CSD-GDP') return '';
  const indicator = researchRepository.catalog.getIndicator('gdp_nominal_hkd');
  const records = researchRepository.evidence.findObservations(mode, economy.id, indicator.id)
    .filter(row => row.sourceRef === latest.sourceRef && row.seriesCode === latest.seriesCode &&
      row.periodStart === row.year + '-01-01' && row.periodEnd === row.year + '-12-31');
  const byYear = new Map(records.map(row => [row.year,row]));
  if (byYear.size !== records.length || records.filter(row => Number.isFinite(row.value)).length < 2) return '';
  const start = Math.min(...byYear.keys()), end = Math.max(...byYear.keys());
  const years = Array.from({length:end-start+1},(_,index)=>start+index);
  const points = years.map(year => {
    const row = byYear.get(year);
    return {year,value:row?.value??null,note:row?.qualityNotes.join(' · ')||''};
  });

  return `<section class="min-w-0 rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 space-y-3" id="official-gdp-trend" aria-labelledby="official-gdp-trend-title">
    <h2 class="font-editorial text-lg font-bold" id="official-gdp-trend-title">香港按當時市價計算的 GDP 趨勢</h2>
    <p class="text-xs text-[var(--muted-foreground)]">${start}–${end} 年 · ${escapeHtml(indicator.unit)} · <a class="text-[var(--link)]" href="${escapeHtml(latest.sourceLandingUrl||latest.sourceUrl)}" target="_blank" rel="noopener noreferrer">政府統計處表 310-31001</a> · ${escapeHtml(latest.releaseDate)} 版</p>
    ${renderTrendLineSvg([{economy,colorVar:economy.colorVar,points}],indicator,{years,markPandemic:false})}
    <details>
      <summary class="cursor-pointer text-sm font-semibold">逐年數值及修訂標記</summary>
      <table class="w-full mt-2 text-xs sm:text-sm text-left">
        <thead><tr class="border-b border-[var(--border)]"><th class="p-2" scope="col">年份</th><th class="p-2 text-right" scope="col">GDP（${escapeHtml(indicator.unit)}）</th><th class="p-2" scope="col">原表修訂標記</th></tr></thead>
        <tbody>${points.map(point=>`<tr class="border-b border-[var(--border)]" data-gdp-year="${point.year}">
          <th class="p-2" scope="row">${point.year}</th>
          <td class="p-2 text-right tabular-nums">${escapeHtml(formatMetricValue(point.value,indicator))}</td>
          <td class="p-2">${escapeHtml(point.note||'未有觀測')}</td>
        </tr>`).join('')}</tbody>
      </table>
    </details>
  </section>`;
}

export { renderOfficialGDPTrend };
