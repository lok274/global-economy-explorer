# M03 跨經濟體數據比較引擎 v2.3

對齊 agent.md §6.1–6.5、§7。適用 M03 量化比較、CSV 及 M12 報告量化摘要。M09 制度比較與 M10 歷史時間軸保留原有獨立資料與規則。

## 比較管線

1. 驗證 2–4 個唯一有效 ID、指標、模式與年份。
2. 選定一種狀態：reported（預設）、estimate、forecast、illustrative（明示選擇）。不可混用。
3. 舊 observations 純數字為 illustrative；不複製為正式資料。缺失、undefined、非數字、非有限值、禁止的負值、指標尺度超界均標 null。
4. 正式觀測須符合下列來源與統計契約；排除無效／有衝突的記錄，同一版本不猜測哪個數值正確。
5. common 依確切期間起訖＋同一資料狀態、單位、定義、尺度、價格基礎、頻率、統計母體、方法、來源、系列及版本建立交集；採最近共同期間，在同期間優先使用指標 sourcePriority 或既有目標來源。示範模式只計算共同年份標籤，不宣稱完整期間相容。
6. manual 接受 1–9999 整數年份標籤（與 ISO 年份相容），不限於候選年份清單；有效年份無合資格觀測也逐列保留指定年與 null，不以鄰年替代；同年但起訖或契約不同僅逐列展示，不畫並排長條圖。兼容的部分樣本可畫圖，不排名。
7. latest 分別查閱最近有效觀測，停用直接長條圖、共享趨勢圖及排名。正式共同模式沒有交集時不偷用各自最近值。
8. 只在已公布統計、所有選取對象同一契約和期間、無聚合重疊／未確認組成且無缺值時提供所選樣本數值排序；並列值使用相同名次。不是全球排名或優劣評分。機構估計、預測與示範一律不排名；禁止直接計算選取總和或比率加總。
9. UI、CSV、研究報告量化摘要共用同一結果；CSV v1.0.0 分開輸出 reported_comparison、diagnostic、estimate_diagnostic、forecast_diagnostic 與 illustrative；區域與成員重疊即使允許描述性比較，也只匯出診斷檔。詳見 [CSV 匯出規則](csv-export.md)。其他研究草稿不因數據模式而被認證。

現有演示資料尚無逐筆已覆核的日期、來源版本或正式系列映射。因此預設正式統計顯示無合格觀測，可明確切換示範。現存年份示範快照不變。印度國民帳及政府財政指標的示範日期未核，不直接繪製共享長條／趨勢圖；正式模式需以精確期間判斷，而非一律封鎖某國。正式歷年趨勢圖留待真實期間與版本序列接入。

## 比較組合與手動年份（v2.2）

- M03 控制區設有「儲存目前比較組合」及逐組載入／刪除；學習中心的本機紀錄也可前往管理。
- 每組保存有序經濟體 ID、指標、資料模式、期間規則、已套用的指定年份與圖表／表格；完全相同的有效設定不建立重複紀錄。不同手動年份、資料模式、期間規則及檢視方式分開儲存。
- 保留原本每個瀏覽器最多 6 組限制，額滿須先刪除，不暗中淘汰舊組合。沿用 `gese_phase4_workspace_v1`，載入時檢查 ID、指標、模式及年份，舊版缺少資料模式或檢視方式時分別預設為正式已公布統計、圖表。無效或重複組合不載入；筆記及小測照常保留。
- 輸入指定年份後按「套用年份」或 Enter，資料表與匯出均使用同一個已套用年份。未套用時提示，不讓儲存或 CSV 匯出誤用上一年。候選年份只是輸入提示，不是有資料的保證。切換指標、資料模式或經濟體保留已套用年份。
- 只有本機儲存成功才顯示儲存／刪除成功，失敗保留原組合並提示。刷新後可重新載入組合；網站初次開啟仍預設正式已公布統計，不會自行切換至教學示範；不提供跨裝置同步或快照凍結。
- 儲存的是比較條件而非數值快照：載入後使用當前符合契約的資料，實際觀測版本及日期仍由比較引擎及 CSV 明示。

## 正式觀測契約（供未來資料接入）

新增經核實的來源系列前，先於 INDICATORS[indicatorId].comparisonSeries 登記合法映射清單，每項包含 sourceId、seriesCode、methodologyId、scopeKey。sourcePriority 可明確排列來源優先順序。既有指標的 sourceId/seriesCode 是候選資料索引，不自動視作已批准映射。

正式數據只存入 `data/official-observations.js` 的 canonical Observation 分區，來源及引證則存於 `data/evidence-registry.js`。詳見 [Source / Citation / Claim / Observation 契約](evidence-contracts.md)。只有已發布且通過完整契約的資料才由 repository 產生 `comparisonObservations[indicatorId]` 引擎投影，不直接修改教學 ECONOMIES。以下為引擎投影必需的欄位（來源中繼資料由版本化 Source/Citation 解析）：

- economyId / indicatorId / definitionId（與該實體及指標相符）
- value（有限數值；原始精度與來源已核對）
- status: reported / estimate / forecast
- year（整數參考年份，位於實際日期起訖內）
- periodStart / periodEnd（真實 ISO 日期，含月日）
- unit / scale（沿用已確認標準單位／尺度；不同單位或 0–1 vs 0–100 不自動轉換）
- priceBasis / frequency（完全符合指標契約）
- scopeKey（可比較的統計母體、部門、覆蓋及統計範圍識別）
- geographyScope（具體觀測地理範圍）
- methodologyId（統一的可比較方法識別）
- sourceId（來源目錄存在的 ID）/ seriesCode / sourceUrl（實際可追查來源，不是候選）
- sourceVersion / releaseDate（來源發布版本及確切 ISO 日期）
- membershipSetId（區域聚合強制填寫）

本引擎驗證已輸入中繼資料及系列映射，不會自行連線查證外部來源或把相同字串當作事實已核實；來源及映射仍需正式人工審核。新來源或口徑須有明確映射，不直接猜測轉換係數或範圍。跨來源／版本等價映射未實作，保守停止直接比較。

## 區域聚合

EUU 採 Eurostat 固定 EU27_2020 組成（既有來源 B03），與實際歷史成員身分有別。引擎以可擴充的 membershipSets（含來源、聚合 ID、成員集合）判斷重疊，不只測試 DEU。擴充其他聚合、歷史變動成員或非固定成員系列時，必須定義符合實際觀測的組成及生效期間；目前不自動推導歷史組成、不計算區域總量。觀測沒有正式組成時禁止排名或加總。Eurostat 歷史成員說明：https://ec.europa.eu/eurostat/statistics-explained/index.php?title=Glossary%3AEU_Member_States

## 維護及驗證

```sh
node scripts/acceptance-release.js --write
node tests/research-coverage.test.js
node tests/research-progress.test.js
node tests/comparison-engine.test.js
node tests/comparison-workspace.test.js
node tests/csv-export.test.js
```

第三套測試含合成觀測（非官方數值）及現有原型資料，覆蓋異常輸入、零／負值、缺失、口徑／版本、不同期間、來源優先、不同資料狀態、聚合重疊、並列排名及 CSV 安全。GitHub Actions 實際執行。成功的測試不等同正式事實查核或完整階段驗收。

引擎 v2.1 另外保留 Observation ID、Source release ID、Citation ID／定位、擷取日期、原值及轉換資料。正式比較群組加入 Source release ID（有 canonical 記錄時）、releaseDate、periodBasis、currency、baseYear、seasonalAdjustment 及 annualized。純引擎測試可使用合成低階投影；網站正式入口必須經完整證據契約。
