> **現行政策更新：** 獨立真人／AI 覆核、登記及授權流程已退役。下方歷史流程不再適用；現行使用唯讀機器品質核驗，正式發布暫停。參閱 machine-quality-publication.md。

# 首批官方核心統計 — WDI-CORE-001（待覆核）

## 批次狀態

按照使用者選擇：**先匯入待覆核資料區，保留原始資料及逐筆引證，待核准才正式發布。** 此批次沒有獨立人工覆核或發布記錄。公式轉換與機器檢查通過，不代表數值、權利、期間或分類已經人工核准。

- 擷取：2026-12-18（使用者時區日期）。
- WDI source=2 資料庫更新：2026-12-16，見 API response header `lastupdated` 及 `/v2/sources/2`。
- 版本：`WDI-2026-12-16-f9decc75f4436997`；由來源更新日與凍結原始快照 SHA-256 組成。不是世界銀行發布的正式版本代號。
- 期段：2015–2025（11 個年度標籤）；13 個研究對象；5 個系列；715 筆原始記錄，712 筆有值、3 筆明示 null。
- [查看待覆核頁面](../wdi-review.html)。主站比較頁與證據登記冊狀態頁提供入口。
- [原始及契約清單](../data/imports/wdi-core-001/manifest.json)；[機器驗證派生摘要](../data/imports/wdi-core-001/summary.json)。

## 指標與擬定資料分區

