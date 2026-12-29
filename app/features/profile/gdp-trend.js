import { researchRepository } from "../../../data/repository.js";
import { renderTrendLineSvg } from "../../components/charts.js";
import { escapeHtml, formatMetricValue } from "../../core/format.js";

const trends = {
  gdp_deflator: {
    id: 'official-gdp-deflator', rangeId: 'gdp-deflator-range',
    title: '香港本地生產總值內含平減物價指數（GDP 平減指數）', column: 'GDP 平減指數'
  },
  gdp_deflator_yoy: {
    id: 'official-gdp-deflator-yoy', rangeId: 'gdp-deflator-yoy-range',
    title: '香港 GDP 平減指數按年變動率', column: '按年變動率'
  },
  gdp_growth: {
    id: 'official-gdp-growth', rangeId: 'gdp-growth-range',
    title: '香港實質 GDP 按年增長率', column: '按年增長率'
  },
  gdp_nominal_hkd: {
    id: 'official-gdp-trend', rangeId: 'gdp-nominal-range',
    title: '香港按當時市價計算的 GDP 趨勢', column: 'GDP（百萬港元）'
  },
  gdp_real_hkd: {
    id: 'official-gdp-real', rangeId: 'gdp-real-range',
    title: '香港實質 GDP（以 2024 年環比物量計算）', column: '實質 GDP（百萬港元）'
  },
  gdp_pc_nominal_hkd: {
    id: 'official-gdp-per-capita', rangeId: 'gdp-per-capita-range',
    title: '香港人均名義 GDP（港元）', column: '人均 GDP（港元）'
  },
  gdp_pc_real_hkd: {
    id: 'official-gdp-per-capita-real', rangeId: 'gdp-per-capita-real-range',
    title: '香港人均實質 GDP（以 2024 年環比物量計算）', column: '人均實質 GDP（港元）'
  },
  gdp_pc_growth: {
    id: 'official-gdp-per-capita-growth', rangeId: 'gdp-per-capita-growth-range',
    title: '香港人均實質 GDP 按年增長率', column: '人均實質增長率'
  }
};

function annualPoints(economy, indicator, latest) {
  const records = researchRepository.evidence.findObservations('reported', economy.id, indicator.id)
    .filter(row => row.sourceRef === latest.sourceRef && row.seriesCode === latest.seriesCode &&
      row.periodStart === row.year + '-01-01' && row.periodEnd === row.year + '-12-31');
  const byYear = new Map(records.map(row => [row.year,row]));
  if (byYear.size !== records.length || records.filter(row => Number.isFinite(row.value)).length < 2) return [];
  const start = Math.min(...byYear.keys()), end = Math.max(...byYear.keys());
  const years = Array.from({length:end-start+1},(_,index)=>start+index);
  return years.map(year => {
    const row = byYear.get(year);
    return {year,value:row?.value??null,note:row?.qualityNotes.join(' · ')||''};
  });
}

function trendChart(economy, indicator, points) {
  const years = points.map(point => point.year);
  return renderTrendLineSvg([{economy, colorVar:economy.colorVar, points}], indicator, {years, markPandemic:false});
}

function renderOfficialGDPTrend(economy, latest, mode, indicatorId) {
  if (mode !== 'reported' || latest.sourceId !== 'HK-CSD-GDP') return '';
  const indicator = researchRepository.catalog.getIndicator(indicatorId);
  const points = annualPoints(economy, indicator, latest);
  if (!points.length) return '';
  const start = points[0].year, end = points.at(-1).year;
  const {id, rangeId, title, column} = trends[indicatorId];
  const range = start < 2015 && end >= 2015 ? `
    <label class="flex flex-wrap items-center gap-2 text-sm">圖表年份
      <select id="${rangeId}" aria-label="${title}圖表年份" class="rounded border border-[var(--border)] bg-[var(--card)] p-2" aria-controls="${id}-chart">
        <option value="${start}">完整歷史（${start}–${end}）</option>
        <option value="2015">近年（2015–${end}）</option>
      </select>
    </label>` : '';

  return `<section class="min-w-0 rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 space-y-3" id="${id}" aria-labelledby="${id}-title">
    <h2 class="font-editorial text-lg font-bold" id="${id}-title">${title}</h2>
    <p class="text-xs text-[var(--muted-foreground)]">${start}–${end} 年 · ${escapeHtml(indicator.unit)} · <a class="text-[var(--link)]" href="${escapeHtml(latest.sourceLandingUrl||latest.sourceUrl)}" target="_blank" rel="noopener noreferrer">政府統計處表 310-31001</a> · ${escapeHtml(latest.releaseDate)} 版</p>
    ${range}
    <div id="${id}-chart" aria-live="polite">${trendChart(economy, indicator, points)}</div>
    <details>
      <summary class="cursor-pointer text-sm font-semibold">逐年數值及修訂標記（${start}–${end}）</summary>
      <table class="w-full mt-2 text-xs sm:text-sm text-left">
        <thead><tr class="border-b border-[var(--border)]"><th class="p-2" scope="col">年份</th><th class="p-2 text-right" scope="col">${column}</th><th class="p-2" scope="col">原表修訂標記</th></tr></thead>
        <tbody>${points.map(point=>`<tr class="border-b border-[var(--border)]" data-gdp-year="${point.year}">
          <th class="p-2" scope="row">${point.year}</th>
          <td class="p-2 text-right tabular-nums">${escapeHtml(formatMetricValue(point.value,indicator))}</td>
          <td class="p-2">${escapeHtml(point.note||'未有觀測')}</td>
        </tr>`).join('')}</tbody>
      </table>
    </details>
  </section>`;
}

function bindGDPRange(economyId, indicatorId, rangeId) {
  const range = document.getElementById(rangeId);
  if (!range) return;
  const chart = document.getElementById(range.getAttribute('aria-controls'));
  const economy = researchRepository.catalog.getEconomy(economyId);
  const indicator = researchRepository.catalog.getIndicator(indicatorId);
  const latest = researchRepository.observations.latest(economyId, indicator.id, 'reported');
  const history = annualPoints(economy, indicator, latest);
  range.addEventListener('change', () => {
    const points = history.filter(point => point.year >= Number(range.value));
    chart.innerHTML = trendChart(economy, indicator, points);
  });
}

function bindGDPRanges(economyId) {
  for (const [indicatorId, trend] of Object.entries(trends)) {
    bindGDPRange(economyId, indicatorId, trend.rangeId);
  }
}

export { bindGDPRanges, renderOfficialGDPTrend };
