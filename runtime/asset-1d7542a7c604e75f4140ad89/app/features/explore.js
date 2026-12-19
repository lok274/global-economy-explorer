import { isIllustrativeWorkspace, workspaceIdentityEconomies } from "../services/data-access.js";
import { researchRepository } from "../../data/repository.js";
import { actionAttr } from "../core/action-markup.js";
import { bindSearchInput } from "../core/events.js";
import { escapeHtml, formatMetricValue } from "../core/format.js";
import { render } from "../core/router.js";
import { state, updateState } from "../core/state.js";
import { renderResearchActivation } from "../components/research-activation-display.js";
import { comparisonStatusLabel } from "../components/comparison-display.js";

/* M01 world explorer, filters and map entrance. */
function renderExploreView() {
  const q = state.searchQuery.trim().toLowerCase();
  const filtered = workspaceIdentityEconomies().filter(ec => {
    const matchQ = !q ||
      ec.name.toLowerCase().includes(q) ||
      ec.enName.toLowerCase().includes(q) ||
      ec.aliases.some(a => a.toLowerCase().includes(q)) ||
      (ec.tagline||'').toLowerCase().includes(q);
    const matchRegion = state.regionFilter === 'all' || ec.region === state.regionFilter;
    const matchIncome = state.incomeFilter === 'all' || ec.incomeGroup === state.incomeFilter;
    const matchType = state.entityTypeFilter === 'all' || ec.entityType === state.entityTypeFilter;
    return matchQ && matchRegion && matchIncome && matchType;
  });

  const hasActiveFilters = q || state.regionFilter !== 'all' || state.incomeFilter !== 'all' || state.entityTypeFilter !== 'all';

  return `
    <div class="space-y-8">
      <!-- Editorial Hero & 4 Core Task Entrances (agent.md 5.2) -->
      <section class="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 sm:p-7 space-y-6">
        <div class="max-w-3xl space-y-2.5">
          <div class="text-xs font-semibold tracking-wider uppercase text-[var(--primary)]">跨學科世界研究平台 · M01–M09 &amp; M04 主題故事深化原型</div>
          <h1 class="font-editorial text-2xl sm:text-3xl font-bold tracking-tight text-[var(--foreground)] leading-snug">
            由地理與歷史出發，看懂世界各地的制度、經濟與普通人生活
          </h1>
          <p class="text-sm sm:text-base text-[var(--muted-foreground)]">
            我們不以單一 GDP 排名為經濟體下結論。每個檔案均按 12 個跨學科內容模組組織，標明統計口徑、來源與限制，助你獨立比較與追查證據。
          </p>
        </div>

        <!-- 4 Recommended Homepage Task Entrances (agent.md 5.2) -->
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <button type="button" ${actionAttr(["focusExplorerSearch"])} class="text-left p-4 rounded-lg border border-[var(--border)] bg-[var(--background)] hover:border-[var(--primary)] transition-colors cursor-pointer group">
            <div class="text-xs font-semibold text-[var(--primary)] mb-1">01 · 探索經濟體</div>
            <div class="font-semibold text-sm text-[var(--foreground)] group-hover:text-[var(--primary)]">閱讀一個地方的立體檔案</div>
            <div class="text-xs text-[var(--muted-foreground)] mt-1">涵蓋地理、歷史、制度、經濟與生活 12 模組</div>
          </button>
          <button type="button" ${actionAttr(["setView",'compare',{compareSubTab:'data'}])} class="text-left p-4 rounded-lg border border-[var(--border)] bg-[var(--background)] hover:border-[var(--primary)] transition-colors cursor-pointer group">
            <div class="text-xs font-semibold text-[var(--primary)] mb-1">02 · 並排比較</div>
            <div class="font-semibold text-sm text-[var(--foreground)] group-hover:text-[var(--primary)]">以共同年份對比 2–4 個地方</div>
            <div class="text-xs text-[var(--muted-foreground)] mt-1">自動對齊口徑、保留缺失狀態、防止重複加總</div>
          </button>
          <button type="button" ${actionAttr(["setView",'compare',{compareSubTab:'institution',institutionTopic:'education'}])} class="text-left p-4 rounded-lg border border-[var(--border)] bg-[var(--background)] hover:border-[var(--primary)] transition-colors cursor-pointer group">
            <div class="text-xs font-semibold text-[var(--primary)] mb-1">03 · 世界制度對照（M09 深化）</div>
            <div class="font-semibold text-sm text-[var(--foreground)] group-hover:text-[var(--primary)]">比較教育、醫療與住屋制度</div>
            <div class="text-xs text-[var(--muted-foreground)] mt-1">自選 2–4 管轄區，分離法源條文、資格與實際體驗</div>
          </button>
          <button type="button" ${actionAttr(["setView",'research',{labSubTab:'stories'}])} class="text-left p-4 rounded-lg border border-[var(--border)] bg-[var(--background)] hover:border-[var(--primary)] transition-colors cursor-pointer group">
            <div class="text-xs font-semibold text-[var(--primary)] mb-1">04 · 主題故事與居民生活（M04 深化）</div>
            <div class="font-semibold text-sm text-[var(--foreground)] group-hover:text-[var(--primary)]">追蹤手機供應鏈、長照與一餐飯</div>
            <div class="text-xs text-[var(--muted-foreground)] mt-1">以跨國物品與人生處境串連增加值、制度與日常</div>
          </button>
        </div>
      </section>

      ${renderResearchActivation(state.compareDataMode)}

      <!-- M01 World Explorer: Search + Filters + Schematic Map + Accessible List -->
      <section class="space-y-4">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 class="font-editorial text-xl font-bold text-[var(--foreground)]">世界探索目錄（M01）</h2>
            <p class="text-xs text-[var(--muted-foreground)] mt-0.5">
              涵蓋 <code class="text-[var(--code-foreground)]">agent.md §11</code> 全部 12 個代表性主權／地區經濟體（含印尼、墨西哥、沙特、南非）及 1 個區域聚合（歐盟 EU-27）。
            </p>
          </div>
          <div class="text-xs text-[var(--muted-foreground)] tabular-nums">
            顯示 <strong class="text-[var(--foreground)]">${filtered.length}</strong> / ${workspaceIdentityEconomies().length} 個項目
          </div>
        </div>

        <!-- Search & Filter Bar -->
        <div class="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 space-y-3">
          <div class="flex flex-col sm:flex-row gap-3">
            <div class="relative flex-1 min-w-0">
              <label for="explorer-search-input" class="sr-only">搜尋經濟體（支援中文、英文及別名）</label>
              <input
                id="explorer-search-input"
                type="search"
                value="${escapeHtml(state.searchQuery)}"
                placeholder="搜尋經濟體（支援中文、英文或別名，例如：香港、獅城、HK、Germany、EU）"
                class="w-full px-3.5 py-2 rounded-lg border border-[var(--border)] bg-[var(--background)] text-sm text-[var(--foreground)] placeholder:text-[var(--placeholder)]"
              />
            </div>
            <button type="button" id="toggle-mobile-filters-btn" class="sm:hidden px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--background)] text-xs font-medium text-left flex items-center justify-between cursor-pointer">
              <span>條件篩選（地區・收入組別・實體類型）</span>
              <span>${state.showMobileFilters ? '收起 ▲' : '展開 ▼'}</span>
            </button>
          </div>

          <div class="${state.showMobileFilters ? 'grid' : 'hidden sm:grid'} grid-cols-1 sm:grid-cols-4 gap-3 pt-1">
            <div>
              <label for="filter-region" class="block text-xs text-[var(--muted-foreground)] mb-1">地區</label>
              <select id="filter-region" class="w-full px-2.5 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--background)] text-xs text-[var(--foreground)]">
                <option value="all" ${state.regionFilter === 'all' ? 'selected' : ''}>全部地區</option>
                <option value="東亞及東南亞" ${state.regionFilter === '東亞及東南亞' ? 'selected' : ''}>東亞及東南亞</option>
                <option value="歐洲" ${state.regionFilter === '歐洲' ? 'selected' : ''}>歐洲</option>
                <option value="美洲" ${state.regionFilter === '美洲' ? 'selected' : ''}>美洲</option>
                <option value="南亞" ${state.regionFilter === '南亞' ? 'selected' : ''}>南亞</option>
                <option value="中東及北非" ${state.regionFilter === '中東及北非' ? 'selected' : ''}>中東及北非</option>
                <option value="撒哈拉以南非洲" ${state.regionFilter === '撒哈拉以南非洲' ? 'selected' : ''}>撒哈拉以南非洲</option>
              </select>
            </div>
            <div>
              <label for="filter-income" class="block text-xs text-[var(--muted-foreground)] mb-1">世界銀行收入組別（FY2027）[S2]</label>
              <select id="filter-income" class="w-full px-2.5 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--background)] text-xs text-[var(--foreground)]">
                <option value="all" ${state.incomeFilter === 'all' ? 'selected' : ''}>全部收入組別</option>
                <option value="高收入" ${state.incomeFilter === '高收入' ? 'selected' : ''}>高收入</option>
                <option value="中高收入" ${state.incomeFilter === '中高收入' ? 'selected' : ''}>中高收入</option>
                <option value="中低收入" ${state.incomeFilter === '中低收入' ? 'selected' : ''}>中低收入</option>
                <option value="不適用（區域聚合）" ${state.incomeFilter === '不適用（區域聚合）' ? 'selected' : ''}>不適用（區域聚合）</option>
              </select>
            </div>
            <div>
              <label for="filter-type" class="block text-xs text-[var(--muted-foreground)] mb-1">實體類型（區分區域聚合）</label>
              <select id="filter-type" class="w-full px-2.5 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--background)] text-xs text-[var(--foreground)]">
                <option value="all" ${state.entityTypeFilter === 'all' ? 'selected' : ''}>全部類型</option>
                <option value="economy" ${state.entityTypeFilter === 'economy' ? 'selected' : ''}>單一經濟體／國家</option>
                <option value="regional_aggregate" ${state.entityTypeFilter === 'regional_aggregate' ? 'selected' : ''}>區域聚合組織</option>
              </select>
            </div>
            <div class="flex items-end">
              <button type="button" id="clear-filters-btn" ${hasActiveFilters ? '' : 'disabled'} class="w-full px-3 py-1.5 rounded-lg border border-[var(--border)] text-xs font-medium transition-colors ${hasActiveFilters ? 'hover:bg-[var(--secondary)] text-[var(--foreground)] cursor-pointer' : 'opacity-45 cursor-not-allowed text-[var(--muted-foreground)]'}">
                清除所有篩選
              </button>
            </div>
          </div>
        </div>

        <!-- Schematic Interactive World Position Map (Enhancement; small economies also easy to click in list below) -->
        <div class="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4">
          <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div class="text-xs font-semibold text-[var(--foreground)]">地理空間示意定位（輔助入口・非精確國界主張）</div>
            <div class="text-xs text-[var(--muted-foreground)]">點擊標記開啟檔案，或直接由下方清單進入（對香港、新加坡等小型經濟體更友善）</div>
          </div>
          <div class="w-full overflow-x-auto">
            <svg viewBox="0 0 960 390" class="w-full min-w-[540px] h-auto rounded-lg bg-[var(--background)] border border-[var(--border)]" role="img" aria-label="首批研究經濟體地理示意圖">
              <!-- Subtle schematic continents (stylized geographic regions, neutral framing) -->
              <g fill="var(--secondary)" stroke="var(--border)" stroke-width="1">
                <!-- North America -->
                <path d="M95,70 L280,62 L320,125 L265,215 L210,235 L155,195 L110,130 Z" />
                <!-- South America -->
                <path d="M250,245 L335,245 L375,305 L330,372 L285,365 L265,305 Z" />
                <!-- Europe -->
                <path d="M445,75 L560,72 L575,148 L515,172 L450,162 L438,118 Z" />
                <!-- Africa -->
                <path d="M452,182 L555,180 L588,248 L540,342 L488,332 L455,250 Z" />
                <!-- Asia -->
                <path d="M565,78 L835,88 L855,175 L785,248 L705,270 L640,255 L585,200 L562,145 Z" />
                <!-- Oceania -->
                <path d="M750,295 L848,292 L862,348 L770,355 Z" />
              </g>
              <!-- Subtle latitude equator line -->
              <line x1="20" y1="265" x2="940" y2="265" stroke="var(--border)" stroke-dasharray="4,4" stroke-width="1" />
              <text x="32" y="259" font-size="12" fill="var(--muted-foreground)">赤道示意線</text>

              <!-- Economy Pins -->
              ${workspaceIdentityEconomies().map(ec => {
                const visible = filtered.some(f => f.id === ec.id);
                const isSelected = ec.id === state.activeEconomyId;
                const isAgg = ec.entityType === 'regional_aggregate';
                const opacity = visible ? 1 : 0.22;
                return `
                  <g class="map-pin" opacity="${opacity}" tabindex="${visible ? '0' : '-1'}" role="button" aria-label="開啟${escapeHtml(ec.name)}經濟體檔案" ${actionAttr(["openEconomyProfile",ec.id])} data-action-keyboard="true">
                    ${isAgg
                      ? `<rect x="${ec.mapPos.x - 8}" y="${ec.mapPos.y - 8}" width="16" height="16" rx="3" fill="var(${ec.colorVar})" stroke="var(--background)" stroke-width="2" />`
                      : `<circle cx="${ec.mapPos.x}" cy="${ec.mapPos.y}" r="${isSelected ? 8 : 6.5}" fill="var(${ec.colorVar})" stroke="var(--background)" stroke-width="2" />`
                    }
                    <text x="${ec.mapPos.x + 11}" y="${ec.mapPos.y + 4}" font-size="12" font-weight="${isSelected ? '700' : '500'}" fill="var(--foreground)">${escapeHtml(ec.name)}</text>
                  </g>
                `;
              }).join('')}
            </svg>
          </div>
        </div>

        <!-- Economy Cards List (Handles Empty State cleanly per agent.md §9.4) -->
        ${filtered.length === 0 ? `
          <div class="rounded-xl border border-dashed border-[var(--border)] bg-[var(--card)] p-10 text-center space-y-3">
            <div class="font-semibold text-base text-[var(--foreground)]">找不到符合篩選條件的經濟體</div>
            <p class="text-xs text-[var(--muted-foreground)] max-w-md mx-auto">
              目前搜尋字詞「${escapeHtml(state.searchQuery || '（無）')}」與篩選組合沒有對應結果。請嘗試清除條件，或改以英文代碼（如 HK、SG、DE、EU）搜尋。
            </p>
            <button type="button" ${actionAttr(["resetExploreFilters"])} class="px-4 py-2 rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] text-xs font-medium cursor-pointer">
              清除篩選條件
            </button>
          </div>
        ` : `
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            ${filtered.map(ec => {
              const inCompare = state.compareIds.includes(ec.id);
              const metrics=['gdp_nominal','gdp_pc_ppp','gdp_growth'];
              return `
                <article class="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 flex flex-col justify-between gap-4 hover:border-[var(--primary)] transition-colors">
                  <div class="space-y-3">
                    <div class="flex items-start justify-between gap-2">
                      <div class="min-w-0">
                        <div class="flex items-center gap-2 flex-wrap">
                          <h3 class="font-editorial text-lg font-bold text-[var(--foreground)]">${escapeHtml(ec.name)}</h3>
                          <span class="text-xs text-[var(--muted-foreground)] font-mono">${escapeHtml(ec.id)}</span>
                        </div>
                        <div class="text-xs text-[var(--muted-foreground)]">${escapeHtml(ec.enName)} · ${escapeHtml(ec.region)}</div>
                      </div>
                      <span class="shrink-0 text-xs px-2 py-0.5 rounded border ${ec.entityType === 'regional_aggregate' ? 'border-[var(--warning)] text-[var(--warning)] font-semibold' : 'border-[var(--border)] bg-[var(--secondary)] text-[var(--muted-foreground)]'}">
                        ${ec.entityType === 'regional_aggregate' ? '區域聚合' : escapeHtml(ec.incomeGroup)}
                      </span>
                    </div>

                    <p class="text-xs text-[var(--muted-foreground)] leading-relaxed">${escapeHtml(isIllustrativeWorkspace()?ec.tagline:ec.entityTypeLabel+' · '+ec.region)}</p>

                    <div class="grid grid-cols-3 gap-2 pt-2 border-t border-[var(--border)] text-xs">
                      ${metrics.map(id=>{const ind=researchRepository.catalog.indicatorMap()[id],r=researchRepository.observations.latest(ec.id,id,state.compareDataMode);return `<div data-observation-status="${r?.status||'missing'}">
                        <div class="text-[var(--muted-foreground)]">${escapeHtml(ind.shortName)}</div>
                        <div class="font-semibold tabular-nums text-[var(--foreground)]">${escapeHtml(formatMetricValue(r?.value,ind))}</div>
                        <div class="text-[var(--muted-foreground)]">${escapeHtml(r?.value===null||!r?'未有合資格觀測':r.periodLabel+' · '+comparisonStatusLabel(r.status))}</div>
                      </div>`;}).join('')}
                    </div>
                  </div>

                  <div class="flex items-center gap-2 pt-2 border-t border-[var(--border)]">
                    <button type="button" ${actionAttr(["openEconomyProfile",ec.id])} class="flex-1 py-2 px-3 rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] text-xs font-medium hover:opacity-90 transition-opacity cursor-pointer">
                      開啟檔案（12 模組）
                    </button>
                    <button type="button" ${actionAttr(["toggleCompareEconomy",ec.id])} class="py-2 px-3 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${inCompare ? 'border-[var(--primary)] bg-[var(--secondary)] text-[var(--primary)]' : 'border-[var(--border)] hover:bg-[var(--secondary)] text-[var(--foreground)]'}">
                      ${inCompare ? '✓ 已在比較' : '+ 加入比較'}
                    </button>
                  </div>
                </article>
              `;
            }).join('')}
          </div>
        `}
      </section>
    </div>
  `;
}

