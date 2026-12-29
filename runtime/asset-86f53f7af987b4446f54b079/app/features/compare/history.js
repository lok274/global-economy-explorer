import { workspaceTeaching, workspaceTeachingItem } from "../../services/data-access.js";
import { researchRepository } from "../../../data/repository.js";
import { renderClaimBadge, showToast } from "../../components/common.js";
import { actionAttr } from "../../core/action-markup.js";
import { escapeHtml } from "../../core/format.js";
import { render, setView } from "../../core/router.js";
import { state, updateState } from "../../core/state.js";
import { getEconomyById } from "../../services/comparison.js";

/* M10 timeline and network layers. */
function toggleTimelineEconomy(id) {
  const ec = getEconomyById(id);
  if(!ec)return false;
  const idx = state.timelineIds.indexOf(id);
  if (idx >= 0) {
    if (state.timelineIds.length <= 2) {
      showToast('並排歷史時間軸至少需保留 2 個經濟體。');
      return;
    }
    if(!updateState({timelineIds:state.timelineIds.filter((_,i)=>i!==idx)},'history/remove'))return false;
    showToast(`已從時間軸移除「${ec.name}」。`);
  } else {
    if (state.timelineIds.length >= 4) {
      showToast('並排時間軸一次最多顯示 4 個經濟體，請先取消其中一項。');
      return;
    }
    if(!updateState({timelineIds:[...state.timelineIds,id]},'history/add'))return false;
    showToast(`已加入「${ec.name}」至歷史時間軸（${state.timelineIds.length}/4）。`);
  }
  render();
}

function syncTimelineFromDataCompare() {
  if (state.compareIds.length >= 2 && state.compareIds.length <= 4) {
    if(!updateState({timelineIds:[...state.compareIds]},'history/timelineIds'))return false;
    showToast('已同步 M03 數據比較的所選經濟體至 M10 歷史時間軸。');
    render();
  }
}

function applyTimelinePreset(ids) {
  if(!updateState({timelineIds:[...ids]},'history/timelineIds'))return false;
  showToast('已套用歷史對照組合。');
  render();
}

function openTimelineWith(economyId) {
  const timelineIds=state.timelineIds.includes(economyId)?state.timelineIds:[economyId,...state.timelineIds.slice(0,3)];
  return setView('compare',{compareSubTab:'timeline',timelineIds});
}

