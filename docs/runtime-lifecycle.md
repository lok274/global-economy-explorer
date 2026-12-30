# Stage 50 — Runtime Lifecycle & Capacity Governance

## Stage 195 — Append-only runtime volumes

Run the usual preparation, plan and write commands. Continue to hydrate a clean checkout
with `node scripts/runtime-delta.js --hydrate` before serving it. The public paths and
expanded bytes do not change with this storage revision.

When new program files are needed, both `--plan` and `--write` report
`runtimeArchive`. Check `newSourceFiles`, `sourceHeadroom` and `remainingRoots`.
The separate `newFiles` field counts expanded browser paths.

The 29,959 Stage 186 source files and seven standalone delta packs through Stage 194
are sealed. A new runtime generation appends a canonical JSON record followed by one
LF to `scripts/runtime-volumes/000001.txt`. Each record retains the sequence, parent
digest, content references, object hashes and per-generation limits of the previous
format. The generated .gitignore tail binds each record digest to its exact roots.
Only new objects are compressed. An unchanged program writes no record.

Every physical volume except the last is exactly 16 MiB. The writer fills the last
volume before starting another, even if the boundary falls inside a record. Treat
these files as one ordered byte stream. Never edit, split or normalize them by hand.
Commit all changed volume files, the generated .gitignore and the corresponding
release outputs together. A stale writer, a gap, a truncated record or changed
bytes must fail verification. Git history checks independently compare committed
prefixes, including the previous tail. Existing standalone packs cannot be replaced.
The deployment pipeline reconstructs and scans every URL. Only the expanded assets
go into Pages. Source snapshots include the volumes for offline reconstruction.

Run `node scripts/runtime-lifecycle.js --audit` to check the independent ceilings.
The source count charges each original file, each standalone pack and each volume
once. At the transition it is 29,966 of 30,000. The first new generation opens a
volume. Subsequent generations use its remaining bytes. Logical source backup
capacity is 640 MiB before deduplication. The fixed 360,278,601 bytes alone leave
room for at most 19 volumes, even ignoring all other files. At least 15 source
file slots therefore remain while the other limits and storage format hold.
The snapshot bound is a conservative ceiling, not a release forecast.

The independent ceilings of 2,000 runtime roots, 30,000 generated URLs and
256 MiB of expanded delta content still apply. A single revision can add multiple
roots. Check these counts as well as the recovery and package budgets.
Use `node tests/runtime-volumes.js` to exercise boundary and history checks.

If a write is interrupted, stop other writers and keep the existing source and
uncommitted edits. Inspect `.runtime-append.lock` and the working diff. Use a separate
clean checkout of the last verified commit to regenerate pending changes. A
partially written suffix cannot be used for recovery. Validate with the commands
below before publishing. Never reset the branch or remove an earlier record.

## Stage 192 — Research profile and bounded data blocks

Use the standard acceptance and runtime generation commands. Acceptance
regenerates and checks the public coverage labels and progress totals from
the full teaching inventory. The formal profile needs only that summary.
Opening the teaching workspace still loads its panels and source partitions.
Latest observations reuse the deeply frozen economy for their own mode.

For reported observations and the evidence registry, each page pins the
SHA-256 of the complete JSON followed by the ordered file hashes. Each
reader verifies up to two downloads at a time. A missing block, wrong slot,
changed order or incorrect complete digest prevents the export. Previous
single-file pages retain their own readers and are still verifiable.

The writer groups adjacent records from one source, aiming for 2 MiB of
original JSON per block. Large runs split between records. Each table keeps
its own row order, field names and JSON literals. A column can store one
constant, a dictionary with indexes, or a list of values. The year marker
is a raw control character that cannot occur in a JSON literal. Citation
links remain explicit, including when their order or count differs from
the observations. The build compares both reconstructed exports against
the source and scans both compact and restored data.

Each envelope remains limited to 4 MiB. Both the inflated payload and the
restored JSON are separately limited to 8 MiB per block. Each of these two
datasets is also limited to 16 blocks and 32 MiB of restored blocks in
total. These are byte limits, not a browser memory estimate. A single
oversized record cannot be split. Keep the existing package file counts,
history limits and page budgets when adding a source.

## Stage 189 — Independent economic data

Keep authoritative series, evidence and sources unchanged. For Hong Kong
display labels, aliases and quarterly interpretation, edit data/hk-series.js.
Do not edit the generated resources, URL attributes or history packs.
Run the existing maintenance preparation and apply commands below.

Each active page pins its own immutable data URLs in data-series. Identical
datasets share one resource across pages. The verified JSON envelope contains
a slot name and a gzip-compressed JSON payload. Code is never evaluated from
the data. A data-only edit keeps the adapter and page program identical. When
the schema changes, version the adapter and keep older formats readable.
An older cached page continues to request its own content-addressed URLs.

Current candidate packages select the bound resources. Keep all prior
series files in Git, source backups and the Pages output. A runtime-only
restore still needs the matching source snapshot for HTML and series.
Page budgets include the encoded data at the point the corresponding
module is first loaded. Use HTTPS or loopback HTTP with Web Crypto and
DecompressionStream. Missing or altered assets must fail closed.

