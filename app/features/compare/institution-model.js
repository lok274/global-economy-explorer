import { escapeHtml } from "../../core/format.js";
import { state } from "../../core/state.js";
import { COMPARABILITY_STATUS_META, INSTITUTION_COMPARE } from "../../../data/illustrative-research.js";

/* Shared jurisdiction resolution and comparability badges. */
function renderComparabilityBadge(statusKey) {
  const meta = COMPARABILITY_STATUS_META[statusKey] || COMPARABILITY_STATUS_META.comparable;
  const toneClass =
    meta.tone === 'success' ? 'border-[var(--success)] text-[var(--success)]' :
    meta.tone === 'warning' ? 'border-[var(--warning)] text-[var(--warning)]' :
    meta.tone === 'error' ? 'border-[var(--error)] text-[var(--error)]' :
    meta.tone === 'primary' ? 'border-[var(--primary)] text-[var(--primary)]' :
    'border-[var(--border)] text-[var(--muted-foreground)]';
  return `<span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border bg-[var(--background)] ${toneClass}" title="${escapeHtml(meta.desc)}">${escapeHtml(meta.shortLabel)}</span>`;
}

function resolveInstitutionEntity(topicId, entityKey) {
  const topic = INSTITUTION_COMPARE[topicId];
  if (!topic || !topic.entities[entityKey]) return null;
  const base = topic.entities[entityKey];
  const subs = base.subJurisdictions || [];
  const activeSubId = state.institutionSubSelections[`${topicId}:${entityKey}`] || 'baseline';
  const activeSub = subs.find(s => s.id === activeSubId) || subs[0] || null;
  if (!activeSub || activeSub.id === 'baseline') {
    return { ...base, activeSubId: 'baseline', activeSubLabel: activeSub ? activeSub.label : null };
  }
  return {
    ...base,
    ...activeSub,
    economyId: base.economyId,
    name: base.name,
    comparabilityStatus: base.comparabilityStatus,
    subJurisdictions: base.subJurisdictions,
    activeSubId: activeSub.id,
    activeSubLabel: activeSub.label
  };
}

export { renderComparabilityBadge, resolveInstitutionEntity };
