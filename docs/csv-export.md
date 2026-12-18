# CSV 資料匯出契約 v1.0.0

適用 M03 量化比較及 M06 100 研究角度覆蓋矩陣；配合 agent.md §6.3–6.4、§7.1–7.4、§8.3。比較引擎 v2.3；不改 Source/Citation/Claim/Observation v1.0.0 的 canonical schema，只擴充已發布觀測的讀取投影及匯出結構。M09 制度、M10 歷史與 M12 Markdown 報告暫無獨立 CSV 格式。

## 1. 匯出範圍與合資格判定

| Export_Kind | 資料 | 允許用途 |
|---|---|---|
| reported_comparison | 已公布統計；全數有值、實際期間及契約相容、無區域成員重疊 | 本次樣本比較；只有 rankingAllowed 時才有排名；一律禁止直接加總 |
| diagnostic | 已公布資料的各自最新、缺失、不同口徑／期間或區域與成員重疊 | 逐列查閱、缺口診斷；不能冒稱同口徑完整比較 |
| estimate_diagnostic | 機構估計或缺失，只取 estimate 分區 | 估計查閱；不能當作實績或正式排名 |
| forecast_diagnostic | 預測或缺失，只取 forecast 分區 | 預測查閱；不能當作實績或正式排名 |
| illustrative | 教學原型值或缺失，只取 illustrative 分區 | 教學用途，禁止冒認任何正式統計資料 |
| coverage_index | 完整／篩選後研究角度 × 經濟體索引 | 研究治理、覆核及補證；非觀測數據或經濟體評分 |

- 比較 CSV 一個檔案只包含目前選定的一個指標、一種資料模式、已套用期間規則及 2–4 個對象的逐列顯示結果，保持選擇順序。不匯出未選取的歷年趨勢、其他對象或其他指標。未套用年份不能匯出。有效年份無數值時仍匯出可追查的診斷列，不產生 header-only 檔。
- 來源明示缺失：當手動年與唯一已發布缺失觀測匹配時，保留原 Observation、Source、Citation、實際起訖及 missingReason，但 Value/Raw_Value 為 null、Data_Status=missing、Observation_Status=原資料狀態；多筆明示缺失不任意選一筆引證。不從其他年份借用來源。
- 一般缺失沒有實際來源、觀測 ID、引證或觀測期；目標統計定義仍可供查閱，Metadata_Origin=indicator_catalogue_hint。未配對共同期間與登記冊封鎖有獨立 Missing_Kind。
- 正式狀態觀測經 canonical registry 驗證再與本次匯出列核對。缺少發布及精確引證、使用條款、原值、來源版本，或與登記冊不一致的正式數值拒絕輸出。登記冊失效只輸出空值診斷（registry_blocked），不提升示範內容。
- 地區與成員重疊可作描述性展示，不能當成獨立樣本比較檔或排名。
- 覆蓋篩選匯出包含所有符合條件的記錄而非當前可見頁；完整匯出使用整個索引，不受當前篩選影響。沒有相符記錄則不下載。
- csv export contract 屬資料完整性及本機匯出規範，不是權限控制、簽署、法律或人工作業驗證。

## 2. 格式與檔名

- UTF-8 with BOM；逗號分隔；CRLF 記錄邊界；標題一列、資料每列一筆；所有欄位以雙引號包住，內部雙引號重複。合法文字換行保留在引號內。欄名唯一且每列欄數一致。
- Value、Raw_Value、Sample_Rank 缺失輸出字面 `null`；其他不適用或未知中繼資料為空白欄。0、負值、布林 true/false 正常輸出。數字不套用頁面小數位、百分號或千位分隔；不容許 NaN、Infinity 或非純量未序列化物件。
- JSON 陣列／物件使用完整 JSON 字串（例如 Warnings_JSON），避免分隔符歧義。舊版多值人讀欄保留，機器讀取優先使用 JSON 欄位。
- 防 CSV formula injection：文字以 =、+、-、@（含前置空白、控制／不可見字元或全形等相容字元）開頭，或以 tab/CR/LF 開頭，輸出時加前導單引號；實際數字的負號不變。拒絕 NUL。這是 Excel 等工具的防禦性轉義，不能保證所有外部試算表或重新儲存行為絕對安全。
- Metadata、資料值及檔名的時間共用同一個 UTC 匯出時點（ISO 8601）；App_Release_ID 為網站驗收範圍版本指紋，不是內容的數碼簽章。Source_Version 和 Release_Date 是來源版本及發布日期，與檔案生成時間不同。
- 比較檔名：`gese_<kind>_<indicator>_<data-mode>_<alignment>_<year-or-period>_<economy-IDs>_csv-v1.0.0_<UTC>.csv`。
- 覆蓋檔名：`gese_coverage-index_<all|filtered>_<index-version>_csv-v1.0.0_<UTC>.csv`。
- 由瀏覽器 Blob 直接生成，不經伺服器。下載訊息只代表已觸發瀏覽器下載，非確認已寫入指定路徑。
- CSV 沒有欄型或樣式。Excel 建議使用「資料 → 從文字/CSV」，選 UTF-8、逗號分隔，將 ID、年份／日期、version、JSON、來源欄設為文字，數值欄按需要匯入。不可將 literal null 自動換成零；超長文字、超過試算表精度之數值或 ID 自動轉型屬下游限制。CSV 保存 JavaScript 所持數值精度，不保證超過 IEEE-754 的原始十進制精度。