For safety, verification checks the decompressed JSON, exact export fields,
hashes, allowed pages, closure identity and data size. The existing release,
startup, history and hosting limits remain in effect.

## Stage 187 — Incremental runtime storage

Stage 186 pins 29,959 existing URLs. Keep these files intact. New URLs are
reconstructed from append-only SHA-256 named packs in `scripts/runtime-deltas/`.
Each pack links to the previous pack or the Stage 186 inventory. Records name
the URL, size, SHA-256 and any immutable base file. Only new content is deflated.
The generated tail of .gitignore binds the exact projected roots. Never edit
that tail or force-add generated runtime files.

After checkout or isolated source recovery, run `node scripts/runtime-delta.js --hydrate`
before serving locally. CI, Pages and npm test hydrate automatically. Existing
files must match. Run `node scripts/runtime-delta.js --verify` to check without
writing. The normal maintenance commands below write one pack per changed
generation. Review the plan before writing. A scope-only change creates no pack.
Stage 195 supersedes the one-file-per-generation writer. The existing 30,000
source file limit includes packs and volumes. The audit separately
tracks expanded URLs, retains the 2,000-root ceiling and checks the frozen base.
Preview, development, production and Pages budgets apply to expanded files.

To recover all runtime URLs, run `node scripts/runtime-delta.js --restore ../runtime-recovered`
from trusted source with a new destination outside the checkout. This produces
the runtime subtree only. Use the matching verified source backup for original
HTML, configuration and evidence. Never deploy a recovered historical tree
over current data. The recovery drill independently replays the archive from
its Git-free snapshot and compares it with the verified live checkout.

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

## Stage 72 — Runtime Growth Optimization

Previously the full acceptance scope changed when any scoped source, test, CI or documentation file changed. Its generated literal module was embedded in numerous content-addressed browser closures; changing only that one value caused each affected closure to be copied in full. Stage 71 added 246 runtime files despite changing only CI storage policy.

Stage 72 preserves the complete existing acceptance input list (plus the new tooling, tests and guide). Its canonical `data/acceptance-release.js` still holds the exact computed token for CLI checks, full source snapshots, release manifests and evidence. Every current page is emitted with one canonical `data-release-scope` attribute on its root HTML element; only this generated attribute and the already-normalized versioned bootstrap URLs are excluded from acceptance hashing to avoid self-reference. Package verification binds every page to the manifest scope and checks exact module bytes.

The single special runtime projection is the generated acceptance token module: in a content-addressed browser closure it becomes a fixed, dependency-free adapter reading that page's scoped HTML ID once at module evaluation, rejecting missing or malformed values. No network request, storage, global mutable token, extra script, cross-runtime import, CSP relaxation or new service is added. All other files are copied byte-for-byte; the actual projected file bytes determine the existing SHA-256 content ID. Browser tests compare the page and runtime scope with the verified package manifest. Evidence and query receipt contracts retain the full acceptance scope semantics, including stale-version detection. The token is a version reference, not an authentication credential or signature.

The first migration creates new content-addressed roots for affected closures; it does not edit or delete any historical root. Old cached pages still load their original immutable literal scope. New cached HTML continues to carry its own scope while reusing identical code; it does not silently read the latest mutable token. The current verifier also accepts old literal-scope packages; older verifier versions can reject the new adapter, so use the Stage 72 or newer verifier for new packages. Actual browser code/data changes still create a new runtime ID and immutable closure; only scope-only changes can reuse it.

### Plan a maintenance change
```sh
node scripts/acceptance-release.js --write
node scripts/runtime-release.js --plan
node scripts/runtime-release.js --write
node scripts/runtime-release.js
npm test
node scripts/runtime-lifecycle.js --audit
```
The plan is read-only, shows new roots/files/bytes, existing roots and pages requiring a scope or bootstrap update. It requires an up-to-date acceptance token; always inspect actual changes before using --write. A CI/documentation-only acceptance update with identical runtime inputs should report zero new files/bytes and updated HTML markers. A genuine runtime source modification still changes the closure. Existing source/runtime, release and backup limits, Stage 48/49 protected roots and retention policies are unchanged. The optional full-history hosting export can still exceed its existing limit and must fail; use the deduplicated source backup for recovery, not as a hosting package.

## Stage 83 — Source Inventory Optimization

Source audit and independent package retention verification previously filtered the complete runtime record list again for every protected root; the audit summary did the same for every active, compatibility and archived root. Each individual check now groups the current records by exact runtime root in one pass using a private in-memory index, then aggregates only that root's members. Preserve incoming record order, exact relative paths, byte counts, SHA-256 digests, missing/changed-root errors and the existing registry anchor. Standalone `rootRecord` retains its prior prefix semantics. Every audit still independently reads all source runtime files, validates paths and hashes the bytes; every package still verifies its own manifest and on-disk payload. There is no persisted cache, shared verification result, new dependency, policy change or deletion of history. A subsequent call always builds a fresh index from its inputs.

