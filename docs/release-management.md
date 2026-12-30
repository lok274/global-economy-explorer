# Stage 20 — Release & Environment Management

## Stage 193 — Preview and development packages

Both local profiles use release-environment-v11. The 600-file limit counts
physical files under `site/`, including the two local containers. The manifest
lists each original URL separately with its byte count and SHA-256. This keeps
all original URLs available while saving 64 files per package on the Stage 192
dataset. The number saved depends on the source inventory.

| First local format | Originals stored in the two containers |
| --- | --- |
| v9 | WDI review drafts and governance release details |
| v10 | Also 13 canonical JavaScript data files |
| v11 | Also registered WDI source files, cross-checks, metadata, batch reports, WDI lineage records and teaching partitions |

The verifier checks the exact layout for each version. Older formats must
still supply the other originals as files. Each container is limited to 8 MiB.
Together their decoded members are limited to 32 MiB and also count toward
the manifest limits. Verification checks the decoded bytes against the scoped
security inventory and runs the public data scan. Runtime modules, series
blocks and environment settings stay separate. Each request rechecks the
container and decodes only the requested original. Container URLs return 404.

Serve these packages through `node scripts/release-management.js --serve DIR`
on loopback. A plain static file server cannot resolve the packed URLs.
The built-in browser checks use the same handler. If an attachment fails
verification, rebuild from verified source and check the package again.
Production v8, GitHub Pages, source snapshots and original evidence retain
the individual files. Earlier static candidates remain readable.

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
mkdir ../release-candidates
node scripts/release-management.js --package-all ../release-candidates
node scripts/release-management.js --verify-package ../release-candidates/production
node scripts/release-management.js --serve ../release-candidates/preview
```

Choose new directories with existing nonsymlink parents; output outside repo, or the exact ignored CI release-output/ENV path. Never commit artifacts. The package contains manifest.json, READY and site/. It is a curated static projection, not a Git repository, source build workspace or backup: all pages, required root style/prepaint, public data and schemas, applicable docs, examples, review submissions and runtime are included, but .git, CI, scripts, tests and private files are not included. Production v8 defaults to a bounded candidate with current and explicitly pinned Stage 48–49 runtime closures. All older immutable bytes remain in the source repository, not in this candidate; old cached HTML may request omitted URLs. Use the explicit full-compatibility export for complete source runtime coverage subject to hard envelope limits. Neither mode authorizes publishing; do not replace the branch or migrate hosting without a reviewed URL compatibility/recovery decision. See [runtime lifecycle](runtime-lifecycle.md).

Preflight executes config, runtime/acceptance and security validation. CI runs all existing tests first, binds the candidate to a clean exact checked-out Git commit, then packages and verifies all environments. The batch command requires a clean Git checkout; the legacy individual local package command still permits explicitly unbound dirty/non-Git output. Manifest includes policy, environment, commit (or null), acceptance scope, configuration revision/digest, page bootstrap mappings and every payload path, byte length and SHA-256; sorted records aggregate SHA-256 and package ID are deterministic for the same source/environment. READY is written only after verifying exact payload. The read-only verifier recomputes actual content, checks manifest consistency, selected content-scoped runtime IDs, environment markers and exact registered configuration/profile and acceptance scope, rejects missing/extra paths, symlinks and mismatches. SHA-256 detects differences, but a self-authored manifest is not a signature or approval. Keep GitHub run artifact and source commit together.

The local server validates entire package first, binds only the fixed loopback port for its environment, serves only inventoried GET/HEAD bytes with MIME type and no-store, rechecks hashes for changed files. Not an internet deployment service. No directory listing or mutations.

### Stage 157 — Local package documents

Preview and development omit exactly seven unlinked Markdown guides listed in `LOCAL_DOC_OMISSIONS` in `scripts/release-management.js`. These omissions save seven file slots under the unchanged v42 ceiling. The repository, production candidate, Pages site and backup retain the guides. The runtime retention registry and research evidence remain in every candidate.

The planner checks retained content for literal filenames, including percent-encoded references. It ignores only the matching source metadata rows in the generated change index. If a page, guide or module starts referring to an omitted guide, planning fails with the referring file and target. Restore that guide to the local package by removing its omission, check capacity and run the release tests. Check dynamically constructed URLs separately. Files already packaged retain their original manifest and integrity rules.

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


## Stage 76 — Release Preparation Efficiency

`--package-all EMPTY_DIR` is the default three-environment release preparation command for CI and local maintenance. It uses the existing fixed production, preview and development targets, with one complete shared configuration/runtime/security/public-content preflight. It requires a clean exact Git checkout and an existing empty, nonsymlink output directory outside the repository or the exact ignored `release-output/` directory. Recheck source identity throughout; compare all three package source scopes and configuration revisions/digests. No existing destination is overwritten.

Each environment still gets its own complete plan, payload, manifest, READY and exact environment/runtime checks. After all three writes, independently reopen and verify all three complete envelopes and confirm each expected package ID and source commit. Only then output `all-candidates-verified-not-deployed` with the three package summaries; a nonzero exit or a partial output directory is not a successful batch. No top-level artifact or package format change. Use a fresh empty directory when retrying. CI replaces six CLI invocations with one, reducing repeated source preflight calls from three to one; downstream Firebase rehearsal, browser, performance, source backup, isolated restore, artifact retention/trust gates and manual production probe remain unchanged. No automatic deployment, new dependency, permission, data publication or runtime changes.

For a single environment or previous package, the original `--package ENV NEW_DIR` and `--verify-package DIR` remain available. For history/forward recovery use the existing verified tools; do not overwrite earlier data, packages, or runtime.

## Stage 77 — Production Verification Automation

After the separately authorized deployment and exact gh-pages CI run have succeeded, dispatch the existing **Research Validation** workflow manually on trusted gh-pages. The existing production-probe artifact now consolidates the independent three-environment package byte verification, source commit/scope/configuration bindings, preview browser/static pass, performance budget, local hosting rehearsal, classified source snapshot bytes, isolated restore report and bounded live HTTPS comparison.

For downloaded artifacts, use the exact deployed commit and local paths from the **same successful run**:

```sh
node scripts/production-verification.js --verify COMMIT RELEASE_ROOT FRONTEND_JSON PERFORMANCE_JSON HOSTING_JSON SNAPSHOT_DIR RESTORE_JSON
```

Use `--verify-evidence` with the same seven arguments for an entirely offline integrity check. This reports `not-run` for live verification, never a production match. Evidence copies are integrity-checked, not authenticated attestations; independently verify run identity, CI success and provider deployment. The legacy `--probe-production` remains available as a narrower 22-path diagnostic.

The fixed GitHub Pages host is checked only after input validation, with all 18 pages, active entrypoints, root styles, available scoped acceptance markers, retained candidate compatibility entrypoints, selected operational docs and official publication files; every target must have identical package and verified source snapshot bytes. Limits: 256 paths, 24 MiB planned bytes, eight concurrent requests, 10-second timeout per request, no redirects, credentials or write; Stage 97 permits only the bounded transient retry below. Each target reports HTTP status, expected/actual byte count and SHA-256 when complete. Missing evidence, mismatch or a response still unavailable after the permitted retry blocks success via a nonzero exit; investigate and explicitly rerun after deployment/caching settles. No automatic rollback, deployment, mutation, or live probe in PR/push CI. Verification is bounded, not whole-site or full historical Git coverage; preview browser and local hosting are not live browser/provider certification, and production RPO/RTO remain unmeasured.

## Stage 82 — Release Package Optimization

The existing `--package-all EMPTY_DIR` keeps the complete source preflight and now performs one full protected runtime history inventory for the exact clean Git checkout, rather than repeating that same full inventory independently for each environment. The inventory is private to that invocation; it stores path, byte count and SHA-256 metadata, not reusable file buffers or a persisted cache. Source commit and cleanliness are still checked before and after inventory and each plan and after the final verification. Every selected runtime file is independently read with the original path/size constraints and checked against the fresh inventory before any environment-specific transformation. All three plans retain independent configuration/manifest/retention checks, copies, write-time payload verification, READY generation and final reopened envelope verification. Any drift stops the batch; incomplete output is not accepted.

Standalone `--package`, `--verify`, `--package-full-compat`, `--verify-package` and recovery/probe commands retain their own source or disk verification; the public planning API cannot inject a shared history audit. No change to manifest format, environment isolation, protected histories, artifact retention, deployment permissions, official data or browser runtime. This optimization removes two repeated full-history scans per successful batch, not the per-package verification gates; it does not guarantee an equivalent reduction in overall CI billing or elapsed time.

## Stage 85 — Release Inventory Selection & Verification Optimization

After the protected source inventory has passed, package planning selects runtime paths by exact root lookup in a per-plan `Set`, replacing repeated prefix-array scans. Both bounded production/active-only candidates and the separately capped full-compatibility option keep the original selection policy and ordered payload records. The package verifier builds a fresh manifest-root index once per independent payload verification, using the same root grouping as the historical source audit. Active closures are still re-read from disk and content IDs, SHA-256, page scope, style/environment, registry, history and READY independently verified. There is no shared byte cache or cross-verification reuse.

On the verified Stage 84 source (20,392 runtime paths), the three standard package plans required 1,701,281 prefix comparisons in the previous selection loop; the new loop requires 61,176 exact root lookups (one per source runtime path per environment). For the three standard package manifests (1,117 / 559 / 559 files), 18 repeated page-root membership scans per verification become one grouping pass. These are operation counts, not guaranteed elapsed time or billing savings. All original package, security, source, recovery and production-probe policies remain unchanged. The full-history export remains subject to the existing strict file/byte caps.

## Stage 89 — Validation Pipeline Cost Optimization

CI no longer invokes the standalone read-only `release-management.js --verify` immediately before the independent release/history contracts. The later unconditional `--package-all release-output` performs the same source preflight and validates all three environment manifest plans, with the existing Stage 82 fresh full history audit, selected-byte checks, write-time payload validation and independent READY/disk verification. The release-management test still compares independently planned package IDs against the real batch, exercises tamper rejection, and checks that the batch shares only its invocation-local history audit. Keep the independent runtime history CLI audit and all release/runtime tests. The local `npm test` and standalone `--verify` interface remain unchanged; no validation is skipped or replaced with a cached CI result.

On the deployed Stage 88 source (20,392 runtime paths), removing the extra standalone command avoids three repeated full source history inventories (61,176 runtime record visits), plus its duplicate preflight and manifest planning. Three local runs of the removed command on that checkout took 11.97, 6.79 and 6.94 seconds (median 6.94 seconds). These are command-level observations, not a guarantee of end-to-end CI elapsed time or billing reduction. The workflow guard rejects restoration of the duplicate command, omission of the independent contract/audit commands, or conditional/nonblocking/replaced/duplicated package validation. No new dependencies, artifact, deployment, permissions, historical retention, backup policy, formal research data or browser runtime changes.

## Stage 94 — Operational Evidence Consolidation

Open the **Summary** of the exact research-validation Actions run. After every required validation and evidence upload step succeeds, one final read-only `production-verification.js --summary` step presents the source commit, acceptance scope, run ID/attempt, three package sizes, change-impact classification, regression, static/browser checks, performance budget, local hosting rehearsal, isolated source restoration and manual production-byte verification. Each row names its existing run-specific artifact; no extra artifact, duplicate package, snapshot, network request or browser invocation is produced. The summary verifies bounded JSON metadata, existing manifest/report contracts and cross-report identity; it does not reread package or backup payloads or replace the original independent validation. Invalid, missing or mismatched required evidence yields an explicitly unverified summary and nonzero exit. Earlier failures keep the existing failure artifacts and skip the success-only summary.

PRs retain manifests and recovery rehearsal evidence only, not the full source snapshot; trusted pushes retain full candidates and source snapshot. Manual trusted runs alone can record a bounded live production match, while change-impact evidence is not required for manual runs. A browser reported as unavailable is explicitly not-run; strict production verification still requires actual passing browser evidence. Local hosting is not provider verification. Summaries are navigation and recorded results, not authenticated attestations, deployment or publication approval, whole-site certification or measured production RPO/RTO. Artifact names, 30-day retention, all original gates, permissions, official research data and historical runtime files are unchanged. This reduces manual evidence navigation, not CI billing; the additional bounded metadata processing has a small cost of its own.

## Stage 97 — Production Probe Retry Optimization

The Stage 96 deployment's first bounded production probe matched 161/162 paths: `data/publication-ledger.json` returned HTTP 503. A second complete verification matched 162/162. Stage 97 keeps the same independent local evidence validation, fixed origin, path/byte limits, per-request 10-second deadline, eight concurrent requests, SHA-256 and reference checks. After the complete first pass, only when every failed target is an explicit HTTP 502/503/504 response without `Retry-After`, and there are at most eight such targets, wait one second and make one more request per failed path in a single bounded wave. Do not retry successful paths, byte/length mismatch, redirects, HTTP 429 or other codes, transport/body exceptions, any server-requested wait, or more widespread failures. Error bodies are cancelled, not read. A repeated error or a mismatched retry still fails verification. No relaxation of the exact content/identity gates; no automatic deploy, rollback, publication, or live PR/push probe.

The existing report schema and target order remain compatible; a retried check additionally records `retryFromHttp` (502, 503 or 504), with the standard fields describing the final attempt. The operational summary verifies the retry metadata and counts successful retried targets; legacy reports without this field remain usable. No retained/persisted cache, extra artifact or runtime. Request bounds: at most 256 initial paths plus eight extra attempts (one second wait and one additional request wave with the existing timeout). The 24 MiB selected payload bound is unchanged; on eligible initial errors no data body is read. All other failures require investigation and an explicitly authorized rerun as before.

A deterministic test reproduces the single-503 pattern on the actual selected manifest paths with injected HTTP responses, not the internet: with 162 targets, a complete old-style rerun would require 324 requests across two passes, while the new path needs 163 requests, all 162 targets still independently byte-verified. The old initial failure is real deployment evidence, but the new recovery comparison is synthetic; savings apply only when that bounded retry succeeds and do not quantify total CI billing or live service reliability.

## Stage 98 — Release Planning Digest Optimization

The three-environment batch already independently reads and checks each selected runtime file against its freshly validated history inventory. Previously it calculated a second SHA-256 over that same private buffer when constructing the manifest. Reuse the digest only for the exact, freshly read buffer that just passed the audit comparison in the current environment's synchronous plan. The invocation-local weak map is keyed by buffer identity, not path, size, historical metadata or an unverified content ID. Alternate main/review closure re-keying retains unchanged buffers; the environment identity and configuration replacements are new buffers and are hashed independently. All root/non-runtime bytes still hash independently. No cross-environment, cross-invocation or persisted verification reuse; the map does not retain additional file bytes. A standalone plan without a batch audit follows the original independent digest path.

Keep every source read and length/SHA-256 check, exact manifest schema/order/IDs, active content IDs, environment isolation, and both source preflight and independent write-time and reopened READY package payload verifications unchanged. If a buffer or file is changed, the independent disk verification still blocks READY or rejects the package. Batch instrumentation counts actual single-buffer SHA-256 calls on post-audit source reads; full independent plans must have identical package IDs. A same-length selected-source corruption must fail before any candidate is written. No new dependency, artifact, runtime, permission, data or deployment policy changes.

On the Stage 97 three-environment package selection (862 production runtime files and 304 each preview/development), 1,470 freshly read runtime buffers are independently checked; six environment-specific runtime buffers are replaced. The runtime content-digest work of batch planning (initial audit binding and manifest record construction together, excluding full-history inventory, composite closure IDs, non-runtime files, independent disk verification and other steps) drops from 2,940 to 1,476 computations, avoiding 1,464 redundant hashes. This is an operation-count comparison on exact package membership, not a promise of total CI duration or billing savings.

## Stage 100 — Release Payload Verification Optimization

Reuse the existing bounded Runtime content digest from Stage 90 inside each independent release payload verification (both before READY and after reopening a package). Every manifest path still passes the original classification, safe read, length check and SHA-256 comparison. Only byte-for-byte identical runtime buffers can share an independently computed SHA-256; neither a manifest record nor a matching size alone is accepted as proof. Non-runtime files continue to hash directly. A new memo is created for each verification; the existing 1,024-buffer / 16 MiB total and 128-buffer / 1 MiB per-size bounds apply, with independent hashes on misses or overflow. Each active closure is still independently re-read and its composite content ID checked. No change to manifest format, READY envelope, root retention, configuration, page scope, security policy, environment isolation, full history, backup/restore or production verification gates.

Instrumented comparison of the actual Stage 99 archived three-environment candidates: one complete payload pass reads 862 / 304 / 304 runtime paths; single-buffer runtime SHA-256 computations fall to 273 / 235 / 235, respectively (1,470 to 743, avoiding 727 or 49.5%). Independent active closure and environment reads remain the same (1,169 / 611 / 611 total runtime reads per package verification), and all three package identities match the prior verifier exactly. The counts exclude non-runtime digests, composite closure IDs and all other CI work; they are not a measured reduction in total elapsed time or billing. The regression tests also verify two independent passes and reject same-length corruption at a later duplicate-content path during both reopened and pre-READY verification. Existing commands and artifact retention remain unchanged.

## Stage 159 — Verification follow-up

The existing CI summary lists browser startup attempts when available. A missing browser or exhausted launch attempts leave a visible `not-run` and zero browser checks. Strict production verification remains blocked. For [startup diagnostics](accessibility-management.md#stage-159--chromium-startup-diagnostics-and-recheck), consult the existing frontend quality artifact. To repeat the check on a Chromium host with sandbox support, use a clean checkout of the exact commit shown in the summary.

- For retained full candidates, extract that run and attempt's release artifact into `release-output/`.
- For manifests only, start with an empty `release-output/` directory. Run `node scripts/release-management.js --package preview release-output/preview`.

Check the preview manifest package ID against the summary. Run `node scripts/accessibility-management.js --assess release-output/preview --browser-required` and keep the resulting JSON separately. The recheck must pass before its evidence can be used for strict verification.

The bounded production probe retains the Stage 97 retry rules. Its `retrySummary` counts attempted, recovered and unresolved retries and groups attempts by first HTTP status. A retry counts as recovered only after the file passes the byte and SHA-256 checks. When the trusted manual probe succeeds, the summary lists each retried path with the original HTTP code and final 200. Older reports without the aggregate use the per-path checks. On failure, inspect the production probe artifact directly. The CI summary runs only after successful evidence collection.

## Stage 164 — Historical notes in local candidates

Preview and development keep the full text of the nine historical guides for
Stages 29–34, 41, 42 and 48 in a labelled appendix to their local `agent.md`.
Each plain reference in the manual points to its stage in the appendix.
The planner checks the stage heading, rejects dependent links and scans all
retained content for references to the previous paths. If a guide starts
using relative links or a page needs its URL, restore it as a separate file.
The production candidate, Pages and Git sources keep every original path.
The two local packages each regain nine file slots. Capacity limits, research
evidence and historical runtime retention stay unchanged.
