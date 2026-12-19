# Stage 49 — 上游數據來源韌性與事故診斷

Stage 48 合併後的兩次已保存監控報告均顯示 11/12 固定端點通過，未能核驗 SL.UEM.TOTL.ZS；這只是觀測結果，尚未確認根本原因。Stage 49 不假定上游已恢復，也不改寫正式資料、登記新批次、發起人工覆核或自動發布。

## 探測政策

- 沿用已登記 WDI 批次及既有 ETL 的固定 URL 請求目錄／8 MiB 串流讀取上限。只按固定順序讀 source-before、5 系列數據及元資料、source-after（共 12 個角色）；不讀取使用者提供的 URL，拒絕 redirect，不攜帶憑證。
- 每個端點最多三次嘗試（包含首次）、每次最多 15 秒，整輪共 180 秒；以單調時鐘計算剩餘預算，睡眠及串流讀取亦計入。到限即停止後續探測，未探測端點不當成功。這是有界排程與取消政策，不是硬即時 SLA；Node 事件迴圈阻塞時不能保證精確毫秒。
- 只對網絡、逾時、HTTP 429／5xx 重試，固定退避 1/2 秒；合理 Retry-After（上限 5 秒）可延長等待，超限即停止該端點重試，不過早重試。其他 HTTP、無效 JSON、超限資料及 redirect 不重試。ETL 自身原有重試政策不變。
- 區分 transport 結果與 schema/version 結果。來源前後日期不一致、欠缺來源日期或系列與一致來源版本不同時，結構／來源核驗不得當成通過。較新且一致的來源仍需另行 ETL 及人工覆核，不算已更新正式資料。
- HEALTHY：全部 12 個端點取得有效 JSON、全部契約與日期一致、來源版本與已登記版本相同；DEGRADED：至少有一個有效回應但未完全達標；UNAVAILABLE：實際嘗試後沒有有效回應；UNKNOWN：沒有端點被嘗試。健康分類與原監控報告分開；原 source.availability / schema.live / freshness.upstream 檢查及非零失敗退出保留。不可將 UNKNOWN 或失敗改綠。

## 診斷與核驗

在既有可信 gh-pages Data observability 工作流程的 monitoring-output/ 中，額外輸出 source-diagnostic.json，無須修改前端、權限或觸發條件。既有 artifact（30 天保留）會包含此診斷；探測失敗仍保存報告、不自動再跑整個 CI。不在 PR 執行即時 API 探測，僅執行合成 fixture。離線模式保留舊報告「未驗證」，無即時診斷檔。

單一 UTF-8 JSON v1.0.0（128 KiB）記錄批次、已登記 manifest 物件 SHA-256、來源版本、工作流程來源（如適用）、端點角色、每次固定錯誤分類／HTTP 狀態／有界時間與退避、契約／日期、重算彙總和 canonical SHA-256。報告沒有回應內容、觀測值、完整網址、憑證、自由錯誤文字、或私人研究覆核證據；不寫入版本庫。byCode 為各類別涉及的端點數，transport 與 contract 可重疊，非互斥總數。

獨立 verify 檢查已登記批次、固定角色順序、policy、有效狀態及重試關係、版本一致性、摘要及指紋。它是**未認證的操作元資料重演**，不是回應原件重播、數碼簽署、真實性、人工覆核、SLA 或發布證明；由能改寫完整報告並重新計算 SHA-256 的一方仍可捏造痕跡。此限制是為了不保留原始 API 值及私人研究證據。

## 本機操作（Node.js 22+，無額外依賴）

在專案根目錄執行；診斷只保存於 Git 工作樹外的私人目錄或已排除的 monitoring-output/，不要提交至 GitHub 公開分支。以下 PowerShell 示例使用 Node stdout，PowerShell 7+ 才支援原生工具 UTF-8 重導；舊版本建議改用 cmd.exe 重導至已存在的資料夾。

```powershell
node scripts/wdi-source-diagnostics.js probe > C:\ResearchPrivate\source-diagnostic.json
node scripts/wdi-source-diagnostics.js verify C:\ResearchPrivate\source-diagnostic.json
node scripts/wdi-source-diagnostics.js recover C:\ResearchPrivate\source-diagnostic.json > C:\ResearchPrivate\source-diagnostic-recheck.json
```

probe / recover 為人工明確執行的唯讀即時請求，非 HEALTHY 時仍輸出診斷但退出碼非零。verify 離線檢查報告完整性（成功退出僅表示元資料重演一致，不代表來源健康）。recover 確認 prior 屬於目前已登記批次、完整重新探測 12 端點，將前後健康狀態、已恢復及仍未核實角色寫至 stderr，stdout 保存新報告；只在先前非 HEALTHY 而後次 HEALTHY 時標記恢復，不代表長期 SLA。無任何寫入研究或發布狀態。

## 驗收

故障注入涵蓋 12/12、11/12、0/12、HTTP、限流、逾時、串流掛起、總預算、錯誤 JSON/UTF-8、超限、來源版本漂移、報告重新簽算的矛盾、檔案邊界、相容舊報告及所有前端 graph 隔離。Stage 47 v21 效能及容量上限沿用；不增加瀏覽器 JavaScript。真實來源狀況不由 fixture 保證。
