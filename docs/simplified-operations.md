# 世界地圖與經濟體檔案

首頁以世界地圖提供資料探索和經濟體檔案。舊查詢及舊研究平台網址導回地圖。WDI 資料覆核使用 `wdi-review.html?review=1`。安全與備份復原沿用獨立頁面。

## 核對探索快照與 Pages

開啟 `monitoring.html?archive=1`，按「核對 Pages 及探索快照」。此按鈕讀取本站 `wdi-source.json` 和固定倉庫的最近一筆 Pages 工作流，成功時再確認同一提交的 deploy 職務。排程空週與預覽可能略過部署。遇到缺漏、提交不符或請求失敗時不會沿用舊的成功狀態。沒有背景輪詢，不改首頁的網絡請求。

擷取超過 15 天（雙週加一天緩衝）時顯示警告。這只是本站快照的時間及範圍檢查。正式研究基線、研究驗收及 Pages 部署各自列示。完整核驗仍須比對指定提交的驗收檔案、線上位元組以及真實瀏覽器結果。

# Stage 110 — Personal Data Explorer Simplification（歷史紀錄）

- 個人首頁及一般舊管理 URL 均進入 `wdi-review.html`，直接查詢現有 170 個目錄項（169 個非聚合經濟體及歐盟聚合）、112 項 WDI 指標。Stage 120 預設在有效選項確定後自動讀取（可停用；開頁不預擷取）；保留比較、趨勢圖、地圖、精確原值、缺值狀態、來源和擷取時間。
- 成本、治理、監控、血緣、目錄、契約、遷移、回歸、配置、發布、事故、變更、服務水平及效能頁從日常使用退役。非執行的封存入口宣告與一個同源小型路由腳本替代直接載入；只有明確帶 `archive=1` 的歷史操作才載入原模組。沒有自動外部管理請求，也不新增伺服器或登入；日常自動查詢只用有界頁內記憶體快取。URL 參數不是安全授權；公開網站仍為公開。
- 已存正式研究數據可從查詢頁按「已存研究數據」進入 `index.html?archive=1`；原本研究比較書籤的 `#gese-compare-` 命名空間仍可開啟。歷史 WDI 品質工具只由 `wdi-review.html?archive=1` 明確開啟。封存頁面的內部連結仍可使用 `archive=1`，不復活歷史獨立覆核或資料發布程序。
- `security.html` 及 `recovery.html` 不需歷史模式；保留安全政策、備份驗證及隔離復原工具。背景 GitHub Actions 既有檢查、排程及憑證規則不變，日常異常查看 Actions 而非成本或管理控制台。
- 保留舊版可重演、不可變 runtime、完整正式資料、原始快照及現有容量閘門。仍核驗明確封存模式與候選套件；效能評估保守計入封存模式最大可達資源，另外用實際瀏覽器驗證預設入口不請求已封存模組。此階段退役日常功能，不是刪除 Git 歷史、原始資料或宣稱舊程式從公開儲存庫消失。

以下 Stage 57 起的紀錄及操作手冊保留歷史背景；以上現行入口適用於最新版本。既有改版、CI、恢復及正式核驗命令保持適用。

# Stage 57 — Simplified Operations & Governance

日常只保留四個入口：主站經濟體探索、`wdi-review.html?query=1#simple-query` 官方數據查詢、`finops.html` 簡易成本預算及 `monitoring.html` 簡易系統管理。維持現有靜態託管、研究資料隔離和正式發布暫停政策，不新增服務、登入、憑證或資料寫入。

## 系統管理

- 網站／監察：只表示本頁可載入，並透過既有 GitHub 公開 API 查詢 gh-pages 分支最近一筆監察執行。成功不代表所有來源正常；失敗、過時（36 小時）、進行中、未知或 API 無法讀取須明示。
- 數據來源：顯示已登記 WDI 快照的擷取及來源標示日期、年份、格點及缺值。部署基線不是即時探測，實際 API 可用性請查最近監察報告或簡易官方數據查詢。
- 資料完整性：只摘要版本化部署基線檢查的格點、引證、資料契約及交易鏈；不是遠端逐檔驗證或獨立證據認證。WDI 正式發布維持暫停，原有正式及已刊載參考資料與凍結快照完整保留。
- 安全：原有 CSP、唯讀工作流及固定 action pins、秘密形狀掃描、資料分類、不可變歷史與本機安全工具不改。公開掃描不是全面 DLP 或安全認證。
- 自動測試／發布：查詢最近一筆 gh-pages 研究驗收工作流紀錄，顯示執行編號、更新 UTC 時間及提交識別。最近紀錄不等於當前部署已成功核驗；以指定 PR／發布版本核驗為準。合併及正式發布仍需維護者控制。
- 備份復原：保留 `recovery.html`、`scripts/disaster-recovery.js` 及 `scripts/security-backup.js` 的驗證及隔離復原功能。界面不假設已有外部私人備份，亦不列假造的備份時間。

