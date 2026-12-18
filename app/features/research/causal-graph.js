import { workspaceTeaching } from "../../services/data-access.js";
import { renderClaimBadge } from "../../components/common.js";
import { actionAttr } from "../../core/action-markup.js";
import { escapeHtml } from "../../core/format.js";
import { render } from "../../core/router.js";
import { state, updateState } from "../../core/state.js";
import { getEconomyById } from "../../services/comparison.js";

/* M07 causal graph and selection actions. */
function selectCausalGraph(graphId) {
  const g = workspaceTeaching('CAUSAL_GRAPHS').find(x => x.id === graphId) || workspaceTeaching('CAUSAL_GRAPHS')[0];
  if(!g||!updateState({activeGraphId:g.id,selectedGraphItem:{kind:'node',id:g.nodes[0].id}},'research/graph'))return false;
  render();
}

function selectGraphItem(kind, id) {
  if(!updateState({selectedGraphItem:{ kind, id }},'causal-graph/selectedGraphItem'))return false;
  render();
}

function renderCausalGraph() {
  // M07 active graph & selected item details
  const activeGraph = workspaceTeaching('CAUSAL_GRAPHS').find(g => g.id === state.activeGraphId) || workspaceTeaching('CAUSAL_GRAPHS')[0];
  const selGraph = state.selectedGraphItem;
  const activeNode = selGraph.kind === 'node'
    ? (activeGraph.nodes.find(n => n.id === selGraph.id) || activeGraph.nodes[0])
    : null;
  const activeEdge = selGraph.kind === 'edge'
    ? (activeGraph.edges.find(e => e.id === selGraph.id) || null)
    : null;

  return `
        <!-- M07 Multi-Theme Cross-domain Relationship Graphs (agent.md §5 M07) -->
        <section class="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 space-y-5">
          <!-- Theme Selector Bar -->
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            ${workspaceTeaching('CAUSAL_GRAPHS').map(g => {
              const isAct = g.id === activeGraph.id;
              return `
                <button
                  type="button"
                  ${actionAttr(["selectCausalGraph",g.id])}
                  class="text-left p-3 rounded-xl border text-xs transition-colors cursor-pointer ${isAct ? 'pill-active' : 'border-[var(--border)] bg-[var(--background)] hover:border-[var(--primary)]'}"
                >
                  <div class="font-mono text-[11px] ${isAct ? 'opacity-90' : 'text-[var(--muted-foreground)]'}">${escapeHtml(g.angleBadge)}</div>
                  <div class="font-semibold text-sm mt-0.5">${escapeHtml(g.shortTitle)}</div>
                </button>
              `;
            }).join('')}
          </div>

          <div class="flex flex-wrap items-start justify-between gap-3 pt-2 border-t border-[var(--border)]">
            <div class="max-w-3xl">
              <h2 class="font-editorial text-lg sm:text-xl font-bold text-[var(--foreground)]">${escapeHtml(activeGraph.title)}</h2>
              <p class="text-xs text-[var(--muted-foreground)] mt-1">${escapeHtml(activeGraph.subtitle)}</p>
            </div>
            <div class="flex flex-wrap items-center gap-2 shrink-0">
              ${activeGraph.relatedStoryId ? `
                <button type="button" ${actionAttr(["openStory",activeGraph.relatedStoryId])} class="px-3 py-1.5 rounded-lg border border-[var(--primary)] bg-[var(--background)] text-[var(--primary)] hover:bg-[var(--secondary)] text-xs font-semibold cursor-pointer">
                  ${escapeHtml(activeGraph.relatedStoryLabel)} →
                </button>
              ` : ''}
              ${activeGraph.relatedM09Topic ? `
                <button type="button" ${actionAttr(["setView",'compare',{compareSubTab:'institution',institutionTopic:activeGraph.relatedM09Topic}])} class="px-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--background)] text-[var(--foreground)] hover:border-[var(--primary)] text-xs font-medium cursor-pointer">
                  ${escapeHtml(activeGraph.relatedM09Label)} →
                </button>
              ` : ''}
              ${activeGraph.relatedScenarioId ? `
                <button type="button" ${actionAttr(["setView",'research',{labSubTab:'scenario',scenarioId:activeGraph.relatedScenarioId}])} class="px-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--background)] text-[var(--foreground)] hover:border-[var(--primary)] text-xs font-medium cursor-pointer">
                  ${escapeHtml(activeGraph.relatedScenarioLabel)} →
                </button>
              ` : ''}
            </div>
          </div>

          <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div class="lg:col-span-7 rounded-xl border border-[var(--border)] bg-[var(--background)] p-3 overflow-x-auto">
              <svg viewBox="0 0 700 370" class="w-full min-w-[520px] h-auto" role="img" aria-label="${escapeHtml(activeGraph.title)}">
                <defs>
                  <marker id="arrow-head" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--muted-foreground)" />
                  </marker>
                </defs>

                <!-- Edges -->
                ${activeGraph.edges.map(edge => {
                  const n1 = activeGraph.nodes.find(n => n.id === edge.from);
                  const n2 = activeGraph.nodes.find(n => n.id === edge.to);
                  const isSel = activeEdge && activeEdge.id === edge.id;
                  const dash = edge.type === 'hypothesis' ? '6,4' : edge.type === 'association' ? '2,3' : '';
                  const mx = (n1.x + n2.x) / 2;
                  const my = (n1.y + n2.y) / 2;
                  return `
                    <g class="cursor-pointer" ${actionAttr(["selectGraphItem",'edge',edge.id])}>
                      <line x1="${n1.x}" y1="${n1.y}" x2="${n2.x}" y2="${n2.y}" stroke="${isSel ? 'var(--primary)' : 'var(--muted-foreground)'}" stroke-width="${isSel ? 3 : 1.8}" ${dash ? `stroke-dasharray="${dash}"` : ''} marker-end="url(#arrow-head)" />
                      <rect x="${mx - 48}" y="${my - 11}" width="96" height="22" rx="4" fill="var(--card)" stroke="${isSel ? 'var(--primary)' : 'var(--border)'}" stroke-width="${isSel ? 1.5 : 1}" />
                      <text x="${mx}" y="${my + 4}" text-anchor="middle" font-size="12" fill="${isSel ? 'var(--primary)' : 'var(--foreground)'}" font-weight="${isSel ? '700' : '500'}">${escapeHtml(edge.label)}</text>
                    </g>
                  `;
                }).join('')}

                <!-- Nodes -->
                ${activeGraph.nodes.map(node => {
                  const isSel = activeNode && activeNode.id === node.id;
                  return `
                    <g class="svg-node" tabindex="0" role="button" aria-label="檢視節點：${escapeHtml(node.label)}" ${actionAttr(["selectGraphItem",'node',node.id])} data-action-keyboard="true">
                      <rect x="${node.x - 86}" y="${node.y - 26}" width="172" height="52" rx="10" fill="var(--card)" stroke="${isSel ? 'var(--primary)' : `var(${node.color})`}" stroke-width="${isSel ? 2.5 : 1.8}" />
                      <text x="${node.x}" y="${node.y - 4}" text-anchor="middle" font-size="12" font-weight="700" fill="var(--foreground)">${escapeHtml(node.label)}</text>
                      <text x="${node.x}" y="${node.y + 15}" text-anchor="middle" font-size="12" fill="var(--muted-foreground)">${escapeHtml(node.module)}</text>
                    </g>
                  `;
                }).join('')}
              </svg>

              <!-- Edge Legend -->
              <div class="flex flex-wrap gap-4 pt-3 mt-2 border-t border-[var(--border)] text-xs text-[var(--muted-foreground)]">
                <span class="inline-flex items-center gap-1.5"><svg width="24" height="8"><line x1="0" y1="4" x2="24" y2="4" stroke="var(--foreground)" stroke-width="2" /></svg>有研究支持機制</span>
                <span class="inline-flex items-center gap-1.5"><svg width="24" height="8"><line x1="0" y1="4" x2="24" y2="4" stroke="var(--foreground)" stroke-width="2" stroke-dasharray="2,3" /></svg>統計／歷史關聯</span>
                <span class="inline-flex items-center gap-1.5"><svg width="24" height="8"><line x1="0" y1="4" x2="24" y2="4" stroke="var(--foreground)" stroke-width="2" stroke-dasharray="6,4" /></svg>待驗證假設</span>
              </div>
            </div>

            <!-- Right Inspector Panel -->
            <div class="lg:col-span-5 rounded-xl border border-[var(--border)] bg-[var(--background)] p-4 sm:p-5 space-y-4">
              ${activeNode ? `
                <div class="space-y-1">
                  <div class="text-xs font-mono text-[var(--primary)]">${escapeHtml(activeNode.module)} · ${escapeHtml(activeNode.angle)}</div>
                  <h3 class="font-editorial text-lg font-bold text-[var(--foreground)]">${escapeHtml(activeNode.label)}</h3>
                </div>
                <p class="text-sm text-[var(--foreground)] leading-relaxed">${escapeHtml(activeNode.desc)}</p>
                <div class="space-y-1.5">
                  <div class="text-xs font-semibold text-[var(--muted-foreground)]">相關連繫（點擊檢視證據與限制）：</div>
                  <div class="flex flex-wrap gap-1.5">
                    ${activeGraph.edges.filter(e => e.from === activeNode.id || e.to === activeNode.id).map(e => `
                      <button type="button" ${actionAttr(["selectGraphItem",'edge',e.id])} class="px-2.5 py-1 rounded-lg border border-[var(--border)] bg-[var(--card)] hover:border-[var(--primary)] text-xs cursor-pointer">
                        ${escapeHtml(e.label)} →
                      </button>
                    `).join('')}
                  </div>
                </div>
                <div class="pt-3 border-t border-[var(--border)] space-y-1.5">
                  <div class="text-xs font-semibold text-[var(--muted-foreground)]">跳轉至相關經濟體對應模組（${escapeHtml(activeNode.targetModule || 'D07')}）：</div>
                  <div class="flex flex-wrap gap-2">
                    ${activeNode.economies.map(eid => {
                      const eObj = getEconomyById(eid);
                      if (!eObj) return '';
                      return `<button type="button" ${actionAttr(["openEconomyProfile",eid,activeNode.targetModule || 'D07'])} class="px-3 py-1 rounded-lg bg-[var(--secondary)] hover:bg-[var(--primary)] hover:text-[var(--primary-foreground)] text-xs font-medium cursor-pointer transition-colors">${escapeHtml(eObj.name)} ${escapeHtml(activeNode.targetModule || 'D07')}</button>`;
                    }).join('')}
                  </div>
                </div>
              ` : activeEdge ? `
                <div class="space-y-2">
                  <div class="flex items-center gap-2">
                    ${renderClaimBadge(activeEdge.type)}
                    <span class="text-xs text-[var(--muted-foreground)]">時間滯後：${escapeHtml(activeEdge.lag)}</span>
                  </div>
                  <h3 class="font-editorial text-lg font-bold text-[var(--foreground)]">連線機制：${escapeHtml(activeEdge.label)}</h3>
                </div>
                <p class="text-sm text-[var(--foreground)]">${escapeHtml(activeEdge.desc)}</p>
                <div class="p-3 rounded-lg border border-[var(--border)] bg-[var(--card)] text-xs space-y-1">
                  <div class="font-semibold text-[var(--primary)]">反向調節與替代路徑</div>
                  <p class="text-[var(--foreground)]">${escapeHtml(activeEdge.reverse)}</p>
                </div>
                <div class="p-3 rounded-lg border border-[var(--border)] bg-[var(--secondary)] text-xs space-y-1">
                  <div class="font-semibold text-[var(--warning)]">重要研究限制</div>
                  <p class="text-[var(--foreground)]">${escapeHtml(activeEdge.limit)}</p>
                </div>
              ` : ''}
            </div>
          </div>
        </section>
      `;
}

export { renderCausalGraph, selectCausalGraph, selectGraphItem };
