import { renderGdpResearchQuestions } from "../../components/research-activation-display.js";
import { isFeatureEnabled } from "../../core/configuration.js";
import { isIllustrativeWorkspace } from "../../services/data-access.js";
import { researchRepository } from "../../../data/repository.js";
import { renderClaimBadge, showToast } from "../../components/common.js";
import { actionAttr } from "../../core/action-markup.js";
import { bindSearchInput } from "../../core/events.js";
import { escapeHtml } from "../../core/format.js";
import { render, setView } from "../../core/router.js";
import { state, updateState } from "../../core/state.js";
import { buildM12MarkdownReport } from "../../services/research-report.js";
import { COMPARISON_DATA_MODES } from "../../../data/comparison-engine.js";
import { evidenceHttps, evidenceLocatorText } from "../../../data/evidence-contracts.js";
import { M12_RETRIEVAL_VERSION, M12_ROLES, runM12GroundedRetrieval } from "../../../data/m12-retrieval.js";

/* M12 assistant UI, query controls and teacher preview. */
function renderM12RetrievalResult(ret){
  const e=escapeHtml, I=ret.intent;
  const names=ids=>ids.map(id=>researchRepository.catalog.listEconomies().find(x=>x.id===id)?.name||id).join('、')||'未指定';
  const status={idle:'等待查詢',clarify:'需要釐清',matched:'找到符合條目',partial:'部分符合／仍有缺口',empty:'未有直接證據',blocked:'驗證未通過'}[ret.status];
  return `<div data-m12-status="${e(ret.status)}" class="rounded-xl border border-[var(--border)] bg-[var(--background)] p-4 sm:p-5 space-y-4">
    <div class="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[var(--border)]"><h3 class="font-semibold text-sm">${e(status)}</h3><span class="text-xs font-mono text-[var(--muted-foreground)]">顯示 ${ret.facts.length} / ${ret.totalMatches} 條 · ${ret.sources.length} 個實際來源版本</span></div>
    ${ret.status==='idle'?'':`<div class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[var(--muted-foreground)]"><div>經濟體：<strong>${e(names(I.economyIds))}</strong></div><div>指標：<strong>${e(I.indicatorIds.map(id=>researchRepository.catalog.indicatorMap()[id].name).join('、')||'未指定／概念研究')}</strong></div><div>期間：<strong>${e(I.years.join('、')||(I.numeric?'未指定（資料庫最新／待釐清）':'未指定'))}</strong></div><div>地方範圍：<strong>${e(I.localNames.join('、')||'未指定')}</strong></div><div class="sm:col-span-2">相關研究角度（檢索標籤，非證據）：${e(I.angleIds.join('、')||'未識別')}</div></div>`}
    ${ret.facts.map(f=>`<article class="p-3.5 rounded-lg border border-[var(--border)] bg-[var(--card)] space-y-2 break-words" data-m12-result="${e(f.id)}"><div class="flex flex-wrap items-center gap-2 text-xs">${f.kind==='observation'?'<span class="font-semibold">已發布觀測紀錄</span>':renderClaimBadge(f.claimType)}<span class="font-mono text-[var(--muted-foreground)]">${e(f.id)}</span></div><p class="text-sm leading-relaxed">${e(f.text)}</p><p class="text-xs text-[var(--muted-foreground)]">${e(names(f.economyIds))} · ${e(f.scope)} · ${e(f.period)}</p>${f.details.map(d=>`<p class="text-xs">${e(d)}</p>`).join('')}${f.limitations.length?`<p class="text-xs text-[var(--warning)]">限制：${e(f.limitations.join('；'))}</p>`:''}
      ${f.citations.length?`<div class="border-t border-[var(--border)] pt-2 space-y-2 text-xs"><strong>逐筆精確引證</strong>${f.citations.map(({citation:c,source:s,url,exactLink})=>`<div class="rounded border border-[var(--border)] p-2 space-y-1"><div class="font-medium">${e(M12_ROLES[c.role])} · [${e(c.id)}] · [${e(s.id)}]</div><a href="${e(url)}" target="_blank" rel="noopener noreferrer" class="text-[var(--link)] hover:underline">${e(s.publisher+' — '+s.title)}（${exactLink?'定位連結':'原始文件，須按定位欄查找'}）↗</a><div>${e(evidenceLocatorText(c))}</div><div class="text-[var(--muted-foreground)]">${e('版本 '+s.version+' · 發布 '+(s.releaseDate||('未指定：'+s.releaseDateReason))+' · 擷取 '+s.retrievedAt)}</div><div>${e(c.evidenceNote+'；引證限制：'+c.limitation)}</div></div>`).join('')}</div>`: '<p class="text-xs text-[var(--warning)]">無正式引證（教學示範）</p>'}
    </article>`).join('')}
    ${ret.gaps.length?`<div class="rounded border border-[var(--warning)] p-3 text-xs space-y-1"><strong>未覆蓋的查詢／缺失</strong><ul class="list-disc pl-4 space-y-1">${ret.gaps.map(g=>`<li>${e(g)}</li>`).join('')}</ul></div>`:''}
    ${ret.caveats.length?`<ul class="list-disc pl-4 text-xs text-[var(--muted-foreground)] space-y-1">${ret.caveats.map(c=>`<li>${e(c)}</li>`).join('')}</ul>`:''}
    ${ret.candidates.sources.length||ret.candidates.angles.length?`<section class="rounded border border-[var(--border)] p-3 space-y-2 text-xs"><strong>下一步資料方向（候選，非本次證據）</strong>${ret.candidates.sources.filter(s=>evidenceHttps(s.url)).map(s=>`<div><a href="${e(s.url)}" class="text-[var(--link)] hover:underline" target="_blank" rel="noopener noreferrer">[${e(s.id)}] ${e(s.org+' · '+s.dataset)} ↗</a></div>`).join('')}${ret.candidates.angles.map(a=>`<p>${e(a.id+' '+a.name+'：'+a.direction)}</p>`).join('')}</section>`:''}
    ${!isIllustrativeWorkspace()&&ret.status==='empty'?'<a href="./wdi-review.html" class="text-xs text-[var(--link)] hover:underline">查看待覆核 WDI 資料區（未發布，不屬問答證據）↗</a>':''}
  </div>`;
}

function renderM12Assistant(){
        const ret = runM12GroundedRetrieval(state.m12Query,state.compareDataMode);
        const subMode = !isIllustrativeWorkspace() && state.m12SubMode==='teacher'?'qa':state.m12SubMode;
        const reportMd = subMode==='report'?buildM12MarkdownReport():'';
        return `
          <!-- M12 Grounded Research Assistant, Report Builder & Teacher Task Designer (agent.md §13 Phase 5) -->
          <section class="w-full min-w-0 rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 space-y-5">
            <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-4 border-b border-[var(--border)]">
              <div class="space-y-1">
                <div class="flex flex-wrap items-center gap-2">
                  <h2 class="font-editorial text-xl font-bold text-[var(--foreground)]">研究助手與報告（M12）</h2>
                  <span class="px-2 py-0.5 rounded bg-[var(--secondary)] border border-[var(--border)] text-xs font-medium text-[var(--primary)]">離線證據檢索 v${M12_RETRIEVAL_VERSION}</span>
                </div>
                <p class="text-xs text-[var(--muted-foreground)]">
                  目前模式：<strong>${escapeHtml(COMPARISON_DATA_MODES[state.compareDataMode])}</strong> · ${isIllustrativeWorkspace()?'僅供教學，無正式引證':'只檢索已發布 Claim 與 Observation'}。候選來源及待覆核資料不作證據；不會即時連網查詢。
                </p>
              </div>
              <div class="inline-flex rounded-lg border border-[var(--border)] bg-[var(--background)] p-1 text-xs self-start shrink-0">
                <button type="button" ${actionAttr(["patchUiState","m12SubMode",'qa'],["render"])} class="px-3 py-1.5 rounded-md font-medium cursor-pointer ${subMode === 'qa' ? 'pill-active' : 'text-[var(--muted-foreground)]'}">有來源知識問答</button>
                <button type="button" ${actionAttr(["patchUiState","m12SubMode",'report'],["render"])} class="px-3 py-1.5 rounded-md font-medium cursor-pointer ${subMode === 'report' ? 'pill-active' : 'text-[var(--muted-foreground)]'}">研究報告草稿匯出</button>
${isIllustrativeWorkspace()?`                <button type="button" ${actionAttr(["patchUiState","m12SubMode",'teacher'],["render"])} class="px-3 py-1.5 rounded-md font-medium cursor-pointer ${subMode === 'teacher' ? 'pill-active' : 'text-[var(--muted-foreground)]'}">教師探究任務設計</button>`:''}
              </div>
            </div>

            ${subMode === 'qa' ? `
              <div class="space-y-4">
                <div class="space-y-2">
                  <label for="m12-query-input" class="block text-xs font-semibold text-[var(--foreground)]">輸入研究問題（建議指定經濟體、指標口徑、年份）：</label>
                  <div class="flex flex-col sm:flex-row gap-2">
                    <input id="m12-query-input" type="search" value="${escapeHtml(state.m12Query)}" maxlength="400" placeholder="例如：香港 2024 年實質 GDP 增長率" class="flex-1 px-3.5 py-2 rounded-lg border border-[var(--border)] bg-[var(--background)] text-sm text-[var(--foreground)]" />
                  </div>
                  <div class="flex flex-wrap items-center gap-1.5 text-xs pt-1">
                    ${isIllustrativeWorkspace()?`<span class="text-[var(--muted-foreground)]">代表性驗證問題：</span>
                    ${researchRepository.teaching.sampleQuestions().map(sq => `
                      <button type="button" ${actionAttr(["patchUiState","m12Query",sq],["render"])} class="px-2.5 py-1 rounded-lg border border-[var(--border)] bg-[var(--background)] hover:border-[var(--primary)] text-[var(--foreground)] cursor-pointer">
                        ${escapeHtml(sq)}
                      </button>
                    `).join('')}` : renderGdpResearchQuestions(state.compareDataMode)}
                  </div>
                </div>

                ${renderM12RetrievalResult(ret)}
              </div>
            ` : subMode === 'report' ? `
              <div class="space-y-4">
                <div class="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl border border-[var(--border)] bg-[var(--background)] text-xs">
                  <div class="flex flex-wrap items-center gap-2">
                    <span class="font-semibold text-[var(--foreground)]">報告焦點：</span>
                    ${[
                      { id: 'macro_gvc', label: '宏觀結構與價值鏈' },
                      { id: 'institutions', label: '制度與居住醫療' },
                      { id: 'future_aging', label: '高齡化與未來轉型' }
                    ].map(th => `
                      <button type="button" ${actionAttr(["patchUiState","reportTheme",th.id],["render"])} class="px-3 py-1.5 rounded-lg border cursor-pointer ${state.reportTheme === th.id ? 'pill-active' : 'border-[var(--border)] bg-[var(--card)]'}">${th.label}</button>
                    `).join('')}
                  </div>
                  <button type="button" ${isFeatureEnabled("m12ReportDownload")?actionAttr(["downloadM12Report"]):"disabled"} class="px-3.5 py-2 rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] font-semibold cursor-pointer">
                    ${isFeatureEnabled("m12ReportDownload")?"⤓ 下載研究報告草稿 (.md)":"研究報告下載已暫停"}
                  </button>
                </div>

                <div class="rounded-xl border border-[var(--border)] bg-[var(--background)] p-4 space-y-2">
                  <div class="text-xs font-semibold text-[var(--muted-foreground)]">自動生成報告預覽（保留來源、年份、口徑與 null 缺失原因）：</div>
                  <pre class="text-xs font-mono text-[var(--foreground)] whitespace-pre-wrap leading-relaxed bg-[var(--card)] p-4 rounded-lg border border-[var(--border)] max-h-[380px] overflow-y-auto">${escapeHtml(reportMd)}</pre>
                </div>
              </div>
            ` : `
              <!-- Teacher Activity & Student Route Designer -->
              <div class="grid grid-cols-1 md:grid-cols-2 gap-5 w-full">
                <div class="w-full min-w-0 space-y-3 rounded-xl border border-[var(--border)] bg-[var(--background)] p-4 text-xs">
                  <div class="font-semibold text-sm text-[var(--foreground)]">設計課堂探究任務（本機教學活動草稿）</div>
                  <div class="w-full min-w-0">
                    <label for="teacher-title-input" class="block font-semibold text-[var(--foreground)] mb-1">任務標題</label>
                    <input id="teacher-title-input" type="text" value="${escapeHtml(state.teacherTaskTitle)}" class="w-full min-w-0 px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--card)] text-[var(--foreground)]" />
                  </div>
                  <div class="w-full min-w-0">
                    <label for="teacher-prompt-input" class="block font-semibold text-[var(--foreground)] mb-1">探究題目與要求</label>
                    <textarea id="teacher-prompt-input" rows="3" class="w-full min-w-0 px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--card)] text-[var(--foreground)]">${escapeHtml(state.teacherTaskPrompt)}</textarea>
                  </div>
                  <div class="w-full min-w-0">
                    <label for="teacher-persp-select" class="block font-semibold text-[var(--foreground)] mb-1">指定 M08 研究視角</label>
                    <select id="teacher-persp-select" class="w-full min-w-0 px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--card)] text-[var(--foreground)]">
                      ${researchRepository.catalog.listPerspectives().map(p => `<option value="${p.id}" ${p.id === state.teacherTaskPerspective ? 'selected' : ''}>${escapeHtml(p.name)} — ${escapeHtml(p.question)}</option>`).join('')}
                    </select>
                  </div>
                </div>

                <div class="w-full min-w-0 rounded-xl border border-[var(--border)] bg-[var(--background)] p-4 flex flex-col justify-between gap-4 text-xs">
                  <div class="space-y-3 min-w-0">
                    <div class="flex flex-wrap items-center justify-between gap-2">
                      <span class="px-2 py-0.5 rounded bg-[var(--secondary)] font-semibold text-[var(--primary)]">學生任務卡預覽</span>
                      <span class="font-mono text-[var(--muted-foreground)]">視角：${escapeHtml(researchRepository.catalog.listPerspectives().find(p => p.id === state.teacherTaskPerspective)?.name || '預設')}</span>
                    </div>
                    <h3 class="font-editorial text-lg font-bold text-[var(--foreground)] break-words">${escapeHtml(state.teacherTaskTitle)}</h3>
                    <p class="text-sm text-[var(--foreground)] leading-relaxed break-words">${escapeHtml(state.teacherTaskPrompt)}</p>
                    <div class="p-3 rounded-lg border border-[var(--border)] bg-[var(--card)] text-[var(--muted-foreground)]">
                      <strong class="text-[var(--warning)]">權限與部署說明（§13 Phase 5）：</strong>
                      目前為本機端任務設計預覽；正式多班級分派、跨裝置作業繳交與教師權限隔離須待接入驗證伺服器及資料庫後方啟用。
                    </div>
                  </div>
                  <button type="button" ${actionAttr(["launchTeacherStudentPreview"])} class="w-full py-2.5 px-4 rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] font-semibold cursor-pointer">
                    以指定研究視角進入學生預覽 →
                  </button>
                </div>
              </div>
            `}
          </section>
        `;

}

function launchTeacherStudentPreview() {
  const ecId = state.teacherTaskEconomies[0] || 'HKG';
  const perspective=state.teacherTaskPerspective||'default';
  const p=researchRepository.catalog.listPerspectives().find(x=>x.id===perspective);
  showToast(`已進入學生視角預覽：「${state.teacherTaskTitle}」`);
  return setView('profile',{activeEconomyId:ecId,activePerspectiveId:perspective,activeModuleId:p?.order[0]||state.activeModuleId});
}

function bindM12Events(){
  bindSearchInput('m12-query-input','m12Query');
  const tTitle = document.getElementById('teacher-title-input');
  if (tTitle) tTitle.addEventListener('input', e => { if(!updateState({teacherTaskTitle:e.target.value},'assistant/teacherTaskTitle'))return false; });
  const tPrompt = document.getElementById('teacher-prompt-input');
  if (tPrompt) tPrompt.addEventListener('input', e => { if(!updateState({teacherTaskPrompt:e.target.value},'assistant/teacherTaskPrompt'))return false; });
  const tPersp = document.getElementById('teacher-persp-select');
  if (tPersp) tPersp.addEventListener('change', e => { if(!updateState({teacherTaskPerspective:e.target.value},'assistant/teacherTaskPerspective'))return false; render(); });
}

export { bindM12Events, launchTeacherStudentPreview, renderM12Assistant };
