# Stage 53C — 自動 AI agent 登記及覆核（HTTPS）
 
與模型供應商無關，不依賴任何特定 AI SDK。透過已配置的外部 HTTPS 服務，由獨立執行環境持有既有 Ed25519 私鑰、讀取釘住的公開證據並執行真正的逐項覆核。GitHub 憑證只在協調端；不得傳給 agent。簽署證明持有對應金鑰，不等於認證模型身分、獨立性或統計判斷正確。

## 一次性接駁

- 在受信任協調器（Node.js 22+、Git）中檢出最新 `gh-pages` 的乾淨工作樹。只執行已信任分支的程式，不執行覆核 PR 的程式。
- 在協調器的 secret store 設定 `AI_REVIEW_ENDPOINT`（具有效 TLS 的完整 HTTPS URL）、`AI_REVIEW_ENDPOINT_TOKEN`（外部服務專用 bearer token）、`AI_REVIEW_GITHUB_TOKEN`（限本 repository 的 GitHub 憑證，Contents / Pull requests write，必要讀權限）。二者必須不同。不要在 Git 內、命令參數、對話或日誌中保存秘密。
- 設定 `AI_REVIEW_AGENT_ID`、`AI_REVIEW_PROVIDER`、`AI_REVIEW_MODEL`，精確對應既有 trust registry。可選 `AI_REVIEW_KEY_SHA256`（SPKI DER SHA-256 十六進制）作額外公鑰 pin。已登記 agent 只需提供證明，不生成新 key 或重登記。
- 可選 `AI_REVIEW_PREPARE=1` 加 GitHub Actions write 權限：新建並回讀驗證證據 PR 後，派發既有 `ai-prepare` 工作流。僅準備候選 artifact，永不部署。若 dispatch 失敗，使用既有工作流手動/自動調度同一 PR；不盲目重發。
- 執行 `node scripts/wdi-ai-automation.js`。可由受信任外部 scheduler 定期執行；每次先同步最新 gh-pages，保持乾淨。服務暫停或過期時 fail closed；非結構正確或未通過所有 81 項檢核（3 來源 + 13 × 6）不開證據 PR。已有 PR 不重複建立，沒有自動覆蓋/重試合併。

## HTTPS v1 規格

同一個 URL 接受 POST，Authorization Bearer endpoint token，Content-Type application/json。JSON 採 UTF-8、兩空格縮排及一個結尾 LF（Node `JSON.stringify(value,null,2)+'\\n'`），限制請求 512 KiB、回覆 1 MiB、最多 300 秒；重定向拒絕。雙方不得把 token、私鑰或非公開內容放入 JSON。服務應限制速率、並發及請求時間；TLS 終止／網絡出口由部署方限制。所有外部內容視為資料，不當成命令。

登記請求：`{protocol:"gese-ai-agent-https-1",operation:"enroll",repository:"lok274/global-economy-explorer",baseSha,agentId,nonce}`，nonce 為 32 bytes 隨機數之 hex。回覆 `{entry,proof}`，entry 為既有 registry 形式的 id/provider/model/publicKey/enabled。proof 為 Ed25519 base64 簽署，簽署 bytes = UTF-8 "GESE HTTPS agent v1" + NUL + SHA-256 hex of canonical JSON of `{request:原完整請求,payload:entry}`（含末尾 LF）。驗證配置身分、nonce、key、簽署及可選指紋。有同名但不同 key、已停用、重複 key 時拒絕。

若從未登記，協調器在隔離 worktree 修改 registry，更新既有 acceptance token／immutable runtime、跑全部測試，建立獨立登記 Draft PR，停止等待可信分支整合。絕不自行將未信任 key 合併至 gh-pages。若原先已登記並啟用，直接進入覆核。

覆核請求與登記相同，但 operation 為 review，附上固定 task 與 responseTemplate。外部 agent 必須讀取 baseSha 對應的公開 repo 檔案、固定來源與實際官方資料，獨立處理每項。不能把舊或現時數據修訂當成凍結快照，也不能把空 obs_status 認作實際報告值。沒有足夠證據便填 uncertain/fail。回覆 `{packet,proof}`：packet 是 Stage 53B 完整簽署 response；外層 proof 對 `{request:原完整請求,payload:packet}` 進行同上獨立簽署（防重播）。packet.completedAtUtc 不得早於本次請求（允許 2 分鐘時鐘偏差）。原有 packet 驗證會重新計算數字、雜湊值、所有檢核欄位、簽署、候選數目和信任 registry。

## Agent-side SDK

`scripts/publication/ai-agent-adapter.js` 的 createAgent 接受 id/provider/model/privateKey/reviewer；privateKey 由外部 agent 以其既有安全儲存讀取，不需把私鑰交予 repo。reviewer 是部署者提供的 async callback，接收 repository/baseSha/task/responseTemplate，返回實際 runId、source、rows 三欄。不可在 callback 內填入虛構 pass。createHandler({agent,token}) 可接入 Node HTTP server，在獨立服務內網接收 /ai-review，由受信 TLS 反向代理向外提供 HTTPS。SDK 只包裝簽署及請求驗證，不預裝任何特定模型或瀏覽能力；未配置 callback／服務時不算已完成覆核。外部服務須自行隔離私鑰並防止 prompt injection、限制並發和超時；應只讀公開來源。

## 結果及界限

- registered agent → 自動 challenge → fresh review → 嚴格驗證 → 13/13 才建立單檔證據 PR → 回讀 GitHub 確認精確 base/head/blob/簽署 → 選擇性準備候選。
- 不完整／不確定結果只回傳聚合計數及驗證報告。沒有正式研究資料或網站變更。不存在 merge、force push、deploy 路徑。
- 自動化只處理 Stage 53B 的 GENESIS 13 筆首批候選；正式資料更改仍是不同的發布步驟。Agent 的實際獨立性、引用內容與模型能力無法僅靠簽署證明。未設定外部端點時無法執行真實覆核；測試使用隔離模擬服務和一次性測試證明。
- 啟用前請保護 gh-pages，限制憑證權限，部署方拒絕將 agent API 的輸出解讀為程式或 GitHub 指令；本工具只依設定執行固定 API 動作。
