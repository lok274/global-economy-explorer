import { workspaceTeaching } from "../../services/data-access.js";
import { renderClaimBadge } from "../../components/common.js";
import { actionAttr } from "../../core/action-markup.js";
import { escapeHtml } from "../../core/format.js";
import { state } from "../../core/state.js";
import { getEconomyById } from "../../services/comparison.js";

/* M11 resident perspectives and global issue explorer. */
function renderResidentExplorer() {
  // M11-A resident data
  const resEcId = state.residentEconomyId;
  const resRoleId = state.residentRoleId;
  const resData = workspaceTeaching('RESIDENT_MATRIX')[resEcId][resRoleId];
  const resEc = getEconomyById(resEcId);
  const resRole = workspaceTeaching('RESIDENT_ROLES').find(r => r.id === resRoleId);

  return `
        <!-- M11-A "If I Lived Here" Resident Role Explorer -->
        <section class="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 space-y-5">
          <div class="space-y-1">
            <h2 class="font-editorial text-xl font-bold text-[var(--foreground)]">「如果我生活在這裏」居民角色探索（M11-A）</h2>
            <p class="text-xs text-[var(--muted-foreground)]">
              選擇經濟體與居民角色，檢視對應的制度規定、常見生活權衡與群體內部差異。本模組堅持「不從經濟體名稱直接推定個人收入或偏好」，不硬造假設預算數字。
            </p>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div class="space-y-1.5">
              <div class="text-xs font-semibold text-[var(--foreground)]">1. 選擇生活地區</div>
              <div class="flex flex-wrap gap-2">
                ${['HKG', 'SGP', 'DEU', 'JPN'].map(eid => {
                  const eObj = getEconomyById(eid);
                  return `<button type="button" ${actionAttr(["setView",'research',{residentEconomyId:eid}])} class="px-3.5 py-2 rounded-lg border text-xs font-medium cursor-pointer ${eid === resEcId ? 'pill-active' : 'border-[var(--border)] bg-[var(--background)]'}">${escapeHtml(eObj.name)}</button>`;
                }).join('')}
              </div>
            </div>

            <div class="space-y-1.5">
              <div class="text-xs font-semibold text-[var(--foreground)]">2. 選擇居民角色</div>
              <div class="flex flex-wrap gap-2">
                ${workspaceTeaching('RESIDENT_ROLES').map(r => `
                  <button type="button" ${actionAttr(["setView",'research',{residentRoleId:r.id}])} class="px-3 py-2 rounded-lg border text-xs font-medium cursor-pointer ${r.id === resRoleId ? 'pill-active' : 'border-[var(--border)] bg-[var(--background)]'}">
                    ${escapeHtml(r.name)}
                  </button>
                `).join('')}
              </div>
            </div>
          </div>

          <!-- Dynamic Role Result Card -->
          <div class="rounded-xl border border-[var(--border)] bg-[var(--background)] p-5 space-y-4">
            <div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border)]">
              <div>
                <div class="text-xs text-[var(--muted-foreground)]">探索焦點：${escapeHtml(resRole.focus)}</div>
                <h3 class="font-editorial text-lg font-bold text-[var(--foreground)] mt-0.5">
                  ${escapeHtml(resEc.name)} · ${escapeHtml(resRole.name)}視角
                </h3>
              </div>
              <button type="button" ${actionAttr(["openEconomyProfile",resEc.id,'D10'])} class="text-xs text-[var(--link)] hover:underline cursor-pointer">
                前往 ${escapeHtml(resEc.name)} 完整檔案 →
              </button>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div class="p-4 rounded-lg border border-[var(--border)] bg-[var(--card)] space-y-2">
                <div>${renderClaimBadge('institutional_rule')}</div>
                <div class="font-semibold text-xs text-[var(--foreground)]">適用制度框架</div>
                <p class="text-xs text-[var(--foreground)] leading-relaxed">${escapeHtml(resData.rule)}</p>
              </div>
              <div class="p-4 rounded-lg border border-[var(--border)] bg-[var(--card)] space-y-2">
                <div>${renderClaimBadge('reported_experience')}</div>
                <div class="font-semibold text-xs text-[var(--foreground)]">日常處境與常見權衡</div>
                <p class="text-xs text-[var(--foreground)] leading-relaxed">${escapeHtml(resData.context)}</p>
              </div>
              <div class="p-4 rounded-lg border border-[var(--border)] bg-[var(--secondary)] space-y-2">
                <div>${renderClaimBadge('illustrative_case')}</div>
                <div class="font-semibold text-xs text-[var(--warning)]">群體內部差異與限制提醒</div>
                <p class="text-xs text-[var(--foreground)] leading-relaxed">${escapeHtml(resData.caveat)}</p>
              </div>
            </div>
          </div>
        </section>
      `;
}

