import { isFeatureEnabled } from "./app/core/configuration.js";
import { researchRepository } from "./data/repository.js";
import { closeInspector, openInspector, showToast } from "./app/components/common.js";
import { rememberCoverageFocus } from "./app/components/inspector-focus.js";
import { actionAttr } from "./app/core/action-markup.js";
import { escapeHtml } from "./app/core/format.js";
import { render, setView } from "./app/core/router.js";
import { state, updateState } from "./app/core/state.js";
import { CSV_EXPORT_SCHEMA_VERSION, downloadCsvFile } from "./data/csv-export.js";
import { COVERAGE_INDEX_VERSION, COVERAGE_STATUS, coverageCounts, filterResearchCoverage, getResearchCoverage, researchCoverageCsvDocument } from "./data/research-coverage.js";
import { angleProgress, progressFormat, renderProgressBar } from "./data/research-progress.js";

/* Coverage matrix UI. Uses the existing site’s state, theme, inspector and navigation. */
const COVERAGE_DEFAULT_FILTERS = Object.freeze({query:'',economy:'all',group:'all',discipline:'all',module:'all',phase:'all',status:'all'});


function currentCoverageFilters() { return {...COVERAGE_DEFAULT_FILTERS,...(state.coverageFilters||{})}; }
function setCoverageFilter(key,value) { if(!updateState({coverageFilters:{...currentCoverageFilters(),[key]:value},coveragePage:1},'coverage/filter'))return false; render(); }
function resetCoverageFilters() { updateState({coverageFilters:{...COVERAGE_DEFAULT_FILTERS},coveragePage:1},'coverage/reset'); render(); }
function setCoveragePage(page) { if(!updateState({coveragePage:page},'coverage-matrix/coveragePage'))return false; render(); document.getElementById('coverage-results-heading')?.focus(); }
function openEconomyCoverage(economyId) {
  return setView('learn',{learnSubTab:'coverage',coverageFilters:{...COVERAGE_DEFAULT_FILTERS,economy:economyId},coveragePage:1});
}
function coverageChooseGroup(group) {
  const economy=currentCoverageFilters().economy;
  if(!updateState({coverageFilters:{...COVERAGE_DEFAULT_FILTERS,economy,group},coveragePage:1},'coverage/group'))return false; render();
  document.getElementById('coverage-results-heading')?.focus();
}
function coverageBadge(status,compact=false) {
  const info=COVERAGE_STATUS[status];
  return `<span class="inline-flex items-center justify-center gap-1 text-xs font-semibold whitespace-nowrap" title="${escapeHtml(info.description)}"><span aria-hidden="true" style="display:inline-block;width:7px;height:7px;flex-shrink:0;border-radius:50%;background:${info.color}"></span><span>${escapeHtml(compact?info.short:info.label)}</span></span>`;
}
function coverageOption(value,label,current) { return `<option value="${escapeHtml(value)}" ${String(value)===String(current)?'selected':''}>${escapeHtml(label)}</option>`; }
function coverageSelect(key,label,choices,current) {
  return `<div class="min-w-0"><label for="coverage-filter-${key}" class="block text-xs font-semibold text-[var(--muted-foreground)] mb-1">${escapeHtml(label)}</label><select id="coverage-filter-${key}" data-coverage-filter="${key}" class="w-full min-w-0 px-2.5 py-2 rounded-lg border border-[var(--border)] bg-[var(--background)] text-sm">${choices.map(([value,name])=>coverageOption(value,name,current)).join('')}</select></div>`;
}

