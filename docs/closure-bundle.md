# Stage 48 — 覆核結案證據包及獨立重演核驗

只供本機獨立重演 Stage 40–46。結案只代表所選清單與計劃分組的精確配對；部分修補也可封裝，必須明示仍有缺漏。不是交付、人工覆核完成、證據真實性、身份認證或正式批准。

## 如何使用（Node.js 22+，無額外依賴）

請在公開儲存庫及任何 Git 工作樹之外建立私人資料夾；保留原始下載檔，另行複製並重新命名到同一輸入資料夾：

| 固定名稱 | 原件 |
| --- | --- |
| collection.json | Stage 40 集合快照 |
| findings-01.json 至 findings-08.json | 2–8 份 Stage 41 結果，依 Stage 42 當次原選取次序，包含重複份數 |
| reconciliation.json | Stage 42 核對摘要 |
| plan-manifest.json | Stage 44 再覆核計劃憑證（含 Stage 43 條件） |
| prior-receipt.json | Stage 45 修補前、尚有缺漏的原審計收據 |
| handoff-01.json 至 handoff-80.json | 1–80 份 Stage 46 修補後實際選取 Stage 36 交接清單，依當次選取次序，保留原收據所有輸入及重複份數 |
| progress.json | Stage 46 修補進度報告 |

編號必須連續、由 01 開始，不可混入其他檔案、資料夾或符號連結。只使用本人選取、可信的本機資料夾；工具不從 JSON 解析檔案路徑、不搜尋其他目錄。以下為 Windows PowerShell 範例，路徑自行更換：

```powershell
node scripts/wdi-closure-bundle.js pack --environment preview --input-dir "C:\ResearchPrivate\originals" --output "C:\ResearchPrivate\review-closure.bundle"
node scripts/wdi-closure-bundle.js verify --environment preview --bundle "C:\ResearchPrivate\review-closure.bundle"
```

須明確指定原件環境（production / preview / development）；同一批次及精確版本必須已登記於目前本機專案。不猜測環境、不連線取得新資料、不自動遷移舊批次。輸出父資料夾須存在且在 Git 工作樹外；只允許 .bundle 副檔名（內容仍是 UTF-8 JSON，既有 Git ignore 與安全分類禁止提交此類檔案），以獨佔建立方式不覆寫現有檔案。可行時採用 0600 權限，並須由本人控制私人資料夾的存取權限；Windows ACL 不由工具管理。**沒有加密，請不要提交 GitHub、同步至公開空間或分享給未授權人士。**

## 核驗契約

- 只讀封裝 24 MiB 上限；Stage 40、41、42 各 2 MiB、Stage 44/45/46 各 128 KiB、Stage 36 每份 16 KiB。以檔案描述元計量並拒絕非一般檔案、符號連結、錯誤大小及無效 UTF-8。
- 重新讀取本機已登記、指紋鎖定的 WDI 批次；重建 Stage 40 分母與集合，重新驗證 Stage 41 聲稱及 Stage 42 全部摘要，依原 Stage 44 條件重演 Stage 43 分組及 manifest。
- 按原 Stage 45 收據各輸入指紋由當次實際清單回放（一次使用一個位置，保留重複份數），獨立重新計算修補前及修補後的收據；完整重驗 Stage 46 報告，拒絕覆蓋倒退、虛假增加、次序或成員不符和即使重新計算外層指紋的篡改。
- 單一 gese-wdi-review-closure-bundle v1.0.0 物件包含 canonical 原件物件、來源／環境、重新計算的進度摘要、identityVerified=false、approvedForFormalUse=false，以及固定鍵序 UTF-8 JSON SHA-256（不含 sha256 欄位）。保留成員次序與重複份數，但不保留原始位元組、檔名或路徑。原格式的指紋及內容驗證不變；並非數碼簽署。
- stdout 只輸出核驗結果與彙總計數及指紋，不列觀測識別碼、聲稱或檔名；驗證失敗非零退出，不修改原件或任何發布狀態。CLI 不接收網頁輸入、不上傳、不發佈、不改寫儲存庫。
- 使用已合成聲稱的測試 fixture 驗證 715 筆全批次及 80 份清單上限；永不將本人真實證據包放入 CI 或 GitHub。網頁 JS 圖不包含此工具；維持 Stage 47 所有上限及現有 v21 容量政策。
