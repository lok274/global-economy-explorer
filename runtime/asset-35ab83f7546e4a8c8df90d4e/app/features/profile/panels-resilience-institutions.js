import { workspaceTeaching } from "../../services/data-access.js";
import { actionAttr } from "../../core/action-markup.js";
import { escapeHtml } from "../../core/format.js";

/* M02 illustrative profile panels only; called through the teaching-mode profile gate. */
function renderProfileResilienceInstitutions(ec, activeModMeta) {
  return `            ${(activeModMeta.id === 'D02' || activeModMeta.id === 'D12') && workspaceTeaching('CARBON_RESOURCE_DATA')[ec.id] ? (() => {
              const cr = workspaceTeaching('CARBON_RESOURCE_DATA')[ec.id];
              const p22 = cr.co2_prod_per_capita[2022];
              const c22 = cr.co2_cons_per_capita[2022];
              const isImporter = p22 !== null && c22 !== null && c22 > p22 + 0.3;
              const isExporter = p22 !== null && c22 !== null && p22 > c22 + 0.3;
              const roleBadge = isImporter ? '淨碳輸入消費區（消費端 > 生產端）' : isExporter ? '淨碳輸出製造區（生產端 > 消費端）' : '生產與消費端碳排接近';
              return `
                <div class="rounded-xl border border-[var(--border)] bg-[var(--background)] p-4 space-y-3">
                  <div class="flex flex-wrap items-center justify-between gap-2">
                    <div class="flex flex-wrap items-center gap-2">
                      <span class="text-xs font-semibold text-[var(--foreground)]">生態足跡、碳轉嫁與資源安全（2022 共同基準）</span>
                      <span class="px-2 py-0.5 rounded bg-[var(--secondary)] text-[11px] font-medium text-[var(--primary)]">${roleBadge}</span>
                    </div>
                    <div class="flex flex-wrap items-center gap-2 text-xs">
                      <button type="button" ${actionAttr(["setView",'compare',{compareSubTab:'data',compareIndicator:'co2_cons_per_capita'}])} class="text-[var(--link)] hover:underline cursor-pointer">並排比較消費端碳排 →</button>
                      <button type="button" ${actionAttr(["setView",'research',{labSubTab:'graph',activeGraphId:'carbon_transition'}])} class="text-[var(--link)] hover:underline cursor-pointer">看碳轉嫁因果圖 →</button>
                    </div>
                  </div>
                  <div class="space-y-2">
                    <div class="grid grid-cols-12 items-center gap-2 text-xs">
                      <div class="col-span-5 sm:col-span-4 text-[var(--muted-foreground)] truncate">境內生產端人均 CO₂</div>
                      <div class="col-span-5 sm:col-span-6 h-4 bg-[var(--secondary)] rounded overflow-hidden">
                        <div class="h-full rounded" style="width:${Math.min(100, (p22 || 0) * 5)}%; background:var(--chart-2);"></div>
                      </div>
                      <div class="col-span-2 text-right font-semibold tabular-nums text-[var(--foreground)]">${p22 !== null ? p22.toFixed(1) + ' 噸' : 'null'}</div>
                    </div>
                    <div class="grid grid-cols-12 items-center gap-2 text-xs">
                      <div class="col-span-5 sm:col-span-4 text-[var(--muted-foreground)] truncate">消費端人均 CO₂（含隱含碳）</div>
                      <div class="col-span-5 sm:col-span-6 h-4 bg-[var(--secondary)] rounded overflow-hidden">
                        <div class="h-full rounded" style="width:${Math.min(100, (c22 || 0) * 5)}%; background:var(--chart-4);"></div>
                      </div>
                      <div class="col-span-2 text-right font-semibold tabular-nums text-[var(--foreground)]">${c22 !== null ? c22.toFixed(1) + ' 噸' : 'null'}</div>
                    </div>
                  </div>
                  <div class="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                    <div class="p-3 rounded-lg border border-[var(--border)] bg-[var(--card)] space-y-1">
                      <div class="font-semibold text-[var(--foreground)]">碳轉嫁與隱含碳角色</div>
                      <p class="text-[var(--muted-foreground)] leading-relaxed">${escapeHtml(cr.transferRole)}</p>
                    </div>
                    <div class="p-3 rounded-lg border border-[var(--border)] bg-[var(--card)] space-y-1">
                      <div class="font-semibold text-[var(--foreground)]">CBAM 碳邊境與出口風險</div>
                      <p class="text-[var(--muted-foreground)] leading-relaxed">${escapeHtml(cr.cbamRisk)}</p>
                    </div>
                    <div class="p-3 rounded-lg border border-[var(--border)] bg-[var(--card)] space-y-1">
                      <div class="font-semibold text-[var(--foreground)]">淡水安全與公正轉型代價</div>
                      <p class="text-[var(--muted-foreground)] leading-relaxed">${escapeHtml(cr.waterAndTransition)}</p>
                    </div>
                  </div>
                </div>
              `;
            })() : ''}

            ${(activeModMeta.id === 'D09' || activeModMeta.id === 'D04') && workspaceTeaching('DIGITAL_INFRA_DATA')[ec.id] ? (() => {
              const di = workspaceTeaching('DIGITAL_INFRA_DATA')[ec.id];
              const fin24 = di.financial_account_pct[2024];
              const egov24 = di.egov_index[2024];
              return `
                <div class="rounded-xl border border-[var(--border)] bg-[var(--background)] p-4 space-y-3">
                  <div class="flex flex-wrap items-center justify-between gap-2">
                    <div class="flex flex-wrap items-center gap-2">
                      <span class="text-xs font-semibold text-[var(--foreground)]">數碼國家能力與金融普惠基建（DPI）</span>
                      <span class="px-2 py-0.5 rounded bg-[var(--secondary)] text-[11px] font-medium text-[var(--primary)]">金融帳戶 ${fin24 !== null ? fin24.toFixed(1) + '%' : 'null'}</span>
                      <span class="px-2 py-0.5 rounded bg-[var(--secondary)] text-[11px] font-medium text-[var(--foreground)]">UN EGDI ${egov24 !== null ? egov24.toFixed(2) : '特別行政區不單獨列入'}</span>
                    </div>
                    <div class="flex flex-wrap items-center gap-2 text-xs">
                      <button type="button" ${actionAttr(["setView",'compare',{compareSubTab:'data',compareIndicator:'financial_account_pct'}])} class="text-[var(--link)] hover:underline cursor-pointer">並排比較金融普惠 →</button>
                      <button type="button" ${actionAttr(["setView",'research',{labSubTab:'graph',activeGraphId:'digital_dpi'}])} class="text-[var(--link)] hover:underline cursor-pointer">看數碼基建因果圖 →</button>
                    </div>
                  </div>
                  <div class="flex flex-wrap gap-2 text-xs">
                    <span class="px-2.5 py-1 rounded-md border border-[var(--border)] bg-[var(--card)] text-[var(--foreground)]"><strong>即時支付網：</strong>${escapeHtml(di.payRail)}</span>
                    <span class="px-2.5 py-1 rounded-md border border-[var(--border)] bg-[var(--card)] text-[var(--foreground)]"><strong>數碼身分：</strong>${escapeHtml(di.idSystem)}</span>
                  </div>
                  <div class="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                    <div class="p-3 rounded-lg border border-[var(--border)] bg-[var(--card)] space-y-1">
                      <div class="font-semibold text-[var(--foreground)]">即時支付與商戶成本</div>
                      <p class="text-[var(--muted-foreground)] leading-relaxed">${escapeHtml(di.paymentNote)}</p>
                    </div>
                    <div class="p-3 rounded-lg border border-[var(--border)] bg-[var(--card)] space-y-1">
                      <div class="font-semibold text-[var(--foreground)]">數碼身分與政務執行力</div>
                      <p class="text-[var(--muted-foreground)] leading-relaxed">${escapeHtml(di.egovExecution)}</p>
                    </div>
                    <div class="p-3 rounded-lg border border-[var(--border)] bg-[var(--card)] space-y-1">
                      <div class="font-semibold text-[var(--foreground)]">數碼排斥與私隱風險</div>
                      <p class="text-[var(--muted-foreground)] leading-relaxed">${escapeHtml(di.inclusionRisk)}</p>
                    </div>
                  </div>
                </div>
              `;
            })() : ''}

            ${(activeModMeta.id === 'D11' || activeModMeta.id === 'D02') && workspaceTeaching('STRATEGIC_CHOKEPOINTS_DATA')[ec.id] ? (() => {
              const sc = workspaceTeaching('STRATEGIC_CHOKEPOINTS_DATA')[ec.id];
              const food24 = sc.food_self_sufficiency_pct[2024];
              const eng24 = sc.energy_import_dep_pct[2024];
              const engLabel = eng24 === null ? 'null' : eng24 < 0 ? `能源淨出口 ${Math.abs(eng24).toFixed(1)}%` : `能源淨進口 ${eng24.toFixed(1)}%`;
              return `
                <div class="rounded-xl border border-[var(--border)] bg-[var(--background)] p-4 space-y-3">
                  <div class="flex flex-wrap items-center justify-between gap-2">
                    <div class="flex flex-wrap items-center gap-2">
                      <span class="text-xs font-semibold text-[var(--foreground)]">戰略供應鏈瓶頸與關鍵資源依賴（2024 示範基準）</span>
                      <span class="px-2 py-0.5 rounded bg-[var(--secondary)] text-[11px] font-medium text-[var(--primary)]">糧食熱量自給率 ${food24 !== null ? food24 + '%' : 'null'}</span>
                      <span class="px-2 py-0.5 rounded bg-[var(--secondary)] text-[11px] font-medium ${eng24 !== null && eng24 < 0 ? 'text-[var(--success)]' : 'text-[var(--warning)]'}">${engLabel}</span>
                    </div>
                    <div class="flex flex-wrap items-center gap-2 text-xs">
                      <button type="button" ${actionAttr(["setView",'compare',{compareSubTab:'data',compareIndicator:'energy_import_dep_pct'}])} class="text-[var(--link)] hover:underline cursor-pointer">並排比較能源依賴 →</button>
                      <button type="button" ${actionAttr(["setView",'research',{labSubTab:'graph',activeGraphId:'strategic_chokepoints'}])} class="text-[var(--link)] hover:underline cursor-pointer">看供應鏈咽喉因果圖 →</button>
                    </div>
                  </div>
                  <div class="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                    <div class="p-3 rounded-lg border border-[var(--border)] bg-[var(--card)] space-y-1">
                      <div class="font-semibold text-[var(--foreground)]">不可替代供應鏈籌碼</div>
                      <p class="text-[var(--muted-foreground)] leading-relaxed">${escapeHtml(sc.leverageNode)}</p>
                    </div>
                    <div class="p-3 rounded-lg border border-[var(--border)] bg-[var(--card)] space-y-1">
                      <div class="font-semibold text-[var(--foreground)]">進口集中與斷鏈脆弱點</div>
                      <p class="text-[var(--muted-foreground)] leading-relaxed">${escapeHtml(sc.importVulnerability)}</p>
                    </div>
                    <div class="p-3 rounded-lg border border-[var(--border)] bg-[var(--card)] space-y-1">
                      <div class="font-semibold text-[var(--foreground)]">海運咽喉與友岸重塑</div>
                      <p class="text-[var(--muted-foreground)] leading-relaxed">${escapeHtml(sc.corridorShift)}</p>
                    </div>
                  </div>
                </div>
              `;
            })() : ''}

            ${(activeModMeta.id === 'D10' || activeModMeta.id === 'D08') && workspaceTeaching('WORK_LIFE_SOLO_DATA')[ec.id] ? (() => {
              const wl = workspaceTeaching('WORK_LIFE_SOLO_DATA')[ec.id];
              const hrs24 = wl.annual_work_hours[2024];
              const solo24 = wl.solo_household_pct[2024];
              return `
                <div class="rounded-xl border border-[var(--border)] bg-[var(--background)] p-4 space-y-3">
                  <div class="flex flex-wrap items-center justify-between gap-2">
                    <div class="flex flex-wrap items-center gap-2">
                      <span class="text-xs font-semibold text-[var(--foreground)]">工作生活節奏與孤獨經濟（2024 示範基準）</span>
                      <span class="px-2 py-0.5 rounded bg-[var(--secondary)] text-[11px] font-medium text-[var(--primary)]">年實際工時 ${hrs24 !== null && hrs24 !== undefined ? hrs24.toLocaleString('en-US') + ' 小時' : '無直接統計（見缺值說明）'}</span>
                      <span class="px-2 py-0.5 rounded bg-[var(--secondary)] text-[11px] font-medium text-[var(--warning)]">獨居住戶 ${solo24 !== null && solo24 !== undefined ? solo24.toFixed(1) + '%' : '缺值（見缺值說明）'}</span>
                      <span class="px-2 py-0.5 rounded bg-[var(--secondary)] text-[11px] text-[var(--muted-foreground)]">${escapeHtml(wl.statutoryLeave)}</span>
                    </div>
                    <div class="flex flex-wrap items-center gap-2 text-xs">
                      <button type="button" ${actionAttr(["setView",'compare',{compareSubTab:'data',compareIndicator:'annual_work_hours'}])} class="text-[var(--link)] hover:underline cursor-pointer">並排比較年工時 →</button>
                      <button type="button" ${actionAttr(["setView",'research',{labSubTab:'graph',activeGraphId:'work_life_solo'}])} class="text-[var(--link)] hover:underline cursor-pointer">看工時與孤獨經濟因果圖 →</button>
                    </div>
                  </div>
                  <div class="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                    <div class="p-3 rounded-lg border border-[var(--border)] bg-[var(--card)] space-y-1">
                      <div class="font-semibold text-[var(--foreground)]">法定年假、加班文化與離線權</div>
                      <p class="text-[var(--muted-foreground)] leading-relaxed">${escapeHtml(wl.leaveAndCulture)}</p>
                    </div>
                    <div class="p-3 rounded-lg border border-[var(--border)] bg-[var(--card)] space-y-1">
                      <div class="font-semibold text-[var(--foreground)]">通勤與睡眠／休閒時間貧窮</div>
                      <p class="text-[var(--muted-foreground)] leading-relaxed">${escapeHtml(wl.commuteAndTimePoverty)}</p>
                    </div>
                    <div class="p-3 rounded-lg border border-[var(--border)] bg-[var(--card)] space-y-1">
                      <div class="font-semibold text-[var(--foreground)]">單身獨居化與孤獨／陪伴經濟</div>
                      <p class="text-[var(--muted-foreground)] leading-relaxed">${escapeHtml(wl.soloEconomy)}</p>
                    </div>
                  </div>
                </div>
              `;
            })() : ''}

            ${(activeModMeta.id === 'D05' || activeModMeta.id === 'D04') && workspaceTeaching('INSTITUTIONAL_TRUST_DATA')[ec.id] ? (() => {
              const it = workspaceTeaching('INSTITUTIONAL_TRUST_DATA')[ec.id];
              const cpi24 = it.cpi_score[2024];
              const wjp24 = it.wjp_rule_of_law[2024];
              const cpiColor = cpi24 !== null && cpi24 >= 70 ? 'text-[var(--success)]' : cpi24 !== null && cpi24 >= 50 ? 'text-[var(--primary)]' : 'text-[var(--warning)]';
              return `
                <div class="rounded-xl border border-[var(--border)] bg-[var(--background)] p-4 space-y-3">
                  <div class="flex flex-wrap items-center justify-between gap-2">
                    <div class="flex flex-wrap items-center gap-2">
                      <span class="text-xs font-semibold text-[var(--foreground)]">法治信任、產權保護與貪腐／關係成本（2024 示範基準）</span>
                      <span class="px-2 py-0.5 rounded bg-[var(--secondary)] text-[11px] font-medium ${cpiColor}">CPI 清廉指數 ${cpi24 !== null && cpi24 !== undefined ? cpi24 + ' / 100' : '缺值（見缺值說明）'}</span>
                      <span class="px-2 py-0.5 rounded bg-[var(--secondary)] text-[11px] font-medium text-[var(--primary)]">WJP 法治指數 ${wjp24 !== null && wjp24 !== undefined ? wjp24.toFixed(2) : '缺值（見缺值說明）'}</span>
                      <span class="px-2 py-0.5 rounded bg-[var(--secondary)] text-[11px] text-[var(--muted-foreground)]">${escapeHtml(it.legalLabel)}</span>
                    </div>
                    <div class="flex flex-wrap items-center gap-2 text-xs">
                      <button type="button" ${actionAttr(["setView",'compare',{compareSubTab:'data',compareIndicator:'cpi_score'}])} class="text-[var(--link)] hover:underline cursor-pointer">並排比較清廉指數 →</button>
                      <button type="button" ${actionAttr(["setView",'research',{labSubTab:'graph',activeGraphId:'rule_of_law_trust'}])} class="text-[var(--link)] hover:underline cursor-pointer">看法治與制度信任因果圖 →</button>
                    </div>
                  </div>
                  <div class="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                    <div class="p-3 rounded-lg border border-[var(--border)] bg-[var(--card)] space-y-1">
                      <div class="font-semibold text-[var(--foreground)]">反貪防線與顯性／隱性利益輸送</div>
                      <p class="text-[var(--muted-foreground)] leading-relaxed">${escapeHtml(it.antiCorruption)}</p>
                    </div>
                    <div class="p-3 rounded-lg border border-[var(--border)] bg-[var(--card)] space-y-1">
                      <div class="font-semibold text-[var(--foreground)]">合約執行、民事司法積壓與合規成本</div>
                      <p class="text-[var(--muted-foreground)] leading-relaxed">${escapeHtml(it.contractEnforcement)}</p>
                    </div>
                    <div class="p-3 rounded-lg border border-[var(--border)] bg-[var(--card)] space-y-1">
                      <div class="font-semibold text-[var(--foreground)]">產權保護、監管可預測性與投資信心</div>
                      <p class="text-[var(--muted-foreground)] leading-relaxed">${escapeHtml(it.propertyAndPredictability)}</p>
                    </div>
                  </div>
                </div>
              `;
            })() : ''}

            ${(activeModMeta.id === 'D07' || activeModMeta.id === 'D12') && workspaceTeaching('INTERGEN_WEALTH_DATA')[ec.id] ? (() => {
              const iw = workspaceTeaching('INTERGEN_WEALTH_DATA')[ec.id];
              const rep24 = iw.pension_replacement_pct[2024];
              const cov24 = iw.elderly_pension_coverage_pct[2024];
              const repColor = rep24 !== null && rep24 >= 55 ? 'text-[var(--success)]' : rep24 !== null && rep24 >= 42 ? 'text-[var(--primary)]' : 'text-[var(--warning)]';
              return `
                <div class="rounded-xl border border-[var(--border)] bg-[var(--background)] p-4 space-y-3">
                  <div class="flex flex-wrap items-center justify-between gap-2">
                    <div class="flex flex-wrap items-center gap-2">
                      <span class="text-xs font-semibold text-[var(--foreground)]">世代財富轉移、退休金替代率與繼承鴻溝（2024 示範基準）</span>
                      <span class="px-2 py-0.5 rounded bg-[var(--secondary)] text-[11px] font-medium ${repColor}">強制淨替代率 ${rep24 !== null && rep24 !== undefined ? rep24.toFixed(1) + '%' : '缺值（見缺值說明）'}</span>
                      <span class="px-2 py-0.5 rounded bg-[var(--secondary)] text-[11px] font-medium text-[var(--primary)]">65+ 養老金覆蓋 ${cov24 !== null && cov24 !== undefined ? cov24.toFixed(1) + '%' : '缺值（見缺值說明）'}</span>
                      <span class="px-2 py-0.5 rounded bg-[var(--secondary)] text-[11px] text-[var(--muted-foreground)]">${escapeHtml(iw.regimeBadge)}</span>
                    </div>
                    <div class="flex flex-wrap items-center gap-2 text-xs">
                      <button type="button" ${actionAttr(["setView",'compare',{compareSubTab:'data',compareIndicator:'pension_replacement_pct'}])} class="text-[var(--link)] hover:underline cursor-pointer">並排比較退休金替代率 →</button>
                      <button type="button" ${actionAttr(["setView",'research',{labSubTab:'graph',activeGraphId:'intergen_wealth'}])} class="text-[var(--link)] hover:underline cursor-pointer">看代際財富因果圖 →</button>
                    </div>
                  </div>
                  <div class="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                    <div class="p-3 rounded-lg border border-[var(--border)] bg-[var(--card)] space-y-1">
                      <div class="font-semibold text-[var(--foreground)]">公積金累積制 vs 現收現付財政壓力</div>
                      <p class="text-[var(--muted-foreground)] leading-relaxed">${escapeHtml(iw.pensionModel)}</p>
                    </div>
                    <div class="p-3 rounded-lg border border-[var(--border)] bg-[var(--card)] space-y-1">
                      <div class="font-semibold text-[var(--foreground)]">家庭房產代際轉移與遺產稅差異</div>
                      <p class="text-[var(--muted-foreground)] leading-relaxed">${escapeHtml(iw.inheritanceAndHousing)}</p>
                    </div>
                    <div class="p-3 rounded-lg border border-[var(--border)] bg-[var(--card)] space-y-1">
                      <div class="font-semibold text-[var(--foreground)]">長壽風險、延遲退休與代際張力</div>
                      <p class="text-[var(--muted-foreground)] leading-relaxed">${escapeHtml(iw.longevityTension)}</p>
                    </div>
                  </div>
                </div>
              `;
            })() : ''}

`;
}

export { renderProfileResilienceInstitutions };
