import { researchRepository } from "../../data/repository.js";
import { beginInspectorFocus,endInspectorFocus } from "./inspector-focus.js";
import { actionAttr } from "../core/action-markup.js";
import { escapeHtml } from "../core/format.js";
import { state } from "../core/state.js";

/* Shared feedback, claims, draft gate and inspector shell. */
function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.add('hidden'), 3000);
}

function renderClaimBadge(typeKey) {
  const ct = researchRepository.catalog.claimTypes()[typeKey] || researchRepository.catalog.claimTypes().documented_fact;
  return `<span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border border-[var(--border)] bg-[var(--secondary)] text-[var(--foreground)]" title="${escapeHtml(ct.desc)}">${escapeHtml(ct.label)}</span>`;
}

/* Inspector Drawer (M06: Source, Definition, Claim Type, Concept — returns seamlessly) */
function openInspector(kicker, title, htmlContent) {
  document.getElementById('inspector-kicker').textContent = kicker;
  document.getElementById('inspector-title').textContent = title;
  document.getElementById('inspector-body').innerHTML = htmlContent;
  document.getElementById('inspector-backdrop').classList.remove('hidden');
  beginInspectorFocus(document,document.getElementById('inspector-backdrop'));
}

function closeInspector() {
  document.getElementById('inspector-backdrop').classList.add('hidden');
  endInspectorFocus(document);
}

function workspaceDraftGate(title,description){
  return `<section class="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 sm:p-6 space-y-4" data-draft-gate="true">
    <h1 class="font-editorial text-xl font-bold">${escapeHtml(title)}</h1>
    <p class="text-sm text-[var(--muted-foreground)]">${escapeHtml(description)} 正式工作區不展示未逐項覆核的原型或研究草稿。</p>
    <div class="flex flex-wrap gap-2"><button type="button" ${actionAttr(["setView",state.view,{compareDataMode:'illustrative'}])} class="px-4 py-2 rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] font-semibold cursor-pointer">切換至教學示範工作區</button>
    <button type="button" ${actionAttr(["setView",'learn',{learnSubTab:'coverage'}])} class="px-4 py-2 rounded-lg border border-[var(--border)] cursor-pointer">查看研究覆蓋與缺口</button>
    <button type="button" ${actionAttr(["setView",'compare',{compareSubTab:'data'}])} class="px-4 py-2 rounded-lg border border-[var(--border)] cursor-pointer">正式資料比較</button></div>
  </section>`;
}

export { closeInspector, openInspector, renderClaimBadge, showToast, workspaceDraftGate };
