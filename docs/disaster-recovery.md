# Stage 21 — Disaster Recovery & Business Continuity Management

## Scope and proposed objectives
Global Economy Explorer is a public static GitHub Pages project, not a transactional database. Distinguish the three copies:
- Stage 20 production release package: curated runnable site, not source history. Release policy v2 adds the recovery console; v1 packages remain readable.
- Stage 21 source snapshot: complete **current classified public source tree**, includes workflows, tests, source, registered data and every tracked historical runtime; no .git, local or private state, ignored outputs, secrets or uncommitted files. In non-Git scratch only, an unbound local rehearsal is permitted. No Git history or authorization claim.
- Stage 13 private Git bundle: full reachable gh-pages history. Keep only in a controlled private location; it can contain historical content and should never be uploaded to public Actions. Use the separately verified existing CLI; off-provider copies and periodic private restore are maintenance responsibilities. Local browser comparisons/review drafts are not backed up by this process.

| Proposed target (maintainer should confirm) | Rehearsal metric | Limits |
| --- | --- | --- |
| RPO 24 hours | Age of the captured checkpoint at drill start | Proxy, not actual lost data; unknown for future timestamp; commit may have changed after capture. |
| RTO 60 minutes | Monotonic elapsed time verifying backup, copying to new folder and rechecking restored files | Excludes artifact download, outage detection, human review, full functional rehearsal, network, hosting and actual recovery. |

A successful drill means exact source byte restoration, not successful production restoration, availability, or SLA. Age and duration targets are evaluated separately; exceeding a target is reported, not silently reset. Actual incident RPO/RTO remain not measured until a real incident timeline and validated recovered state exist. No new schedule: frequent changes trigger existing push CI; if CI fails or no pushes for long periods, use trusted manual validation and arrange independent periodic archival.

## Local and CI operations
Requires Node 22+ and Git for bound snapshots. Start from a trusted clean checkout of the desired commit. Use new directories with safe existing parents outside the repo, or the exact ignored CI paths. No credentials needed. Never run scripts inside an imported restored tree without independently establishing provenance and reviewing them.

```sh
node scripts/disaster-recovery.js --verify-policy
node scripts/disaster-recovery.js --capacity
node scripts/disaster-recovery.js --backup ../source-snapshot
node scripts/disaster-recovery.js --verify ../source-snapshot
node scripts/disaster-recovery.js --drill ../source-snapshot ../recovery-rehearsal
# If independently obtained from trusted evidence, also supply expected snapshot ID:
node scripts/disaster-recovery.js --verify ../source-snapshot SNAPSHOT_ID
node scripts/disaster-recovery.js --drill ../source-snapshot ../second-rehearsal SNAPSHOT_ID
```

Stage 69 defaults to the **v2** snapshot directory: objects/ (one regular file named by SHA-256 per distinct payload), manifest.json and READY. The manifest maps every original path to its byte count, SHA-256, Git mode and Git blob; its storage count and bytes are independently recomputed. The Git inventory comes from git ls-tree of exact clean HEAD. Every logical path is classified and scanned, SHA-1 Git blob checked, plus SHA-256 and byte count. No tracked symlinks, submodules, unknown paths or oversized payloads; case-sensitive POSIX paths, no silent omission. Capture time, source commit (null for unbound scratch), scope, sorted records, digest, storage statistics and snapshot ID are bound. The envelope verifier checks the exact object set, actual bytes and each logical path's security rules (including path-specific JSON/ledger scans); missing, extra, symlink, malformed, altered or wrong expected-ID inputs fail. Restore materializes separate regular files, preserves Git executable bits on POSIX, and rechecks all bytes and paths before writing READY. Output destinations are new, never overwrite source or a snapshot. Legacy v1 source/ envelopes and reports remain verifiable/restorable under their original bounds, without rewriting them. Neither format authenticates origin. No Git remote, code execution, server or publishing. Failed operations may leave incomplete directories; never use them, and review and clean them manually. Keep trusted independent run/commit and expected-ID evidence.
Existing acceptance workflow performs the same actual snapshot + restore after all gates. PR stores manifest/report only; successful trusted gh-pages push or manual workflow also retains verified public snapshot artifact for 30 days. The artifact includes allowed hidden source files such as .github, never .git; no extra permissions. Download and extract artifacts to new isolated directories; verify independently (GitHub artifact ZIP is not the manifest). CI run artifact retention is not independent off-site backup. Maintain downloaded copies outside GitHub and full private history bundles.
```sh
node scripts/security-backup.js --create ../private-history
node scripts/security-backup.js --verify ../private-history
node scripts/security-backup.js --restore ../private-history ../private-rehearsal
```
Private bundle restore verifies Git objects, exact commit and removes local remote; never upload the bundle to the public repo, never use restored repo to publish automatically. The source snapshot alone cannot reconstruct Git history, hosting settings, accounts, uncommitted drafts or browser storage.

