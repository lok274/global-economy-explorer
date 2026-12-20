# Stage 61 — Reference Data Activation & Publication Pipeline

此階段只啟用已登記的 2.0.0 契約及參考資料發布程式，在獨立 PR 中建立空白參考交易鏈。沒有安裝任何候選資料。舊版 v1 schema、validator、交易鏈、比較、CSV、研究主張、M12 檢索及網站主程式仍保持歷史相容；v1 已 deprecated，但可重播。舊 evidence-version-router.js 為 v1 專用歷史讀取器；evidence-active-router.js 是新 Node 版本分流器。

## 窄範圍授權政策
只接受既有凍結批次、dataset 2、NY.GDP.MKTP.CD、2024、準確的 13 個登記 ID、Stage 59 原始證據包及報告 SHA、Stage 58 授權文件及完整 GDP 元資料擷取 SHA。世界銀行 GDP 指標明示 CC BY-4.0（https://data.worldbank.org/indicator/NY.GDP.MKTP.CD），保留其原始供應者歸屬及 https://datacatalog.worldbank.org/public-licenses#cc-by 授權連結；世界銀行資料使用條款 https://www.worldbank.org/ext/en/legal/terms-conditions/datasets 。元資料的限制欄為 GDP 統計方法限制，而非另列的 GDP 再分發禁令。這是專屬的機器執行政策，不是任何第三方資料通用法律批准；新版本、其他系列、條款變化或出現額外限制須重新登記，不能沿用此規則。不得複製商標或完整原始證據包。

13 筆均維持 source_published（空白原始 obs_status；非實績），只有 IDN、IND、JPN、SGP、ZAF 有精確統計期間證據。IND 保留財政年度。其餘八筆不得被選入，包括 EUU 合成範圍未解。政策鎖定完整報告的逐筆摘要及證據雜湊，不包含原始數值或擷取原件；重播重新從已登記資料生成數值，私有候選重新驗證原始擷取。歷史重播不是重新向來源驗證起源。

## 本機操作

    node scripts/wdi-publication.js engine-reference-audit
    node scripts/wdi-publication.js engine-reference-prepare /absolute/private/source-proof.json BASE_SHA YYYY-MM-DD /absolute/private/reference.json
    node scripts/wdi-publication.js engine-reference-verify /absolute/private/reference.json
    node scripts/wdi-publication.js engine-reference-rollback GENESIS BASE_SHA YYYY-MM-DD /absolute/private/rollback.json
    node scripts/wdi-publication.js verify
    node scripts/wdi-publication.js verify-chain PRIOR_SHA

候選不可覆寫；必須位於 checkout 以外。發布候選包含機器核驗證據包，不能上傳或提交。回滾亦只建立私人候選；傳入歷史 REF ID 可恢復舊快照。現有兩個正式投影檔不可由這些命令改寫。實際安裝/部署須另開工作階段；本階段沒有自動安裝或排程。GitHub CI 只核驗已提交的兩個參考投影檔、歷史及 prior base，不需要真人或 AI 覆核、API key 或網絡資料擷取。正式數據不進入主圖表、比較、排名、加總、CSV 或研究主張。
