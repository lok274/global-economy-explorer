import { researchRepository } from "../../../data/repository.js";
import { hkSeries } from "../../../data/repositories/hk-series.js";
import { showToast } from "../../components/common.js";
import { actionAttr } from "../../core/action-markup.js";
import { escapeHtml, formatMetricValue } from "../../core/format.js";
import { render, setView } from "../../core/router.js";
import { state, updateState } from "../../core/state.js";
import { comparisonRowSource, comparisonStatusLabel, renderComparisonResultTable } from "../../components/comparison-display.js";
import { bindGDPRanges, renderOfficialGDPTrend } from "./gdp-trend.js";
import { COMPARISON_DATA_MODES } from "../../../data/comparison-engine.js";
import { renderPublishedClaims } from "../../../data/evidence-ui.js";
import { PROFILE_SUMMARY } from "./summary.js";
import { renderProfileProgress } from "../../components/profile-progress.js";

function renderCoverage(economyId){
  const rows=PROFILE_SUMMARY.economies[economyId].codes;
  return `<details id="profile-coverage" class="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4">
    <summary class="font-semibold cursor-pointer">研究角度覆蓋（${rows.length} 項）</summary>
    <dl class="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">${rows.map((status,i)=>{
      const angle=researchRepository.catalog.getResearchAngle(PROFILE_SUMMARY.angles[i]);
      return `<div><dt>${escapeHtml(angle.id+' · '+angle.name)}</dt><dd class="text-[var(--muted-foreground)]">${escapeHtml(PROFILE_SUMMARY.labels[status])}</dd></div>`;
    }).join('')}</dl></details>`;
}
const publicProfileActions=new Set(['inspectIndicator','inspectConcept','selectProfileModule','switchPerspective']);

export function renderOfficialProfileView(){
  const ec=researchRepository.catalog.getEconomy(state.activeEconomyId)||researchRepository.catalog.listEconomies()[0];
  const ind=researchRepository.catalog.indicatorMap()[state.profileTrendIndicator]||researchRepository.catalog.indicatorMap().gdp_growth;
  const latest=id=>researchRepository.observations.latest(ec.id,id,state.compareDataMode);
  const commonIds=['gdp_nominal','gdp_pc_ppp','gdp_growth','unemployment'];
  const localIds=hkSeries.ids.filter(id=>!commonIds.includes(id));
  const latestById=new Map([...localIds,...commonIds].map(id=>[id,latest(id)]));
  const r=latestById.get(ind.id)??latest(ind.id);
  const indicatorIds=localIds.filter(id=>Number.isFinite(latestById.get(id).value)).concat(commonIds);
  const rows=indicatorIds.map(id=>latestById.get(id));
  return `<div class="space-y-5" data-profile-workspace="${escapeHtml(state.compareDataMode)}">
    <div class="flex flex-wrap justify-between items-center gap-3"><button type="button" ${actionAttr(["setView",'explore'])} class="text-sm text-[var(--link)]">← 返回世界探索</button><label class="text-xs" for="profile-economy-switch">切換經濟體：</label><select id="profile-economy-switch" class="rounded border border-[var(--border)] bg-[var(--card)] p-2">${researchRepository.catalog.listEconomies().map(x=>`<option value="${x.id}" ${x.id===ec.id?'selected':''}>${escapeHtml(x.name)} (${x.id})</option>`).join('')}</select><button class="border border-[var(--border)] rounded p-2 text-xs" ${actionAttr(["toggleCompareEconomy",ec.id])}>${state.compareIds.includes(ec.id)?'✓ 已加入比較':'+ 加入比較'}</button></div>
    <section class="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 sm:p-6 space-y-4">
      <div class="flex flex-wrap justify-between gap-3"><div><p class="text-xs text-[var(--muted-foreground)]">已查核基本資料（限來源所列範圍） · ${researchRepository.catalog.basicReviewDate()}</p><h1 class="font-editorial text-3xl font-bold">${escapeHtml(ec.name)} <span class="text-base font-normal">${escapeHtml(ec.enName)}</span></h1><p class="text-xs">${escapeHtml(ec.entityTypeLabel)} · ${escapeHtml(ec.region)}</p></div><div class="w-full sm:w-64">${renderProfileProgress(ec.id,PROFILE_SUMMARY.economies[ec.id])}</div></div>
      <dl class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">${[['政治體制與治理',ec.politicalSystem],['統計涵蓋範圍',ec.scopeNote],['貨幣與匯率',ec.currency],['時間口徑',ec.fiscalNote],['世界銀行分類（FY2027）',ec.incomeGroup],['IMF WEO 分類（2026-10）',ec.imfGroup]].map(([l,v])=>`<div class="border border-[var(--border)] rounded-lg p-3"><dt class="text-xs text-[var(--muted-foreground)]">${l}</dt><dd>${escapeHtml(v)}</dd></div>`).join('')}</dl>
      <details class="text-xs"><summary class="font-semibold cursor-pointer">基本資料查核來源（不代表統計觀測已核實）</summary><ul class="space-y-1 mt-2">${ec.basicSourceIds.map(id=>researchRepository.catalog.sourceDirectory()[id]).filter(Boolean).map(src=>`<li><a class="text-[var(--link)]" href="${escapeHtml(src.url)}" target="_blank" rel="noopener noreferrer">[${escapeHtml(src.id)}] ${escapeHtml(src.dataset)}</a></li>`).join('')}</ul></details>
    </section>
    <section class="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 space-y-4">
      <h2 class="font-editorial text-lg font-bold">${escapeHtml(COMPARISON_DATA_MODES[state.compareDataMode])} · 最新觀測</h2>
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-3">${rows.map((row,i)=>{const id=indicatorIds[i];const meta=researchRepository.catalog.indicatorMap()[id];return `<article class="border border-[var(--border)] rounded-lg p-3 text-xs space-y-2" data-observation-status="${row.status}"><div>${escapeHtml(meta.shortName)}</div><strong class="text-lg">${escapeHtml(formatMetricValue(row.value,meta))}</strong><div>${escapeHtml(meta.unit)} · ${escapeHtml(row.periodLabel)} · ${escapeHtml(comparisonStatusLabel(row.status))}</div><button type="button" class="text-[var(--link)]" ${actionAttr(["inspectIndicator",id,ec.id])}>來源及口徑</button><div class="text-[var(--muted-foreground)]">${comparisonRowSource(row)}</div></article>`;}).join('')}</div>
      <label for="profile-trend-select" class="text-xs font-semibold">查閱其他指標：</label><select id="profile-trend-select" class="border border-[var(--border)] bg-[var(--card)] rounded p-2 text-xs">${Object.values(researchRepository.catalog.indicatorMap()).map(x=>`<option value="${x.id}" ${x.id===ind.id?'selected':''}>${escapeHtml(x.name)}</option>`).join('')}</select>
      ${renderComparisonResultTable({rows:[r]},ind)}
      <p class="text-xs text-[var(--muted-foreground)]">缺少正式觀測時，表格會顯示缺失原因。</p>
    </section>
    ${hkSeries.ids.map(id=>renderOfficialGDPTrend(ec,latestById.get(id),state.compareDataMode,id)).join('')}
    ${renderPublishedClaims(ec.id,state.compareDataMode)}
    <section class="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 space-y-3"><h2 class="text-lg font-bold">模組原型入口及正式研究覆核</h2><p class="text-xs text-[var(--muted-foreground)]">候選內容覆蓋與正式研究覆核分開；未覆核的內容僅在教學工作區閱讀。</p><button type="button" ${actionAttr(["openEconomyCoverage",ec.id])} class="text-[var(--link)] text-sm">查看 100 個角度獨立覆蓋 →</button><div class="grid grid-cols-2 md:grid-cols-4 gap-2">${researchRepository.catalog.listModules().map(m=>`<button type="button" class="rounded border border-[var(--border)] p-2 text-left text-xs" ${actionAttr(["setView",'profile',{activeModuleId:m.id,compareDataMode:'illustrative'}])}>${escapeHtml(m.id+' '+m.name)}<span class="block text-[var(--warning)]">教學工作區 →</span></button>`).join('')}</div></section>
  </div>`;
}

