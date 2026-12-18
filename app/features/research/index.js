import { workspaceDraftGate } from "../../components/common.js";
import { actionAttr } from "../../core/action-markup.js";
import { state } from "../../core/state.js";
import { renderM12Assistant } from "./assistant.js";
import { renderCausalGraph } from "./causal-graph.js";
import { renderGlobalIssues, renderResidentExplorer } from "./resident-issues.js";
import { renderScenarioLab } from "./scenario.js";
import { renderStoryWorkbench } from "./stories.js";
import { isIllustrativeWorkspace } from "../../../data/observation-repository.js";

/* Research & Lab navigation and formal/teaching gate. */
function renderResearchLabView() {
  if(!isIllustrativeWorkspace()){
    if(state.labSubTab==='assistant')return renderM12Assistant();
    return `<div class="space-y-4"><section class="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 space-y-3"><h2 class="font-editorial text-xl font-bold">M12 研究助手與報告</h2><p class="text-xs text-[var(--muted-foreground)]">檢索所選模式的已發布 Claim、Observation 及逐筆引證，並保留無證據的缺口。</p><button type="button" ${actionAttr(["setView",'research',{labSubTab:'assistant'}])} class="rounded border border-[var(--border)] px-3 py-2 text-[var(--link)]">開啟 M12 研究助手</button><button type="button" ${actionAttr(["patchUiState","m12SubMode",'report'],["setView",'research',{labSubTab:'assistant'}])} class="rounded border border-[var(--border)] px-3 py-2 text-[var(--link)]">研究報告草稿</button></section>${workspaceDraftGate('其他研究與實驗室功能','主題故事、關聯圖、角色情境及全球議題未完成逐項覆核。')}</div>`;
  }
  const tab = state.labSubTab;

  return `
    <div class="space-y-6">
      <div class="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div class="space-y-1">
          <div class="flex flex-wrap items-center gap-2">
            <h1 class="font-editorial text-2xl font-bold text-[var(--foreground)]">Research &amp; Lab 主題故事與跨學科實驗室</h1>
            <span class="text-xs px-2 py-0.5 rounded border border-[var(--success)] text-[var(--success)] font-medium">M04 主題故事已深化</span>
          </div>
          <p class="text-xs sm:text-sm text-[var(--muted-foreground)]">
            以具體物品與人生處境串連多個經濟體與制度：主題故事（M04）、跨面向關聯圖（M07）、居民角色探索（M11-A）及定性情境實驗室（M05）。
          </p>
        </div>

        <div class="flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--card)] p-1 overflow-x-auto whitespace-nowrap self-start">
          <button type="button" ${actionAttr(["setView",'research',{labSubTab:'stories'}])} class="px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer ${tab === 'stories' ? 'pill-active' : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)]'}">
            M04 主題故事（3 篇）
          </button>
          <button type="button" ${actionAttr(["setView",'research',{labSubTab:'graph'}])} class="px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer ${tab === 'graph' ? 'pill-active' : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)]'}">
            M07 跨面向關聯圖
          </button>
          <button type="button" ${actionAttr(["setView",'research',{labSubTab:'resident'}])} class="px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer ${tab === 'resident' ? 'pill-active' : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)]'}">
            M11-A 居民角色探索
          </button>
          <button type="button" ${actionAttr(["setView",'research',{labSubTab:'issues'}])} class="px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer ${tab === 'issues' ? 'pill-active' : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)]'}">
            M11-B 全球議題（4 項）
          </button>
          <button type="button" ${actionAttr(["setView",'research',{labSubTab:'scenario'}])} class="px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer ${tab === 'scenario' ? 'pill-active' : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)]'}">
            M05 定性情境實驗室
          </button>
          <button type="button" ${actionAttr(["setView",'research',{labSubTab:'assistant'}])} class="px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer ${tab === 'assistant' ? 'pill-active' : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)]'}">
            M12 研究助手與教學任務
          </button>
        </div>
      </div>

      ${tab === 'stories' ? renderStoryWorkbench() : tab === 'graph' ? renderCausalGraph() : tab === 'resident' ? renderResidentExplorer() : tab === 'issues' ? renderGlobalIssues() : tab === 'assistant' ? renderM12Assistant() : renderScenarioLab()}
    </div>
  `;
}

export { renderResearchLabView };