## 3. M03 欄位字典（101 欄）

前 58 欄沿用舊版欄名及次序（兼容以欄名讀取的使用者，新增欄一律附後）。Raw_Value 缺失現在統一為 null；診斷列來源欄不再以候選資料補填。

| 欄位 | 定義 |
|---|---|
| Economy_ID, Economy_Name, Entity_Type | 對象識別、名稱、類型 |
| Indicator_ID, Indicator_Name | 指標識別及名稱 |
| Unit, Scale, Price_Basis, Frequency | 指標／觀測的單位、尺度、價格基礎、頻率；見 Metadata_Origin |
| Alignment_Mode, Data_Mode | common/manual/latest 及 reported/estimate/forecast/illustrative |
| Year_Label, Period_Start, Period_End, Period_Label | 舊版逐列年份標籤、精確起訖及人讀顯示；Year_Label 可能是要求而不是實測 |
| Value, Data_Status | 標準化數字或 null；列狀態為資料模式或 missing |
| Comparison_Status, Ranking_Allowed, Aggregation_Allowed | 該次結果 aligned/context_only/no_data；排行與加總規則 |
| Source_ID, Source_Org, Source_URL, Series_Code, Source_Version, Release_Date | 實際來源的目錄 ID、發布機構、精確引證 URL（若無則來源 URL）、系列、發布版本及日期；僅有實際已發布觀測（含明示 null）才填 |
| Candidate_Source_ID, Candidate_Series_Code | 指標目標來源；不是實際證據 |
| Scope_Key, Geography_Scope, Methodology_ID, Membership_Set | 觀測口徑、地理、方法與區域成員定義；不能以國家簡介冒充統計口徑 |
| Missing_Reason, Warnings, Export_Kind, Engine_Version | 缺失原因、比較警告、匯出分類、引擎版本 |
| Observation_ID, Source_Release_ID, Primary_Citation_ID, Citation_IDs, Citation_Locator, Retrieved_Date | canonical 觀測 ID、來源發布 ID、主引證 ID、所有引證 ID、主引證定位、擷取日 |
| Raw_Value, Raw_Unit, Raw_Scale, Transformation_Kind, Transformation_Factor, Transformation_Note | 原始值、原始量綱、已記錄 identity/multiply 轉換；無合格原值用 null |
| Period_Basis, Currency, Base_Year, Seasonal_Adjustment, Annualized, Population_Scope, Sector_Scope, Quality_Notes, Uncertainty, Contract_Version | 期間類型、貨幣、基年、季調、年率化、母體、部門、品質、不確定性及證據契約版本 |
| CSV_Schema_Version, Exported_At_UTC, App_Release_ID | CSV 格式版本、同一匯出時點、驗收範圍版本 |
| Row_Number, Export_Row_Count, Selected_Economy_IDs_JSON | 1 起算列序、總列數及有序對象陣列 |
| Requested_Year, Alignment_Year, Observation_Year, Common_Year_Labels_JSON | 手動要求、引擎對齊年份、真實觀測參考年（示範或無觀測為空）、共同相容年份標籤 |
| Has_Common_Compatible_Period, Comparison_Allowed, Valid_Value_Count, Missing_Value_Count | 共同期間、描述性比較許可、有效及缺失筆數；Comparison_Allowed 不等於正式排名或獨立樣本資格 |
| Row_Origin | published_observation / explicit_source_null / illustrative_snapshot / unavailable |
| Observation_Status | 真實觀測資料狀態；示範快照為 illustrative；無觀測留空。與 Data_Status 的 missing 分開 |
| Missing_Kind | explicit_source_null、illustrative_gap、no_eligible_observation、no_common_compatible_period、registry_blocked；有值留空 |
| Metadata_Origin | published_observation / illustrative_catalogue / indicator_catalogue_hint，避免將目錄提示當真實觀測口徑 |
| Sample_Rank, Export_Use, Export_Rule | 可用時的本次樣本數值名次（不代表優劣），匯出用途及引擎規則 |
| Overlap_Diagnostics_JSON, Warnings_JSON | 完整區域／成員重疊診斷、警告陣列 |
| Candidate_Source_URL, Candidate_Geography_Note | 候選來源網址、經濟體目錄範圍提示 |
| Evidence_Registry_Status | validated_registry / registry_blocked / not_applicable；projection_only 僅低階測試函式未傳 registry 時，不是正式 UI 匯出 |
| Citation_IDs_JSON, Quality_Notes_JSON | 機器可讀引證 ID 及品質附註陣列 |
| Observation_Period_Note, Observation_Publication_Status, Observation_Published_At, Observation_Reviewed_At | 期間說明、編輯發布狀態、發布及人工覆核日期 |
| Source_Title, Source_Landing_URL, Source_Rights_Status, Source_Rights_Terms_URL, Source_Rights_Note | 實際版本名稱、來源入口、登記使用權狀態、條款網址、權限附註；不等於法律意見 |
| Citation_Role, Citation_Locator_Kind, Source_Economy_Code, Citation_Exact_URL, Citation_Evidence_Note, Citation_Limitation | 主引證角色、定位類型、原始經濟體代碼、精確 URL、證據摘要及限制 |

