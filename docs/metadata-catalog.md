> **現行政策更新：** 獨立真人／AI 覆核、登記及授權流程已退役。下方歷史流程不再適用；現行使用唯讀機器品質核驗，正式發布暫停。參閱 machine-quality-publication.md。

# Metadata Management & Data Catalog

## 操作
入口：`metadata.html`。總覽、全目錄搜尋、資料集及來源、指標字典、100 角度及詞彙／契約六個頁籤。搜尋可用中文、英文、精確 ID、系列代碼；類別、狀態、角度群組可交叉篩選。詳情有關聯連結及可直接定位的檔案與 SHA-256。篩選匯出 JSON 僅為 metadata，標記 `notFormalStatisticalExport: true`。原始值或正式統計匯出仍使用原有流程。

## 權威與信任邊界
- `data/catalog.js` 是指標定義及目錄來源；sourceId 只是目錄建議。已登記實際來源從驗證的 WDI 快照及 Lineage 查得，與建議來源可不同。
- WDI 來源 ID、版本、期間、真實原始及標準單位、轉換乘數、價格／人口／產業口徑、缺失、原始機構、版權、原始檔定位來自既有 manifest/lineage。不同版本的觀測筆數不可當作獨立時點。null 不代填；跨國比較還須看實際期間、地理範圍（包括 EU 聚合）、方法及成員。目錄不推斷可比性。
- 只由正式 ledger 回放計算現行正式 Observation、Claim、核准比較映射，不執行晉升，未核准 mapping 不加入。
- 100 角度只採 `indicatorIds` 明確對應；候選來源來自現有覆蓋及字典；部分查核來源為已有覆蓋格紀錄的來源目錄代碼，並非逐筆 Citation ID。未映射不表示不適用，關聯來源亦不表示主張已成立。獨立覆蓋數由現有 1300 格實際狀態聚合。
- 教學分區僅列 inventory、集合/數量及指紋；詞彙僅取現有學習概念定義，明示教學性質，另有平台編輯術語。沒有匯入示範統計值。
- 來源連結的有效性及外部官方機構的當前定義本次未作即時重新驗證；來源新增、版本及授權核對須遵循既有 ETL、獨立人工覆核及正式發布。
- Source/Citation/Claim/Observation 欄位從現行 JSON Schema 讀取；必填不等於值可用，應以原 schema 及契約驗證為準。

## 架構與更新
`scripts/metadata-catalog.js --write` 確認正式 gate、重建並核對 lineage、教學 inventory 及覆蓋矩陣，輸出 `data/metadata-index.js` 和四個按需載入 ESM 分區。相同輸入產生相同輸出，不用系統當前時間、不改寫權威資料。
`node scripts/acceptance-release.js --write && node scripts/runtime-release.js --write && npm test` 為完整更新流程，metadata 在 lineage 後、security 清單前生成，納入 acceptance、runtime hash、CI 和 monitoring。索引內含規格版本、輸入及分區 SHA-256；瀏覽器使用獨立內容版本 runtime，未在瀏覽器即時重驗每個 ESM 的指紋，需用安全控制台另行驗證根目錄檔案。全部公開唯讀，不儲存密鑰、私人備註、原始觀測值或登入權限。
