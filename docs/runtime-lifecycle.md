# Stage 50 — Runtime Lifecycle & Capacity Governance

Runtime files are immutable source history, not disposable build cache. Stage 50 does not delete, overwrite, republish or move historical source files. The Stage 49 base commit `2579b0e7b90294682154e68279e5996a43b49f8c` anchors 495 runtime roots (9,422 files). The checked-in operational registry specifies each root's exact relative paths, sizes and SHA-256 through a deterministic aggregate digest, plus the distinct Stage 48 and 49 page runtime generations. Source audit checks all 495 roots, not only candidates. Registry bytes are pinned in the source tool; a revised retention policy needs a reviewed change, and should extend the protected archive rather than remove entries. No automatic expiry or time-based deletion.

## Candidate projection
- Production v8 default: current page closures plus the explicitly pinned Stage 48/49 closures, deduplicated by immutable root. Each included pinned closure is checked against its source anchor, even if also active.
- Preview/development: active closures only; the existing alternate main/review environment scoping remains.
- Explicit full compatibility: include all source runtime paths, with the same manifest envelope hard bounds. It is an alternate candidate, not the capacity-gated default and may exceed performance budgets. It never changes the live branch.
- Archive roots excluded from the bounded projection remain accessible in the source repository. This is **not** a claim that a migrated hosting provider will serve those URLs. Older cached HTML and bookmarks can request excluded roots. Before any real hosting cutover, review access telemetry, cache and URL requirements, alternative full-compatibility hosting and recovery; explicitly approve that decision. Do not copy a bounded package over GitHub Pages as a rollback.

## Local commands (Node 22+)
```sh
node scripts/runtime-lifecycle.js --audit
node scripts/release-management.js --package production ../candidate-stage50
node scripts/release-management.js --verify-package ../candidate-stage50
node scripts/release-management.js --package-full-compat ../candidate-complete
node scripts/release-management.js --verify-package ../candidate-complete
node scripts/release-management.js --plan-rollback ../candidate-complete ../candidate-stage50
```

Audit is read-only, offline and deterministic. It partitions all source runtime roots into active, compatibility-only and archived, with exact counts/bytes, source inventory digest and anchor identity. No command publishes or uploads. Use new local output directories. Full export is bounded by the existing manifest hard limits and not exempt from independent deployment acceptance gates.

v8 manifest binds the exact registry bytes and retention mode/pin set to the package ID. Browser manifest import checks structure, scope and digest only; standalone Node verifier checks exact payload paths, SHA-256, pinned root membership and complete bytes, active runtime content IDs, configuration and environment. v1–v7 manifests retain previous validation semantics. A self-authored manifest/digest does not authenticate origin; retain trusted CI artifact + commit. Rollback planning marks missing runtime paths protected and remains forward-recovery-only. Never restore old formal data or reset the branch.

Reassess retained generations and source limits before every hosting migration. Stage 50 pins two prior releases by policy (not age). A future policy revision must preserve old anchor entries, append newly protected roots and explicitly review compatibility before advancing pins. Source archive growth is still tracked; bounded packages do not reduce Git repository storage.

Stage 69: the historical source inventory now exceeds the optional full-compatibility deployment envelope of 19,800 files. In this case the actual export must fail rather than silently omit archive roots or raise release limits. The standard active-plus-pinned production candidate and isolated preview/development packages retain their original budgets. The complete source backup is independently recoverable using the deduplicated Stage 69 continuity snapshot; it is not a hosting package. The runtime lifecycle test checks rejection of the real oversized export and exercises legacy full compatibility with a bounded test-only projection containing all protected roots and active closures.
