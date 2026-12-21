> **現行政策更新：** 獨立真人／AI 覆核、登記及授權流程已退役。下方歷史流程不再適用；現行使用唯讀機器品質核驗，正式發布暫停。參閱 machine-quality-publication.md。

## Stage 73 — Data Refresh Optimization（現行手動更新）

GitHub Actions 新增兩種模式，**adaptive（預設）**與 **full（強制完整擷取）**。不新增排程、雲端服務、依賴、前端 JavaScript 或快取檔案；正式發布仍暫停，原始／歷史／正式研究資料不變。

- 每次先完整驗證已登記的歷史快照及契約。adaptive 先讀取一個固定 World Bank WDI 來源元資料端點，比較來源日期與已固定的前後元資料 SHA-256。
- 只有最近一次已登記的完整雙查詢快照距今**未滿 7 日**、資料年份範圍不變、來源日期不變、最新元資料 bytes 與前後兩份已固定元資料完全吻合，才暫緩完整擷取。輸出 `deferred-metadata-match`、基線識別與元資料雜湊；不生成新候選、不標記數據已更新、不寫入登記冊，也不重置已登記基線的擷取時間。
- 來源日或元資料 bytes 有變、年份增加、基線不具完整第二次查詢、時間到期或時鐘異常，均須完整擷取。來源日期倒退、在未來、格式錯誤或 API 不可用即失敗，不能作為暫緩依據。完整流程保留第一個元資料回應並作為正式擷取的第一份原始 bytes，然後執行其餘 16 個端點及最後來源日核對，不額外重問第一個端點。
- 同源日期或元資料吻合**並不證明資料列未修訂**（來源可能同日變動、指標定義也可能變動）。暫緩只是七日內的成本節流，不是資料品質通過。需要即時核對、追查歷史修訂或新資料時選 full。未登記的候選不延長七日判斷；每次超期的 adaptive 都會完整驗證。未新增自動擷取頻率。
- full 永遠執行 17 個固定端點、完整歷史格點與第二次查詢，維持既有重試、原始 SHA-256、不可覆寫、品質契約和發布隔離。過去的 CLI `run` 預設仍是 full。兩種模式均不會 register、發布或部署。
- Actions 保留 30 日草稿／執行紀錄，run-log.txt 的 JSON 結果包括狀態、基線、原因、端點數及是否完成全量核驗。數字為無重試時的邏輯端點數，實際請求量可能隨失敗重試增加。完整擷取不增加端點，暫緩時由 17 減至 1（約 94.1%）。不把節流結果當作成本帳單或網絡效能實測。
- 現有工作流測試已包含已登記快照驗證，而 run 在任何 live 請求前再次完整驗證，移除工作流中多餘的一次獨立 `verify-registered`；基線及離線 fixture 測試仍須執行。

操作：在 Actions 手動選 gh-pages，選 adaptive 或 full、可選 last_year；執行後先查閱 run-log.txt。若有新候選才核驗其批次目錄；無候選時不建立空資料包。CLI：

```bash
node scripts/wdi-etl.js run --mode adaptive --out etl-output
node scripts/wdi-etl.js run --mode full --out etl-output --last-year 2025
```

下文保留 v1 歷史資料及既有完整擷取契約，歷史覆核與發布描述不代表現在啟用。

# 統一資料更新與 ETL Pipeline v1

## 範圍與狀態

保留 GitHub Pages 原生 ESM 架構。ETL 是 Node 22+ 的**離線建置／更新工具**，不是訪客瀏覽器的 API，也不是教學資料或正式資料 Repository 的寫入介面。首個 provider 為世界銀行 WDI dataset 2：13 個現有對象、5 項核心指標，2015 至指定已完整結束的 UTC 曆年。這不保證該年度每項官方統計已發布；明示 null 如實保留。其他機構須實作各自 provider 和逐項核對口徑，尚未接入。

## 流程及責任邊界

```text
人工啟動 CLI / GitHub Actions (contents: read)
  → Extract：官方 HTTP API、固定系列／對象／來源、前後來源日期、雙查詢
  → Raw snapshots：原始回應 bytes + SHA-256，凍結、不覆寫
  → Transform：重用 WDI canonical transformer、轉換尺度及擬定期間
  → Validate：完整 grid、唯一性、型別、缺失、同源複核、資料契約、發布投影為空
  → Compare revisions：與最近一次已登記草稿比較（包括缺失及元資料）
  → Load DRAFT：獨立目錄／Actions artifact；機器報告與逐筆引證
  → 明確本機 register：登記為可瀏覽待覆核批次，不是正式核准
  → 人工獨立覆核：逐筆來源、期間、狀態、方法、權利及統計含義
  → 另一次經核准的正式發布 PR / commit（本 ETL 不實作 promote）
  → regenerate scope + immutable runtime + CI + 部署
  → 重整頁面採新 immutable 資源，Repository 建立新索引／快取
```