## 4. M06 欄位字典（45 欄）

| 欄位 | 定義 |
|---|---|
| Angle_ID, Angle_Name, Group, Discipline, Primary_Module, Related_Modules, Planning_Phase | 獨立研究角度、主／關聯模組及規劃階段 |
| Economy_ID, Economy_Name, Status, Status_Label | 研究對象及覆蓋狀態 |
| Core_Question, Candidate_Data, Existing_Content_Refs, Prototype_Missing_Years | 研究問題、待收集方向、候選入口、原型示範年份缺失 |
| Verified_Source_IDs, Verified_Source_URLs | **歷史兼容欄名**；只代表覆蓋索引明示的已查核範圍內的目錄來源，不表示全角度覆核，更不等同 canonical Observation 證據。必須與 Review_Level、Reviewed_Source_Scope 和 Partial_Review_Scope 一起讀 |
| Candidate_Source_IDs, Candidate_Source_URLs | 候選目錄來源 |
| Source_Version, Partial_Reviewed_At, Partial_Review_Scope, Partial_Reviewer | 來源／候選版本、部分查核日期／範圍／覆核者 |
| Latest_Full_Review_At, Reviewer, Missing_Reason, Index_Version | 完整覆核或適用性決定紀錄日期／覆核者、待辦／不適用原因、索引版本 |
| CSV_Schema_Version, Exported_At_UTC, App_Release_ID, Export_Kind | 匯出格式版本、UTC 時點、程式版本及 coverage_index |
| Export_Scope, Filters_JSON | all/filtered 及可重現的篩選條件；all 為空物件 |
| Row_Number, Export_Row_Count, Coverage_Record_ID | 列序、匯出筆數、角度:經濟體獨立鍵 |
| Applicable, Full_Review_Completed, Review_Level | 是否適用、是否完整覆核（不適用不計完整覆核）、full/partial/unreviewed/applicability_decision |
| Reviewed_Source_Scope, Reviewed_Catalog_Source_IDs_JSON, Candidate_Source_IDs_JSON | 覆核範圍與目錄來源/候選的結構化陣列 |
| Prototype_Years_Are_Illustrative, Is_Statistical_Observation, Export_Use | 有示範序列的標誌；一律非正式統計觀測；研究覆蓋追蹤而非評分 |

## 5. 維護及驗收

- 程式：`data/csv-export.js`（共享序列化、分類、檔名、比較列與驗證）、`data/research-coverage.js`（覆蓋列）、`data/comparison-engine.js`（統一結果）。修改欄位次序或語意必須升 CSV_SCHEMA_VERSION、調整瀏覽器 script 版本與測試，並重新生成驗收 release ID。
- 執行 `node tests/csv-export.test.js`；獨立 quote-aware parser 檢查列寬、BOM、CRLF、Unicode、轉義、四種模式、數值與 null、來源和引證、候選隔離、完整與篩選列數、惡意/不合法列拒絕。資料為合成測試，不載入正式生產資料。
- GitHub Actions 執行專項測試及其餘回歸套件；P2-06 執行實際資料結構檢查，不自動將人工作業階段驗收標記完成。
