# Stage 64　精確統計期間與多指標參考資料政策

在 Stage 63 的 2024 年 65 筆觀測上重播原始證據，判斷哪些新增資料可以進入私人預覽。原有五筆名目 GDP 仍按 `reference-publication-1` 驗證。新政策 `reference-publication-2` 只處理下一批候選，沒有變更正式發布契約或寫入交易。

## 按指標確定期間

| WDI 指標 | 期間證據 | 本次新增期間 | 私人預覽新增 |
| --- | --- | ---: | ---: |
| 名目 GDP | 沿用已發布交易，重驗國民帳註記 | 0 | 0 |
| 實質 GDP 年增長率 | 該系列的國民帳分類及逐國統計期間 | 5 | 5 |
| 服務業增加值佔 GDP | 該系列的國民帳分類及逐國統計期間 | 5 | 5 |
| ILO 模型失業率 | 印度該系列的專屬曆年註記 | 1 | 0 |
| 消費物價通脹率 | 缺乏符合規則的逐筆期間 | 0 | 0 |

- [增長率](https://databank.worldbank.org/metadataglossary/world-development-indicators/series/NY.GDP.MKTP.KD.ZG)與[服務業佔比](https://databank.worldbank.org/metadataglossary/world-development-indicators/series/NV.SRV.TOTL.ZS)各自核對系列分類、來源歸屬、限制欄、計量單位、完整國家與系列元資料回應及國別註記。按[世界銀行統計期間指引](https://datahelpdesk.worldbank.org/knowledgebase/articles/201203-are-all-wdi-series-on-a-calendar-year-reporting-pe)逐行核對原觀測及引證的起訖日。印尼、日本、新加坡及南非為 2024 年曆年。印度國民帳為 2024-04-01 至 2025-03-31。百分比保留原值，不套用名目 GDP 的美元換算。
- [印度失業率的專屬元資料](https://api.worldbank.org/v2/sources/2/country/ind/series/SL.UEM.TOTL.ZS/metadata?format=json)有獨立的 Country-Series 註記，模型系列採用 2024 年曆年。程式核對固定 13 個經濟體聯合查詢中的 `IND~SL.UEM.TOTL.ZS` 欄位。模型資料及消費物價資料仍有第三方使用條款待核實。兩者均不進入候選預覽。
- 年度頻率、資料覆蓋年份、另一系列的期間或原始狀態空白均不能單獨作為期間證據。歐盟合成資料須另有成員及重疊範圍證明。空白狀態保持未標明，不改列實績、估計或預測。

## 本機重播（Node 22 或以上）

使用[完整 Stage 63 封裝](stage63-research-expansion.md)。如需重新擷取，先執行該文件的完整 Stage 57 擷取及 Stage 63 擴展指令。以下路徑須位於專案之外。

```sh
node scripts/publication/series-policy.js --prepare /absolute/private/expansion.json /absolute/private/series-preview.json
node scripts/publication/series-policy.js --verify /absolute/private/series-preview.json
node tests/series-policy.test.js
npm test
```

`--prepare` 以 0600 建立全新私人 JSON。禁止覆寫、符號連結及超過 32 MiB。只在終端顯示統計與摘要雜湊。完整證據、逐筆判斷和預覽留在本機。不得上載至 GitHub、Pages、工作流程或公開檔案庫。兩個命令均離線執行，不接受自訂網址、資格判定、規則或資料列選擇。

1. 重新核對完整擷取、兩次原始觀測、維度、註腳、引證、來源版本、統計期間文件及現行發布紀錄。政策鎖定機器稽核、權利鍵、日期、元資料及兩條交易鏈。來源、登記表或歷史變更時，須重新評估政策版本。
2. 只讓符合各自規則且品質為 A 的 10 筆完整群組建立私人預覽。新資料保留系列、單位、精確期間、出處、歸屬、授權背景和使用限制。缺列、舊五筆核對失敗或必要證據不足時，最多只產生診斷報告。資格摘要中的 privateCandidates 是逐筆計數，只有 complete-private-preview 表示已組成整批。
3. `--verify` 從原始封裝重建整份結果及預覽，拒絕僅重算摘要而竄改的資料。重播可檢查內容一致性，無法獨立認證過往 HTTPS 來源或保證將來不會修訂。

## 2026-12-20 實測及限制

完整擷取 41 個端點中 32 個成功。五個指標說明網頁、一般條款、限制資料清單、歐盟網頁和 ILO 說明頁共九個回傳 HTTP 403，私人報告保留失敗清單。17 個已登記的原始端點全部吻合。政策使用的系列聲明、授權文件、資料集條款及期間指引均能按登記內容核對。Stage 63 擴展查詢 21/21 成功，65/65 觀測吻合。沒有由一般授權聲明推定第三方再分發許可。

60 筆新增觀測中，10 筆進入私人預覽，44 筆仍欠逐筆期間，5 筆欠合成範圍，1 筆已核對期間但仍欠適用權利證據。各類權利阻擋原因可重疊。原有 5 筆加 10 筆預覽合計 15 筆，網站仍為 5 筆。

目前有效的 2.0.0 證據契約和治理頁只處理名目 GDP 參考資料。預覽沒有正式交易 ID，不可直接匯入或安裝。後續如需發布，須另行加入多指標契約、具單位的顯示方式、版本分流與回滾驗證，並另行授權發布。比較、排名、聚合、CSV、M12、研究主張及正式實績、估計、預測均不變。
