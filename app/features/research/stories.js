import { isIllustrativeWorkspace, workspaceTeaching } from "../../services/data-access.js";
import { openInspector, renderClaimBadge, workspaceDraftGate } from "../../components/common.js";
import { actionAttr } from "../../core/action-markup.js";
import { escapeHtml } from "../../core/format.js";
import { render, setView } from "../../core/router.js";
import { state, updateState } from "../../core/state.js";
import { formatRichInstitutionalText } from "../compare/institutions.js";
import { renderStoryVisual } from "./story-visuals.js";
import { getEconomyById } from "../../services/comparison.js";

/* M04 thematic stories, role/step actions and illustrations. */
/* M04 Thematic Story Navigation, Citations Drawer & Interactive Visuals (agent.md §5 M04 / §2 G25-G26 / V05-V06) */
function openStory(storyId, stepIdx = 0) {
  const target = workspaceTeaching('STORIES').find(s => s.id === storyId) || workspaceTeaching('STORIES')[0];
  if(!target)return false;
  return setView('research',{labSubTab:'stories',activeStoryId:target.id,activeStoryStep:Math.max(0,Math.min(stepIdx,target.steps.length-1)),activeStoryRole:0});
}

function selectStoryStep(idx) {
  const story = workspaceTeaching('STORIES').find(s => s.id === state.activeStoryId) || workspaceTeaching('STORIES')[0];
  if(!story)return false;
  if(!updateState({activeStoryStep:Math.max(0, Math.min(idx, story.steps.length - 1))},'stories/activeStoryStep'))return false;
  render();
}

function selectStoryRole(idx) {
  const story = workspaceTeaching('STORIES').find(s => s.id === state.activeStoryId) || workspaceTeaching('STORIES')[0];
  if(!story)return false;
  if(!updateState({activeStoryRole:Math.max(0, Math.min(idx, story.roles.length - 1))},'stories/activeStoryRole'))return false;
  render();
}

function setSmartphoneAccountingView(mode) {
  if(!updateState({smartphoneAccountingView:mode === 'gross' ? 'gross' : 'tiva'},'stories/smartphoneAccountingView'))return false;
  render();
}

function inspectStoryCitations(storyId) {
  if(!isIllustrativeWorkspace()){openInspector('教學內容隔離','此內容尚未逐項覆核',workspaceDraftGate('教學草稿','此入口只供教學示範。'));return; }
  const story = workspaceTeaching('STORIES').find(s => s.id === storyId) || workspaceTeaching('STORIES')[0];
  openInspector(
    `M04 主題故事來源、圖表性質與推論限制`,
    story.shortTitle,
    `
      <div class="p-3.5 rounded-lg border border-[var(--border)] bg-[var(--secondary)] space-y-1.5 text-xs">
        <div class="font-semibold text-[var(--foreground)]">圖表與敘事性質標示（§5 M04 驗收要求）</div>
        <p class="text-[var(--muted-foreground)] leading-relaxed">${escapeHtml(story.visualNatureBadge)}</p>
      </div>

      <div class="space-y-2">
        <h3 class="text-xs font-semibold uppercase tracking-wide text-[var(--muted-foreground)]">可追溯官方與國際研究來源（Citations）</h3>
        <div class="space-y-2.5">
          ${(story.citations || []).map((cit, i) => `
            <div class="p-3.5 rounded-lg border border-[var(--border)] bg-[var(--background)] space-y-1 text-xs">
              <div class="flex items-center justify-between gap-2">
                <span class="font-semibold text-[var(--foreground)]">[${i + 1}] ${escapeHtml(cit.org)}</span>
                <span class="px-1.5 py-0.5 rounded bg-[var(--secondary)] text-[var(--muted-foreground)] font-mono">${escapeHtml(cit.year)}</span>
              </div>
              <div class="text-[var(--foreground)]">${escapeHtml(cit.doc)}</div>
              <a href="${escapeHtml(cit.url)}" target="_blank" rel="noopener noreferrer" class="inline-block text-[var(--link)] hover:underline break-all pt-0.5">${escapeHtml(cit.url)} ↗</a>
            </div>
          `).join('')}
        </div>
      </div>

      <div class="p-3.5 rounded-lg border border-[var(--border)] bg-[var(--background)] space-y-1 text-xs">
        <div class="font-semibold text-[var(--warning)]">! 資料邊界與推論限制</div>
        <p class="text-[var(--foreground)] leading-relaxed">${escapeHtml(story.limitations)}</p>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
        ${story.linkedM09Topic ? `
          <button type="button" ${actionAttr(["closeInspector"],["setView",'compare',{compareSubTab:'institution',institutionTopic:story.linkedM09Topic}])} class="py-2 px-3 rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] text-xs font-medium cursor-pointer">
            前往 M09 對照相關制度 →
          </button>
        ` : ''}
        <button type="button" ${actionAttr(["closeInspector"],["setView",'research',{labSubTab:'graph'}])} class="py-2 px-3 rounded-lg border border-[var(--border)] bg-[var(--background)] hover:bg-[var(--secondary)] text-xs font-medium cursor-pointer">
          前往 M07 跨面向關聯圖 →
        </button>
      </div>
    `
  );
}

