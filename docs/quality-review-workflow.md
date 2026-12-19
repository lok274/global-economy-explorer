# Data Quality & Review Workflow v1

> Stage 53B: the following describes the original human-review policy. The optional [signed AI-only pilot](ai-agent-review.md) uses separate explicit evidence/authorization semantics without per-batch human review or confirmation. Historical human policy remains unchanged.

## 用途和信任邊界

為已登記、原始 SHA-256 驗證通過的 WDI 批次提供可重現的機器品質評級及逐筆覆核事件。**A 級不表示數值經人工證實、可比較、已核准或已發布。** 不增加正式研究覆蓋，不自動生成 Claim，不變更任何原始、草稿、教學或正式分區。

網站採 GitHub Pages，沒有獨立登入後端。瀏覽器自行輸入 GitHub username 不是授權資訊。瀏覽器封包及本地報告一律 `local_unattested`、`identityVerified=false`、`approvedForFormalUse=false`；當前使用者的覆核決定只在其本機及匯出檔，不是全站的已核准記錄。不得填寫密碼、token、敏感個人資料；GitHub repo/PR 公開。

## 品質規則

只對 staging Repository 已核對 manifest pin、原始檔 SHA-256、完整格點、逐筆 Citation、Source/Observation 契約和零發布投影的快照計算。錯誤資料批次整體封鎖，不顯示假造 D 級或空統計。

| 等級 | 機器條件 | 覆核處置 |
|---|---|---|
| A | 有值、同來源第二次 API 查詢成功 | 可進行逐筆擬核准；仍須獨立核對來源、實際狀態及口徑 |
| B | 有值但缺第二次 API 查詢 | 可記錄待修正／不建議發布；補查前不可擬核准 |
| C | API 明示 value=null（與 0 不同） | 保留缺失；同源複查完成、來源及全部清單確認後可記錄「確認來源明示缺失」，不可擬核准數值 |

機器等級不是主觀權重分數：A/B/C 互斥，C 優先；另顯示實際雙查詢覆蓋以及正式映射缺口。缺第二次查詢、未核准比較系列/方法/範圍映射、擬定 reported 分類、ILO estimate、財政年、區域成員均以具體限制提示。B/C 並非來源機構的整體品質評價。驗收時以 715 筆為母數，不把兩個重疊批次加總。

| 已登記批次 | A | B | C | 同源複查 | 缺正式比較映射 |
|---|---:|---:|---:|---:|---:|
| WDI-CORE-001 | 569 | 143 | 3 | 572 / 715 | 715 |
| WDI-CORE-921E25BD81C51A40EC453299 | 712 | 0 | 3 | 715 / 715 | 715 |

現在仍無任何獨立人工核准和 WDI 正式發布；兩批原始與草稿 bytes 均保持不變。

## 操作：瀏覽器本機覆核

1. 開啟 [官方統計待覆核資料區](../wdi-review.html)，選擇批次。查看品質 A/B/C、按指標分解及正式映射缺口。
2. 輸入將實際執行覆核的 GitHub 帳戶名稱，點擊「開始本機覆核」。請勿輸入密碼或 token。
3. 先逐項確認 Source：官方來源身分/版本/快照、授權及原始機構歸屬、統計定義及限制；附上具體實際證據／理由。若不符合，記錄待修正或拒絕。
4. 以經濟體、指標、年份、品質、缺失或本機覆核狀態篩選；每列點「詳情及覆核」核對原始記錄和 Citation。
5. 逐筆確認原值、引證、單位轉換、精確期間、資料狀態、涵蓋範圍/方法。六個清單項必須全數確認，加上 8–1200 字元證據說明，且 Source 已確認、完成第二次查詢，才可記錄擬核准候選或確認來源缺失。若不正確，記錄待修正/不建議發布及原因，而不是直接改動原始資料或擬定狀態。沒有「全部核准」操作。
6. 本機事件只能追加；新決定覆蓋顯示狀態，歷史保留在封包。若 Source 最新決定改變（包括重新確認），先前的擬核准和缺失確認均標示須重新覆核，不自動沿用。
7. 「匯出未驗證覆核封包 JSON」備份完整事件；「匯出品質及覆核報告」產生決定分布和映射缺口。封包可在同批次、同政策版本匯入；不得把舊批次或分歧歷史套入新批次。跨分頁存檔若有衝突則阻止覆蓋。瀏覽器儲存無法使用時只保留本次記憶體，離開前須匯出；清除草稿須使用者勾選已備份的確認框。此儲存不是耐久或加密的審計資料庫。

### 封包契約（未經身分核驗）

```text
schemaVersion, policyVersion, status=local_unattested
batchId, manifestSha256, sourceVersion
reviewerLogin, createdAtUtc
events[]:
  sequence, targetType, targetId, decision
  checks (固定布林檢查清單), note, recordedAtUtc
```

