import { renderWorkspacePortability, bindWorkspacePortability } from "./workspace-portability.js";
import { renderResearchActivation } from "../components/research-activation-display.js";
import { PUBLICATION_STATE } from "../../data/publication-state.js";
import { isIllustrativeWorkspace, workspaceTeaching, workspaceTeachingItem } from "../services/data-access.js";
import { researchRepository } from "../../data/repository.js";
import { openInspector, workspaceDraftGate } from "../components/common.js";
import { actionAttr } from "../core/action-markup.js";
import { bindSearchInput } from "../core/events.js";
import { escapeHtml } from "../core/format.js";
import { render } from "../core/router.js";
import { state, updateState } from "../core/state.js";
import { saveLocalWorkspace, updateStudyNotes } from "../core/storage.js";
import { loadedFeature } from "../core/feature-loader.js";
import { renderEvidenceRegistryStatus } from "../../data/evidence-ui.js";
import { renderPhaseAcceptance } from "../../data/research-progress.js";

/* M06 glossary, quiz, source transparency, matrix entrance and notes. */
function inspectConcept(conceptId) {
  if(!isIllustrativeWorkspace()){openInspector('教學內容隔離','此內容尚未逐項覆核',workspaceDraftGate('教學草稿','此入口只供教學示範。'));return; }
  const c = workspaceTeachingItem('CONCEPTS',conceptId);
  if (!c) return;
  const jumpAction = c.relatedInstitutionTopic
    ? ['setView', 'compare', {compareSubTab:'institution',institutionTopic:c.relatedInstitutionTopic}]
    : ['setView', 'compare', {compareSubTab:'data',compareIndicator:c.relatedIndicator}];
  const jumpLabel = c.relatedInstitutionTopic
    ? '前往 M09 世界制度比較查看實例對照 →'
    : '前往並排比較查看相關指標圖表 →';
  const relatedStory = c.relatedStoryId ? workspaceTeachingItem('STORIES',c.relatedStoryId) : null;

  openInspector(
    '概念百科速查',
    c.term,
    `
      <div class="text-xs text-[var(--muted-foreground)] font-mono">${escapeHtml(c.en)} · 參考來源 [${escapeHtml(c.source)}]</div>
      <div class="space-y-1.5">
        <h3 class="font-semibold text-[var(--foreground)]">白話解釋</h3>
        <p class="text-[var(--foreground)]">${escapeHtml(c.summary)}</p>
      </div>
      <div class="p-3.5 rounded-lg border border-[var(--border)] bg-[var(--background)] space-y-1">
        <div class="text-xs font-semibold text-[var(--primary)]">實際例子</div>
        <p class="text-xs text-[var(--foreground)]">${escapeHtml(c.example)}</p>
      </div>
      <div class="p-3.5 rounded-lg border border-[var(--border)] bg-[var(--secondary)] space-y-1">
        <div class="text-xs font-semibold text-[var(--warning)]">常見誤解提醒</div>
        <p class="text-xs text-[var(--foreground)]">${escapeHtml(c.misconception)}</p>
      </div>
      <div class="pt-2 space-y-2">
        ${relatedStory ? `
          <button type="button" ${actionAttr(["closeInspector"],["openStory",relatedStory.id])} class="w-full py-2 px-3 rounded-lg border border-[var(--primary)] bg-[var(--background)] text-[var(--primary)] hover:bg-[var(--secondary)] text-xs font-semibold cursor-pointer">
            閱讀相關 M04 主題故事：${escapeHtml(relatedStory.shortTitle)} →
          </button>
        ` : ''}
        <button type="button" ${actionAttr(['closeInspector'],jumpAction)} class="w-full py-2 px-3 rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] text-xs font-medium cursor-pointer">
          ${jumpLabel}
        </button>
      </div>
    `
  );
}

