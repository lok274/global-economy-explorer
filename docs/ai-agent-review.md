# Stage 53B — Independent AI Agent Review & Automatic Candidate Policy

替代真人逐筆覆核及每批維護者確認的新途徑；保留歷史真人流程 v1 及現有回滾政策。**本次候選只開發程式，不發布或代為覆核任何記錄。** AI 路徑限定 genesis、已登記 WDI-CORE-921E25BD81C51A40EC453299 的 2024 名義 GDP 指定 13 筆。全部三項來源及每筆六項核對必須通過；任何不確定、缺失、矛盾、不同批次或不合 A 級的記錄使整批自動候選停止。不能把 API 空白狀態當作實績的證明；IND 財政年及 EUU 聚合成員必須另外核對，日後擴展範圍須另修政策。

## 信任模型

- 外部 AI agent 必須和資料整理工作分隔，由獨立工作階段及環境執行。供應商、模型及執行 ID 為自述，**不能單憑內容或簽名證明 AI 確實獨立、真的查閱了網頁或結論正確**。
- 本地驗證重演既有 frozen SHA-256、原始 row、單位轉換、引證、第二次同源擷取及精確任務範圍；驗證每個檢查有真實理由欄及允許的公開 HTTPS reference 格式。不會由程式重新證實外部文字證據的真偽或資料使用權利。
- 不信任隨便一份自述 AI JSON。只有指定外部 agent 在獨立環境持有的 Ed25519 簽署鍵，在可信基準的 `scripts/publication/ai-review-trust.json` 事先登記、啟用並匹配 provider/model，才可自動進入正式候選。簽章證明登記鍵簽署精確報告，不是 AI 服務商原生認證。私鑰不交給模型對話、不在 repository、不在 CI 日誌。登記鍵一次性設定，並非逐筆或每批真人批准。預設 registry 為空，故未設定真實 agent 前不能自動放行。保留舊 public key 歷史；將 enabled 設 false 阻止新的準備及其有效發布歷史的遠端核驗，仍可本地重演舊交易。若更換 agent，新增 ID，不改寫歷史 key。
- 可信 gh-pages 上的 AI policy `wdi-publication-ai-1` 驗證已簽署報告、精確 review-only PR head/blob、repo、本批 scope、全 13 筆、無尚未處理的授權 changes request、當前基準及重演；無需 GitHub Approve、真人 reviewer 或最終維護者的 AUTHORIZE 留言。候選接收與部署分開，仍無自動 push、merge、部署，不改分支權限。原真人 v1 路徑不放寬。

## 一次性配置（在真正獨立 agent 工作環境）

採供應商無關的 Node CLI，毋須 API key。先讓獨立 agent 的執行環境而非主開發者生成 key；輸出僅 public key entry，把 public key entry 加入已受信任的 registry（獨立程式 PR），不公開任何私鑰。agent 應限制 signing access、避免把私鑰交由其他 agent 或讓模型擅自讀取 key。示例名稱僅示意，應填寫實際 agent 名稱與模型：

```sh
node scripts/wdi-ai-review.js keygen independent-agent "actual-provider" "actual-model" /private/agent.pem
```

所有 `/private/` 代表 repo 外既有私人資料夾；Windows 可用實際絕對路徑。輸出的 JSON public entry 只可加到 registry 的 agents 陣列；切勿提交 PEM 私鑰。配置後在可信基準執行。

## 每批無人覆核工作流程

1. 在可信 checkout 執行 `node scripts/wdi-ai-review.js task /private/task.bundle`。交付同一份 task 與空白 responseTemplate 至另一個 AI agent；不要交付真人覆核封包、未公開筆記或憑證。task 可重演，已移除可變的 acceptance scope。
2. 指示 agent 依 task.requirements 使用自己的獨立來源工具及原始檔（已登記的 batch folder、SHA 和 locator），逐筆判定 pass/uncertain/fail，記錄實際網址及具體證據。回覆完整 JSON，按 JSON.stringify(value,null,2) 加末端換行保存 response.json，不可填虛構 evidence 或標示未證實身份。
3. 在另一個 agent 的隔離執行環境驗證及簽署（簽署器應是 agent 獨有的受控程序）：
```sh
node scripts/wdi-ai-review.js verify /private/response.json
node scripts/wdi-ai-review.js sign /private/response.json independent-agent /private/agent.pem /private/first_ai.json
node scripts/wdi-ai-review.js verify /private/first_ai.json
```
 unsigned 結果為 advisory；signed 結果顯示 signerVerified、automaticCandidateEligible，並永遠不聲稱 agentIdentityVerified/independenceVerified 或已發布。若未通過全 13 筆停止，重新取得證據或修正，不能用亂填 checklist 掩蓋缺口。
4. 由 agent 提交同 repo、目標 gh-pages、非 draft 的 review-only PR，只新增一份 `review-submissions/first_ai.json`（公開，須無私密資訊）。不得混入任何程式或數據變更，無需人類 Approve。PR head 變更須重新核對；不能以任意現行 JSON 取代已簽署 bytes。
5. 由 agent 在可信 gh-pages 觸發既有 WDI publication workflow 的 `ai-prepare` 操作，輸入 PR number、packet path、理由（8–500 字），不需 selection、expected_digest 或人類留言。程式兩次重查 signed report/PR/基準並自動建立明確的 machine policy receipt，執行 ledger 重播及輸出候選 artifact。若獨立 agent 沒有觸發 workflow 的工具，亦可從可信乾淨 checkout 執行相同 CLI（只讀 token）。
```sh
node scripts/wdi-publication.js ai-prepare PR_NUMBER review-submissions/first_ai.json "First AI reviewed pilot"
```
6. 若未來另行啟用正式發布，由 agent 使用候選的精確 plan digest 執行 `ai-apply PR PACKET REASON DIGEST`，重新核查 live PR/簽名/基準，僅本地寫入生成候選資料，進行既有版本化封裝、完整測試及 release PR。此流程不要求逐筆或每批真人確認，但不會自動 merge/deploy；正式發布另有站點發布操作。

所有 AI 累積報告明確標示 AI；治理與 lineage 顯示 signed evidence PR 及 automatic policy，不使用虛構人類 GitHub review ID、人工授權留言。既有真人流程仍依原政策核驗；AI 的 policy receipt 不得套至真人 v1。

## 測試
`node tests/ai-review.test.js`：真實凍結 13 筆重演，合成 key、簽名、模型及理由測試正確格式、拒絕未登記鍵、修改、未知/重複/漏項、不確定證據、過時任務、PR head/blob/changes-requested、完整 13 筆機器自動 receipt、ledger 重播；不提交實際報告或 release。預設沒有真實簽署鍵；不聲稱實際 AI 覆核已發生。
