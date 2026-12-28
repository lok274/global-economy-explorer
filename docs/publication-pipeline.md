# 正式研究數據匯入與發布

首批試行一筆香港 2024 年本地生產總值。政府統計處表 310-31001 的全年當時市價欄為 **3,186,526 百萬港元**，標記 `r` 表示已公布的修訂數字。2026 年 11 月 13 日發布的數列於 12 月 28 日擷取。政府統計處日後仍可再修訂。此指標使用港元和曆年，照錄原表數值。

[政府統計處原表](https://www.censtatd.gov.hk/tc/web_table.html?id=310-31001) · [原始 JSON](https://www.censtatd.gov.hk/api/get.php?id=310-31001&lang=en&full_series=1) · [發布日程](https://www.censtatd.gov.hk/en/scode250.html) · [使用條款](https://www.censtatd.gov.hk/en/page_31.html)

來源為香港政府統計處網站。香港特別行政區政府擁有知識產權。專案摘錄單筆觀測及必要的來源資訊，數值及尺度照錄。

- **來源摘錄**保留原表的一筆記錄、註碼解釋、來源日期和回應雜湊。程式核對已登記摘錄的 SHA-256 和原表欄位。新增來源版本時保留舊摘錄，讓過往交易可重演。
- **正式觀測**由摘錄、來源紀錄及逐筆引證組成。試行規則只接納政府統計處表 310-31001 的這筆已登記修訂數字。世界銀行 WDI 仍按其原有唯讀政策處理。
- **發布交易**連接上一筆交易、可信的 `gh-pages` 提交和新快照。採用現有 GitHub 驗證與部署流程。瀏覽器按正式分區讀取資料，開啟香港的「正式已公布統計」即可看到港元 GDP 卡片。

## 本機預覽及暫存

以當時可信的 `gh-pages` SHA 作為 `BASE_SHA`，並以實際發布日期替換 `YYYY-MM-DD`。在獨立分支執行。先執行預覽核對來源、金額及正式分區，再執行暫存。程式會以一次 Git 補丁暫存正式分區和交易紀錄，隨即離線重播核對。暫存命令只修改本機分支。

```text
node scripts/wdi-publication.js preview-add hk-csd-gdp-2024-2026-11-13 BASE_SHA YYYY-MM-DD
node scripts/wdi-publication.js stage-add hk-csd-gdp-2024-2026-11-13 BASE_SHA YYYY-MM-DD
node scripts/wdi-publication.js verify-chain BASE_SHA
npm run maintenance:prepare
npm run maintenance:apply
npm test
```

日後經授權發布時，將交易、資料及生成檔一起提交供 PR 審查。CI 核對上一個正式版本、只能追加的歷史和重建結果。每次正式部署至多追加一筆交易。

## 回復資料

預覽使用 `preview-rollback TARGET_RELEASE_ID BASE_SHA YYYY-MM-DD`，暫存使用 `stage-rollback TARGET_RELEASE_ID BASE_SHA YYYY-MM-DD`。目標為既有發布 ID，回復至空白初始版本則填 `genesis`。回復會新增一筆交易並保留歷史，再走同一套本機生成、測試與 GitHub 驗證流程。正式分區同來源摘錄固定用 LF 換行，讓 Windows 還原後仍可逐位元核驗。原有備份和事故復原步驟見[災難復原手冊](disaster-recovery.md)。