## Incident runbook
1. Record UTC incident onset/detection, impacted pages/data, maintainers, scope and commit. Pause new publication/promotions manually; preserve evidence. No automated stop or remote mutation.
2. Locate latest independent verified snapshot/bundle and its exact commit, compare with current formal ledger and histories. Check availability and age. If no trusted backup, mark unknown and escalate; do not fabricate a recovery point.
3. Verify backup and rehearse isolated restore using the trusted CLI above. Reject invalid or incomplete copies. Use restored bytes for inspection. Independently review source before running code, compare protected histories and exercise original Stage 20 package/test process.
4. Design forward-fix PR, not a reset or old-state deployment. Keep immutable runtime, data, source and contract archives, publication ledger and configuration revisions. Stage 19 rollback is an appended revision. Run all checks and get explicit approval.
5. After authorized deployment, run Stage 20 fixed-endpoint sample check and independently exercise service functionality. Record actual recovered state, irrecoverable changes, outage/detection, verified availability, RPO/RTO, actions and improvement review.

For host failure: verified release candidates may provide local read-only reference; no alternate cloud site is automatically created. For repo/account failure: restore private Git bundle offline, recover account/hosting rights independently. For data corruption: never promote historical data or silently rewind ledger. For configuration failure: append a reviewed configuration revision or forward-fix. For local draft loss: owner must manage independent private exports; never treat public recovery as private data escrow.

## Console limits
recovery.html displays policy / targets and the runbook, imports bounded canonical snapshot manifest and optional paired drill report in memory. It checks shape, digest and derived metrics; no file verification, GitHub authority, live monitoring or production RPO/RTO claim. The real CLI verifies all payload bytes. No browser localStorage, network calls or automatic restoration.


## Stage 69 — Backup capacity optimization

The Stage 68 Git tree had 19,954 paths, 258,540,337 logical bytes and 946 distinct Git blobs (15,588,284 bytes). Immutable runtime closures are intentionally retained. V2 uses content-addressed objects inside each self-contained snapshot, not shared mutable storage, Git history removal, or an incremental chain. Identical content across paths is backed up once; every path is restored independently. No compression or new dependency is required.

| Bound | Legacy v1 | V2 |
| --- | ---: | ---: |
| Logical source paths | 20,000 | 40,000 |
| Logical restored payload | 320 MiB | 640 MiB |
| Physical payload objects | 20,000 | 20,000 |
| Physical payload bytes | 320 MiB | 320 MiB |
| Single payload | 32 MiB | 32 MiB |
| Canonical manifest | 8 MiB | 24 MiB |

The --capacity command is read-only and requires the same clean bound checkout, inventory and security validation as capture. It reports logical source and unique physical object counts/bytes, manifest bytes, headroom, saved payload bytes, and an 80% warning per bound. Exceeding a hard limit blocks capture; warnings do not bypass security/restore checks. The count excludes the two envelope files when reporting payload objects; payload bytes exclude manifest and READY. Storage provider compression, disk allocation, actual billing, Git/hosting sizes and live RPO/RTO are not measured by this metric. Allow adequate disk space for the expanded restore. Existing runtime source audit limits (30,000 runtime files and 2,000 roots) and deployment package budgets remain independent and unchanged.