本頁只在開啟及按更新時，並行讀取以上兩個固定公開工作流的最近一筆紀錄（每次最多 2 MiB、12 秒逾時、無登入憑證）；沒有背景輪詢、帳戶寫入、持久儲存或自動重試。API 無資料／限流／離線時仍可看部署基線；遠端狀態保持未驗證並提供 Actions 連結。

## 舊功能封存

舊治理、安全、資料血緣、資料目錄、契約、資料遷移、回歸、設定、發布、復原、事故、變更、服務水平及效能控制台的原有 URL 保留在「進階工具及歷史存檔」折疊清單及相關來源／復原入口。這是日常入口精簡，不是刪除歷史功能或聲稱舊頁面停止運作。舊完整監察 UI 的程式碼在 `monitoring/legacy-console.js`，原始 HTML 及精確舊版本在正式 Stage 56 Git commit `15a50d7f94b16b19c800ed897a399c9845ef2332`；現行不再載入它。歷史監察報告仍可透過本機工具重演；舊網頁手冊僅供歷史參考。

每日監察保留原有排程、來源探測、基線與重要完整性、安全預檢、引證、Schema、發布／復原等檢查，以及失敗時仍上傳原監察報告；移除重複的歷史 FinOps、SLO、事故政策驗證及 SLO 樣本自動生成／上傳。相關歷史模型和測試仍由研究驗收 CI 及本機全套測試核驗；保留變更依賴索引檢查以維持舊 SLO 報告規則相容。不是移除正式資料保護或部署容量限制。正常生產套件仍為 12,000 檔及 256 MiB 上限；只對本機明確選擇的全歷史相容套件將檔案數上限由 16,500 調至 17,000，保留追加的不可變 runtime，總容量限制不變。

## 最小維護流程（現行操作）

本節是日常維護指引的唯一入口；專題手冊記錄詳情及歷史版本，不需在 README 或代理規格重複維護命令。