export function openEconomyProfile(id, moduleId = 'D01') {
  return setView('profile',{activeEconomyId:id,activeModuleId:moduleId});
}

export function selectProfileModule(moduleId) {
  if(!updateState({activeModuleId:moduleId},'index/activeModuleId'))return false;
  render();
}

export function switchPerspective(perspId) {
  const p = researchRepository.catalog.listPerspectives().find(x => x.id === perspId);
  if(!p||!updateState({activePerspectiveId:perspId,activeModuleId:p.order[0]||state.activeModuleId},'profile/perspective'))return false;
  showToast(`已切換至「${p.name}」閱讀次序，底層數據與來源維持不變。`);
  render();
}

export function bindProfileEvents(){
  bindGDPRanges(state.activeEconomyId);
  const profSwitch = document.getElementById('profile-economy-switch');
  if (profSwitch) profSwitch.addEventListener('change', e => openEconomyProfile(e.target.value, state.activeModuleId));
  const trendSel = document.getElementById('profile-trend-select');
  if (trendSel) trendSel.addEventListener('change', e => { if(!updateState({profileTrendIndicator:e.target.value},'index/profileTrendIndicator'))return false; render(); });
  const profTblBtn = document.getElementById('toggle-profile-table-btn');
  if (profTblBtn) profTblBtn.addEventListener('click', () => { if(!updateState({profileChartTableMode:!state.profileChartTableMode},'index/profileChartTableMode'))return false; render(); });
  const main=document.getElementById('research-profile-page')&&document.getElementById('app-main');
  if(!main)return;
  const coverage=document.createElement('div');
  coverage.innerHTML=renderCoverage(state.activeEconomyId);
  main.append(coverage.firstElementChild);
  for(const button of main.querySelectorAll('button[data-action]')){
    const [command]=JSON.parse(button.dataset.action);
    if(publicProfileActions.has(command[0])||command[0]==='setView'&&command[1]==='profile')continue;
    if(command[0]==='openEconomyCoverage'||command[0]==='setView'&&command[2]?.learnSubTab==='coverage'){
      const link=document.createElement('a');
      link.href='#profile-coverage';link.textContent=button.textContent.trim();
      link.className='text-sm text-[var(--link)] underline';
      link.addEventListener('click',()=>{document.getElementById('profile-coverage').open=true});
      button.replaceWith(link);
    }else button.remove();
  }
}