CI retains the existing trusted-branch-only classified snapshot upload, 30-day retention, and read-only workflow permissions. It now also retains a capacity report with the manifest and restore report. No repository history, credentials, private Git bundle or ignored output is included in the snapshot. A v2 backup must be verified/restored with Stage 69 or a compatible later tool (older tools cannot read v2); keep trusted recovery tooling alongside backup evidence. Existing v1 snapshots can still be read using their original tooling or the new reader.

## Stage 70 — Simple recovery console

The recovery page now opens with three primary tasks: daily backup, local record inspection and incident recovery. Commands, exercise objectives, exact manifest identifiers and full incident procedures remain available in collapsed native disclosures; the main summary shows logical file size and deduplicated payload size when applicable (MiB, not compressed upload size). The page is intentionally not a live backup monitor. It never uploads records, authenticates origin, restores production or mutates data. The original v1/v2 contracts, CLI, capacity limits, trusted-branch retention and security rules remain unchanged. Browser regression exercises keyboard disclosures, accepted synthetic manifests and reports, rejection and clear/reset on both viewports.

## Stage 78 — Recovery Rehearsal Efficiency

Use one command for routine backup and isolated recovery rehearsal from a clean exact Git checkout:

```sh
node scripts/disaster-recovery.js --backup-and-drill ../source-snapshot ../recovery-rehearsal
```

Both destinations must be new, distinct, disjoint, with existing real parent directories outside the live source tree (or the exact existing ignored CI destinations). The batch retains the full security/runtime preflight and exact-commit checks, captures the classified source, verifies the written snapshot payload before `READY`, then independently reopens the complete on-disk snapshot using its expected snapshot ID through the existing drill. The drill verifies actual payload bytes again, materializes separate restored files and rechecks every byte, Git executable mode, path and public-content rule before the restore report and `READY`. The batch prints the unchanged backup/capacity JSON only after the entire drill and source identity checks succeed. The paired restore report still lives in the restore directory.

The previous routine CI sequence (`--backup`, standalone `--verify`, `--drill`) becomes one invocation. The standalone middle pass duplicated the drill's complete snapshot verification; removing it reduces snapshot-payload verification passes from three to two, while keeping the separate restored-tree verification. No verification is replaced by a cached in-memory plan. Legacy v1/v2 reading and all standalone commands remain available for independent verification, capacity assessment, and restoration of existing backups. Any failure is nonzero; a partial output is not successful batch evidence, and existing directories are never overwritten. CI keeps the same manifest, capacity and restore report paths, full snapshot trust gate, 30-day evidence retention, permissions and Stage 77 post-deployment inputs. No new dependency, runtime, publication or deployment; actual RPO/RTO and provider billing are not measured by this optimization.


## Stage 86 — Recovery Digest Optimization

The exact Git-tree capture now computes the Git blob SHA-1 and SHA-256 for one freshly read representative per expected Git blob ID. Every other logical path is still independently read, checked against the existing path/size limits and compared byte-for-byte to that verified representative before reuse; the expected Git ID alone is never sufficient. Unbound-local source capture continues to hash every path. Every expanded-tree verification (including legacy v1 and isolated restoration) independently hashes one representative per expected SHA-256, rereads every other path, and requires exact byte equality, length and matching Git blob metadata. Restored executable modes and per-path public-content classification/credential scanning are unchanged. Object verification, manifest and READY checks remain independent. The temporary maps contain only that call's verified bytes and metadata, with no persisted or cross-phase verification cache.

The verified Stage 85 source contains 20,942 logical paths and 959 uniquely identified objects. With the same inventory, capture and expanded restore each reduce content SHA-256 computations from 20,942 to 959 (and Git-blob SHA-1 computations likewise for an exact Git checkout). The two independent packed-object verification phases already hash each object once and remain unchanged. All actual path reads, byte comparisons, exact Git checks, limits, reports, v1/v2 compatibility, backup capacity, permissions and Stage 77 production verification are preserved; operation count savings are not a measured CI duration or bill reduction.