原始／待覆核／正式／示範分開。正式 published/{reported,estimate,forecast}、證據登記冊、M12、正式 CSV 及覆蓋矩陣不由 ETL 修改，也不以未覆核 WDI 填補缺值。使用 Source/Citation/Observation 契約；不由統計數值自動撰寫 Claim。人工 reviewer 必須是真實且與 editor 不同；現有契約檢查狀態、引證和日期，但無登入或持久化人員簽署服務。

## 更新方式

### GitHub Actions

1. 開啟 [Actions → WDI draft data update (ETL)](https://github.com/lok274/global-economy-explorer/actions/workflows/wdi-etl.yml)。
2. Run workflow，選 gh-pages；mode 選 adaptive（預設）或 full。last_year 留空預設上一完整 UTC 曆年，或指定例如 2025。
3. 先跑離線測試和已登記批次檢查；按 Stage 73 模式決定向世界銀行擷取範圍。工作成功才上傳 artifact `wdi-draft-<run>-<attempt>`，包括 run-log 及新候選目錄（若已登記同一內容，僅輸出 no-op 日誌）。保存 30 日；須下載需長期保留的未登記候選。
4. 下載 artifact，檢查 quality.json、changes.json、draft-review.csv、manifest.json 及原始來源。Run workflow 並不修改 Git 分支、不批准觀測、不部署。失敗不生成可用候選，查閱 Actions log 後再執行。

只有手動觸發；自動排程頻率未經使用者確認，不啟用 cron。Workflow 只授權 contents: read，不設定 GitHub 寫入權限或秘密；不允許任意 API URL 輸入。同一流程群組串行。CLI 開發者須用乾淨工作樹，避免同時 register。距上次更新時間不代表資料失效，來源更新日、擷取日及發布日分開。

### 本機（Node 22+，無 npm install）

```bash
node scripts/wdi-etl.js run --out etl-output --last-year 2025
node scripts/wdi-etl.js verify etl-output/<batch-folder>
node scripts/wdi-etl.js register etl-output/<batch-folder>
node scripts/acceptance-release.js --write
node scripts/runtime-release.js --write
npm test
```

用真實輸出目錄取代 <batch-folder>。可用下載 artifact 中的批次目錄做 verify/register，不必再次下載 API。run/verify 都不寫 data/imports；register 驗證內容與最近已登記批次，才新建獨立目錄及更新 data/wdi-batch-catalog.js。不得覆寫歷史目錄或直接修改 catalog；如果候選差異基於過舊版本，需要重新擷取。先檢查 Git diff；只提交已登記批次、catalog 及新 scope/runtime，勿提交本機 etl-output/。已登記快照保存在 Git，可回看舊版本；未登記候選只保存在本機／artifact。重新執行相同 bytes 的批次採原已驗證版本，不覆寫舊擷取時間。變更 ETL 版本時，必須保存對舊 ETL 版本的驗證實作／遷移規則；不要為了通過 CI 而重寫凍結原始或歷史草稿。

## API、可靠性及品質閘門

- [API Basic Call Structures](https://datahelpdesk.worldbank.org/knowledgebase/articles/898581-api-basic-call-structures)、[Indicator API queries](https://datahelpdesk.worldbank.org/knowledgebase/articles/898599-indicator-api-queries)、[Metadata API](https://datahelpdesk.worldbank.org/knowledgebase/articles/1886695-metadata-api-queries)。擷取來源前後元資料各 1、5 系列 ×（原始資料、指標元資料、不同分頁參數第二次查詢）= 17 個成功 HTTP 回應。原始 API 與第二次查詢須各在單頁完整返回，限制 38 年 × 13 個對象（每第二次查詢 500 列），超出須擴充分頁機制，不截斷。
- HTTPS 固定 host；拒絕重新導向；每次請求 30 秒 timeout，暫時失敗最多 3 次，1/2 秒退避；4xx（429 除外）立即停止；原始回應上限 8 MiB。全部成功並通過檢查才以暫存目錄移入目標；失敗資料不登記。不是跨網路交易式快照，來源可能同日更新，雙查詢及日期核對降低但不消除風險。
- 檢查 source=2、來源更新日一致且不倒退、API page/total、指標映射、經濟體和年份集合、完整性、有限數值、重複、明示 null、GDP 非負及失業率 0–100。擬 reported 如 API 行狀態需要額外分類則阻止；ILO 始終擬 estimate。元資料變動在 diff 標示而不是自動調整口徑。GDP 以固定尺度轉換，保留原始文字 bytes、精確 Citation。嚴格不將缺失當作零，不從另一來源或示範補數。
- 版本是包含 ETL 版本、範圍、固定 URL 與所有原始檔 SHA-256 的完整 SHA-256；batchId/sourceVersion 使用 24 hex 字元前綴，完整 snapshotVersion 保留。Manifest、summary 雜湊由 ESM catalog pin；verify 重建所有產物並逐 bytes 比對，拒絕額外檔案、符號連結或變造的 publicationStatus。舊批次的歷史版本算法保留。
- 逐筆差異比較 raw value、API 狀態與 footnote，分為 unchanged / added / removed / valueChanged / missingToValue / valueToMissing / statusOrFootnoteChanged；一列只屬主差異類別，前後狀態與附註仍保存在差異詳情。完整查詢不允許縮減歷史 grid。另列有差異之指標元資料；不是以最新擷取日當成資料修訂。
- 第二次查詢屬同一資料庫的機器驗證，不代表獨立來源驗證、人工核准或正式發布。

## 產物

| 檔案 | 意義 |
|---|---|
| manifest.json | 批次、來源版本、範圍、前序草稿、擷取時點、SHA-256、來源 URL |
| metadata/ | 原始來源前後元資料及五項指標定義 |
| 五個系列 JSON + crosscheck/ | 兩次原始官方 API 回應（保留 bytes） |
| drafts/ | 各系列自包含 canonical Source/Citation/Observation（draft） |
| summary.json | 數值、缺失和雙查詢統計、草稿檔雜湊 |
| changes.json | 與前一已登記草稿逐筆及元資料差異 |
| quality.json | 機器檢查及待人工覆核項目，approvedForFormalUse=false |
| draft-review.csv | 共用安全 CSV 契約；草稿、未覆核、非正式使用標誌 |

## 本次真實執行

2026-12-18（UTC+8）取得 WDI 資料庫更新日期 2026-12-16，批次 `WDI-CORE-921E25BD81C51A40EC453299`。13 × 5 × 11 = 715 筆，712 有值、3 null；與 WDI-CORE-001 比較 715 筆無數值、狀態或附註差異，五個指標元資料無差異。這次 ILO 第二次查詢也成功，故整批 715/715 同源機器核對吻合（原批次 572/715）。完整原始回應、契約草稿與報告登記到新目錄；不修改 WDI-CORE-001。兩批重疊，不可加總為 1430 筆不同統計。各批次正式發布仍 0。測試中使用仿製 ILO 複查輸入的合成 fixture，只存在暫存目錄，不是此真實批次。

- [新批次](../wdi-review.html?batch=WDI-CORE-921E25BD81C51A40EC453299)
- [歷史首批](../wdi-review.html?batch=WDI-CORE-001)
- [新批次表](../data/imports/wdi-core-921e25bd81c51a40ec453299/manifest.json)
- [機器檢查](../data/imports/wdi-core-921e25bd81c51a40ec453299/quality.json)
- [修訂差異](../data/imports/wdi-core-921e25bd81c51a40ec453299/changes.json)

正式發布前仍需完成 [獨立人工覆核清單](wdi-core-import.md#獨立人工覆核清單)。正式資料發布、可授權審核介面／身分驗證、排程策略及其他 provider 屬下一步；不表示已完成 100 個研究角度或正式資料覆蓋。

## 新增品質與覆核工作台

登記後可在 WDI 頁查看逐筆 A/B/C 機器品質、來源覆核、逐筆決定及本機封包。正式映射閘門和 GitHub PR 獨立核驗詳見 [Data Quality & Review Workflow](quality-review-workflow.md)。ETL 不創建人工核准、不更動原始 bytes 或正式發布分區。

治理控制台： [Data Governance & Audit Console](governance-console.md) 顯示已登記批次、擷取檢查、修訂差異及逐筆血緣。現有 acceptance-release --write 會先重建可驗證治理投影。
