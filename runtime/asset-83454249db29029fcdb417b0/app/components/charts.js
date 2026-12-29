import { researchRepository } from "../../data/repository.js";
import { escapeHtml, formatMetricValue } from "../core/format.js";

/* Reusable SVG observation charts (null, negative values and status rules unchanged). */
/* SVG Chart 1: Multi-Year Trend Line Chart (Handles negative values & null gaps honestly) */
function renderTrendLineSvg(seriesList, indicator, {years=researchRepository.catalog.teachingYears(),markPandemic=true,labels=null}={}) {
  // seriesList: [{ economy, colorVar, points: [{ year, value }] }]
  const W = labels && years.length > 80 ? 720 : 640, H = 250;
  const label = slot => labels ? escapeHtml(labels.get(slot)) : String(slot);
  const allVals = seriesList.flatMap(s => s.points.map(p => p.value).filter(Number.isFinite));
  if (allVals.length === 0) {
    return `<div class="p-6 text-center text-xs text-[var(--muted-foreground)] border border-dashed border-[var(--border)] rounded-lg">所選組合在此指標沒有可繪製的連續數值（已保留缺失狀態，不繪製空白假線）。</div>`;
  }

  let minV = Math.min(...allVals);
  let maxV = Math.max(...allVals);
  if (!indicator.allowNegative) {
    minV = Math.min(0, minV);
  } else {
    minV = Math.min(0, minV);
    maxV = Math.max(0, maxV);
  }
  const span = (maxV - minV) || 1;
  minV = minV - (minV < 0 ? span * 0.12 : 0);
  maxV = maxV + span * 0.12;
  const totalSpan = (maxV - minV) || 1;

  const pad = { top: 24, right: labels ? 36 : 24, bottom: 36, left: Math.max(Math.abs(minV),Math.abs(maxV))>=1e6?90:58 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;
  const firstYear=years[0],lastYear=years.at(-1);
  const xPos = year => pad.left + ((year-firstYear) / Math.max(1,lastYear-firstYear)) * plotW;
  const yPos = val => pad.top + ((maxV - val) / totalSpan) * plotH;

  // Gridlines (4 steps)
  const ticks = 4;
  let gridHtml = '';
  for (let i = 0; i <= ticks; i++) {
    const val = minV + (totalSpan * i) / ticks;
    const y = yPos(val);
    gridHtml += `
      <line x1="${pad.left}" y1="${y}" x2="${W - pad.right}" y2="${y}" stroke="var(--border)" stroke-dasharray="3,3" stroke-width="1" />
      <text x="${pad.left - 8}" y="${y + 4}" text-anchor="end" font-size="12" fill="var(--muted-foreground)" class="tabular-nums">${formatMetricValue(val, { ...indicator, decimals: Math.abs(totalSpan) < 15 ? 1 : 0 })}</text>
    `;
  }

  // Zero reference line when negative values exist
  let zeroLineHtml = '';
  if (minV < 0 && maxV > 0) {
    const y0 = yPos(0);
    zeroLineHtml = `<line x1="${pad.left}" y1="${y0}" x2="${W - pad.right}" y2="${y0}" stroke="var(--foreground)" stroke-opacity="0.55" stroke-width="1.5" />`;
  }

  // Event annotation marker for 2020 COVID shock (time reference per agent.md §4)
  const x2020 = xPos(2020);
  const eventMarker = markPandemic&&years.includes(2020)?`
    <line x1="${x2020}" y1="${pad.top}" x2="${x2020}" y2="${H - pad.bottom}" stroke="var(--muted-foreground)" stroke-opacity="0.35" stroke-dasharray="4,3" />
    <text x="${x2020 + 4}" y="${pad.top + 12}" font-size="12" fill="var(--muted-foreground)">2020 疫情衝擊（時間對照）</text>
  `:'';

  // Keep every observation. Only thin axis labels when the years would overlap.
  const labelYears = labels ? years.filter(slot =>
    slot === firstYear || slot === lastYear ||
    (slot % (years.length > 80 ? 20 : 8) === 0 &&
      xPos(slot)-pad.left >= 64 && W-pad.right-xPos(slot) >= 64)) : years.length <= 12 ? years : years.filter(year =>
    year === firstYear || year === lastYear ||
    (year % 10 === 0 && xPos(year) - pad.left >= 40 && W - pad.right - xPos(year) >= 40));
  const xLabels = labelYears.map(yr => `
    <text x="${xPos(yr)}" y="${H - 12}" text-anchor="middle" font-size="12" fill="var(--muted-foreground)" class="tabular-nums">${label(yr)}</text>
  `).join('');

  // Line paths (break path on null so missing years are NEVER bridged dishonestly!)
  const dashStyles = ['', '6,3', '2,2', '9,3,2,3'];
  const linesHtml = seriesList.map((s, sIdx) => {
    const strokeDash = dashStyles[sIdx % dashStyles.length];
    let segs = [];
    let current = [];
    s.points.forEach(p => {
      if (!Number.isFinite(p.value)) {
        if (current.length) { segs.push(current); current = []; }
      } else {
        current.push({ ...p, x: xPos(p.slot ?? p.year), y: yPos(p.value) });
      }
    });
    if (current.length) segs.push(current);

    const pathD = segs.map(seg =>
      seg.map((pt, j) => `${j === 0 ? 'M' : 'L'}${pt.x.toFixed(1)},${pt.y.toFixed(1)}`).join(' ')
    ).join(' ');

    const dots = segs.flat().map(pt => `
      <circle cx="${pt.x.toFixed(1)}" cy="${pt.y.toFixed(1)}" r="${labels && years.length>80 ? 2 : 4}" fill="var(${s.colorVar})" stroke="var(--card)" stroke-width="1.5">
        <title>${escapeHtml(s.economy.name)} ${labels ? label(pt.slot) : pt.year+" 年"}：${formatMetricValue(pt.value, indicator)}${indicator.unit === '%' ? '' : ' (' + escapeHtml(indicator.unit) + ')'}${pt.note?' · '+escapeHtml(pt.note):''}</title>
      </circle>
    `).join('');

    return `
      ${pathD ? `<path d="${pathD}" fill="none" stroke="var(${s.colorVar})" stroke-width="2.5" ${strokeDash ? `stroke-dasharray="${strokeDash}"` : ''} />` : ''}
      ${dots}
    `;
  }).join('');

  return `
    <div class="w-full overflow-x-auto">
      <svg viewBox="0 0 ${W} ${H}" class="w-full min-w-[460px] h-auto" role="img" aria-label="${escapeHtml(indicator.name)} ${label(firstYear)}至${label(lastYear)}${labels?"":"年"}趨勢折線圖">
        ${gridHtml}
        ${zeroLineHtml}
        ${eventMarker}
        ${xLabels}
        ${linesHtml}
      </svg>
    </div>
    <div class="flex flex-wrap items-center gap-4 pt-2 text-xs text-[var(--muted-foreground)]">
      ${seriesList.map((s, idx) => `
        <span class="inline-flex items-center gap-1.5">
          <svg width="20" height="10" aria-hidden="true">
            <line x1="0" y1="5" x2="20" y2="5" stroke="var(${s.colorVar})" stroke-width="2.5" ${dashStyles[idx % dashStyles.length] ? `stroke-dasharray="${dashStyles[idx % dashStyles.length]}"` : ''} />
          </svg>
          <span class="text-[var(--foreground)] font-medium">${escapeHtml(s.economy.name)}</span>
        </span>
      `).join('')}
      <span class="ml-auto text-xs text-[var(--muted-foreground)]">線型＋色彩雙重區分 · 缺失年份自動斷開不補線</span>
    </div>
  `;
}

/* SVG Chart 2: Horizontal Comparison Bar Chart (Zero-based consistent axis, handles negatives + null cleanly) */
function renderComparisonBarSvg(aligned, indicator) {
  const rows = aligned.rows;
  if(!aligned.comparisonAllowed)return '<div class="p-4 rounded-lg border border-dashed border-[var(--border)] text-sm text-[var(--muted-foreground)]">目前不符合直接長條比較條件，請查看下方逐列資料及缺失原因。</div>';
  const validVals = rows.map(r => r.value).filter(Number.isFinite);
  if (validVals.length === 0) {
    return `<div class="p-6 text-center text-sm text-[var(--muted-foreground)] border border-dashed border-[var(--border)] rounded-lg">目前模式及所選經濟體在此指標沒有可繪製的數值（請查看下方缺失說明或切換「各自最新資料」模式）。</div>`;
  }

  const W = 640;
  const rowH = 48;
  const pad = { top: 22, right: 110, bottom: 28, left: 132 };
  const H = pad.top + pad.bottom + rows.length * rowH;
  const plotW = W - pad.left - pad.right;

  const minVal = Math.min(0, ...validVals);
  const maxVal = Math.max(0, ...validVals);
  const span = (maxVal - minVal) || 1;
  const paddedMin = minVal < 0 ? minVal - span * 0.08 : 0;
  const paddedMax = maxVal > 0 ? maxVal + span * 0.1 : span * 0.1;
  const totalSpan = (paddedMax - paddedMin) || 1;

  const xOf = v => pad.left + ((v - paddedMin) / totalSpan) * plotW;
  const xZero = xOf(0);

  const barsHtml = rows.map((row, i) => {
    const y = pad.top + i * rowH;
    const labelText = `${row.economy.name}${row.year ? ` (${row.year})` : ''}`;

    if (row.value === null) {
      return `
        <text x="${pad.left - 10}" y="${y + 24}" text-anchor="end" font-size="12" fill="var(--foreground)" font-weight="500">${escapeHtml(row.economy.name)}</text>
        <rect x="${pad.left}" y="${y + 8}" width="${plotW}" height="24" rx="4" fill="var(--secondary)" stroke="var(--border)" stroke-dasharray="4,3" />
        <text x="${pad.left + 12}" y="${y + 24}" font-size="12" fill="var(--muted-foreground)">缺失 (null) — ${escapeHtml(row.latestHint || '無該期可比數據')}</text>
      `;
    }

    const xVal = xOf(row.value);
    const barX = Math.min(xZero, xVal);
    const barW = Math.abs(xVal - xZero); // zero has no false bar width
    const valTextX = row.value >= 0 ? xVal + 8 : xVal - 8;
    const anchor = row.value >= 0 ? 'start' : 'end';

    return `
      <text x="${pad.left - 10}" y="${y + 24}" text-anchor="end" font-size="12" fill="var(--foreground)" font-weight="500">${escapeHtml(labelText)}</text>
      <rect x="${barX.toFixed(1)}" y="${y + 8}" width="${barW.toFixed(1)}" height="24" rx="4" fill="var(${row.economy.colorVar})">
        <title>${escapeHtml(row.economy.name)} (${row.year}): ${formatMetricValue(row.value, indicator)} ${indicator.unit}</title>
      </rect>
      <text x="${valTextX.toFixed(1)}" y="${y + 24}" text-anchor="${anchor}" font-size="12" font-weight="600" fill="var(--foreground)" class="tabular-nums">
        ${escapeHtml(formatMetricValue(row.value, indicator))}
      </text>
    `;
  }).join('');

  return `
    <div class="w-full overflow-x-auto">
      <svg viewBox="0 0 ${W} ${H}" class="w-full min-w-[480px] h-auto" role="img" aria-label="${escapeHtml(indicator.name)} ${aligned.dataMode==='illustrative'?'教學示範，非正式排名':'跨經濟體並排長條圖'}">
        <line x1="${xZero.toFixed(1)}" y1="${pad.top - 6}" x2="${xZero.toFixed(1)}" y2="${H - pad.bottom + 4}" stroke="var(--foreground)" stroke-opacity="0.45" stroke-width="1.5" />
        <text x="${xZero.toFixed(1)}" y="${H - 8}" text-anchor="middle" font-size="12" fill="var(--muted-foreground)">0</text>
        ${barsHtml}
      </svg>
    </div>
  `;
}

export { renderComparisonBarSvg, renderTrendLineSvg };
