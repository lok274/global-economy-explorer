# Stage 51 — Official Research Data Release Rehearsal（正式研究數據發布演練）

目標：將已登記、但尚未經真實人工覆核的 WDI 資料縮小成一個可管理的首批候選，取得**可逐筆檢查及獨立重演的私人清單**。本工具只處理 genesis（無正式交易、無正式觀測）及最新已登記批次。首次正式發布後的更新或回滾，仍使用既有可信發布管線。這不是發布計劃／批准／授權工具，不能輸入 apply，亦不會建立正式快照、交易、正式映射、批准、授權留言或 Claim。

## 建議首次試點

Stage 50 驗收後，最新批次 `WDI-CORE-921E25BD81C51A40EC453299` 有 715 筆草稿，712 A、3 C；全部有同源複查，但品質 A 不代表人工證據或已發布。建議用 2024 年名義 GDP 的 13 筆（`gdp_nominal/2024/reported`）做首批演練，含 1 筆財政年及 1 筆區域聚合；保留其限制，不能假定共同參考期間、可比性或 reported 分類正確。未獲真實覆核時，13 筆均未授權。這只是試點建議，不表示必須正式發布整組；可另以精確 Observation IDs 明確選取最多 40 筆。不要加總兩個重疊的 WDI 批次。

## Node 22+ 本機操作

在最新可信來源 checkout 中：

```powershell
# 列出已登記批次的精確 indicator/year/mode cohorts 與機器品質統計
node scripts/wdi-release-rehearsal.js catalog --batch WDI-CORE-921E25BD81C51A40EC453299
# 先建立一個不在任何 Git 工作區的私人資料夾；輸出不得已存在。
node scripts/wdi-release-rehearsal.js rehearse --batch WDI-CORE-921E25BD81C51A40EC453299 --cohort gdp_nominal/2024/reported --output C:/PrivateReview/pilot.bundle
node scripts/wdi-release-rehearsal.js verify --report C:/PrivateReview/pilot.bundle
# 完成實際本機覆核後，請另輸出新版報告，並提供原始封包檔案
node scripts/wdi-release-rehearsal.js rehearse --batch WDI-CORE-921E25BD81C51A40EC453299 --cohort gdp_nominal/2024/reported --packet C:/PrivateReview/review.json --output C:/PrivateReview/pilot-reviewed.bundle
node scripts/wdi-release-rehearsal.js verify --report C:/PrivateReview/pilot-reviewed.bundle --packet C:/PrivateReview/review.json
```

`--cohort` 與 `--ids ID1,ID2` 必須二選一；拒絕默選全批、重複 ID、未知 ID、空選取或超過 40 筆。包含不符合品質要求的列時保留明確阻擋理由，不暗中丟棄或轉換缺失為零。估計與實績分開，保留原始單位、期間、方法、範圍及引證。選取和排序固定。

報告為 UTF-8 單行 JSON（.bundle，512 KiB 上限），包含批次 manifest SHA、來源版本、來源與逐筆原始 Observation/Citation 雜湊、原始／轉換後數值、缺失與品質限制、覆核清單、目前 genesis snapshot 及 ledger digest、擬定比較映射和模式計數。報告不包含使用者覆核備註／帳戶、原始 review 封包、授權字串或 GitHub 憑證；如果提供本機 review JSON（最多 4 MiB），只記錄原件 SHA 與逐筆未驗證狀態。CLI 專用 .bundle 已忽略並禁止公開提交；僅接受私人目錄、常規檔案、不可覆寫、不讀 symlink。生成後只輸出摘要，不將報告上傳或放進 CI artifact。

verify 重新讀取當前已登記的 pinned manifest、原始快照、正式交易鏈和指定 packet，重建全部報告；對舊來源版本、改寫／自簽的聲稱、遺失／更換 packet 或不同 acceptance scope 皆拒絕。雜湊不是簽章、身分或發布權威。當來源或程式 scope 改變時須重新生成報告。只有當所有選取列完成本機候選，狀態才是 local-review-selection-complete-awaiting-remote-authority；publicationAllowed 永遠 false。

## Stage 52/53 接續門檻

1. 先核對選取範圍、每筆原始數值、引用、實際報告／估計身分、財政年／聚合限制、原始機構授權。以既有工作台記錄真實來源 3 項與逐筆 6 項覆核；不可預填虛構批准。
2. 由真正有權限的**獨立 reviewer** 逐筆覆核並 approve 只包含實際 review packet 的精確 PR head。這一步依既有 [quality-review-workflow](quality-review-workflow.md)。
3. 走既有 [可信正式發布管線](publication-pipeline.md) preview；另一位真正有權限的 maintainer 核對 exact plan SHA 並授權。不得將本演練 digest 當作正式 plan digest。
4. 只在使用者明確授權且真實證據／權限均成立後進行正式 apply、重新測試、獨立發布 PR 與部署。不可跳過實際人員身份與授權。

## 驗收

`node tests/release-rehearsal.test.js` 核驗真實凍結候選的完整選取、模式、缺失、來源變動、錯誤/過時本機包、私有輸出、重演及竄改拒絕；只在測試程序記憶體中使用假身份，走現有 pure promotion/transaction/replay/rollback 比對模式和擬定比較映射，核對原始正式檔案前後完全一致。這不是真正核准或發布。日後非 genesis 仍保留 pinned fixture 回歸測試、CLI 拒絕已過期首批演練。本功能無新增網頁 JavaScript，保持現有效能上限與 runtime 保留政策。