| 需要處理的工作 | 入口／指引 |
| --- | --- |
| 日常查詢、圖表與比較 | [簡易 WDI 操作](simple-wdi-query.md) |
| 來源更新或資料質量問題 | [手動 ETL](etl-pipeline.md#stage-73--data-refresh-optimization現行手動更新)；[現行發布政策](machine-quality-publication.md) |
| 網站或來源異常 | [監控手冊](observability-monitoring.md#stage-74--monitoring-simplification)；[Actions](https://github.com/lok274/global-economy-explorer/actions) |
| 系統配置 | [配置管理](configuration-management.md#stage-75--configuration--documentation-consolidation) |
| 發布、部署與核驗 | [發布手冊](release-management.md)、[runtime 生命週期](runtime-lifecycle.md) |
| 安全與備份復原 | [安全指引](security-framework.md)、[災難復原指引](disaster-recovery.md) |

### 本機改版與提交

使用 Node 22+，不需安裝 npm 套件。本機以 HTTP 預覽（例如 `python -m http.server 8000`），不要使用 file://。以最新已核驗 gh-pages 建立獨立分支，套用變更後於儲存庫根目錄執行：

```sh
npm run maintenance:prepare
```

此指令依舊有順序更新衍生投影與 acceptance token，然後只預覽 runtime 計劃（不寫入 runtime 或 HTML）。先檢查 plan：只有文件或 Node 維護工具改動而 browser closure 完全相同時，新 runtime 應為 0。確認符合預期後才執行：

```sh
npm run maintenance:apply
```

檢查 Git diff，確認沒有非預期研究數據、CSP、權限、歷史 runtime 或快照改動，建立本機候選 commit（完整驗收要求乾淨 checkout），再執行 `npm test`。通過後才提交 Draft PR，核驗精確最新 commit 的完整 CI；沒有授權不得合併或部署。這些 npm 指令不會自動提交、推送或部署。不得自行恢復已退役的獨立覆核、CSV 及資料發布流程。

### 合併後的正式核驗（另獲授權）

等待 gh-pages 精確合併版本的成功驗收及既有 GitHub Pages 部署完成。保留該 run 的三環境完整候選、驗證報告及完整去重源碼備份。按 [發布手冊](release-management.md#ci-and-manual-deployment-check) 核對實際公開網站 bytes 與版本；瀏覽器測試和本機 Firebase 演練不是 live provider 核驗。監控有失敗或未執行時明示，不能以舊成功紀錄替代。

### 日常數據更新與復原

WDI 即時查詢只讀；批次更新是手動 draft ETL，adaptive 的七日節流不是逐筆資料確認，必要時選 full。不得自動修改正式數據或發布。重大更新後私下保留可驗證獨立副本，按 [災難復原指引](disaster-recovery.md) 在隔離目錄驗證及復原；勿提交私人備份或憑證。30 日 CI 工件、合成復原演練及隔離測量都不代表已有獨立私人備份或量得正式環境 RPO／RTO。

## Stage 71 — Lean CI & Maintenance

日常維護不需另外建立帳號、服務或操作介面。驗收流程及安全、資料發布、備份復原、效能容量上限均不變。發佈候選在每次驗收中仍完整建置、逐檔核驗 production、preview、development；Firebase 演練、瀏覽器驗收、容量評估及隔離復原仍使用相同已驗證套件，不按事件刪減測試，原有受信任分支限定步驟不變。

| 驗收類型 | 套件工件（30 日） | 其他證據 | 取消規則 |
|---|---|---|---|
| PR | `release-manifests-<run>-<attempt>`，三環境的 manifest.json | 保留變更、回歸、託管、瀏覽器、效能及復原證據 | 同一 PR 新驗收可取代舊驗收，不影響其他 PR |
| 正式儲存庫 gh-pages push／手動驗收 | `release-candidates-<run>-<attempt>`，三環境完整候選 | 同上，另保留完整去重源碼快照 `continuity-source-…` | 每次 run 使用獨立組，PR 不會取消正式備份 |
| 其他儲存庫／不受信任的手動執行 | 只保存三環境清單，不保存完整候選或完整源碼快照 | 同上，依既有安全條件 | 獨立 run（PR 除外） |

清單含 commit／scope、package ID、逐檔大小與 SHA-256、版本及容量摘要；**不是可直接部署或復原的套件**。PR 完成後以精確 commit 的驗收結果審查；真正合併後再從 gh-pages 成功驗收取得完整候選及源碼備份並核驗正式網址。若要重建 PR 套件，可 checkout 精確 commit 對應的乾淨工作樹，使用既有 `node scripts/release-management.js --package ENV NEW_DIR` 和 `--verify-package DIR`；不新增額外部署權限或秘密。

Stage 70 實際合併驗收的三環境 ZIP 約 10.17 MB，同一批三份 manifest 重新壓縮約 0.091 MB（約 99.1% 的該工件體積減少）。僅為歷史樣本估算，不是總 CI 帳單、全部工件或執行時間節省承諾；正式分支的完整候選及備份保留原樣。維護者仍須確認最新 commit 的 CI 全部適用檢查成功後才合併，取消的舊 run 不代表成功。


## Stage 74 — Monitoring Simplification

監控日常入口及 33 項實際檢查全部不變；每天一次及手動完整監控繼續可用。只有指定研究資料、監控／ETL 或安全發布輸入更新才額外在 push 觸發監控；UI、文件、scope token 與 runtime 單獨改動由原無路徑過濾的 acceptance CI 驗證。移除監控 job 冗餘 fixtures 及未使用的 token／權限；安全及完整性警報仍按舊規則處理，失敗報告保存 30 日。詳見 [監控手冊](observability-monitoring.md#stage-74--monitoring-simplification)。


## Stage 75 — Configuration & Documentation Consolidation

日常 README 與代理開發規格改為導向本手冊；Stage 74 完整紀錄以固定 Git 版本保留，專題及 v2 原始設計文件仍在。Node 端 runtime 入口表集中於 `scripts/site-manifest.js` 的 `RUNTIME_PAGES`，供 runtime 產生、驗收 scope 正規化及模組入口解析使用。詳見 [配置管理](configuration-management.md#stage-75--configuration--documentation-consolidation)；現行安全、發布及備份規則不變。


## Stage 76 — Release Preparation Efficiency

CI 及本機三環境候選一律優先使用 [批次發布準備](release-management.md#stage-76--release-preparation-efficiency)：乾淨 checkout、空的輸出目錄、共用一次完整來源預檢。保留 production／preview／development 各自完整建置、逐檔核對和最終獨立完整套件驗證；其他安全、研究、瀏覽器、效能、備份復原、工件留存和手動部署閘門不變。這項精簡只降低重複工作，不授權部署、不發布正式數據。

## Stage 77 — Production Verification Automation

正式部署另獲授權且精確版本 CI／Pages 部署成功後，只需在受信任 gh-pages 手動執行既有驗收工作流程，取得整合的 production-probe 報告。或按 [發布手冊](release-management.md#stage-77--production-verification-automation) 使用同一次成功 run 的下載工件執行唯讀命令。三環境、瀏覽器、效能、本機託管演練、完整來源備份及隔離復原證據必須匹配同一版本；再核驗範圍有界的正式網站資源。任何不符／無法連線均不宣告成功；保留原有人工部署授權與復原措施。PR／push 不存取正式網站，不增加工作流程、權限、執行期模組或正式研究資料修改。

## Stage 78 — Recovery Rehearsal Efficiency

日常來源備份及隔離復原演練優先使用 [批次備份及演練](disaster-recovery.md#stage-78--recovery-rehearsal-efficiency)：一個指令取代三個，省去與復原演練重複的獨立快照核驗。完整安全／runtime 預檢、寫入後快照核驗、指定 ID 重新開啟磁碟快照、逐檔隔離復原及檔案模式核驗全部保留；成功後才輸出原有容量報告。保留單獨核驗與復原舊快照指令、兩代備份格式、容量預算、CI 工件路徑與留存規則。Stage 77 生產核驗輸入不變，不新增權限、服務、前端 runtime 或研究資料修改。


## Stage 79 — CI & Regression Test Optimization

同一研究驗收 run 中，[固定回歸 profile](data-regression.md#stage-79--ci--regression-test-optimization) 成為 14 個回歸測試檔的唯一執行入口；其餘 52 個測試檔仍獨立執行，保留固定歷史 WDI 重播及所有專用 CLI／安全／資料完整性／發布／歷史防改寫／瀏覽器／備份驗證。66 個測試檔的唯一入口由 CI 測試核對，避免日後重複或漏測。原回歸報告、失敗閘門、30 日工件與手動生產核驗保持不變；本機 `npm test` 指令不變。不增加服務、權限、套件或網頁 runtime。


## Stage 80 — Hosting Rehearsal Efficiency

例行 [Firebase 本機託管演練](hosting-readiness.md#stage-80--hosting-rehearsal-efficiency) 使用 `--prepare-and-rehearse`，一個指令取代三個、完整套件核驗五次減至三次。來源核驗、複製後 bytes 驗證、READY 寫入後的完全獨立候選重新核驗及原本兩種 mount 的 HTTP 正向／負向與安全標頭檢查全部保留。獨立既有命令、報告 schema/路徑、工件保留及 Stage 77 生產核驗不變。只做本機演練，不連雲端、不部署 Firebase、不改研究數據。


## Stage 81 — Performance Assessment Efficiency

[效能評估](performance-management.md#stage-81--performance-assessment-efficiency) 在同一次三環境量度中只共用已核驗相同 SHA-256 及大小內容的 level-6 gzip 長度。所有套件仍獨立完整核驗、每項量度資源仍重新讀取並核對 bytes、每頁估算加總不變；全新記憶體 Map 無跨執行快取。不改變現有命令、全量歷史效能基線、預算、報告、合成負載或 CI 生產核驗。Stage 80 正式套件樣本由 495 次 gzip 計算降至 133 次，靜態評估完全一致；不是總耗時或費用減幅保證。

## Stage 82 — Release Package Optimization

[三環境套件批次](release-management.md#stage-82--release-package-optimization) 在同一個乾淨、固定 Git 提交只做一次完整受保護 runtime 歷史清單核驗，取代三次重覆來源掃描。僅在單次批次記憶體共享摘要與清單；每個環境仍重新讀取所選 runtime 並核對摘要，獨立生成、寫入核驗、標記 READY 及重新開啟完整套件核驗。保留獨立命令、歷史版本、正式資料、既有 CI 工件及 Stage 77 生產核驗；沒有部署、權限或前端變更。

## Stage 83 — Source Inventory Optimization

[來源 Runtime 歷史清單](runtime-lifecycle.md#stage-83--source-inventory-optimization) 的受保護根目錄核驗及容量摘要改為各自單次精確分組，而非每個根目錄重掃全部清單；保留每次獨立讀檔、SHA-256、順序、逐根摘要及缺失／異動拒絕。20,392 筆真實來源記錄的完整 audit 根目錄分組工作從 31,913,480 次全清單成員判斷降至 40,784 筆單次分組造訪（兩次獨立分組），不代表總耗時、讀檔或帳單減幅。不持久化、不共享核驗結果，不改動正式資料、歷史根目錄、發布與備份／復原、安全及 CI 政策。


## Stage 84 — Maintenance Workflow Consolidation

日常改版集中為兩個 npm 維護入口（prepare／apply），保留 plan 審查閘門及所有舊 CLI。`npm test` 以單一明確有序指令表執行原有 66 個測試檔及各專用 CLI；本機及 CI 移除一次重覆的獨立 acceptance token 檢查，因 runtime 核驗在讀取 scope、核驗或寫入任何 runtime 之前已執行同一檢查，失敗即中止。CI 其餘驗收、報告、工件、權限及分支閘門不變，不新增套件、服務、網頁 runtime 或正式研究資料改動。

## Stage 85 — Release Inventory Selection & Verification Optimization

[發布套件清單](release-management.md#stage-85--release-inventory-selection--verification-optimization) 使用單次精確根目錄索引選取 runtime，並於每次獨立套件驗證建立一份新根目錄分組，避免反覆掃描；保留逐檔讀取和 SHA-256、active closure 再讀與內容 ID、正式資料、歷史保護、設定及頁面 scope 核驗。Stage 84 三環境樣本的來源成員搜尋由 1,701,281 次 prefix 比較轉為 61,176 次精確 lookup，並非總耗時或帳單減幅保證。保留所有容量上限、舊套件驗證、CI、安全、復原及 Stage 77 生產核驗，不新增前端 runtime 或正式資料修改。

## Stage 86 — Recovery Digest Optimization

[備份及復原摘要運算](disaster-recovery.md#stage-86--recovery-digest-optimization) 在精確 Git 來源捕捉及每次獨立完整檔案樹核驗內，每份已驗證相同內容只計算一次 SHA-256／Git blob SHA-1；每個邏輯檔案仍單獨讀取、核對 bytes、長度及 Git metadata，復原執行權限及分類／秘密掃描保留。無 Git 來源仍逐檔計算摘要；備份封裝、物件核驗及獨立重開、v1/v2、容量預算、CI 與生產核驗不變。Stage 85 樣本每個來源捕捉或完整復原樹階段由 20,942 次內容摘要降至 959 次（不含 envelope 摘要），並非總耗時或費用減幅。不新增前端 runtime 或正式研究資料修改。

## Stage 87 — Acceptance Scope Optimization

[驗收 scope 運算](runtime-lifecycle.md#stage-87--acceptance-scope-optimization) 以精確的兩個 32-bit word 運算取代每個 UTF-16 code unit 的 BigInt 運算，完整輸入清單、順序、正規化、64-bit token 及舊版本相容性不變。每次仍重新發現並讀取全部 scope 資料，九個既有衍生投影按原順序更新，過期 token 仍阻止驗收。無跨次快取、額外套件、服務、前端 runtime、正式研究數據或政策變更；降低摘要運算負擔不代表整個 CI 或帳單等比例下降。

## Stage 88 — Module Graph Traversal Optimization

[模組依賴分析](module-architecture.md#stage-88--module-graph-traversal-optimization) 改為每次獨立可達圖遍歷只重新讀取每個模組一次，重用當次未輸出節點的來源文字及靜態依賴，已輸出且完整靜態閉包已驗證後才可跳過。保留原本有序圖、靜態循環拒絕、合法動態回接、canonical 路徑、獨立來源／版本化 runtime 核驗及逐檔內容 ID、SHA-256。Stage 87 39 個真實入口的讀檔由 2,974 次降至 689 次，不代表總 CI 時間、網絡請求或帳單減幅。無跨次快取、新依賴、前端 runtime、正式研究資料或政策變更。

## Stage 89 — Validation Pipeline Cost Optimization

[發布驗收流程](release-management.md#stage-89--validation-pipeline-cost-optimization) 移除 CI 中與後續必跑三環境完整套件批次重覆的唯讀 `--verify` 指令；保留本機 `npm test`、獨立發布／runtime 歷史測試及 audit、來源預檢、逐環境 manifest／寫入／獨立磁碟核驗及所有其他驗收與留存閘門。Stage 88 樣本避免三次全歷史清單掃描（61,176 筆 runtime 記錄造訪）；移除指令三次本機測量的中位數為 6.94 秒，並非總 CI 時間或帳單減幅保證。新增維護測試拒絕重覆指令、漏測或弱化套件閘門；無前端 runtime、正式研究資料、權限、備份復原或部署政策變更。

## Stage 90 — Runtime History Digest Optimization

[歷史 Runtime 內容摘要](runtime-lifecycle.md#stage-90--runtime-history-digest-optimization) 僅於每次獨立來源 audit 內，以檔案大小篩選候選並完整逐 byte 比較，確認與當次已 SHA-256 核驗的代表內容完全一致才重用摘要。每個路徑仍獨立讀取及核對，保留歷史根摘要、registry、正式數據、安全、三環境套件及備份復原驗證。記憶體上限 1,024 份／16 MiB，每大小分組 128 份／1 MiB，超限或不同內容仍獨立雜湊；無跨次快取或 Git 摘要信任。Stage 89 真實來源 20,392 次讀檔不變，內容 SHA-256 由 20,392 次降至 667 次；四次交替暖機本機比較完整 inventory 中位數 0.832 秒降至 0.688 秒，不代表整體 CI 或帳單減幅。無新增 Runtime、正式研究資料、依賴、權限或部署政策變更。

## Stage 91 — Browser Validation Resilience

[真實瀏覽器驗收](accessibility-management.md#stage-91--browser-validation-resilience) 針對 Stage 90 首次正式 CI 啟動瀏覽器不可用而需重跑（第二次工作 168 秒）的實況，保留固定已安裝命令順序及 sandbox，正常路徑只探測並啟動首個可用命令；首次未取得 CDP session 才最多多一次啟動（下一個已安裝命令，沒有則原命令新 profile）。最多四次版本探測與兩次啟動，保留隔離、逾時、清理、816 項真實瀏覽器檢查及報告格式；兩次未啟動仍為 not-run，一旦取得 session 後任何測試或協定錯誤不得重試掩蓋。僅在備援成功時可避免整套 CI 重跑，不保證成本或耗時減幅。無改動正式研究資料、歷史 Runtime、權限、安全、復原或部署政策。

## Stage 92 — Change Impact Classification Optimization

[變更影響分類](change-management.md#stage-92--change-impact-classification-optimization) 重用既有驗收 scope 中精確列明的公開文件、腳本、測試及工作流程路徑，避免維護第二份名單。維護腳本／測試／政策檔仍屬高風險並保留全部適用檢查；真正未列明的路徑、刪除及受保護歷史規則不放寬。直接依賴邊改用檔案列索引編碼，載入時完整還原原有路徑及次序，減少重複字串而不改報告結構或日誌契約。只更新變更管理頁的 Runtime，其他頁沿用原有 Runtime；不改正式研究資料、CI、安全、備份復原或預算上限。

## Stage 93 — Legacy Validation Scope Optimization

[歷史相容驗收範圍](data-regression.md#stage-93--legacy-validation-scope-optimization) 將 13 個早期覆核／結案及 4 個進階研究憑證測試的 17 個獨立 CI 步驟整合成兩個固定順序、明確 fail-fast 的 Bash 步驟；每檔仍以獨立 Node process 完整執行，不以現行 UI 隱藏或歷史標籤作跳過依據。所有 66 個測試檔、15 項固定回歸、正式數據／歷史／安全／復原／套件與生產核驗閘門、工件保留、權限及本機指令完全保留。守門測試拒絕漏測、重覆、改序、條件略過或掩蓋失敗。只減少 15 個流程 wrapper，並非測試覆蓋或整體成本的減幅；不新增前端 Runtime、不修改正式研究數據。

## Stage 94 — Operational Evidence Consolidation

[統一營運核驗摘要](release-management.md#stage-94--operational-evidence-consolidation)：在全部既有驗收與工件上傳成功後，於同一次 GitHub Actions Summary 集中顯示版本、三環境套件、變更影響、固定回歸、靜態／真實瀏覽器、效能、主機及隔離復原，並列原有工件名稱。PR／push 不執行 live probe；只有可信正式分支的手動 CI 可顯示正式站逐 byte 核驗結果，瀏覽器不可用仍明示 not-run。摘要只讀有界 JSON 元資料並檢查關聯，不重做封裝、讀取備份 payload、連線或建立新工件；缺漏／錯配顯示 unverified 並阻止成功。保留既有 30 日留存、正式數據、安全、歷史 Runtime、備份與生產核驗閘門；不新增前端 Runtime 或部署。改善人工查看成本，不宣稱降低 CI 帳單。

## Stage 95 — Public Content Scan Optimization

[公開內容安全預檢](security-framework.md#stage-95--public-content-scan-optimization) 只在單次獨立掃描內，重用逐 byte 相同且已經完全通過 UTF-8、NUL 及所有原有憑證形狀檢查的 runtime 內容。所有路徑仍獨立分類、檔名及種類檢查和安全讀取；非 runtime、不同內容、非法文字、憑證警訊、超出有界記憶體均維持原有檢查；保留 JSON／Base64 解碼後的證據掃描及路徑遮蔽。Stage 94 真實 runtime 20,399 次讀取不變，完整內容掃描降至 669 次，四次交替暖機全樹預檢中位數約 1.532 秒降至 0.799 秒，報告完全一致。不是總 CI 或帳單減幅保證，不新增前端 runtime、依賴、工件或改動正式資料、備份復原、部署及安全政策。

## Stage 96 — WDI Probe Budget & Retry Optimization

[上游資料來源探測預算](source-resilience.md#stage-96--wdi-probe-budget--retry-optimization) 在原有固定 12 角色及 180 秒總上限內，對每個端點一次性預留後續端點的首次嘗試時間，只有退避後仍有足夠重試窗口（最多 5 秒的最低窗口）才重試，避免慢端點耗盡整輪。既有依序 source-before／source-after、15 秒逾時、最多三次嘗試、Retry-After、契約與版本判定不變。v2 診斷保留 v1 離線核驗相容性；合成慢來源場景探測覆蓋 8/12 至 12/12、預算用量 180 秒至 150 秒，未通過端點仍明示，不能宣稱整體健康。實際網路/CI 成本未量測；不新增併發、依賴、權限、工件、前端 Runtime 或正式研究資料變動。

## Stage 97 — Production Probe Retry Optimization

[生產核驗](release-management.md#stage-97--production-probe-retry-optimization) 針對 Stage 96 首次 161/162 吻合、一個 HTTP 503 而需再次完整核驗的實況：完整首輪後，只有所有失敗皆為未要求 Retry-After 的 HTTP 502/503/504 且最多八個時，等待一秒後只重試該批失敗項一次；不重查已吻合項，不重試內容不符、其他 HTTP 狀態、網絡／讀取例外或大範圍故障。新報告保留 `retryFromHttp`，營運摘要顯示恢復數，舊報告相容。保留 256 個目標、24 MiB、八併發、每次 10 秒、逐檔 SHA-256、三環境及備份復原、人工部署閘門；最多額外八次請求。以 Stage 96 單一 503 的 162 項合成情境比較，兩次完整核驗 324 次請求降為 163 次，僅為可恢復短暫錯誤的情境，不代表總 CI 帳單或正式站可用性改善實測。不新增依賴、工件、Runtime、權限或正式研究資料修改。

## Stage 98 — Release Planning Digest Optimization

[三環境發布規劃](release-management.md#stage-98--release-planning-digest-optimization) 只在單次環境同步規劃內，以剛完成歷史清單逐 byte 摘要核驗的原始私有 Buffer 身分重用 SHA-256；重新命名的未變內容沿用、環境及配置新 Buffer 獨立雜湊；非 Runtime 檔案及獨立規劃維持原本核驗。每路徑仍重新讀取及檢查大小和 SHA-256，所有 manifest／環境 ID、寫入核驗及獨立重開驗證保留，無跨環境快取或新增持久化內容。Stage 97 三環境 1,470 個選定 Runtime Buffer、六個環境替換 Buffer 的規劃內容摘要由 2,940 次降至 1,476 次，省去 1,464 次重複運算；不是總 CI 耗時或帳單減幅。無新增 Runtime、依賴、工件、權限或正式研究資料修改。

## Stage 99 — Performance Dependency Analysis Optimization

[效能依賴量度](performance-management.md#stage-99--performance-dependency-analysis-optimization) 只在單次獨立套件量度，以已核驗 bytes 的精確路徑共用模組解析及靜態／動態依賴 metadata；每頁初始、完整可達圖各自遍歷，保留每檔讀取與 SHA-256、相對路徑檢查、gzip 加總、容量政策及報告。Stage 98 三環境正式發布工件解析次數 1,401 降至 909（少 492 次），相關資源每環境仍讀取 341 次，三份靜態量度完全相同；並非整體 CI 耗時或帳單減幅。無跨環境／跨 run 依賴快取，不新增 Runtime、依賴、工件、權限或正式研究資料修改。

## Stage 100 — Release Payload Verification Optimization

[發布套件內容核驗](release-management.md#stage-100--release-payload-verification-optimization) 重用 Stage 90 既有有界逐 byte 內容摘要工具，每次獨立磁碟核驗建立新 memo；保留每路徑安全讀取、種類／大小／SHA-256 核對，及 active closure 獨立再讀、內容 ID、READY 與重新開啟閘門。Stage 99 三環境正式工件每輪 1,470 次 Runtime payload 摘要降至 743 次（少 727 次，49.5%），全部套件 ID 與原核驗一致，Runtime 讀取次數不變。不是總 CI 耗時或費用減幅。無跨套件／跨次快取、額外依賴、前端 Runtime、工件、權限、備份復原、安全政策或正式研究數據修改；維持現行兩個維護入口及 `npm test`，不增加操作步驟。

## Stage 101 — WDI Coverage & Query Discovery

[簡易數據查詢](simple-wdi-query.md#stage-101--wdi-coverage--query-discovery) 白名單由 65 個獨立經濟體、35 項指標擴至 85／50（另保留歐盟聚合），主查詢新增繁體名稱／代碼本機篩選；地圖及比較同用白名單。選項搜尋不擷取資料，明確查詢仍採固定 WDI GET、年期／超時／大小限制，原始引證、缺值及預測提示保留。初始兩個模組限 12,000 bytes；效能 v22 僅調整 WDI 延遲可達 JS 額度，舊報告維持相容。保留正式研究數據、原有 runtime、安全、發布及完整備份復原；不新增維護指令、套件或資料服務。

## Stage 102 — Latest Comparable Year

[最新共同年份](simple-wdi-query.md#stage-102--latest-comparable-year) 對跨經濟體同指標完整選取組合重用多指標共同非 F 年份交集算法，無額外 API 呼叫；有失敗或無共同年份即禁用，重試成功後重新判定。一鍵切換共同年及原始數值，不增資料來源、依賴、維護入口或正式資料寫入；保留既有安全、效能預算及備份復原。

## Stage 103 — Latest Non-F Query

[最新非 F 有值](simple-wdi-query.md#stage-103--latest-non-f-query) 保留可含預測的原有最新模式，新增明確排除 F、null 及未回傳的近 40 年有界單次查詢顯示方式；接受零及負值，無合資格年份不替代，表格與摘要一致。無額外 API 呼叫、依賴、正式研究數據寫入、容量預算放寬或新維護指令。

## Stage 104 — Query Payload Optimization

[查詢程式體積優化](simple-wdi-query.md#stage-104--query-payload-optimization) 將結果呈現延遲到有效明確查詢，與傳輸、圖表分離；共用兩種最新模式的值篩選及跨經濟體／多指標比較的有界查詢骨架，保持兩個首屏模組、全部原功能及安全閘門。首次查詢只多讀一個小型同源呈現模組，不增加 WDI 讀取、依賴或維護入口；保留資料、歷史版本及完整來源備份復原，不放寬任何容量政策。
