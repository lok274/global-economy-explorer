# Stage 28 — Hosting Portability & Firebase Hosting Readiness

GitHub Pages remains the production host. This stage prepares an **isolated, provider-specific deployment candidate**, not a Firebase project or actual deployment. GitHub remains the source repository, validation and data-publication authority. No Firebase SDK, authentication, Firestore, Cloud Functions, CLI installation, cloud credentials, billing, custom domains, DNS, or deployment permissions are introduced.

## Prepare and independently verify

Use Node 22+ from a verified source checkout. Use fresh destination directories outside the repository (the exact ignored CI candidate directory is also permitted):

```sh
node scripts/release-management.js --package production /tmp/gese-production-package
node scripts/hosting-readiness.js --prepare /tmp/gese-production-package /tmp/gese-firebase-candidate
node scripts/hosting-readiness.js --verify /tmp/gese-firebase-candidate
node scripts/hosting-readiness.js --rehearse /tmp/gese-firebase-candidate
```

The candidate contains `firebase.json`, `hosting-manifest.json`, `READY`, and the byte-for-byte verified release envelope in `release/`. The sole Firebase public directory is `release/site`, not the candidate root and **never** the source tree. The Stage 20 manifest, READY, hosting metadata and provider configuration are outside that public directory. Only verified production packages are accepted; preview and development packages are not eligible for this production-candidate workflow. The config is deterministic, has no project ID, target, functions, redirects, catch-all rewrites or deployment command. Exact package bytes, configuration, whole envelope and identifiers are rechecked; the digest is not a signature or deployment approval. Generated files are prohibited from public source and release payload.

## Hosting behavior

- Explicit `.html` URLs remain unchanged; no SPA rewrite to index that would hide missing modules or data.
- Unversioned active HTML/CSS, documentation and data require revalidation (`Cache-Control: no-cache`). Existing versioned runtime URLs use immutable long-cache policy because the repository already protects those historical bytes. All manifest files and the root path must have exactly one cache rule.
- HTTP security headers add anti-framing, MIME sniff protection, no-referrer and limited permissions. The intentionally narrower header CSP adds restrictions without replacing the existing page-specific meta CSPs (only monitoring may connect to the GitHub API). This is not access control: all classified public data, including staging and teaching records, remains public. Firebase Hosting's own behavior must still be verified.
- Root mounting and the existing GitHub Pages subpath are rehearsed on a local loopback-only server. All declared page shells, relative script/style/link targets and referenced local documents are checked via HTTP for status, exact digest, content type and intended headers. Missing files, metadata, scripts outside the public directory, escaped paths and non-GET methods are rejected. External anchors are counted but never fetched. Stage 25 graph and Stage 27 actual-browser gates continue separately.

CI generates the verified candidate and retains the configuration, manifest and compact assessment for 30 days, alongside the existing separately stored release-candidates artifact; reconstruct using the exact production package and the preparation command. The report records package/source identifiers, counts, policy, HTTP checks and SHA-256; it contains no account, credentials or actual cloud verification. CI never runs `firebase deploy`, grants permissions or calls Firebase.

## Separate migration approval and verification

1. Review the proposed host, real project, plan, billing limits, permissions, storage and transfer requirements with the maintainer. The Stage 26 FinOps model offers estimates only.
2. Choose a separate Firebase project/site and a restricted, user-approved preview or equivalent isolated target, and use the verified candidate. Verify actual provider behavior with the Firebase Hosting emulator or an explicitly authorized preview. Do not connect a production custom domain or remove Pages during validation.
3. Verify real HTTPS response headers, exact routes at the root, missing resources/404, cache invalidation, mobile and desktop interactions, data integrity and the monitoring fallback. Browser localStorage is origin-scoped; changing domain does not automatically transfer existing comparison sets, preferences or other local state. Plan an explicit export/import where supported; do not copy sensitive browser data or promise seamless migration. Review GitHub-only provenance and monitoring links, which intentionally still refer to the repo.
4. Compare provider results with GitHub Pages and collect evidence. Review cutover and rollback separately: keep the old URL operational, avoid resetting branch history or rewriting approved data; only after explicit approval should the operator change hosting settings / DNS. Stage 20 production probe still targets GitHub Pages until a reviewed configuration design changes it.

Official provider configuration reference: https://firebase.google.com/docs/hosting/full-config . The loopback server rehearses the generated policy, not Firebase's routing engine, CDN, HTTPS, actual billing or deploy behavior; these remain unverified. No actual Firebase deployment or cost claim.



## Stage 80 — Hosting Rehearsal Efficiency

日常本機及 CI 使用單一批次指令（來源須為已驗證的 production package，目的地為全新、獨立且合規的目錄）：

```sh
node scripts/hosting-readiness.js --prepare-and-rehearse /tmp/gese-production-package /tmp/gese-firebase-candidate
```

原流程 `--prepare`、`--verify`、`--rehearse` 共五次完整套件核驗。批次保留三次：核驗來源、核驗複製套件後才寫入候選 READY、獨立重新開啟並完整核驗已寫入的候選 envelope/READY/配置/套件與原始 package ID。立即使用這一次**重新讀取磁碟**後的候選執行原本兩種 mount 的本機 HTTP 演練；原獨立驗證和 rehearse 程序入口仍可單獨使用。沒有以舊的記憶體來源計畫或上次執行快取替代正式核驗。HTTP 伺服器仍核對實際讀取的逐檔內容及摘要；全部正向、負向請求、安全標頭及政策不變。

批次只在兩種 mount 全部通過才輸出相同 schema 與 digest 的 hosting-assessment 報告；非零退出或部分輸出目錄不代表成功，不覆寫既有目的地，不改動來源。CI 仍保留原報告、Firebase 配置及 hosting manifest 路徑與 30 日保留規則，Stage 77 核驗輸入不變。測試核對實際完整套件驗證次數、批次與獨立報告逐位元組一致、來源／複製／候選 envelope／核驗後 HTTP 內容損壞拒絕。由三個指令整合為一個，五次全量套件核驗減至三次；不新增服務、權限或依賴，沒有 Firebase 部署或雲端帳單保證。
