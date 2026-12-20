> **現行政策更新：** 獨立真人／AI 覆核、登記及授權流程已退役。下方歷史流程不再適用；現行使用唯讀機器品質核驗，正式發布暫停。參閱 machine-quality-publication.md。

# 證據資料契約 v1.0.0 — Source / Citation / Claim / Observation

本文件落實 agent.md §6.6、§7、§7.1、§7.3、§8.2–8.3。使用無外部依賴的純 JavaScript、JSON 相容記錄及 JSON Schema 2020-12；未指定資料庫產品。準確性與再使用權仍須逐項人工確認。

## 1. 主檔及責任

| 實體 | ID 例（非實際記錄） | 責任 |
|---|---|---|
| Source | SRC.DATASET.2024.v1 | 一次可識別的資料發布／文件版本；與候選來源代碼分開 |
| Citation | CIT.OBS.TEST | 指向該版本的確切表格、系列、經濟體代碼、期間、頁碼或條文；反向指向一個 Claim 或 Observation |
| Claim | CLM.TEST | 帶類型、適用範圍、期間、限制、證據及覆核狀態的一個研究主張 |
| Observation | OBS.TEST | 一筆經濟體 × 指標 × 實際期間 × 口徑 × 來源版本 × 資料狀態的觀測 |

```text
候選 SOURCES（S1、B01...；不是實際觀測證據）
        1 ── N Source（每次發布的版本化 ID）
                   1 ── N Citation
                              N ── 1 Claim 或 Observation
Claim N ── N Observation（ID 引用，不重覆數值）
Observation N ── 1 Primary Citation（確切數據定位）
```

- `data/catalog.js` 原有候選資料目錄、基本資料及指標契約保持不變。
- `data/evidence-registry.js` 保存 Source、Citation、Claim；空陣列為正常初始狀態。
- `data/official-observations.js` 保存 Observation 三個獨立分區。
- `data/evidence-contracts.js` 是字段、結構及關聯驗證的權威程式碼。
- [schemas/evidence-bundle.schema.json](../schemas/evidence-bundle.schema.json) 是由程式碼生成的機器可讀契約；含四種 `$defs` 及正式 bundle 結構。
- [examples/evidence-bundle.synthetic.json](../examples/evidence-bundle.synthetic.json) 是**僅供修改欄位的合成草稿範例**；非實績、非已驗證引證，帶 example.org 及不存在於正式目錄的測試代碼，禁止複製入正式資料庫。
- `data/observation-repository.js`、`data/comparison-engine.js` 讀取通過發布驗證的投影；UI 與 CSV 保留追溯 ID。

## 2. 共用編輯狀態及版本

四個實體共用 schemaVersion（目前 1.0.0）、id（全域唯一、穩定）、publicationStatus、supersedesId、editor、editedAt、review、publishedAt。日期為 ISO YYYY-MM-DD（真實有效日）；不清楚的適用字段以 null 或明確原因保存，不能猜測日期。除 schema 許可的 nullable 欄位，未填必填欄位或未知欄位均不合格。

`publicationStatus`：planned / draft / reviewed / published / needs_update / retired。

- reviewed / published 要求 review.reviewer、review.reviewedAt、review.evidenceNote，覆核日期不早於編輯日；編輯者不應同時為覆核者。
- published 需 publishedAt 不早於覆核；Source → Citation → Claim/Observation 的發布及覆核日期不能逆序。自動化只檢查登記內容，不能確認覆核者真實身分或事實正確性。
- 不直接覆寫已發布的來源／資料版本；修訂建立新 ID，supersedesId 指向同類舊 ID。保留被取代記錄，避免重用 ID、循環或雙重發布同一自然鍵。同一已發布 Source 目錄代碼／版本唯一。舊來源未能通過發布門檻時，不讓其仍被標為已發布的引證／主張繼續引用。
- schemaVersion 用於欄位契約；Source.version 是外部資料版本；Acceptance release 是程式發布範圍版本，三者不能混淆。

## 3. Source

