/* M09 institution comparison, jurisdiction selections, inspector and visual matrices. */
function formatRichInstitutionalText(str) {
  return escapeHtml(str).replace(/\*\*(.+?)\*\*/g, '<strong class="font-semibold text-[var(--foreground)]">$1</strong>');
}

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

function selectInstitutionSubJurisdiction(topicId, entityKey, subId) {
  const key = `${topicId}:${entityKey}`;
  state.institutionSubSelections[key] = subId;
  const resolved = resolveInstitutionEntity(topicId, entityKey);
  if (resolved && resolved.activeSubLabel) {
    showToast(`已切換「${resolved.name}」至：${resolved.activeSubLabel}`);
  }
  render();
}

function toggleInstitutionEntity(id) {
  const topic = INSTITUTION_COMPARE[state.institutionTopic] || INSTITUTION_COMPARE.education;
  const rec = topic.entities[id];
  const ec = getEconomyById(id);
  const label = rec ? rec.name : (ec ? ec.name : id);
  const idx = state.institutionIds.indexOf(id);
  if (idx >= 0) {
    if (state.institutionIds.length <= 2) {
      showToast('世界制度比較至少需保留 2 個管轄實體。');
      return;
    }
    state.institutionIds.splice(idx, 1);
    showToast(`已從制度比較移除「${label}」。`);
  } else {
    if (state.institutionIds.length >= 4) {
      showToast('一次最多並排比較 4 個管轄實體，請先取消其中一項。');
      return;
    }
    state.institutionIds.push(id);
    showToast(`已加入「${label}」（現共 ${state.institutionIds.length}/4 個）。`);
  }
  render();
}

function applyInstitutionPreset(topicId, presetIdx) {
  const topic = INSTITUTION_COMPARE[topicId];
  if (!topic || !topic.presets || !topic.presets[presetIdx]) return;
  const preset = topic.presets[presetIdx];
  state.institutionTopic = topicId;
  state.institutionIds = [...preset.ids];
  showToast(`已套用研究組合：「${preset.label}」`);
  render();
}

function syncInstitutionFromDataCompare() {
  if (state.compareIds.length >= 2 && state.compareIds.length <= 4) {
    state.institutionIds = [...state.compareIds];
    showToast('已同步 M03 數據比較的所選經濟體至 M09 制度對照。');
    render();
  }
}

function openInstitutionComparisonWith(economyId, topicId) {
  if (!state.institutionIds.includes(economyId)) {
    if (state.institutionIds.length >= 4) {
      state.institutionIds = [economyId, ...state.institutionIds.slice(0, 3)];
    } else {
      state.institutionIds = [economyId, ...state.institutionIds];
    }
  }
  setView('compare', { compareSubTab: 'institution', institutionTopic: topicId });
}

