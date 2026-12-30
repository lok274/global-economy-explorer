import { actionAttr } from "../core/action-markup.js";
import { escapeHtml } from "../core/format.js";

export function progressPercent(n,d) { return d>0 ? 100*n/d : null; }
export function progressFormat(p) { return p===null?'—':p.toFixed(1)+'%'; }
export function renderProgressBar(n,d,label,color='var(--primary)') {
  const rate=progressPercent(n,d);
  return '<div class="space-y-1"><div class="flex justify-between gap-2 text-xs"><span class="text-[var(--muted-foreground)]">'+escapeHtml(label)+'</span><span class="font-semibold tabular-nums">'+n+' / '+d+' · '+progressFormat(rate)+'</span></div><div role="progressbar" aria-label="'+escapeHtml(label)+'" aria-valuemin="0" aria-valuemax="100" '+(rate===null?'aria-valuetext="不適用"':'aria-valuenow="'+rate.toFixed(1)+'"')+' class="w-full h-2 rounded-full bg-[var(--secondary)] overflow-hidden"><div class="h-full" style="width:'+(rate??0)+'%;background:'+color+'"></div></div></div>';
}
export function renderProfileProgress(economyId,p) {
  return '<div class="space-y-2">'+renderProgressBar(p.moduleEntries,p.moduleTotal,'模組原型入口')+renderProgressBar(p.withContent,p.applicable,'候選內容覆蓋')+renderProgressBar(p.reviewed,p.applicable,'正式研究覆核','var(--success)')+
    '<div class="text-[var(--muted-foreground)]">有入口／示範或部分證據不等於完整覆核；不適用 '+p.not_applicable+' 筆不計入研究分母。</div><button type="button" '+actionAttr(['openEconomyCoverage',economyId])+' class="w-full rounded border border-[var(--border)] bg-[var(--card)] p-2 text-left hover:border-[var(--primary)] cursor-pointer"><span class="font-semibold text-[var(--link)]">研究角度覆蓋 →</span></button></div>';
}
