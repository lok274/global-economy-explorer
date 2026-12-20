import { actionAttr } from "../../core/action-markup.js";
import { escapeHtml } from "../../core/format.js";
import { renderComparabilityBadge, resolveInstitutionEntity } from "./institution-model.js";

/* M09 reusable education and healthcare visuals. */
/* M09 Visual 1: Age-Aligned School Pathway & Compulsory Education Diagram (agent.md §2 S X33) */
function renderEducationPathwayVisual(selectedKeys, topic) {
  const minAge = 3;
  const maxAge = 22;
  const span = maxAge - minAge; // 19 years
  const stageColors = {
    pre: 'var(--secondary)',
    pri: 'var(--chart-1)',
    lowsec: 'var(--chart-2)',
    upsec: 'var(--chart-4)',
    vet: 'var(--chart-3)',
    high: 'var(--chart-5)',
    coord: 'var(--secondary)'
  };
  const ageTicks = [3, 6, 10, 12, 15, 18, 22];

  return `
    <div class="rounded-xl border border-[var(--border)] bg-[var(--background)] p-4 space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 class="text-xs sm:text-sm font-semibold text-[var(--foreground)]">按學齡（3–22 歲）對齊的學制階段與法定強迫教育範圍（X33 視覺對照）</h3>
          <p class="text-xs text-[var(--muted-foreground)] mt-0.5">粗框標示「法定強迫／義務教育」年齡區間（注意：免費公營教育範圍可能廣於法定強迫年限，如香港 12 年免費 vs 9 年強迫）。</p>
        </div>
        <div class="flex flex-wrap items-center gap-3 text-xs text-[var(--muted-foreground)]">
          <span class="inline-flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-sm inline-block" style="background:var(--chart-1)"></span>小學／初等</span>
          <span class="inline-flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-sm inline-block" style="background:var(--chart-2)"></span>初中／第一階段中學</span>
          <span class="inline-flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-sm inline-block" style="background:var(--chart-4)"></span>高中</span>
          <span class="inline-flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-sm inline-block" style="background:var(--chart-3)"></span>職專／雙軌分途</span>
          <span class="inline-flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-sm inline-block" style="background:var(--chart-5)"></span>高等教育</span>
        </div>
      </div>

      <div class="overflow-x-auto">
        <div class="min-w-[640px] space-y-3">
          <!-- Age Scale Header -->
          <div class="grid grid-cols-12 items-center gap-3 text-xs text-[var(--muted-foreground)] pb-1 border-b border-[var(--border)]">
            <div class="col-span-3 font-semibold">管轄實體</div>
            <div class="col-span-9 relative h-5">
              ${ageTicks.map(age => {
                const leftPct = ((age - minAge) / span) * 100;
                return `<span class="absolute -translate-x-1/2 font-mono tabular-nums" style="left:${leftPct.toFixed(1)}%">${age}歲</span>`;
              }).join('')}
            </div>
          </div>

          <!-- Rows per selected jurisdiction -->
          ${selectedKeys.map(k => {
            const rec = resolveInstitutionEntity(topic.id, k);
            if (!rec || !rec.pathwayVisual) return '';
            const pv = rec.pathwayVisual;
            const compLeft = pv.compulsoryAges ? ((pv.compulsoryAges[0] - minAge) / span) * 100 : 0;
            const compWidth = pv.compulsoryAges ? ((pv.compulsoryAges[1] - pv.compulsoryAges[0]) / span) * 100 : 0;

            return `
              <div class="grid grid-cols-12 items-center gap-3 py-1.5">
                <div class="col-span-3 pr-2">
                  <div class="text-xs font-semibold text-[var(--foreground)]">${escapeHtml(rec.name)}</div>
                  <div class="text-xs text-[var(--muted-foreground)] leading-snug mt-0.5">${escapeHtml(pv.compulsoryLabel)}</div>
                </div>
                <div class="col-span-9 space-y-1">
                  <div class="relative h-9 rounded-lg bg-[var(--card)] border border-[var(--border)] overflow-hidden">
                    ${pv.stages.map(st => {
                      const left = ((st.start - minAge) / span) * 100;
                      const width = ((st.end - st.start) / span) * 100;
                      const isMuted = st.kind === 'pre' || st.kind === 'coord';
                      return `
                        <div
                          class="absolute top-0 bottom-0 flex items-center justify-center px-1 text-center overflow-hidden border-r border-[var(--background)] ${st.kind === 'coord' ? 'border-dashed' : ''}"
                          style="left:${left.toFixed(2)}%; width:${width.toFixed(2)}%; background:${stageColors[st.kind]}; ${isMuted ? '' : 'opacity:0.88;'}"
                          title="${escapeHtml(rec.name)} (${st.start}–${st.end}歲)：${escapeHtml(st.label)}"
                        >
                          <span class="text-xs font-medium truncate ${isMuted ? 'text-[var(--foreground)]' : 'text-[var(--background)] font-semibold'}">${escapeHtml(st.label)}</span>
                        </div>
                      `;
                    }).join('')}
                    ${pv.compulsoryAges ? `
                      <div
                        class="absolute top-0.5 bottom-0.5 rounded pointer-events-none border-2 border-[var(--foreground)]"
                        style="left:${compLeft.toFixed(2)}%; width:${compWidth.toFixed(2)}%;"
                        title="法定義務／強迫教育年齡區間：${pv.compulsoryAges[0]}–${pv.compulsoryAges[1]} 歲"
                      ></div>
                    ` : ''}
                  </div>
                  <div class="text-xs text-[var(--muted-foreground)]">關鍵節點：${escapeHtml(pv.milestone)}</div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    </div>
  `;
}

/* M09 Visual 2: Healthcare Financing Pillars & Care Architecture Matrix (agent.md §2 T X37 & §3.4) */
function renderHealthcareArchitectureVisual(selectedKeys, topic) {
  const levelBadge = lvl => {
    if (lvl === 'high') return `<span class="px-1.5 py-0.5 rounded text-xs font-semibold bg-[var(--primary)] text-[var(--primary-foreground)]">核心支柱</span>`;
    if (lvl === 'mid') return `<span class="px-1.5 py-0.5 rounded text-xs font-medium bg-[var(--secondary)] text-[var(--foreground)] border border-[var(--border)]">重要補充／雙軌</span>`;
    if (lvl === 'low') return `<span class="px-1.5 py-0.5 rounded text-xs text-[var(--muted-foreground)] border border-[var(--border)]">局部／特定群體</span>`;
    if (lvl === 'warn') return `<span class="px-1.5 py-0.5 rounded text-xs font-semibold border border-[var(--warning)] text-[var(--warning)]">主要風險缺口</span>`;
    return `<span class="px-1.5 py-0.5 rounded text-xs text-[var(--muted-foreground)]">不設此項</span>`;
  };

  const colsClass = selectedKeys.length === 2 ? 'md:grid-cols-2' : selectedKeys.length === 3 ? 'md:grid-cols-3' : 'md:grid-cols-2 xl:grid-cols-4';

  return `
    <div class="rounded-xl border border-[var(--border)] bg-[var(--background)] p-4 space-y-3">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 class="text-xs sm:text-sm font-semibold text-[var(--foreground)]">醫療融資支柱與分流保障結構對照（X37 制度架構示意・不生成任意總分）</h3>
          <p class="text-xs text-[var(--muted-foreground)] mt-0.5">同時對照「錢從哪裏來（融資支柱）」、「如何看病（門診守門）」與「生重病誰兜底（財務上限）」。</p>
        </div>
        <button type="button" ${actionAttr(["inspectConcept",'statutory_vs_effective_coverage'])} class="text-xs text-[var(--link)] hover:underline cursor-pointer">
          為何「法定全民覆蓋」不等於零自付？ →
        </button>
      </div>

      <div class="grid grid-cols-1 ${colsClass} gap-3">
        ${selectedKeys.map(k => {
          const rec = resolveInstitutionEntity(topic.id, k);
          if (!rec || !rec.architectureVisual) return '';
          const av = rec.architectureVisual;
          return `
            <div class="rounded-lg border border-[var(--border)] bg-[var(--card)] p-3.5 flex flex-col justify-between gap-3 text-xs">
              <div class="space-y-2">
                <div class="flex items-start justify-between gap-2">
                  <div class="font-editorial font-bold text-sm text-[var(--foreground)]">${escapeHtml(rec.name)}</div>
                  ${renderComparabilityBadge(rec.comparabilityStatus)}
                </div>
                <div class="p-2 rounded bg-[var(--secondary)] font-semibold text-[var(--foreground)] leading-snug">
                  ${escapeHtml(av.archetype)}
                </div>
                <div class="space-y-1.5 pt-1">
                  ${av.pillars.map(p => `
                    <div class="p-2 rounded border border-[var(--border)] bg-[var(--background)] space-y-1">
                      <div class="flex items-center justify-between gap-1">
                        <span class="font-semibold text-[var(--foreground)]">${escapeHtml(p.name)}</span>
                        ${levelBadge(p.level)}
                      </div>
                      <div class="text-[var(--muted-foreground)] leading-snug">${escapeHtml(p.role)}</div>
                    </div>
                  `).join('')}
                </div>
              </div>
              <div class="pt-2 border-t border-[var(--border)] space-y-1.5 text-[var(--muted-foreground)]">
                <div><strong class="text-[var(--foreground)]">門診與分流：</strong>${escapeHtml(av.gatekeeping)}</div>
                <div><strong class="text-[var(--foreground)]">重病財務保護：</strong>${escapeHtml(av.protection)}</div>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;
}

export { renderEducationPathwayVisual, renderHealthcareArchitectureVisual };
