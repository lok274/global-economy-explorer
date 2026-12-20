# Stage 20 — Release & Environment Management

## Trust boundary

Existing GitHub Pages still deploys the gh-pages branch as previously configured; this stage **does not** set up hosting, tags, GitHub Environments, secrets, Firebase, preview domains, a deploy job or release automation with write permission. CI artifacts are candidates, not verified live deployments. The same code and already public data drive all three targets. No test/preview data is promoted; no new official observation, authority or ledger modification.

| Target | Built profile | Local test server | Deployment policy |
| --- | --- | --- | --- |
| production | registered production (literal checked-in environment) | 127.0.0.1:8122 | reviewable candidate only; existing Pages remains branch-based |
| preview | registered preview | 127.0.0.1:8120 | isolated local testing only, never use as production |
| development | registered development | 127.0.0.1:8121 | isolated local testing only, never use as production |

Non-production packages regenerate **only the active main and review immutable runtime closures** with distinct environment IDs and content SHA, alternate profile, explicit banners on every HTML page and scoped workspace/theme/review keys. Other current console closures and public data are source-release references; they do not operate against independent databases. Non-production packages omit historical runtime and production main/review bootstrap closures. The literal build identity inside the repository must remain production. Changing URL, hostname or preferences cannot select a different environment. The fixed localhost server is for local isolation, not a security boundary for publicly hosted data. Review workspace in preview/development supports local rehearsal but disables packet import/export, report and backup downloads at UI and handlers; never submit test packets for official publication. Existing independent authority/publish gate still applies; client controls are not a security boundary.

## Candidate build and verification

Node 22+, no dependencies. Run these in the repo after the original acceptance generation and runtime generation:

```sh
node scripts/release-management.js --verify
npm test
node scripts/release-management.js --package production ../production-release
node scripts/release-management.js --package preview ../preview-release
node scripts/release-management.js --package development ../development-release
node scripts/release-management.js --verify-package ../production-release
node scripts/release-management.js --serve ../preview-release
```

Choose new directories with existing nonsymlink parents; output outside repo, or the exact ignored CI release-output/ENV path. Never commit artifacts. The package contains manifest.json, READY and site/. It is a curated static projection, not a Git repository, source build workspace or backup: all pages, required root style/prepaint, public data and schemas, docs, examples, review submissions and runtime are included, but .git, CI, scripts, tests and private files are not included. Production v8 defaults to a bounded candidate with current and explicitly pinned Stage 48–49 runtime closures. All older immutable bytes remain in the source repository, not in this candidate; old cached HTML may request omitted URLs. Use the explicit full-compatibility export for complete source runtime coverage subject to hard envelope limits. Neither mode authorizes publishing; do not replace the branch or migrate hosting without a reviewed URL compatibility/recovery decision. See [runtime lifecycle](runtime-lifecycle.md).

Preflight executes config, runtime/acceptance and security validation. CI runs all existing tests first, binds the candidate to a clean exact checked-out Git commit, then packages and verifies all environments; local dirty/non-Git workspace is explicitly unbound. Manifest includes policy, environment, commit (or null), acceptance scope, configuration revision/digest, page bootstrap mappings and every payload path, byte length and SHA-256; sorted records aggregate SHA-256 and package ID are deterministic for the same source/environment. READY is written only after verifying exact payload. The read-only verifier recomputes actual content, checks manifest consistency, selected content-scoped runtime IDs, environment markers and exact registered configuration/profile and acceptance scope, rejects missing/extra paths, symlinks and mismatches. SHA-256 detects differences, but a self-authored manifest is not a signature or approval. Keep GitHub run artifact and source commit together.

The local server validates entire package first, binds only the fixed loopback port for its environment, serves only inventoried GET/HEAD bytes with MIME type and no-store, rechecks hashes for changed files. Not an internet deployment service. No directory listing or mutations.

## CI and manual deployment check

Research validation runs package validation/tests, all existing gates, and then packages three candidates. Artifacts are retained 30 days; incomplete or failed preparation does not publish candidates. Use the GitHub run for actual test results, not a manifest alone. Monitoring validates source release structure offline with the existing schedule. No extra permission or scheduled workflow is introduced.

From a clean checkout of the explicitly expected gh-pages revision after the existing deployment finishes, run:

```sh
node scripts/release-management.js --probe-production
```

Or manually dispatch existing research-validation workflow specifically on trusted gh-pages; it uploads a probe summary. Fixed HTTPS GitHub Pages URL from repository README; no arbitrary destination, redirect, credential, write or live check during PR/push. Five sample paths (index, release page, stylesheet, active main bootstrap, scoped configuration) are byte compared to expected source. Unavailable/changed bytes fail verification; network delay, caching, provider transforms or a different host can cause non-match. A match proves only those sampled bytes at that time, not full deployment, browser rendering or authorization. Current provider setup is not changed.

## Recovery

Keep earlier verified production candidate artifacts externally as appropriate before retention expiry. For verified old/new package directories:
```sh
node scripts/release-management.js --plan-rollback ../older-production ../current-production
node scripts/release-management.js --serve ../older-production
```
Plan checks both exact payloads, inventories changed files and marks data/schema/review/runtime paths protected; local Git ancestry only if available. Always forward recovery only: do not force-reset gh-pages, overwrite old runtime, deploy old ledger/configuration, or replace newer data with earlier bytes. Rehearse earlier candidate locally, then design a new reviewed PR that restores desired UI behavior without changing protected histories; use Stage 19 append-only configuration rollback independently. Rebuild and rerun complete CI before explicit approval. No automatic rollback or Git writes.

## Console

release.html displays source acceptance scope, local target ports, imports a bounded canonical manifest and optionally another production manifest to compare. Web Crypto verifies list digest and package ID; manifest-only check is not actual file verification or GitHub identity. Browser stores nothing and never deploys. Test suite covers source/alternate environment isolation, true ESM snapshot and storage key resolution, package byte integrity, path rejection, recovery planning, HTTP loopback smoke check, fixed endpoint probe using fixtures, and simulated DOM. Real browser visual and live provider verification remain separate.

Stage 57 capacity maintenance: explicit production full-compatibility (and v7 full-history production validation) allows up to 16,000 files while all other modes retain 12,000; the existing 256 MiB total and manifest/per-file limits remain unchanged. This is a local compatibility export, not a normal production deployment budget.
