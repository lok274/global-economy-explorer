# Data Migration & Multi-Version Compatibility Engine（架構重構第十七步）

## 範圍與信任邊界

- 新入口 `migration.html` 由主站、契約、治理、監控、安全、血緣及元資料連結。只讀檢查本機 UTF-8 JSON（4 MiB 上限），可下載不含原始數值、ID 或引用內容的檢查報告。資料只在瀏覽器記憶體處理；不保存、不上傳、不發布。
- `data/evidence-version-router.js` 是實際 Evidence Bundle 版本分流入口，封閉、明確、程式定義且不可由使用者輸入設定。讀取、WDI staging、品質覆核、ETL、比較 repository 和 publication pipeline 改由此入口分流；目前只讀已登記 **1.0.0**，不改寫資料。原權威 `data/evidence-contracts.js`、canonical/archived schema 及 registry bytes 全不變。混合 record tag 由原 validator 封鎖；未知 version 由 router 封鎖。既有 Source/Citation/Claim/Observation、統計比較與發布的原檢查並未變更。
- `migration/engine.js` 是純 ESM 受控引擎，接受程式碼定義的 version-specific validator、semantic projection 和 adapter 邊。找唯一最短可用路徑，拒絕不支援、混合、歧義或超限；逐步以 source/target 驗證及完整語意深度等價檢查，保留不可變 input 和每步 SHA-256。語意比較使用已知 version projection，包括 ID、來源、引用、數值、缺失、零值、模式、時間、單位、權利、覆核及全部其餘內容。SHA-256 是確定性內容指紋，不是數碼簽章或審批。
- `migration/demo.js` 示範真正的雙向結構變動：Source.language ↔ sourceLanguage、Observation.qualityNotes ↔ qualityAnnotations（合成重大版本 2.0.0）；封包及每筆 record tag 必須完全一致。新版先依專用改名／tag 規則轉回 v1 並執行完整 v1 驗證，未知欄位、並存舊新欄位、缺失、混合 tag、斷裂引用或出版狀態不符皆拒絕。這不是已登記的 v2 schema 或獨立通用 validator；只在演練 namespace 中使用，不匯入正式 runtime。
- 演練採內建合成 draft Source、Citation、Claim 和 4 個 Observation（reported、estimate、forecast，含合法 0、負值、null）；與既有正式統計、候選資料、實際 WDI 及發布交易鏈隔離。演練引擎功能已落實，但沒有真實新 schema 要遷移，暫時不提供任意真實資料遷移、重寫正式檔、即時資料庫交易或任意使用者 JSON Patch。

## 本機操作

```sh
node scripts/evidence-migration.js --verify
node scripts/evidence-migration.js --inspect /path/to/bundle.json
node scripts/evidence-migration.js --dry-run upgrade
node scripts/evidence-migration.js --dry-run downgrade
node scripts/evidence-migration.js --dry-run identity
node scripts/evidence-migration.js --dry-run mixed-version
node scripts/evidence-migration.js --dry-run broken-reference
```

檢查與 dry-run 失敗為非零退出；只輸出診斷／報告，不寫檔。CLI 可輸入任意本機 JSON **只讀檢查**；只有目前正式讀者可驗證，合成 v2 不可輸入正式通道。檢查使用當前 catalog/validator，通過不等於已發布，更不等於原始事實已重新查核。UI 及 CLI 使用相同 bounded JSON 解析、語意驗證及 SHA-256 實作；環境無 Web Crypto 時拒絕產生 unverifiable report（localhost/HTTPS 或 Node 22+）。JSON 先以 JavaScript JSON.parse 驗證語法，再拒絕重複 key（包括 Unicode escape 同名鍵）及超限內容；原 bytes hash 與 canonical semantic hash 分開；數值 -0 在 JSON canonical 形式等於 0，原 bytes hash 仍可區分。

## 隔離演練執行／復原

```sh
node scripts/evidence-migration.js --execute-demo upgrade ../migration-lab-run
node scripts/evidence-migration.js --restore-demo ../migration-lab-run ../migration-lab-restore
```

輸出路徑必須位於本 repo 外，父目錄已存在，目標目錄必須全新；不允許覆蓋、跟隨檔案 symlink 或寫入專案。CLI 只接受 upgrade / downgrade 內建演練；沒有任意輸入或真實寫入命令。建立新目錄（POSIX 權限 0700／0600；Windows ACL 由操作者管理），輸出：

- original.json：轉換前 exact bytes；
- candidate.json：經過每步驗證的候選；
- report.json：語意、步驟、分區計數、canonical 指紋及檢查結果；
- manifest.json：前三項 exact bytes 的 SHA-256/大小；
- READY：manifest bytes 的指紋，最後寫入；缺失或寫入中斷不能當作完整封包。

復原要求原封包境內所有文件集合完全一致，不接受 symlink／額外文件；**重新執行內建演練**並比較所有文件 bytes 而非只信任自己聲稱的 digest，任一差異停止。原目錄完全不改動；在另一全新位於 repo 外的目錄輸出 restored-original.json、restore-report.json、READY。即使已驗證演練，也不代表真實經濟資料可回滾、舊版正式執行器已獨立封存或資料已經實際遷移。真實 rollback 仍須保存原始資料及 ledger，以原審查及發布流程處理。

## 未來真實版本接入要求

1. 先依 [第十六步契約管理](contract-lifecycle.md) 另一次 PR 加入 registered draft 與 immutable schema、validator bytes SHA-256，不在同次新增並 active。
2. 真實 validator 專屬版本必須具備實際可執行、固定依賴與語意測試；本階段 v1 仍依現有 canonical validator 及目錄，未建立未來版本歷史依賴快照。新增 code-owned reader/adapter；不載入遠端、不解析使用者函數、不自動信任候選 schema。
3. 在受控外部位置遷移預演；完整測試舊讀者、新讀者、實際資料原始 bytes、語意、權利與發布兼容性、既有 ledger replay 及各 consumer；凡無可保證等價的統計變更須專屬審查，不能通過本階段的等價遷移閘門。
4. 確認遷移方案、精確 bytes 指紋及復原步驟，另獲授權發布，追加 registry lifecycle／正式 ledger 交易；不得改寫原始快照、已發布 runtime、現有 registry 事件、覆核封包及資料版本歷史。未設定或驗證 GitHub 分支保護／reviewer 身分。
5. 新版啟用前，active/deprecated 版本必須與實際可執行 reader 清單相符；retired/draft/withdrawn 不會自動可讀。此 repo 的正式寫入尚未支援新版，舊 v1 ledger 仍由既有正式 pipeline 管理。所有將來真實遷移適用權限和人工發布門檻維持原規則。

## CI、監控、安全

`node scripts/evidence-migration.js --verify` 核對版本 registry/validator/現行 canonical schema 與 executable reader 清單、正反演練及禁止測試版本流入真實 reader。測試套件另覆蓋錯誤拒絕、資料語意、CLI 隔離復原、篡改、模擬 DOM 操作。由原 CI、acceptance scope 及版本化 ESM 建置；不新增排程，原每日監控僅執行唯讀 verify。安全 preflight 增加入站 CSP/公開分類與 migration local artifact 排除，主站和原工作台不得載入合成遷移模組。

```sh
node scripts/evidence-migration.js --verify
node tests/evidence-migration.test.js
node scripts/acceptance-release.js --write
node scripts/runtime-release.js --write
npm test
```