function renderGlobalIssues(){
        const activeIssue = workspaceTeaching('GLOBAL_ISSUES').find(x => x.id === state.activeGlobalIssueId) || workspaceTeaching('GLOBAL_ISSUES')[0];
        return `
          <!-- M11-B Global Issues Explorer (agent.md §13 Phase 3) -->
          <section class="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 space-y-5">
            <div class="space-y-1">
              <div class="flex flex-wrap items-center gap-2">
                <h2 class="font-editorial text-xl font-bold text-[var(--foreground)]">全球議題探索（M11-B · Phase 3）</h2>
                <span class="text-xs px-2 py-0.5 rounded bg-[var(--secondary)] border border-[var(--border)] text-[var(--primary)] font-medium">跨地區・跨學科專題</span>
              </div>
              <p class="text-xs text-[var(--muted-foreground)]">
                從全球共同挑戰出發，對照不同地區的結構處境，並一鍵串連相關經濟體檔案、M04 故事、M07 關聯圖與 M09 制度比較。
              </p>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              ${workspaceTeaching('GLOBAL_ISSUES').map(iss => {
                const isAct = iss.id === activeIssue.id;
                return `
                  <button type="button" ${actionAttr(["setView",'research',{activeGlobalIssueId:iss.id}])} class="text-left p-3.5 rounded-xl border text-xs transition-colors cursor-pointer ${isAct ? 'pill-active' : 'border-[var(--border)] bg-[var(--background)] hover:border-[var(--primary)]'}">
                    <div class="font-mono text-[11px] ${isAct ? 'opacity-90' : 'text-[var(--muted-foreground)]'}">${escapeHtml(iss.angles)}</div>
                    <div class="font-semibold text-sm mt-0.5 leading-snug">${escapeHtml(iss.title)}</div>
                  </button>
                `;
              }).join('')}
            </div>

            <div class="rounded-xl border border-[var(--border)] bg-[var(--background)] p-5 space-y-4">
              <div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border)]">
                <h3 class="font-editorial text-lg sm:text-xl font-bold text-[var(--foreground)]">${escapeHtml(activeIssue.title)}</h3>
                <span class="text-xs px-2.5 py-1 rounded bg-[var(--secondary)] text-[var(--warning)] font-medium">${escapeHtml(activeIssue.urgency)}</span>
              </div>
              <p class="text-sm text-[var(--foreground)] leading-relaxed">${escapeHtml(activeIssue.summary)}</p>

              <div class="space-y-2 text-xs">
                <div class="font-semibold text-[var(--muted-foreground)]">重點牽動經濟體（點擊開啟檔案）：</div>
                <div class="flex flex-wrap gap-2">
                  ${activeIssue.affected.map(eid => {
                    const ec = getEconomyById(eid);
                    return ec ? `<button type="button" ${actionAttr(["openEconomyProfile",eid,'D01'])} class="px-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--card)] hover:border-[var(--primary)] font-medium cursor-pointer">${escapeHtml(ec.name)} (${eid})</button>` : '';
                  }).join('')}
                </div>
              </div>

              <div class="space-y-2 text-xs pt-2 border-t border-[var(--border)]">
                <div class="font-semibold text-[var(--muted-foreground)]">跨模組探究入口：</div>
                <div class="flex flex-wrap gap-2">
                  ${activeIssue.links.map(lk => `
                    <button type="button" ${actionAttr(...lk.actions)} class="px-3.5 py-2 rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] font-medium cursor-pointer">
                      ${escapeHtml(lk.label)} →
                    </button>
                  `).join('')}
                </div>
              </div>

              <div class="p-3.5 rounded-lg bg-[var(--secondary)] text-xs text-[var(--muted-foreground)]">
                <strong class="text-[var(--warning)]">! 跨地區比較限制：</strong>${escapeHtml(activeIssue.limit)}
              </div>
            </div>
          </section>
        `;
}

export { renderGlobalIssues, renderResidentExplorer };