function renderHistoryComparison() {
  return `
        <!-- M10 Side-by-Side Historical Timeline (agent.md §5 M10 / §13 Phase 2 / A04 / X05–X08) -->
        <section class="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 sm:p-5 space-y-5">
          <div class="flex flex-wrap items-start justify-between gap-3">
            <div class="space-y-1 max-w-3xl">
              <div class="flex flex-wrap items-center gap-2">
                <h2 class="font-editorial text-lg sm:text-xl font-bold text-[var(--foreground)]">${state.timelineViewMode === 'network' ? '全球關係網絡圖層（M10 · Phase 3）' : '並排歷史時間軸（M10 · A04 / X05–X08）'}</h2>
                <span class="px-2 py-0.5 rounded bg-[var(--secondary)] border border-[var(--border)] text-xs font-medium text-[var(--primary)]">Phase 2 核心模組</span>
              </div>
              <p class="text-xs text-[var(--muted-foreground)]">
                同步對照 2–4 個經濟體在不同歷史時期的制度轉折、產業貿易、社會福利與外部衝擊；每個歷史節點均連結對應檔案模組、概念百科或主題故事。
              </p>
            </div>
            <div class="flex flex-wrap items-center gap-2 shrink-0">
              <div class="inline-flex rounded-lg border border-[var(--border)] bg-[var(--background)] p-1 text-xs">
                <button type="button" ${actionAttr(["patchUiState","timelineViewMode",'timeline'],["render"])} class="px-2.5 py-1 rounded-md font-medium cursor-pointer ${state.timelineViewMode !== 'network' ? 'pill-active' : 'text-[var(--muted-foreground)]'}">
                  並排歷史時間軸
                </button>
                <button type="button" ${actionAttr(["patchUiState","timelineViewMode",'network'],["render"])} class="px-2.5 py-1 rounded-md font-medium cursor-pointer ${state.timelineViewMode === 'network' ? 'pill-active' : 'text-[var(--muted-foreground)]'}">
                  全球關係網絡（4 圖層）
                </button>
              </div>
              ${state.timelineViewMode !== 'network' ? `
                <button type="button" ${actionAttr(["syncTimelineFromDataCompare"])} class="px-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--background)] hover:border-[var(--primary)] text-xs font-medium cursor-pointer">
                  ⇄ 同步 M03 比較對象
                </button>
              ` : ''}
            </div>
          </div>

          ${state.timelineViewMode === 'network' ? (() => {
            const activeLayer = workspaceTeachingItem('GLOBAL_NETWORK_LAYERS',state.networkLayerId) || workspaceTeaching('GLOBAL_NETWORK_LAYERS')[0];
            return `
              <div class="space-y-4">
                <div class="flex flex-wrap items-center justify-between gap-2 p-3.5 rounded-xl border border-[var(--border)] bg-[var(--background)]">
                  <div class="flex flex-wrap gap-1.5">
                    ${workspaceTeaching('GLOBAL_NETWORK_LAYERS').map(ly => `
                      <button type="button" ${actionAttr(["patchUiState","networkLayerId",ly.id],["render"])} class="px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer ${ly.id === activeLayer.id ? 'pill-active' : 'border-[var(--border)] bg-[var(--card)] hover:border-[var(--primary)]'}">
                        ${escapeHtml(ly.name)}
                      </button>
                    `).join('')}
                  </div>
                  <span class="text-xs font-mono text-[var(--muted-foreground)]">${escapeHtml(activeLayer.source)}</span>
                </div>

                <p class="text-xs text-[var(--muted-foreground)] px-1">${escapeHtml(activeLayer.desc)}</p>

                <!-- Interactive SVG World Relationship Network -->
                <div class="rounded-xl border border-[var(--border)] bg-[var(--background)] p-3 overflow-x-auto">
                  <svg viewBox="0 0 960 390" class="w-full min-w-[600px] h-auto" role="img" aria-label="${escapeHtml(activeLayer.name)} 全球關係網絡圖">
                    <defs>
                      <marker id="net-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                        <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--primary)" />
                      </marker>
                    </defs>
                    ${activeLayer.links.map(lk => {
                      const e1 = getEconomyById(lk.from);
                      const e2 = getEconomyById(lk.to);
                      if (!e1 || !e2) return '';
                      const mx = (e1.mapPos.x + e2.mapPos.x) / 2;
                      const my = (e1.mapPos.y + e2.mapPos.y) / 2 - 14;
                      return `
                        <g>
                          <path d="M${e1.mapPos.x},${e1.mapPos.y} Q${mx},${my} ${e2.mapPos.x},${e2.mapPos.y}" fill="none" stroke="var(--primary)" stroke-opacity="0.72" stroke-width="2" ${lk.type === 'association' ? 'stroke-dasharray="4,3"' : ''} marker-end="url(#net-arrow)" />
                        </g>
                      `;
                    }).join('')}
                    ${researchRepository.catalog.listEconomies().map(ec => {
                      const involved = activeLayer.links.some(l => l.from === ec.id || l.to === ec.id);
                      return `
                        <g class="map-pin" opacity="${involved ? 1 : 0.35}" tabindex="0" role="button" aria-label="開啟${escapeHtml(ec.name)}檔案" ${actionAttr(["openEconomyProfile",ec.id,'D11'])} data-action-keyboard="true">
                          <circle cx="${ec.mapPos.x}" cy="${ec.mapPos.y}" r="${involved ? 7.5 : 5.5}" fill="var(${ec.colorVar})" stroke="var(--background)" stroke-width="2" />
                          <text x="${ec.mapPos.x + 10}" y="${ec.mapPos.y + 4}" font-size="12" font-weight="${involved ? '700' : '400'}" fill="var(--foreground)">${escapeHtml(ec.name)}</text>
                        </g>
                      `;
                    }).join('')}
                  </svg>
                </div>

                <!-- Relationship Cards -->
                <div class="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  ${activeLayer.links.map(lk => {
                    const e1 = getEconomyById(lk.from);
                    const e2 = getEconomyById(lk.to);
                    return `
                      <div class="p-3.5 rounded-lg border border-[var(--border)] bg-[var(--background)] space-y-1.5">
                        <div class="flex flex-wrap items-center justify-between gap-2">
                          <div class="font-semibold text-sm text-[var(--foreground)]">
                            ${escapeHtml(e1 ? e1.name : lk.from)} → ${escapeHtml(e2 ? e2.name : lk.to)}
                          </div>
                          ${renderClaimBadge(lk.type)}
                        </div>
                        <div class="font-medium text-[var(--primary)]">${escapeHtml(lk.label)}</div>
                        <p class="text-[var(--muted-foreground)] leading-relaxed">${escapeHtml(lk.note)}</p>
                        <div class="flex gap-3 pt-1">
                          <button type="button" ${actionAttr(["openEconomyProfile",lk.from,'D11'])} class="text-[var(--link)] hover:underline cursor-pointer">看 ${escapeHtml(e1 ? e1.name : lk.from)} D11 →</button>
                          <button type="button" ${actionAttr(["openEconomyProfile",lk.to,'D11'])} class="text-[var(--link)] hover:underline cursor-pointer">看 ${escapeHtml(e2 ? e2.name : lk.to)} D11 →</button>
                        </div>
                      </div>
                    `;
                  }).join('')}
                </div>
              </div>
            `;
          })() : `
          <!-- Economy Picker & Presets -->
          <div class="space-y-3 p-3.5 rounded-xl border border-[var(--border)] bg-[var(--background)]">
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span class="font-semibold text-[var(--foreground)]">選擇並排對照經濟體（${state.timelineIds.length} / 4，至少 2 個）</span>
              <div class="flex flex-wrap items-center gap-1.5">
                <span class="text-[var(--muted-foreground)]">快速對照組合：</span>
                <button type="button" ${actionAttr(["applyTimelinePreset",['HKG','SGP','JPN','CHN']])} class="px-2.5 py-1 rounded border border-[var(--border)] bg-[var(--card)] hover:border-[var(--primary)] cursor-pointer">★ 東亞四地轉型</button>
                <button type="button" ${actionAttr(["applyTimelinePreset",['USA','DEU','BRA','ZAF']])} class="px-2.5 py-1 rounded border border-[var(--border)] bg-[var(--card)] hover:border-[var(--primary)] cursor-pointer">★ 跨洲憲制與分配</button>
                <button type="button" ${actionAttr(["applyTimelinePreset",['IND','IDN','MEX','SAU']])} class="px-2.5 py-1 rounded border border-[var(--border)] bg-[var(--card)] hover:border-[var(--primary)] cursor-pointer">★ 新興工業與資源轉型</button>
              </div>
            </div>
            <div class="flex flex-wrap gap-1.5">
              ${researchRepository.catalog.listEconomies().map(ec => {
                const active = state.timelineIds.includes(ec.id);
                return `
                  <button type="button" ${actionAttr(["toggleTimelineEconomy",ec.id])} class="px-2.5 py-1 rounded-full border text-xs transition-colors cursor-pointer ${active ? 'pill-active' : 'border-[var(--border)] bg-[var(--card)] text-[var(--foreground)] hover:border-[var(--primary)]'}">
                    ${active ? '✓ ' : '+ '}${escapeHtml(ec.name)}
                  </button>
                `;
              }).join('')}
            </div>

            <!-- Era & Category Filters -->
            <div class="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-[var(--border)] text-xs">
              <div class="flex flex-wrap items-center gap-1.5">
                <span class="font-semibold text-[var(--muted-foreground)] mr-1">時期篩選：</span>
                <button type="button" ${actionAttr(["patchUiState","timelineEra",'all'],["render"])} class="px-2.5 py-1 rounded-md border cursor-pointer ${state.timelineEra === 'all' ? 'pill-active' : 'border-[var(--border)] bg-[var(--card)]'}">全部時期</button>
                ${workspaceTeaching('HISTORY_TIMELINE_ERAS').map(er => `
                  <button type="button" ${actionAttr(["patchUiState","timelineEra",er.id],["render"])} class="px-2.5 py-1 rounded-md border cursor-pointer ${state.timelineEra === er.id ? 'pill-active' : 'border-[var(--border)] bg-[var(--card)]'}">
                    ${escapeHtml(er.label.split('：')[0])}
                  </button>
                `).join('')}
              </div>
              <div class="flex flex-wrap items-center gap-1.5">
                <span class="font-semibold text-[var(--muted-foreground)] mr-1">事件類型：</span>
                ${['all', '制度轉折', '產業貿易', '社會福利', '外部衝擊'].map(cat => `
                  <button type="button" ${actionAttr(["patchUiState","timelineCategory",cat],["render"])} class="px-2.5 py-1 rounded-md border cursor-pointer ${state.timelineCategory === cat ? 'pill-active' : 'border-[var(--border)] bg-[var(--card)]'}">
                    ${cat === 'all' ? '全部類型' : escapeHtml(cat)}
                  </button>
                `).join('')}
              </div>
            </div>
          </div>

          <!-- Era-by-Era Synchronized Side-by-Side Columns -->
          <div class="space-y-5">
            ${workspaceTeaching('HISTORY_TIMELINE_ERAS').filter(er => state.timelineEra === 'all' || state.timelineEra === er.id).map(er => {
              const tlColsClass = state.timelineIds.length === 2 ? 'md:grid-cols-2' : state.timelineIds.length === 3 ? 'md:grid-cols-3' : 'md:grid-cols-2 xl:grid-cols-4';
              return `
                <div class="rounded-xl border border-[var(--border)] bg-[var(--background)] p-4 space-y-3">
                  <div class="flex items-center justify-between gap-2 pb-2 border-b border-[var(--border)]">
                    <h3 class="font-editorial text-base font-bold text-[var(--foreground)]">${escapeHtml(er.label)}</h3>
                    <span class="text-xs font-mono text-[var(--muted-foreground)]">${state.timelineIds.length} 地同步對照</span>
                  </div>
                  <div class="grid grid-cols-1 ${tlColsClass} gap-3">
                    ${state.timelineIds.map(eid => {
                      const ec = getEconomyById(eid);
                      const evs = (workspaceTeaching('HISTORY_TIMELINES')[eid] || []).filter(ev =>
                        ev.era === er.id && (state.timelineCategory === 'all' || ev.category === state.timelineCategory)
                      );
                      return `
                        <div class="rounded-lg border border-[var(--border)] bg-[var(--card)] p-3.5 space-y-2.5">
                          <div class="flex items-center justify-between gap-2 pb-1.5 border-b border-[var(--border)]">
                            <button type="button" ${actionAttr(["openEconomyProfile",eid,'D03'])} class="font-editorial font-bold text-sm text-[var(--link)] hover:underline cursor-pointer">
                              ${escapeHtml(ec ? ec.name : eid)}
                            </button>
                            <span class="text-xs text-[var(--muted-foreground)] font-mono">${escapeHtml(eid)}</span>
                          </div>
                          ${evs.length === 0 ? `
                            <div class="py-4 text-xs text-[var(--muted-foreground)] text-center border border-dashed border-[var(--border)] rounded">
                              此時期在目前類型篩選下無重點紀錄。
                            </div>
                          ` : evs.map(ev => `
                            <div class="space-y-1.5 text-xs">
                              <div class="flex flex-wrap items-center justify-between gap-1">
                                <span class="px-2 py-0.5 rounded bg-[var(--primary)] text-[var(--primary-foreground)] font-mono font-semibold">${escapeHtml(ev.year)}</span>
                                <span class="px-2 py-0.5 rounded bg-[var(--secondary)] text-[var(--foreground)] font-medium">${escapeHtml(ev.category)}</span>
                              </div>
                              <div class="font-semibold text-sm text-[var(--foreground)] leading-snug">${escapeHtml(ev.title)}</div>
                              <div>${renderClaimBadge(ev.claimType)}</div>
                              <p class="text-[var(--muted-foreground)] leading-relaxed">${escapeHtml(ev.summary)}</p>
                              <div class="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-[var(--border)]/60">
                                <span class="font-mono text-[var(--muted-foreground)]">[${escapeHtml(ev.source)}]</span>
                                <div class="flex flex-wrap gap-2">
                                  <button type="button" ${actionAttr(["openEconomyProfile",eid,ev.module || 'D03'])} class="text-[var(--link)] hover:underline cursor-pointer">看 ${escapeHtml(ev.module || 'D03')} →</button>
                                  ${ev.relatedConceptId ? `<button type="button" ${actionAttr(["inspectConcept",ev.relatedConceptId])} class="text-[var(--primary)] hover:underline cursor-pointer">概念 →</button>` : ''}
                                  ${ev.relatedStoryId ? `<button type="button" ${actionAttr(["openStory",ev.relatedStoryId])} class="text-[var(--primary)] hover:underline cursor-pointer">故事 →</button>` : ''}
                                </div>
                              </div>
                            </div>
                          `).join('')}
                        </div>
                      `;
                    }).join('')}
                  </div>
                </div>
              `;
            }).join('')}
          </div>
          `}
        </section>
      `;
}

export { applyTimelinePreset, openTimelineWith, renderHistoryComparison, syncTimelineFromDataCompare, toggleTimelineEconomy };
