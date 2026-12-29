# 正式研究數據匯入與發布

香港名義 GDP 採用政府統計處表 310-31001 的 2026 年 11 月 13 日版本，於 12 月 28 日擷取。選取年度（Y）、當時市價（CUR）及百萬港元（HK$ million）。完整歷史沿用同一份原始回應，保留 2015–2025 年的 11 筆紀錄及引證，追加 1961–2014 年共 54 筆。研究頁預設顯示 1961–2025 年，可獨立切換到 2015–2025 年，逐年表保留全部 65 筆金額。

[政府統計處原表](https://www.censtatd.gov.hk/tc/web_table.html?id=310-31001) · [原始 JSON](https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1) · [發布日程](https://www.censtatd.gov.hk/en/scode250.html) · [使用條款](https://www.censtatd.gov.hk/en/page_31.html)

來源為香港政府統計處網站。香港特別行政區政府擁有知識產權。專案摘錄所需的年度觀測及來源資訊，照錄數值、單位和原表標記。2024 及 2025 年標記 `r`，表示修訂數字。1961–2023 年標記欄留白。

- **來源摘錄**保留原表的指定年度紀錄、註碼解釋、來源日期和回應雜湊。程式核對已登記摘錄的 SHA-256 和原表欄位。新增來源版本時保留舊摘錄，讓過往交易可重演。
- **正式觀測**由摘錄、來源紀錄及逐筆引證組成。擴展名義 GDP 時，先核對原始回應雜湊、擷取日期及所有重疊年份，確認上一批已發布紀錄仍然有效，才追加較早年份。世界銀行 WDI 仍按其原有唯讀政策處理。
- **發布交易**連接上一筆交易、可信的 `gh-pages` 提交和新快照。採用現有 GitHub 驗證與部署流程。瀏覽器按正式分區讀取資料，開啟香港的「正式已公布統計」即可看到港元 GDP 卡片。

## 香港實質 GDP 按年增長率

表 310-31001 的 2026 年 11 月 13 日版本另有 1962–2025 年共 64 筆年度實質增長率。2026 年 12 月 29 日另行擷取這個數列，保留獨立的回應雜湊和引證。選取年度（Y）、環比物量計算的 GDP（CON）及按年百分比（Year-on-year % change）。直接照錄百分比至一位小數，1961 年的 N.A. 保留為缺值。2024、2025 年標 r，其他年份的標記欄留白。

研究頁預設顯示完整歷史，可切換至 2015–2025 年對照名義 GDP。展開逐年表即可查看所有數值及修訂標記。兩個時段共用已載入的正式研究數據。

## 香港人均名義 GDP（港元）

同一份 2026 年 12 月 28 日擷取的原表提供 1961–2025 年共 65 筆人均名義 GDP。選取年度（Y）、按當時市價計算的人均 GDP（CURPGDP）及每人港元（HK$），直接照錄政府公布的金額。1961–2023 年修訂欄留白，2024、2025 年標 r。研究頁預設顯示完整歷史，可獨立切換至 2015–2025 年，展開逐年表可查閱全部金額及標記。

## 本機預覽及暫存

以當時可信的 `gh-pages` SHA 作為 `BASE_SHA`，並以實際發布日期替換 `YYYY-MM-DD`。在獨立分支執行。先執行預覽核對來源、金額及正式分區，再執行暫存。程式會以一次 Git 補丁暫存正式分區和交易紀錄，隨即離線重播核對。暫存命令只修改本機分支。

```text
node scripts/wdi-publication.js preview-add hk-csd-gdp-pc-1961-2025-2026-11-13 BASE_SHA YYYY-MM-DD
node scripts/wdi-publication.js stage-add hk-csd-gdp-pc-1961-2025-2026-11-13 BASE_SHA YYYY-MM-DD
node scripts/wdi-publication.js verify-chain BASE_SHA
npm run maintenance:prepare
npm run maintenance:apply
npm test
```

日後經授權發布時，將交易、資料及生成檔一起提交供 PR 審查。CI 核對上一個正式版本、只能追加的歷史和重建結果。每次正式部署至多追加一筆交易。

## 回復資料

預覽使用 `preview-rollback TARGET_RELEASE_ID BASE_SHA YYYY-MM-DD`，暫存使用 `stage-rollback TARGET_RELEASE_ID BASE_SHA YYYY-MM-DD`。目標為既有發布 ID，回復至空白初始版本則填 `genesis`。回復會新增一筆交易並保留歷史，再走同一套本機生成、測試與 GitHub 驗證流程。正式分區同來源摘錄固定用 LF 換行，讓 Windows 還原後仍可逐位元核驗。原有備份和事故復原步驟見[災難復原手冊](disaster-recovery.md)。