function renderCoverageMatrix() {
  const filters=currentCoverageFilters(), result=filterResearchCoverage(filters), all=getResearchCoverage();
  const allCounts=angleProgress(all.cells);
  const pageSize=[20,50,100].includes(state.coveragePageSize)?state.coveragePageSize:20;
  const pageCount=Math.max(1,Math.ceil(result.rows.length/pageSize));
  const page=Math.min(Math.max(1,state.coveragePage||1),pageCount);
  const from=(page-1)*pageSize, visibleRows=result.rows.slice(from,from+pageSize);
  const oneEconomy=result.economies.length===1;
  const groups=[...new Map(all.catalog.map(a=>[a.group,a.groupName])).entries()];
  const distribution=filterResearchCoverage({...filters,status:'all'}).counts;
  const stats=Object.keys(COVERAGE_STATUS).map(id=>`<button type="button" data-coverage-status="${id}" aria-pressed="${filters.status===id}" class="text-left rounded-lg p-2.5 border ${filters.status===id?'border-[var(--primary)] bg-[var(--secondary)]':'border-[var(--border)] bg-[var(--background)] hover:bg-[var(--secondary)]'} cursor-pointer"><div class="flex items-center gap-2 text-xs font-medium">${coverageBadge(id)}</div><div class="font-editorial text-xl font-bold tabular-nums mt-1">${distribution[id]}</div></button>`).join('');
  return `
    <section aria-labelledby="coverage-main-title" class="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 sm:p-5 space-y-4">
      <div class="flex flex-wrap justify-between items-start gap-3">
        <div class="max-w-3xl"><h2 id="coverage-main-title" class="font-editorial text-xl font-bold">100 個研究角度・獨立覆蓋矩陣</h2><p class="mt-1 text-xs text-[var(--muted-foreground)]">依 agent.md v2.0 §2／§8.3 建立；每個角度 × 每個經濟體是一筆獨立記錄。點選角度或單格查閱研究問題、資料入口、來源及待辦。</p></div>
        <span class="text-xs border border-[var(--border)] rounded px-2 py-1 text-[var(--muted-foreground)]">索引 ${COVERAGE_INDEX_VERSION}</span>
      </div>
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
        ${[['研究角度',all.catalog.length,'40 經濟／60 跨學科'],['研究對象',researchRepository.catalog.listEconomies().length,researchRepository.catalog.listEconomies().filter(e=>e.entityType!=='regional_aggregate').length+' 經濟體＋'+researchRepository.catalog.listEconomies().filter(e=>e.entityType==='regional_aggregate').length+' 區域聚合'],['獨立記錄',all.cells.length,'角度 × 對象'],['完整覆核',allCounts.reviewed+' / '+allCounts.applicable,progressFormat(allCounts.reviewRate)+'；不適用已剔除']].map(([label,value,detail])=>`<div class="bg-[var(--background)] border border-[var(--border)] rounded-lg p-3"><div class="text-xs text-[var(--muted-foreground)]">${label}</div><div class="font-editorial text-2xl font-bold tabular-nums text-[var(--foreground)] mt-1">${value}</div><div class="text-xs text-[var(--muted-foreground)] mt-1">${detail}</div></div>`).join('')}
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">${renderProgressBar(allCounts.withContent,allCounts.applicable,'候選內容覆蓋')}${renderProgressBar(allCounts.reviewed,allCounts.applicable,'正式研究覆核','var(--success)')}</div><div class="border border-[var(--border)] rounded-lg bg-[var(--background)] p-3 text-xs text-[var(--muted-foreground)] leading-relaxed">覆蓋狀態不是經濟體評分。原型指標仍是示範；文字命中僅代表候選入口；前次憲制、收入分類等部分查核不等於整個研究角度完成。尚未逐項覆核的記錄不列入完整覆核分子。</div>
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div class="sm:col-span-2"><label for="coverage-query" class="block text-xs font-semibold text-[var(--muted-foreground)] mb-1">搜尋 ID、角度、研究問題及候選資料</label><input id="coverage-query" type="search" class="w-full px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--background)] text-sm" value="${escapeHtml(filters.query)}" placeholder="例如 X09、人口、GDP、教育"/></div>
        ${coverageSelect('economy','經濟體',[['all','全部研究對象'],...researchRepository.catalog.listEconomies().map(e=>[e.id,`${e.name} (${e.id})`])],filters.economy)}
        ${coverageSelect('status','覆蓋狀態',[['all','全部狀態'],...Object.entries(COVERAGE_STATUS).map(([id,m])=>[id,m.label])],filters.status)}
        ${coverageSelect('discipline','研究類別',[['all','全部類別'],['economic','40 個經濟角度'],['cross','60 個跨學科角度']],filters.discipline)}
        ${coverageSelect('group','25 大範疇',[['all','全部範疇'],...groups.map(([g,n])=>[g,`${g} · ${n}`])],filters.group)}
        ${coverageSelect('module','主要內容模組',[['all','全部 12 模組'],...researchRepository.catalog.listModules().map(m=>[m.id,`${m.id} ${m.name}`])],filters.module)}
        ${coverageSelect('phase','範疇規劃階段',[['all','全部階段'],...[1,2,3,4].map(n=>[String(n),`Phase ${n}`])],filters.phase)}
      </div>
      <div class="flex flex-wrap items-center gap-2 justify-between text-xs">
        <button type="button" ${actionAttr(["resetCoverageFilters"])} class="px-3 py-2 rounded-lg border border-[var(--border)] hover:bg-[var(--background)] cursor-pointer">清除所有篩選</button>
        ${isFeatureEnabled("coverageCsv")?'<div class="flex flex-wrap gap-2">':'<p class="text-xs text-[var(--muted-foreground)]">研究覆蓋 CSV 匯出已暫停。</p>'}${isFeatureEnabled("coverageCsv")?`<button type="button" ${actionAttr(["downloadResearchCoverage",'filtered'])} ${result.matchingCells.length?'':'disabled'} class="px-3 py-2 rounded-lg border border-[var(--border)] hover:bg-[var(--background)] disabled:opacity-50 cursor-pointer">匯出篩選覆蓋 CSV（${result.matchingCells.length}）</button><button type="button" ${actionAttr(["downloadResearchCoverage",'all'])} class="px-3 py-2 rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] font-semibold cursor-pointer">匯出完整覆蓋 CSV（${all.cells.length}）</button></div>`:""}
      </div>
      <p class="text-xs text-[var(--muted-foreground)]">CSV v${CSV_EXPORT_SCHEMA_VERSION} · 篩選匯出包含所有相符頁面，僅供覆蓋治理，不是正式統計。<a href="https://github.com/lok274/global-economy-explorer/blob/gh-pages/docs/csv-export.md" class="text-[var(--link)] hover:underline" target="_blank" rel="noopener noreferrer"> 匯出規則 ↗</a></p>
      <div class="space-y-1.5"><p class="text-xs text-[var(--muted-foreground)]">按其他篩選條件計算各狀態筆數；點選狀態卡可篩選。</p><div aria-label="其他條件下各狀態記錄數" class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">${stats}</div></div>
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div><h3 id="coverage-results-heading" tabindex="-1" class="font-semibold text-sm">符合篩選：${result.rows.length} 個角度・${result.matchingCells.length} 筆記錄</h3><p class="text-xs text-[var(--muted-foreground)] mt-1">${filters.status==='all'?'選取任一狀態格展開詳情；在手機可選單一經濟體或水平捲動。':'未符合狀態的格以 — 隱藏，且不納入匯出與計數。'} 目前適用記錄 ${result.counts.applicable}；完整覆核 ${result.counts.reviewRate===null?'不適用':result.counts.reviewRate.toFixed(1)+'%'}。</p></div>
        <label for="coverage-page-size" class="flex items-center gap-2 text-xs text-[var(--muted-foreground)]">每頁角度 <select id="coverage-page-size" class="rounded border border-[var(--border)] bg-[var(--background)] px-2 py-1">${[20,50,100].map(n=>coverageOption(n,n===100?'100（全部）':String(n),pageSize)).join('')}</select></label>
      </div>
      ${visibleRows.length ? `<div id="coverage-scroll" role="region" aria-label="研究角度覆蓋矩陣，可水平捲動" tabindex="0" style="max-height:65vh;overflow:auto;isolation:isolate" class="border border-[var(--border)] rounded-lg">
        <table class="border-separate border-spacing-0 w-full text-xs text-left" style="min-width:${oneEconomy?'500':'1240'}px" aria-label="逐研究角度與經濟體覆蓋矩陣">
          <thead><tr><th scope="col" style="position:sticky;top:0;left:0;z-index:4;min-width:174px;width:220px" class="bg-[var(--background)] px-3 py-3 border-b border-r border-[var(--border)]">角度／主要模組</th>${result.economies.map(e=>`<th scope="col" style="position:sticky;top:0;z-index:3;min-width:${oneEconomy?'120':'73'}px" class="bg-[var(--background)] text-center border-b border-[var(--border)] px-1.5 py-2"><div class="font-mono text-[var(--foreground)]">${escapeHtml(e.id)}</div><div class="text-[var(--muted-foreground)] font-normal whitespace-nowrap">${escapeHtml(e.id==='EUU'?'歐盟':e.id==='SAU'?'沙特':e.name)}</div></th>`).join('')}${oneEconomy?'<th scope="col" style="position:sticky;top:0;z-index:3;min-width:180px" class="bg-[var(--background)] px-3 py-2 border-b border-[var(--border)]">待補強</th>':''}</tr></thead>
          <tbody>${visibleRows.map(({angle:a,cells})=>`<tr><th scope="row" style="position:sticky;left:0;z-index:2;max-width:220px" class="bg-[var(--card)] border-b border-r border-[var(--border)] px-3 py-2 font-normal"><button type="button" id="coverage-angle-${a.id}" ${actionAttr(["inspectCoverageAngle",a.id])} class="text-left w-full group cursor-pointer"><div class="flex items-center gap-2"><span class="font-mono font-bold text-[var(--primary)]">${a.id}</span><span class="font-mono text-[var(--muted-foreground)]">${a.moduleId}</span></div><span class="font-semibold group-hover:underline">${escapeHtml(a.name)}</span></button></th>${cells.map(c=>{const visible=result.status==='all'||c.status===result.status;return `<td class="text-center p-1 border-b border-[var(--border)]" data-coverage-cell="${a.id}:${c.economyId}" data-status="${c.status}">${visible?`<button type="button" id="coverage-cell-${a.id}-${c.economyId}" ${actionAttr(["inspectCoverageCell",a.id,c.economyId])} aria-label="${escapeHtml(`${a.id} ${a.name}・${researchRepository.catalog.listEconomies().find(e=>e.id===c.economyId).name}：${COVERAGE_STATUS[c.status].label}，查看詳情`)}" class="w-full rounded-md border border-[var(--border)] px-1 py-2.5 hover:bg-[var(--secondary)] hover:border-[var(--primary)] cursor-pointer">${coverageBadge(c.status,true)}</button>`:'<span class="text-[var(--muted-foreground)]" aria-label="不符合篩選條件">—</span>'}</td>`;}).join('')}${oneEconomy?`<td class="px-3 py-2 border-b border-[var(--border)] text-[var(--muted-foreground)] leading-relaxed">${escapeHtml(cells[0].missingReason||'—')}</td>`:''}</tr>`).join('')}</tbody>
        </table></div>`:`<div class="rounded-lg border border-dashed border-[var(--border)] py-10 text-center space-y-2"><p class="font-semibold text-sm">沒有符合條件的記錄</p><p class="text-xs text-[var(--muted-foreground)]">嘗試清除條件，或改選其他經濟體、角度或覆蓋狀態。</p><button type="button" ${actionAttr(["resetCoverageFilters"])} class="px-3 py-2 rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] text-xs cursor-pointer">清除篩選</button></div>`}
      <div class="flex items-center justify-between gap-2 text-xs"><span class="text-[var(--muted-foreground)]">${result.rows.length?`${from+1}–${from+visibleRows.length} / ${result.rows.length} 個角度`:'0 個角度'} · 第 ${page}/${pageCount} 頁</span><div class="flex gap-2"><button type="button" ${actionAttr(["setCoveragePage",page-1])} ${page<=1?'disabled':''} class="px-3 py-1.5 rounded border border-[var(--border)] disabled:opacity-40 cursor-pointer">上一頁</button><button type="button" ${actionAttr(["setCoveragePage",page+1])} ${page>=pageCount?'disabled':''} class="px-3 py-1.5 rounded border border-[var(--border)] disabled:opacity-40 cursor-pointer">下一頁</button></div></div>
      <details class="border border-[var(--border)] rounded-lg p-3"><summary class="font-semibold cursor-pointer text-sm">25 大研究範疇總覽（每組 4 個角度）</summary><p class="text-xs text-[var(--muted-foreground)] my-2">按目前經濟體選擇統計全部範疇；點擊範疇進入其四個獨立角度。這不是原型完成百分比。</p><div class="overflow-x-auto"><table class="w-full min-w-[540px] text-xs"><thead><tr class="border-b border-[var(--border)] text-left"><th class="py-2">範疇</th><th>規劃階段</th><th>有候選入口／部分證據</th><th>完整覆核</th></tr></thead><tbody class="divide-y divide-[var(--border)]">${groups.map(([group,name])=>{const angles=all.catalog.filter(a=>a.group===group), ids=new Set(angles.map(a=>a.id));const counts=coverageCounts(all.cells.filter(c=>ids.has(c.angleId)&&result.economies.some(e=>e.id===c.economyId)));return `<tr><td class="py-2 pr-3"><button class="text-[var(--link)] font-semibold hover:underline cursor-pointer text-left" ${actionAttr(["coverageChooseGroup",group])}>${group} · ${escapeHtml(name)}</button></td><td>${escapeHtml(angles[0].phaseLabel)}</td><td>${counts.overview+counts.prototype+counts.evidence_pending+counts.reviewed} / ${counts.applicable}</td><td>${counts.reviewed} / ${counts.applicable}</td></tr>`;}).join('')}</tbody></table></div></details>
      <details class="border border-[var(--border)] rounded-lg p-3 text-xs"><summary class="font-semibold cursor-pointer">覆蓋狀態、來源及計算規則</summary><ul class="space-y-2 mt-3">${Object.entries(COVERAGE_STATUS).map(([id,m])=>`<li>${coverageBadge(id)} · ${escapeHtml(m.description)}</li>`).join('')}</ul><p class="mt-3 text-[var(--muted-foreground)]">規劃階段沿用 25 範疇的規劃範圍；X47 的主要模組採 D09，D08 是交叉連結，不重複計算。數據缺失、示範、未核實資料均不當作實績或完整研究。來源候選是既有引用或目標來源，並非已驗證的逐項證據。現階段為唯讀發布索引，覆核決策須經版本管理後重新發布。</p></details>
    </section>`;
}

