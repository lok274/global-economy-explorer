import { workspaceTeaching } from "../../services/data-access.js";
import { renderClaimBadge } from "../../components/common.js";
import { actionAttr } from "../../core/action-markup.js";
import { escapeHtml } from "../../core/format.js";
import { state } from "../../core/state.js";

/* M04 story-specific visual components; illustrative content remains non-formal. */
function renderStoryVisual(story) {
  if (story.visualType === 'tiva_toggle') {
    const isTiva = state.smartphoneAccountingView !== 'gross';
    return `
      <div class="rounded-xl border border-[var(--border)] bg-[var(--background)] p-4 sm:p-5 space-y-4">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div class="space-y-0.5">
            <div class="flex flex-wrap items-center gap-2">
              <h3 class="text-xs sm:text-sm font-semibold text-[var(--foreground)]">跨國供應鏈核算視角切換器（V06 機制分解示意）</h3>
              ${renderClaimBadge('illustrative_case')}
            </div>
            <p class="text-xs text-[var(--muted-foreground)]">切換對比「OECD 貿易增加值（TiVA）」與「傳統海關雙邊總額」，看清為何出口總額不等於本地實得收入（G26）。</p>
          </div>
          <div class="inline-flex rounded-lg border border-[var(--border)] bg-[var(--card)] p-1 self-start shrink-0">
            <button type="button" ${actionAttr(["setSmartphoneAccountingView",'tiva'])} class="px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer ${isTiva ? 'pill-active' : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)]'}">
              OECD TiVA 增加值視角
            </button>
            <button type="button" ${actionAttr(["setSmartphoneAccountingView",'gross'])} class="px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer ${!isTiva ? 'pill-active' : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)]'}">
              傳統海關總額與 GDP (−M)
            </button>
          </div>
        </div>

        ${isTiva ? `
          <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3 text-xs">
            <div class="rounded-lg border border-[var(--border)] bg-[var(--card)] p-3.5 space-y-2 border-t-4" style="border-top-color:var(--chart-1)">
              <div class="flex items-center justify-between gap-1">
                <span class="font-mono font-semibold text-[var(--primary)]">環節 01 · 無形資本</span>
                <span class="px-1.5 py-0.5 rounded bg-[var(--secondary)] font-mono">USA</span>
              </div>
              <div class="font-semibold text-sm text-[var(--foreground)]">晶片架構、OS 生態與品牌</div>
              <p class="text-[var(--muted-foreground)] leading-relaxed">掌握處理器指令集、軟件生態、工業設計專利與全球定價權。WIPO 2017 研究指出此環節擷取最高比例的無形資本價值回報。</p>
              <button type="button" ${actionAttr(["selectStoryStep",0])} class="text-[var(--link)] hover:underline cursor-pointer">對應步驟 1 →</button>
            </div>

            <div class="rounded-lg border border-[var(--border)] bg-[var(--card)] p-3.5 space-y-2 border-t-4" style="border-top-color:var(--chart-2)">
              <div class="flex items-center justify-between gap-1">
                <span class="font-mono font-semibold text-[var(--primary)]">環節 02 · 外國零件 FVA</span>
                <span class="px-1.5 py-0.5 rounded bg-[var(--secondary)] font-mono">JPN · DEU · SGP</span>
              </div>
              <div class="font-semibold text-sm text-[var(--foreground)]">光學感測器與高階晶圓封測</div>
              <p class="text-[var(--muted-foreground)] leading-relaxed">日本 CMOS 感測器、德國精密光學與 MEMS、新加坡晶圓封測作為中間品輸入組裝地，在 TiVA 中還原為上游國家的增加值貢獻（EXGR_FVA）。</p>
              <button type="button" ${actionAttr(["selectStoryStep",1])} class="text-[var(--link)] hover:underline cursor-pointer">對應步驟 2 →</button>
            </div>

            <div class="rounded-lg border border-[var(--border)] bg-[var(--card)] p-3.5 space-y-2 border-t-4" style="border-top-color:var(--chart-4)">
              <div class="flex items-center justify-between gap-1">
                <span class="font-mono font-semibold text-[var(--primary)]">環節 03 · 總裝與中游 DVA</span>
                <span class="px-1.5 py-0.5 rounded bg-[var(--secondary)] font-mono">CHN · IND</span>
              </div>
              <div class="font-semibold text-sm text-[var(--foreground)]">精密總裝集群與本地配套升級</div>
              <p class="text-[var(--muted-foreground)] leading-relaxed">扣除進口晶片零件後的本地工資、廠房折舊及本地電池／螢幕配套才計入國內增加值（EXGR_DVA）。中游配套越成熟，DVA 留存越高。</p>
              <button type="button" ${actionAttr(["selectStoryStep",2])} class="text-[var(--link)] hover:underline cursor-pointer">對應步驟 3 →</button>
            </div>

            <div class="rounded-lg border border-[var(--border)] bg-[var(--card)] p-3.5 space-y-2 border-t-4" style="border-top-color:var(--chart-3)">
              <div class="flex items-center justify-between gap-1">
                <span class="font-mono font-semibold text-[var(--primary)]">環節 04 · 轉口與零售服務</span>
                <span class="px-1.5 py-0.5 rounded bg-[var(--secondary)] font-mono">HKG</span>
              </div>
              <div class="font-semibold text-sm text-[var(--foreground)]">自由港空運分揀與門市毛利</div>
              <p class="text-[var(--muted-foreground)] leading-relaxed">香港不計入整機製造貨價，而是將機場空運物流、貿易融資保險及商場門市零售毛利全數計入本地服務業 GDP。</p>
              <button type="button" ${actionAttr(["selectStoryStep",3])} class="text-[var(--link)] hover:underline cursor-pointer">對應步驟 4–5 →</button>
            </div>
          </div>
        ` : `
          <div class="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
            <div class="rounded-lg border border-[var(--warning)] bg-[var(--card)] p-4 space-y-2.5">
              <div class="flex items-center justify-between gap-2">
                <span class="font-semibold text-[var(--warning)]">⚠️ 傳統海關雙邊貨物出口視角（為何易生誤讀）</span>
                <span class="px-2 py-0.5 rounded bg-[var(--secondary)] font-mono">Gross Exports</span>
              </div>
              <p class="text-[var(--foreground)] leading-relaxed">
                當整部手機在最後組裝地報關出口時，海關按<strong>整機 100% 離岸貨值</strong>記為組裝地對進口國的出口額——把先前由日、德、新、美輸入的晶片與感測器價值「整包重複計算」在組裝地帳上。
              </p>
              <div class="p-2.5 rounded bg-[var(--secondary)] text-[var(--muted-foreground)]">
                <strong class="text-[var(--foreground)]">方法防呆（§2 G26）：</strong>若直接用雙邊海關順差除以手機售價，會嚴重高估組裝地實際留存收入，並忽略上游零件供應國的隱形收益。
              </div>
            </div>

            <div class="rounded-lg border border-[var(--primary)] bg-[var(--card)] p-4 space-y-2.5">
              <div class="flex items-center justify-between gap-2">
                <span class="font-semibold text-[var(--primary)]">✓ 終端消費地 GDP 支出法抵銷公式（BEA [S11] 教學例子）</span>
                <span class="px-2 py-0.5 rounded bg-[var(--secondary)] font-mono">C + I + G + (X − M)</span>
              </div>
              <div class="grid grid-cols-3 gap-2 text-center pt-1">
                <div class="p-2 rounded border border-[var(--border)] bg-[var(--background)]">
                  <div class="text-[var(--muted-foreground)]">門市刷卡消費 C</div>
                  <div class="font-editorial font-bold text-sm text-[var(--foreground)] tabular-nums">+8,000 港元</div>
                </div>
                <div class="p-2 rounded border border-[var(--border)] bg-[var(--background)]">
                  <div class="text-[var(--muted-foreground)]">扣減進口批發價 M</div>
                  <div class="font-editorial font-bold text-sm text-[var(--muted-foreground)] tabular-nums">−6,800 港元</div>
                </div>
                <div class="p-2 rounded border border-[var(--primary)] bg-[var(--secondary)]">
                  <div class="text-[var(--primary)] font-semibold">本地服務業 GDP</div>
                  <div class="font-editorial font-bold text-sm text-[var(--primary)] tabular-nums">= +1,200 港元</div>
                </div>
              </div>
              <p class="text-[var(--muted-foreground)] leading-relaxed">
                <strong class="text-[var(--foreground)]">核心規則（§2 C10）：</strong>扣減進口（− M）只是剔除已包含在消費 C 內的外國製造貨值，留下本地物流、租金與零售毛利（1,200 元），絕非「進口拖累 GDP」！
              </p>
            </div>
          </div>
        `}
      </div>
    `;
  }

  if (story.visualType === 'care_matrix') {
    const models = workspaceTeaching('STORY_CARE_MODELS');

    return `
      <div class="rounded-xl border border-[var(--border)] bg-[var(--background)] p-4 sm:p-5 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div class="flex flex-wrap items-center gap-2">
              <h3 class="text-xs sm:text-sm font-semibold text-[var(--foreground)]">四地長期照顧融資、給付與家庭責任分攤矩陣（X38 跨國制度對照）</h3>
              ${renderClaimBadge('institutional_rule')}
            </div>
            <p class="text-xs text-[var(--muted-foreground)] mt-0.5">聚焦急性醫院出院後的長期日常照護安排，不將不同文化與居住條件簡化為單一優劣分數。</p>
          </div>
          <div class="flex flex-wrap items-center gap-2 text-xs">
            <button type="button" ${actionAttr(["setView",'compare',{compareSubTab:'institution',institutionTopic:'healthcare'}])} class="text-[var(--link)] hover:underline cursor-pointer">對照 M09 急性醫療制度 →</button>
            <span class="text-[var(--muted-foreground)]">·</span>
            <button type="button" ${actionAttr(["setView",'research',{labSubTab:'graph'}])} class="text-[var(--link)] hover:underline cursor-pointer">查看 M07 人口老化關聯圖 →</button>
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3 text-xs">
          ${models.map(m => `
            <div class="rounded-lg border border-[var(--border)] bg-[var(--card)] p-3.5 flex flex-col justify-between gap-3 border-t-4" style="border-top-color:${m.accent}">
              <div class="space-y-2">
                <div class="flex items-center justify-between gap-1">
                  <span class="font-editorial font-bold text-sm text-[var(--foreground)]">${escapeHtml(m.name)}</span>
                  <button type="button" ${actionAttr(["openEconomyProfile",m.code,'D10'])} class="font-mono text-[var(--link)] hover:underline cursor-pointer">${m.code} 檔案</button>
                </div>
                <div class="px-2 py-1 rounded bg-[var(--secondary)] font-medium text-[var(--foreground)]">${escapeHtml(m.law)}</div>
                <div class="space-y-1.5 pt-1">
                  <div><strong class="text-[var(--foreground)]">財源與共付：</strong><span class="text-[var(--muted-foreground)]">${escapeHtml(m.finance)}</span></div>
                  <div><strong class="text-[var(--foreground)]">給付形式：</strong><span class="text-[var(--muted-foreground)]">${escapeHtml(m.delivery)}</span></div>
                  <div><strong class="text-[var(--foreground)]">家庭／外傭角色：</strong><span class="text-[var(--muted-foreground)]">${escapeHtml(m.familyRole)}</span></div>
                </div>
              </div>
              <div class="pt-2 border-t border-[var(--border)] text-[var(--muted-foreground)]">
                <strong class="text-[var(--warning)]">核心張力：</strong>${escapeHtml(m.tension)}
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  // Default / 'food_transmission': Cha Chaan Teng Plate Global-to-Local Price Transmission
  return `
    <div class="rounded-xl border border-[var(--border)] bg-[var(--background)] p-4 sm:p-5 space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div class="flex flex-wrap items-center gap-2">
            <h3 class="text-xs sm:text-sm font-semibold text-[var(--foreground)]">一碟茶餐廳午餐的跨國供應與本地定價傳導鏈（V06 關係與成本分層示意）</h3>
            ${renderClaimBadge('documented_fact')}
            ${renderClaimBadge('illustrative_case')}
          </div>
          <p class="text-xs text-[var(--muted-foreground)] mt-0.5">嚴格區分「官方進口統計事實（逾九成食物進口）」與「門市可貿易食材 vs 本地非貿易服務成本教學示意」。</p>
        </div>
        <div class="flex flex-wrap items-center gap-2 text-xs">
          <button type="button" ${actionAttr(["setView",'research',{labSubTab:'scenario',scenarioId:'energy_shock'}])} class="text-[var(--link)] hover:underline cursor-pointer">模擬 M05 能源價格衝擊 →</button>
          <span class="text-[var(--muted-foreground)]">·</span>
          <button type="button" ${actionAttr(["setView",'compare',{compareSubTab:'institution',institutionTopic:'housing'}])} class="text-[var(--link)] hover:underline cursor-pointer">對照 M09 土地住屋制度 →</button>
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3 text-xs">
        <div class="rounded-lg border border-[var(--border)] bg-[var(--card)] p-3.5 space-y-2 border-l-4" style="border-left-color:var(--chart-3)">
          <div class="flex items-center justify-between">
            <span class="font-mono font-semibold text-[var(--primary)]">01 · 全球產地採購</span>
            <span class="px-1.5 py-0.5 rounded bg-[var(--secondary)] text-[var(--success)] font-medium">官方事實 [S24]</span>
          </div>
          <div class="font-semibold text-sm text-[var(--foreground)]">逾 90% 食物進口依賴</div>
          <p class="text-[var(--muted-foreground)] leading-relaxed">內地穩定供應逾九成鮮菜與鮮活豬牛；巴西為急凍牛肉與禽肉主要來源國；泰越供應白米。自由港零關稅容許跨產區靈活替換。</p>
        </div>

        <div class="rounded-lg border border-[var(--border)] bg-[var(--card)] p-3.5 space-y-2 border-l-4" style="border-left-color:var(--chart-4)">
          <div class="flex items-center justify-between">
            <span class="font-mono font-semibold text-[var(--primary)]">02 · 遠洋冷鏈與能源</span>
            <span class="px-1.5 py-0.5 rounded bg-[var(--secondary)] text-[var(--foreground)]">傳導機制</span>
          </div>
          <div class="font-semibold text-sm text-[var(--foreground)]">輸入性成本推動通脹</div>
          <p class="text-[var(--muted-foreground)] leading-relaxed">南美牧場乾旱、飼料減產或國際油價推高冷凍貨櫃運費與凍倉電費時，即使本地需求未過熱，到岸批發價（CIF）亦會率先上升。</p>
        </div>

        <div class="rounded-lg border border-[var(--border)] bg-[var(--card)] p-3.5 space-y-2 border-l-4" style="border-left-color:var(--chart-1)">
          <div class="flex items-center justify-between">
            <span class="font-mono font-semibold text-[var(--primary)]">03 · 港元聯繫匯率</span>
            <span class="px-1.5 py-0.5 rounded bg-[var(--secondary)] text-[var(--foreground)]">制度雙面刃</span>
          </div>
          <div class="font-semibold text-sm text-[var(--foreground)]">匯率緩衝 vs 利率跟隨美息</div>
          <p class="text-[var(--muted-foreground)] leading-relaxed">港元掛鈎美元（7.75–7.85）：強美元時期兌非美產地貨幣升值有助壓低進口食材升幅，但高利率同步傳導加重商戶借貸與業主按揭成本。</p>
        </div>

        <div class="rounded-lg border border-[var(--border)] bg-[var(--card)] p-3.5 space-y-2 border-l-4" style="border-left-color:var(--chart-2)">
          <div class="flex items-center justify-between">
            <span class="font-mono font-semibold text-[var(--primary)]">04 · 街角餐牌定價</span>
            <span class="px-1.5 py-0.5 rounded bg-[var(--secondary)] text-[var(--warning)] font-medium">概念示意 [S10]</span>
          </div>
          <div class="font-semibold text-sm text-[var(--foreground)]">本地非貿易服務成本主導</div>
          <p class="text-[var(--muted-foreground)] leading-relaxed">可貿易食材僅佔熟食售價小部分；商舖租金、廚師洗碗人工與能源等「本地非貿易成本」具向下僵固性，解釋為何通脹放緩餐牌仍不減價。</p>
        </div>
      </div>
    </div>
  `;
}

export { renderStoryVisual };