The Stage 82 source archive sample has 20,392 runtime files, 1,070 roots and 495 protected roots. In the complete `--audit` path, per-root full-list membership visits fall from 31,913,480 to two linear passes totaling 40,784 record visits; the member aggregation and SHA-256 checks are unchanged. This describes the root grouping work, not the number of file reads, overall execution time or CI billing. Tests compare the complete report and every anchored digest with the old exhaustive algorithm, enforce bounded path reads and reject reordered/missing/altered protected members, with no change to full-compatibility caps or recovery policy.

## Stage 87 — Acceptance Scope Optimization

The existing deterministic acceptance token still covers the identical ordered, deduplicated source/module list and normalized text (including UTF-16 code units, file names, NUL separators and CRLF normalization). Instead of BigInt XOR, multiplication and truncation for every code unit, calculate the same low 64 bits using two 32-bit words: the FNV prime is 2^40 + 435, split the low word into two 16-bit halves to compute the carry with exact integer arithmetic, then use 32-bit multiplication and retain the low 32 bits of each word. The original offset and 16-digit hexadecimal encoding are unchanged. This is an equivalent version identifier, not a cryptographic integrity or authentication mechanism.

Each invocation still discovers the full ordered scope and reads each input; no persistent cache, skipped file, altered normalization or changes to the excluded generated token/review decisions. Regeneration retains the existing nine projection commands in their original order before reading inputs; read-only verification still rejects a stale token. Existing runtime, data integrity, security, recovery and release verification controls and all historical tokens remain unchanged. The runtime growth test checks the entire real scope against the old BigInt algorithm, exhaustive UTF-16 code units, deterministic fixtures, carry and ordering edge cases, and the canonical generated token. Timing of the isolated digest calculation does not measure complete CI runtime or billing.

## Stage 90 — Runtime History Digest Optimization

Each independent source inventory still validates the anchored registry, discovers and independently reads every runtime path, validates path/type/size, builds the same ordered SHA-256 records and checks every protected root. A fresh invocation-local content digest memo indexes independently read bytes by byte length only; a matching length is never evidence of identical content. Only a complete `Buffer.equals` match with an owned, freshly SHA-256-hashed representative can reuse its digest. Unmatched bytes are always hashed, including an altered protected member (which the unchanged protected-root check rejects). The memo is private to that audit; the source inventory accepts no external cache or expected content, and does not depend on Git blob IDs, mtimes, persistent state or source cleanliness. Source planning and disk package verification retain their independent checks.

Retained content is bounded to 1,024 representatives / 16 MiB; each size bucket to 128 representatives / 1 MiB. New values that exceed any cap are independently hashed without retention. Older matching representatives remain usable only after complete byte comparison. These bounds describe retained content and per-lookup candidate work, not total process RSS. All registry, manifest and report formats, source/file caps, full compatibility limits, backup/recovery, security, workflow, test ownership and production verification remain unchanged.

On the deployed Stage 89 inventory, 20,392 logical runtime paths (259,057,109 bytes) had 667 distinct contents (7,484,874 bytes). Instrumented tests observed 20,392 independent path reads and 667 content SHA-256 computations rather than 20,392 (96.7% fewer content hashes; excludes registry and aggregate digests). Independently hashing each real read reproduced every record. Fixtures cover equal-length differences, mutable input, empty content, fresh invocations, bucket/count/byte cap fallback and an intercepted same-length change to a real protected duplicate. In four alternating warmed local runs on the same source, the median complete source inventory elapsed time was 0.832 s before and 0.688 s after (about 17.3% lower; no assertion of overall CI or billing savings). No browser/runtime assets, formal data, historical protection or deployment policy changes.

## Stage 157 — WDI catalog projection

Only the active WDI browser runtime emits `data/research-angles.js` with one JSON record per line. The source file stays in its canonical two-space format and remains an acceptance input. The projection reads the data literal without evaluating JavaScript, rejects noncanonical or lossy input and retains the module wrapper. Changing the projected bytes produces a new content-addressed root. Other page runtimes keep the source representation. The runtime test loads both modules and compares the complete ordered set of 100 records, including nested fields.

The WDI stylesheet removes rules for the retired simple-query form, keeps the map table width and keyboard focus indicator, and shares identical ranking, recovery and selection styles. Generate both assets together with the normal plan and apply commands. Keep older roots available to cached pages.

## Stage 170 — Shared fields in the WDI catalog

The WDI build now checks whether the angle records share the same fields in the same order. When they do, it can store one JSON array of values per line and write the field names once in a mapping expression. At module load, each row becomes an object with the original field order and nested values. The build keeps the Stage 157 representation if the layout varies or the new output would not save bytes.

Maintain the original catalog as usual. The existing canonical JSON checks run before projection. The runtime test compares the generated export with the source and checks mixed layouts, escaped field names and nested values. This change adds no requests, dependencies or extra files.
