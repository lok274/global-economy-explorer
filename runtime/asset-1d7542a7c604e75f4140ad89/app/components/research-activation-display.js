// Shared accessible research entry points. Render only the selected formal partition.
import { gdpResearchAvailability, gdpResearchQuestions, GDP_RESEARCH_SCOPE } from "../services/research-activation.js";
import { COMPARISON_DATA_MODES } from "../../data/comparison-engine.js";
import { evidenceHttps } from "../../data/evidence-contracts.js";
import { researchRepository } from "../../data/repository.js";
import { actionAttr } from "../core/action-markup.js";
import { escapeHtml, formatMetricValue } from "../core/format.js";

const labels={available:'已發布有值','source-null':'來源明示缺失（null）',unavailable:'未有此模式的已發布記錄',multiple:'多筆不同記錄，須查閱口徑',blocked:'核驗未通過'};
const e=escapeHtml;
const sourceButton=()=>`<button type="button" ${actionAttr(['setView','learn',{learnSubTab:'sources'}])} class="text-[var(--link)] hover:underline text-xs font-medium">查看來源與資料狀態 →</button>`;
const compareButton=()=>`<button type="button" ${actionAttr(['setView','compare',{compareSubTab:'data',compareIndicator:GDP_RESEARCH_SCOPE.indicatorId,compareYearMode:'manual',compareManualYear:GDP_RESEARCH_SCOPE.year}])} class="text-[var(--link)] hover:underline text-xs font-medium">以現有選取對象查閱 2024 名義 GDP →</button>`;
function renderResearchActivation(mode,{detail=false}={}){
  const m=gdpResearchAvailability(mode);
  if(!m)return '';
  const c=m.counts;
  return `<section data-research-activation="${e(mode)}" class="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 space-y-3">
    <div class="flex flex-wrap items-center justify-between gap-2"><h2 class="font-editorial text-lg font-bold">2024 年名義 GDP · A02 研究入口</h2><span class="text-xs text-[var(--muted-foreground)]">${e(COMPARISON_DATA_MODES[mode])}</span></div>
    ${m.valid?`<p class="text-sm"><strong data-gdp-available="${c.available}" class="tabular-nums">${c.available} / ${m.total}</strong> 個指定研究對象有單一可查閱的已發布數值。</p>`:'<p class="text-sm text-[var(--error)]">正式證據登記冊驗證失敗，已停止資料查閱。</p>'}
    <div class="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[var(--muted-foreground)]">
      ${['source-null','unavailable','multiple','blocked'].map(k=>`<span>${e(labels[k])}：${c[k]}</span>`).join('')}
    </div>
    <p class="text-xs text-[var(--muted-foreground)]">按所選模式與 2024 年標籤核對，不補入其他年份或資料模式；有值不表示期間或口徑可比，亦不代表 A02 完整研究已覆核。</p>
    ${detail? `<ul aria-label="指定研究對象資料狀態" class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">${m.rows.map(r=>`<li class="border border-[var(--border)] rounded-lg p-2 flex flex-wrap justify-between gap-2" data-gdp-economy="${e(r.id)}" data-gdp-status="${e(r.status)}"><button type="button" ${actionAttr(['openEconomyProfile',r.id])} class="text-[var(--link)] hover:underline font-medium">${e(r.name)} (${e(r.id)})</button><span>${e(labels[r.status])}</span></li>`).join('')}</ul>`:''}
    <div class="flex flex-wrap gap-3">${compareButton()}${detail?'':sourceButton()}</div>
  </section>`;
}
function renderGdpResearchRecord(economyId,mode){
  const model=gdpResearchAvailability(mode),row=model?.rows.find(r=>r.id===economyId);
  if(!row)return '';
  const r=row.record,ind=researchRepository.catalog.indicatorMap()[GDP_RESEARCH_SCOPE.indicatorId];
  const exactLink=r&&evidenceHttps(r.citationExactUrl)?`<a class="text-[var(--link)] hover:underline" href="${e(r.citationExactUrl)}" target="_blank" rel="noopener noreferrer">精確來源記錄 ↗</a>`:'';
  return `<section data-gdp-profile="${e(row.status)}" class="rounded-lg border border-[var(--border)] p-3 space-y-2 text-xs">
    <h3 class="font-semibold text-sm">A02 · 2024 名義 GDP（指定年度）</h3>
    <p>${e(labels[row.status])}${row.entityType==='regional_aggregate'?' · 區域聚合，不可與成員直接加總':''}</p>
    ${r?`<div class="font-semibold text-base tabular-nums" data-gdp-value="${r.value===null?'null':e(r.value)}">${e(formatMetricValue(r.value,ind))} ${e(r.unit)}</div>
    <p>實際期間：${e(r.periodStart)} 至 ${e(r.periodEnd)} · ${e(r.periodBasis==='fiscal'?'財政年':'曆年／來源所列期間')}</p>
    <details><summary class="cursor-pointer text-[var(--link)]">來源、引證及統計限制</summary><div class="space-y-1 mt-2 break-words"><p>${e(r.sourceOrg)} · ${e(r.sourceVersion)} · 來源更新 ${e(r.releaseDate)} · 擷取 ${e(r.retrievedAt)}</p><p>觀測：${e(r.observationId)} · 引證：${e(r.primaryCitationId)}</p><p>${e(r.citationLocator)}</p><p>${e(r.observationPeriodNote||r.periodNote||'')}；${e(r.geographyScope||'')}</p><p>${e(r.citationLimitation||'')}${r.missingReason?'；'+e(r.missingReason):''}</p>${exactLink}</div></details>`:'<p class="text-[var(--muted-foreground)]">不由較新／舊年份、其他模式或教學資料填補。</p>'}
    <div class="flex flex-wrap gap-3">${compareButton()}${sourceButton()}</div>
  </section>`;
}
function renderComparisonAvailability(aligned){
  if(aligned.dataMode==='illustrative'||!aligned.rows.length)return '';
  const missing=aligned.rows.filter(r=>r.value===null);
  if(!missing.length)return !aligned.comparisonAllowed?`<p data-research-comparison="context" class="text-xs text-[var(--muted-foreground)]">個別數值可查閱不等於可比較；保留引證，但依現有引擎判定停止不相容的比較、排名及加總。 ${sourceButton()}</p>`:'';
  return `<div data-research-comparison="${missing.length===aligned.rows.length?'empty':'partial'}" class="space-y-2 text-xs"><p>本次條件下列對象缺少可採用數值；保留原選取及缺失原因，不改選其他年份或模式。</p><ul class="list-disc pl-5 space-y-1">${missing.map(r=>`<li>${e(r.economy.name)}：${e(r.missingReason||'沒有合資格觀測')}</li>`).join('')}</ul>${sourceButton()}</div>`;
}
function renderGdpResearchQuestions(mode){
  const q=gdpResearchQuestions(mode);
  return q.length?`<span class="text-[var(--muted-foreground)]">現有發布記錄研究問題：</span>${q.map(x=>`<button type="button" ${actionAttr(['patchUiState','m12Query',x.query],['render'])} class="px-2.5 py-1 rounded-lg border border-[var(--border)] hover:bg-[var(--secondary)] text-xs">${e(x.query)}</button>`).join('')}`:`<span class="text-[var(--muted-foreground)]">此模式暫無可建議的 2024 名義 GDP 單筆有值問題；仍可自行輸入研究問題。</span>${sourceButton()}`;
}
export { renderResearchActivation, renderGdpResearchRecord, renderComparisonAvailability, renderGdpResearchQuestions };
