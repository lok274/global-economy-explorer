> **現行政策更新：** 獨立真人／AI 覆核、登記及授權流程已退役。下方歷史流程不再適用；現行使用唯讀機器品質核驗，正式發布暫停。參閱 docs/machine-quality-publication.md。

# 世界經濟體與社會發展研究平台（互動網站原型）

> **Global Economy & Society Explorer** · 依據 [`agent.md`](./agent.md)（v2.0 規格）設計之跨學科互動學習與比較原型

- **線上互動預覽（GitHub Pages）**：https://lok274.github.io/global-economy-explorer/

## 全站正式與教學隔離

預設「正式已公布統計」；透過全站資料模式明示切換「機構估計」「預測」「教學示範」。尚無合資格正式觀測記錄時保留缺口，不讀取示範數字。經濟體基本資料依既有查核範圍展示；不代表其統計實績已核實。

M01 探索卡、M02 檔案、M03 比較及 M12 檢索／報告共用狀態隔離及發布讀取層。既有教學資料、人口／產業圖、未覆核的制度、歷史、故事、關聯、個案、情境、教學問答及課堂活動只在教學工作區顯示；正式 M12 可檢索已發布 Claim／Observation 及逐筆 Citation，證據不足明示缺口。M06 來源與覆蓋矩陣保留候選內容索引及階段驗收，非實績匯出。所有數值模式分開，教學 CSV／報告另有識別名稱。

技術文件：[正式與示範資料隔離](docs/data-isolation.md)。

## 前端模組結構

`index.html` 現為靜態頁殼；應用程式放在 `app/core/`、`app/services/`、`app/components/`、`app/features/` 及 `app/styles/`。配置、證據資料及既有純分析引擎仍在 `data/`。依功能分拆 M01–M12，保留 GitHub Pages 無建置流程、現有本機儲存鍵及資料模式隔離。

開發及模組對照：[模組架構說明](docs/module-architecture.md)。主站採原生 ES Modules：index.html 只載入 bootstrap.js（ESM）及獨立首屏主題腳本；其餘依賴使用具名 import 或明確 literal dynamic import 按需載入。獨立 WDI 覆核頁也採 ESM。依賴圖由 scripts/site-manifest.js 解析並拒絕靜態循環；各功能互動採 JSON 動作與委派事件，不使用 inline JS 或全域 UI 函數。

階段三：[統一資料存取層](docs/data-access.md)。`data/repository.js` 提供 catalog、teaching、evidence、observations 查詢；功能頁不直接載入原始資料集。資料快照唯讀、Provider 可替換，WDI 保持獨立 async staging repository，不自動發布。

階段四：[按需載入資料及功能](docs/lazy-loading.md)。首屏正式 Explore 不下載大型教學語料或其他功能；各主頁、Compare／Research 子頁及教學群組按選定路由載入。錯誤封鎖、重試、在途去重、快速切頁防競態及全量 release scope 已納入 CI。

階段五：[統一狀態管理層](docs/state-management.md)。61 個欄位共用純 ESM store，透過契約驗證、原子 patch、深層唯讀快照及 selector 訂閱讀寫。手動年份草稿分離、routeLoad 防競態，既有本機儲存鍵及資料隔離保留。

架構重構第六步：[資料分區及索引](docs/data-partitions.md)。16 個教學分區、3 個正式觀測狀態分區；依路由載入，正式觀測／證據／覆蓋矩陣使用查詢索引。內容 SHA-256 清單及冷啟動測試納入 CI；不提高研究完成率、不自動發布 WDI 草稿。

本機須透過 HTTP（例如 python -m http.server 8000），不應直接雙擊 HTML 用 file:// 開啟；GitHub Pages 無需建置或 npm install。Node 22+ 執行 npm test 運行全部測試及發布範圍、Schema、WDI 驗證。

## 專案簡介

本平台旨在以繁體中文提供由地理與歷史出發，串連政治治理、社會人口、文化教育、醫療住屋、經濟金融與全球連繫的跨學科研究與學習體驗。

### 已實作原型模組

