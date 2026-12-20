# Stage 53F — OpenAI API autonomous independent review runner

本階段只加入受控 Node.js runner 和預設停用的 GitHub Actions 排程。沿用 Stage 53B/D/E 的固定 13 筆、81 項檢查、既有 Ed25519 registry、create-only queue、GENESIS 閘口和候選政策；不更改正式資料、Muse 登記、既有 queue refs 或正式發布政策。OpenAI API key 只是模型服務認證，不能替代 Ed25519 簽署，不可以冒用 Muse 私鑰。模型使用新的無歷史 Responses API 請求；API key 所有者/runner 管理者仍控制流程，故無法僅由此佈署證明獨立治理或模型身分。若需要管理上的獨立性，應由不同受信任操作方控制獨立 runner、金鑰與 GitHub App/token。

## 操作界限及費用

本候選依使用者授權新增明確、獨立審查的版本化安全政策擴充：security/workflow-policy-extension.js 固定唯一新 workflow 的 SHA-256、+1 workflow 及 +2 原有 pinned Action 使用；原有歷史安全索引及 CSP、Action pins、permissions read-only 仍不變。不同檔案、額外 workflow 或 digest 改動需再審查。只有當 workflow 已審查並合併到可信基準、repository variables 明確啟用、精確指定 base SHA、獨立 signer 已在可信 registry 登記、全部憑證有效，才會建立或領取任務。每次 lease 最多一次 Responses API 請求，最多三次 queue lease；HTTP 429/5xx、拒絕、截斷、缺漏或異常回覆停止，不在同一 lease 盲目重試。若有完整 blocked terminal，不重試至 pass。基準更動後停止（即使排程仍開啟），須重新設定本批指定 SHA；此為避免每次程式合併觸發新的 API 消費。Schedule 只在預設分支執行，亦可手動 dispatch；GitHub Actions 排程可能延遲或停用。

使用 Responses API 固定 HTTPS origin、store=false、background=false、strict JSON schema、World Bank domain filter、最多 16 次內建工具呼叫、18,000 output tokens（包含推理 tokens）、192 KiB request、2 MiB response、25 分鐘 request/研究總期限；僅能使用 Web Search，沒有 shell、任意 HTTP 工具、GitHub 寫入工具或外部 callback。建議模型為 `gpt-6.3-astra`，須確認 API project 實際有權使用該模型及 Web Search/Structured Outputs；可選其他支援相同功能的 gpt-* API model，但須在 registry 精確匹配設定值，不會自動降級或切換模型。API response ID 作為 runId；response.model 必須等於設定值或同名日期快照。API usage 另外計費，token/工具上限不保證固定價格，逾時也可能計費；請在 OpenAI project 設成本/速率限制及警報（預算通知不一定硬停）。不要在測試 PR 環境使用真實 credentials。

只有固定已公開的 WDI 任務（含凍結數值、來源 URL、摘要及 hash）和最多 15 個固定 World Bank JSON 捕捉結果（合計 96 KiB）會送予 OpenAI，無私人筆記、登入資料、原始私人 evidence bundle 或 signer key。API store=false 不表示零資料保留，使用前應確認 OpenAI 服務條款及資料控制。模型的工具來源清單和實際捕捉成功的 URL 才可支援 pass。Live source/row 的版本、數值、country、series、year、status 必須精確符合凍結值，否則 sourceIdentity/rawRecord/citation 的 pass 降為 uncertain；即使同值亦不代表實報值。Stage 53E status 必須經實際重新擷取官方文字和逐行字面證據重演，證據不足則不保留 pass；分類矛盾則 fail。模型不得補寫 numeric values 或 task digest，包裝器填入固定任務和實際 API 回應 ID，逐項原有 schema 再驗證。API 搜尋引用與字面 replay 不證明文義正確、來源統計權威或真正獨立，只提供保守資料門檻。捕捉文件留在記憶體，不上傳 GitHub 或保存私人 sidecar。若捕捉失敗、官方文檔不是可解析格式或版本已變，應保留 uncertain。此批空白 flag 很可能全數維持 unspecified。

## 一次性安全設定

1. 先審查及合併本 runner 的程式／安全政策擴充 PR（依既有候選/CI 程序）。不要在未受信任 PR、fork 或 queue branch 中放 credentials。
2. 在獨立操作環境使用 Node.js 22+，從可信乾淨 checkout 生成**全新**簽署器（不要重用 Muse）。例：

   ```sh
   node scripts/wdi-ai-review.js keygen openai-independent-reviewer OpenAI gpt-6.3-astra /private/openai-review.pem
   ```

   替換 /private 為已存在、repo 外受保護私人目錄。只分享 CLI 輸出的公開 JSON entry，加入 `scripts/publication/ai-review-trust.json` 的 agents 陣列，保留舊 key，另行走受信任的登記 PR、acceptance/runtime 版本生成和 CI。不要提交 .pem。公開登記合併後再取最終 gh-pages SHA。