function inspectInstitutionRecord(topicId, entityKey) {
  if(!isIllustrativeWorkspace()){openInspector('教學內容隔離','此內容尚未逐項覆核',workspaceDraftGate('教學草稿','此入口只供教學示範。'));return; }
  const topic = INSTITUTION_COMPARE[topicId];
  if (!topic || !topic.entities[entityKey]) return;
  const rec = resolveInstitutionEntity(topicId, entityKey);
  const statusMeta = COMPARABILITY_STATUS_META[rec.comparabilityStatus] || COMPARABILITY_STATUS_META.comparable;
  const hasResidentRole = Boolean(RESIDENT_MATRIX[rec.economyId]);
  const defaultRole = topicId === 'education' ? 'student' : 'retiree';

  openInspector(
    `M09 法源、有效期與引用追溯 · ${topic.shortTitle || topic.title}`,
    rec.name,
    `
      <div class="p-3.5 rounded-lg border border-[var(--border)] bg-[var(--secondary)] space-y-2 text-xs">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <span class="font-mono text-[var(--muted-foreground)]">管轄實體 ID：<strong class="text-[var(--foreground)]">${escapeHtml(rec.jurisdictionId)}</strong></span>
          ${renderComparabilityBadge(rec.comparabilityStatus)}
        </div>
        <div class="font-semibold text-[var(--foreground)]">${escapeHtml(rec.jurisdictionName)}</div>
        <p class="text-[var(--muted-foreground)]">${escapeHtml(statusMeta.desc)}</p>
      </div>

      <div class="space-y-3 text-xs">
        <div class="p-3 rounded-lg border border-[var(--border)] bg-[var(--background)] space-y-1">
          <div class="text-[var(--muted-foreground)]">主管與執行機關</div>
          <div class="font-medium text-[var(--foreground)]">${escapeHtml(rec.authority)}</div>
        </div>
        <div class="p-3 rounded-lg border border-[var(--border)] bg-[var(--background)] space-y-1">
          <div class="text-[var(--muted-foreground)]">核心法源生效與近期修訂期間（§6.5 時間範圍）</div>
          <div class="font-medium text-[var(--foreground)]">${escapeHtml(rec.effectivePeriod)}</div>
        </div>
      </div>

      <div class="space-y-2">
        <h3 class="text-xs font-semibold uppercase tracking-wide text-[var(--muted-foreground)]">原始法規與官方文件引用（Citations）</h3>
        <div class="space-y-2.5">
          ${(rec.citations || []).map((cit, i) => `
            <div class="p-3.5 rounded-lg border border-[var(--border)] bg-[var(--background)] space-y-1 text-xs">
              <div class="flex items-center justify-between gap-2">
                <span class="font-semibold text-[var(--foreground)]">[${i + 1}] ${escapeHtml(cit.org)}</span>
                <span class="px-1.5 py-0.5 rounded bg-[var(--secondary)] text-[var(--muted-foreground)] font-mono">${escapeHtml(cit.year)}</span>
              </div>
              <div class="text-[var(--foreground)]">${escapeHtml(cit.doc)}</div>
              <a href="${escapeHtml(cit.url)}" target="_blank" rel="noopener noreferrer" class="inline-block text-[var(--link)] hover:underline break-all pt-0.5">${escapeHtml(cit.url)} ↗</a>
            </div>
          `).join('')}
        </div>
      </div>

      <div class="p-3 rounded-lg border border-[var(--border)] bg-[var(--secondary)] text-xs text-[var(--muted-foreground)]">
        <strong class="text-[var(--foreground)]">研究免責與口徑聲明（§2 N / §3.3）：</strong>
        本平台制度紀錄僅供跨學科公共政策與社會比較學習之用，不構成個人法律、移民、升學或醫療建議；具體個人資格請以主管機關最新官方公報為準。
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
        <button type="button" onclick="closeInspector(); openEconomyProfile('${rec.economyId}', '${topic.profileModule}');" class="py-2 px-3 rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] text-xs font-medium cursor-pointer">
          開啟 ${escapeHtml(getEconomyById(rec.economyId)?.name || rec.name)} ${topic.profileModule} 檔案 →
        </button>
        ${hasResidentRole ? `
          <button type="button" onclick="closeInspector(); setView('research', { labSubTab: 'resident', residentEconomyId: '${rec.economyId}', residentRoleId: '${defaultRole}' });" class="py-2 px-3 rounded-lg border border-[var(--border)] bg-[var(--background)] hover:bg-[var(--secondary)] text-xs font-medium cursor-pointer">
            查看當地「${topicId === 'education' ? '學生' : '退休人士'}」日常視角 →
          </button>
        ` : ''}
      </div>
    `
  );
}