| 欄位 | 意義／規則 |
|---|---|
| catalogId | 指向候選 SOURCES 目錄代碼，即使目錄有網址亦不代表一筆觀測已覆核 |
| publisher, title, kind, language | 實際發行機構、資料集／文件名稱、種類及語言 |
| url, version | 具體發布或文件的 HTTPS 入口、實際版本（不得用候選年度冒充） |
| releaseDate, releaseDateReason | 發布日；確實無日期的文件用 null + 原因；已發布觀測必須有真正發布日 |
| retrievedAt, scope | 擷取日期、覆蓋資料範圍 |
| seriesCodes | 此版本中已定位的系列編號；法律等非統計來源可空 |
| rights | status（permitted / restricted / unknown）、termsUrl、note；正式發布須記錄可用條件及條款網址 |

每個 Source 表示一個可追蹤版本，而非機構首頁。多個 Citation 可以共用它。

## 4. Citation

| 欄位 | 意義／規則 |
|---|---|
| sourceRef | 真正版本化 Source.id |
| target.kind / target.id | claim 或 observation；被引用記錄的 citationIds 必須反向包含本 ID |
| role | supports、context、qualifies、contradicts，不能把背景資料當支持證據 |
| locator.kind | series、table、page、article、section、paragraph、record、timestamp、other |
| locator.reference / url | 表格代號、章節、頁碼、記錄鍵或其他確切位置；選填精確 HTTPS URL（null 則使用 Source.url） |
| locator.seriesCode / economyId / sourceEconomyCode | 數據系列、平台經濟體 ID、來源的原始經濟體代碼 |
| locator.periodStart / periodEnd | 觀測起訖，成對保存 |
| evidenceNote / limitation | 簡要證據說明及限制，不要求整段轉載原文 |

發布的 Citation 必須指向已發布 Source。Observation 的 primaryCitationId 須為 supports 且定位到同一 Source、系列、經濟體、原始代碼及實際期間，kind 為 series/table/record；頁碼可寫入 reference。Claim 可引用多筆具不同角色的引證。單靠來源首頁、資料集代碼或搜尋結果不足以定位。

## 5. Claim

| 欄位 | 意義／規則 |
|---|---|
| workspace | formal 或 illustrative；正式 bundle 只接受 formal，禁止 illustrative_case |
| claimType | documented_fact、institutional_rule、reported_experience、source_interpretation、association、supported_mechanism、hypothesis、illustrative_case |
| text | 一項可覆核、清晰的主張 |
| economyIds / moduleId / angleIds | 對應存在的研究對象、D01–D12 主模組及 100 角度的 ID |
| scope / periodStart / periodEnd / periodNote | 適用範圍及時間；結束日不能早於開始日；無具體期間須有說明 |
| citationIds / observationIds / observationMode | 引證、相關觀測引用，及單一數據狀態（無數值觀測時為 null） |
| limitations / attributedTo | 至少一個限制；source_interpretation 須指明解讀者 |
| institution | institutional_rule 強制包括主管機關、適用人口、生效日、可空終止日 |
| survey | reported_experience 強制包括母體、方法、樣本數（未知可 null）與代表性限制 |

公開主張需已發布引證，非假設的主張至少一筆 supports；假設可引用背景證據但仍須保持假設標籤與限制。與觀測連結的主張須引用同一觀測狀態、屬適用經濟體、已發布且非 null 的觀測。不能將 association 當作因果；證據是否足夠需要人工覆核。制度、調查及機制的內容驗收仍未自動完成。

## 6. Observation

| 欄位組 | 主要欄位 |
|---|---|
| 實體／定義 | economyId, indicatorId, definitionId（目前等於 indicatorId） |
| 資料狀態 | status（reported / estimate / forecast / illustrative）；正式 bundle 只接受前三種且須放正確分區 |
| 期間 | year, periodStart, periodEnd, periodBasis, periodNote, frequency |
| 量綱與價格 | unit, scale, priceBasis, currency, baseYear, seasonalAdjustment, annualized |
| 統計口徑 | scopeKey, geographyScope, populationScope, sectorScope, methodologyId, membershipSetId |
| 原始值與標準化 | rawValue, rawUnit, rawScale, value, transformation（kind、factor、note） |
| 資料品質 | missingReason, qualityNotes, uncertainty |
| 資料來源 | sourceRef, seriesCode, citationIds, primaryCitationId |

