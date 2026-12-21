> **Stage 74 現行監控：** 日常與手動監控保持原有完整 33 項實際檢查（含 12 個固定 WDI 即時來源端點）、警報、診斷與 30 天報告。縮減的是冗餘觸發、重跑合成 fixtures 及未使用的權限，不是實際品質或安全閘門。

## Stage 74 — Monitoring Simplification

- 每日 UTC 03:17 及 gh-pages 手動執行繼續做完整監控。gh-pages push 只在監控本身、研究資料／Schema／覆蓋矩陣、ETL、登記／發布核驗或安全程式等指定輸入變動時額外執行。52 條推送路徑選擇器縮減至 18 條（含唯一負向例外）。單純 UI、CSS、文件、runtime 或生成的 `data/acceptance-release.js` 更新不再觸發額外監控；若混合同一次推送含任一正向監控輸入，仍觸發。改動未被即時監控涵蓋時，仍經無 path filter 的 acceptance CI，完整監控最遲由下一次可用的每日／手動運行進行；GitHub 排程及路徑過濾不是即時可用性保證。
- 每次被省去的冗餘 push 監控，避免 1 次完整監控 job 及 12 個邏輯來源端點請求（無重試）；保留原每日頻率，不估算未來 push 數或實際帳單。不是把 Stage 73 ETL 暫緩策略用於監控：來源前後日、五系列原始格點及五元資料均繼續檢查，即使日期相同。
- `tests/observability.test.js` 及 `tests/source-resilience.test.js` 合成離線 fixtures 仍由每次 PR／正式 push 的無條件 acceptance CI 及本機 `npm test` 執行，不再在同一次實際監控 job 重複。實際 baseline 重建、所有檢查命令、完整資料和來源核驗、警報條件及未知狀態失敗規則不變。
- 監控 job 僅保留 `contents: read`；移除未使用的 pull-requests/issues read 與傳入腳本的 GitHub token。原有 checkout 不保留憑證、動作 pins、可信分支閘門、20 分鐘 job 上限、失敗時保存報告（30 天）及串行規則不變。
- 需要即時完整核驗時可手動執行 [Data observability and monitoring](https://github.com/lok274/global-economy-explorer/actions/workflows/data-observability.yml)；選 gh-pages。沒有新排程、服務、登入或前端依賴，不改寫正式研究數據。

> **Stage 57 更新：** 現行 `monitoring.html` 已改為 [簡易系統管理](simplified-operations.md)。下方原監察頁操作為歷史手冊；原報告與 CLI 核驗仍保留。新版每日監察保留安全／資料來源／完整性等核心檢查，不再執行重複的歷史進階政策檢查，也不自動建立 SLO 樣本。詳細執行結果以 Actions 原監察報告為準。

# Data Observability & Monitoring System

入口：`monitoring.html`（亦由主站、治理控制台和覆核工作台連入）。本功能監測而不批准資料；所有操作保持唯讀。

## 監控層與可信邊界

1. **部署基線**：`scripts/observability.js --write-baseline` 從已登記不可變批次、現有覆蓋矩陣及正式發布交易鏈重建 `data/monitoring-baseline.js`；不記錄虛構的即時回應。正常 acceptance release 已自動生成，CI 比較生成位元組。
2. **持續監控**：GitHub Actions `data-observability.yml` 於預設分支 gh-pages 每日 UTC 03:17（香港 11:17）、Stage 74 指定監控輸入的 push 和手動執行。GitHub 排程可能延後或停用；沒有成功遠端結果不得標為正常。工作流 permissions 為 contents: read，checkout 不保留憑證，沒有 push、ETL register、publication apply、issue write 或 branch 修改。只在可信 gh-pages 執行。
3. **報告及告警**：在忽略的 `monitoring-output/` 生成 report.json / summary.md，30 天 artifact、GitHub job summary 和 warning/error annotation。Critical 或 Unknown 令監控 job 失敗；Warning 不阻止發布（仍見警告），亦不修改其他驗收規則。若 runner 中斷或 preflight 失敗，可能沒有 artifact；應由工作流失敗/逾時作為監控失聯信號。GitHub 通知按使用者設定，不保證電郵或推送。
4. **公開 UI**：直接讀取公開 GitHub Actions runs API 的至多 30 次記錄；不帶憑證，超時／配額／403／無紀錄為未驗證。詳細報告請按執行紀錄到 Actions artifact，下載解壓後匯入 report.json。本機解析嚴格限定結構、大小及版本；不存檔、不上傳、拒絕無效輸入，顯示「未核驗匯入」，不能冒充 GitHub 發出證明。Actions API 只查執行結果，不查證 artifact 內容，亦不能顯示真正即時的每項 probe 數值。報告和基線不合併，沒有自動發佈歷史報告。
5. **Incident management**：告警 ID 為規則穩定識別 MON:<rule>；可搜尋或預填 GitHub Issue 供維護者實際提交，無自動建立/關閉。每次結果獨立，沒有中央已確認、已指派、已解決狀態；用 GitHub Issues 記錄歸屬、影響、根因、處理及結案證明。

## 規則與 SLO

| 範圍 | 方法／預設目標 |
| --- | --- |
| Pipeline | 本地重建 baseline、治理投影、版本化 runtime、Evidence schema；實際 workflow history 與 36 小時完成間隔提示（並非 uptime） |
| Freshness | 最新快照擷取後 90 日提示；比較來源資料庫 lastupdated 與凍結批次；來源新版本是人工 ETL 待辦，不自動匯入 |
| Availability | 固定 WDI source-before/source-after、5 個元資料及 5 個完整格點資料 URL：最多三次嘗試、15 秒超時、8 MiB 上限；解析成功與結構通過分開 |
| Schema drift | 即時原始資料必要欄位、ID、日期、分頁、唯一完整格點、有限或 null 數值及 raw 欄位；來源版本變動期間不可假定一致。相容新增字段不視為破壞性漂移 |
| Quality | 完整格點 100%，有值比例 ≥99%，第二次同源複查 100%；null 明示缺失；不推定正式／正確 |
| Statistics | 最新年度，且同一 economy/series、相鄰年度及至少 5 個歷史變動。GDP current USD 使用 log ratios（須正值），其餘 4 個百分比系列使用百分點。偏離歷史變動中位數 > max(6 × 1.4826 × MAD, 5 pp 或 ln(1.5)) 才告警。僅啟發式；未覆核資料、修訂、危機、匯率等均可造成訊號；不是錯誤判定。 |
| Coverage | 固定 coverage-anchor.json 的鍵與狀態；若刪除／降級為 fail，適用性差異 warn；啟發式 overview/prototype/evidence_pending 不是人工覆核，基線非承諾 100% 完成。此階段與固定初始基線比較，不自動追蹤後續改善後的每次最高點。更新錨點須獨立明確決策、記錄原因，修改固定 digest 與政策版本並覆核。 |
| Citation | 每個已登記快照重建契約及逐筆引證連接、M12 檢索測試、正式證據契約/交易鏈；不對全部外部連結做 HTTP 可用性探測。歷史快照逐筆分別計數，非跨版本去重的觀測數。 |
| Publication | 正式 ledger replay、正式分區與生成檔比對、在 Actions 使用現有核驗器核實相關遠端授權證據；無交易時不是已核准。 |
| Alerts | pass / warn / fail / unknown / na；未測或不適用不能計作通過。SLO 只是預設營運目標，並非統計官方承諾或歷史 SLA 履約率。 |

監控只檢查目前接入的 WDI provider 與本地研究矩陣；未接入的 IMF、OECD 等來源不偽裝成已監控。API probes 不保存原始回應、不匯入新數值、不改寫已發布資料。

## 操作

正常生成與驗收：
```sh
node scripts/acceptance-release.js --write
node scripts/runtime-release.js --write
npm test
```

獨立驗證 baseline：`node scripts/observability.js --verify-baseline`。

實際監控：`node scripts/observability.js --run`（需要 World Bank API；本機無可信 GitHub workflow 身份，授權狀態未核驗）。離線：`node scripts/observability.js --run --offline`，明示未驗證項目，預期 nonzero exit；不以測試 fixture 冒充官方探測。每次需先保存或移走舊 monitoring-output/，腳本拒絕覆寫舊報告。初始化覆蓋錨點命令 `--init-anchor` 只接受不存在的檔案，不在日常生成內，不允許無記錄更新錨點。

Actions 若因官方來源或結構不符失敗，前往該次 summary、下載 artifact；核實範圍後開 Issue，按既有 ETL 或人工覆核、發布流程處理。異常訊號不得自行修改或掩蓋數值。
