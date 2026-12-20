# Stage 63 — Research Content Expansion & Source Qualification

本階段只擴展機器核驗範圍，**不安裝或發布研究資料**。基線為 Stage 62 已合併的 gh-pages commit `0e7bf26f08b81475a57d5bbd3005e98d47634bdb`。保留既有五筆 reference-only、Stage 61 的原始政策及完整參考交易歷史。正式 reported / estimate / forecast、M12、比較、排名、聚合、CSV 及研究主張不變。

## 固定範圍與資格

2024 年、13 個已登記經濟體 × 5 個 World Development Indicators（dataset 2）：名目 GDP（NY.GDP.MKTP.CD）、實質 GDP 年增長率（NY.GDP.MKTP.KD.ZG）、消費物價通脹（FP.CPI.TOTL.ZG）、服務業增加值佔 GDP（NV.SRV.TOTL.ZS）、失業率（SL.UEM.TOTL.ZS）。包含現有五筆及六十筆擴展候選；不接受自行指定國家、任意遠端網址、年份、規則或資格判定。

1. 重播完整 Stage 57 私有 acquisition 與 Stage 58 機器資格報告，並重建已登記原始、第二擷取、引證、轉換及兩個正式交易鏈。
2. 固定 21 個 HTTPS GET，包含前後來源版本 anchor、5 組含 footnote 的多經濟體觀測查詢、5 組維度查詢、5 組系列元資料，以及國家元資料、資料條款、授權條款和統計期間指引。沿用 Stage 57 的時限、重試、回應／總大小及匿名、禁止重導向限制。每指標必須各有恰好 13 個唯一且符合預期的經濟體，來源、系列、年份與數值精確核對；重複、缺漏、額外維度、版本不符及不完整回應皆封鎖。維度端點只佐證數值，不提供實績狀態。參考 [基本 API 查詢](https://datahelpdesk.worldbank.org/knowledgebase/articles/898581-api-basic-call-structures) 和 [期間指引](https://datahelpdesk.worldbank.org/knowledgebase/articles/201203-are-all-wdi-series-on-a-calendar-year-reporting-pe)。
3. 比對已註冊的完整系列 metadata、授權文件及國家 metadata digest；只認定授權聲明、歸屬與方法背景，並保留限制欄 digest。授權聲明不代表允許所有第三方數據再分發，也不是新增發布政策。原始狀態空白仍是 source-published-status-unspecified，不能映射至 reported、estimate 或 forecast。
4. 只沿用已登記 GDP 五筆的精確期間規則。其他系列不能借用 GDP 期間；EUU 的成員及重疊範圍須另證；沒有 SpecialNotes 或僅有一般年份／國家概述，不是精確期間證明。將現有參考資料與待擴展資料分開，按系列政策、缺失來源、逐筆期間、合成範圍、非空白／缺失狀態的問題建立私人工作清單。所有新 reference 及正式資格固定為 false。

封裝包含原始 captures、計劃及完整逐筆報告；計劃鎖定來源、manifest、註冊機器報告、現行 reference release/ledger 與 legacy ledger，狀態改變後須重新準備。離線核驗從原始 bytes 重新建構完整報告並逐項雜湊，不信任輸入判定。重播不是對歷史 HTTPS 原始來源的密碼學認證，也不表示資料不會修訂。

## 操作（Node 22+）

```sh
node scripts/wdi-publication.js engine-acquire all /absolute/private/acquisition.json
node scripts/publication/expansion-qualification.js --plan
node scripts/publication/expansion-qualification.js --acquire /absolute/private/acquisition.json /absolute/private/expansion.json
node scripts/publication/expansion-qualification.js --verify /absolute/private/expansion.json
node tests/expansion-qualification.test.js
npm test
```

可使用同一凍結來源的現有完整 acquisition，pilot acquisition 不夠。路徑必須為 checkout 之外的新絕對 JSON 檔案，禁止以 symlink 或覆寫方式輸出，0600 且有大小上限。詳細清單只在私人 JSON；CLI 除公開計劃外只輸出總數、缺口分類和 digest。無 API key、真人或 AI 獨立覆核、網頁 JS、新排程、發布命令或 Git 寫入。CI 僅執行人工構造的 fixture，不擷取資料或上傳證據。

## 實際來源核驗結果（2026-12-20）

本機重播既有完整 Stage 57 原件後，21/21 位址成功回應，65/65 凍結記錄與新觀測及維度回應吻合；65/65 原始狀態空白，65/65 系列來源授權及歸屬背景吻合。5 筆已有參考資料，60 筆新增候選（8 GDP + 52 其他系列）；5 筆仍有既有精確期間、7 筆 GDP 期間未解、1 筆 GDP EU 合成範圍未解、52 筆其他系列未在原期間規則內。60 筆待擴展全數仍封鎖；合成範圍 5 筆，其餘逐筆期間 55 筆，另 52 筆需新增系列專屬政策。新增參考及正式發布資格皆為 0。此為當次實測結果，不是持續有效的授權或對未來來源版本的承諾。原始資料、私人封裝及逐筆清單均不進 GitHub。

下一階段：先從具有官方精確統計期間、無額外源權限制的系列／經濟體建立機器規則；新增版本化政策和歷史分流，不重寫首筆參考交易，再準備另一個可核驗的候選發布。