function resetExploreFilters() {
  updateState({searchQuery:'',regionFilter:'all',incomeFilter:'all',entityTypeFilter:'all'},'explore/reset');
  render();
}

function bindExploreEvents(){
  bindSearchInput('explorer-search-input','searchQuery');
  const fReg = document.getElementById('filter-region');
  if (fReg) fReg.addEventListener('change', e => { if(!updateState({regionFilter:e.target.value},'explore/regionFilter'))return false; render(); });
  const fInc = document.getElementById('filter-income');
  if (fInc) fInc.addEventListener('change', e => { if(!updateState({incomeFilter:e.target.value},'explore/incomeFilter'))return false; render(); });
  const fType = document.getElementById('filter-type');
  if (fType) fType.addEventListener('change', e => { if(!updateState({entityTypeFilter:e.target.value},'explore/entityTypeFilter'))return false; render(); });
  const clearBtn = document.getElementById('clear-filters-btn');
  if (clearBtn) clearBtn.addEventListener('click', resetExploreFilters);
  const mobileToggle = document.getElementById('toggle-mobile-filters-btn');
  if (mobileToggle) mobileToggle.addEventListener('click', () => { if(!updateState({showMobileFilters:!state.showMobileFilters},'explore/showMobileFilters'))return false; render(); });
}

export { bindExploreEvents, renderExploreView, resetExploreFilters };
