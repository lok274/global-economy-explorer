import { workspaceTeaching, workspaceTeachingItem } from "../../services/data-access.js";
import { showToast } from "../../components/common.js";
import { actionAttr } from "../../core/action-markup.js";
import { escapeHtml } from "../../core/format.js";
import { render } from "../../core/router.js";
import { state, updateState } from "../../core/state.js";

/* M05 scenario lab, intensity and reset controls. */
function resetScenarioBaseline() {
  updateState({scenarioId:'energy_shock',scenarioIntensity:2,scenarioHorizon:'medium'},'research/scenario-reset');
  showToast('已重設情境實驗室至預設基準。');
  render();
}

function renderScenarioLab() {
  // M05 scenario data
  const scen = workspaceTeachingItem('SCENARIOS',state.scenarioId) || workspaceTeaching('SCENARIOS')[0];
  const intensityLabel = ['', '溫和衝擊（局部調整）', '顯著衝擊（跨部門傳導）', '劇烈衝擊（政策與結構重塑）'][state.scenarioIntensity];

  return `
        <!-- M05 Qualitative Scenario Lab -->
        <section class="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 space-y-5">
          <div class="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div class="flex items-center gap-2">
                <h2 class="font-editorial text-xl font-bold text-[var(--foreground)]">情境實驗室（M05 定性傳導原型）</h2>
                <span class="text-xs px-2 py-0.5 rounded bg-[var(--secondary)] border border-[var(--border)] text-[var(--foreground)]">教學定性規則 · 非宏觀預測</span>
              </div>
              <p class="text-xs text-[var(--muted-foreground)] mt-1">
                依 agent.md §5 M05，第一版情境實驗室採可解釋的定性傳導規則，調整衝擊類型、強度與時間跨度，同時呈現受益群體、承擔成本群體與不確定性。
              </p>
            </div>
            <button type="button" ${actionAttr(["resetScenarioBaseline"])} class="px-3 py-1.5 rounded-lg border border-[var(--border)] hover:bg-[var(--secondary)] text-xs font-medium cursor-pointer">
              重設基準情境
            </button>
          </div>

          <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <!-- Controls -->
            <div class="lg:col-span-4 rounded-xl border border-[var(--border)] bg-[var(--background)] p-4 space-y-4">
              <div class="space-y-1.5">
                <div class="text-xs font-semibold text-[var(--foreground)]">1. 選擇衝擊情境</div>
                <div class="space-y-1.5">
                  ${workspaceTeaching('SCENARIOS').map(s => `
                    <button type="button" ${actionAttr(["setView",'research',{scenarioId:s.id}])} class="w-full text-left px-3 py-2 rounded-lg border text-xs transition-colors cursor-pointer ${s.id === scen.id ? 'pill-active' : 'border-[var(--border)] bg-[var(--card)] hover:border-[var(--primary)]'}">
                      <div class="font-semibold">${escapeHtml(s.title)}</div>
                      <div class="opacity-80 mt-0.5">${escapeHtml(s.category)}</div>
                    </button>
                  `).join('')}
                </div>
              </div>

              <div class="space-y-1.5 pt-2 border-t border-[var(--border)]">
                <label for="scenario-intensity" class="flex items-center justify-between text-xs font-semibold text-[var(--foreground)]">
                  <span>2. 衝擊強度假設</span>
                  <span class="text-[var(--primary)]">${escapeHtml(intensityLabel)}</span>
                </label>
                <input id="scenario-intensity" type="range" min="1" max="3" step="1" value="${state.scenarioIntensity}" class="w-full accent-[var(--primary)]" />
                <div class="flex justify-between text-xs text-[var(--muted-foreground)]">
                  <span>溫和</span><span>顯著</span><span>劇烈</span>
                </div>
              </div>

              <div class="space-y-1.5 pt-2 border-t border-[var(--border)]">
                <div class="text-xs font-semibold text-[var(--foreground)]">3. 觀察時間跨度</div>
                <div class="grid grid-cols-3 gap-1.5">
                  ${[
                    { id: 'short', label: '短期 (<1年)' },
                    { id: 'medium', label: '中期 (1–3年)' },
                    { id: 'long', label: '長期 (5年+)' }
                  ].map(h => `
                    <button type="button" ${actionAttr(["setView",'research',{scenarioHorizon:h.id}])} class="py-1.5 px-2 rounded border text-xs cursor-pointer ${state.scenarioHorizon === h.id ? 'pill-active' : 'border-[var(--border)] bg-[var(--card)]'}">
                      ${h.label}
                    </button>
                  `).join('')}
                </div>
              </div>
            </div>

            <!-- Output Panel -->
            <div class="lg:col-span-8 rounded-xl border border-[var(--border)] bg-[var(--background)] p-5 space-y-4">
              <div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border)]">
                <h3 class="font-editorial text-lg font-bold text-[var(--foreground)]">${escapeHtml(scen.title)}</h3>
                <span class="text-xs px-2 py-0.5 rounded bg-[var(--secondary)] text-[var(--foreground)]">
                  設定：${escapeHtml(intensityLabel)}
                </span>
              </div>

              <div class="space-y-1.5 text-xs">
                <div class="font-semibold text-[var(--foreground)]">明示前提假設（可追溯）</div>
                <ul class="list-disc pl-5 space-y-1 text-[var(--muted-foreground)]">
                  ${scen.assumptions.map(a => `<li>${escapeHtml(a)}</li>`).join('')}
                  <li>強度設定效應：${state.scenarioIntensity === 1 ? '主要在直接相關行業內吸收，政策反應較溫和。' : state.scenarioIntensity === 2 ? '跨行業與家庭消費出現明顯二次傳導，觸發央行或財政應對。' : '迫使政府啟動緊急財政緩衝或結構改革，對脆弱群體造成顯著再分配壓力。'}</li>
                </ul>
              </div>

              <div class="p-3.5 rounded-lg border border-[var(--primary)]/40 bg-[var(--card)] text-xs space-y-1">
                <div class="font-semibold text-[var(--primary)]">所選時間跨度重點表現</div>
                <p class="text-[var(--foreground)] leading-relaxed">${escapeHtml(scen.horizonNote[state.scenarioHorizon])}</p>
              </div>

              <div class="space-y-1.5 text-xs">
                <div class="font-semibold text-[var(--foreground)]">主要經濟與社會傳導渠道</div>
                <ol class="list-decimal pl-5 space-y-1 text-[var(--foreground)]">
                  ${scen.channels.map(c => `<li>${escapeHtml(c)}</li>`).join('')}
                </ol>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div class="p-3.5 rounded-lg border border-[var(--border)] bg-[var(--card)] space-y-1">
                  <div class="font-semibold text-[var(--success)]">相對可能受惠或具緩衝群體</div>
                  <p class="text-[var(--foreground)]">${escapeHtml(scen.winners)}</p>
                </div>
                <div class="p-3.5 rounded-lg border border-[var(--border)] bg-[var(--card)] space-y-1">
                  <div class="font-semibold text-[var(--error)]">主要承擔成本或受壓群體</div>
                  <p class="text-[var(--foreground)]">${escapeHtml(scen.losers)}</p>
                </div>
              </div>

              <div class="p-3 rounded-lg bg-[var(--secondary)] text-xs text-[var(--muted-foreground)]">
                <strong class="text-[var(--foreground)]">不確定性與限制：</strong>${escapeHtml(scen.limits)}
              </div>
            </div>
          </div>
        </section>
      `;
}
function bindScenarioEvents(){
  const scenSlider = document.getElementById('scenario-intensity');
  if (scenSlider) scenSlider.addEventListener('input', e => { if(!updateState({scenarioIntensity:Number(e.target.value)},'scenario/scenarioIntensity'))return false; render(); });
}

export { bindScenarioEvents, renderScenarioLab, resetScenarioBaseline };
