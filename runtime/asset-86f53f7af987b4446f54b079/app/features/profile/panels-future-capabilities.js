import { workspaceTeaching } from "../../services/data-access.js";
import { actionAttr } from "../../core/action-markup.js";
import { escapeHtml } from "../../core/format.js";

/* M02 illustrative profile panels only; called through the teaching-mode profile gate. */
function renderProfileFutureCapabilities(ec, activeModMeta) {
  return `            ${(activeModMeta.id === 'D06' || activeModMeta.id === 'D11') && workspaceTeaching('MONETARY_FX_DATA')[ec.id] ? (() => {
              const mf = workspaceTeaching('MONETARY_FX_DATA')[ec.id];
              const rate24 = mf.policy_rate_pct[2024];
              const res24 = mf.fx_reserves_gdp_pct[2024];
              return `
                <div class="rounded-xl border border-[var(--border)] bg-[var(--background)] p-4 space-y-3">
                  <div class="flex flex-wrap items-center justify-between gap-2">
                    <div class="flex flex-wrap items-center gap-2">
                      <span class="text-xs font-semibold text-[var(--foreground)]">貨幣主權、匯率制度與美元化／輸入性衝擊（2024 示範基準）</span>
                      <span class="px-2 py-0.5 rounded bg-[var(--secondary)] text-[11px] font-medium text-[var(--primary)]">政策利率 ${rate24 !== null && rate24 !== undefined ? rate24.toFixed(2) + '%' : 'S$NEER 匯率區間制（見缺值說明）'}</span>
                      <span class="px-2 py-0.5 rounded bg-[var(--secondary)] text-[11px] font-medium text-[var(--warning)]">外儲／GDP ${res24 !== null && res24 !== undefined ? res24.toFixed(1) + '%' : '缺值'}</span>
                      <span class="px-2 py-0.5 rounded bg-[var(--secondary)] text-[11px] text-[var(--muted-foreground)]">${escapeHtml(mf.regimeBadge)}</span>
                    </div>
                    <div class="flex flex-wrap items-center gap-2 text-xs">
                      <button type="button" ${actionAttr(["setView",'compare',{compareSubTab:'data',compareIndicator:'policy_rate_pct'}])} class="text-[var(--link)] hover:underline cursor-pointer">並排比較政策利率 →</button>
                      <button type="button" ${actionAttr(["setView",'research',{labSubTab:'graph',activeGraphId:'monetary_sovereignty'}])} class="text-[var(--link)] hover:underline cursor-pointer">看貨幣主權因果圖 →</button>
                    </div>
                  </div>
                  <div class="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                    <div class="p-3 rounded-lg border border-[var(--border)] bg-[var(--card)] space-y-1">
                      <div class="font-semibold text-[var(--foreground)]">匯率制度與不可能三角取捨</div>
                      <p class="text-[var(--muted-foreground)] leading-relaxed">${escapeHtml(mf.trilemmaChoice)}</p>
                    </div>
                    <div class="p-3 rounded-lg border border-[var(--border)] bg-[var(--card)] space-y-1">
                      <div class="font-semibold text-[var(--foreground)]">美元息口周期與輸入性衝擊</div>
                      <p class="text-[var(--muted-foreground)] leading-relaxed">${escapeHtml(mf.dollarCycleImpact)}</p>
                    </div>
                    <div class="p-3 rounded-lg border border-[var(--border)] bg-[var(--card)] space-y-1">
                      <div class="font-semibold text-[var(--foreground)]">外匯儲備緩衝與結算多元化</div>
                      <p class="text-[var(--muted-foreground)] leading-relaxed">${escapeHtml(mf.reserveAndBuffer)}</p>
                    </div>
                  </div>
                </div>
              `;
            })() : ''}

            ${(activeModMeta.id === 'D02' || activeModMeta.id === 'D10') && workspaceTeaching('CLIMATE_RESILIENCE_DATA')[ec.id] ? (() => {
              const cr = workspaceTeaching('CLIMATE_RESILIENCE_DATA')[ec.id];
              const nonlife24 = cr.nonlife_insurance_gdp_pct[2024];
              const gap24 = cr.natcat_protection_gap_pct[2024];
              const gapColor = gap24 !== null && gap24 <= 50 ? 'text-[var(--success)]' : gap24 !== null && gap24 <= 75 ? 'text-[var(--primary)]' : 'text-[var(--warning)]';
              return `
                <div class="rounded-xl border border-[var(--border)] bg-[var(--background)] p-4 space-y-3">
                  <div class="flex flex-wrap items-center justify-between gap-2">
                    <div class="flex flex-wrap items-center gap-2">
                      <span class="text-xs font-semibold text-[var(--foreground)]">極端氣候災害、物理基建韌性與保險覆蓋缺口（2024 示範基準）</span>
                      <span class="px-2 py-0.5 rounded bg-[var(--secondary)] text-[11px] font-medium text-[var(--primary)]">非壽險／GDP ${nonlife24 !== null && nonlife24 !== undefined ? nonlife24.toFixed(2) + '%' : '缺值'}</span>
                      <span class="px-2 py-0.5 rounded bg-[var(--secondary)] text-[11px] font-medium ${gapColor}">未投保保護缺口 ${gap24 !== null && gap24 !== undefined ? gap24.toFixed(1) + '%' : '無巨災比例統計（見缺值說明）'}</span>
                      <span class="px-2 py-0.5 rounded bg-[var(--secondary)] text-[11px] text-[var(--muted-foreground)]">${escapeHtml(cr.hazardBadge)}</span>
                    </div>
                    <div class="flex flex-wrap items-center gap-2 text-xs">
                      <button type="button" ${actionAttr(["setView",'compare',{compareSubTab:'data',compareIndicator:'natcat_protection_gap_pct'}])} class="text-[var(--link)] hover:underline cursor-pointer">並排比較天災保護缺口 →</button>
                      <button type="button" ${actionAttr(["setView",'research',{labSubTab:'graph',activeGraphId:'climate_resilience'}])} class="text-[var(--link)] hover:underline cursor-pointer">看氣候韌性因果圖 →</button>
                    </div>
                  </div>
                  <div class="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                    <div class="p-3 rounded-lg border border-[var(--border)] bg-[var(--card)] space-y-1">
                      <div class="font-semibold text-[var(--foreground)]">物理防災基建與高溫／海平面韌性</div>
                      <p class="text-[var(--muted-foreground)] leading-relaxed">${escapeHtml(cr.physicalInfra)}</p>
                    </div>
                    <div class="p-3 rounded-lg border border-[var(--border)] bg-[var(--card)] space-y-1">
                      <div class="font-semibold text-[var(--foreground)]">商業保險、政策性天災池與最後承保人</div>
                      <p class="text-[var(--muted-foreground)] leading-relaxed">${escapeHtml(cr.insurancePool)}</p>
                    </div>
                    <div class="p-3 rounded-lg border border-[var(--border)] bg-[var(--card)] space-y-1">
                      <div class="font-semibold text-[var(--foreground)]">熱浪與災害對勞動、樓價及民生衝擊</div>
                      <p class="text-[var(--muted-foreground)] leading-relaxed">${escapeHtml(cr.distributionalImpact)}</p>
                    </div>
                  </div>
                </div>
              `;
            })() : ''}

            ${(activeModMeta.id === 'D10' || activeModMeta.id === 'D07') && workspaceTeaching('HEALTH_SPAN_DATA')[ec.id] ? (() => {
              const hs = workspaceTeaching('HEALTH_SPAN_DATA')[ec.id];
              const hale24 = hs.hale_years[2024];
              const gap24 = hs.unhealthy_years_gap[2024];
              const haleColor = hale24 !== null && hale24 >= 71 ? 'text-[var(--success)]' : hale24 !== null && hale24 >= 64 ? 'text-[var(--primary)]' : 'text-[var(--warning)]';
              return `
                <div class="rounded-xl border border-[var(--border)] bg-[var(--background)] p-4 space-y-3">
                  <div class="flex flex-wrap items-center justify-between gap-2">
                    <div class="flex flex-wrap items-center gap-2">
                      <span class="text-xs font-semibold text-[var(--foreground)]">健康預期壽命、慢性病負擔與心理健康隱性成本（2024 示範基準）</span>
                      <span class="px-2 py-0.5 rounded bg-[var(--secondary)] text-[11px] font-medium ${haleColor}">HALE 健康壽命 ${hale24 !== null && hale24 !== undefined ? hale24.toFixed(1) + ' 歲' : '無獨立 WHO 表（見缺值說明）'}</span>
                      <span class="px-2 py-0.5 rounded bg-[var(--secondary)] text-[11px] font-medium text-[var(--warning)]">帶病失能期 ${gap24 !== null && gap24 !== undefined ? gap24.toFixed(1) + ' 年' : '缺值（見缺值說明）'}</span>
                      <span class="px-2 py-0.5 rounded bg-[var(--secondary)] text-[11px] text-[var(--muted-foreground)]">${escapeHtml(hs.healthBadge)}</span>
                    </div>
                    <div class="flex flex-wrap items-center gap-2 text-xs">
                      <button type="button" ${actionAttr(["setView",'compare',{compareSubTab:'data',compareIndicator:'hale_years'}])} class="text-[var(--link)] hover:underline cursor-pointer">並排比較健康壽命 →</button>
                      <button type="button" ${actionAttr(["setView",'research',{labSubTab:'graph',activeGraphId:'health_span_burden'}])} class="text-[var(--link)] hover:underline cursor-pointer">看健康壽命因果圖 →</button>
                    </div>
                  </div>
                  <div class="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                    <div class="p-3 rounded-lg border border-[var(--border)] bg-[var(--card)] space-y-1">
                      <div class="font-semibold text-[var(--foreground)]">健康壽命與帶病生存期</div>
                      <p class="text-[var(--muted-foreground)] leading-relaxed">${escapeHtml(hs.healthVsLongevity)}</p>
                    </div>
                    <div class="p-3 rounded-lg border border-[var(--border)] bg-[var(--card)] space-y-1">
                      <div class="font-semibold text-[var(--foreground)]">代謝慢性病與都市飲食／步行設計</div>
                      <p class="text-[var(--muted-foreground)] leading-relaxed">${escapeHtml(hs.metabolicAndUrban)}</p>
                    </div>
                    <div class="p-3 rounded-lg border border-[var(--border)] bg-[var(--card)] space-y-1">
                      <div class="font-semibold text-[var(--foreground)]">職場過勞與心理健康隱性成本</div>
                      <p class="text-[var(--muted-foreground)] leading-relaxed">${escapeHtml(hs.mentalAndWork)}</p>
                    </div>
                  </div>
                </div>
              `;
            })() : ''}

            ${(activeModMeta.id === 'D09' || activeModMeta.id === 'D11') && workspaceTeaching('SCIENCE_CAPITAL_DATA')[ec.id] ? (() => {
              const sc = workspaceTeaching('SCIENCE_CAPITAL_DATA')[ec.id];
              const basic24 = sc.basic_research_share_pct[2024];
              const ip24 = sc.ip_net_receipts_gdp_pct[2024];
              const ipLabel = ip24 === null || ip24 === undefined ? '缺值' : (ip24 >= 0 ? '+' : '') + ip24.toFixed(2) + '% GDP';
              const ipColor = ip24 !== null && ip24 >= 0 ? 'text-[var(--success)]' : 'text-[var(--warning)]';
              return `
                <div class="rounded-xl border border-[var(--border)] bg-[var(--background)] p-4 space-y-3">
                  <div class="flex flex-wrap items-center justify-between gap-2">
                    <div class="flex flex-wrap items-center gap-2">
                      <span class="text-xs font-semibold text-[var(--foreground)]">基礎科研、國防外溢與主權「耐心資本」（2024 示範基準）</span>
                      <span class="px-2 py-0.5 rounded bg-[var(--secondary)] text-[11px] font-medium text-[var(--primary)]">基礎研究佔 R&D ${basic24 !== null && basic24 !== undefined ? basic24.toFixed(1) + '%' : '未按 Frascati 拆細（見缺值說明）'}</span>
                      <span class="px-2 py-0.5 rounded bg-[var(--secondary)] text-[11px] font-medium ${ipColor}">IP 淨收支 ${ipLabel}</span>
                      <span class="px-2 py-0.5 rounded bg-[var(--secondary)] text-[11px] text-[var(--muted-foreground)]">${escapeHtml(sc.capitalBadge)}</span>
                    </div>
                    <div class="flex flex-wrap items-center gap-2 text-xs">
                      <button type="button" ${actionAttr(["setView",'compare',{compareSubTab:'data',compareIndicator:'ip_net_receipts_gdp_pct'}])} class="text-[var(--link)] hover:underline cursor-pointer">並排比較知識產權淨收支 →</button>
                      <button type="button" ${actionAttr(["setView",'research',{labSubTab:'graph',activeGraphId:'science_patient_capital'}])} class="text-[var(--link)] hover:underline cursor-pointer">看基礎科研與耐心資本因果圖 →</button>
                    </div>
                  </div>
                  <div class="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                    <div class="p-3 rounded-lg border border-[var(--border)] bg-[var(--card)] space-y-1">
                      <div class="font-semibold text-[var(--foreground)]">大學與國家實驗室基礎科研（0→1）</div>
                      <p class="text-[var(--muted-foreground)] leading-relaxed">${escapeHtml(sc.basicScienceBase)}</p>
                    </div>
                    <div class="p-3 rounded-lg border border-[var(--border)] bg-[var(--card)] space-y-1">
                      <div class="font-semibold text-[var(--foreground)]">國防／太空／主權基金耐心資本（1→100）</div>
                      <p class="text-[var(--muted-foreground)] leading-relaxed">${escapeHtml(sc.patientCapitalBridge)}</p>
                    </div>
                    <div class="p-3 rounded-lg border border-[var(--border)] bg-[var(--card)] space-y-1">
                      <div class="font-semibold text-[var(--foreground)]">技術轉化瓶頸、專利盒與人才外流</div>
                      <p class="text-[var(--muted-foreground)] leading-relaxed">${escapeHtml(sc.translationAndLeakage)}</p>
                    </div>
                  </div>
                </div>
              `;
            })() : ''}

            ${(activeModMeta.id === 'D09' || activeModMeta.id === 'D07') && workspaceTeaching('SKILLS_MISMATCH_DATA')[ec.id] ? (() => {
              const sm = workspaceTeaching('SKILLS_MISMATCH_DATA')[ec.id];
              const tert24 = sm.tertiary_attainment_25_34_pct[2024];
              const neet24 = sm.youth_neet_pct[2024];
              const neetColor = neet24 !== null && neet24 <= 8 ? 'text-[var(--success)]' : neet24 !== null && neet24 <= 15 ? 'text-[var(--primary)]' : 'text-[var(--warning)]';
              return `
                <div class="rounded-xl border border-[var(--border)] bg-[var(--background)] p-4 space-y-3">
                  <div class="flex flex-wrap items-center justify-between gap-2">
                    <div class="flex flex-wrap items-center gap-2">
                      <span class="text-xs font-semibold text-[var(--foreground)]">學歷通脹、職業技工荒與技能錯配（2024 示範基準）</span>
                      <span class="px-2 py-0.5 rounded bg-[var(--secondary)] text-[11px] font-medium text-[var(--primary)]">25–34 歲高教 ${tert24 !== null && tert24 !== undefined ? tert24.toFixed(1) + '%' : '缺值'}</span>
                      <span class="px-2 py-0.5 rounded bg-[var(--secondary)] text-[11px] font-medium ${neetColor}">青年 NEET ${neet24 !== null && neet24 !== undefined ? neet24.toFixed(1) + '%' : '無全國統計（見缺值說明）'}</span>
                      <span class="px-2 py-0.5 rounded bg-[var(--secondary)] text-[11px] text-[var(--muted-foreground)]">${escapeHtml(sm.skillsBadge)}</span>
                    </div>
                    <div class="flex flex-wrap items-center gap-2 text-xs">
                      <button type="button" ${actionAttr(["setView",'compare',{compareSubTab:'data',compareIndicator:'youth_neet_pct'}])} class="text-[var(--link)] hover:underline cursor-pointer">並排比較青年 NEET →</button>
                      <button type="button" ${actionAttr(["setView",'research',{labSubTab:'graph',activeGraphId:'skills_mismatch'}])} class="text-[var(--link)] hover:underline cursor-pointer">看技能錯配因果圖 →</button>
                    </div>
                  </div>
                  <div class="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                    <div class="p-3 rounded-lg border border-[var(--border)] bg-[var(--card)] space-y-1">
                      <div class="font-semibold text-[var(--foreground)]">大學擴招與白領學歷貶值</div>
                      <p class="text-[var(--muted-foreground)] leading-relaxed">${escapeHtml(sm.credentialInflation)}</p>
                    </div>
                    <div class="p-3 rounded-lg border border-[var(--border)] bg-[var(--card)] space-y-1">
                      <div class="font-semibold text-[var(--foreground)]">職業教育與技術藍領荒</div>
                      <p class="text-[var(--muted-foreground)] leading-relaxed">${escapeHtml(sm.vocationalShortage)}</p>
                    </div>
                    <div class="p-3 rounded-lg border border-[var(--border)] bg-[var(--card)] space-y-1">
                      <div class="font-semibold text-[var(--foreground)]">AI 時代與產業轉型技能重塑</div>
                      <p class="text-[var(--muted-foreground)] leading-relaxed">${escapeHtml(sm.aiAndTransition)}</p>
                    </div>
                  </div>
                </div>
              `;
            })() : ''}

            ${(activeModMeta.id === 'D07' || activeModMeta.id === 'D08') && workspaceTeaching('GENDER_ECONOMY_DATA')[ec.id] ? (() => {
              const ge = workspaceTeaching('GENDER_ECONOMY_DATA')[ec.id];
              const lfp24 = ge.female_lfp_pct[2024];
              const mgmt24 = ge.female_management_pct[2024];
              const lfpColor = lfp24 !== null && lfp24 >= 55 ? 'text-[var(--success)]' : lfp24 !== null && lfp24 >= 45 ? 'text-[var(--primary)]' : 'text-[var(--warning)]';
              return `
                <div class="rounded-xl border border-[var(--border)] bg-[var(--background)] p-4 space-y-3">
                  <div class="flex flex-wrap items-center justify-between gap-2">
                    <div class="flex flex-wrap items-center gap-2">
                      <span class="text-xs font-semibold text-[var(--foreground)]">性別勞動參與落差、育兒職涯懲罰與「她經濟」（2024 示範基準）</span>
                      <span class="px-2 py-0.5 rounded bg-[var(--secondary)] text-[11px] font-medium ${lfpColor}">女性就業參與 ${lfp24 !== null && lfp24 !== undefined ? lfp24.toFixed(1) + '%' : '缺值'}</span>
                      <span class="px-2 py-0.5 rounded bg-[var(--secondary)] text-[11px] font-medium text-[var(--primary)]">女性管理層 ${mgmt24 !== null && mgmt24 !== undefined ? mgmt24.toFixed(1) + '%' : '未按 ISCO 拆細（見缺值說明）'}</span>
                      <span class="px-2 py-0.5 rounded bg-[var(--secondary)] text-[11px] text-[var(--muted-foreground)]">${escapeHtml(ge.genderBadge)}</span>
                    </div>
                    <div class="flex flex-wrap items-center gap-2 text-xs">
                      <button type="button" ${actionAttr(["setView",'compare',{compareSubTab:'data',compareIndicator:'female_management_pct'}])} class="text-[var(--link)] hover:underline cursor-pointer">並排比較女性管理層 →</button>
                      <button type="button" ${actionAttr(["setView",'research',{labSubTab:'graph',activeGraphId:'gender_she_economy'}])} class="text-[var(--link)] hover:underline cursor-pointer">看性別與她經濟因果圖 →</button>
                    </div>
                  </div>
                  <div class="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                    <div class="p-3 rounded-lg border border-[var(--border)] bg-[var(--card)] space-y-1">
                      <div class="font-semibold text-[var(--foreground)]">女性勞動參與與外傭／祖輩托育緩衝</div>
                      <p class="text-[var(--muted-foreground)] leading-relaxed">${escapeHtml(ge.childcareAndParticipation)}</p>
                    </div>
                    <div class="p-3 rounded-lg border border-[var(--border)] bg-[var(--card)] space-y-1">
                      <div class="font-semibold text-[var(--foreground)]">育兒職涯懲罰與玻璃天花板</div>
                      <p class="text-[var(--muted-foreground)] leading-relaxed">${escapeHtml(ge.motherhoodPenalty)}</p>
                    </div>
                    <div class="p-3 rounded-lg border border-[var(--border)] bg-[var(--card)] space-y-1">
                      <div class="font-semibold text-[var(--foreground)]">女性獨立消費與「她經濟」崛起</div>
                      <p class="text-[var(--muted-foreground)] leading-relaxed">${escapeHtml(ge.sheEconomyShift)}</p>
                    </div>
                  </div>
                </div>
              `;
            })() : ''}

            ${(activeModMeta.id === 'D10' || activeModMeta.id === 'D02') && workspaceTeaching('URBAN_MOBILITY_DATA')[ec.id] ? (() => {
              const um = workspaceTeaching('URBAN_MOBILITY_DATA')[ec.id];
              const veh24 = um.vehicles_per_1000[2024];
              const ev24 = um.ev_sales_share_pct[2024];
              const evColor = ev24 !== null && ev24 >= 25 ? 'text-[var(--success)]' : ev24 !== null && ev24 >= 8 ? 'text-[var(--primary)]' : 'text-[var(--warning)]';
              return `
                <div class="rounded-xl border border-[var(--border)] bg-[var(--background)] p-4 space-y-3">
                  <div class="flex flex-wrap items-center justify-between gap-2">
                    <div class="flex flex-wrap items-center gap-2">
                      <span class="text-xs font-semibold text-[var(--foreground)]">城市公共交通、私家車依賴與「15 分鐘生活圈」（2024 示範基準）</span>
                      <span class="px-2 py-0.5 rounded bg-[var(--secondary)] text-[11px] font-medium text-[var(--primary)]">四輪機動車 ${veh24 !== null && veh24 !== undefined ? veh24.toLocaleString('en-US') + ' 輛／千人' : '缺值'}</span>
                      <span class="px-2 py-0.5 rounded bg-[var(--secondary)] text-[11px] font-medium ${evColor}">新車 EV 佔比 ${ev24 !== null && ev24 !== undefined ? ev24.toFixed(1) + '%' : '缺值（見缺值說明）'}</span>
                      <span class="px-2 py-0.5 rounded bg-[var(--secondary)] text-[11px] text-[var(--muted-foreground)]">${escapeHtml(um.mobilityBadge)}</span>
                    </div>
                    <div class="flex flex-wrap items-center gap-2 text-xs">
                      <button type="button" ${actionAttr(["setView",'compare',{compareSubTab:'data',compareIndicator:'ev_sales_share_pct'}])} class="text-[var(--link)] hover:underline cursor-pointer">並排比較新車 EV 佔比 →</button>
                      <button type="button" ${actionAttr(["setView",'research',{labSubTab:'graph',activeGraphId:'urban_mobility_ev'}])} class="text-[var(--link)] hover:underline cursor-pointer">看城市交通與電動化因果圖 →</button>
                    </div>
                  </div>
                  <div class="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                    <div class="p-3 rounded-lg border border-[var(--border)] bg-[var(--card)] space-y-1">
                      <div class="font-semibold text-[var(--foreground)]">軌道 TOD 模式 vs 私家車／電單車依賴</div>
                      <p class="text-[var(--muted-foreground)] leading-relaxed">${escapeHtml(um.transitVsCarMode)}</p>
                    </div>
                    <div class="p-3 rounded-lg border border-[var(--border)] bg-[var(--card)] space-y-1">
                      <div class="font-semibold text-[var(--foreground)]">擁堵定價、牌照門檻與家庭出行帳單</div>
                      <p class="text-[var(--muted-foreground)] leading-relaxed">${escapeHtml(um.congestionAndWallet)}</p>
                    </div>
                    <div class="p-3 rounded-lg border border-[var(--border)] bg-[var(--card)] space-y-1">
                      <div class="font-semibold text-[var(--foreground)]">電動化轉型與充電／電網瓶頸</div>
                      <p class="text-[var(--muted-foreground)] leading-relaxed">${escapeHtml(um.evAndGridBottle)}</p>
                    </div>
                  </div>
                </div>
              `;
            })() : ''}

            ${(activeModMeta.id === 'D06' || activeModMeta.id === 'D07') && workspaceTeaching('SAVINGS_CONSUMPTION_DATA')[ec.id] ? (() => {
              const sc = workspaceTeaching('SAVINGS_CONSUMPTION_DATA')[ec.id];
              const cons24 = sc.household_cons_gdp_pct[2024];
              const sav24 = sc.gross_savings_gdp_pct[2024];
              const savColor = sav24 !== null && sav24 >= 30 ? 'text-[var(--success)]' : sav24 !== null && sav24 >= 20 ? 'text-[var(--primary)]' : 'text-[var(--warning)]';
              return `
                <div class="rounded-xl border border-[var(--border)] bg-[var(--background)] p-4 space-y-3">
                  <div class="flex flex-wrap items-center justify-between gap-2">
                    <div class="flex flex-wrap items-center gap-2">
                      <span class="text-xs font-semibold text-[var(--foreground)]">家庭儲蓄傾向、居民消費佔 GDP 與「預防性儲蓄」（2024 示範基準）</span>
                      <span class="px-2 py-0.5 rounded bg-[var(--secondary)] text-[11px] font-medium text-[var(--primary)]">居民消費／GDP ${cons24 !== null && cons24 !== undefined ? cons24.toFixed(1) + '%' : '缺值'}</span>
                      <span class="px-2 py-0.5 rounded bg-[var(--secondary)] text-[11px] font-medium ${savColor}">國民總儲蓄 ${sav24 !== null && sav24 !== undefined ? sav24.toFixed(1) + '%' : '缺值'}</span>
                      <span class="px-2 py-0.5 rounded bg-[var(--secondary)] text-[11px] text-[var(--muted-foreground)]">${escapeHtml(sc.savingsBadge)}</span>
                    </div>
                    <div class="flex flex-wrap items-center gap-2 text-xs">
                      <button type="button" ${actionAttr(["setView",'compare',{compareSubTab:'data',compareIndicator:'household_cons_gdp_pct'}])} class="text-[var(--link)] hover:underline cursor-pointer">並排比較居民消費佔比 →</button>
                      <button type="button" ${actionAttr(["setView",'research',{labSubTab:'graph',activeGraphId:'savings_consumption_imbalance'}])} class="text-[var(--link)] hover:underline cursor-pointer">看消費與儲蓄失衡因果圖 →</button>
                    </div>
                  </div>
                  <div class="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                    <div class="p-3 rounded-lg border border-[var(--border)] bg-[var(--card)] space-y-1">
                      <div class="font-semibold text-[var(--foreground)]">為何存錢：安全網與預防性儲蓄</div>
                      <p class="text-[var(--muted-foreground)] leading-relaxed">${escapeHtml(sc.precautionaryMotive)}</p>
                    </div>
                    <div class="p-3 rounded-lg border border-[var(--border)] bg-[var(--card)] space-y-1">
                      <div class="font-semibold text-[var(--foreground)]">消費引擎 vs 全球儲蓄順逆差</div>
                      <p class="text-[var(--muted-foreground)] leading-relaxed">${escapeHtml(sc.imbalanceRole)}</p>
                    </div>
                    <div class="p-3 rounded-lg border border-[var(--border)] bg-[var(--card)] space-y-1">
                      <div class="font-semibold text-[var(--foreground)]">資產財富效應與消費降級／外流</div>
                      <p class="text-[var(--muted-foreground)] leading-relaxed">${escapeHtml(sc.wealthAndDowngrade)}</p>
                    </div>
                  </div>
                </div>
              `;
            })() : ''}
`;
}

export { renderProfileFutureCapabilities };
