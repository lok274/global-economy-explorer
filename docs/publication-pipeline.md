# Data Publication & Promotion Pipeline（正式資料發布及晉升機制）

> Stage 53B: the following describes the original human-review policy. The optional [signed AI-only pilot](ai-agent-review.md) uses separate explicit evidence/authorization semantics without per-batch human review or confirmation. Historical human policy remains unchanged.

政策：`wdi-publication-1`。本期支援已登記 WDI 批次的 Observation、Source、Citation；不自動發布 Claim、新 provider、教學數據或缺失數值。初始交易紀錄為空，正式資料仍為 0 筆。品質等級 A 不等於人工覆核。

## 1. 獨立角色及資料狀態

`raw → staging draft → quality check → local review packet → exact GitHub PR approval → publication preview → separate maintainer authorization → local formal snapshot → validation → explicit deploy`

- ETL 編輯者保留完整原始快照、轉換、來源和逐筆引證。
- 獨立覆核者（GitHub write/maintain/admin，非 PR 提交者、非資料編輯者）須完成來源三項、逐筆六項覆核清單，並真正 APPROVE 指定 PR head。
- 最終發布者（GitHub admin/maintain）須與獨立覆核者不同。他／她核對具體數值、原始引證、修訂差異、資料分類及比較映射後，才發出精確授權文字。
- 機制不代替專業統計判斷、不自行寫出證據備註。B、C、未覆核、過時、退回或拒絕均不能晉升；null 留在原始草稿。
- release date 採發布候選建立當日 UTC，實際網站上線可能較晚。原始 WDI 更新日期、擷取日期及資料參考期不會被覆寫。

## 2. 最簡操作（GitHub）

