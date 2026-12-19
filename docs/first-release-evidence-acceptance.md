# Stage 52 — Data Quality & Independent Evidence Acceptance（資料品質及獨立證據驗收）

> Stage 53B: the following describes the original human-review policy. The optional [signed AI-only pilot](ai-agent-review.md) uses separate explicit evidence/authorization semantics without per-batch human review or confirmation. Historical human policy remains unchanged.

Stage 52 將 Stage 51 已驗證的首批演練清單轉為**逐筆原始證據核驗及人工交接清單**。僅接受最新已登記批次／genesis 的真實 Stage 51 報告；不得直接使用舊 scope 或複製的審批聲稱。完全唯讀，沒有新增發布權限、正式資料、研究 Claim、比較映射或授權字串。暫未安排獨立覆核者，因此人工驗收不標為完成。

## 首批試點的實際機器核驗

- 2024 年名義 GDP（WDI NY.GDP.MKTP.CD），13 筆指定資料；13 個原始定位、數值轉換及逐筆引證核對通過，13 筆第二次 API 回應的數值與狀態相符。
- 同源複查並非獨立統計機構的交叉核驗。13 筆 API obs_status 均空白，不能將空白當作「已證實實績」；系列來源同時包含國家機構、國民帳及世界銀行人員估計，須逐筆確認。第二次請求未要求 footnote=y，不能聲稱附註在第二次查詢亦被確認。
- 印度（IND）一筆擬定財政年，須核對精確期間及 WDI 年度標籤；歐盟（EUU）一筆地區聚合，須確認成員、方法、歷史範圍及與成員國（包括 DEU）的重疊。不得將聚合與成員直接相加或當作獨立國家排名。
- 所有 13 筆保持待人工覆核；A 級、來源 metadata checksum、官方來源條款標示及本機 review packet 都不是授權或真人接受。

## 本機操作

可信最新 checkout，Node 22+；建立 Git 工作區以外、只供覆核者使用的私人目錄。Stage 52 acceptance scope 與 Stage 51 不同，先以當前程式重建 Stage 51 輸出；可用相同選取及原始 review packet，不能沿用過時 digest。以下以 Windows PowerShell 為例：

```powershell
node scripts/wdi-release-rehearsal.js rehearse --batch WDI-CORE-921E25BD81C51A40EC453299 --cohort gdp_nominal/2024/reported --output C:/PrivateReview/pilot.bundle
node scripts/wdi-evidence-acceptance.js prepare --report C:/PrivateReview/pilot.bundle --output C:/PrivateReview/worksheet.bundle
node scripts/wdi-evidence-acceptance.js verify --report C:/PrivateReview/pilot.bundle --worksheet C:/PrivateReview/worksheet.bundle
node scripts/wdi-evidence-acceptance.js view --report C:/PrivateReview/pilot.bundle --worksheet C:/PrivateReview/worksheet.bundle
```

選用既有 Stage 51 的 `--ids` 明確選取 1–40 筆，不默選全批、不將缺失改為零、不混合估計與實績。如 Stage 51 使用原始本機 review JSON，Stage 52 各指令亦必須提供同一 `--packet C:/PrivateReview/review.json`；只保留其原件 SHA 與未驗證狀態，不複製使用者身份或備註。

`prepare` 重新讀取已核驗 Stage 51 報告、registered catalog、manifest SHA、原始回應、第二次 API 回應及來源／系列元資料，獨立按系列/經濟體/年搜尋精確唯一記錄。保存兩個原件 path/byte SHA、零基 JSON pointer、每筆 raw object SHA、數值／狀態、尺度換算、精確 citation URL/reference、原始機構歸屬、限制及待核對的三項來源／六項逐筆清單。空白狀態及未返回的第二次附註逐筆明示；不自行推定實績。

`verify` 拒絕報告、原始封包、批次、source scope、選取、數值、狀態、人工聲稱等變動或偽造，即使重新計算 digest 亦不能代替重演。worksheet 使用 UTF-8 pretty JSON .bundle（1 MiB），只在新私人目錄文件以排他方式產生，不讀 symlink、不覆寫。既有 .bundle 已被 Git ignore 並安全分類禁止公開。CLI prepare/verify 只顯示摘要；`view` 明確在本機顯示可讀交接清單、逐筆值、原件定位、空白核對框與提示，**勿在公開日誌、CI artifact、PR 或網站使用 view 輸出**，不要上傳 worksheet。機器檢查不等於獨立署名或發布許可；publicationAllowed 永遠 false。

## 交接清單：只由真正獨立覆核者執行

1. 來源三項：確認官方來源及精確凍結版本、實際授權與第三方歸屬、統計方法及局限。參閱 [GDP (current US$)](https://data.worldbank.org/indicator/NY.GDP.MKTP.CD)、[資料使用條款](https://data.worldbank.org/summary-terms-of-use)、[期間規則](https://datahelpdesk.worldbank.org/knowledgebase/articles/201203-are-all-wdi-series-on-a-calendar-year-reporting-pe)。來源標示 CC BY-4.0 不取代第三方授權逐筆確認。
2. 每筆六項：原始 row／缺失、精確 citation、單位/尺度、實際參考期、實績／估計分類、地理/母體/方法/聚合範圍。每項須由覆核者取得實際證據並記錄說明。IND 另查 [country metadata](https://databank.worldbank.org/metadataglossary/world-development-indicators/country/IND)；EUU 另查 [GDP aggregate](https://data.worldbank.org/indicator/NY.GDP.MKTP.CD?locations=EU)，並確認歷史成員邊界。不能確認狀態或口徑就標記 needs_correction / reject，不勾選 approve_candidate；必要時縮小首批選取或經既有修正流程處理。
3. 在 [WDI 工作台](../wdi-review.html) 以本人帳戶名稱記錄真實覆核事件、填寫實際證據，不使用範例/虛構身份；按 [品質覆核流程](quality-review-workflow.md) 匯出 review packet。由資料提交者按既有流程建立**只含一份實際 review packet**的 PR；真實獨立覆核者（具 write/maintain/admin 權限，與提交者及資料編輯者不同）approve 精確 PR head。只有適當且經使用者同意公開的 review packet 可提交；私人 worksheet/notes 永不提交。
4. 以既有 [可信 WDI review attestation workflow](../.github/workflows/wdi-review-attestation.yml) 確認真實 PR、精確 packet、head、獨立 reviewer 及當前權限；不接受 worksheet 自身聲稱或假身份。其角色與獨立正式發布維護者須分開。
5. Stage 53 在真正獨立覆核成立後執行既有可信 [正式發布管線](publication-pipeline.md) preview、核對 exact plan、另一位維護者留言獨立授權，再按明確使用者指示 apply、完整測試及發布 PR。若未有足夠角色或資料條件，暫停發布而非降低門檻。

## 測試及邊界

`node tests/evidence-acceptance.test.js` 重演真實凍結 13 筆（及額外缺失/估計 fixture），驗證原件 SHA、精確 JSON pointer、轉換／引證、同源查詢 status、附註限制、IND/EUU 提示、重簽篡改拒絕、private CLI 與 view。只在測試程序記憶體中使用虛構本機決定，永遠不轉為實際批准；正式檔案前後逐位元組一致，日後仍驗證 pinned fixture 而 CLI 在非 genesis 或過時 selection 拒絕。沒有額外頁面 JavaScript、研究證據上傳、現有權限改動或正式發布操作。