function coverageSourceList(ids) {
  return ids.length ? `<ul class="space-y-1.5">${ids.map(id=>{const src=researchRepository.catalog.sourceDirectory()[id];return src?`<li><a href="${escapeHtml(src.url)}" target="_blank" rel="noopener noreferrer" class="text-[var(--link)] hover:underline">[${id}] ${escapeHtml(src.dataset)}</a><span class="text-xs text-[var(--muted-foreground)]"> · ${escapeHtml(src.org)}</span></li>`:'';}).join('')}</ul>` : `<p class="text-xs text-[var(--muted-foreground)]">尚未登記。</p>`;
}
function coverageOpenProfile(economyId,moduleId) { closeInspector(); return setView('profile',{activeEconomyId:economyId,activeModuleId:moduleId}); }

function inspectCoverageAngle(angleId) {
  const model=getResearchCoverage(), angle=model.catalog.find(a=>a.id===angleId); if(!angle)return;
  rememberCoverageFocus();
  const cells=model.cells.filter(c=>c.angleId===angleId), counts=coverageCounts(cells);
  openInspector('獨立研究角度 · '+angle.id,angle.name,`
    <div class="space-y-4"><div class="text-xs text-[var(--muted-foreground)]">${angle.group} · ${escapeHtml(angle.groupName)} · ${escapeHtml(angle.phaseLabel)}</div>
    <section><h3 class="font-semibold text-sm">核心研究問題</h3><p class="mt-1">${escapeHtml(angle.question)}</p></section>
    <section><h3 class="font-semibold text-sm">候選研究內容及資料</h3><p class="mt-1 text-[var(--muted-foreground)]">${escapeHtml(angle.candidates)}</p></section>
    <section><h3 class="font-semibold text-sm">主要模組：${angle.moduleId} ${escapeHtml(researchRepository.catalog.listModules().find(m=>m.id===angle.moduleId)?.name||'')}</h3>${angle.relatedModuleIds.length?`<p class="text-xs mt-1 text-[var(--muted-foreground)]">交叉引用：${angle.relatedModuleIds.join('、')}（不重複計算）</p>`:''}</section>
    <section class="border border-[var(--border)] rounded-lg p-3"><h3 class="font-semibold text-sm">全站候選原型（審查摘要）</h3><p class="text-xs mt-1">${escapeHtml(angle.auditSummary)}</p><h3 class="font-semibold text-sm mt-3">下一步必須補強</h3><p class="text-xs mt-1">${escapeHtml(angle.nextStep)}</p></section>
    <section><h3 class="font-semibold text-sm">各經濟體 · 完整覆核 ${counts.reviewed}/${counts.applicable}</h3><div class="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2">${cells.map(cell=>`<button type="button" ${actionAttr(["inspectCoverageCell",angle.id,cell.economyId])} class="border border-[var(--border)] rounded-lg p-2.5 hover:bg-[var(--secondary)] text-left cursor-pointer flex items-center justify-between gap-2"><span class="font-semibold text-xs">${escapeHtml(researchRepository.catalog.listEconomies().find(e=>e.id===cell.economyId).name)} · ${cell.economyId}</span>${coverageBadge(cell.status,true)}</button>`).join('')}</div></section></div>`);
}