- 正式觀測要求實際日期起訖及其參考年份；reported 發布日不得早於期間結束。
- 必須透過 Source/Citation 實際來源解析 sourceId、sourceVersion、sourceOrg、releaseDate、retrievedAt、sourceUrl；Canonical Observation 不重複保存這些欄位。這些欄位由 repository 產生相容引擎投影，禁止人工寫入重複欄位繞過校驗。
- identity 転換須原始單位、尺度及數值相等，factor=1；multiply 須保存正係數、說明及可驗算的 rawValue × factor。只支援明確記錄的線性尺度／單位轉換，並不自動處理匯率、PPP、實質化、指數重基或複雜衍生指標。
- null 必須保留 rawValue=null、value=null 與 missingReason；0 是合法數值，不是缺失。數值非 null 不可填 missingReason。
- 已發布觀測的來源系列、methodologyId、scopeKey 必須在指標 comparisonSeries 登記為可用映射。聚合須具已註冊 membershipSetId。
- 直接比較保守要求同來源字典及版本發布、實際期間、頻率、價格、貨幣、基年、季節調整、年度化、統計方法和母體口徑識別一致；未提供跨來源等價自動映射。
- 原始數值、引證及版本在正常有值的比較 UI/CSV/Markdown 保留。v2.3 中，若指定年份唯一明示缺失的已發布觀測符合契約，M03 保留其實際期間、Observation ID、Source/Citation 與缺失原因；不列入有效數值或排名。無觀測或多筆缺失無法唯一定位時只作診斷，不借用其他日期的來源。CSV 同時保存權利條款、發布狀態、原始經濟體代碼及精確引證限制，詳見 [CSV 資料匯出契約](csv-export.md)。

## 7. 驗證／發布流程

1. 選取實際發布資料及條款，建立 Source 草稿；不得把現有 46 項候選來源自動升為正式證據。
2. 登記已確認的 indicator comparisonSeries 映射（含來源 catalog ID、seriesCode、methodologyId、scopeKey）。
3. 建立 Claim 或 Observation 草稿及對應 Citation，ID 雙向對應。
4. 保存原值、標準值及方法；核對實際文件、定位、期間及授權，由獨立覆核者記錄覆核；按 Source、Citation、目標的次序發布。
5. 在 PR 或發布前執行驗證，修復不合法記錄；只有全部 bundle 滿足規則才輸出已發布紀錄。壞 bundle 整批封鎖正式證據輸出、保留候選與教學工作區，不自動刪資料或補入示範。
6. 可用紀錄才經 repository 及 comparison-engine 進入 M01/M02/M03、M12 與 CSV；M02 及 M12 正式主張按經濟體及資料模式過濾。M06 顯示從 registry 計算的已發布紀錄數。
7. 研究覆核覆蓋矩陣及 Phase 驗收繼續獨立。發布一條 Claim 不代表整個研究角度已完成。

## 8. 維護及驗證

```bash
node scripts/export-evidence-schema.js --write
node scripts/acceptance-release.js --write
node scripts/export-evidence-schema.js
node tests/evidence-contracts.test.js
node tests/comparison-engine.test.js
node tests/data-isolation.test.js
node tests/research-coverage.test.js
node tests/research-progress.test.js
```

JSON Schema 可用於外部匯入格式驗證；跨紀錄外鍵、發布門檻、版本衝突及比較映射需再用 compileEvidenceBundle()。正式發布契約記錄目前仍為空；第一批 WDI 原始快照及 canonical 草稿已在獨立待覆核區，詳見 [WDI 首批匯入](wdi-core-import.md)。待覆核記錄不進入正式登記冊。新契約不冒充現有基本資料查核的逐筆引用、不從舊案例自動生成已核實記錄。合成測試及範例只存在測試/範例檔。GitHub Pages 為公開靜態部署；並非權限系統、簽署式覆核或資料庫交易。首批 WDI 已保存 API 擷取快照及 SHA-256 驗證；尚未建定時歷史快照同步、真正覆核人帳戶系統；不得宣稱已完成這些能力。