function renderResearchCacheStatus(){
  const regions=researchRepository.cache.diagnostics();
  const names={catalog:'基本資料目錄',publication:'正式證據發布投影',partitions:'教學分區',publicationIndex:'正式證據索引',teachingIndex:'教學條目索引',observations:'各模式觀測模型',latest:'最新觀測查詢',coverage:'研究覆蓋矩陣',audit:'自動驗收摘要',comparisons:'跨經濟體比較'};
  return `<details id="data-cache-management" class="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 space-y-3">
    <summary class="cursor-pointer font-semibold text-[var(--foreground)]">資料快取管理（本次頁面工作階段）</summary>
    <p class="text-xs text-[var(--muted-foreground)]">重新建立快取只會重新驗證本版資料及建立查詢索引，不會取得新統計、發布草稿或清除已儲存比較組合及筆記。載入新發布版本仍須重新整理網頁。</p>
    <div class="overflow-x-auto"><table class="w-full text-xs text-left whitespace-nowrap"><thead><tr><th class="py-2 pr-3">快取區域</th><th class="py-2 pr-3">就緒／容量</th><th class="py-2 pr-3">命中</th><th class="py-2 pr-3">未命中</th><th class="py-2 pr-3">期限</th></tr></thead><tbody>
    ${Object.entries(regions).map(([name,r])=>`<tr class="border-t border-[var(--border)]"><th class="py-2 pr-3 font-normal">${escapeHtml(names[name]||name)}</th><td class="pr-3">${r.ready}／${r.capacity}</td><td class="pr-3">${r.hits}</td><td class="pr-3">${r.misses}</td><td class="pr-3">${r.ttlMs===null?'本發布版本':r.ttlMs/60000+' 分鐘'}</td></tr>`).join('')}
    </tbody></table></div>
    <button type="button" ${actionAttr(["rebuildResearchCache"])} class="border border-[var(--border)] rounded-lg px-3 py-2 text-xs font-medium hover:bg-[var(--secondary)]">重新建立資料快取</button>
  </details>`;
}