function renderStoryWorkbench() {
  // M04 active story resolution
  const activeStory = workspaceTeaching('STORIES').find(s => s.id === state.activeStoryId) || workspaceTeaching('STORIES')[0];
  const storyStepIdx = Math.max(0, Math.min(state.activeStoryStep || 0, activeStory.steps.length - 1));
  const activeStep = activeStory.steps[storyStepIdx];
  const storyRoleIdx = Math.max(0, Math.min(state.activeStoryRole || 0, activeStory.roles.length - 1));
  const activeStoryRole = activeStory.roles[storyRoleIdx];

  return `
        <!-- M04 Thematic Stories Workbench (agent.md §5 M04 / §2 G25-G26 / V05-V06 / §7 Story) -->
        <section class="space-y-5">
          <!-- Story Selector Cards -->
          <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
            ${workspaceTeaching('STORIES').map(st => {
              const isCurrent = st.id === activeStory.id;
              return `
                <button
                  type="button"
                  ${actionAttr(["openStory",st.id,0])}
                  class="text-left p-4 rounded-xl border transition-colors cursor-pointer flex flex-col justify-between gap-2 ${isCurrent ? 'border-[var(--primary)] bg-[var(--card)] ring-1 ring-[var(--primary)]' : 'border-[var(--border)] bg-[var(--card)] hover:border-[var(--primary)]'}"
                >
                  <div class="space-y-1.5">
                    <div class="flex items-center justify-between gap-2 text-xs">
                      <span class="font-semibold ${isCurrent ? 'text-[var(--primary)]' : 'text-[var(--muted-foreground)]'}">${escapeHtml(st.shortTitle)}</span>
                      <span class="px-2 py-0.5 rounded bg-[var(--secondary)] text-[var(--muted-foreground)] font-mono">${st.steps.length} 步驟 · ${st.roles.length} 角色</span>
                    </div>
                    <div class="font-editorial font-bold text-sm sm:text-base text-[var(--foreground)] leading-snug">${escapeHtml(st.title)}</div>
                  </div>
                  <div class="text-xs text-[var(--muted-foreground)] pt-1 border-t border-[var(--border)] flex items-center justify-between">
                    <span class="truncate">${escapeHtml(st.categoryBadge)}</span>
                    <span class="shrink-0 font-medium ${isCurrent ? 'text-[var(--primary)]' : 'text-[var(--link)]'}">${isCurrent ? '閱讀中 ●' : '切換 →'}</span>
                  </div>
                </button>
              `;
            }).join('')}
          </div>

          <!-- Active Story Editorial Workspace -->
          <article class="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 sm:p-6 space-y-6">
            <!-- Header & Core Question -->
            <div class="space-y-4 pb-5 border-b border-[var(--border)]">
              <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div class="flex flex-wrap items-center gap-2">
                  <span class="px-2.5 py-1 rounded-md bg-[var(--secondary)] font-semibold text-[var(--primary)]">${escapeHtml(activeStory.categoryBadge)}</span>
                  <span class="px-2.5 py-1 rounded-md border border-[var(--border)] text-[var(--muted-foreground)]">圖表標示：${escapeHtml(activeStory.visualNatureBadge)}</span>
                </div>
                <button type="button" ${actionAttr(["inspectStoryCitations",activeStory.id])} class="px-3 py-1.5 rounded-lg border border-[var(--primary)] text-[var(--primary)] hover:bg-[var(--secondary)] font-semibold cursor-pointer shrink-0">
                  檢視原始研究與官方來源 (${activeStory.citations.length}) →
                </button>
              </div>

              <h2 class="font-editorial text-xl sm:text-2xl font-bold text-[var(--foreground)] leading-snug">
                ${escapeHtml(activeStory.title)}
              </h2>

              <div class="p-4 rounded-lg bg-[var(--secondary)] border-l-4 border-[var(--primary)] space-y-1">
                <div class="text-xs font-semibold text-[var(--primary)]">核心研究問題（Core Question）</div>
                <div class="font-editorial text-sm sm:text-base font-semibold text-[var(--foreground)] leading-relaxed">${escapeHtml(activeStory.question)}</div>
              </div>

              <p class="text-sm text-[var(--muted-foreground)] leading-relaxed">${escapeHtml(activeStory.summary)}</p>
            </div>

            <!-- Interactive Mechanism / Institutional Visual Diagram -->
            ${renderStoryVisual(activeStory)}

            <!-- Step-by-Step Guided Path (步驟 1..N) -->
            <div class="space-y-4">
              <div class="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 class="font-editorial text-lg font-bold text-[var(--foreground)]">跨國傳導與制度路徑（逐步拆解）</h3>
                  <p class="text-xs text-[var(--muted-foreground)]">點選下方步驟追蹤價值或制度責任如何跨地區流轉，每一步均標明證據性質與對應檔案。</p>
                </div>
                <div class="flex items-center gap-2 text-xs">
                  <button
                    type="button"
                    ${actionAttr(["selectStoryStep",storyStepIdx - 1])}
                    ${storyStepIdx === 0 ? 'disabled' : ''}
                    class="px-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--background)] font-medium ${storyStepIdx === 0 ? 'opacity-40 cursor-not-allowed' : 'hover:border-[var(--primary)] cursor-pointer'}"
                  >
                    ← 上一步
                  </button>
                  <span class="font-mono text-[var(--muted-foreground)] tabular-nums">${storyStepIdx + 1} / ${activeStory.steps.length}</span>
                  <button
                    type="button"
                    ${actionAttr(["selectStoryStep",storyStepIdx + 1])}
                    ${storyStepIdx >= activeStory.steps.length - 1 ? 'disabled' : ''}
                    class="px-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--background)] font-medium ${storyStepIdx >= activeStory.steps.length - 1 ? 'opacity-40 cursor-not-allowed' : 'hover:border-[var(--primary)] cursor-pointer'}"
                  >
                    下一步 →
                  </button>
                </div>
              </div>

              <!-- Stepper Pills -->
              <div class="grid grid-cols-1 sm:grid-cols-2 ${activeStory.steps.length === 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-5'} gap-2">
                ${activeStory.steps.map((st, idx) => {
                  const isAct = idx === storyStepIdx;
                  return `
                    <button
                      type="button"
                      ${actionAttr(["selectStoryStep",idx])}
                      class="text-left p-3 rounded-lg border text-xs transition-colors cursor-pointer ${isAct ? 'pill-active' : 'border-[var(--border)] bg-[var(--background)] hover:border-[var(--primary)]'}"
                    >
                      <div class="font-mono text-xs ${isAct ? 'opacity-90' : 'text-[var(--muted-foreground)]'}">步驟 0${idx + 1}</div>
                      <div class="font-semibold mt-0.5 line-clamp-2">${escapeHtml(st.title)}</div>
                    </button>
                  `;
                }).join('')}
              </div>

              <!-- Active Step Detail Card -->
              <div class="rounded-xl border border-[var(--border)] bg-[var(--background)] p-5 space-y-4">
                <div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border)] text-xs">
                  <div class="flex flex-wrap items-center gap-2">
                    <span class="px-2 py-0.5 rounded bg-[var(--primary)] text-[var(--primary-foreground)] font-mono font-semibold">STEP 0${storyStepIdx + 1}</span>
                    <span class="font-semibold text-[var(--foreground)]">${escapeHtml(activeStep.locationTag)}</span>
                    ${renderClaimBadge(activeStep.claimType)}
                  </div>
                  <span class="font-mono text-[var(--muted-foreground)]">參考來源：[${escapeHtml(activeStep.sourceCode)}]</span>
                </div>

                <h4 class="font-editorial text-lg sm:text-xl font-bold text-[var(--foreground)]">
                  ${escapeHtml(activeStep.title)}
                </h4>

                <p class="text-sm sm:text-base text-[var(--foreground)] leading-relaxed">
                  ${formatRichInstitutionalText(activeStep.narrative)}
                </p>

                <div class="p-3.5 rounded-lg border border-[var(--border)] bg-[var(--card)] space-y-1 text-xs">
                  <div class="font-semibold text-[var(--primary)]">${escapeHtml(activeStep.evidenceTitle)}</div>
                  <p class="text-[var(--muted-foreground)] leading-relaxed">${escapeHtml(activeStep.evidenceText)}</p>
                </div>

                <div class="flex flex-wrap items-center gap-2 pt-1">
                  ${activeStep.economyJump ? `
                    <button type="button" ${actionAttr(["openEconomyProfile",activeStep.economyJump.id,activeStep.economyJump.module])} class="px-3.5 py-2 rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] text-xs font-medium cursor-pointer">
                      ${escapeHtml(activeStep.economyJump.label)} →
                    </button>
                  ` : ''}
                  ${activeStep.conceptJump ? `
                    <button type="button" ${actionAttr(["inspectConcept",activeStep.conceptJump.id])} class="px-3.5 py-2 rounded-lg border border-[var(--border)] bg-[var(--card)] hover:border-[var(--primary)] text-xs font-medium text-[var(--foreground)] cursor-pointer">
                      ${escapeHtml(activeStep.conceptJump.label)} →
                    </button>
                  ` : ''}
                </div>
              </div>
            </div>

            <!-- Stakeholder Role Perspectives Switcher (agent.md §4 V05 不同角色視角) -->
            <div class="rounded-xl border border-[var(--border)] bg-[var(--background)] p-5 space-y-4">
              <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 class="font-editorial text-lg font-bold text-[var(--foreground)]">切換持份者角色視角（V05 誰受惠、誰承擔成本與兩難）</h3>
                  <p class="text-xs text-[var(--muted-foreground)]">同一條全球供應鏈或社會制度，站在不同位置的人面對截然不同的收益、風險與決策張力。</p>
                </div>
                <div class="flex flex-wrap gap-1.5">
                  ${activeStory.roles.map((r, rIdx) => `
                    <button
                      type="button"
                      ${actionAttr(["selectStoryRole",rIdx])}
                      class="px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer ${rIdx === storyRoleIdx ? 'pill-active' : 'border-[var(--border)] bg-[var(--card)] hover:border-[var(--primary)]'}"
                    >
                      ${escapeHtml(r.name)}
                    </button>
                  `).join('')}
                </div>
              </div>

              <div class="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                <div class="p-4 rounded-lg border border-[var(--border)] bg-[var(--card)] space-y-1.5">
                  <div class="font-semibold text-[var(--success)]">✓ 相對收益與制度優勢</div>
                  <p class="text-[var(--foreground)] leading-relaxed">${escapeHtml(activeStoryRole.benefit)}</p>
                </div>
                <div class="p-4 rounded-lg border border-[var(--border)] bg-[var(--card)] space-y-1.5">
                  <div class="font-semibold text-[var(--error)]">! 承擔成本與現實風險</div>
                  <p class="text-[var(--foreground)] leading-relaxed">${escapeHtml(activeStoryRole.cost)}</p>
                </div>
                <div class="p-4 rounded-lg border border-[var(--border)] bg-[var(--secondary)] space-y-1.5">
                  <div class="font-semibold text-[var(--warning)]">⇄ 核心制度／經營兩難</div>
                  <p class="text-[var(--foreground)] leading-relaxed">${escapeHtml(activeStoryRole.dilemma)}</p>
                </div>
              </div>
            </div>

            <!-- Linked Economies & Concepts Deep-Link Strip -->
            <div class="rounded-xl border border-[var(--border)] bg-[var(--background)] p-4 space-y-3 text-xs">
              <div class="font-semibold text-[var(--foreground)]">本故事串連的經濟體檔案與核心概念（點擊直接跳轉）</div>
              <div class="flex flex-wrap gap-2">
                ${activeStory.linkedEconomies.map(le => {
                  const ecObj = getEconomyById(le.id);
                  return `
                    <button
                      type="button"
                      ${actionAttr(["openEconomyProfile",le.id,le.module])}
                      class="px-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--card)] hover:border-[var(--primary)] text-left cursor-pointer transition-colors"
                    >
                      <span class="font-semibold text-[var(--link)]">${escapeHtml(ecObj ? ecObj.name : le.id)} (${le.module})</span>
                      <span class="text-[var(--muted-foreground)]"> · ${escapeHtml(le.role)}</span>
                    </button>
                  `;
                }).join('')}
              </div>
              <div class="flex flex-wrap items-center gap-2 pt-2 border-t border-[var(--border)]">
                <span class="text-[var(--muted-foreground)]">關聯概念百科：</span>
                ${activeStory.linkedConcepts.map(cid => {
                  const cObj = workspaceTeaching('CONCEPTS').find(x => x.id === cid);
                  if (!cObj) return '';
                  return `
                    <button type="button" ${actionAttr(["inspectConcept",cid])} class="px-2.5 py-1 rounded-md bg-[var(--secondary)] text-[var(--foreground)] hover:text-[var(--primary)] font-medium cursor-pointer">
                      📖 ${escapeHtml(cObj.term)}
                    </button>
                  `;
                }).join('')}
              </div>
            </div>

            <!-- Reflection Questions & Methodological Limitations -->
            <div class="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
              <div class="p-4 rounded-xl border border-[var(--border)] bg-[var(--secondary)] space-y-2">
                <div class="font-semibold text-sm text-[var(--foreground)]">延伸思考題（開放探究・不設標準答案）</div>
                <ol class="list-decimal pl-5 space-y-1.5 text-[var(--foreground)] leading-relaxed">
                  ${activeStory.reflections.map(rf => `<li>${escapeHtml(rf)}</li>`).join('')}
                </ol>
              </div>
              <div class="p-4 rounded-xl border border-[var(--border)] bg-[var(--background)] flex flex-col justify-between gap-3">
                <div class="space-y-1.5">
                  <div class="font-semibold text-sm text-[var(--warning)]">! 資料邊界與推論限制（§5 M04 / §15）</div>
                  <p class="text-[var(--muted-foreground)] leading-relaxed">${escapeHtml(activeStory.limitations)}</p>
                </div>
                <div class="flex flex-wrap gap-2">
                  <button type="button" ${actionAttr(["inspectStoryCitations",activeStory.id])} class="text-[var(--link)] hover:underline font-medium cursor-pointer">
                    開啟來源抽屜核對官方文獻網址 →
                  </button>
                </div>
              </div>
            </div>
          </article>
        </section>
      `;
}

export { inspectStoryCitations, openStory, renderStoryWorkbench, selectStoryRole, selectStoryStep, setSmartphoneAccountingView };