3. **僅在安全政策擴充審查合併後**，Repository Settings → Environments 建立 `independent-ai-review`，限制部署分支為 gh-pages；只允許可信管理者修改工作流程。若要無人值守，不要求逐次人類 approval。將下列值各自設定為該 environment 的 Secrets（不是 Variables、repo files、workflow inputs 或聊天）：

   | Secret | 值 |
   | --- | --- |
   | OPENAI_API_KEY | OpenAI project 的 API key（只需可使用 Responses API 的權限） |
   | OPENAI_REVIEW_SIGNING_KEY | 第 2 步的新 Ed25519 PEM 完整文字 |
   | OPENAI_REVIEW_GITHUB_TOKEN | 獨立受限 GitHub App installation token 或 fine-grained PAT，僅本 repo、Contents write / Pull requests write（及必要讀權限） |

   短效 App token 需由外部可信環境定期更新/簽發，本 workflow 不實作 App token 自動換發。建議限制 gh-pages 直接推送、保護 refs、只允許必要 App/token 操作獨立 queue/evidence refs，避免廣泛 PAT 權限；GitHub 管理員仍可能修改 workflow/credentials。Secrets 不接收 PR input，亦不讓模型取得任何 GitHub token/PEM。另用 scoped token 以避免 GitHub workflow 自身 token 所建 PR 需額外啟用 CI。
4. Repository Settings → Secrets and variables → Actions → Variables（repository 級，非敏感值），設定：
   
   | Variable | 值 |
   | --- | --- |
   | OPENAI_REVIEW_AGENT_ID | openai-independent-reviewer |
   | OPENAI_REVIEW_MODEL | gpt-6.3-astra（須與登記及帳戶能力一致） |
   | OPENAI_REVIEW_BASE_SHA | 登記合併後可信 gh-pages 的完整 40 字元 SHA |
   | OPENAI_REVIEW_ENABLED | true（最後才啟用；false 即停用下次執行） |

5. **僅在排程工作流程已審查合併後**，Actions → WDI OpenAI independent review runner → Run workflow（gh-pages）。之後每小時第 13、43 分鐘輪詢；無新 base、已有有效租約或 terminal 時不重複呼叫模型。Actions 只輸出 job ID、狀態、聚合 counts、PR 編號（若存在）；不記錄模型原始輸出、證據文件及秘密。若要立即停機，同時取消進行中 workflow 並設 enabled=false；已建立 lease/terminal 仍須保留。
6. 若所有 81 項均通過、13 筆均合格，沿用已簽署 queue terminal 結果建立單檔 evidence PR，**不合併、不自動 dispatch 正式發布**。可另行使用原 `ai-prepare` 工作流程準備候選。若 blocked，只會寫入不可修改的 aggregate counts，不會公開詳細覆核文件；不是正式數據。已過期舊 Muse queue 不修改，也不代替其覆核身份。No private evidence upload, no merge, no deploy.

外部獨立 runner 亦可直接使用 `node scripts/wdi-openai-review.js`，同樣的 environment 變數及 `AI_QUEUE_GITHUB_TOKEN`（在 Actions 映射自 OPENAI_REVIEW_GITHUB_TOKEN）；須在乾淨當前 gh-pages checkout，使用自身受控排程和秘密儲存。若 true，但 API 配額不足、模型不可用、證據不足或簽署器未登記，runner fail closed 或 blocked。不要輸出秘密來診斷。

官方文件：
- https://developers.openai.com/api/docs/quickstart
- https://developers.openai.com/api/docs/guides/structured-outputs
- https://developers.openai.com/api/docs/guides/tools-web-search
- https://docs.github.com/en/actions/security-for-github-actions/security-guides/using-secrets-in-github-actions
- https://docs.github.com/en/actions/how-tos/write-workflows/choose-when-workflows-run/trigger-a-workflow

## 驗收

`node tests/openai-review.test.js` 使用真實 frozen task、合成 API transport、臨時 Ed25519 key 和假 queue refs，檢查輸入／回應 bounds、拒絕、來源及時間的保守降級、Stage 53E 重演、secret 隔離、模型與簽署器匹配及 blocked terminal 不再呼叫。測試中的 synthetic evidence 不能作真實來源或簽署。未使用 OpenAI API key、未呼叫付費 API、未配置 GitHub Secrets、未登記新 key、未建立真實 OpenAI 任務、未正式發布。