以 exact manifest SHA-256、sourceVersion、row/source ID 及政策版本綁定；檢查時間不得早於擷取、倒序或未來。reviewerLogin 只是自述帳戶名稱；事件序號保留過程，但本機內容可被修改，並非簽署或防竄改的獨立證據。上限 4 MiB、4000 事件；未驗證封包不能帶入 `published`、`identityVerified=true` 或任意額外欄位。用新的封包語義須維護舊政策驗證實作，不能默默接受不同版本。

## 操作：將本機封包交付獨立 GitHub 覆核

本機先驗證（不會確認真實身分）：

```bash
node scripts/wdi-review.js quality WDI-CORE-921E25BD81C51A40EC453299
node scripts/wdi-review.js validate <exported-packet.json>
node scripts/wdi-review.js validate-submissions
```

請由資料提交者建立 review-only PR（同 repo、非 draft、目標 gh-pages），只新增一個 JSON 檔，路徑 `review-submissions/<batch>_review_<github-login>.json`；不要把任何程式、正式資料、其他封包或內容改動混入。不要直接在 gh-pages 提交自行核准包。獨立覆核者需是封包宣告的真人 GitHub User 帳戶、與提交 PR 的帳戶不同，且有 repo write/maintain/admin 權限。在 GitHub 檢查完整封包和原始證據後使用 **Approve** 批准該 PR 的精確 head commit。

在 [WDI independent human review attestation](https://github.com/lok274/global-economy-explorer/actions/workflows/wdi-review-attestation.yml) 工作流程（只從 gh-pages 執行）輸入 PR number 和 packet path。工作流程只 checkout 可信 gh-pages 的執行 SHA，透過 GitHub 只讀 API 讀取 PR 的內容和審查紀錄；不 checkout 或執行 PR 內程式碼，不向 PR 發訊息、不 merge、不 push。只接受一個新封包、以 Git blob SHA 驗證精確 commit 的 bytes，重新檢查 staging 原始資料與封包事件，確認：

- PR 開放、非 draft、同一 repository、目標 gh-pages，資料版本基於可信 base commit；
- 精確 head SHA 的最新有效 APPROVED review，覆核者等於封包帳戶，與 PR 提交者 ID 不同，非 bot，具有相應權限，批准時間不早於封包最後事件；
- 沒有尚未處理的授權覆核者 CHANGES_REQUESTED；拒絕已撤銷、被替換、舊 head 或非當前權限之核准；
- 讀取結束再檢查 PR head、審查、覆核者權限，若改變即封鎖。

成功僅生成可下載的 `attestation.json`（30 日 Actions Artifact），綁定 review ID、reviewer ID/login、PR/base/head SHA、封包 SHA-256 和 Git blob SHA、核對時點、決定與映射統計。 `identityVerified=true` 代表核驗當刻 GitHub 帳戶與精確封包審查；仍是 `approvedForFormalUse=false`。GitHub 不會獨立驗證數值、授權、真正閱讀每項清單或人的真實身分，也不是加密簽署服務。不可將任意下載的 JSON 當作可信核准；需參照真實 Actions run/PR review，正式發布前重新查詢（核准可撤銷、權限及 head 可變）。如果目前只有一位維護者，須另邀具有適當權限的獨立覆核者；本次沒有改動 repo 權限或分支保護設定。

官方 API 參考：[Pull request reviews](https://docs.github.com/en/rest/pulls/reviews)、[Pull request files](https://docs.github.com/en/rest/pulls/pulls)、[Repository contents](https://docs.github.com/en/rest/repos/contents)、[Collaborator permissions](https://docs.github.com/en/rest/collaborators/collaborators)。

## 正式發布閘門（保持關閉）

目前所有 WDI 指標均缺少已核准 comparisonSeries（來源／指標／方法／範圍映射）。人工擬核准、結構驗證、真實 GitHub Approve 都不等於正式發布。新增 CI gate `validate-submissions` 在正式登記冊或分區出現 WDI Source（S1）、WDI ID / sourceRef 時阻止驗證；直到另一次明確批准、開發正式 promotion 流程及完整映射、契約、版本修訂回歸測試才可解鎖。未配置分支保護，CI 不能防止有寫權限者刻意繞過檢查；不能把靜態頁做成安全的即時多用戶資料庫。WDI 來源投稿、身份核驗工作流與正式研究產品保持分隔。

## 驗證

`node tests/quality-review.test.js` 使用真實凍結快照驗證品質統計；所有測試身份/核准事件及 GitHub API 回應均是合成 fixture，僅供離線測試，不寫入 GitHub/正式/本機使用者資料。含舊批次、空封包、跨批次、篡改、清單、缺失、來源重審、映射、GitHub review head、提交者、撤銷、權限、PR 檔案及審查競態。新增測試和正式 gate 納入常規 npm test/GitHub CI。真實 GitHub attestation 尚未執行：需使用者實際提交一個封包和獨立帳戶 Approve，不能由開發代理代替。

## 正式發布的下一步

已有 [正式發布與回滾 Pipeline](publication-pipeline.md)。review-only PR 的批准仍不直接發布；另由不同的 admin/maintain 帳戶審閱具體計劃、比較映射和同口徑修訂後發出精確 SHA-256 授權，才能建立正式候選及明確部署。未批准記錄保持原始 draft。
