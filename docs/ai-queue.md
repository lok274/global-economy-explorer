# Stage 53D — GitHub-Native Asynchronous Multi-Agent Review

無須外部 AI agent 提供 HTTPS 服務端點。GitHub 作為任務傳輸及原子協調平台，外部 AI agent 只需能主動存取 GitHub API、執行 Node.js 22+ 工具及獨立覆核。Stage 53B 的簽署、逐項檢查、精確 13 筆、同 repo/單檔 PR、GENESIS 和正式發布閘口不變。53C 的外部 HTTPS route 不依賴也不取代；本候選獨立從 PR #40 已合併狀態開發，若合併另一候選後須重做 acceptance/runtime 版本化及驗證。

## 角色與啟用（一次性）

1. 協調端、獨立覆核端使用不同受控環境及限 `lok274/global-economy-explorer` 的 GitHub App installation token 或 fine-grained token（Contents write、Pull requests write；查讀任務及 PR）。只讀查狀態可使用讀權限。必要時給協調端 Actions write（僅派發候選準備）。
2. 設定 `AI_QUEUE_GITHUB_TOKEN` 和 `AI_QUEUE_AGENT_ID`。現用已登記 ID `muse-independent-reviewer`；不要生成替代私鑰。私鑰只允許 agent 持有，設定 `AI_QUEUE_KEY_FILE` 為 repo 外安全 .pem 路徑。不得在對話、命令參數、GitHub issue、分支、PR 或 log 傳送秘密。保護 gh-pages，限制 bot token 權限及 queue/evidence refs 的修改與刪除權限；未驗證 GitHub 端 ruleset 已設定。
3. 每次呼叫前，以受信任程式的最新 gh-pages 乾淨工作樹執行；工具比對 HEAD 與 GitHub current base，非 GENESIS、最新批次已變、停用簽署器或 base 移動時停止。不要執行 queue 分支或 PR 的程式碼。
4. 協調端執行 `node scripts/wdi-ai-queue.js enqueue`（可由外部受信任 scheduler 定期執行）。單一 base SHA + 固定 task digest + signer ID 產生唯一 job ID。相同任務不重複建立。任務只是一個指向 base 的 queue ref，不含私人備註/證據。
5. 外部 agent 用以下其中一種模式主動輪詢。

### 無人值守 worker

在 agent 的獨立環境配置 `AI_QUEUE_REVIEWER_MODULE` 為 repo 外可信 .cjs 模組（不需要 HTTP server）。模組 export async function，輸入 repository、baseSha、task、responseTemplate、signal。它須使用實際獨立 AI／資料取得能力讀取 pinned source、官方 URL、原始及正規化值；逐項回傳 Stage 53B **unsigned canonical packet**，包括真實 provider/model/runId、完成 UTC 時間、13 筆行及 81 個檢核結果。無足夠證據用 uncertain/fail；決不能填 synthetic pass。SDK 不包含、也不假裝擁有模型或瀏覽能力。模組是經操作方信任的本機程式，可以讀取其環境；須防止 prompt injection，並限制模型與網絡權限。signal 是 cooperative cancellation，部署時另設 60 分鐘程序硬 timeout。

在外部 scheduler 每隔合理間隔（例如 5 分鐘）呼叫 `node scripts/wdi-ai-queue.js worker`。若已有其他 lease、已 blocked、已 exhausted 或未有任務，直接返回，不需真人逐批確認。若上一個 worker 準備好合格結果但未成功開 PR，worker 會重演結果並補回 PR。

### 獨立 AI agent 有 GitHub/CLI，但無模型 callback

- `node scripts/wdi-ai-queue.js claim /private/assigned.bundle`：只成功領取者獲得完整 task 和 responseTemplate；ticket 私人本機保存。各次使用新文件名。
- Agent 逐筆讀取 pinned repo 檔、官方來源及實際原始數據，填寫 canonical unsigned JSON（兩空格及末尾 LF，句子不得洩密）。不用將私鑰或任務上傳到外部共享平台。
- `node scripts/wdi-ai-queue.js submit /private/assigned.bundle /private/result.json`：自動核對 lease、逐項驗證、以原有註冊 key 簽署；全部通過才建立證據 PR。
- `node scripts/wdi-ai-queue.js status`：安全狀態與計數，不輸出私鑰或原始回覆。
- `node scripts/wdi-ai-queue.js recover`：已簽署通過結果可重演並補建 PR，不重新覆核、不需私鑰。可選 `AI_QUEUE_PREPARE=1` 並給 Actions write 權限，**僅首次建立已驗證證據 PR** 後 dispatch 既有 wdi-publication.yml ai-prepare read-only workflow；artifact only，永不部署。若 dispatch 失敗或 crash 後 PR 已存在，可直接以該 PR 及固定 packet path 使用既有 ai-prepare workflow，不盲目重複 dispatch。

## 持久任務狀態及防競態

- `ai-queue/job-{64hex}`：指向 exact gh-pages base；不寫任何工作樹檔案。GitHub refs create-only 不更新、不刪除、不 force push。
- `ai-queue/claim-{job}-{1..3}`：單一新檔 ai-queue/claim.json 的隔離 commit，含 256-bit nonce、job/base/task/agent、attempt、60 分鐘租約、Ed25519 簽署。先到先得的原子 ref 創建，不可搶占未過期 lease。過期才有下一次 attempt，最多三次（無限重試不允許）。回讀 parent、exact 單檔 diff、blob、head、簽署、時序，出現破損、gap 或重疊直接 fail closed。
- `ai-queue/result-{job}`：唯一 terminal ref，已簽署 claim digest、時間和計數；不完整或有疑問時只儲存聚合計數，**blocked 為終態**（不可重試到 pass）。全部通過才儲存可公開的 Stage 53B signed packet 供獨立重演及 crash recovery。此 ref 和 claim refs 永不合併。所有資料均公開 repo 的候選證據；不包含未公開私人研究紀錄。
- `ai-evidence-{job}`：只新增 `review-submissions/ai-queue-{job}_ai.json`，同 repo non-draft PR 指向精確 gh-pages，讀回 PR、blob、signer、13/13 閘口和 outstanding changes requested。相同 terminal 只建一次，若中斷重跑會補建，已存在時驗證原 PR；不改寫原有 ref/PR、不合併。
- 鎖競態以 create-only GitHub refs 和唯一 terminal ref 實現；REST 物件建立在 ref 之前，失敗可能留下不可達 Git 物件，不能保證模型呼叫 exactly once。租約逾時可能出現重複計算，但不會由此工具建立多個 terminal/evidence refs。GitHub 管理員/其他 write token 仍可篡改 refs，須配置保護規則。任何錯誤、權限不足、網絡或時鐘不一致均 fail closed；外部 scheduler 重試，過期最多三次。簽署僅驗證持有對應 key，並不證明模型身分、真實獨立性或統計事實正確。沒有實際 agent callback/CLI 存取就不會進入真實自動覆核。

## 測試與限制

測試使用暫態 synthetic Ed25519 key、假 GitHub transport 及假 reviewer；不建立實際 queue/job、不執行外部模型、不上傳私人資料、不改動已登記 agent 或正式數據。既有受信任發布工作流仍是候選準備，沒有自動發布。本階段沒有外部 scheduler 或憑證的部署/啟用；聊天式 agent 若不能自主輪詢/執行 GitHub CLI，只能用 claim/submit 半自動操作。
