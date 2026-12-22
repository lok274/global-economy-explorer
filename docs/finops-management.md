> **Stage 110：成本預算已從日常網站退役。** 舊 `finops.html` 會返回數據查詢；僅在明確指定 `?archive=1` 時可重演歷史介面。歷史政策及測試保留，不再需要個人日常維護成本輸入。

# Stage 56 — Simple Cost Budget

在 `finops.html` 選擇 HKD 或 USD，填寫每月預算上限及五類每月開支（網站託管、數據 API、資料庫、域名、其他）。所有項目均需明確填寫，沒有開支填 0；資料未填妥或無效時，不顯示任何總額或預算狀態。金額最多兩位小數，單項上限 100,000,000 貨幣單位，允許零預算。計算採整數仙／cent；餘額 = 預算 − 總開支，負數表示超支。使用率截至一位小數，警告則按精確金額比較：80% 接近、100% 達到、>100% 超出。零預算不顯示百分比，零開支表示已達零預算，有開支即超支。

各項費用與預算須為同一幣別；切換幣別清空所有金額，不自動換匯。輸入及結果僅在本頁記憶體內，不下載、不匯入、不持久保存、不連接帳單 API 或假設真實價格。警告不會停止服務、擷取或部署。

## 歷史存檔（Stage 26）

以下 Stage 26 手冊保留供歷史評估重演；其中舊網頁操作不再適用於現行成本頁。舊 UI 程式碼保存在 `finops/legacy-console.js`，原有 HTML 及完整運行版本可從 Stage 55 正式提交 `85215c509e9161655c2ee1c4eadb877a70dd1bf1` 的 Git 歷史查閱。舊 `finops-assessment.json` 仍可用下方 CLI 私下核驗，舊費率模型及相容測試維持。新版不載入舊模型；CI 不再製造或上傳虛構費率評估報告，僅保留舊模型回歸測試與新版預算測試。請勿提交真實帳單或私人費率檔案。

---

# Stage 26 — Technology Cost & FinOps Management

## 範圍
提供兩個同幣別月度成本情境及預算警告；非實際帳單、報價、採購或託管變更。使用 Stage 25 已驗證本機套件作儲存大小基線，亦可匯入 Stage 25/26 performance-assessment.json 並重算其完整性。原始套件大小不是使用者每次瀏覽流量。報告來源身分未經核實。所有費率、免費額與用量為使用者手動提供；虛構樣本不代表任何供應商價格。

## 操作
1. 開啟 finops.html；選擇 production/preview/development，使用固定基線或匯入 CI 效能報告。
2. 輸入同幣別（HKD 或 USD）的月度預算、每月瀏覽次數、平均每次瀏覽傳輸 bytes、同等大小套件保存份數、其他持續儲存 MB、每月建置分鐘。
3. 兩個情境均需填寫全部費率、固定費及免費額。零須明確填寫，空白不會變成零。參照各方案實際條款，不能直接比較未轉換幣別。無內建真實價格。
4. 計算並檢查 50/100/150% 用量敏感度，包括成本分項及預算餘額。使用下載的私人 finops-assessment.json 保存情境；匯入時核對 digest 及重算。不得提交私人情境或真實帳單到公開 GitHub。JSON 僅限指定欄位及 2 MiB，記憶體操作，沒有上傳、localStorage、登入、遠端帳單 API 或交易。

## 計算規則
- 十進制 1 MB = 1,000,000 bytes；1 GB = 1,000,000,000 bytes。每次瀏覽傳輸包含使用者假設的實際網絡資料；需要另行採樣。
- 月傳輸 bytes = 訪問次數 × 每次 bytes；儲存 bytes = 套件原始 payload bytes × 保存份數 + 其他 MB × 1,000,000。假設整月持續儲存；不含 manifest、供應商去重、計費單位或跨區域差異。
- 每項計費用量 = max(0, 用量 − 該項免費額)。使用整數 micros（1/1,000,000 幣別單位）表示單位價及 BigInt 精確乘除，單項費用向上取整至 cent 後加固定月費；不實際模擬供應商的階梯、計量取整、免費額共享、稅、匯率、折扣或其他收費。
- 50/100/150% 情境僅縮放訪問和建置用量（取整至下一整數），保留固定費及儲存。預算大於零；≥80% 警告、100% 到達、>100% 超出。預算只提示而不觸發部署停止、購買或服務中斷。
- 同一個評估包含精確來源 digest、套件大小、用量、兩組費率及全部重算結果。SHA-256 為內容完整性，不是帳單簽章或來源證明。

## CLI / CI
```sh
node scripts/finops-management.js --verify-policy
node tests/finops-management.test.js
node scripts/finops-management.js --assess finops-scenario.json [performance-assessment.json]
node scripts/finops-management.js --verify-assessment finops-assessment.json
```
CLI 只讀輸入並輸出 stdout；可重導向至私人 finops-output。CI 以 Stage 26 實際候選效能報告及完全虛構費率測試確定性成本模型，保留 finops-synthetic artifact 30 日。沒有真實帳單憑據、採購或新增排程。測試不以人工輸入的成本警告封鎖發布。

## 與 Stage 25 的關係
原 performance-capacity-v1 / Stage 24 基線及歷史報告保持相容。新增 performance-capacity-v2，以已驗證 Stage 25 三環境本機套件作 append-only 基線，精確重建完整測量資料並檢查 SHA-256。每次新增模組相對上一階段比較；主頁 350,000 bytes、每套件 256 MiB / 12,000 files、相對 +10% 及最低容差仍不變。舊基線不改寫，絕對限制不放寬；原先 Stage 25 v1 報告仍可重算。這不是聲稱 Stage 25 在正式瀏覽器量度成功。Stage 26 release-environment-v7 增加 finops 頁面，仍可驗證 v1–v6 舊套件。
