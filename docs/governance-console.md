> **現行政策更新：** 獨立真人／AI 覆核、登記及授權流程已退役。下方歷史流程不再適用；現行使用唯讀機器品質核驗，正式發布暫停。參閱 machine-quality-publication.md。

# Data Governance & Audit Console（資料治理及審計管理控制台）

版本政策 `governance-console-1`。[治理總覽](https://lok274.github.io/global-economy-explorer/governance.html?archive=1) 是唯讀封存入口，須保留 `?archive=1`。網頁不讀取 GitHub token，亦不提供寫入或發布權限。

## Stage 191 讀取方式

總覽只載入治理摘要，顯示批次資料、重播核對過的交易總數及最近六件事件。交易總數與事件數不同，一筆交易可有多個事件。摘要只用於治理頁，其他頁面的正式發布資料維持原狀。

開啟「正式發布與回滾」或「審計紀錄」才讀取完整歷史。同一頁內兩者共用一次讀取，直接開啟 `governance.html?archive=1#publication` 或 `governance.html?archive=1#audit` 亦適用。系統先核對網頁指定的檔案 SHA-256，再比對摘要記錄的完整內容指紋及總覽欄位。未通過時不顯示或匯出歷史，可重新載入頁面，亦可返回總覽。選取個別版本時再核對其明細。

佇列和血緣頁需要指標對照，開啟時才載入與研究頁共用的完整發布狀態及對照資料，再核對版本及批次。舊版四項資料連結繼續沿用原來的讀取方式。

效能檢查仍將完整歷史及指標對照計入可達資源，原有容量上限不變。首次載入量仍會受批次、封包及近期事件內容影響。

## 八個功能頁面

| 頁面 | 資料／操作 |
| --- | --- |
| 治理總覽 | 最新批次 A/B/C、同源複查、正式分區、待核准映射、批次和存證事件 |
| 來源與批次 | 已登記 WDI 快照、來源版本、擷取時間、參考期、manifest hash、更新工作流 |
| 人工覆核佇列 | 按批次／經濟體／系列／年／品質／決定／異常搜尋，分頁；本機草稿、已提交封包、歷史／現行正式狀態分開 |
| 資料血緣 | 逐筆 Observation → Citation → Source → 相應原始 API JSON + hashes、精確期間和方法、原始及標準值、發布／移除歷史、精確覆核深層連結 |
| 正式發布與回滾 | 目前 Release ID、正式數量、snapshot hash；歷史版本、前一版本／回滾目標、修訂前後值、批准帳戶及 GitHub PR 證明、比較映射，連接唯讀發布準備工作流 |
| 修訂差異 | 按批次驗證 ETL changes.json SHA-256；查看新增、移除、數值、缺失變更及狀態／附註差異，歷史正式修訂另查發布紀錄 |
| 審計紀錄 | 原始快照擷取、已登記封包最後事件時間、封存 PR 批准／授權、正式交易；種類、證據層級、文字搜尋、分頁、非正式統計的 JSON 匯出 |
| 異常管理與政策 | 原始缺失、未完成同源複查、待核准映射、已提交封包決定衝突、待修正／撤回／過時；連接精確篩選的佇列、現有覆核及 ETL；政策界線 |

## 資料來源、信任界線及聚合規則

- `scripts/governance-index.js` 透過既有 ETL verifier、staging repository、quality policy、packet validator 及 publication ledger replay 生成確定性投影；不新增真實資料或核准。每次構建仍須符合資料契約，對照 active publication state；不直接相信硬編碼計數或單獨 summary。
- `data/governance-index.js` 只保存唯讀摘要、已登記封包的非敏感決定及 SHA-256、正式版本索引和治理事件。**不包含完整覆核 packetBase64、人工證據備註或原始觀測數值**。新舊快照可能含相同年份的格點，不能相加當作獨立真實觀測。
- `data/governance/releases/<id>-<digest>.json` 為按交易生成的不可變明細（首次真實交易後才出現）；每個明細有個別 SHA-256，在使用者選取版本時讀取並驗證。原始 ETL 差異同樣逐批驗證，不把 raw CSV 當成正式匯出。
- 主站和 WDI 工作台只有連結，不載入 console index；第三個內容指紋 runtime graph 獨立發布。控制台總覽不載入 staging；打開佇列／血緣才懶載入既有 staging provider、重新驗證原始快照。只快取當前一個批次，切換及顯式重新驗證可重載；其他分頁的本機覆核 key 變更時重新載入。
- 讀取既有覆核工作台相同的 localStorage key；只經 inspectReviewPacket 結構檢查。**不修改、不清除、不上傳**，不提供樹狀歷史覆核自動合併或新的核准功能。已登記封包仍是未核驗身分的提交，並不自動成為候選／正式資料。多封包決定衝突顯示異常，不自行裁定優先級。
- 審計事件的擷取日期、封包最後事件時間、PR 批准和授權時間與實際網站部署時間不同；回滾保留歷史。
- GitHub 當前帳戶權限、未合併 PR、未保存草稿、即時工作流／失敗狀態不在靜態投影範圍。使用 GitHub 工作流和既有獨立實際批准機制驗證；CI 不等於分支保護。現行網站公開，已提交封包及正式紀錄本身亦為公開 repo 資料，勿寫秘密或個人敏感資料。
- 90 日「擷取檢查」是可更改的營運提示門檻（`governance/model.js`），不是 WDI 官方更新週期、統計過期規則、或自動發布條件。每項異常為獨立維度，可能重疊。已登記批次的新／舊資料皆保留。
- Console 不會自行發布、回滾、修正、刪除或批准。真正操作仍透過現有工作台及可信 GitHub PR／授權／本機 apply，並由管理者部署。無真實交易時顯示空狀態，不能將合成測試當作發布紀錄。

## 更新及驗證

沿用既有 ETL register、發布 apply、回滾 apply 後的操作：

```sh
node scripts/partition-inventory.js --write
node scripts/acceptance-release.js --write
node scripts/runtime-release.js --write
npm test
```

`acceptance-release.js --write` 先重建治理投影，再產生整體驗收版本識別。因此任何原始批次、已提交封包或正式 ledger 變更均需重生投影及 runtime。單獨檢查：`node scripts/governance-index.js`，單獨重生：`node scripts/governance-index.js --write`。CI 會逐字比對本地重建的摘要及明細；檢查主／待覆核／控制台三個內容指紋版本，拒絕正式或教學資料洩入控制台依賴圖。投影摘要上限 8 MiB；個別明細上限 8 MiB，達到上限須分區，不能靜默省略。

Review-only PR（只新增一個 review-submissions JSON）必須保持原有獨立批准規則：CI 驗證真正新增的封包，但比較已部署治理投影時不納入該未合併封包。其他 PR／正式分支驗證不得忽略已提交資料。不可為滿足投影而在 review-only PR 加入其他程式／發布檔案。

操作文件： [ETL](etl-pipeline.md) · [人工覆核](quality-review-workflow.md) · [正式發布與回滾](publication-pipeline.md)。

## 限制與後續擴展

首版只有已登記 WDI 核心統計；其他來源及正式 Claim 仍依未來治理政策擴展。沒有中央資料庫、具身分驗證的後台、即時 PR 監察、任務指派、例外豁免、寫入或推播。現有證據是一個經版本化的只讀控制視圖，而非完整企業級審計系統。