| 系列 | 指標 | 擬定公開模式 | 記錄 | 有值 | 缺失 |
|---|---|---|---:|---:|---:|
| [NY.GDP.MKTP.CD](https://data.worldbank.org/indicator/NY.GDP.MKTP.CD) | 名義 GDP | reported（逐筆狀態待核） | 143 | 143 | 0 |
| [NY.GDP.MKTP.KD.ZG](https://data.worldbank.org/indicator/NY.GDP.MKTP.KD.ZG) | 實質 GDP 增長率 | reported（逐筆狀態待核） | 143 | 143 | 0 |
| [FP.CPI.TOTL.ZG](https://data.worldbank.org/indicator/FP.CPI.TOTL.ZG) | CPI 通脹率 | reported（逐筆狀態待核） | 143 | 142 | 1 |
| [NV.SRV.TOTL.ZS](https://data.worldbank.org/indicator/NV.SRV.TOTL.ZS) | 服務業增加值佔 GDP | reported（逐筆狀態待核） | 143 | 141 | 2 |
| [SL.UEM.TOTL.ZS](https://data.worldbank.org/indicator/SL.UEM.TOTL.ZS) | ILO 模型估計失業率 | estimate | 143 | 143 | 0 |

缺失：美國 2025 CPI、日本 2025 服務業、美國 2025 服務業。只保存 API value=null，不能推斷原因或自行填補。資料狀態空白不等於官方已核實原始實績。WDI 國民帳系列明示官方統計、OECD 和世界銀行人員估計等來源，API未逐列標示實績／估計，須經獨立人工覆核後再決定正式分區；不能把擬定 reported 當作已確認實績。ILOEST 明確為模型估計，不能轉 reported。尚未核對 PPP、官方原始各國失業率、其他指標或更早年份。

## 可追溯性

- [API v2](https://datahelpdesk.worldbank.org/knowledgebase/articles/889392-about-the-indicators-api) 官方公開 API；[更新日元資料](https://datahelpdesk.worldbank.org/knowledgebase/articles/1886674-new-features-and-enhancements-in-the-v2-api)。
- 五個原始 JSON 回應、五個指標元資料、source 元資料、四個第二次查詢回應存於批次目錄，未修改回應內容。每檔 SHA-256 記於 manifest。第二次查詢（不同 API 查詢參數）核對四個系列 572 筆相同數值及 status（含三筆 null）。ILO 第二次查詢逾時，仍待重試，不能宣稱已完成 715 筆雙重下載。機器核對不是獨立資料來源或人工覆核。
- 每個系列另保存自包含 `drafts/<series>.json` canonical bundle。五個檔案共用同一 Source ID/版本，合併時去重 Source；各含 143 個 Citation/Observation。整批 1 個唯一 Source、715 個唯一 Citation、715 個唯一 Observation、0 個 Claim。研究主張待後續具體研究，不由數值自動生成。
- 每個 Citation 包含原始世界銀行/來源經濟體代碼、數據系列、年份、擬定精確期間、凍結快照 SHA-256、原始來源名、官方單筆 API URL。即時 URL 可能改變，重現須使用本批次原檔。
- 原始美元 × 10⁻⁹ 轉為十億美元，保留 rawValue；百分比直接保留。數值未以頁面小數位四捨五入。原始 JSON 留存 API 文字與數字精度，JavaScript 讀取數值受 IEEE-754 限制。
- [WDI 期間說明](https://datahelpdesk.worldbank.org/knowledgebase/articles/201203-are-all-wdi-series-on-a-calendar-year-reporting-pe) 與 [印度國民帳元資料](https://databank.worldbank.org/metadataglossary/world-development-indicators/country/IND)：印度 2024 國民帳對應 2024-04-01 至 2025-03-31，不可與曆年期間直接比較。其餘 WDI 年度標籤擬採曆年；逐系列及對象精確期段仍須獨立人工核對。
- [WDI EUU 歐盟指標頁](https://data.worldbank.org/indicator/NY.GDP.MKTP.CD?locations=EU) 列出 27 國；擬使用 EU27_2020，須核對歷史成員範圍及聚合計算，不以平台成員加總冒充來源聚合。
- 每個指標頁標示 CC BY-4.0；使用條件以[世界銀行資料條款](https://data.worldbank.org/summary-terms-of-use)及指標頁為準，保留原始發布機構歸屬及尺度修改註記。正式發布前再人工核對限制。

## 查看及覆核

待覆核頁面以本地靜態資料（非即時外部 API）讀取並 SHA-256 驗證原始回應；資料契約及狀態檢查不合格則阻止顯示。可以按研究對象、指標、年度、是否缺失篩選，以及查看逐筆詳情、源網址、下載原始／元資料／草稿。支持全篩選集或整批的 28 欄草稿覆核 CSV，與 M03/M06 契約分開，使用共同安全序列化器但標示 `Publication_Status=draft`、`Proposed_Data_Mode`、`Not_Approved_For_Formal_Use=true` 及 `Review_Status=pending_human_review`。完整 canonical JSON 下載可重現 1 個共有 Source 和 715 個觀測。

### 獨立人工覆核清單

1. 核對原始系列及其資料使用條款、原始發布機構；確認已取得來源快照及對應記錄。
2. 核對逐筆資料狀態（reported/estimate/forecast），特別是 WDI 國民帳中未標示人員估計的情況；不得因 API 空白而批准實績。核對 ILO 第二次查詢。
3. 確認各系列、各對象及各年實際期間、價格、地理／母體／方法口徑及歐盟組成和歷史聚合。草稿中的擬定映射不代表已批准跨經濟體可比性。
4. 確認三筆來源缺失，避免用其他版本/年份或示範數值補填。
5. 由獨立覆核者為合資格 Source/Citation/Observation 記錄真實 review.reviewer、reviewedAt、evidenceNote；批准對應指標 comparisonSeries 映射，再循正式 Source → Citation → Observation 發布，保留未批准記錄於 staging。覆核者與編輯者不同。
6. 完成正式契約、跨經濟體比較和 CSV 的真實資料回歸測試，再發布至正式工作區；人工階段驗收保持獨立。此版本無核准/發布按鈕、沒有新增已發布資料，也沒有改動示範值。

## 重現驗證

```bash
node scripts/validate-wdi-core.js
node scripts/acceptance-release.js
```

`--write` 僅重建固定快照派生草稿和摘要，不做下載或發布。常規 CI 使用無 `--write` 模式檢查 byte-for-byte 同步與契約、不發布待覆核資料。後續擷取應建立新批次及新版本，不覆蓋 WDI-CORE-001 凍結原始檔。尚未完成排程 ETL、真正人員覆核帳戶或持久化核准工作流程。

## 後續更新

已新增 [統一 ETL Pipeline](etl-pipeline.md) 及獨立多批次登記。首批 WDI-CORE-001 的所有原始與草稿檔未變；2026-12-18 新次擷取批次完成 ILO 第二次 API 查詢，715 筆全部同源吻合。新舊批次皆待獨立人工覆核，不以新批次回改首批統計。此頁上方統計僅屬原始首批。
