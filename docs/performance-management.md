# Stage 25 — Performance & Capacity Management

## Stage 194　效能頁首次載入

從 `performance.html?archive=1` 開啟效能頁。初次顯示、切換環境及匯入 v20 至 v42 報告都只需要現行量度表。首次匯入 v1 至 v19 報告時，才會讀取歷史量度表。效能頁繼續把兩份表都計入完整程式量，兩項上限各為 115,604 bytes。報告只在瀏覽器內處理。

現行 v42 政策顯示 Stage 46（v21）的基線，正式套件容量亦沿用該基線。頁面預算與預覽、開發套件容量由 Stage 43（v20）量度值配合原有政策計算。現行報告驗證會核對兩份基線。舊報告按原來的政策及基線重新計算。

21 份 `performance/baseline*.js` 原檔繼續封存。產生量度表時，同一份表內重複的資源及量度值只儲存一次。驗證時還原完整記錄，核對欄位次序、來源提交、驗收版本及獨立保存的 SHA-256。驗收仍包括全部原檔。

若歷史量度表未能載入，舊報告不會取代畫面上的有效報告。現行報告仍可使用。檢查連線及重新整理頁面後，可再次選擇舊報告。

```sh
node scripts/performance-baselines.js --verify
node tests/performance-baselines.js
```

如需從原檔重建兩份衍生量度表，使用 `node scripts/performance-baselines.js --write`。此命令只寫入 `performance/current-measurements.js` 及 `performance/historical-measurements.js`。遇到不符時，先查核原檔、表格生成及讀取邏輯，保留封存內容及原有門檻。

## Stage 192 研究頁首次載入

使用分段數據的 `index.html` 會分別計算原有探索入口，以及直接開啟經濟體檔案時的啟動程式、研究頁入口和正式檔案畫面。每條路徑都計入實際依賴的全部數據分段，同一網址只計一次。容量檢查採用兩者之中較大的數值。完整資源檢查仍涵蓋按需載入的教學內容。舊版單檔套件保留原來算法，方便重現歷史報告。此項以網絡解壓後的程式與數據檔案大小計算，HTML 和 CSS 另計。單份數據在瀏覽器內解壓及還原的限制另行核對。

## 運作範圍

獨立、唯讀的效能評估。Stage 24 固定基線取自本機實際驗證的三個發布套件（scope-8d710a0e67f5daf4，參考合併 commit 9d83252772a50baf70011f3cd99a8fe404db055c；原套件沒有 Git commit stamp）。基線 SHA-256 和 immutable CI 比較保護已封存內容；不能將其當作正式網站用戶體驗。不可改寫基線以使回歸通過，將來新政策以新版本保存。

## 操作

```sh
node scripts/performance-management.js --verify-policy
node tests/performance-management.test.js
mkdir release-output
node scripts/release-management.js --package-all release-output
mkdir -p performance-output
node scripts/performance-management.js --collect release-output > performance-output/performance-assessment.json
```

