import { researchRepository } from "../../../data/repository.js";
import { renderTrendLineSvg } from "../../components/charts.js";
import { escapeHtml, formatMetricValue } from "../../core/format.js";

const trends = {
  gdp_nominal_hkd_q: {
    id: 'official-gdp-nominal-quarterly', rangeId: 'gdp-nominal-quarterly-range',
    title: '香港按當時市價計算的季度名義 GDP（港元）', column: 'GDP（百萬港元）',
    adjustment: 'unadjusted', basis: '單季金額，未經季節性調整或年率化'
  },
  gdp_real_hkd_q: {
    id: 'official-gdp-real-quarterly', rangeId: 'gdp-real-quarterly-range',
    title: '香港季度實質 GDP（以 2024 年環比物量計算）', column: '實質 GDP（百萬港元）',
    adjustment: 'unadjusted', basis: '單季金額，未經季節性調整或年率化',
    note: '1973–1986 年的四季合計與政府公布的年度數值有差異。查閱全年數值時，請使用年度實質 GDP 圖表。'
  },
  gdp_growth_q: {
    id: 'official-gdp-growth-quarterly', rangeId: 'gdp-growth-quarterly-range',
    title: '香港季度實質 GDP 按年增長率', column: '按年增長率',
    adjustment: 'unadjusted', basis: '與上年同季比較，未經季節性調整或年率化',
    note: '政府統計處原表將 1973 年四季的按年增長率列為 N.A.，首個可用數值為 1974 年第一季。'
  },
  gdp_sa_qoq: {
    adjustment: 'adjusted', basis: '與上一季比較，未經年率化',
    id: 'official-gdp-qoq', rangeId: 'gdp-qoq-range',
    title: '香港經季節性調整的實質 GDP 按季變動率', column: '按季變動率'
  },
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

// The chart uses consecutive slots so missing quarters stay visible as gaps.
function trendPoints(economy, indicator, latest) {
  const quarterly = indicator.frequency === '季度';
  const records = researchRepository.evidence.findObservations('reported', economy.id, indicator.id);
  const slots = new Map();
  for (const row of records) {
    if (row.sourceRef !== latest.sourceRef || row.seriesCode !== latest.seriesCode ||
        row.frequency !== indicator.frequency) continue;
    let slot = row.year;
    if (quarterly) {
      const q = ['-01-01','-04-01','-07-01','-10-01'].indexOf(row.periodStart.slice(4));
      if (q < 0 || row.periodStart.slice(0,4) !== String(row.year) ||
          row.periodEnd !== row.year + ['-03-31','-06-30','-09-30','-12-31'][q] ||
          row.seasonalAdjustment !== trends[indicator.id].adjustment || row.annualized !== false) continue;
      slot = row.year * 4 + q;
    } else if (row.periodStart !== row.year + '-01-01' || row.periodEnd !== row.year + '-12-31') continue;
    if (slots.has(slot)) return [];
    slots.set(slot,row);
  }
  if ([...slots.values()].filter(row => Number.isFinite(row.value)).length < 2) return [];
  const start = Math.min(...slots.keys()), end = Math.max(...slots.keys());
  return Array.from({length:end-start+1},(_,i)=>{
    const slot = start+i, row = slots.get(slot);
    const year = quarterly ? Math.floor(slot/4) : slot;
    const label = quarterly ? year + 'Q' + (slot%4+1) : String(year);
    return {year,slot,label,value:row?.value??null,note:row?.qualityNotes.join(' · ')||''};
  });
}

function trendChart(economy, indicator, points) {
  const years = points.map(point => point.slot);
  const labels = indicator.frequency === '季度' ? new Map(points.map(p=>[p.slot,p.label])) : null;
  return renderTrendLineSvg([{economy, colorVar:economy.colorVar, points}], indicator, {years, labels, markPandemic:false});
}

function renderOfficialGDPTrend(economy, latest, mode, indicatorId) {
  if (mode !== 'reported' || latest.sourceId !== 'HK-CSD-GDP') return '';
  const indicator = researchRepository.catalog.getIndicator(indicatorId);
  const points = trendPoints(economy, indicator, latest);
  if (!points.length) return '';
  const quarterly = indicator.frequency === '季度';
  const start = points[0].label, end = points.at(-1).label;
  const recent = quarterly ? '2015Q1' : '2015';
  const {id, rangeId, title, column, basis, note} = trends[indicatorId];
  const range = points[0].year < 2015 && points.at(-1).year >= 2015 ? `
    <label class="flex flex-wrap items-center gap-2 text-sm">${quarterly?"圖表季度":"圖表年份"}
      <select id="${rangeId}" aria-label="${title}圖表期間" class="rounded border border-[var(--border)] bg-[var(--card)] p-2" aria-controls="${id}-chart">
        <option value="${points[0].year}">完整歷史（${start}–${end}）</option>
        <option value="2015">近年（${recent}–${end}）</option>
      </select>
    </label>` : '';

  return `<section class="min-w-0 rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 space-y-3" id="${id}" aria-labelledby="${id}-title">
    <h2 class="font-editorial text-lg font-bold" id="${id}-title">${title}</h2>
    <p class="text-xs text-[var(--muted-foreground)]">${start}–${end}${quarterly?' · '+escapeHtml(basis):' 年'} · ${escapeHtml(indicator.unit)} · <a class="text-[var(--link)]" href="${escapeHtml(latest.sourceLandingUrl||latest.sourceUrl)}" target="_blank" rel="noopener noreferrer">政府統計處表 310-31001</a> · ${escapeHtml(latest.releaseDate)} 版</p>
    ${note ? `<p class="text-sm">${escapeHtml(note)}</p>` : ""}
    ${range}
    <div id="${id}-chart" aria-live="polite">${trendChart(economy, indicator, points)}</div>
    <details>
      <summary class="cursor-pointer text-sm font-semibold">${quarterly?"逐季":"逐年"}數值及修訂標記（${start}–${end}）</summary>
      <table class="w-full mt-2 text-xs sm:text-sm text-left">
        <thead><tr class="border-b border-[var(--border)]"><th class="p-2" scope="col">${quarterly?"季度":"年份"}</th><th class="p-2 text-right" scope="col">${column}</th><th class="p-2" scope="col">原表修訂標記</th></tr></thead>
        <tbody>${points.map(point=>`<tr class="border-b border-[var(--border)]" data-gdp-${quarterly?"quarter":"year"}="${point.label}">
          <th class="p-2" scope="row">${point.label}</th>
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
  const history = trendPoints(economy, indicator, latest);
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
