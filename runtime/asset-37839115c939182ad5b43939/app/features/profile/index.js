import { isIllustrativeWorkspace, workspaceTeaching } from "../../services/data-access.js";
import { researchRepository } from "../../../data/repository.js";
import { renderClaimBadge, showToast } from "../../components/common.js";
import { actionAttr } from "../../core/action-markup.js";
import { escapeHtml, formatMetricValue } from "../../core/format.js";
import { render, setView } from "../../core/router.js";
import { state, updateState } from "../../core/state.js";
import { comparisonRowSource, comparisonStatusLabel, renderComparisonResultTable } from "../../components/comparison-display.js";
import { renderProfileEconomicDemography } from "./panels-economic-demography.js";
import { bindGDPRange, renderOfficialGDPTrend } from "./gdp-trend.js";
import { renderProfileFutureCapabilities } from "./panels-future-capabilities.js";
import { renderProfileLivingFinanceTax } from "./panels-living-finance-tax.js";
import { renderProfileResilienceInstitutions } from "./panels-resilience-institutions.js";
import { COMPARISON_DATA_MODES } from "../../../data/comparison-engine.js";
import { renderPublishedClaims } from "../../../data/evidence-ui.js";
import { profileModuleLabel, profileModuleProgress, renderProfileResearchProgress } from "../../../data/research-progress.js";
import { COVERAGE_STATUS, getResearchCoverage } from "../../../data/research-coverage.js";

/* M02/M08 profile shell, formal/teaching gate, perspectives and routing. */
function renderCoverage(economyId){
  const rows=getResearchCoverage().forEconomy(economyId);
  return `<details id="profile-coverage" class="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4">
    <summary class="font-semibold cursor-pointer">研究角度覆蓋（${rows.length} 項）</summary>
    <dl class="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">${rows.map(row=>{
      const angle=researchRepository.catalog.getResearchAngle(row.angleId);
      return `<div><dt>${escapeHtml(row.angleId+' · '+angle.name)}</dt><dd class="text-[var(--muted-foreground)]">${escapeHtml(COVERAGE_STATUS[row.status].label)}</dd></div>`;
    }).join('')}</dl></details>`;
}
const publicProfileActions=new Set(['inspectIndicator','inspectConcept','selectProfileModule','switchPerspective']);