使用乾淨 Git checkout 及全新空目錄；參閱 [發布準備效率優化](release-management.md#stage-76--release-preparation-efficiency)。CI 從同一候選 checkout 建立及驗證三個環境的套件，核對 manifest payload bytes、hash、環境與 Git commit，再分析。預算超標會輸出失敗報告並以非零狀態結束；synthetic benchmark 計時超出提示值只警告。下載驗收 workflow 的 performance-assessment artifact（保留 30 天），於 performance.html 匯入並切換環境。匯入做完整性及重算，不是簽章或工作流查證。報告不應提交至 Git；沒有儲存、遠端上傳、部署、發佈或寫入正式資料。

## 量度及門檻

- 每頁原始 HTML、直接 CSS、classic JS、靜態 ESM 閉包與完整可達動態閉包。主頁初始量包含 Explore 預設路徑。逐檔 gzip level 6 加總只作近似；未含真實 request headers、連線、快取、重試或 runtime 條件執行。解析不支援的 import 語法或缺失資源會拒絕分析。
- 主頁及新頁初始 JS ≤ 350,000 bytes。既有頁面初始／完整 JS、CSS、HTML：基線 + max(10%, 最低容差)，JS/CSS 4096 bytes、HTML 1024 bytes。各環境套件 bytes、檔案數：基線 +10% 與內部上限 256 MiB / 12,000 files 取較嚴者。非供應商配額。
- 套件容量以 manifest payload 為準，不含 manifest 自身；區分 active runtime、歷史 runtime、資料、其他。相同 SHA-256 內容去重估算不是實際磁碟配額。正式候選可含歷史 runtime，開發和預覽不可含。
- 比較引擎：4 個合成經濟體、50 年，預熱一次，20 批 × 10 次，核對值與狀態。分區隔離：20,000 合成 observation，預熱一次，20 批 × 1 次，核對只保留 16,000 reported 資料。不使用真實資料，不模擬併發流量。每批 p50/p95/max；計時會隨環境變化，p95 提示比較 150ms、分區 250ms。
- 容量情境：以本次正式候選與固定基線的差值，假設正增量再重複三次；負增量不推算節省。距上限步數僅在增量為正時計算。不是時間序列或真實流量預測。
- LCP ≤ 2.5s、INP ≤ 200ms、CLS ≤ 0.1 是建議體驗目標，不是本工具量度結果。使用本機 preview 及瀏覽器 Performance 面板按裝置、網絡、快取狀態採樣，並保留場景和版本；需要真實用戶樣本才談 field metrics。未量度不得宣稱通過。

## 問題處理

先查看超標頁面和 top 3 可達 JS 資源，再檢查靜態／動態依賴、重複模組、資料分區、ETL 及版本保留政策。以 Stage 22/23 登記問題和變更；回歸測試通過後才另行請求正式合併。禁止用刪除 immutable runtime 或直接改基線處理容量。

## Stage 26 相容性

新增 append-only performance-capacity-v2，使用已驗證 Stage 25 三環境本機套件（參考 commit dd27f17bf3598dd7ad7017bc9268740fcdf5e75b；scope-c5b07f37193b286b，沒有 Git stamp），維持原絕對門檻和相對容差。Stage 24 基線與 v1 歷史報告保留，不改寫舊基線。控制台預設顯示 v2，匯入 v1 時自動切換至原基線。

## Stage 27 相容性
追加 performance-capacity-v3 Stage 26 已驗證三環境本機套件基線（參考 commit 1c6bbbe358fb51b6ac06f4e5767f99220cde7106，scope-87bcb08c8c250c46，無 Git stamp）。原 v1/v2 報告依報告 policyVersion 重算；不覆寫舊基線、不放寬原絕對或相對門檻。

## Stage 28 相容性
追加 performance-capacity-v4 Stage 27 已驗證三環境本機套件基線（參考 commit 0c9a7afd56335d532df2573460b9bff6d07e02ee，scope-126d9cd1c6ee9cfa，無 Git stamp）。v1/v2/v3 依原 policyVersion 重算；不放寬絕對或相對容差，也不刪除已發布 runtime。

### Stage 44 逐階段基線

保留 v1–v18 原始不可變基線，新增 v19（Stage 42）及 v20（Stage 43 合併前已驗證的本機三環境套件實測報告），以無損 delta 保存及重算 SHA-256。預設評估與最近完成的 Stage 43 比較；既有相對 10% 及整體固定上限、舊報告驗證契約維持不變。這並非實際使用者網絡效能或正式站點測量。


## Stage 81 — Performance Assessment Efficiency

`node scripts/performance-management.js --collect PACKAGE_ROOT` 維持原有操作介面。每次評估仍獨立完整核驗 production、preview、development 的套件 envelope/READY、逐檔內容與 scope／commit／配置版本；量度圖形前仍逐套件讀取並核對相關檔案的實際大小和 SHA-256。只在**同一次**量度期間，對相同已核驗 SHA-256 及檔案大小重用 level-6 gzip 長度，不共用檔案內容、可信狀態、路徑、依賴圖或其他量度。每個頁面仍對自身載入的全部資源逐項加總原來的 gzip 長度，即使相同內容有多個路徑也不扣減頁面實際估算容量。單一套件與三環境批次各自建立全新的記憶體 Map；沒有磁碟快取、跨 run 重用或新服務，核驗失敗即退出且不產生成功報告。

以已部署 Stage 80 的正式 commit `1b5882fb74b2510310c4da9b118abef23c909378` 同一次驗收的完整三環境套件實測，level-6 gzip 計算由 495 次降至 133 次（362 次重複計算不再執行），三環境靜態量度的 JSON 完全一致。此為該版本的實際計算次數樣本，不代表網絡下載容量、整體 CI 時間或帳單按同一比例下降。原效能政策與全部不可變歷史基線、語意及容量上限、報告 schema／digest、合成負載測試、CI 工件與 Stage 77 生產核驗不變。

專項測試使用小型三環境暫存 fixture 檢查每頁 gzip 加總、相同內容不同路徑及環境共用、每次量度獨立重新計算、三環境核驗入口及 warm memo 不能掩蓋同長度內容篡改或套件核驗失敗；CI 保持使用真實完整套件核驗。

## Stage 99 — Performance Dependency Analysis Optimization

效能評估仍對每個套件獨立完整核驗，並在每次量度重新讀取及比對相關資源大小與 SHA-256。依賴圖解析只在單次、單套件量度記憶體內保留 exact path 的已驗證依賴 metadata：模組來源文字只解析一次，靜態路徑先核對，完整可達遍歷再按需要核對動態路徑；兩個獨立 ordered traversal 及各自 visited set、初始／完整資源集合、每頁容量與 gzip 加總、最大資源排序、所有預算和報告欄位不變。不同路徑（即使同樣 bytes）仍獨立解析及解決相對依賴。不支援語法、缺失、非相對或跨 runtime 根的 import 仍拒絕量度；無跨環境、跨 run 或持久化依賴 cache，亦不改變 Stage 81 gzip memo 的範圍或原始基線。

在 Stage 98 正式 commit `4e6ddd9e0c4b04f21851a28024b0b3ac7f87b3fb` 的同一份 CI 三環境實際發布工件上逐一比較（量度入口不連網；每個相關檔案仍重讀並核對摘要）：每環境 467 次模組解析降至 303 次，三環境合計 1,401 次降至 909 次（少 492 次，約 35.1%）；每環境仍讀取 341 個相關檔案一次，三份靜態量度 JSON 完全一致。此為已驗證套件的解析次數樣本，不代表瀏覽器 JS 執行、網絡請求、完整 CI 耗時或帳單下降比例。測試覆蓋不同路徑相同入口內容、動態回接、兩種遍歷、重複量度隔離及非法動態依賴拒絕。保留全部履歷、政策、安全、資料及備份復原功能，不新增依賴、工件、服務或 Runtime。

## Stage 101 — WDI Coverage & Query Discovery

New v22 assessments retain the exact v21 (Stage 46) fixed baseline and all caps except the WDI page's conditional reachable-JS allowance (71 to 75 KiB above the existing relative cap, only for exactly two initial modules of at most 12,000 bytes). Existing v21 and older reports retain their original comparison rules and digests; no historical baseline is rewritten. The WDI transport is deferred until explicit query. Ordinary package file/byte limits, all other page budgets and the backup and security gates are unchanged.

### Stage 111 — WDI catalog expansion (v23)

The fixed v21 baseline and all historical policy calculations are retained. Only the exact two-module WDI query path may use the 24,000-byte initial fast-path condition (previously 12,000) and an additional 91 KiB reachable-JS allowance (previously 75 KiB). This bounded allowance covers 84 new economies, 62 additional indicators, bilingual metadata and map representative locations. The 300,000-byte absolute WDI initial limit, all other pages, package capacity, and historical validation rules remain unchanged. No new automatic data fetches or paid services.

### Stage 112 — Availability and comparison (v24)

Only the WDI reachable-JS allowance increases from 91 to 101 KiB for deferred smart comparison, explicit comparison-result reuse and local-only favorites. The two-module 24,000-byte fast-path condition, 300,000-byte absolute initial limit, all other page budgets, historical policies and package ceilings remain unchanged. Favorites are dynamically imported only on opening their panel; result reuse is bounded in memory.

### Stage 113 — Economy snapshot (v25)

Only the WDI reachable-JS allowance increases from 101 to 111 KiB for a separately lazy-loaded snapshot and local indicator context. Initial two-module 24,000-byte fast-path condition, 300,000-byte absolute initial limit, all other page budgets, historical policies and package ceilings stay unchanged. A snapshot is explicitly requested, bounded to five existing indicators, and uses the same transport and comparison validation.

### Stage 114 — Cross-economy snapshot (v26)

Only the exact WDI path's reachable-JS allowance increases from 111 to 121 KiB for the independently lazy cross-economy snapshot matrix. The two-module 24,000-byte fast-path condition, 300,000-byte absolute initial limit, every other page budget, package ceiling, and historical policy remain unchanged. A fresh matrix issues at most 12 existing bounded WDI reads; cache-only and common-year actions make no requests.


### Stage 115 — Cross-economy trend drill-down (v27)

The existing same-unit chart rendering is shared rather than duplicated. Only the WDI deferred reachable-JS allowance increases from 121 to 128 KiB; the 24,000-byte two-module fast path, 300,000-byte absolute first-load limit and every other package/page/historical policy limit remain unchanged. Opening or interacting with a drill-down reads zero additional WDI records.


### Stage 116 — Economic gap and convergence (v28)

Only the WDI deferred reachable-JS allowance increases from 128 to 135 KiB. The chart is shared with the existing trend view, and gap analysis is opened explicitly over its already-read series (zero extra WDI API requests). The 24,000-byte two-module fast path, 300,000-byte absolute first-load limit and all other page/package/historical limits remain unchanged.


### Stage 117 — Regional and economy group comparison (v29)

Only the WDI deferred reachable-JS allowance increases from 135 to 142 KiB. Existing catalog groups, complete-case fixed selected samples and the existing same-unit chart are reused, with zero additional WDI requests for classification, group projections or year changes. The 24,000-byte two-module fast path, 300,000-byte absolute first-load limit and all other page/package/historical limits remain unchanged.

### Stage 118 — Multi-indicator relationship analysis (v30)

Only the WDI deferred reachable-JS allowance increases from 142 to 150 KiB for the matrix relationship view, reusing its comparison DOM, scale and common-year helpers. No new API reads during pair selection, scatter inspection or correlation. The two-module 24,000-byte fast path, 300,000-byte absolute first-load limit and all other limits remain unchanged.

### Stage 119 — Historical rank and position comparison (v31)

Only the WDI deferred reachable-JS allowance increases from 150 to 156 KiB for the fixed-sample historical rank view and the shared plot's integer rank axis (rank 1 on top). Existing raw same-unit chart behavior, initial fast path and all other policy/package/historical limits remain unchanged. No additional WDI requests for opening, sort direction or year changes.

### Stage 121 — Saved Queries & Smart Refresh (v32)

只對符合原有兩個初始模組及 24,000 bytes 條件的 WDI 頁，在 v31 完整可達 JS 限額增加 4 KiB，容納按需收藏編輯、返回分頁更新和本機衝突檢查。v31 及更早報告仍可按原政策重演。初始 JS、HTML、CSS、其他頁、候選套件總量與檔數、歷史 runtime、正式研究資料及安全限制不變。

### Stage 123 — Shareable Query Links & Deep-link Restore (v33)

沿用 v32 及歷史基準，只將 WDI 完整可達 JavaScript 限額提高 4,096 bytes，容納按需連結與共用選項驗證模組。初始兩個靜態模組 24,000 bytes、其他頁面及整體容量限制不變。

### Stage 124 — Recent Queries & Quick Restore (v34)

沿用 v33，只增加 WDI 完整可達 JavaScript 限額 4,096 bytes，容納按需的有限頁面記憶及收藏入口中的最近查詢控制項。初始兩個靜態模組 24,000 bytes、收藏模組 9,000 bytes、其他頁面、總容量及歷史政策不變。

### Stage 126 — Advanced Data Visualization & Interactive Charts (v35)

WDI 完整可達 JavaScript 限額增加 4,096 bytes，容納趨勢圖縮放、年度長條和年份互動。延後載入的三個比較呈現模組合計限額為 33,096 bytes。沿用 24,000 bytes 初始路徑門檻及 v34 的其餘限制，歷史報告可按原有政策重演。

### Stage 127 — Period Change Visualization (v36)

WDI 完整可達 JavaScript 限額增加 4,096 bytes，容納區間變化圖及共用計算。區間圖模組限額為 3,500 bytes，隨既有查詢圖表延後載入。初始兩模組 24,000 bytes 門檻、CSS、三個比較呈現模組與歷史版本政策沿用 v35。

### Stage 129 — 地圖探索（v37）

地圖入口重用既有底圖、圖表、原值表和查詢快取。對符合兩個初始模組合計 24,000 bytes 條件的 WDI 頁，完整可達 JavaScript、CSS、HTML 限額分別增加 16,384、5,120、2,048 bytes。初始模組門檻、其他頁面的限額和以前版本報告的重演政策沿用 v36。

Stage 130 v38 增加 8 KiB 的 WDI 可達模組預算，供地圖分組及按需快照載入使用。首頁快速入口、其餘頁面及歷史評估版本沿用原有上限。

### Stage 144 — 跨經濟體比較（v39）

在 v38 上，僅當 WDI 頁面首次載入兩個 JavaScript 模組且合計不超過 24,000 bytes 時，為按需載入的比較面板增加 18 KiB 完整可達 JavaScript 及 1,536 bytes CSS 預算。首次載入、HTML、其他頁面和套件上限不變。v38 及之前的報告仍按原版本重演。比較索引只由 Pages 建置產生，另受每檔 1 MiB、合計 32 MiB 及整站 Pages 容量檢查。

### Stage 145 — 排名與相對位置變化（v40）

WDI 頁面按需載入排名與相對位置分析。只有首次載入恰好兩個 JavaScript 模組且合計不超過 24,000 bytes 時，完整可達 JavaScript 預算才比 v39 增加 16 KiB，CSS 預算增加 1,024 bytes。首次載入、HTML、其他頁面和套件的限額維持不變。v39 及更早的報告仍按原政策核算。

### Stage 146 — 經濟韌性與復甦分析（v41）

經濟韌性與復甦分析按需載入。當 WDI 頁面首次載入恰好兩個 JavaScript 模組且合計不超過 24,000 bytes 時，完整可達 JavaScript 預算比 v40 增加 16 KiB，CSS 預算增加 1 KiB。首次載入、共用圖表、HTML、其他頁面及套件限額均不變。v40 及更早的報告仍按原政策核算。

### Stage 147–155 — 經濟與社會議題分析（v42）

170 篇附來源的經濟體及區域議題文章按需載入。只有當 WDI 頁面首次載入恰好兩個 JavaScript 模組，合計不超過 24,000 bytes 時，完整可達 JavaScript 預算才比 v41 增加 208 KiB，CSS 預算增加 2 KiB。這項調整涵蓋文章、分析介面及樣式。首次載入、HTML 及其他頁面的限額不變。

預覽及開發套件加入新模組後各有 600 個檔案。v42 只把這兩個環境的套件檔案數相對上限由 595 調至 600。正式套件、所有環境的位元組預算及套件檔案數絕對上限維持不變。v1 至 v41 的歷史報告仍按各自的原政策核算。

### Stage 157 — 容量提示（沿用 v42）

現有 GitHub 驗收流程在 `--collect` 讀回並驗證三環境套件後，把各環境套件的檔案及位元組餘量、WDI 頁面的可達 JS、CSS 和 HTML 餘量、首載檔案數與大小列入工作摘要。預覽或開發套件餘量少於 5 個檔案，或任何環境 WDI 頁面的 CSS 餘量少於 1,500 bytes、可達 JS 餘量少於 15,000 bytes 時，原有步驟會發出警告。等於提示值時不警告。超出既有限制仍會令驗收失敗。提示不寫進有雜湊的 JSON 報告。

首載仍需保持兩個模組。v42 的快速載入條件容許合計 24,000 bytes，模組回歸測試另要求原始碼嚴格小於 24,000 bytes。可達 JS 計入動態匯入。見[本機套件文件](release-management.md#stage-157--local-package-documents)及[查詢目錄建置](runtime-lifecycle.md#stage-157--wdi-catalog-projection)。
