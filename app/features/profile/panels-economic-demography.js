import { workspaceTeaching } from "../../services/data-access.js";
import { researchRepository } from "../../../data/repository.js";
import { renderTrendLineSvg } from "../../components/charts.js";
import { renderClaimBadge } from "../../components/common.js";
import { actionAttr } from "../../core/action-markup.js";
import { escapeHtml, formatMetricValue } from "../../core/format.js";
import { state } from "../../core/state.js";

/* M02 illustrative profile panels only; called through the teaching-mode profile gate. */
function renderProfileEconomicDemography(ec, activeModMeta, trendInd, trendSeries) {
  return `            ${activeModMeta.id === 'D06' || activeModMeta.id === 'D01' ? `
              <div class="rounded-xl border border-[var(--border)] bg-[var(--background)] p-4 space-y-4">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <div class="flex flex-wrap items-center gap-2">
                    <label for="profile-trend-select" class="text-xs font-semibold text-[var(--foreground)]">趨勢圖指標：</label>
                    <select id="profile-trend-select" class="px-2.5 py-1 rounded border border-[var(--border)] bg-[var(--card)] text-xs text-[var(--foreground)]">
                      ${Object.values(researchRepository.catalog.indicatorMap()).map(ind => `<option value="${ind.id}" ${ind.id === trendInd.id ? 'selected' : ''}>${escapeHtml(ind.name)}</option>`).join('')}
                    </select>
                  </div>
                  <div class="flex items-center gap-2">
                    <button type="button" ${actionAttr(["inspectIndicator",trendInd.id,ec.id])} class="text-xs text-[var(--link)] hover:underline cursor-pointer">口徑與來源</button>
                    <button type="button" id="toggle-profile-table-btn" class="px-2.5 py-1 rounded border border-[var(--border)] bg-[var(--card)] text-xs hover:bg-[var(--secondary)] cursor-pointer">
                      ${state.profileChartTableMode ? '切換回圖表' : '切換數據表（替代閱讀）'}
                    </button>
                  </div>
                </div>

                <div class="text-xs text-[var(--muted-foreground)]">
                  單位：${escapeHtml(trendInd.unit)} · ${escapeHtml(trendInd.priceBasis)} · 期間：2019–2024 · 狀態：<span class="font-semibold text-[var(--warning)]">原型示範數據 (illustrative)</span>
                </div>

                ${state.profileChartTableMode ? `
                  <div class="overflow-x-auto">
                    <table class="w-full text-xs text-left border-collapse">
                      <thead>
                        <tr class="border-b border-[var(--border)] text-[var(--muted-foreground)]">
                          <th class="py-2 pr-3">年份</th>
                          <th class="py-2 px-3">數值 (${escapeHtml(trendInd.unit)})</th>
                          <th class="py-2 pl-3">狀態與備註</th>
                        </tr>
                      </thead>
                      <tbody class="divide-y divide-[var(--border)]">
                        ${researchRepository.catalog.teachingYears().map(yr => {
                          const v = ec.observations[trendInd.id][yr];
                          const reason = ec.missingReasons[`${trendInd.id}:${yr}`];
                          return `
                            <tr>
                              <td class="py-2 pr-3 font-mono">${yr}</td>
                              <td class="py-2 px-3 font-semibold tabular-nums ${v !== null && v < 0 ? 'text-[var(--error)]' : ''}">${escapeHtml(formatMetricValue(v, trendInd))}</td>
                              <td class="py-2 pl-3 text-[var(--muted-foreground)]">${v === null ? escapeHtml(reason || '資料缺失') : '示範數據 (illustrative)'}</td>
                            </tr>
                          `;
                        }).join('')}
                      </tbody>
                    </table>
                  </div>
                ` : renderTrendLineSvg(trendSeries, trendInd)}

                <!-- Sector Mix Stacked Bar (C09) -->
                <div class="pt-3 border-t border-[var(--border)] space-y-2">
                  <div class="flex items-center justify-between text-xs">
                    <span class="font-semibold text-[var(--foreground)]">三大產業增加值結構（C09 · 2023 示範）</span>
                    <button type="button" ${actionAttr(["inspectConcept",'gross_vs_value_added'])} class="text-[var(--link)] hover:underline cursor-pointer">甚麼是「增加值」？</button>
                  </div>
                  <div class="w-full h-5 rounded-md overflow-hidden flex border border-[var(--border)]" role="img" aria-label="農業 ${ec.sectorMix.agriculture}%、工業 ${ec.sectorMix.industry}%、服務業 ${ec.sectorMix.services}%">
                    <div style="width:${ec.sectorMix.agriculture}%; background:var(--chart-3);" title="農業 ${ec.sectorMix.agriculture}%"></div>
                    <div style="width:${ec.sectorMix.industry}%; background:var(--chart-2);" title="工業 ${ec.sectorMix.industry}%"></div>
                    <div style="width:${ec.sectorMix.services}%; background:var(--chart-1);" title="服務業 ${ec.sectorMix.services}%"></div>
                  </div>
                  <div class="flex flex-wrap gap-4 text-xs text-[var(--muted-foreground)] tabular-nums">
                    <span><span class="inline-block w-2.5 h-2.5 rounded-sm mr-1" style="background:var(--chart-3)"></span>農業 ${ec.sectorMix.agriculture}%</span>
                    <span><span class="inline-block w-2.5 h-2.5 rounded-sm mr-1" style="background:var(--chart-2)"></span>工業／製造 ${ec.sectorMix.industry}%</span>
                    <span><span class="inline-block w-2.5 h-2.5 rounded-sm mr-1" style="background:var(--chart-1)"></span>服務業 ${ec.sectorMix.services}%</span>
                  </div>
                </div>
              </div>
            ` : ''}

            ${activeModMeta.id === 'D07' ? `
              <!-- Population Age Structure Visual (B06 / X17) -->
              <div class="rounded-xl border border-[var(--border)] bg-[var(--background)] p-4 space-y-3">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <div class="text-xs font-semibold text-[var(--foreground)]">人口年齡分層結構（B06 / X17 · 示範快照 · 參考 S6）</div>
                  <button type="button" ${actionAttr(["setView",'research',{labSubTab:'graph'}])} class="text-xs text-[var(--link)] hover:underline cursor-pointer">查看人口老化跨模組關聯圖 →</button>
                </div>
                <div class="space-y-2">
                  ${ec.ageStructure.map(row => `
                    <div class="grid grid-cols-12 items-center gap-2 text-xs">
                      <div class="col-span-3 sm:col-span-2 text-right text-[var(--muted-foreground)] tabular-nums">${escapeHtml(row.band)}</div>
                      <div class="col-span-7 sm:col-span-8 h-5 bg-[var(--secondary)] rounded overflow-hidden">
                        <div class="h-full rounded" style="width:${Math.min(100, row.pct * 2.6)}%; background:${row.band === '65歲+' ? 'var(--chart-4)' : 'var(--chart-1)'};"></div>
                      </div>
                      <div class="col-span-2 font-semibold tabular-nums text-[var(--foreground)]">${row.pct.toFixed(1)}%</div>
                    </div>
                  `).join('')}
                </div>
                <p class="text-xs text-[var(--muted-foreground)]">註：65 歲以上年齡組以強調色標示；人口推算具多情境假設，須結合生育率、預期壽命及淨移民一併閱讀。</p>
              </div>
            ` : ''}

            ${(activeModMeta.id === 'D06' || activeModMeta.id === 'D07') && workspaceTeaching('INVISIBLE_LABOR_DATA')[ec.id] ? (() => {
              const inv = workspaceTeaching('INVISIBLE_LABOR_DATA')[ec.id];
              return `
                <div class="rounded-xl border border-[var(--border)] bg-[var(--background)] p-4 space-y-3">
                  <div class="flex flex-wrap items-center justify-between gap-2">
                    <div class="flex flex-wrap items-center gap-2">
                      <span class="text-xs font-semibold text-[var(--foreground)]">隱形經濟與微觀勞動（非正規就業・平台零工・無酬照顧）</span>
                      <span class="px-2 py-0.5 rounded bg-[var(--secondary)] text-[11px] font-medium text-[var(--primary)]">GDP 邊界以外的真實民生</span>
                    </div>
                    <div class="flex flex-wrap items-center gap-2 text-xs">
                      <button type="button" ${actionAttr(["setView",'research',{labSubTab:'resident'}])} class="text-[var(--link)] hover:underline cursor-pointer">切換零工／照顧者角色 →</button>
                      <button type="button" ${actionAttr(["setView",'research',{labSubTab:'graph',activeGraphId:'invisible_labor'}])} class="text-[var(--link)] hover:underline cursor-pointer">看因果關聯圖 →</button>
                    </div>
                  </div>
                  <div class="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                    <div class="p-3 rounded-lg border border-[var(--border)] bg-[var(--card)] space-y-1">
                      <div class="flex items-center justify-between gap-1">
                        <span class="font-semibold text-[var(--foreground)]">非正規／非標準勞動</span>
                        ${renderClaimBadge('documented_fact')}
                      </div>
                      <p class="text-[var(--muted-foreground)] leading-relaxed">${escapeHtml(inv.informalStatus)}</p>
                    </div>
                    <div class="p-3 rounded-lg border border-[var(--border)] bg-[var(--card)] space-y-1">
                      <div class="flex items-center justify-between gap-1">
                        <span class="font-semibold text-[var(--foreground)]">平台零工法律定性</span>
                        ${renderClaimBadge('institutional_rule')}
                      </div>
                      <p class="text-[var(--muted-foreground)] leading-relaxed">${escapeHtml(inv.gigRule)}</p>
                    </div>
                    <div class="p-3 rounded-lg border border-[var(--border)] bg-[var(--card)] space-y-1">
                      <div class="flex items-center justify-between gap-1">
                        <span class="font-semibold text-[var(--foreground)]">無酬照顧與時間貧窮</span>
                        ${renderClaimBadge('survey_experience')}
                      </div>
                      <p class="text-[var(--muted-foreground)] leading-relaxed">${escapeHtml(inv.careNote)}</p>
                    </div>
                  </div>
                </div>
              `;
            })() : ''}

            ${(activeModMeta.id === 'D06' || activeModMeta.id === 'D05') && workspaceTeaching('FIRM_ECOLOGY_DATA')[ec.id] ? (() => {
              const fe = workspaceTeaching('FIRM_ECOLOGY_DATA')[ec.id];
              return `
                <div class="rounded-xl border border-[var(--border)] bg-[var(--background)] p-4 space-y-3">
                  <div class="flex flex-wrap items-center justify-between gap-2">
                    <div class="flex flex-wrap items-center gap-2">
                      <span class="text-xs font-semibold text-[var(--foreground)]">企業生態、市場集中度與資本結構</span>
                      <span class="px-2 py-0.5 rounded bg-[var(--secondary)] text-[11px] font-medium text-[var(--primary)]">誰在主導生產與融資？</span>
                    </div>
                    <div class="flex flex-wrap items-center gap-2 text-xs">
                      <button type="button" ${actionAttr(["setView",'research',{labSubTab:'resident',residentRoleId:'founder'}])} class="text-[var(--link)] hover:underline cursor-pointer">切換創業者／中小企主視角 →</button>
                      <button type="button" ${actionAttr(["setView",'research',{labSubTab:'graph',activeGraphId:'firm_ecology'}])} class="text-[var(--link)] hover:underline cursor-pointer">看因果關聯圖 →</button>
                    </div>
                  </div>
                  <div class="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                    <div class="p-3 rounded-lg border border-[var(--border)] bg-[var(--card)] space-y-1">
                      <div class="flex items-center justify-between gap-1">
                        <span class="font-semibold text-[var(--foreground)]">主導企業形態</span>
                        ${renderClaimBadge('documented_fact')}
                      </div>
                      <p class="text-[var(--muted-foreground)] leading-relaxed">${escapeHtml(fe.firmType)}</p>
                    </div>
                    <div class="p-3 rounded-lg border border-[var(--border)] bg-[var(--card)] space-y-1">
                      <div class="flex items-center justify-between gap-1">
                        <span class="font-semibold text-[var(--foreground)]">融資與資本渠道</span>
                        ${renderClaimBadge('supported_mechanism')}
                      </div>
                      <p class="text-[var(--muted-foreground)] leading-relaxed">${escapeHtml(fe.financing)}</p>
                    </div>
                    <div class="p-3 rounded-lg border border-[var(--border)] bg-[var(--card)] space-y-1">
                      <div class="flex items-center justify-between gap-1">
                        <span class="font-semibold text-[var(--foreground)]">反壟斷與破產保護</span>
                        ${renderClaimBadge('institutional_rule')}
                      </div>
                      <p class="text-[var(--muted-foreground)] leading-relaxed">${escapeHtml(fe.competitionRule)}</p>
                    </div>
                  </div>
                </div>
              `;
            })() : ''}

`;
}

export { renderProfileEconomicDemography };
