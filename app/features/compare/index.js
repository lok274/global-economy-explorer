import { workspaceDraftGate } from "../../components/common.js";
import { actionAttr } from "../../core/action-markup.js";
import { state } from "../../core/state.js";
import { renderDataComparison } from "./data.js";
import { renderHistoryComparison } from "./history.js";
import { renderInstitutionComparison } from "./institutions.js";
import { isIllustrativeWorkspace } from "../../../data/observation-repository.js";

/* Compare tab navigation and formal-mode gate. */
function renderCompareView() {
  const cmpTab = state.compareSubTab; // 'data' | 'institution' | 'timeline'
  if(!isIllustrativeWorkspace()&&cmpTab!=='data')return workspaceDraftGate(cmpTab==='institution'?'M09 世界制度比較':'M10 歷史時間軸','目前制度及歷史資料仍為候選內容。');
  return `
    <div class="space-y-6">
      <!-- Compare Sub-navigation: M03 Quantitative Data vs M09 Institutional Comparison -->
      <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div class="space-y-1">
          <h1 class="font-editorial text-2xl font-bold text-[var(--foreground)]">Compare 全球比較</h1>
          <p class="text-xs sm:text-sm text-[var(--muted-foreground)]">
            以相同定義、共同年份或固定制度欄位並排比較，絕不默默替換缺失年份、混合統計口徑或以單一總分簡化制度。
          </p>
        </div>
        <div class="flex flex-wrap rounded-lg border border-[var(--border)] bg-[var(--card)] p-1 self-start gap-1">
          <button type="button" ${actionAttr(["setView",'compare',{compareSubTab:'data'}])} class="px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer ${cmpTab === 'data' ? 'pill-active' : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)]'}">
            M03 數據並排比較（2–4 個）
          </button>
          <button type="button" ${actionAttr(["setView",'compare',{compareSubTab:'institution'}])} class="px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer ${cmpTab === 'institution' ? 'pill-active' : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)]'}">
            M09 世界制度比較（教育・醫療・住屋）
          </button>
          <button type="button" ${actionAttr(["setView",'compare',{compareSubTab:'timeline'}])} class="px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer ${cmpTab === 'timeline' ? 'pill-active' : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)]'}">
            M10 並排歷史時間軸
          </button>
        </div>
      </div>

      ${cmpTab === 'data' ? renderDataComparison() : cmpTab === 'institution' ? renderInstitutionComparison() : renderHistoryComparison()}
    </div>
  `;
}

export { renderCompareView };