function renderOfficialProfileView(){
  const ec=researchRepository.catalog.getEconomy(state.activeEconomyId)||researchRepository.catalog.listEconomies()[0];
  const ind=researchRepository.catalog.indicatorMap()[state.profileTrendIndicator]||researchRepository.catalog.indicatorMap().gdp_growth;
  const r=researchRepository.observations.latest(ec.id,ind.id,state.compareDataMode);
  const indicatorIds=['gdp_nominal','gdp_pc_ppp','gdp_growth','unemployment'];
  const localGDP=researchRepository.observations.latest(ec.id,'gdp_nominal_hkd',state.compareDataMode);
  if(Number.isFinite(localGDP.value)) indicatorIds.unshift('gdp_nominal_hkd');
  const rows=indicatorIds.map(id=>id==='gdp_nominal_hkd'?localGDP:researchRepository.observations.latest(ec.id,id,state.compareDataMode));
  return `<div class="space-y-5" data-profile-workspace="${escapeHtml(state.compareDataMode)}">
    <div class="flex flex-wrap justify-between items-center gap-3"><button type="button" ${actionAttr(["setView",'explore'])} class="text-sm text-[var(--link)]">← 返回世界探索</button><label class="text-xs" for="profile-economy-switch">切換經濟體：</label><select id="profile-economy-switch" class="rounded border border-[var(--border)] bg-[var(--card)] p-2">${researchRepository.catalog.listEconomies().map(x=>`<option value="${x.id}" ${x.id===ec.id?'selected':''}>${escapeHtml(x.name)} (${x.id})</option>`).join('')}</select><button class="border border-[var(--border)] rounded p-2 text-xs" ${actionAttr(["toggleCompareEconomy",ec.id])}>${state.compareIds.includes(ec.id)?'✓ 已加入比較':'+ 加入比較'}</button></div>
    <section class="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 sm:p-6 space-y-4">
      <div class="flex flex-wrap justify-between gap-3"><div><p class="text-xs text-[var(--muted-foreground)]">已查核基本資料（限來源所列範圍） · ${researchRepository.catalog.basicReviewDate()}</p><h1 class="font-editorial text-3xl font-bold">${escapeHtml(ec.name)} <span class="text-base font-normal">${escapeHtml(ec.enName)}</span></h1><p class="text-xs">${escapeHtml(ec.entityTypeLabel)} · ${escapeHtml(ec.region)}</p></div><div class="w-full sm:w-64">${renderProfileResearchProgress(ec.id)}</div></div>
      <dl class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">${[['政治體制與治理',ec.politicalSystem],['統計涵蓋範圍',ec.scopeNote],['貨幣與匯率',ec.currency],['時間口徑',ec.fiscalNote],['世界銀行分類（FY2027）',ec.incomeGroup],['IMF WEO 分類（2026-10）',ec.imfGroup]].map(([l,v])=>`<div class="border border-[var(--border)] rounded-lg p-3"><dt class="text-xs text-[var(--muted-foreground)]">${l}</dt><dd>${escapeHtml(v)}</dd></div>`).join('')}</dl>
      <details class="text-xs"><summary class="font-semibold cursor-pointer">基本資料查核來源（不代表統計觀測已核實）</summary><ul class="space-y-1 mt-2">${ec.basicSourceIds.map(id=>researchRepository.catalog.sourceDirectory()[id]).filter(Boolean).map(src=>`<li><a class="text-[var(--link)]" href="${escapeHtml(src.url)}" target="_blank" rel="noopener noreferrer">[${escapeHtml(src.id)}] ${escapeHtml(src.dataset)}</a></li>`).join('')}</ul></details>
    </section>
    <section class="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 space-y-4">
      <h2 class="font-editorial text-lg font-bold">${escapeHtml(COMPARISON_DATA_MODES[state.compareDataMode])} · 最新觀測</h2>
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-3">${rows.map((row,i)=>{const id=indicatorIds[i];const meta=researchRepository.catalog.indicatorMap()[id];return `<article class="border border-[var(--border)] rounded-lg p-3 text-xs space-y-2" data-observation-status="${row.status}"><div>${escapeHtml(meta.shortName)}</div><strong class="text-lg">${escapeHtml(formatMetricValue(row.value,meta))}</strong><div>${escapeHtml(meta.unit)} · ${escapeHtml(row.periodLabel)} · ${escapeHtml(comparisonStatusLabel(row.status))}</div><button type="button" class="text-[var(--link)]" ${actionAttr(["inspectIndicator",id,ec.id])}>來源及口徑</button><div class="text-[var(--muted-foreground)]">${comparisonRowSource(row)}</div></article>`;}).join('')}</div>
      <label for="profile-trend-select" class="text-xs font-semibold">查閱其他指標：</label><select id="profile-trend-select" class="border border-[var(--border)] bg-[var(--card)] rounded p-2 text-xs">${Object.values(researchRepository.catalog.indicatorMap()).map(x=>`<option value="${x.id}" ${x.id===ind.id?'selected':''}>${escapeHtml(x.name)}</option>`).join('')}</select>
      ${renderComparisonResultTable({rows:[r]},ind)}
      <p class="text-xs text-[var(--muted-foreground)]">缺少正式觀測時，表格會顯示缺失原因。</p>
    </section>
    ${renderOfficialGDPTrend(ec,rows[indicatorIds.indexOf('gdp_growth')],state.compareDataMode,'gdp_growth')}
    ${renderOfficialGDPTrend(ec,localGDP,state.compareDataMode,'gdp_nominal_hkd')}
    ${renderPublishedClaims(ec.id,state.compareDataMode)}
    <section class="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 space-y-3"><h2 class="text-lg font-bold">模組原型入口及正式研究覆核</h2><p class="text-xs text-[var(--muted-foreground)]">候選內容覆蓋與正式研究覆核分開；未覆核的內容僅在教學工作區閱讀。</p><button type="button" ${actionAttr(["openEconomyCoverage",ec.id])} class="text-[var(--link)] text-sm">查看 100 個角度獨立覆蓋 →</button><div class="grid grid-cols-2 md:grid-cols-4 gap-2">${researchRepository.catalog.listModules().map(m=>`<button type="button" class="rounded border border-[var(--border)] p-2 text-left text-xs" ${actionAttr(["setView",'profile',{activeModuleId:m.id,compareDataMode:'illustrative'}])}>${escapeHtml(m.id+' '+m.name)}<span class="block text-[var(--warning)]">教學工作區 →</span></button>`).join('')}</div></section>
  </div>`;
}