1. 從 [待覆核工作台](https://lok274.github.io/global-economy-explorer/wdi-review.html) 匯出覆核 JSON，按 [品質覆核流程](quality-review-workflow.md) 提交 review-only PR（目標 gh-pages，同 repo，只新增一個 review-submissions JSON）。獨立覆核者實際 approve 該 head，PR 保持開啟。
2. 開啟 Actions → [WDI formal publication and rollback preparation](https://github.com/lok274/global-economy-explorer/actions/workflows/wdi-publication.yml) → Run workflow（gh-pages）。operation 選 preview，輸入 PR 編號、封包路徑、逗號分隔的 Observation IDs、發布理由。亦可明確輸入 ALL_APPROVED_CANDIDATES（只選最新合資格候選，不是整個批次）。絕不默選全部。
3. 下載 artifact 內 plan.json，核對 selectedIds、changes（新／舊 ID、值、年份、狀態）、comparisonMappings（來源／系列／方法／範圍）、counts、前一正式版本、封包與 manifest SHA-256、PR exact head。planSha256 是整個計劃的確定性雜湊，不是簽名。
4. **另一位 admin/maintain 維護者**在同一 PR 新增一則完整、無額外文字的留言，內容精確等於 plan.json 的 authorizationComment，即 `AUTHORIZE WDI PUBLICATION <SHA-256>`。不可編輯舊留言；同一 digest 只能有一則。留言必須在獨立審查批准後、計劃同一 UTC 日期。任何 base/head/批准/選擇/理由/日期/映射改變必須重做 preview 及授權。
5. 再運行 authorize（其餘輸入完全相同；expected_digest 為 planSha256）。工作流一律只讀，再次查 GitHub API，核實真正 PR 批准與權限、留言、最新 gh-pages base；產生候選 artifact。**這一步不是正式發布，不能直接 copy artifact 當作授權。**
6. 維護者從乾淨的 gh-pages checkout，執行下方 apply（同樣再次即時驗證 GitHub）。確認本機正式資料檔案、ledger 及差異，生成版本資產，完整測試，再明確提交並部署。不要合併 review-only PR 先於 apply，避免 base 改變。
7. 檢查網站 Learn → 來源與資料狀態、WDI 頁及正式 CSV/比較/M12。部署後才關閉 review-only PR。不要刪除原始快照、舊 commit 或歷史 release ledger。

## 3. 本機 CLI（Node 22+、Git、GitHub CLI）

Windows PowerShell 示例（將 PR、路徑、理由、ID、digest 替換為**真實**值；從乾淨 gh-pages branch 並更新至遠端最新 commit）：

```powershell
git checkout gh-pages
git pull --ff-only
$env:GITHUB_TOKEN = gh auth token
node scripts/wdi-publication.js preview 123 review-submissions/actual.json "OBS.ACTUAL1,OBS.ACTUAL2" "具體發布理由"
# 審閱 publication-output/plan.json 並由另一位實際維護者留言
# 移走本機 preview 輸出資料夾以避免覆寫，再重新執行 apply
node scripts/wdi-publication.js apply 123 review-submissions/actual.json "OBS.ACTUAL1,OBS.ACTUAL2" "具體發布理由" "<真實SHA256>"
node scripts/partition-inventory.js --write
node scripts/acceptance-release.js --write
node scripts/runtime-release.js --write
npm test
node scripts/wdi-publication.js verify-authority
git status
git diff --stat
Remove-Item Env:GITHUB_TOKEN
```

preview/authorize/apply 的輸出資料夾 publication-output/ 已 gitignore；每次指令拒絕覆寫既有輸出。移到其他位置或刪除上一次本機輸出前先保留所需備份。apply 僅修改正式 source 檔案及 ledger，保存舊內容於 publication-output/backup；不自動 git add、commit、push。若未完成驗證不可提交。上例不含實際帳戶 token；不要將 token 存入 repo、備註、瀏覽器或輸出。token 須有 repo contents / pull requests / issues 讀取能力。

## 4. 資料契約及隔離

- data/publication-ledger.json：append-only 交易鏈。每次記錄精確計劃、base、packet SHA/git blob、原始封包 bytes（Base64）、真實 PR reviewer/review/head、獨立授權 comment ID／帳戶、版本及前後 snapshot SHA-256；由純運算重播恢復全部歷史。
- data/evidence-registry.js + data/partitions/published/{reported,estimate,forecast}.js：唯一正式資料輸入，從交易鏈確定性生成，不手編。覆核備註、來源日期、單位、人口／地理／期別、機構估計標籤及精確 citation 不改寫。
- data/publication-state.js：只有目前 release ID、分區數量、批次發布數、snapshot hash 及已授權比較映射；主站不載入 ledger、raw 或 staging。
- 有值逐筆放行；既有 engine 仍要求可比口徑、共同年份、狀態、來源版本及其他比較條件。晉升映射依已授權選定資料的 exact tuple 自動派生，不能使用任意新 mapping。來源版本間的同口徑修訂只允許在新版本不早於舊版、地理／期間／單位／方法／成員一致時替換；同 ID 不能重複晉升。保存替代前後 ID 與數值；不造 dangling supersedesId。若不同狀態，分區獨立保留。
- 新版本化 runtime assets 由既有發行工具生成，每次部署有獨立 cache key；歷史 runtime 保留。
- 正式發布與研究角度完成度分離：原始統計登記不是 Claim、不自動增加完整研究內容或人工階段驗收。

## 5. 回滾

從可信 gh-pages 最新 checkout，選擇歷史 release ID（或 GENESIS 代表空初始版本）。在本 repo 指向 gh-pages 的指定 PR 中由真實 admin/maintain 另行確認。可用現有已關閉 PR 作回滾授權討論。

```powershell
node scripts/wdi-publication.js rollback-preview 123 GENESIS "具體撤回原因"
# 維護者核對移除／恢復 ID、目標 hash；留言 AUTHORIZE WDI ROLLBACK <精確 SHA-256>
node scripts/wdi-publication.js rollback-apply 123 GENESIS "具體撤回原因" "<真實SHA256>"
node scripts/partition-inventory.js --write
node scripts/acceptance-release.js --write
node scripts/runtime-release.js --write
npm test
node scripts/wdi-publication.js verify-authority
```

回滾生成新交易，不刪除過去交易，不改原始 review 或 publication date。只可還原確實出現在歷史鏈中的狀態，不能任意填寫目標資料。若使用 GitHub workflow，rollback-authorize 只產生候選；仍須本機 rollback-apply 再驗證及部署。

## 6. 驗收、防繞過及限制

- offline gate：每次 npm test 重播全部歷史、核對 packet 和 snapshot hashes、核驗日期、選取、來源、契約、映射、交易 ID；以逐字比對阻止任意手編正式檔案。CI 比對指定前一 gh-pages commit 的 ledger，拒絕改寫或移除舊交易；每次發布只容許一筆綁定該 base 的新交易。雜湊／本機測試**不代表人類身分核實**。
- online verification：正式發布前 live attestation 及兩次 authorization；CI 另透過 GitHub API 驗證當前相關 release 的實際 comment、review 及原始 blob。若證明被編輯、刪除、撤銷、來源 PR head 改變、相關人員權限變更或 API 不可用則失敗；需人工調查，不自動發布。
- GitHub Actions 只有讀取權限，執行可信分支程式，從 PR 只讀 JSON，不 checkout 當中程式。沒有自動 push，沒有將權限放在公開瀏覽器。
- 目前未改 repo branch protection；擁有直接寫入權者仍可繞過工作流或修改程式，所以必須由管理者保護 gh-pages、要求 CI 通過才合併、限制直接 push。CI push 後檢查本身不保證網站尚未部署。
- 首次正式晉升及正式回滾仍待真實帳戶操作。測試使用假身分／本機 fixture，不是官方發布或真實 reviewer；目前沒有任何已授權交易。備註和 PR 都是公開資料。
- 目前 ledger 上限 32 MiB／1000 筆交易，達上限須升級至分區歷史登記冊，不會靜默截斷。無自動調度、自動上線或自動回滾；每次必須明確授權。未來擴大非 WDI provider、主張與證據遷移需新政策和獨立驗收。

管理介面： [治理及審計控制台](governance-console.md) 提供只讀發布紀錄、正式版本明細及回滾追蹤；既有 acceptance-release --write 會先更新治理投影，不會改變批准或授權。