- **M01 世界探索（Explore）**：支援中文、英文及別名搜尋、多維度篩選、地理示意定位圖與無障礙清單卡片，清晰區分「單一經濟體」與「區域聚合（歐盟 EU-27）」。
- **M02 經濟體檔案 + M08 六種研究視角**：以現有經濟體資料及歐盟聚合為研究對象，按 **D01–D12** 統一內容模組組織（入口及研究覆核進度由資料動態計算），並可切換經濟學家、歷史學家、社會學家、教育工作者、政治研究者及普通居民視角動態調整推薦閱讀次序。
- **M03 數據並排比較**：採用獨立比較引擎；預設只讀取符合契約的已公布統計，估計、預測及教學示範明確分離。共同實際期間及統計契約對齊、指定年份缺失保留 `null`、各自最新只供查閱、區域聚合成員重疊禁止排名或加總。現有示範值可明示切換，並以專用 CSV 匯出。
- **M04 主題故事深化（全球供應鏈與跨國社會制度）**：
  - **01 · 智能手機全球供應鏈與增加值**：內建「OECD TiVA 增加值分解視角 vs 傳統海關雙邊總額與 GDP 支出法（`− M` 抵銷原理）」互動切換器，串連美、日、德、新、中、印、港七地角色與 WIPO / OECD TiVA / BEA 官方方法來源。
  - **02 · 人口老化與四地長期照顧制度**：對照日本（介護保險純實物服務）、德國（SGB XI 服務／現金雙選）、新加坡（CareShield Life＋外傭稅減免與社區津貼）與香港（一般稅收資助輪候＋2023 年恆常化長者社區照顧服務券 CCSV＋外傭／家屬），打通急性醫療與長照邊界及無酬照顧對勞動參與的宏觀傳導。
  - **03 · 香港茶餐廳一餐飯的全球與本地帳單**：串連香港逾九成進口食物採購網、遠洋冷鏈與輸入性通脹、港元聯繫匯率雙面刃，以及「可貿易食材 vs 本地非貿易服務成本（舖租、人工）」對購買力平價（PPP）與價格向下僵固性的影響。
  - 每篇故事均包含核心研究問題、逐步路徑、4 種持份者角色視角切換（V05）、明確圖表性質標示（`documented_fact` / `institutional_rule` / `illustrative_case`）、可追溯來源抽屜、推論限制與開放思考題。
- **M09 世界制度深度比較（教育・醫療・住屋）**：
  - 支援自選 2–4 個司法／行政管轄實體（依各專題現有紀錄，區分聯邦／州際分權、雙池分層、無單一全民等價制度與超國家協調層級）。
  - 內建**按學齡（3–22 歲）對齊的學制與強迫教育視覺對照圖**及**醫療融資支柱與分流保障結構矩陣**。
  - 每筆制度紀錄附主管機關、法定生效與修訂期間及官方文件引用（`Citations`）。
- **M07 跨面向關聯分析 / M11-A 居民角色探索 / M05 定性情境實驗室**：以「人口老化」示範跨模組關係圖，並提供角色式日常生活視角與可追溯定性衝擊傳導實驗室。
- **M06 學習中心與來源說明**：包含概念百科（可雙向跳轉 M04 主題故事與 M09 制度對照）、6 題附解析互動小測、官方資料來源目錄及 25 大範疇／100 個研究角度獨立覆蓋矩陣；「來源與資料狀態」提供即時計算的 Phase 1–5 驗收清單。

## 資料狀態聲明

- **宏觀統計數值（M01–M03）**：目前為介面原型示範快照（明確標記為 `illustrative`），尚未串接官方即時 API。
- **主題故事與跨國制度紀錄（M04 & M09）**：法源依據、國際機構方法論（WIPO、OECD TiVA、BEA、World Bank ICP）與官方政策文件均附可查核網址；凡屬概念分解或門市成本結構示意均明確標記為 `illustrative_case`，不作單一商業型號機密帳目或個人法律／醫療建議。

## 技術架構（零外部依賴靜態網站）

- 純靜態 `index.html` 頁殼 + 獨立 `data/` 資料與分析引擎 + `app/` 功能模組、主題樣式及預編譯 `styles.css`（無外部 CDN 腳本依賴，支援深／淺色主題切換，可直接部署於 GitHub Pages 或任何靜態伺服器）。


## 研究完成度與開發驗收

模組入口、候選內容覆蓋、全角度研究覆核及階段驗收各有獨立分母；不以原型、候選來源或靜態勾號判定通過。Phase 1–5 狀態由實際資料檢查、有效版本的人工覆核及前置階段推導。具體百分比及筆數請以網站即時計算結果為準。

