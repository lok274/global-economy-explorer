# Data Contract Lifecycle & Schema Evolution Management（架構重構第十六步）

## 操作入口

主站、治理、監控、安全、血緣及元資料目錄連至 `contracts.html`。這是公開唯讀管理控制台，不是登入後的管理權限系統。四個功能為契約登記與歷史、Schema 相容性檢查、消費者影響範圍、生命週期規則。下載的是 Schema／本機診斷 JSON，不是正式統計資料。

現有 Evidence Bundle v1.0.0（Source、Citation、Claim、Observation）為第一個管理對象，直接複製現行 `schemas/evidence-bundle.schema.json` 成為不可變封存檔。沒有額外真實資料、批准或遷移。8 個現有程式定義契約／投影列出權威檔案和消費者，**僅作依賴索引**；尚未具獨立可比較的 JSON Schema 版本。各自原有驗證仍然有效。

## 版本紀錄及信任邊界

- `schemas/contracts/registry.json` 是版本描述及追加式 lifecycle events 的權威索引。每個版本須有嚴格 SemVer、前一版本、封存路徑、Schema 和驗證器 SHA-256、變更理由、遷移、回復及消費者計劃。fingerprint 是完整性檢查，不是數碼簽章、外部機構核驗或授權。
- `schemas/contracts/evidence-bundle/<version>.schema.json` 是歷史結構快照，不能覆寫或刪除。現行 canonical schema 仍由原有 `data/evidence-contracts.js` 生成。
- `data/contract-index.js` 由 registry 與封存檔確定性生成，包含版本及歷史、結構診斷、依賴；不包含 observation 值、私人資料或 reviewer 資料。版本化 ESM 及公開安全完整性清單保護部署的一致性。
- 現行 Schema 必須 byte-match canonical schema，現行驗證器檔指紋須一致；現行 Schema export 測試同時檢查 canonical JS/schema 對齊。這個 guard 不會自動感知所有間接依賴的語意，故必須跑既有消費者測試並人工評估語意。
- GitHub PR 是審查渠道。registry 的 reference 只是一個變更理由／PR 追溯文字，不宣稱實際已批准或核驗 reviewer；CI 是機器檢查，分支保護與 required review 沒有被設定或驗證。正式 evidence publication/ETL/review 全部保留原先獨立授權。

## 相容性規則

| 結果 | 方向與解讀 |
| --- | --- |
| Backward | 新讀者對舊寫者的資料格式；增加必要欄位、縮窄型別／範圍等可破壞 |
| Forward | 舊讀者對新寫者的資料格式；封閉物件增加即使只是選填欄位、增加 enum 值也可破壞 |
| Major | 任何一方向結構不相容，最低要求 major 版本 |
| Minor / Patch | 雙向可接受的結構變更最低 minor；只改註解／結構等價最低 patch。即使機器判定相容也須評估語意。 |
| Unknown | 不支援關鍵字、未知 pattern/format 關係、遞迴或遠端引用一律拒絕或封鎖，先擴充及覆核規則 |

比較器為保守的、無外部依賴的 JSON Schema 2020-12 **有限子集政策診斷**，非通用 JSON Schema 證明器。只接受現行使用的封閉物件、必要欄位、局部 #/$defs 引用、nullable unions、string const/enum、type、基本長度/數值界限、array items/uniqueItems 及現行 format/pattern；不執行候選 regex，無法判斷的新約束拒絕。結構診斷有可能保守地把相互約束的欄位列為風險；不得視作完整驗證。每個具名證據類型也獨立比較。限制 256 KiB、深度和節點數、無遠端解析。

所有 evidence record 和 bundle 均有必要的 `schemaVersion` const。比較器排除這個 version discriminator 的版本替換來診斷 payload，另外明示 **wire incompatible**：任何新版本均須實際加入版本分流讀取、重新驗證交叉記錄/來源權利/發布規則及舊資料。結構無變不代表指標單位、價格基礎、資料模式、歷史口徑或跨紀錄規則不變。

## 未來新版本操作（不自動發布）

1. 從現行版本複製到新的、唯一的 SemVer 封存路徑；只在候選 Schema 改動必要的 `schemaVersion` 常量及欄位。先不要改 canonical schema、驗證器、正式資料或既有封存。
2. 以 UI 選擇基線和本機 JSON，或 CLI 執行（例如）：

   ```sh
   node scripts/contract-lifecycle.js --compare 1.0.0 2.0.0 /path/to/candidate.json
   ```

   不合政策 CLI 非零退出，瀏覽器報告不會提交；內容只供本機診斷。下載／提供候選時不要放入私人材料。
3. 在 GitHub PR 新增封存檔、registry version 與 `{"version":"2.0.0","to":"draft","reference":"具體變更追溯及候選理由（至少 15 字元）"}`。descriptor 依 registry 既有欄位填寫，`previousVersion` 指向當前 active，`schemaSha256` 由原始候選文件計算，`validatorSha256` 為計劃中驗證器最終 bytes 指紋。描述遷移、回滾、每個消費者測試計劃；無法清楚決定版本及驗證器時不要登記。本 project 初次版本登記為既有 baseline，未製造 draft approval。
4. 候選須有前一已提交的 Draft；不得同一 PR 新增並啟用。另一 PR 以實際版本路由、原有資料/交易歷史重播、舊版及新版測試、統計語意及遷移操作證據作為實作；在 registry 追加原現行版本 deprecated 及候選 active 事件，canonical export 和實際 validator 指紋須吻合候選。維持恰好一個 active 版本；不得修改/刪除 registry 既有版本或事件。這只是結構 gate，沒有自動 migration runner 或歷史多版本執行 adapter；要切換時必須另行實作及驗證。若候選有新改動，需要新版本，而不是覆寫原 draft；可追加 withdrawn。
5. Deprecated 到 Retired 只有在另一 PR 且確認所有使用者、歷史重播、版本路由及回復證據均保全才可執行。Retired 仍保留封存及歷史。回滾以受審查的新版本／部署回復策略實作，**不能倒寫 lifecycle history、發布 ledger 或原始資料**。舊 schema archive 不等於舊 validator 已可執行；需在資料遷移 PR 另行提供及測試。

## 指令與驗收

```sh
node scripts/contract-lifecycle.js --verify
node tests/contract-lifecycle.test.js
node scripts/acceptance-release.js --write
node scripts/runtime-release.js --write
npm test
```

`--write` 僅重建 derived index，不會更新 registry、封存、現行 schema 或驗證器。CI 在 PR/push 對 prior SHA 驗證歷史前綴及每份已封存 Schema；安裝初版時要求與 prior canonical schema/validator 完全一致。既有安全 history gate 亦將版本封存視作不可變。每日監控的 schema.lifecycle 是唯讀檢查，不新增排程，不自動發布、提交或產生批准。實際正式資料、WDI 原始回應及教學內容都不因本功能而改變。
