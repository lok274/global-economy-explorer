import { workspaceTeaching } from "../../services/data-access.js";
import { renderClaimBadge } from "../../components/common.js";
import { actionAttr } from "../../core/action-markup.js";
import { escapeHtml } from "../../core/format.js";

/* M02 illustrative profile panels only; called through the teaching-mode profile gate. */
function renderProfileLivingFinanceTax(ec, activeModMeta) {
  return `            ${activeModMeta.id === 'D10' && workspaceTeaching('MICRO_PPP_DATA')[ec.id] ? (() => {
              const mp = workspaceTeaching('MICRO_PPP_DATA')[ec.id];
              const elec24 = ec.observations.electricity_price_kwh ? ec.observations.electricity_price_kwh[2024] : null;
              const rent24 = ec.observations.rent_to_median_wage_pct ? ec.observations.rent_to_median_wage_pct[2024] : null;
              return `
                <div class="rounded-xl border border-[var(--border)] bg-[var(--background)] p-4 space-y-3">
                  <div class="flex flex-wrap items-center justify-between gap-2">
                    <div class="flex flex-wrap items-center gap-2">
                      <span class="text-xs font-semibold text-[var(--foreground)]">微觀工時購買力籃子與基建底盤</span>
                      <span class="px-2 py-0.5 rounded bg-[var(--secondary)] text-[11px] font-medium text-[var(--warning)]">示範基準籃子 · illustrative</span>
                    </div>
                    <div class="flex flex-wrap items-center gap-2 text-xs">
                      <button type="button" ${actionAttr(["setView",'compare',{compareSubTab:'data',compareIndicator:'electricity_price_kwh'}])} class="text-[var(--link)] hover:underline cursor-pointer">並排比較電價 →</button>
                      <button type="button" ${actionAttr(["setView",'research',{labSubTab:'graph',activeGraphId:'micro_ppp'}])} class="text-[var(--link)] hover:underline cursor-pointer">看生活成本因果圖 →</button>
                    </div>
                  </div>
                  <div class="text-xs text-[var(--muted-foreground)]">
                    計算口徑：<strong class="text-[var(--foreground)]">${escapeHtml(mp.cityBenchmark)}</strong> · 以當地一般／中位數時薪換算日常一籃子開支所需工作時間（不代表全國農村或偏遠地區價格）。
                  </div>
                  <div class="grid grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                    <div class="p-3 rounded-lg border border-[var(--border)] bg-[var(--card)] space-y-1">
                      <div class="text-[var(--muted-foreground)]">一頓街區簡餐</div>
                      <div class="font-editorial text-lg font-bold tabular-nums text-[var(--foreground)]">${mp.mealMinutes} <span class="text-xs font-normal text-[var(--muted-foreground)]">分鐘工時</span></div>
                      <div class="text-[11px] text-[var(--muted-foreground)]">反映本地餐飲租金與人工</div>
                    </div>
                    <div class="p-3 rounded-lg border border-[var(--border)] bg-[var(--card)] space-y-1">
                      <div class="text-[var(--muted-foreground)]">單程市區通勤</div>
                      <div class="font-editorial text-lg font-bold tabular-nums text-[var(--foreground)]">${mp.transitMinutes} <span class="text-xs font-normal text-[var(--muted-foreground)]">分鐘工時</span></div>
                      <div class="text-[11px] text-[var(--muted-foreground)]">地鐵／巴士單程基準</div>
                    </div>
                    <div class="p-3 rounded-lg border border-[var(--border)] bg-[var(--card)] space-y-1">
                      <div class="text-[var(--muted-foreground)]">每月 100 度家用電</div>
                      <div class="font-editorial text-lg font-bold tabular-nums text-[var(--foreground)]">${mp.elec100Minutes} <span class="text-xs font-normal text-[var(--muted-foreground)]">分鐘工時</span></div>
                      <div class="text-[11px] text-[var(--muted-foreground)]">2024 電價：${elec24 !== null ? elec24.toFixed(1) + ' 美仙/度' : '口徑不同'}</div>
                    </div>
                    <div class="p-3 rounded-lg border border-[var(--border)] bg-[var(--card)] space-y-1">
                      <div class="text-[var(--muted-foreground)]">一房市區私宅月租</div>
                      <div class="font-editorial text-lg font-bold tabular-nums text-[var(--primary)]">${mp.rentHoursPerMonth} <span class="text-xs font-normal text-[var(--muted-foreground)]">小時／月</span></div>
                      <div class="text-[11px] text-[var(--muted-foreground)]">${rent24 !== null ? '約佔中位數月薪 ' + rent24.toFixed(1) + '%' : '各區差異過大保留 null'}</div>
                    </div>
                  </div>
                  <div class="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                    <div class="p-3 rounded-lg border border-[var(--border)] bg-[var(--card)] space-y-1">
                      <div class="font-semibold text-[var(--foreground)]">發電能源組合（決定電價與碳風險）</div>
                      <p class="text-[var(--muted-foreground)]">${escapeHtml(mp.powerMix)}</p>
                    </div>
                    <div class="p-3 rounded-lg border border-[var(--border)] bg-[var(--card)] space-y-1">
                      <div class="font-semibold text-[var(--foreground)]">基建成本與微觀體感說明</div>
                      <p class="text-[var(--muted-foreground)]">${escapeHtml(mp.infraNote)}</p>
                    </div>
                  </div>
                </div>
              `;
            })() : ''}

            ${(activeModMeta.id === 'D06' || activeModMeta.id === 'D04') && workspaceTeaching('DEBT_ANATOMY_DATA')[ec.id] ? (() => {
              const da = workspaceTeaching('DEBT_ANATOMY_DATA')[ec.id];
              const g24 = da.gov_debt_gdp_pct[2024];
              const h24 = da.household_debt_gdp_pct[2024];
              const c24 = da.corporate_debt_gdp_pct[2024];
              const bars = [
                { label: '政府公債佔 GDP', val: g24, color: 'var(--chart-1)', ind: 'gov_debt_gdp_pct' },
                { label: '家庭債務佔 GDP', val: h24, color: 'var(--chart-3)', ind: 'household_debt_gdp_pct' },
                { label: '非金融企業債佔 GDP', val: c24, color: 'var(--chart-5)', ind: 'corporate_debt_gdp_pct' }
              ];
              return `
                <div class="rounded-xl border border-[var(--border)] bg-[var(--background)] p-4 space-y-3">
                  <div class="flex flex-wrap items-center justify-between gap-2">
                    <div class="flex flex-wrap items-center gap-2">
                      <span class="text-xs font-semibold text-[var(--foreground)]">三部門債務解剖與金融韌性（2024 示範快照）</span>
                      <span class="px-2 py-0.5 rounded bg-[var(--secondary)] text-[11px] font-medium text-[var(--primary)]">不可單純相加判斷破產風險</span>
                    </div>
                    <div class="flex flex-wrap items-center gap-2 text-xs">
                      <button type="button" ${actionAttr(["setView",'compare',{compareSubTab:'data',compareIndicator:'gov_debt_gdp_pct'}])} class="text-[var(--link)] hover:underline cursor-pointer">並排比較債務率 →</button>
                      <button type="button" ${actionAttr(["setView",'research',{labSubTab:'graph',activeGraphId:'debt_resilience'}])} class="text-[var(--link)] hover:underline cursor-pointer">看債務因果圖 →</button>
                      <button type="button" ${actionAttr(["setView",'research',{labSubTab:'scenario',scenarioId:'rate_hike'}])} class="text-[var(--link)] hover:underline cursor-pointer">測試加息情境 →</button>
                    </div>
                  </div>
                  <div class="space-y-2">
                    ${bars.map(b => `
                      <div class="grid grid-cols-12 items-center gap-2 text-xs">
                        <div class="col-span-5 sm:col-span-4 text-[var(--muted-foreground)] truncate">${b.label}</div>
                        <div class="col-span-5 sm:col-span-6 h-4 bg-[var(--secondary)] rounded overflow-hidden">
                          <div class="h-full rounded" style="width:${Math.min(100, (b.val || 0) / 2.8)}%; background:${b.color};"></div>
                        </div>
                        <div class="col-span-2 text-right font-semibold tabular-nums text-[var(--foreground)]">${b.val !== null ? b.val.toFixed(1) + '%' : 'null'}</div>
                      </div>
                    `).join('')}
                  </div>
                  <div class="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                    <div class="p-3 rounded-lg border border-[var(--border)] bg-[var(--card)] space-y-1">
                      <div class="font-semibold text-[var(--foreground)]">貨幣結構（本幣 vs 外幣）</div>
                      <p class="text-[var(--muted-foreground)] leading-relaxed">${escapeHtml(da.currencyMix)}</p>
                    </div>
                    <div class="p-3 rounded-lg border border-[var(--border)] bg-[var(--card)] space-y-1">
                      <div class="font-semibold text-[var(--foreground)]">利率傳導（浮息 vs 定息）</div>
                      <p class="text-[var(--muted-foreground)] leading-relaxed">${escapeHtml(da.rateExposure)}</p>
                    </div>
                    <div class="p-3 rounded-lg border border-[var(--border)] bg-[var(--card)] space-y-1">
                      <div class="font-semibold text-[var(--foreground)]">外部與儲蓄緩衝</div>
                      <p class="text-[var(--muted-foreground)] leading-relaxed">${escapeHtml(da.bufferNote)}</p>
                    </div>
                  </div>
                </div>
              `;
            })() : ''}

            ${(activeModMeta.id === 'D02' || activeModMeta.id === 'D07') && workspaceTeaching('REGIONAL_DIVIDE_DATA')[ec.id] ? (() => {
              const rd = workspaceTeaching('REGIONAL_DIVIDE_DATA')[ec.id];
              const urb24 = rd.urbanization_pct[2024];
              const gapLatest = rd.regional_gap_ratio[2024] ?? rd.regional_gap_ratio[2023] ?? rd.regional_gap_ratio[2022];
              return `
                <div class="rounded-xl border border-[var(--border)] bg-[var(--background)] p-4 space-y-3">
                  <div class="flex flex-wrap items-center justify-between gap-2">
                    <div class="flex flex-wrap items-center gap-2">
                      <span class="text-xs font-semibold text-[var(--foreground)]">空間極化與城鄉／區域內部差異</span>
                      <span class="px-2 py-0.5 rounded bg-[var(--secondary)] text-[11px] font-medium text-[var(--primary)]">城鎮化率 ${urb24 !== null ? urb24.toFixed(1) + '%' : 'null'}</span>
                      <span class="px-2 py-0.5 rounded bg-[var(--secondary)] text-[11px] font-medium text-[var(--foreground)]">${gapLatest !== null ? '最富／最貧省邦人均產出約 ' + gapLatest.toFixed(1) + ' 倍' : '單一都會區／非省邦口徑'}</span>
                    </div>
                    <div class="flex flex-wrap items-center gap-2 text-xs">
                      <button type="button" ${actionAttr(["setView",'compare',{compareSubTab:'data',compareIndicator:'urbanization_pct'}])} class="text-[var(--link)] hover:underline cursor-pointer">並排比較城鎮化率 →</button>
                      <button type="button" ${actionAttr(["setView",'research',{labSubTab:'graph',activeGraphId:'regional_divide'}])} class="text-[var(--link)] hover:underline cursor-pointer">看區域落差因果圖 →</button>
                    </div>
                  </div>
                  <div class="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                    <div class="p-3 rounded-lg border border-[var(--border)] bg-[var(--card)] space-y-1">
                      <div class="font-semibold text-[var(--foreground)]">核心都會 vs 邊陲／內陸</div>
                      <p class="text-[var(--muted-foreground)] leading-relaxed">${escapeHtml(rd.coreVsPeriphery)}</p>
                    </div>
                    <div class="p-3 rounded-lg border border-[var(--border)] bg-[var(--card)] space-y-1">
                      <div class="font-semibold text-[var(--foreground)]">醫療・教育・基建可及性</div>
                      <p class="text-[var(--muted-foreground)] leading-relaxed">${escapeHtml(rd.serviceGap)}</p>
                    </div>
                    <div class="p-3 rounded-lg border border-[var(--border)] bg-[var(--card)] space-y-1">
                      <div class="font-semibold text-[var(--foreground)]">人口流動與中央財政轉移</div>
                      <p class="text-[var(--muted-foreground)] leading-relaxed">${escapeHtml(rd.fiscalTransfer)}</p>
                    </div>
                  </div>
                </div>
              `;
            })() : ''}

            ${(activeModMeta.id === 'D07' || activeModMeta.id === 'D05') && workspaceTeaching('MIGRATION_TALENT_DATA')[ec.id] ? (() => {
              const mt = workspaceTeaching('MIGRATION_TALENT_DATA')[ec.id];
              const imm24 = mt.immigrant_share_pct[2024];
              const rem24 = mt.remittances_gdp_pct[2024];
              return `
                <div class="rounded-xl border border-[var(--border)] bg-[var(--background)] p-4 space-y-3">
                  <div class="flex flex-wrap items-center justify-between gap-2">
                    <div class="flex flex-wrap items-center gap-2">
                      <span class="text-xs font-semibold text-[var(--foreground)]">跨國人才與勞動力流動（人口緩衝・簽證・僑匯）</span>
                      <span class="px-2 py-0.5 rounded bg-[var(--secondary)] text-[11px] font-medium text-[var(--primary)]">國際移民佔比 ${imm24 !== null ? imm24.toFixed(1) + '%' : 'null'}</span>
                      <span class="px-2 py-0.5 rounded bg-[var(--secondary)] text-[11px] font-medium text-[var(--foreground)]">僑匯佔 GDP ${rem24 !== null ? rem24.toFixed(2) + '%' : 'null'}</span>
                    </div>
                    <div class="flex flex-wrap items-center gap-2 text-xs">
                      <button type="button" ${actionAttr(["setView",'compare',{compareSubTab:'data',compareIndicator:'immigrant_share_pct'}])} class="text-[var(--link)] hover:underline cursor-pointer">並排比較移民佔比 →</button>
                      <button type="button" ${actionAttr(["setView",'research',{labSubTab:'graph',activeGraphId:'migration_talent'}])} class="text-[var(--link)] hover:underline cursor-pointer">看人才移民因果圖 →</button>
                    </div>
                  </div>
                  <div class="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                    <div class="p-3 rounded-lg border border-[var(--border)] bg-[var(--card)] space-y-1">
                      <div class="flex items-center justify-between gap-1">
                        <span class="font-semibold text-[var(--foreground)]">高技術人才吸納路徑</span>
                        ${renderClaimBadge('institutional_rule')}
                      </div>
                      <p class="text-[var(--muted-foreground)] leading-relaxed">${escapeHtml(mt.skilledPathway)}</p>
                    </div>
                    <div class="p-3 rounded-lg border border-[var(--border)] bg-[var(--card)] space-y-1">
                      <div class="flex items-center justify-between gap-1">
                        <span class="font-semibold text-[var(--foreground)]">基層移工與居留邊界</span>
                        ${renderClaimBadge('documented_fact')}
                      </div>
                      <p class="text-[var(--muted-foreground)] leading-relaxed">${escapeHtml(mt.migrantBoundary)}</p>
                    </div>
                    <div class="p-3 rounded-lg border border-[var(--border)] bg-[var(--card)] space-y-1">
                      <div class="flex items-center justify-between gap-1">
                        <span class="font-semibold text-[var(--foreground)]">人才外流與融合張力</span>
                        ${renderClaimBadge('supported_mechanism')}
                      </div>
                      <p class="text-[var(--muted-foreground)] leading-relaxed">${escapeHtml(mt.brainDrainTension)}</p>
                    </div>
                  </div>
                </div>
              `;
            })() : ''}

            ${(activeModMeta.id === 'D04' || activeModMeta.id === 'D06') && workspaceTeaching('TAX_MIX_DATA')[ec.id] ? (() => {
              const tx = workspaceTeaching('TAX_MIX_DATA')[ec.id];
              const taxLatest = tx.tax_revenue_gdp_pct[2024] ?? tx.tax_revenue_gdp_pct[2023];
              const indLatest = tx.indirect_tax_share_pct[2024] ?? tx.indirect_tax_share_pct[2023];
              const p = tx.pillars;
              return `
                <div class="rounded-xl border border-[var(--border)] bg-[var(--background)] p-4 space-y-3">
                  <div class="flex flex-wrap items-center justify-between gap-2">
                    <div class="flex flex-wrap items-center gap-2">
                      <span class="text-xs font-semibold text-[var(--foreground)]">稅制結構與再分配效率（示範結構比例 · illustrative）</span>
                      <span class="px-2 py-0.5 rounded bg-[var(--secondary)] text-[11px] font-medium text-[var(--primary)]">稅收佔 GDP ${taxLatest !== null ? taxLatest.toFixed(1) + '%' : 'null'}</span>
                      <span class="px-2 py-0.5 rounded bg-[var(--secondary)] text-[11px] font-medium text-[var(--foreground)]">間接消費稅佔總稅收 ${indLatest !== null ? indLatest.toFixed(1) + '%' : 'null'}</span>
                    </div>
                    <div class="flex flex-wrap items-center gap-2 text-xs">
                      <button type="button" ${actionAttr(["setView",'compare',{compareSubTab:'data',compareIndicator:'tax_revenue_gdp_pct'}])} class="text-[var(--link)] hover:underline cursor-pointer">並排比較稅收佔比 →</button>
                      <button type="button" ${actionAttr(["setView",'research',{labSubTab:'graph',activeGraphId:'tax_redistribution'}])} class="text-[var(--link)] hover:underline cursor-pointer">看稅制因果圖 →</button>
                    </div>
                  </div>
                  <div class="space-y-1.5">
                    <div class="w-full h-5 rounded-md overflow-hidden flex border border-[var(--border)]" role="img" aria-label="直接稅 ${p.direct}%、間接消費稅 ${p.indirect}%、社保供款 ${p.social}%、非稅收入 ${p.nontax}%">
                      <div style="width:${p.direct}%; background:var(--chart-1);" title="直接所得／利得／財產稅 ${p.direct}%"></div>
                      <div style="width:${p.indirect}%; background:var(--chart-3);" title="消費間接稅 ${p.indirect}%"></div>
                      <div style="width:${p.social}%; background:var(--chart-2);" title="強制社保供款 ${p.social}%"></div>
                      <div style="width:${p.nontax}%; background:var(--chart-5);" title="非稅資源／賣地／投資收益 ${p.nontax}%"></div>
                    </div>
                    <div class="flex flex-wrap gap-4 text-xs text-[var(--muted-foreground)] tabular-nums">
                      <span><span class="inline-block w-2.5 h-2.5 rounded-sm mr-1" style="background:var(--chart-1)"></span>直接所得／財產稅 ${p.direct}%</span>
                      <span><span class="inline-block w-2.5 h-2.5 rounded-sm mr-1" style="background:var(--chart-3)"></span>消費間接稅 ${p.indirect}%</span>
                      <span><span class="inline-block w-2.5 h-2.5 rounded-sm mr-1" style="background:var(--chart-2)"></span>強制社保供款 ${p.social}%</span>
                      <span><span class="inline-block w-2.5 h-2.5 rounded-sm mr-1" style="background:var(--chart-5)"></span>非稅資源／賣地 ${p.nontax}%</span>
                    </div>
                  </div>
                  <div class="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                    <div class="p-3 rounded-lg border border-[var(--border)] bg-[var(--card)] space-y-1">
                      <div class="font-semibold text-[var(--foreground)]">稅收支柱與周期敏感度</div>
                      <p class="text-[var(--muted-foreground)] leading-relaxed">${escapeHtml(tx.pillarNote)}</p>
                    </div>
                    <div class="p-3 rounded-lg border border-[var(--border)] bg-[var(--card)] space-y-1">
                      <div class="font-semibold text-[var(--foreground)]">現金 vs 實物再分配實效</div>
                      <p class="text-[var(--muted-foreground)] leading-relaxed">${escapeHtml(tx.redistributionMech)}</p>
                    </div>
                    <div class="p-3 rounded-lg border border-[var(--border)] bg-[var(--card)] space-y-1">
                      <div class="font-semibold text-[var(--foreground)]">稅基狹窄與數碼徵管挑戰</div>
                      <p class="text-[var(--muted-foreground)] leading-relaxed">${escapeHtml(tx.complianceNote)}</p>
                    </div>
                  </div>
                </div>
              `;
            })() : ''}

`;
}

export { renderProfileLivingFinanceTax };
