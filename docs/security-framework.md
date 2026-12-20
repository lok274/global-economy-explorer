# Data Security & Access Control Framework

公開入口 `security.html`（由主頁、治理、監控及覆核介面連入）。依 [Security Policy](../SECURITY.md)。此層提供可查閱的政策、具體安全檢查及唯讀完整性驗證，不是網頁帳戶管理端。

## 實作控制

- **分類**：`scripts/security/classification.js` 對公開正式、待覆核、候選教學（含明確指定的合成證據範例）、公開覆核、運營、契約、程式作明確分類；敏感路徑、未分類、未知格式、symlink 拒絕。所有已提交資料（包含待覆核、GitHub reviewer 帳戶及證據文字）均公開；不得把私人機密放在此 repo。登入畫面或 localStorage 自稱帳戶不提供保密。
- **可信授權**：`scripts/security/access.js` 為 Node attestation、publication 共用的 deny-default GitHub role 判斷。維持 reviewer write/maintain/admin；authorizer maintain/admin；同一 PR head、精確方案 digest、獨立 reviewer、authorizer 身分、遠端最新權限與交易鏈仍須既有核驗。公開 UI 顯示角色矩陣，不列出實際帳戶、權限或 token，亦不改 GitHub Settings。儲存庫維護者需人工核驗分支規則、2FA、協作者及 least privilege；本次不擅自啟用或變更。
- **秘密預檢**：檢查当前檔案、已登記封包及 ledger 封存封包中高信心憑證形狀；輸出 rule/path 不輸出匹配值，遇到疑似憑證形狀檔名亦遮蔽路徑。CI 只能事後發現，因此務必本地先掃描及人工公開審查。既有 Git 歷史、混淆秘密、一般個資或未獲授權的文本不能保證偵測，不能取代 DLP。公開過的 token 需撤銷/輪換。
- **CSP**：七個應用 HTML 入口 meta CSP 早於任何資產；script-src self（不允許 unsafe-inline/eval），style-src self unsafe-inline（圖表／版面需要），object/base/form/frame/worker/manifest none。只 monitoring 可額外 connect api.github.com，其他應用只同源。no-referrer。GitHub Pages 無法用 meta 提供 frame-ancestors、Report-Only、Permissions-Policy 或完整 HTTPS 強制標頭，亦無法靠 CSP 區分共用 origin 的 sibling repo。不能宣稱排除全部 XSS。
- **供應鏈**：三個 Actions v4 上游已核實 SHA 固定到五個 workfows，禁 checkout 保留憑證，顯式唯讀 permissions，可信主分支才執行相關 ETL、來源監控、覆核及發布準備。PR 驗收本地重播、Git 歷史比較，不將顯式 GITHUB_TOKEN 傳入遠端授權核驗（可信主分支另行核驗）。固定 action 不等於審計行為或其傳遞依賴；人工定期查閱安全公告、升級時重新核實 commit。GitHub repo 平台原生分支保護、secret scanning、MFA 未核驗或修改。
- **完整性**：security-integrity.js 列出 data/、schemas/ 根目錄現行資料檔的 byte length、分類、SHA-256。排除自己的清單／摘要、生成 scope token 及獨立 release-bound acceptance review（避免核准改變自己的 scope；另由原有驗收及秘密掃描檢查）；不含未合併 review packet（另掃描）、runtime 歷史（既有 runtime checker 與追加檢查）或秘密。security-index.js 固定清單摘要及總數，由 acceptance release 生成，CI byte compare。瀏覽器選一分區，按需載入 immutable manifest，再逐檔 bounded fetch、驗證長度及 SHA-256；失敗與不可驗證分別顯示，不比對瀏覽器已快取舊 ESM 內容、不證明獨立真實性、不是電子簽章。部署處於版本切換窗口時可能不符，先核對版本。
- **歷史不可變**：比較 CI prior SHA 與 HEAD，禁止既有 runtime、data/imports、data/governance/releases、review-submissions/*.json、固定 coverage anchor 改寫或刪除；允許新版本追加。ledger 繼續由原有專屬追加式 replay/verify-chain 驗證。不能將可修改的 CI 當作原生遠端分支保護。
- **監測**：現有每日 observability 在實際監控 run 中執行 security-framework --verify。結果可在 GitHub Actions 與監控 artifact 查閱；使用者通知依 GitHub 設定；不回傳秘密、不自動重發資料或建立 issue。
- **本機狀態**：安全頁可手動檢查本專案 workspace、theme、review draft 的鍵數及大小，不列出內容、不寫/清除。解析 workspace 最大 1 MiB、review 4 MiB；超限時拒絕、保留原始資料。瀏覽器或同 origin JavaScript 可讀 localStorage，所以禁止儲存秘密及需要隔離的私人資訊。

## 操作

```sh
node scripts/security-framework.js --scan
node scripts/acceptance-release.js --write
node scripts/runtime-release.js --write
npm test
```

CI `node scripts/security-framework.js --verify` 檢查部署清單、CSP、workflow pins、分類及秘密形狀；`--verify-history PRIOR_SHA` 檢查不可變歷史。先在本機成功做預檢，才由維護者審閱 diff、提交及部署。

## 備份及災難復原

在真正的 **乾淨 gh-pages Git checkout** 執行。選擇儲存庫外、由自己管理的私人加密磁碟／受控資料夾；程式不替你管理磁碟加密或雲端備份。獨立的私有目錄不可已存在。

```sh
node scripts/security-backup.js --create /private/new-backup
node scripts/security-backup.js --verify /private/new-backup
node scripts/security-backup.js --restore /private/new-backup /private/isolated-restore
```

Bundle 包含 gh-pages ref 及可達 Git 歷史，另有 bytes、SHA-256、commit manifest；不包含其他 refs、未提交本機檔案、GitHub PR/review API、Secrets、branch protection、Issues、workflow artifact 或 browser storage。私下另行備份資料治理所需的遠端證明／設定及本機草稿，保留其公開／私人分類，勿上傳至本 repo。Verify 在臨時目錄 clone、git fsck、HEAD 比對後刪除測試目錄；restore 僅 clone 到新隔離目錄且移除 origin，絕不覆寫原網站或執行恢復出的程式。沒有正式外部副本則不能宣稱已完成災難復原。建議每次重大發布後與至少每月私下建立一份，驗證恢復，並持有獨立受控副本；實際保留期由維護者決定。

## 事件應變

暫停晉升、保留可信版本證據、私下告知維護者；若真正暴露憑證先撤銷輪換，再按情況清除 Git history 與鏡像（不得擅自重寫既有資料歷史）。利用監控、治理版本與備份核驗後獨立批准恢復。公開 Issue 禁止貼秘密或私人調查證據。

## 說明來源

- GitHub Pages visibility/security: https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site
- GitHub Actions secure use: https://docs.github.com/en/actions/reference/security/secure-use
- MDN CSP: https://developer.mozilla.org/en-US/docs/Web/Security/Practical_implementation_guides/CSP

## Stage 31 安全摘要分離

保留現有公開政策索引 `data/security-index.js` 原始 bytes；新增由 CLI 生成、只含清單 SHA-256、總數及各分類檔案數／容量的 `security/integrity-summary.js`，不重傳角色規則、工作流 pins、CSP、檔案路徑或身分資訊。控制台以 `security/current-index.js` 組合原有政策與目前摘要；Node 預檢仍重新計算完整清單，逐項核對非完整性政策與既有索引，任何不符須另行人工覆核，不能默認通過。摘要屬自指衍生輸出，不納入資料清單自身的雜湊範圍。

## Stage 53F — OpenAI runner 的受限工作流程政策擴充（候選）

原本安全索引及五個工作流程的 policy baseline 保留原始 bytes。獨立版本 security/workflow-policy-extension.js 固定新增唯一 .github/workflows/wdi-openai-review.yml 的 SHA-256、+1 workflow／+2 原有 approved pin uses；驗證器仍檢查舊工作流程數量、Action pins、唯讀 permissions 及 CSP，拒絕任何未知改動或未重新審查的 hash。只有明確的 gh-pages + repository + opt-in + exact base pin 才運行；限定專用 environment 的 OpenAI API secret、獨立 Ed25519 signer 及受限 GitHub queue token，僅在可信 Node step 注入，無 pull_request／pull_request_target 事件、無自動 merge/deploy。GitHub Actions 顯式 permissions 仍 contents: read；額外 queue token 可寫 create-only refs 和 evidence PR，並非純讀取憑證，因此需特別審查 token scope/branch protection，不能聲稱平台權限已設或驗證。無真實憑證、API 呼叫或部署在 CI 測試中。詳見 docs/openai-independent-review.md。
