# Stage 66　多指標資料權限核證及發布資格引擎

本階段以 Stage 65 合併提交 `eec2e1d7a5d45980f6e38a951c6775ce151c0d33` 的私人演練為輸入。原有五筆名義 GDP 參考資料及兩條正式交易鏈繼續按原規則核驗。新增十筆資料維持草稿。

## 逐系列證據

| 系列 | 2024 年候選 | 元資料列出的來源類別 |
| --- | ---: | --- |
| [NV.SRV.TOTL.ZS](https://data.worldbank.org/indicator/NV.SRV.TOTL.ZS) 服務業增加值佔 GDP | 5 | 國家統計機構、中央銀行及世界銀行人員估計 |
| [NY.GDP.MKTP.KD.ZG](https://data.worldbank.org/indicator/NY.GDP.MKTP.KD.ZG) 實質 GDP 增長率 | 5 | 國家統計機構或中央銀行、OECD 國民帳資料及世界銀行人員估計 |

世界銀行指標元資料顯示 CC BY 4.0，仍須核對[資料集使用條款](https://www.worldbank.org/ext/en/legal/terms-conditions/datasets)中的第三方例外與署名要求。[限制資料說明](https://data.worldbank.org/restricted-data)屬歷史頁面，指向資料集或指標元資料中的適用條件。[資料授權說明](https://datacatalog.worldbank.org/public-licenses)提供制度背景。這些都是授權聲明及適用範圍的證據。本階段沒有取得兩個系列的逐筆原始供應者識別或版本特定再發布證明，不能從一般聲明、沒有發現限制文字，或另一系列的權利鍵推導正式資格。

## 私人核證流程（Node.js 22+）

先依 [Stage 65](stage65-multi-reference.md) 在上述合併提交建立及核驗私人演練檔。切換至 Stage 66 乾淨工作目錄後執行以下指令。所有檔案使用專案外的絕對路徑。

```sh
node scripts/publication/series-rights-qualification.js --plan
node scripts/publication/series-rights-qualification.js --acquire /absolute/private/stage65.json /absolute/private/rights.json
node scripts/publication/series-rights-qualification.js --verify /absolute/private/rights.json
```

- 重新完整重播 Stage 65 來源及 5 → 15 → 5 → 15 收據，確認現行合約和帳本未變。
- 重擷取 12 個固定 HTTPS 端點。開首及結尾分別核對同一來源版本。兩個系列各有獨立的系列元資料、國家及系列元資料和指標頁；另有資料集條款、授權說明、簡要條款和限制資料說明。不接受輸入網址、登入資訊、跳轉或自訂資格。沿用有界傳輸及私人檔案限制。
- 逐項核對資料集名稱、指標名稱、授權類型與網址、來源署名、統計限制、週期及單位。在封存與重擷取資料中比對原始位元組，以及兩個元資料回應內各欄的指標與 JSON Pointer。只有固定摘要相符才標記已核證的聲明。
- 每系列生成獨立聲明收據，並以原觀測、引證、期間、來源版本和權利鍵逐筆綁定。聲明收據與逐筆綁定摘要均不構成再發布權利證明。未登記文件保留診斷狀態，不因出現授權字詞而通過。重擷取失敗或變更有明確狀態。
- 輸出兩組待取得證據清單，分別列出五筆記錄的綁定摘要及待核對的供應者類別。供應者類別不代表已識別該筆資料的實際擁有者。歷史名義 GDP 的權利紀錄不能重用。
- 核驗時重新執行上述邏輯，並比對整份候選檔。即使竄改權利、來源或收據再計算外部摘要，亦會被拒絕。

## 發布資格與後續條件

登記表 `series-rights-registry.json` 及驗證程式鎖定目前的兩個系列、五個經濟體和版本。現行權利登記表沒有許可項。關於逐筆來源及適用權利，須在獨立版本以機器可重播且可對照指定系列、來源版本、記錄及第三方限制的證據登記新的規則。現有 v3 草稿驗證器明確阻擋百分比資料的發布，亦須按契約生命週期及未來發布規則處理。一般文件、試行收據及輸入判定均不能變成准許發布的授權。只保留原有五筆已刊載參考資料，正式實績、估計、預測仍各為零。

首次執行時 8 個端點的固定摘要吻合，另外 4 個端點回傳 HTTP 403（兩個指標網頁、簡要條款及限制資料）。兩個系列的元資料聲明及資料集條款已重現，但逐筆權利未獲核證。此結果描述當次重擷取，並非對未來端點可用性或法律許可的保證。

候選檔包含私人原始回應及逐筆憑證，僅保存於專案外，權限 0600、上限 32 MiB、不准覆寫或經符號連結讀寫。終端只輸出統計與資格摘要。不得提交至 GitHub、CI、網站或其他公開位置。不新增正式資料、部署、真人/AI 獨立覆核或自動發布指令。

## 回歸

```sh
node tests/series-rights-qualification.test.js
npm test
```

測試使用明確標示的合成元資料形狀與傳輸回應，測試固定範圍、不可用／未登記文件、竄改拒絕及權限隔離。實際元資料及來源證據只能在私人工作目錄進行完整重播。