function renderLearnView() {
  const tab = state.learnSubTab;
  if(!isIllustrativeWorkspace()&&['glossary','quiz'].includes(tab))return workspaceDraftGate('Learn 學習中心','概念百科的數值例子及小測收錄教學材料。')+`<div class="mt-4"><button type="button" ${actionAttr(["setView",'learn',{learnSubTab:'sources'}])} class="border border-[var(--border)] rounded-lg px-4 py-2 text-[var(--link)]">來源、資料狀態及階段驗收 →</button></div>`;
  const gq = state.glossaryQuery.trim().toLowerCase();
  const filteredConcepts = tab==='glossary'?workspaceTeaching('CONCEPTS').filter(c =>
    !gq || c.term.toLowerCase().includes(gq) || c.en.toLowerCase().includes(gq) || c.summary.toLowerCase().includes(gq)
  ):[];

  return `
    <div class="space-y-6">
      <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div class="space-y-1">
          <h1 class="font-editorial text-2xl font-bold text-[var(--foreground)]">Learn 學習中心與資料透明說明（M06）</h1>
          <p class="text-xs sm:text-sm text-[var(--muted-foreground)]">
            掌握容易混淆的經濟與社會統計概念、檢視官方來源及基本資料查核索引，並追蹤 100 個研究角度的階段覆蓋進度。
          </p>
        </div>

        <div class="flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--card)] p-1 overflow-x-auto whitespace-nowrap self-start">
          <button type="button" ${actionAttr(["setView",'learn',{learnSubTab:'glossary'}])} class="px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer ${tab === 'glossary' ? 'pill-active' : 'text-[var(--muted-foreground)]'}">
            概念百科
          </button>
          <button type="button" ${actionAttr(["setView",'learn',{learnSubTab:'quiz'}])} class="px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer ${tab === 'quiz' ? 'pill-active' : 'text-[var(--muted-foreground)]'}">
            概念小測（附解析）
          </button>
          <button type="button" ${actionAttr(["setView",'learn',{learnSubTab:'sources'}])} class="px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer ${tab === 'sources' ? 'pill-active' : 'text-[var(--muted-foreground)]'}">
            來源與資料狀態
          </button>
          <button type="button" ${actionAttr(["setView",'learn',{learnSubTab:'coverage'}])} class="px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer ${tab === 'coverage' ? 'pill-active' : 'text-[var(--muted-foreground)]'}">
            100 角度獨立矩陣
          </button>
        </div>
      </div>

      ${tab === 'glossary' ? `
        <section class="space-y-4">
          <div class="max-w-md">
            <label for="glossary-search" class="sr-only">搜尋概念</label>
            <input id="glossary-search" type="search" value="${escapeHtml(state.glossaryQuery)}" placeholder="搜尋概念（如 PPP、GNI、通縮、進口、基尼、非貿易）" class="w-full px-3.5 py-2 rounded-lg border border-[var(--border)] bg-[var(--card)] text-sm text-[var(--foreground)] placeholder:text-[var(--placeholder)]" />
          </div>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            ${filteredConcepts.map(c => `
              <article class="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 space-y-3">
                <div class="flex items-start justify-between gap-2">
                  <div>
                    <h2 class="font-editorial text-lg font-bold text-[var(--foreground)]">${escapeHtml(c.term)}</h2>
                    <div class="text-xs font-mono text-[var(--muted-foreground)]">${escapeHtml(c.en)} · [${escapeHtml(c.source)}]</div>
                  </div>
                  <div class="flex flex-col items-end gap-1 shrink-0">
                    ${c.relatedStoryId ? `<button type="button" ${actionAttr(["openStory",c.relatedStoryId])} class="text-xs font-semibold text-[var(--primary)] hover:underline cursor-pointer">讀主題故事 →</button>` : ''}
                    ${c.relatedInstitutionTopic
                      ? `<button type="button" ${actionAttr(["setView",'compare',{compareSubTab:'institution',institutionTopic:c.relatedInstitutionTopic}])} class="text-xs text-[var(--link)] hover:underline cursor-pointer">看制度對照 →</button>`
                      : `<button type="button" ${actionAttr(["setView",'compare',{compareSubTab:'data',compareIndicator:c.relatedIndicator}])} class="text-xs text-[var(--link)] hover:underline cursor-pointer">看相關圖表 →</button>`
                    }
                  </div>
                </div>
                <p class="text-sm text-[var(--foreground)] leading-relaxed">${escapeHtml(c.summary)}</p>
                <div class="p-3 rounded-lg bg-[var(--background)] border border-[var(--border)] text-xs text-[var(--foreground)]">
                  <strong class="text-[var(--primary)]">實例：</strong>${escapeHtml(c.example)}
                </div>
                <div class="p-3 rounded-lg bg-[var(--secondary)] text-xs text-[var(--foreground)]">
                  <strong class="text-[var(--warning)]">誤解辨析：</strong>${escapeHtml(c.misconception)}
                </div>
              </article>
            `).join('')}
          </div>
        </section>
      ` : tab === 'quiz' ? `
        <!-- Interactive Concept Quiz with Detailed Explanations (agent.md M06) -->
        <section class="space-y-4 max-w-3xl">
          <div class="p-4 rounded-xl border border-[var(--border)] bg-[var(--card)] text-xs text-[var(--muted-foreground)]">
            每題作答後均提供完整解析及相關概念入口，幫助分辨統計定義與常見誤讀（不記錄個人成績至伺服器）。
          </div>
          ${workspaceTeaching('QUIZ_ITEMS').map((q, qIdx) => {
            const picked = state.quizAnswers[q.id];
            const answered = picked !== undefined;
            const correct = picked === q.answer;
            return `
              <article class="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 space-y-4">
                <div class="font-semibold text-base text-[var(--foreground)]">
                  <span class="text-[var(--primary)] font-mono mr-1.5">Q${qIdx + 1}.</span>${escapeHtml(q.question)}
                </div>
                <div class="space-y-2">
                  ${q.options.map((opt, oIdx) => {
                    let btnClass = 'border-[var(--border)] bg-[var(--background)] hover:border-[var(--primary)]';
                    if (answered) {
                      if (oIdx === q.answer) btnClass = 'border-[var(--success)] bg-[var(--secondary)] font-semibold';
                      else if (oIdx === picked && !correct) btnClass = 'border-[var(--error)] bg-[var(--secondary)]';
                    }
                    return `
                      <button type="button" ${actionAttr(["answerQuiz",q.id,oIdx])} class="w-full text-left px-4 py-2.5 rounded-lg border text-sm transition-colors cursor-pointer ${btnClass}">
                        <span class="font-mono text-xs mr-2 text-[var(--muted-foreground)]">${String.fromCharCode(65 + oIdx)}.</span>${escapeHtml(opt)}
                      </button>
                    `;
                  }).join('')}
                </div>
                ${answered ? `
                  <div class="p-4 rounded-lg border ${correct ? 'border-[var(--success)]' : 'border-[var(--warning)]'} bg-[var(--background)] space-y-2 text-xs">
                    <div class="font-semibold ${correct ? 'text-[var(--success)]' : 'text-[var(--warning)]'}">
                      ${correct ? '✓ 回答正確！' : `參考答案為 ${String.fromCharCode(65 + q.answer)}`}
                    </div>
                    <p class="text-[var(--foreground)] leading-relaxed">${escapeHtml(q.explanation)}</p>
                    <button type="button" ${actionAttr(["inspectConcept",q.conceptId])} class="text-[var(--link)] hover:underline cursor-pointer">
                      開啟相關概念百科詳解 →
                    </button>
                  </div>
                ` : ''}
              </article>
            `;
          }).join('')}
        </section>
      ` : tab === 'sources' ? `
        <section class="space-y-5">
          <!-- Data Status Legend -->
          <div class="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 space-y-3">
            <h2 class="font-editorial text-lg font-bold text-[var(--foreground)]">資料狀態與主張類型透明規範（§6.6 &amp; §7.1）</h2>
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              <div class="p-3 rounded-lg border border-[var(--border)] bg-[var(--background)]">
                <div class="font-semibold text-[var(--success)]">reported（已公布統計）</div>
                <p class="text-[var(--muted-foreground)] mt-1">官方已發布實績，保留版本並註明未來仍可能修訂。</p>
              </div>
              <div class="p-3 rounded-lg border border-[var(--border)] bg-[var(--background)]">
                <div class="font-semibold text-[var(--primary)]">estimate / forecast</div>
                <p class="text-[var(--muted-foreground)] mt-1">機構估算或預測，必須與已公布實績分離顯示。</p>
              </div>
              <div class="p-3 rounded-lg border border-[var(--border)] bg-[var(--background)]">
                <div class="font-semibold text-[var(--warning)]">illustrative（目前原型狀態）</div>
                <p class="text-[var(--muted-foreground)] mt-1">教學或原型示範數據，禁止進入正式排名或官方匯出。</p>
              </div>
              <div class="p-3 rounded-lg border border-[var(--border)] bg-[var(--background)]">
                <div class="font-semibold text-[var(--foreground)]">null（明確缺失）</div>
                <p class="text-[var(--muted-foreground)] mt-1">缺乏同口徑或該年數據時保留 null，絕不填作 0。</p>
              </div>
            </div>
          </div>

          <div class="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 space-y-2">
            <h2 class="font-editorial text-lg font-bold text-[var(--foreground)]">正式資料發布版本</h2>
            <p class="text-sm text-[var(--muted-foreground)]">${escapeHtml(PUBLICATION_STATE.activeReleaseId||'尚無正式發布版本')} · ${PUBLICATION_STATE.publicationDate||'待獨立覆核及發布授權'}</p>
            <p class="text-sm">實績 ${PUBLICATION_STATE.counts.reported} 筆 · 估計 ${PUBLICATION_STATE.counts.estimate} 筆 · 預測 ${PUBLICATION_STATE.counts.forecast} 筆</p>
            <a class="text-[var(--primary)] text-sm underline" target="_blank" rel="noopener noreferrer" href="https://github.com/lok274/global-economy-explorer/blob/gh-pages/docs/publication-pipeline.md">正式發布、版本紀錄與回滾流程</a>
            <div class="mt-3"><a class="inline-flex px-3 py-2 rounded-md bg-[var(--primary)] text-white text-sm font-semibold" href="./governance.html">開啟資料治理及審計管理控制台 →</a></div>
          </div>
          ${renderResearchActivation(state.compareDataMode,{detail:true})}
          ${renderEvidenceRegistryStatus()}
          ${renderPhaseAcceptance()}
          ${renderResearchCacheStatus()}

           <!-- Phase 4 Local Learning Progress & Study Notes (agent.md §10.3 & §13) -->
          <div class="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 space-y-4">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 class="font-editorial text-lg font-bold text-[var(--foreground)]">本機學習進度與研究筆記（Phase 4 · 僅存本機瀏覽器）</h2>
                <p class="text-xs text-[var(--muted-foreground)] mt-0.5">
                  依據 <code class="text-[var(--code-foreground)]">agent.md §10.3</code>：進度、已儲存比較組合與筆記僅儲存於你目前的裝置瀏覽器（不傳送至伺服器），清除瀏覽資料將遺失。
                </p>
              </div>
              <button type="button" ${actionAttr(["resetLocalWorkspace"])} class="px-3 py-1.5 rounded-lg border border-[var(--error)] text-[var(--error)] hover:bg-[var(--secondary)] text-xs font-medium cursor-pointer">
                重設本機學習紀錄
              </button>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div class="p-3 rounded-lg border border-[var(--border)] bg-[var(--background)]">
                <div class="text-[var(--muted-foreground)]">概念小測作答進度</div>
                <div class="font-editorial text-lg font-bold text-[var(--foreground)] tabular-nums mt-0.5">${Object.keys(state.quizAnswers).length} / ${researchRepository.teaching.quizItemCount()} 題</div>
              </div>
              <div class="p-3 rounded-lg border border-[var(--border)] bg-[var(--background)]">
                <div class="text-[var(--muted-foreground)]">已儲存比較組合</div>
                <div class="font-editorial text-lg font-bold text-[var(--foreground)] tabular-nums mt-0.5">${state.savedComparisons.length} 組</div>
                <button type="button" ${actionAttr(["setView",'compare',{compareSubTab:'data'}])} class="text-xs mt-1 text-[var(--link)] hover:underline cursor-pointer">管理比較組合 →</button>
              </div>
              <div class="p-3 rounded-lg border border-[var(--border)] bg-[var(--background)]">
                <div class="text-[var(--muted-foreground)]">探究筆記字數</div>
                <div class="font-editorial text-lg font-bold text-[var(--foreground)] tabular-nums mt-0.5">${state.studyNotes.length} 字</div>
              </div>
            </div>

            <div class="space-y-1.5">
              <label for="study-notes-input" class="block text-xs font-semibold text-[var(--foreground)]">個人探究筆記（自動儲存於本機）：</label>
              <textarea id="study-notes-input" rows="3" placeholder="記錄你的跨國比較觀察、待查證問題或課堂思考重點…" class="w-full px-3.5 py-2 rounded-lg border border-[var(--border)] bg-[var(--background)] text-xs sm:text-sm text-[var(--foreground)] placeholder:text-[var(--placeholder)]">${escapeHtml(state.studyNotes)}</textarea>
            </div>
          </div>

          ${renderWorkspacePortability()}

          <!-- Source Registry Table -->
          <div class="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 space-y-3">
            <h2 class="font-editorial text-lg font-bold text-[var(--foreground)]">候選官方資料與方法來源目錄（對齊 agent.md §16）</h2>
            <div class="overflow-x-auto">
              <table class="w-full text-xs text-left border-collapse min-w-[600px]">
                <thead>
                  <tr class="border-b border-[var(--border)] text-[var(--muted-foreground)]">
                    <th class="py-2 pr-3">編號</th>
                    <th class="py-2 px-3">機構與資料集</th>
                    <th class="py-2 px-3">涵蓋範圍</th>
                    <th class="py-2 pl-3">更新周期</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-[var(--border)]">
                  ${Object.values(researchRepository.catalog.sourceDirectory()).map(s => `
                    <tr>
                      <td class="py-2.5 pr-3 font-mono font-semibold text-[var(--primary)]">${escapeHtml(s.id)}</td>
                      <td class="py-2.5 px-3">
                        <div class="font-semibold text-[var(--foreground)]">${escapeHtml(s.org)}</div>
                        <a class="text-[var(--link)] hover:underline" href="${escapeHtml(s.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(s.dataset)}</a>
                      </td>
                      <td class="py-2.5 px-3 text-[var(--foreground)]">${escapeHtml(s.scope)}</td>
                      <td class="py-2.5 pl-3 text-[var(--muted-foreground)]">${escapeHtml(s.cycle)}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      ` : `
        ${loadedFeature('coverage').renderCoverageMatrix()}
      `}
    </div>
  `;
}

function answerQuiz(qId, optIdx) {
  const q=workspaceTeachingItem('QUIZ_ITEMS',qId);
  if(!q||!Number.isInteger(optIdx)||optIdx<0||optIdx>=q.options.length)return false;
  if(!updateState({quizAnswers:{...state.quizAnswers,[qId]:optIdx}},'learn/quiz'))return false;
  saveLocalWorkspace();
  render();
}

function bindLearnEvents(){
  bindWorkspacePortability();
  const notesEl = document.getElementById('study-notes-input');
  if (notesEl) {
    notesEl.addEventListener('input', e => updateStudyNotes(e.target.value));
  }
  bindSearchInput('glossary-search','glossaryQuery');
}

export { answerQuiz, bindLearnEvents, inspectConcept, renderLearnView };