function renderInstitutionComparison() {
  // M09 Institutional Comparison state resolution
  const instTopic = INSTITUTION_COMPARE[state.institutionTopic] || INSTITUTION_COMPARE.education;
  const allInstKeys = Object.keys(instTopic.entities);
  const selectedInstKeys = state.institutionIds.filter(k => Boolean(instTopic.entities[k]));
  const activeInstKeys = selectedInstKeys.length >= 2 ? selectedInstKeys : allInstKeys.slice(0, 3);
  const filteredInstFields = instTopic.fields.filter(f =>
    state.institutionDimFilter === 'all' || f.group === state.institutionDimFilter
  );

  // M09 Dynamic Comparability Guardrails (§5 M09 & §6.5)
  const hasInapplicableInst = activeInstKeys.some(k => instTopic.entities[k].comparabilityStatus === 'jurisdiction_inapplicable');
  const hasSubnationalInst = activeInstKeys.some(k => instTopic.entities[k].comparabilityStatus === 'subnational_variation');
  const hasNoEquivalentInst = activeInstKeys.some(k => instTopic.entities[k].comparabilityStatus === 'no_equivalent');
  const hasDataMissingInst = activeInstKeys.some(k => instTopic.entities[k].comparabilityStatus === 'data_missing');

  return `
        <!-- ==================================================================
             M09 WORLD INSTITUTIONAL COMPARISON WORKBENCH (Deepened Phase 2)
             ================================================================== -->
        <section class="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 sm:p-5 space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div class="flex flex-wrap items-center gap-2">
              ${Object.values(INSTITUTION_COMPARE).map(tp => `
                <button type="button" onclick="setView('compare', { institutionTopic: '${tp.id}' })" class="px-3.5 py-2 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${state.institutionTopic === tp.id ? 'pill-active' : 'border-[var(--border)] bg-[var(--background)] text-[var(--foreground)] hover:border-[var(--primary)]'}">
                  ${escapeHtml(tp.shortTitle || tp.title)}
                </button>
              `).join('')}
            </div>
            <button type="button" onclick="state.showPlannedInstTopics = !state.showPlannedInstTopics; render();" class="text-xs text-[var(--link)] hover:underline cursor-pointer">
              ${state.showPlannedInstTopics ? '收起其餘 7 個規劃專題 ▲' : '查看 M09 其餘 7 個規劃專題契約 ▼'}
            </button>
          </div>

          ${state.showPlannedInstTopics ? `
            <div class="p-3.5 rounded-lg border border-dashed border-[var(--border)] bg-[var(--background)] space-y-2 text-xs">
              <div class="font-semibold text-[var(--foreground)]">M09 後續擴展專題路線圖（依 agent.md §5 M09，未核實前不開放偽裝控制項）：</div>
              <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                ${M09_PLANNED_TOPICS.map(pt => `
                  <div class="p-2.5 rounded border border-[var(--border)] bg-[var(--card)] space-y-1">
                    <div class="flex items-center justify-between">
                      <span class="font-semibold text-[var(--foreground)]">${escapeHtml(pt.title)}</span>
                      <span class="px-1.5 py-0.5 rounded border border-[var(--border)] text-[var(--muted-foreground)]">${escapeHtml(pt.phase)}</span>
                    </div>
                    <div class="text-[var(--muted-foreground)] leading-snug">規劃欄位：${escapeHtml(pt.fields)}</div>
                  </div>
                `).join('')}
              </div>
            </div>
          ` : ''}

          <!-- Jurisdiction Selector (2–4 items) & Curated Presets -->
          <div class="pt-3 border-t border-[var(--border)] space-y-3">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div class="text-xs font-semibold text-[var(--foreground)]">
                1. 自選 2–4 個司法／行政管轄實體（已選 ${activeInstKeys.length} / 4 · 以制度實際管轄區為準，不硬套單一國別平均值）
              </div>
              <button type="button" onclick="syncInstitutionFromDataCompare()" class="px-2.5 py-1 rounded border border-[var(--border)] bg-[var(--background)] hover:bg-[var(--secondary)] text-xs font-medium cursor-pointer">
                ⇄ 同步 M03 數據比較對象
              </button>
            </div>

            <div class="flex flex-wrap gap-1.5">
              ${allInstKeys.map(k => {
                const rec = instTopic.entities[k];
                const active = activeInstKeys.includes(k);
                const statusTag =
                  rec.comparabilityStatus === 'subnational_variation' ? ' · 州/邦分權' :
                  rec.comparabilityStatus === 'no_equivalent' ? ' · 無全民單一制' :
                  rec.comparabilityStatus === 'jurisdiction_inapplicable' ? ' · 超國家協調' :
                  rec.comparabilityStatus === 'definition_differs' ? ' · 分層/過渡' :
                  rec.comparabilityStatus === 'data_missing' ? ' · 細項待補' : '';
                return `
                  <button type="button" onclick="toggleInstitutionEntity('${k}')" class="px-3 py-1.5 rounded-full border text-xs transition-colors cursor-pointer ${active ? 'pill-active' : 'border-[var(--border)] bg-[var(--background)] text-[var(--foreground)] hover:border-[var(--primary)]'}">
                    ${active ? '✓ ' : '+ '}${escapeHtml(getEconomyById(k)?.name || rec.name)}${escapeHtml(statusTag)}
                  </button>
                `;
              }).join('')}
            </div>

            <!-- Research Presets -->
            ${instTopic.presets ? `
              <div class="flex flex-wrap items-center gap-2 pt-1 text-xs">
                <span class="text-[var(--muted-foreground)] font-medium">快速研究對照組合：</span>
                ${instTopic.presets.map((pr, pIdx) => `
                  <button type="button" onclick="applyInstitutionPreset('${instTopic.id}', ${pIdx})" class="px-2.5 py-1 rounded-lg border border-[var(--border)] bg-[var(--secondary)] hover:border-[var(--primary)] text-[var(--foreground)] cursor-pointer" title="${escapeHtml(pr.note)}">
                    ★ ${escapeHtml(pr.label)}
                  </button>
                `).join('')}
              </div>
            ` : ''}
          </div>

          <!-- Dynamic Institutional Comparability Alerts (§6.5) -->
          ${(hasInapplicableInst || hasNoEquivalentInst || hasSubnationalInst || hasDataMissingInst) ? `
            <div class="space-y-2 pt-1">
              ${hasInapplicableInst ? `
                <div class="p-3 rounded-lg border border-[var(--border)] bg-[var(--secondary)] text-xs text-[var(--foreground)]">
                  <strong>⛔ 管轄地不適用提示（歐盟 EU-27）：</strong>
                  依據《歐盟運作條約》，歐盟並無制定成員國國內學制、全民醫保融資或公屋租務法規的直接管轄權。歐盟欄位僅展示跨國協調機制（如 ECTS 學分互認、EHIC 臨時跨境就醫卡），<strong>不可當成取代成員國（如德國）的國內制度</strong>。
                </div>
              ` : ''}
              ${hasNoEquivalentInst ? `
                <div class="p-3 rounded-lg border border-[var(--error)]/60 bg-[var(--background)] text-xs text-[var(--foreground)]">
                  <strong class="text-[var(--error)]">⚠️ 無單一全民等價制度提示：</strong>
                  所選對象包含不存在全民統一法定計劃的拼合體系（如美國醫療由僱主私保、65+ Medicare 與聯邦／州 Medicaid 分群構成並留有未受保缺口），比較時請特別留意「適用人群邊界」與「受保不足／免賠額風險」。
                </div>
              ` : ''}
              ${hasSubnationalInst ? `
                <div class="p-3 rounded-lg border border-[var(--warning)]/60 bg-[var(--background)] text-xs text-[var(--foreground)]">
                  <strong class="text-[var(--warning)]">ℹ️ 聯邦與地方分權提示（§6.5 空間範圍）：</strong>
                  所選對象包含州／邦／市高度分權體制（例如德國 16 州教育主權、美國地方學區物業稅與各州 Medicaid 擴展差異、巴西三級分工），欄位已標明聯邦共同法源底線與代表性地方差異。
                </div>
              ` : ''}
              ${hasDataMissingInst ? `
                <div class="p-3 rounded-lg border border-dashed border-[var(--border)] bg-[var(--background)] text-xs text-[var(--muted-foreground)]">
                  <strong class="text-[var(--foreground)]">📋 部分地方細項待核實提示：</strong>
                  所選對象中部分邦／市級執行條例尚未逐一完成原始公報核對，已誠實標示為「部分細項待補」，不以全國推論填補。
                </div>
              ` : ''}
            </div>
          ` : ''}
        </section>

        <!-- Main M09 Topic Stage: Header + Visual Architecture + Dimension Matrix/Cards -->
        <section class="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 sm:p-5 space-y-5">
          <div class="flex flex-col lg:flex-row lg:items-start justify-between gap-3 pb-3 border-b border-[var(--border)]">
            <div class="space-y-1">
              <div class="text-xs font-mono text-[var(--primary)]">
                研究角度：${instTopic.angles.join('、')} · 來源索引：[${escapeHtml(instTopic.source)}]
              </div>
              <h2 class="font-editorial text-xl sm:text-2xl font-bold text-[var(--foreground)]">${escapeHtml(instTopic.title)}</h2>
              <p class="text-xs sm:text-sm text-[var(--muted-foreground)]">${escapeHtml(instTopic.subtitle)}</p>
            </div>
            <button type="button" onclick="inspectConcept('jurisdiction_granularity')" class="shrink-0 self-start px-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--background)] hover:bg-[var(--secondary)] text-xs text-[var(--link)] font-medium cursor-pointer">
              閱讀方法：如何正確比較跨國制度？
            </button>
          </div>

          <!-- Domain-Specific Visual Diagram (Education Age Pathway OR Healthcare Financing Pillars) -->
          ${instTopic.id === 'education' ? renderEducationPathwayVisual(activeInstKeys, instTopic) : ''}
          ${instTopic.id === 'healthcare' ? renderHealthcareArchitectureVisual(activeInstKeys, instTopic) : ''}

          <!-- Dimension Group Filter & Layout Mode Bar -->
          <div class="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div class="flex items-center gap-1.5 overflow-x-auto whitespace-nowrap pb-1 sm:pb-0">
              <span class="text-xs font-semibold text-[var(--muted-foreground)] mr-1">聚焦維度：</span>
              ${INSTITUTION_DIMENSION_FILTERS.map(df => `
                <button type="button" onclick="state.institutionDimFilter = '${df.id}'; render();" class="px-2.5 py-1 rounded-lg border text-xs font-medium cursor-pointer ${state.institutionDimFilter === df.id ? 'pill-active' : 'border-[var(--border)] bg-[var(--background)] text-[var(--foreground)] hover:border-[var(--primary)]'}">
                  ${escapeHtml(df.label)}
                </button>
              `).join('')}
            </div>

            <div class="inline-flex rounded-lg border border-[var(--border)] bg-[var(--background)] p-0.5 text-xs">
              <button type="button" onclick="state.institutionLayout = 'table'; render();" class="px-2.5 py-1 rounded-md font-medium cursor-pointer ${state.institutionLayout === 'table' ? 'pill-active' : 'text-[var(--muted-foreground)]'}">
                並排矩陣表
              </button>
              <button type="button" onclick="state.institutionLayout = 'cards'; render();" class="px-2.5 py-1 rounded-md font-medium cursor-pointer ${state.institutionLayout === 'cards' ? 'pill-active' : 'text-[var(--muted-foreground)]'}">
                分維度卡片（手機友善）
              </button>
            </div>
          </div>

          <!-- Comparison Content: Table Mode vs Card Mode -->
          ${state.institutionLayout === 'table' ? `
            <div class="overflow-x-auto">
              <table class="w-full text-xs text-left border-collapse min-w-[760px]">
                <thead>
                  <tr class="border-b-2 border-[var(--border)]">
                    <th class="py-3.5 pr-3 w-48 text-[var(--muted-foreground)] font-semibold align-top">
                      固定比較維度<br />
                      <span class="font-normal">（分開條文規定與實際體驗）</span>
                    </th>
                    ${activeInstKeys.map(k => {
                      const rec = resolveInstitutionEntity(instTopic.id, k);
                      const subs = rec.subJurisdictions || [];
                      return `
                        <th class="py-3.5 px-3 align-top min-w-[225px]">
                          <div class="space-y-1.5">
                            <div class="flex items-start justify-between gap-1">
                              <button type="button" onclick="openEconomyProfile('${rec.economyId}', '${instTopic.profileModule}')" class="font-editorial text-sm font-bold text-[var(--link)] hover:underline text-left cursor-pointer">
                                ${escapeHtml(rec.name)}
                              </button>
                            </div>
                            <div>${renderComparabilityBadge(rec.comparabilityStatus)}</div>
                            ${subs.length > 1 ? `
                              <div class="pt-1">
                                <label for="sub-jur-${instTopic.id}-${k}" class="block text-[11px] font-semibold text-[var(--primary)] mb-0.5">州／邦子管轄區切換：</label>
                                <select id="sub-jur-${instTopic.id}-${k}" onchange="selectInstitutionSubJurisdiction('${instTopic.id}', '${k}', this.value)" class="w-full px-2 py-1 rounded border border-[var(--primary)]/50 bg-[var(--background)] text-xs font-medium text-[var(--foreground)] cursor-pointer">
                                  ${subs.map(sb => `<option value="${escapeHtml(sb.id)}" ${sb.id === rec.activeSubId ? 'selected' : ''}>${escapeHtml(sb.label)}</option>`).join('')}
                                </select>
                              </div>
                            ` : ''}
                            <div class="text-xs font-normal text-[var(--muted-foreground)] leading-snug">
                              ${escapeHtml(rec.jurisdictionName)}
                            </div>
                            <div class="text-xs font-normal text-[var(--muted-foreground)] pt-0.5 border-t border-[var(--border)]/60">
                              <span class="font-medium text-[var(--foreground)]">生效期：</span>${escapeHtml(rec.effectivePeriod)}
                            </div>
                            <div class="pt-1">
                              <button type="button" onclick="inspectInstitutionRecord('${instTopic.id}', '${k}')" class="w-full py-1.5 px-2.5 rounded border border-[var(--border)] bg-[var(--background)] hover:border-[var(--primary)] text-xs font-medium text-[var(--primary)] cursor-pointer">
                                法源、有效期與引用 (${(rec.citations || []).length}) →
                              </button>
                            </div>
                          </div>
                        </th>
                      `;
                    }).join('')}
                  </tr>
                </thead>
                <tbody class="divide-y divide-[var(--border)]">
                  ${filteredInstFields.map(f => {
                    const isOutcomeRow = f.group === 'outcomes';
                    return `
                      <tr class="${isOutcomeRow ? 'bg-[var(--secondary)]/35' : ''}">
                        <th class="py-4 pr-3 align-top bg-[var(--background)]/60 space-y-1.5">
                          <div class="font-semibold text-[var(--foreground)] leading-snug">${escapeHtml(f.label)}</div>
                          <div>${renderClaimBadge(f.claimType)}</div>
                          ${f.hint ? `<div class="font-normal text-[var(--muted-foreground)] leading-snug">${escapeHtml(f.hint)}</div>` : ''}
                        </th>
                        ${activeInstKeys.map(k => {
                          const rec = resolveInstitutionEntity(instTopic.id, k);
                          return `
                            <td class="py-4 px-3 text-[var(--foreground)] leading-relaxed align-top">
                              ${formatRichInstitutionalText(rec[f.key] || '—')}
                            </td>
                          `;
                        }).join('')}
                      </tr>
                    `;
                  }).join('')}
                </tbody>
              </table>
            </div>
          ` : `
            <!-- Mobile-Friendly Dimension-by-Dimension Cards View -->
            <div class="space-y-4">
              ${filteredInstFields.map(f => `
                <div class="rounded-xl border border-[var(--border)] bg-[var(--background)] p-4 space-y-3">
                  <div class="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[var(--border)]">
                    <div>
                      <h3 class="font-semibold text-sm text-[var(--foreground)]">${escapeHtml(f.label)}</h3>
                      ${f.hint ? `<div class="text-xs text-[var(--muted-foreground)] mt-0.5">${escapeHtml(f.hint)}</div>` : ''}
                    </div>
                    ${renderClaimBadge(f.claimType)}
                  </div>
                  <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                    ${activeInstKeys.map(k => {
                      const rec = resolveInstitutionEntity(instTopic.id, k);
                      const subs = rec.subJurisdictions || [];
                      return `
                        <div class="rounded-lg border border-[var(--border)] bg-[var(--card)] p-3.5 space-y-2 text-xs">
                          <div class="flex flex-wrap items-center justify-between gap-2">
                            <span class="font-editorial font-bold text-sm text-[var(--foreground)]">${escapeHtml(rec.name)}</span>
                            ${renderComparabilityBadge(rec.comparabilityStatus)}
                          </div>
                          ${subs.length > 1 ? `
                            <select aria-label="${escapeHtml(rec.name)} 州／邦子管轄區切換" onchange="selectInstitutionSubJurisdiction('${instTopic.id}', '${k}', this.value)" class="w-full px-2 py-1 rounded border border-[var(--primary)]/40 bg-[var(--background)] text-xs font-medium text-[var(--foreground)] cursor-pointer">
                              ${subs.map(sb => `<option value="${escapeHtml(sb.id)}" ${sb.id === rec.activeSubId ? 'selected' : ''}>${escapeHtml(sb.label)}</option>`).join('')}
                            </select>
                          ` : ''}
                          <p class="text-[var(--foreground)] leading-relaxed">${formatRichInstitutionalText(rec[f.key] || '—')}</p>
                          <div class="pt-1.5 border-t border-[var(--border)] flex items-center justify-between text-[var(--muted-foreground)]">
                            <span class="truncate max-w-[65%]">${escapeHtml(rec.jurisdictionId)}</span>
                            <button type="button" onclick="inspectInstitutionRecord('${instTopic.id}', '${k}')" class="text-[var(--link)] hover:underline shrink-0 cursor-pointer">法源與引用 →</button>
                          </div>
                        </div>
                      `;
                    }).join('')}
                  </div>
                </div>
              `).join('')}
            </div>
          `}
        </section>
      `;
}
