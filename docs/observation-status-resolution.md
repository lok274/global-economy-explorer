# Stage 53E — Observation Status Resolution & Classification

## 問題及界限

WDI Indicators API 的 `obs_status=""` 表示原始欄位未標明狀態；**不能據此認定實報值**。也不能把 SDMX 通用碼（A、E、F 等）直接套用至另一 API 而沒有一致的資料供應商契約。世界銀行的 [GDP (current US$) 指標](https://data.worldbank.org/indicator/NY.GDP.MKTP.CD) 列出多種來源，包括原始官方統計、OECD 及世界銀行估算；系列通用來源清單、時點已過、同源重查有相同數值或狀態為空，均不能逐筆判定實報／估算／預測。

此階段保留在 Stage 53B/53D 固定 13 筆 pilot 的凍結快照、原始狀態、原始值、比較模式及任務 digest。不改 ETL、歷史原始資料、正式 ledger、發布規則、信任 registry、原有 queue/claim/result refs 或任何既有覆核紀錄。

## 分類及證據模型

| 分類 | 定義 | 既有發布閘口的影響 |
| --- | --- | --- |
| reported | 獨立覆核者有明確逐筆實報證據 | 僅當與現有 proposed reported 一致，才產生建議 pass |
| estimated | 證據明確指出估算 | 與 reported 候選不相容，建議 fail |
| forecast | 證據明確指出預測 | 與 reported 候選不相容，建議 fail |
| unspecified | 空白／未確認旗標／證據不足或矛盾 | 建議 uncertain，不得當成正式值 |
| missing | 原始數值為 null，且同源複查一致 | 不可發布數值 |

預設維持 unspecified：本批 13 筆均為 raw status 空白。正面證據採保守的機器可重演門檻：原始同源資料沒有衝突、官方 World Bank HTTPS 來源、擷取文檔 SHA-256、可在原件逐字找到的單一段落，以及段落內明確的 economy code、WDI series code、年份、凍結來源版本日期、原始數值、貨幣和明確的 observation/data status 或 classification 鍵值（例如 status: reported）。不接受只列系列通用來源、兩條互相不符的 status、不同版本／年份／數值、只提供網址、或無法重演引文。年度標籤定位不等於已核實實際期間；財政年度與聚合口徑仍須在原有覆核中核實。沒有這種可解析逐筆證據須保持 unspecified；這是有意採用的嚴格保守模式，並非聲稱所有官方文件都採用此格式。暫定值及未經供應商確認的 flag 不自動映射。矛盾分類須有兩份逐筆相異文件佐證，否則標記證據不足。

外部 agent 需實際查核原文語義、來源真實性、期間/範圍（印度財政年度、EU 聚合等）及全部其他原有檢核。雜湊只能確認本機提供的文件字節及引文一致性；URL、關鍵字、數字及 Ed25519 簽署並不證明文件確從該 URL 擷取、真正獨立、模型身分或統計事實正確。不可把 fixture、概括性引證或自行製造文件當成真實證據。此工具**不發出正式批准**。

## 本機操作（Node.js 22+，獨立 agent 環境）

所有 .bundle、.pem 保存於 repo 和 Git 工作樹以外的私人目錄；文件不得上傳 GitHub、PR、網站或聊天，不要在參數放置秘密。CLI 使用獨佔建立、0600 權限、不覆寫已存在文件。輸出摘要不包含完整證據或私鑰。

1. `node scripts/wdi-observation-status.js audit` — 重演固定 13 筆，列出原始狀態和初始分類；不讀秘密、不改資料。
2. `node scripts/wdi-observation-status.js task /private/status-task.bundle` — 生成 pinned 任務及 responseTemplate。
3. 獨立 agent 實際研究；可用 `node scripts/wdi-observation-status.js capture "官方 HTTPS URL" /private/evidence-01.bundle` 取得有限 UTF-8 文檔（單份 128 KiB，全部文檔合計 640 KiB，最多 26 份）。拒絕非 World Bank host、重定向、憑證 URL、非文字格式、HTTP 失敗、超時或超限；遇到不能擷取的文檔保持 unspecified，不猜測。
4. 複製 responseTemplate 到 private response.bundle（JSON.stringify(value,null,2) 和末尾 LF）。填寫真正 provider/model/runId 與 completedAtUtc，將使用的捕捉文件放到 documents 陣列。在 rows 填分類、basis、20–400 字理由，以及正面證據的 documentSha256、classification、locator、逐字 excerpt（單行，30–1200 字）。全部固定 13 筆逐筆填寫，不能添加或省略。只使用實際取得的文件；正面證據最多兩份且一致，矛盾證據兩份且相反，缺乏證據不得偽造。不可填改 digest、原始數值或快照。各日期不得晚於覆核完成時間。
5. `node scripts/wdi-observation-status.js sign /private/response.bundle muse-independent-reviewer /private/existing-agent.pem /private/signed-status.bundle` — 原有已登記 Ed25519 key 執行 domain-separated 簽署，無新的登記、不換 key。
6. `node scripts/wdi-observation-status.js verify /private/signed-status.bundle` — 驗證現有啟用公鑰、嚴格 canonical JSON、任務 digest、固定觀測/原件 digest、涵蓋率、字節、逐字引文及分類一致性；只輸出聚合統計，publicationAllowed 始終 false。
7. `node scripts/wdi-observation-status.js handoff /private/signed-status.bundle /private/status-handoff.bundle` — 產生對應 Stage 53B response 的逐筆 status 檢核**建議**，附引用網址、摘要、document SHA-256；agent 必須獨立採納或修改，自己填寫及簽署原有完整 Stage 53B response，再由 Stage 53D queue 提交流程驗證。**不修改、代簽、上傳 Stage 53B response，不建立 PR，不代替其餘 68 項檢核及既有閘口。** 此階段不是新版強制發布政策，原有 Stage 53B/53D 路徑仍不變。沒有充分證據時，首批仍不可強行變成 reported。日後若真正需要發布 unspecified 類別或將 estimated/forecast 列入候選，須另行版本化資料契約、分區及發布政策，不能藉本工具修改先前資料。

## 測試

使用已登記固定任務真實凍結資料重演分類，使用明確標記的 synthetic 文本及臨時 key 檢查流程。測試未對官方 API 發出真實請求、未操作 Muse 私鑰、未聲稱完成任何 13 筆正式覆核、沒有上傳文件或發布。原 Stage 53B task digest 必須保持不變。