function inspectCoverageCell(angleId,economyId) {
  const model=getResearchCoverage(), angle=model.catalog.find(a=>a.id===angleId), ec=researchRepository.catalog.listEconomies().find(e=>e.id===economyId), cell=model.byKey.get(`${angleId}:${economyId}`); if(!angle||!ec||!cell)return;
  rememberCoverageFocus();
  const refs=cell.contentRefs, kindLabels={overview:'候選文字',prototype:'原型（非實績）',missing:'缺失'};
  openInspector(`${angleId} · ${economyId} · 獨立覆蓋記錄`,`${ec.name}｜${angle.name}` ,`
  <div class="space-y-4"><div class="flex justify-between items-center gap-2"><div>${coverageBadge(cell.status)}</div><button type="button" ${actionAttr(["inspectCoverageAngle",angle.id])} class="text-xs text-[var(--link)] hover:underline cursor-pointer">查看各經濟體對照</button></div><p class="text-xs text-[var(--muted-foreground)]">${escapeHtml(COVERAGE_STATUS[cell.status].description)}</p>
  <section class="p-3 border border-[var(--border)] rounded-lg space-y-2"><h3 class="font-semibold">核心研究問題</h3><p>${escapeHtml(angle.question)}</p><h3 class="font-semibold">候選資料（規格）</h3><p class="text-xs text-[var(--muted-foreground)]">${escapeHtml(angle.candidates)}</p><h3 class="font-semibold">對應內容模組</h3><div class="flex flex-wrap gap-2">${[angle.moduleId,...angle.relatedModuleIds].map(id=>`<button type="button" ${actionAttr(["coverageOpenProfile",economyId,id])} class="text-xs border border-[var(--border)] rounded px-2 py-1.5 text-[var(--link)] hover:bg-[var(--secondary)] cursor-pointer">${id} ${escapeHtml(researchRepository.catalog.listModules().find(m=>m.id===id)?.name||'')} ${id===angle.moduleId?'（主要）':'（交叉）'} →</button>`).join('')}</div></section>
  ${cell.partialScope?`<section class="p-3 rounded-lg border border-[var(--border)] bg-[var(--secondary)]"><h3 class="font-semibold">已查核部分（不是完整覆核）</h3><p class="mt-1 text-xs">${escapeHtml(cell.partialScope)}</p><p class="text-xs text-[var(--muted-foreground)] mt-2">${escapeHtml(cell.partialReviewedAt)} · ${escapeHtml(cell.partialReviewer)}</p></section>`:''}
  <section class="space-y-2"><h3 class="font-semibold">已有內容入口／資料狀態</h3>${refs.length?refs.map(ref=>`<article class="rounded-lg border border-[var(--border)] p-2.5"><div class="text-xs font-semibold">${escapeHtml(ref.label)} <span class="font-normal text-[var(--muted-foreground)]">· ${kindLabels[ref.kind]}</span></div><p class="text-xs text-[var(--muted-foreground)] mt-1">${escapeHtml(ref.detail)}</p>${ref.sourceIds.length?`<p class="text-xs mt-1">候選來源：${escapeHtml(ref.sourceIds.join(' / '))}</p>`:''}${ref.indicatorId?`<button type="button" class="text-xs mt-1.5 text-[var(--link)] hover:underline cursor-pointer" ${actionAttr(["inspectIndicator",ref.indicatorId,economyId])}>檢視示範指標與口徑 →</button>`:''}</article>`).join(''):'<p class="text-xs text-[var(--muted-foreground)]">目前未辨識可獨立索引的入口。可查看主要模組，並按候選資料逐步建立研究記錄。</p>'}</section>
  <section><h3 class="font-semibold">已查核來源（限上述範圍）</h3><div class="text-xs mt-2">${coverageSourceList(cell.citationIds)}</div></section>
  <section><h3 class="font-semibold">候選來源（未核實逐項證據）</h3><div class="text-xs mt-2">${coverageSourceList(cell.candidateSourceIds)}</div></section>
  <section class="border border-[var(--border)] rounded-lg p-3 text-xs space-y-2"><h3 class="font-semibold text-sm">覆核紀錄及研究待辦</h3><div><strong>來源版本／資料狀態：</strong>${escapeHtml(cell.sourceVersion)}</div><div><strong>完整覆核日期：</strong>${escapeHtml(cell.latestReviewedAt||'尚未完成')}</div><div><strong>完整覆核者：</strong>${escapeHtml(cell.reviewer||'未登記')}</div><div><strong>索引版本：</strong>${COVERAGE_INDEX_VERSION}</div><div><strong>缺口／下一步：</strong>${escapeHtml(cell.missingReason||'—')}</div></section></div>`);
}