function renderProfileView() {
  if(!isIllustrativeWorkspace())return renderOfficialProfileView();
  const ec = researchRepository.teaching.getById('ECONOMIES',state.activeEconomyId,'illustrative') || workspaceTeaching('ECONOMIES')[0];
  const persp = researchRepository.catalog.listPerspectives().find(p => p.id === state.activePerspectiveId) || researchRepository.catalog.listPerspectives()[0];
  const orderedModules = persp.order.map(mid => researchRepository.catalog.listModules().find(m => m.id === mid)).filter(Boolean);
  const activeModMeta = researchRepository.catalog.listModules().find(m => m.id === state.activeModuleId) || researchRepository.catalog.listModules()[0];
  const modContent = ec.modules[activeModMeta.id] || null;
  const activeProgress=profileModuleProgress(ec.id,activeModMeta.id);
  const inCompare = state.compareIds.includes(ec.id);

  // Selected trend indicator for D06 / D01 chart
  const trendInd = researchRepository.catalog.indicatorMap()[state.profileTrendIndicator] || researchRepository.catalog.indicatorMap().gdp_growth;
  const trendSeries = [{
    economy: ec,
    colorVar: ec.colorVar,
    points: researchRepository.catalog.teachingYears().map(yr => ({ year: yr, value: ec.observations[trendInd.id]?.[yr] ?? null }))
  }];

  return `
    <div class="space-y-6">
      <!-- Breadcrumb & Quick Switcher -->
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex items-center gap-2 text-xs text-[var(--muted-foreground)]">
          <button type="button" ${actionAttr(["setView",'explore'])} class="text-[var(--link)] hover:underline cursor-pointer">← 返回世界探索（保留篩選）</button>
          <span>/</span>
          <span class="text-[var(--foreground)] font-medium">${escapeHtml(ec.name)} 經濟體檔案</span>
        </div>
        <div class="flex items-center gap-2">
          <label for="profile-economy-switch" class="text-xs text-[var(--muted-foreground)]">切換經濟體：</label>
          <select id="profile-economy-switch" class="px-2.5 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--card)] text-xs text-[var(--foreground)]">
            ${workspaceTeaching('ECONOMIES').map(x => `<option value="${x.id}" ${x.id === ec.id ? 'selected' : ''}>${escapeHtml(x.name)} (${x.id})</option>`).join('')}
          </select>
          <button type="button" ${actionAttr(["toggleCompareEconomy",ec.id])} class="px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer ${inCompare ? 'border-[var(--primary)] bg-[var(--secondary)] text-[var(--primary)]' : 'border-[var(--border)] bg-[var(--card)] hover:bg-[var(--secondary)]'}">
            ${inCompare ? '✓ 已加入比較' : '+ 加入比較'}
          </button>
        </div>
      </div>

      <!-- Identity Card (D01 Header — agent.md §2 A01–A03) -->
      <section class="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 sm:p-6 space-y-5">
        <div class="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
          <div class="space-y-2 max-w-3xl">
            <div class="flex flex-wrap items-center gap-2 text-xs">
              <span class="px-2 py-0.5 rounded font-semibold ${ec.entityType === 'regional_aggregate' ? 'bg-[var(--warning)] text-[var(--background)]' : 'bg-[var(--secondary)] text-[var(--foreground)] border border-[var(--border)]'}">
                ${escapeHtml(ec.entityTypeLabel)}
              </span>
              <span class="px-2 py-0.5 rounded border border-[var(--border)] text-[var(--muted-foreground)]">世界銀行（FY2027）：${escapeHtml(ec.incomeGroup)} [S2]</span>
              <span class="px-2 py-0.5 rounded border border-[var(--border)] text-[var(--muted-foreground)]">IMF WEO（2026-10）：${escapeHtml(ec.imfGroup)} [B19]</span>
            </div>
            <h1 class="font-editorial text-2xl sm:text-3xl font-bold text-[var(--foreground)]">
              ${escapeHtml(ec.name)} <span class="text-base sm:text-lg font-normal text-[var(--muted-foreground)]">${escapeHtml(ec.enName)}</span>
            </h1>
            <p class="text-sm text-[var(--muted-foreground)]">${escapeHtml(ec.tagline)}</p>
          </div>
          <div class="shrink-0 lg:w-64 p-3.5 rounded-lg bg-[var(--background)] border border-[var(--border)] text-xs space-y-1.5">
            ${renderProfileResearchProgress(ec.id)}
          </div>
        </div>

        <!-- Statistical Scope & Currency Strip -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs pt-3 border-t border-[var(--border)]">
          <div>
            <span class="text-[var(--muted-foreground)]">政治體制與治理：</span>
            <span class="text-[var(--foreground)]">${escapeHtml(ec.politicalSystem)}</span>
          </div>
          <div>
            <span class="text-[var(--muted-foreground)]">統計涵蓋範圍：</span>
            <span class="text-[var(--foreground)]">${escapeHtml(ec.scopeNote)}</span>
          </div>
          <div>
            <span class="text-[var(--muted-foreground)]">貨幣與匯率：</span>
            <span class="text-[var(--foreground)]">${escapeHtml(ec.currency)}</span>
          </div>
          <div>
            <span class="text-[var(--muted-foreground)]">時間口徑提示：</span>
            <span class="text-[var(--foreground)]">${escapeHtml(ec.fiscalNote)}</span>
          </div>
        </div>

        <details class="rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-xs">
          <summary class="cursor-pointer font-semibold text-[var(--foreground)]">基本資料查核來源（${researchRepository.catalog.basicReviewDate()}）</summary>
          <p class="mt-2 text-[var(--muted-foreground)]">世界銀行 FY2027 採 2025 年 Atlas 人均 GNI；IMF 採 WEO 2026 年 10 月分類。區域聚合不套用單一經濟體分類。此處覆核憲制、分類與主要統計口徑；下方 2019–2024 年數據仍為原型示範，並非已核實實績。</p>
          <ul class="mt-2 space-y-1">
            ${ec.basicSourceIds.map(id => researchRepository.catalog.sourceDirectory()[id]).filter(Boolean).map(src => `<li><a class="text-[var(--link)] hover:underline" href="${escapeHtml(src.url)}" target="_blank" rel="noopener noreferrer">[${escapeHtml(src.id)}] ${escapeHtml(src.dataset)}</a> · ${escapeHtml(src.scope)}</li>`).join('')}
          </ul>
        </details>

        <!-- Core 4 KPI Cards with Source Inspector & Compare Links (agent.md M02) -->
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
          ${['gdp_nominal', 'gdp_pc_ppp', 'gdp_growth', 'unemployment'].map(indId => {
            const ind = researchRepository.catalog.indicatorMap()[indId];
            const val = ec.observations[indId][2024];
            return `
              <div class="p-3.5 rounded-lg border border-[var(--border)] bg-[var(--background)] flex flex-col justify-between gap-2">
                <div class="flex items-start justify-between gap-1">
                  <span class="text-xs text-[var(--muted-foreground)]">${escapeHtml(ind.shortName)}</span>
                  <button type="button" ${actionAttr(["inspectIndicator",indId,ec.id])} class="text-xs text-[var(--link)] hover:underline cursor-pointer shrink-0">來源與口徑</button>
                </div>
                <div class="font-editorial text-xl font-bold tabular-nums ${val !== null && val < 0 ? 'text-[var(--error)]' : 'text-[var(--foreground)]'}">
                  ${escapeHtml(formatMetricValue(val, ind))}
                </div>
                <div class="flex items-center justify-between text-xs text-[var(--muted-foreground)]">
                  <span>${escapeHtml(ind.unit)} · 2024</span>
                  <span class="px-1.5 py-0.5 rounded bg-[var(--secondary)] text-[var(--foreground)]">示範</span>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </section>

      <!-- M08 Research Perspective Switcher Bar (Changes recommended module order without changing data!) -->
      <section class="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 space-y-2.5">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="text-xs font-semibold text-[var(--foreground)]">
            研究視角切換（M08 原型）：調整 12 模組推薦閱讀次序，底層數據與來源完全一致
          </div>
          <span class="text-xs text-[var(--muted-foreground)]">目前視角：<strong class="text-[var(--primary)]">${escapeHtml(persp.name)}</strong></span>
        </div>
        <div class="flex items-center gap-1.5 overflow-x-auto whitespace-nowrap pb-1">
          ${researchRepository.catalog.listPerspectives().map(p => `
            <button type="button" ${actionAttr(["switchPerspective",p.id])} class="px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${p.id === persp.id ? 'pill-active' : 'border-[var(--border)] bg-[var(--background)] text-[var(--foreground)] hover:border-[var(--primary)]'}">
              ${escapeHtml(p.name)}
            </button>
          `).join('')}
        </div>
        <div class="text-xs text-[var(--muted-foreground)]">
          視角核心提問：「${escapeHtml(persp.question)}」
        </div>
      </section>

      <!-- Master-Detail Layout: Left D01–D12 Module Rail + Right Active Module Content -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <!-- D01–D12 Navigation (Horizontal scroll on mobile, vertical rail on desktop) -->
        <aside class="lg:col-span-4 rounded-xl border border-[var(--border)] bg-[var(--card)] p-3 space-y-2">
          <div class="px-2 py-1 flex items-center justify-between text-xs">
            <span class="font-semibold text-[var(--foreground)]">12 個統一內容模組（D01–D12）</span>
            <span class="text-[var(--muted-foreground)]">按「${escapeHtml(persp.name)}」排序</span>
          </div>
          <div class="flex lg:flex-col gap-1.5 overflow-x-auto lg:overflow-visible pb-1 lg:pb-0">
            ${orderedModules.map((m, idx) => {
              const isAct = m.id === activeModMeta.id;
              const mp = profileModuleProgress(ec.id,m.id);
              const isTopRecommended = persp.id !== 'default' && idx < 4;
              return `
                <button type="button" ${actionAttr(["selectProfileModule",m.id])} class="shrink-0 lg:shrink text-left px-3 py-2.5 rounded-lg border transition-colors cursor-pointer ${isAct ? 'border-[var(--primary)] bg-[var(--secondary)]' : 'border-transparent hover:bg-[var(--background)]'}">
                  <div class="flex items-center justify-between gap-2">
                    <div class="flex items-center gap-2 min-w-0">
                      <span class="text-xs font-mono font-semibold ${isAct ? 'text-[var(--primary)]' : 'text-[var(--muted-foreground)]'}">${m.id}</span>
                      <span class="text-sm font-medium text-[var(--foreground)] truncate">${escapeHtml(m.name)}</span>
                    </div>
                    <div class="flex items-center gap-1 shrink-0">
                      ${isTopRecommended ? `<span class="text-xs px-1.5 py-0.5 rounded bg-[var(--primary)] text-[var(--primary-foreground)]">優先</span>` : ''}
                      ${mp.applicable>0&&mp.reviewed===mp.applicable
                        ? `<span class="text-xs text-[var(--success)]" title="完整覆核">✓</span>`
                        : `<span class="text-xs text-[var(--muted-foreground)]" title="${escapeHtml(profileModuleLabel(mp))}">${mp.reviewed}/${mp.applicable} 已核</span>`
                      }
                    </div>
                  </div>
                  <div class="hidden lg:block text-xs text-[var(--muted-foreground)] mt-0.5 truncate">${escapeHtml(m.short)}</div>
                </button>
              `;
            }).join('')}
          </div>
        </aside>

        <!-- Active Module Reading Stage (Follows agent.md §3.2 Minimum Content Unit) -->
        <section class="lg:col-span-8 rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 sm:p-6 space-y-6">
          <div class="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[var(--border)]">
            <div class="space-y-1">
              <div class="flex items-center gap-2 text-xs">
                <span class="font-mono font-semibold text-[var(--primary)]">${activeModMeta.id}</span>
                <span class="text-[var(--muted-foreground)]">·</span>
                <span class="text-[var(--muted-foreground)]">涵蓋研究角度：${activeModMeta.angles.join('、')}</span>
              </div>
              <h2 class="font-editorial text-xl sm:text-2xl font-bold text-[var(--foreground)]">
                ${escapeHtml(ec.name)}：${escapeHtml(activeModMeta.name)}
              </h2>
            </div>
            <span class="text-xs px-2.5 py-1 rounded-full border ${activeProgress.applicable>0&&activeProgress.reviewed===activeProgress.applicable ? 'border-[var(--success)] text-[var(--success)]' : 'border-[var(--border)] text-[var(--muted-foreground)]'}">
              ${escapeHtml(profileModuleLabel(activeProgress))}
            </span>
          </div>

          ${!modContent ? `
            <!-- Honest Unimplemented / Planned State (agent.md §5.2 & §9.4) -->
            <div class="p-6 rounded-xl border border-dashed border-[var(--border)] bg-[var(--background)] space-y-4">
              <div class="font-semibold text-base text-[var(--foreground)]">此經濟體尚無此模組的概覽內容（原規劃：${escapeHtml(activeModMeta.phase)}）</div>
              <p class="text-sm text-[var(--muted-foreground)]">
                依據 <code class="text-[var(--code-foreground)]">agent.md §5.2</code> 與 <code class="text-[var(--code-foreground)]">§13</code>，尚未完成來源核實的跨學科模組不會偽裝成已完成內容或由模型任意補造。
              </p>
              <div class="text-xs space-y-1.5 text-[var(--muted-foreground)]">
                <div><strong class="text-[var(--foreground)]">規劃研究角度：</strong>${activeModMeta.angles.join('、')}</div>
                <div><strong class="text-[var(--foreground)]">主題說明：</strong>${escapeHtml(activeModMeta.short)}</div>
              </div>
              <div class="flex flex-wrap gap-2 pt-2">
                <button type="button" ${actionAttr(["setView",'learn',{learnSubTab:'coverage'}])} class="px-3.5 py-2 rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] text-xs font-medium cursor-pointer">
                  查看 100 個研究角度完整覆蓋表 →
                </button>
                <button type="button" ${actionAttr(["selectProfileModule",'D06'])} class="px-3.5 py-2 rounded-lg border border-[var(--border)] text-xs font-medium hover:bg-[var(--secondary)] cursor-pointer">
                  改看「D06 經濟與金融」
                </button>
              </div>
            </div>
          ` : `
            <!-- 1. Core Question -->
            <div class="p-4 rounded-lg bg-[var(--secondary)] border-l-4 border-[var(--primary)]">
              <div class="text-xs font-semibold text-[var(--primary)] mb-1">本模組核心問題</div>
              <div class="font-editorial text-base sm:text-lg font-semibold text-[var(--foreground)]">${escapeHtml(modContent.question)}</div>
            </div>

            <!-- 2. Concept Overview -->
            <div class="space-y-3">
              <p class="text-sm sm:text-base text-[var(--foreground)] leading-relaxed">${escapeHtml(modContent.overview)}</p>
            </div>

            <!-- 3. Module-Specific Interactive Visuals + Data Table Toggle -->
${[
              renderProfileEconomicDemography(ec, activeModMeta, trendInd, trendSeries),
              renderProfileLivingFinanceTax(ec, activeModMeta),
              renderProfileResilienceInstitutions(ec, activeModMeta),
              renderProfileFutureCapabilities(ec, activeModMeta)
            ].join('')}
            <!-- 4. Claims with ClaimType Badges (agent.md §6.6) -->
            <div class="space-y-2.5">
              <div class="text-xs font-semibold text-[var(--muted-foreground)] uppercase tracking-wide">關鍵主張與證據標籤（§6.6）</div>
              <div class="space-y-2.5">
                ${modContent.claims.map(cl => `
                  <div class="p-3.5 rounded-lg border border-[var(--border)] bg-[var(--background)] space-y-1.5">
                    <div class="flex flex-wrap items-center gap-2 text-xs">
                      ${renderClaimBadge(cl.type)}
                      <span class="text-[var(--muted-foreground)]">${escapeHtml(cl.scope)}</span>
                      <span class="ml-auto font-mono text-[var(--muted-foreground)]">來源：[${escapeHtml(cl.source)}]</span>
                    </div>
                    <p class="text-sm text-[var(--foreground)]">${escapeHtml(cl.text)}</p>
                  </div>
                `).join('')}
              </div>
            </div>

            <!-- 5. What it CAN vs CANNOT Explain (agent.md §3.2) -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div class="p-4 rounded-lg border border-[var(--border)] bg-[var(--background)] space-y-1">
                <div class="text-xs font-semibold text-[var(--success)]">✓ 這些資料可以說明甚麼</div>
                <p class="text-xs text-[var(--foreground)] leading-relaxed">${escapeHtml(modContent.canExplain)}</p>
              </div>
              <div class="p-4 rounded-lg border border-[var(--border)] bg-[var(--background)] space-y-1">
                <div class="text-xs font-semibold text-[var(--warning)]">! 這些資料尚不能說明甚麼</div>
                <p class="text-xs text-[var(--foreground)] leading-relaxed">${escapeHtml(modContent.cannotExplain)}</p>
              </div>
            </div>

            <!-- 6. Reflection Question & Next Action -->
            <div class="p-4 rounded-lg border border-[var(--border)] bg-[var(--secondary)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div class="space-y-1">
                <div class="text-xs font-semibold text-[var(--foreground)]">延伸思考題</div>
                <p class="text-sm text-[var(--foreground)]">${escapeHtml(modContent.reflection)}</p>
              </div>
              <div class="flex flex-wrap items-center gap-2 shrink-0">
                ${activeModMeta.id === 'D03' ? `
                  <button type="button" ${actionAttr(["openTimelineWith",ec.id])} class="px-3 py-1.5 rounded-lg border border-[var(--primary)] bg-[var(--card)] text-[var(--primary)] text-xs font-semibold hover:bg-[var(--background)] cursor-pointer">
                    M10 並排歷史時間軸對照 →
                  </button>
                ` : ''}
                ${activeModMeta.id === 'D04' ? `
                  <button type="button" ${actionAttr(["selectProfileModule",'D05'])} class="px-3 py-1.5 rounded-lg border border-[var(--primary)] bg-[var(--card)] text-[var(--primary)] text-xs font-semibold hover:bg-[var(--background)] cursor-pointer">
                    銜接 D05 法律與權利 →
                  </button>
                ` : ''}
                ${activeModMeta.id === 'D05' ? `
                  <button type="button" ${actionAttr(["selectProfileModule",'D04'])} class="px-3 py-1.5 rounded-lg border border-[var(--primary)] bg-[var(--card)] text-[var(--primary)] text-xs font-semibold hover:bg-[var(--background)] cursor-pointer">
                    對照 D04 政治與治理 →
                  </button>
                ` : ''}
                ${activeModMeta.id === 'D12' ? `
                  <button type="button" ${actionAttr(["setView",'research',{labSubTab:'scenario'}])} class="px-3 py-1.5 rounded-lg border border-[var(--primary)] bg-[var(--card)] text-[var(--primary)] text-xs font-semibold hover:bg-[var(--background)] cursor-pointer">
                    前往 M05 定性情境實驗室 →
                  </button>
                  <button type="button" ${actionAttr(["setView",'research',{labSubTab:'graph'}])} class="px-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--card)] text-[var(--foreground)] text-xs font-medium hover:bg-[var(--background)] cursor-pointer">
                    M07 跨面向關聯圖 →
                  </button>
                ` : ''}
                ${activeModMeta.id === 'D11' ? `
                  <button type="button" ${actionAttr(["openStory",'smartphone_gvc'])} class="px-3 py-1.5 rounded-lg border border-[var(--primary)] bg-[var(--card)] text-[var(--primary)] text-xs font-semibold hover:bg-[var(--background)] cursor-pointer">
                    M04 全球供應鏈故事 →
                  </button>
                  <button type="button" ${actionAttr(["setView",'research',{labSubTab:'scenario',scenarioId:'energy_shock'}])} class="px-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--card)] text-[var(--foreground)] text-xs font-medium hover:bg-[var(--background)] cursor-pointer">
                    M05 衝擊情境實驗室 →
                  </button>
                ` : ''}
                ${activeModMeta.id === 'D06' ? `
                  <button type="button" ${actionAttr(["openStory",'smartphone_gvc'])} class="px-3 py-1.5 rounded-lg border border-[var(--primary)] bg-[var(--card)] text-[var(--primary)] text-xs font-semibold hover:bg-[var(--background)] cursor-pointer">
                    M04 智能手機全球供應鏈故事 →
                  </button>
                ` : ''}
                ${activeModMeta.id === 'D07' ? `
                  <button type="button" ${actionAttr(["openStory",'aging_care_systems'])} class="px-3 py-1.5 rounded-lg border border-[var(--primary)] bg-[var(--card)] text-[var(--primary)] text-xs font-semibold hover:bg-[var(--background)] cursor-pointer">
                    M04 四地長期照顧制度故事 →
                  </button>
                ` : ''}
                ${activeModMeta.id === 'D02' ? `
                  <button type="button" ${actionAttr(["openStory",'daily_lunch_plate'])} class="px-3 py-1.5 rounded-lg border border-[var(--primary)] bg-[var(--card)] text-[var(--primary)] text-xs font-semibold hover:bg-[var(--background)] cursor-pointer">
                    M04 茶餐廳一餐飯與全球採購 →
                  </button>
                ` : ''}
                ${activeModMeta.id === 'D08' ? `
                  <button type="button" ${actionAttr(["selectProfileModule",'D09'])} class="px-3 py-1.5 rounded-lg border border-[var(--primary)] bg-[var(--card)] text-[var(--primary)] text-xs font-semibold hover:bg-[var(--background)] cursor-pointer">
                    銜接 D09 教育與科技 →
                  </button>
                  <button type="button" ${actionAttr(["setView",'research',{labSubTab:'resident'}])} class="px-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--card)] text-[var(--foreground)] text-xs font-medium hover:bg-[var(--background)] cursor-pointer">
                    M11-A 居民日常視角 →
                  </button>
                ` : ''}
                ${activeModMeta.id === 'D09' ? `
                  <button type="button" ${actionAttr(["openInstitutionComparisonWith",ec.id,'education'])} class="px-3 py-1.5 rounded-lg border border-[var(--primary)] bg-[var(--card)] text-[var(--primary)] text-xs font-semibold hover:bg-[var(--background)] cursor-pointer">
                    M09 對照教育制度 →
                  </button>
                ` : ''}
                ${activeModMeta.id === 'D10' ? `
                  <button type="button" ${actionAttr(["openStory",'daily_lunch_plate'])} class="px-3 py-1.5 rounded-lg border border-[var(--primary)] bg-[var(--card)] text-[var(--primary)] text-xs font-semibold hover:bg-[var(--background)] cursor-pointer">
                    M04 一餐飯與生活成本故事 →
                  </button>
                  <button type="button" ${actionAttr(["openInstitutionComparisonWith",ec.id,'healthcare'])} class="px-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--card)] text-[var(--foreground)] text-xs font-medium hover:bg-[var(--background)] cursor-pointer">
                    M09 對照醫療制度 →
                  </button>
                  <button type="button" ${actionAttr(["openInstitutionComparisonWith",ec.id,'housing'])} class="px-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--card)] text-[var(--foreground)] text-xs font-medium hover:bg-[var(--background)] cursor-pointer">
                    M09 對照住屋制度 →
                  </button>
                ` : ''}
                <button type="button" ${actionAttr(["setView",'compare',{compareSubTab:'data'}])} class="px-3 py-1.5 rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] text-xs font-medium cursor-pointer">
                  M03 數據比較
                </button>
              </div>
            </div>
          `}
        </section>
      </div>
    </div>
  `;
}

function openEconomyProfile(id, moduleId = 'D01') {
  return setView('profile',{activeEconomyId:id,activeModuleId:moduleId});
}

function selectProfileModule(moduleId) {
  if(!updateState({activeModuleId:moduleId},'index/activeModuleId'))return false;
  render();
}

function switchPerspective(perspId) {
  const p = researchRepository.catalog.listPerspectives().find(x => x.id === perspId);
  if(!p||!updateState({activePerspectiveId:perspId,activeModuleId:p.order[0]||state.activeModuleId},'profile/perspective'))return false;
  showToast(`已切換至「${p.name}」閱讀次序，底層數據與來源維持不變。`);
  render();
}

function bindProfileEvents(){
  bindGDPRange(state.activeEconomyId, 'gdp_growth', 'gdp-growth-range');
  bindGDPRange(state.activeEconomyId, 'gdp_nominal_hkd', 'gdp-nominal-range');
  const profSwitch = document.getElementById('profile-economy-switch');
  if (profSwitch) profSwitch.addEventListener('change', e => openEconomyProfile(e.target.value, state.activeModuleId));
  const trendSel = document.getElementById('profile-trend-select');
  if (trendSel) trendSel.addEventListener('change', e => { if(!updateState({profileTrendIndicator:e.target.value},'index/profileTrendIndicator'))return false; render(); });
  const profTblBtn = document.getElementById('toggle-profile-table-btn');
  if (profTblBtn) profTblBtn.addEventListener('click', () => { if(!updateState({profileChartTableMode:!state.profileChartTableMode},'index/profileChartTableMode'))return false; render(); });
  const main=document.getElementById('research-profile-page')&&document.getElementById('app-main');
  if(!main)return;
  const coverage=document.createElement('div');
  coverage.innerHTML=renderCoverage(state.activeEconomyId);
  main.append(coverage.firstElementChild);
  for(const button of main.querySelectorAll('button[data-action]')){
    const [command]=JSON.parse(button.dataset.action);
    if(publicProfileActions.has(command[0])||command[0]==='setView'&&command[1]==='profile')continue;
    if(command[0]==='openEconomyCoverage'||command[0]==='setView'&&command[2]?.learnSubTab==='coverage'){
      const link=document.createElement('a');
      link.href='#profile-coverage';link.textContent=button.textContent.trim();
      link.className='text-sm text-[var(--link)] underline';
      link.addEventListener('click',()=>{document.getElementById('profile-coverage').open=true});
      button.replaceWith(link);
    }else button.remove();
  }
}

export { bindProfileEvents, openEconomyProfile, renderProfileView, selectProfileModule, switchPerspective };
