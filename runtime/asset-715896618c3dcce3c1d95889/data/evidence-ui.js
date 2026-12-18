import { researchRepository } from "./repository.js";
import { renderClaimBadge } from "../app/components/common.js";
import { escapeHtml } from "../app/core/format.js";
import { EVIDENCE_CONTRACT_VERSION, evidenceClaimDetails, evidenceLocatorText } from "./evidence-contracts.js";

/* Published evidence displays. Candidate directory and teaching content remain separate. */
function renderEvidenceRegistryStatus(){
  const p=researchRepository.evidence.publication();
  const counts=[['Source 來源發布',p.sources.length],['Citation 精確引證',p.citations.length],['Claim 研究主張',p.claims.length],
    ['Observation 觀測紀錄',Object.values(p.observations).reduce((n,a)=>n+a.length,0)]];
  return '<section class="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 space-y-3" data-evidence-registry="'+(p.valid?'valid':'blocked')+'"><h2 class="font-editorial text-lg font-bold">正式證據資料契約 v'+EVIDENCE_CONTRACT_VERSION+'</h2>'+
    '<p class="text-xs text-[var(--muted-foreground)]">'+(p.valid?'只計已發布且通過結構、引用及發布門檻的紀錄。候選來源目錄與基本資料舊查核紀錄不算本契約下的發布。':'資料契約驗證失敗；正式證據批次已停止發布，請檢查 GitHub 驗證紀錄。')+'</p>'+
    '<div class="grid grid-cols-2 lg:grid-cols-4 gap-2">'+counts.map(([label,n])=>'<div class="rounded-lg border border-[var(--border)] p-3"><div class="text-xs text-[var(--muted-foreground)]">'+escapeHtml(label)+'</div><div class="text-xl font-bold tabular-nums">'+n+'</div></div>').join('')+'</div>'+
    '<p class="text-xs text-[var(--muted-foreground)]">已公布統計 '+p.observations.reported.length+' 筆 · 機構估計 '+p.observations.estimate.length+' 筆 · 預測 '+p.observations.forecast.length+' 筆。自動化驗證不等於人工查核來源。</p>'+
    '<a class="text-xs text-[var(--link)] hover:underline" href="https://github.com/lok274/global-economy-explorer/blob/gh-pages/docs/evidence-contracts.md" target="_blank" rel="noopener noreferrer">查看 Source、Citation、Claim、Observation 契約 ↗</a><div class="mt-3 rounded-lg border border-[var(--border)] p-3"><p class="font-semibold text-sm">首批官方統計待覆核資料區</p><p class="text-xs text-[var(--muted-foreground)]">世界銀行 WDI 已擷取的原始快照、逐筆引證及草稿資料契約；此區不計入上方已發布數量。</p><a href="./wdi-review.html" class="text-sm text-[var(--link)] font-semibold hover:underline">開啟待覆核資料區 ↗</a> · <a href="./lineage.html" class="text-sm text-[var(--link)] font-semibold hover:underline">查閱資料血緣 ↗</a></div></section>';
}
function renderPublishedClaims(economyId,mode){
  const claims=researchRepository.evidence.listClaims([economyId],mode);
  return '<section class="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 space-y-3" data-published-claims>'+
    '<h2 class="text-lg font-bold">正式發布研究主張</h2>'+
    (claims.length?claims.map(c=>'<article class="rounded-lg border border-[var(--border)] p-3 space-y-2" data-claim-id="'+escapeHtml(c.id)+'">'+
      '<div class="text-xs">'+renderClaimBadge(c.claimType)+' · '+escapeHtml(c.id)+' · '+escapeHtml(c.moduleId)+'</div>'+
      '<p>'+escapeHtml(c.text)+'</p><p class="text-xs text-[var(--muted-foreground)]">'+escapeHtml(c.scope)+' · '+escapeHtml(c.periodStart?c.periodStart+' 至 '+c.periodEnd:c.periodNote)+'</p>'+
      evidenceClaimDetails(c).map(t=>'<p class="text-xs">'+escapeHtml(t)+'</p>').join('')+
      '<div class="text-xs">限制：'+escapeHtml(c.limitations.join('；'))+'</div><ul class="text-xs space-y-1">'+researchRepository.evidence.resolveClaimCitations(c).map(({citation:x,source:s})=>'<li>['+escapeHtml(x.id)+'] '+escapeHtml(x.role)+' · <a target="_blank" rel="noopener noreferrer" class="text-[var(--link)] hover:underline" href="'+escapeHtml(x.locator.url||s.url)+'">'+escapeHtml(s.publisher+' — '+s.title)+'</a> · '+escapeHtml(s.version+' · '+evidenceLocatorText(x))+'<div>'+escapeHtml(x.evidenceNote+'；限制：'+x.limitation)+'</div></li>').join('')+'</ul>'+
      '<div class="text-xs text-[var(--muted-foreground)]">覆核 '+escapeHtml(c.review.reviewedAt)+' · '+escapeHtml(c.review.reviewer)+'；發布 '+escapeHtml(c.publishedAt)+'</div></article>').join(''):
      '<p class="text-xs text-[var(--muted-foreground)]">暫未有符合此資料模式及經濟體範圍的已發布 Claim；不引用教學草稿。</p>')+'</section>';
}
function evidenceClaimMarkdown(c){
  return ['### '+c.id+' · '+(researchRepository.catalog.claimTypes()[c.claimType]?.label||c.claimType),c.text,'- 範圍：'+c.scope+'；期間：'+(c.periodStart?c.periodStart+' 至 '+c.periodEnd:c.periodNote),
    ...evidenceClaimDetails(c).map(t=>'- '+t),'- 限制：'+c.limitations.join('；'),'- 覆核：'+c.review.reviewer+' / '+c.review.reviewedAt+'；發布 '+c.publishedAt,
    ...researchRepository.evidence.resolveClaimCitations(c).map(({citation:x,source:s})=>'- ['+x.id+'] '+x.role+'；['+s.id+'] '+s.publisher+' — '+s.title+' · '+s.version+' · '+evidenceLocatorText(x)+' · '+(x.locator.url||s.url)+'；'+x.evidenceNote+'；限制：'+x.limitation)].join('\n');
}

export { renderEvidenceRegistryStatus, renderPublishedClaims };
