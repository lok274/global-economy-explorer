# Data Lineage & Provenance Explorer

## 使用方式

從主頁、治理、監控、安全或 WDI 覆核進入 lineage.html。總覽不載入觀測內容。逐筆證據頁選擇已登記的批次和指標，按「載入分區」，按對象、年份、數值缺失／正式狀態、Observation ID 或 Citation ID 查詢。每頁最多 15 筆。選取「查看血緣」後可閱讀來源、原始檔、精確 JSON Pointer、轉換量、口徑、引證、品質、ETL 指定基線以及實際下游關係。由覆核／治理的記錄詳情可直接定位指定版本與觀測；亦可將連結分享。按「核驗原始記錄」才重新讀取 manifest、原始值、元資料、同來源複查並核對 SHA-256、大小與定位。核驗失敗或未執行不能顯示為通過。

匯出 JSON 僅供整理血緣證據，包含來源、版本、雜湊、節點、具名有向邊、觀測、正式狀態及局部交易證據；明確 notFormalStatisticalExport 與 remoteAuthorityVerified:false。它不是正式統計 CSV、授權封包、獨立簽章或真確性證明。

## 資料投影、權威及範圍

- Node CLI `scripts/lineage-index.js --write | --verify` 重建既有 WDI 驗證契約（原始快照／元資料／同源複查／ETL 差異）與正式 ledger；沿精確 ID 及原始 series/economy/year 定位逐列查核轉換、引用、JSON Pointer，拒絕重複、錯位與缺失。封包訊號沿 governance 既有已驗證結構投影且明示未核驗。正式狀態只來自已重播 ledger，不從 staging 推定。實際 Claim 只沿契約中的 observationIds，v1 發布閘門目前不支持發布 Claim；教學、M12 推論、草稿筆記、外部報告與未登記批次不納入。
- `data/lineage-index.js` 是版本化索引、來源、分區、治理 lifecycle 摘要。每系列 shard 位於 `data/lineage/<folder>-<series>-<sha-prefix>.json`，SHA-256 完整摘要及 byte size 在索引。資料列採固定陣列欄位：economyId, year, rawIndex, crossIndex, rawValue, value, countryCode, obs_status, footnote, periodStart, periodEnd, periodBasis, membershipSetId, grade, revision。ID 與精確 Citation locator 由已在 Node 逐筆核對的 sourceVersion、series、economy、year 構成；瀏覽器再次驗證分區與定位。原始 JSON Pointer `/1/N` 使用 0-based 陣列索引，並展示來源代碼、年份、原始 SHA-256；API URL 可更新。
- 每次只讀取選定批次／指標；最多兩個已驗證分區、5 分鐘記憶體快取；不寫 localStorage、不讀私人工作區、不請求外部 API。選擇變更令舊回應失效，拒絕跨版本顯示。資料讀取限同網站固定路徑、byte 上限、SHA-256、逾時、無憑證、禁止 redirect。索引／runtime／shard 同時受既有安全清單約束；新 shard 追加、舊 shard 唯讀，無自動刪除。
- ETL changes.json 只證明指定基線差異，非正式替換。版本對照按 raw series/economy/year；分開 raw 數值、標準化值、null、估計、曆年／財政年及 EUU 聚合。初始快照無指定前版本。
- 影響分析只計直接記錄關係與現行正式／歷史交易；不是完整跨服務 lineage 或自動推論報告依賴。正式發布／回滾事件以重播交易鏈紀錄的新增／移除及明確替換關係為準；GitHub 遠端身分須由既有可信工作流程核驗。
- 安全政策、CSP、data lineage 的 hash 清單、immutable 檢查、acceptance scope、版本化 ESM、CI 與每日監控整合。review-only PR 仍只驗證封包，不將未合併封包加入已部署治理／血緣投影。此機制不公開額外私人資訊或執行正式晉升。

## 驗收

```sh
node scripts/acceptance-release.js --write
node scripts/runtime-release.js --write
node scripts/lineage-index.js --verify
npm test
```

---

限制：沒有獨立保密存取控制；沒有正式資料／Claim 或正式交易時如實顯示零。資料與清單同時遭竄改需依可信 Git 版本及離線備份交叉核驗。