- [維護及覆核規格](docs/acceptance.md)
- [研究覆蓋資料維護](docs/research-coverage.md)
- [GitHub Actions 自動測試](https://github.com/lok274/global-economy-explorer/actions)

更新發佈範圍後執行 `node scripts/acceptance-release.js --write`，再執行 `node tests/research-coverage.test.js`、`node tests/research-progress.test.js`、`node tests/comparison-engine.test.js` 與 `node tests/data-isolation.test.js`，提交產生的版本標記。舊版人工覆核、欠缺證據及未執行的測試不得默認通過。

## 量化比較引擎

[比較演算法及正式觀測契約](docs/comparison-engine.md)；執行 `node tests/comparison-engine.test.js` 驗證來源、期間、口徑、版本、缺失、重疊、排名及匯出。正式資料仍待接入及人工查核，不會將舊示範快照當為實績。

## 證據資料契約 v1.0.0

[Source、Citation、Claim、Observation 資料契約](docs/evidence-contracts.md) · [JSON Schema](schemas/evidence-bundle.schema.json) · [合成草稿範例（非實績）](examples/evidence-bundle.synthetic.json)。正式 registry 及 observation 分區經欄位、雙向引證、來源版本、覆核發布與統計契約檢查後才供前台使用；不自動轉換舊候選資料。執行 `node tests/evidence-contracts.test.js` 驗證，Schema 維護執行 `node scripts/export-evidence-schema.js --write`。

## CSV 資料匯出 v1.0.0

[CSV 匯出規則與欄位字典](docs/csv-export.md)：M03 比較引擎 v2.3 保存原始／標準化值、來源版本、精確引證、指定與觀測年份、比較診斷及使用條款；M06 覆蓋匯出保留完整／篩選範圍及覆核等級。執行 `node tests/csv-export.test.js` 驗證格式、安全與模式隔離。

## 首批官方統計：WDI 待覆核區

開啟 [待覆核資料區](wdi-review.html)（GitHub Pages），或查閱 [匯入及覆核規則](docs/wdi-core-import.md)。2015–2025 年、13 個對象、5 指標的官方 API 原始快照及逐筆 Source/Citation/Observation 草稿已保存於 `data/imports/wdi-core-001/`；尚未獨立人工覆核，**不加入正式比較或正式匯出**。執行 `node scripts/validate-wdi-core.js` 檢查原始 SHA-256、數值、期間、資料契約、生成草稿及隔離。

### M12 研究助手檢索與引用

- [M12 檢索及引用契約與操作說明](docs/m12-retrieval.md)：範圍解析、發布證據檢索、逐筆引證、缺口及報告。
- 測試：`node tests/m12-retrieval.test.js`。不會將待覆核 WDI 當作已發布資料。

主站採用版本化 ESM 發布目錄。修改原始碼後先執行 node scripts/acceptance-release.js --write，再執行 node scripts/runtime-release.js --write、npm test；不要直接改動 runtime/ 內已發布的快照。詳見 [資料分區](docs/data-partitions.md)。

架構重構第七步：[統一資料快取及失效管理](docs/cache-management.md)。10 個有界資料區域、LRU、TTL、不可變快照依賴、single-flight 與標籤失效；Learn 來源頁可安全重建。主站與 WDI 分別生成不可變 ESM 資源版本，WDI 後續讀取仍重新核驗資料，不發布待覆核證據。

自動驗收的批量對齊檢查繞過互動比較快取，只保留與來源快照綁定的驗收摘要；不快取人工覆核決策。

架構重構第八步：[統一資料更新與 ETL Pipeline](docs/etl-pipeline.md)。手動 GitHub Actions 或 Node CLI 擷取 World Bank API、凍結原始 bytes、驗證完整格點、精確引證、同源雙查詢、修訂差異及安全草稿 CSV；候選經明確 register 後才出現在多批次 WDI 待覆核頁。首批保留，新批 715 筆均完成同源機器核對，正式發布仍零；不啟用 cron 或自動發布。

架構重構第九步：[資料品質及人工覆核工作流程](docs/quality-review-workflow.md)。A/B/C 機器品質評級、逐筆本機覆核事件、版本綁定 JSON 匯出／匯入、來源與資料清單、正式映射缺口、獨立 GitHub PR 精確 head 的只讀身分核驗工作流。核驗及候選狀態不等於正式發布；新增 CI WDI 正式發布封鎖，兩批原始資料不變。

架構重構第十步：[Data Publication & Promotion Pipeline](docs/publication-pipeline.md)：獨立 GitHub 審查、精確發布計劃 SHA-256、另一位維護者的實際授權、版本交易鏈、正式分區、精確映射、歷史回滾及 CI 重播。初始 ledger 為空，未替代真正人工審核；工作流只準備候選，不自動部署。

架構重構第十一步：[Data Governance & Audit Console](docs/governance-console.md)：獨立唯讀治理入口、可重建摘要、按需覆核佇列與血緣追蹤、正式版本及回滾證明、修訂、事件審計、擷取檢查及異常政策；不替代 GitHub 實際身分與發布授權。

架構重構第十二步：[Data Observability & Monitoring](docs/observability-monitoring.md)：獨立唯讀監控、固定覆蓋錨點、統計異常、工作流歷史、官方來源與結構探測、SLO 及 per-run 告警。每日監控只讀，工作流 report artifact 與正式資料完全隔離。

架構重構第十三步：[Data Security & Access Control Framework](docs/security-framework.md)：獨立公開唯讀安全控制台、資料分類與秘密預檢、共用真實 GitHub 角色規則、應用入口 CSP、固定 Action SHA、不可變資料歷史檢查、按需資料雜湊驗證、離線 Git bundle 備份／隔離復原；公開 Pages 非私有 ACL，未修改 GitHub 帳戶或分支保護。

### Data Lineage & Provenance Explorer

開啟 [資料血緣控制台](https://lok274.github.io/global-economy-explorer/lineage.html)。由已驗證 WDI 批次、資料契約與本地重播 ledger 生成分區索引；提供搜尋、逐筆原始 JSON Pointer、SHA-256 核驗、版本差異、引用／正式交易關聯、可分享定位及非正式血緣 JSON 匯出。詳見 [資料血緣操作及驗證](docs/lineage-provenance.md)。沒有正式交易或 Claim 時明示空缺；教學數據不納入。本頁不取得 GitHub 登入身分或提交資料。

架構重構第十五步：[Metadata Management & Data Catalog](docs/metadata-catalog.md)。[元資料目錄](https://lok274.github.io/global-economy-explorer/metadata.html) 提供分區查詢、資料集與來源、指標定義與實際版次、100 個角度的明確映射及覆蓋缺口、教學詞彙、四類現行契約與唯讀 metadata JSON 匯出。元資料由現有權威資料生成，不增加正式觀測或變更人工審核。

架構重構第十六步：[Data Contract Lifecycle & Schema Evolution Management](docs/contract-lifecycle.md)。[資料契約管理](contracts.html) 直接登記現行 Evidence Bundle v1.0.0 與四類證據定義，以不可變 Schema 封存、版本事件、SHA-256、SemVer 雙向結構診斷、消費者依賴、CI 漂移／歷史閘門與唯讀監控管理變更。其他八類契約為依賴索引，尚未納入 Schema 版本比較。未新增正式資料、實際版本遷移、自動啟用或人工批准。

架構重構第十七步：[Data Migration & Multi-Version Compatibility Engine](docs/data-migration.md)。[資料遷移控制台](migration.html) 具備實際版本分流、本機唯讀封包檢查、隔離的合成雙向遷移與 SHA-256 完整性／語意驗證、CLI 私有演練執行及精確復原。現行正式契約仍為 v1.0.0，測試 v2.0.0 未登記，沒有正式資料遷移或發布。

架構重構第十八步：[Data Testing & Regression Framework](docs/data-regression.md)。[資料測試控制台](regression.html) 提供不可變歷史基線、15 組跨模組回歸測試清單及本機版本匹配 JSON 報告；CI 產生運營 artifact，測試失敗回傳非零，不自動發布資料。

架構重構第十九步：[Configuration & Feature Flag Management](docs/configuration-management.md)。[設定管理控制台](configuration.html) 顯示正式修訂、三環境設定、本機候選預演及下載；四個選用功能開關接入實際介面及 handler，兩項型別初始設定，Git 追加式修訂、CLI 驗證與回復候選，正式設定及資料規則保持現有預設。

架構重構第二十步：[Release & Environment Management](docs/release-management.md)。[發布管理控制台](release.html) 支援獨立 production / preview / development 發布候選、完整 SHA-256 manifest、本機隔離服務、GitHub Actions artifact、固定正式網址的手動抽樣核驗及保留不可變資料的向前修復規劃；維持既有 GitHub Pages 部署方式，不自動發布。

架構重構第二十一步：[Disaster Recovery & Business Continuity Management](docs/disaster-recovery.md)。[災難復原控制台](recovery.html) 提供快照清單與演練報告核對、復原目標和事件應變；完整已分類公開源碼快照及隔離復原可由 CLI 與既有 CI 執行，正式分支成功驗收後保存候選快照 30 日。私人 Git 歷史備份沿用本機機制；不會覆寫正式資料、部署站點或宣稱生產 RPO/RTO 已達標。

架構重構第二十二步：[Incident & Problem Management](docs/incident-management.md)。[事故管理控制台](incidents.html) 提供本機私人事件日誌、影響與緊急度優先級、事故處理、根本原因及改善措施驗證、監控及復原報告參考；無遠端事故寫入、私人資料上傳或正式發布。維護者可按原有 GitHub Issues／私人事件系統流程管理正式事故。

### Stage 23 — Change & Impact Management
[變更與影響管理](changes.html) · [操作及政策](docs/change-management.md)：從實際依賴圖及 Git 差異產生影響報告；以私人追加式日誌記錄低風險標準、一般及緊急變更、覆核、前後驗證、回滾與結案。GitHub Actions 附上候選影響報告，並保留既有部署／正式資料授權。

### Stage 24 — Service Level & Reliability Management
[服務水平管理](services.html) · [服務目標與錯誤預算](docs/service-level-management.md)：根據匯入的 Stage 12 工作流監控證據，計算 7／30 個完整 UTC 日的保守取樣日 SLI、建議 SLO、缺口和錯誤預算；可信監控 job 附上單次 SHA-256 樣本，沒有自動歷史收集、全天 uptime、正式 SLA 或遠端變更。 

### Stage 25 — Performance & Capacity Management

效能管理控制台：`performance.html`；[政策與操作](docs/performance-management.md)。驗收 CI 檢查三環境真實套件及合成測試；瀏覽器體驗目標未量度。

### Stage 26 — Technology Cost & FinOps Management

[成本與預算控制台](finops.html) · [政策及操作](docs/finops-management.md)。以已驗證套件容量與自訂用量及費率作同幣別雙情境估算；僅虛構 CI 費率演練、無真實帳單／報價、無自動部署或購買。

### Stage 27 — Accessibility & Browser Quality Assurance
[無障礙與瀏覽器驗收](docs/accessibility-management.md)：18 個頁面的靜態入口規則、鍵盤捷徑及焦點管理；已驗證 preview 的實際 Chromium smoke harness（如無可用瀏覽器明示未執行）。非完整無障礙合規認證。

### Stage 28 — Hosting Portability & Firebase Hosting Readiness
[託管可移植性與 Firebase 部署準備](docs/hosting-readiness.md)：已驗證 production 候選、獨立 Firebase 設定、雙路徑及 HTTP header 演練；不建立專案、不部署、不改正式網址。

### Stage 29 — Local Research Workspace Backup & Portability

Learn → 來源與資料狀態 → 備份與遷移本機工作區（Compare 儲存比較組合亦有入口）。以本機 JSON 手動備份、SHA-256 驗證、預覽、合併或明確替換；私人筆記及小測預設不匯出，隔離環境不可互相匯入。備份未加密、不得提交 GitHub、不會上傳或自動同步。詳見 [工作區備份與遷移指南](docs/workspace-portability.md)。

### Stage 30 — Research Query Sharing & Reproducibility

Compare → 分享比較條件與版本追溯：產生只含公開比較條件及版本參考的網址，接收端先驗證及預覽，再明確套用；跨環境拒絕、版本不一致須確認以目前版本重新計算。不是歷史結果凍結、正式引證或私人工作區同步。詳見 [分享及版本追溯契約](docs/research-link.md)。

### Stage 31 — Research Result Receipt & Reproducibility Verification

Compare → 研究結果指紋與重現核對：採用既有比較 CSV 的穩定表格投影產生整表及逐列 SHA-256、本機版本化 JSON 收據。重新匯入先核對完整性與環境，版本不同須確認，再按目前資料重算、比較指紋與差異。不是原始統計快照、數碼簽署或正式發布授權。[收據契約與使用方法](docs/comparison-receipt.md)。

### Stage 32 — Research Reproducibility Batch Audit

Compare → 研究收據批量核對：選取 2–8 份 Stage 31 比較收據，先驗證完整性、環境及參考版本，經明確確認後按目前版本逐份重算。獨立記錄一致、版本不同、差異、未核對、無效與重複；下載本機 SHA-256 報告，不會套用查詢、保存私人資料或發布統計。詳見 [批量研究收據核對](docs/receipt-batch-audit.md)。

### Stage 33 — Research Audit Report Review & Comparison

Compare → 批量核對報告檢閱與差異比較：選取一或兩份 Stage 32 報告，核對格式、SHA-256、版本聲稱及內部總計，以相同收據指紋比對聲稱狀態和整表指紋。不重算、不套用、不保存或認證來源。詳見 [報告檢閱](docs/audit-report-review.md)。

### Stage 34 — Research Receipt & Audit Cross-check

Compare → 研究收據與核對報告交叉核驗：一份 Stage 32 報告及 1–8 份 Stage 31 原始收據，以完整收據指紋核對報告聲稱、查詢、版本及摘要；分開顯示矛盾、缺少及排除項。不重算或驗證正式數據。詳見 [交叉核驗](docs/audit-receipt-crosscheck.md)。

### Stage 35 — Official Data Release Readiness & Research Activation

WDI 待覆核頁 → 正式數據發布準備度：分批摘要、缺口篩選及待覆核同契約分組預覽；未認證本機候選不等於正式可用。隔離測試驗證 M01／M02／M03、CSV、M12 及回復，不新增正式數據或授權。[準備度及驗收](docs/release-readiness.md)。

### Stage 36 — Evidence Review Planning & Handoff

WDI 待覆核頁 → 證據覆核工作清單：從現有篩選或單筆詳情建立最多 30 筆同批次觀測工作範圍，顯示本機進度並直接開啟精確觀測。下載只含識別碼與版本指紋的交接清單，匯入須先核對同環境、同批次及 SHA-256，再明確確認取代；不攜帶覆核決定、帳戶、備註或正式數據。[工作清單契約](docs/review-plan.md)。

### Stage 37 — Review Worklist Reconciliation & Coverage Audit

WDI 待覆核頁 → 覆核工作清單交叉核對：選取 2–8 份同批次 Stage 36 交接清單，驗證內容指紋、區分完全重複檔及跨清單重疊，計算唯一列入及未列入的批次覆蓋，按指標／品質分組和逐筆定位。只反映所選有效清單，不等同實際分配、人工核准或正式發布。[核對契約](docs/worklist-audit.md)。

### Stage 38 — Coverage Gap Planning & Follow-up Handoff

WDI 待覆核頁 → 覆核工作清單交叉核對 → 覆核缺口規劃及後續交接：在至少兩份不同有效交接清單、無無效檔案時，按指標／品質把未列入觀測規劃為 10／20／30 筆上限、穩定且互不重疊的分組，預覽及逐份下載相容 Stage 36 交接檔。只反映本次核對的選取範圍，不自動分配、覆核或發布。[缺口規劃契約](docs/gap-plan.md)。

### Stage 39 — Full-Batch Coverage Reconciliation & Staged Collection

WDI 待覆核頁 → 覆核工作清單交叉核對：每次取代或追加最多 8 份，分段收集至 80 份，逐份嚴格驗證、按狀態分頁、移除後重新核對。當至少兩份不同有效檔、無無效檔且涵蓋批次全部觀測時，確認完整選取覆蓋（不是實際覆核完成）；Stage 38 可對新缺口重新規劃。收集只在當頁記憶體，不上傳、不發布。[全批次核對契約](docs/worklist-collection.md)。

### Stage 40 — Portable Worklist Collection Snapshot & Verified Restore

WDI 待覆核頁 → 交接清單集合快照：在 Stage 39 至少兩份不同有效且無無效輸入的核對後，下載單一 2 MiB 內 JSON 保存 2–80 份 canonical 成員及次序、內外層 SHA-256；匯入重驗所有成員及重新計算預覽，明確確認才取代收集並須重核，無人工決定、身份或發布聲稱。[集合快照及驗證復原契約](docs/collection-snapshot.md)。

### Stage 41 — Review Findings & Evidence Adjudication

WDI 待覆核頁 → 逐筆研究覆核結果：載入並重驗 Stage 40 集合快照，按精確觀測及證據指紋記錄固定原因與六項人工核對聲稱；不同聲稱保留為衝突。按所選範圍重算進度，匯出 2 MiB 內未認證結果 JSON，預覽後明確合併同一集合結果。無個人身份、自由備註、原始數值、工作台覆核事件或正式發布改動。[覆核結果契約](docs/review-findings.md)。

### Stage 42 — Multi-Report Review Reconciliation & Conflict Analysis

WDI 待覆核頁 → 多份覆核報告交叉核對：同一 Stage 40 集合內 2–8 份 Stage 41 結果逐份驗證，完全重複報告及聲稱去重、保留來源次序與所有相異聲稱；區分單一／一致／部分一致／狀態衝突／未見聲稱，獨立標記證據不足，按四項篩選及分頁檢查。至少兩份不同有效且沒有無效輸入才明確下載 2 MiB 內完整核對摘要。無身份或正式發布聲稱，其他覆核工作台、數值及發布機制保持不變。[交叉核對契約](docs/findings-reconciliation.md)。

### Stage 43 — Verified Conflict Follow-up & Evidence Re-review Handoff

WDI 待覆核頁 → 多份覆核報告交叉核對 → 衝突核驗及證據再覆核交接：重演同一 Stage 40 集合及原 Stage 41 報告（保留原次序），逐欄核驗先前 Stage 42 摘要；只有完全一致才可把狀態衝突、部分一致及需要證據的觀測去重，規劃 10／20／30 筆分組及逐份匯出 Stage 36 相容交接清單。不視為身份認證、證據真實性、裁決或發布授權。[核驗及交接契約](docs/conflict-followup.md)。

### Stage 44 — Verified Follow-up Plan Manifest & Handoff Coverage Audit

WDI 待覆核頁 → 衝突核驗及證據再覆核交接 → 再覆核計劃憑證及交接覆蓋審計：下載 128 KiB 內計劃憑證，包含原件重演摘要指紋、分組條件、逐組筆數與 Stage 36 清單指紋。以相同原件及條件重新生成計劃，再逐欄核驗憑證；一次審計 1–80 份實際交接檔，區分精確配對、缺漏、不符、無效或重複，分組及觀測覆蓋分開計算。無自動指派、裁決、覆核完成或正式發布。[計劃憑證及交接覆蓋契約](docs/followup-manifest.md)。

### Stage 45 — Verified Handoff Audit Receipt & Gap Remediation

WDI 待覆核頁 → 再覆核計劃憑證及交接覆蓋審計 → 交接審計收據及缺漏修補：至少一組精確配對且沒有無效或不符清單，才可下載 128 KiB 內審計收據；保持原輸入次序重演審計，再核驗原收據，逐組預覽及重新下載完全相同的缺漏 Stage 36 清單。重新下載不會增加覆蓋率；須重新選取清單及審計。沒有指派、覆核、裁決或正式發布。[審計收據及缺漏修補契約](docs/handoff-audit-receipt.md)。

### Stage 46 — Verified Remediation Progress & Coverage Closure

WDI 待覆核頁 → 再覆核計劃憑證及交接覆蓋審計 → 缺漏修補進度核驗及覆蓋結案：補發後重新審計，在全部原輸入（含重複份數）保留且有實際新增配對時，利用當次實際清單按原收據次序重演 Stage 45 原審計，逐組比較保留、新增及缺漏，下載及重驗 128 KiB 內進度報告。完整配對只代表選取覆蓋，並非人工覆核完成或正式發布。[修補進度核驗契約](docs/remediation-progress.md)。

### Stage 47 — Modular Architecture & Performance Optimization

WDI 待覆核頁保留核心工作台，將工作清單交叉核對、研究覆核聲稱及多報告核對／再覆核工具按需載入；失敗可重試，成功只掛載一次。共用可攜 JSON 核驗及下載工具，保留既有格式與完整隔離。固定首屏 300,000 bytes 上限、原完整可達頁面上限，以及以 Stage 46 具證據的封裝容量基線管理不可刪除的歷史 runtime。[模組化及效能契約](docs/modular-review-tools.md)。

### Stage 48 — Portable Review Closure Evidence Bundle & Independent Replay

本機 Node.js 工具將 Stage 40–46 原件整理為 24 MiB 內私人的 canonical JSON 證據包（.bundle）；重讀已登記批次、重演每階段及修補前後收據，保留輸入順序及重複份數，區分完整與部分選取覆蓋。獨立驗證須明確環境；無上傳、持久化工作台、身份驗證或正式發布。證據包只可置於 Git 工作樹外、不可覆寫、不加密；不增加網頁 JS。[本機操作及核驗契約](docs/closure-bundle.md)。

### Stage 49 — Upstream Data Resilience & Incident Diagnostics

- 本機唯讀 WDI 探測及有界重試；12 個固定角色，端點級 HTTP／錯誤／契約診斷，保留既有監控失敗判定。
- 版本化 128 KiB 診斷報告及離線元資料重演核驗，無原始 API 數值、研究證據、身份或正式發布證明。
- 參閱 [上游來源韌性及診斷](docs/source-resilience.md)；不增加前端 JavaScript、不放寬既有效能上限。

### Stage 50 — Runtime Lifecycle & Capacity Governance

正式候選套件只含現行及 Stage 48–49 指定 runtime；歷史來源原件保留，完整相容模式獨立選擇。參閱 [runtime 生命週期治理](docs/runtime-lifecycle.md)。

### Stage 51 — Official Research Data Release Rehearsal

首批 WDI 發布前本機演練：明確 cohort／最多 40 個 ID、逐筆原始引證及品質限制、未認證本機覆核狀態、擬定映射和可獨立重演私人報告；不新增正式資料、身分、授權或部署。參閱 [正式研究數據發布演練](docs/first-release-rehearsal.md)。

### Independent review retired — machine quality publication policy

Human and AI independent review, signer registration, GitHub queues and authorization commands are retired. Use `node scripts/wdi-publication.js machine-audit` for deterministic read-only checks. No automatic publication or human approval is required by the new proposed policy; the formal gate remains closed until machine-verifiable classification, source rights, scope and release transaction rules are implemented. See [machine quality publication policy](docs/machine-quality-publication.md). Local diagnostic workbenches remain private.

### Stage 55 — Automated Data Quality & Publication Engine
[Machine publication candidate and rollback guide](docs/stage55-machine-publication-engine.md). Deterministic pilot/full-batch audit and private candidate replay; no independent reviewer or deployment. Missing or undocumented status remains blocked.

[Stage 56 source evidence resolution](docs/stage56-source-evidence-resolution.md): offline exact metadata product identification, observation-status separation, missing evidence worklist and private deterministic report verification. No independent review or publication.

[Stage 57 automatic official source acquisition and binding](docs/stage57-source-acquisition.md): fixed HTTPS source plans, bounded private capture, exact registered source/row binding, and offline report replay. Current metadata/documents are candidates only; the publication gate is unchanged.

[Stage 58 automated evidence qualification](docs/stage58-evidence-qualification.md): version-bound official source declarations, annual/unit and pilot period corroboration, machine-only eligibility matrix and private replay. Qualified declarations are not formal publication authority.

[Stage 60 source-published data classification and policy migration](docs/stage60-source-published-policy.md): registered draft v2 contract, separate reference-only classification, exact local candidate preparation and lossless legacy migration. Active v1 and formal publication remain unchanged.

[Stage 63 — Research Content Expansion & Source Qualification](docs/stage63-research-expansion.md): bounded local 2024 five-series source qualification; no new publication.

[Stage 64 — Exact Period Verification and Multi-Indicator Reference Policy](docs/stage64-series-policy.md) adds a private replay of series-specific 2024 periods and a ten-row reference preview. The public GDP release remains unchanged.

[Stage 65 — Multi-Indicator Evidence Contract & Reference Release Rehearsal](docs/stage65-multi-reference.md) registers a v3 draft and replays a private 5 → 15 → 5 → 15 migration. The active v2 release still contains five GDP references. The ten percentage records remain drafts.

[Stage 66 — Series-Specific Rights Qualification and Publication Readiness](docs/stage66-series-rights.md) binds both percentage series to exact captured declarations, retries fixed official endpoints and produces private row-specific rights evidence queues. It grants no redistribution permissions, activates no schema and installs no data.

[Stage 67 — Observation-Level Provider Provenance & Evidence Requests](docs/stage67-observation-provider.md) adds private observation/footnote receipts, exact dual-query replay and a version-specific original-provider evidence request queue. Source recapture does not confer permission; the ten drafts and the five published GDP references remain unchanged.

[Stage 68 — Provider Evidence Intake & Reconciliation](docs/stage68-provider-evidence-intake.md) adds private version-bound response templates, opaque document receipts, duplicate/conflict and shared-artifact handling, and deterministic replay. Provider documents remain unauthenticated and cannot grant rights or activate a release.

[Stage 69 — Provider Evidence File Intake & Append-Only History](docs/stage69-provider-evidence-history.md) adds bounded direct private file attachment, independently anchored replayable history, deterministic Stage 68 materialization and fork/prefix comparison. No provider authentication or release path is created.

[Stage 70 — Provider Evidence Continuity & Verified Recovery](docs/stage70-provider-evidence-continuity.md) adds a bounded private checkpoint across exact replay-linked Stage 69 journals, explicit rollover, strict descendant acceptance and verified Stage 68 recovery. No provider authority, source refresh or publication path is created.

[Stage 71 — Provider Evidence Request Planning & Gap Tracking](docs/stage71-provider-request-planning.md) derives a private, replay-bound worklist of exact observation gaps and individually selectable unsent documentation drafts without copying response contents or claiming provider authority, rights or publication.

[Stage 72 — Provider Evidence Request Batch Assembly & Safe Operator Handoff](docs/stage72-provider-request-batch.md) replays all ten Stage 71 packets into two exact five-row indicator batches, with row-specific questions and verified, privacy-minimized unsent plaintext handoff. No contact, submission, authority or publication.