function downloadResearchCoverage(scope) {
  if(!isFeatureEnabled("coverageCsv")){showToast("目前設定已暫停研究覆蓋 CSV 匯出。");return false;}
  try{
    if(!['all','filtered'].includes(scope))throw Error('無效覆蓋匯出範圍。');
    const filters=currentCoverageFilters(),cells=scope==='all'?getResearchCoverage().cells:filterResearchCoverage(filters).matchingCells;
    if(!cells.length){showToast('沒有符合條件的覆蓋記錄。');return null;}
    const file=researchCoverageCsvDocument(cells,{scope,filters});
    downloadCsvFile(file.csv,file.filename);
    showToast(`已開始下載 ${file.rowCount} 筆獨立覆蓋記錄（非正式數據實績）。`);
    return file.csv;
  }catch(error){showToast(error.message||'覆蓋 CSV 無法匯出。');return null;}
}

function bindCoverageEvents() {
  document.querySelectorAll('[data-coverage-filter]').forEach(el=>el.addEventListener('change',e=>setCoverageFilter(el.dataset.coverageFilter,e.target.value)));
  document.querySelectorAll('[data-coverage-status]').forEach(el=>el.addEventListener('click',()=>setCoverageFilter('status',currentCoverageFilters().status===el.dataset.coverageStatus?'all':el.dataset.coverageStatus)));
  const size=document.getElementById('coverage-page-size'); if(size)size.addEventListener('change',e=>{if(!updateState({coveragePageSize:Number(e.target.value),coveragePage:1},'coverage/page-size'))return;render();});
  const input=document.getElementById('coverage-query');
  if(input){let composing=false;const update=e=>{if(composing)return;const pos=e.target.selectionStart;if(!updateState({coverageFilters:{...currentCoverageFilters(),query:e.target.value},coveragePage:1},'coverage/query'))return;render();const next=document.getElementById('coverage-query');if(next){next.focus();next.setSelectionRange(pos,pos);}};input.addEventListener('compositionstart',()=>composing=true);input.addEventListener('compositionend',e=>{composing=false;update(e);});input.addEventListener('input',update);}
}

export { bindCoverageEvents, coverageChooseGroup, coverageOpenProfile, downloadResearchCoverage, inspectCoverageAngle, inspectCoverageCell, openEconomyCoverage, renderCoverageMatrix, resetCoverageFilters, setCoveragePage };
