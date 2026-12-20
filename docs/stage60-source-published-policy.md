# Stage 60 — Source-Published Data Classification & Publication Policy Migration

## Registered draft, not publication

This stage registers **evidence-bundle 2.0.0 as a draft**, with an executable prospective validator pinned by SHA-256. The contract catalogue uses compact deterministic JSON serialization to preserve the existing page performance budget while retaining both full schemas. The existing contract lifecycle requires the draft to exist in a prior checked-in revision before activation. The active schema, v1 validator, version router, machine policy, publication ledger, official observations and research readers remain unchanged. No real observation, evidence packet or private research bundle is committed. No human/AI independent reviewer or API key is needed.

The v2 bundle keeps reported, estimate and forecast exactly separate, and adds a fourth physical logical partition, `source_published`. Its dedicated SourcePublishedObservation definition disallows unrecognized statuses and requires original blank flag, original draft classification, exact proof and registered record digests, exact rights and scope keys, qualification states, explicit reference-only usage and a display label. It is not an actual, estimate or forecast. A prospective v2 validator may project a properly gated published reference **only** into its distinct reference partition; it cannot be used as the current runtime reader. The v1 router rejects the entire v2 wire format. The draft preview tool only accepts drafts, not published references.

The candidate policy is limited to the registered 13-row 2024 WDI GDP (current US$) pilot. See the World Bank [V2 observation status documentation](https://datahelpdesk.worldbank.org/knowledgebase/articles/1886674-new-features-and-enhancements-in-the-v2-api): blank flags are not documented as actual; explicit F remains forecast. The new mode requires an exact finite numeric value, blank flag and fully reconstructed Stage 59 proof. Missing, unknown status and mismatches cannot enter the preview.

## Local operation

Use Node 22+ and an absolute path outside the checkout to an existing Stage 59 private proof bundle. All output remains local; the writer exclusively creates a new JSON file (mode 0600), with bounded size and symlink-free paths.

```sh
node scripts/wdi-publication.js engine-source-published-plan
node scripts/wdi-publication.js engine-source-published-prepare /private/source-proof.json /private/source-published-migration.json
node scripts/wdi-publication.js engine-source-published-verify /private/source-published-migration.json
```

The private bundle includes:
- **Legacy upgrade:** only retags already validated v1 records to v2, adds an empty reference partition; verifies exact lossless restoration to v1 and the current machine ledger/snapshot hashes. It does not install the result.
- **Isolated reference preview:** draft source, exact original citations and new-mode rows only; no legacy rows or claims. Source metadata and observation payloads remain private. Unresolved period information retains the original draft note rather than being represented as confirmed. Qualified rows remain candidates, never published.
- **Policy audit:** exact original classification, new classification, per-row source/rights/period decisions, blockers, evidence hashes, summary, contract and policy anchors. Verification rebuilds the whole bundle from the current registered source evidence, Stage 59 captures and active formal ledger, rather than accepting fields or eligibility decisions supplied by a caller. Offline capture replay is integrity verification, not server-origin authentication.

The prospective contract reader enforces shape, graph, exact reference lane and publication metadata gates. The Node candidate engine separately verifies actual registered proof bytes and authoritative machine policy. Caller-supplied digest strings or schema success are never permission. There is no apply, activate or deploy command.

## Policy decisions

- The exact-verified pilot classification removes the blank-status blocker **only in the draft reference lane**. Older machine and ledger rules remain exactly as before.
- Accept exact qualified country/series period context for reference-only use, including the separately labeled India fiscal period; the existing WDI [reporting period rule](https://datahelpdesk.worldbank.org/knowledgebase/articles/201203-are-all-wdi-series-on-a-calendar-year-reporting-pe) describes the year mapping. No default calendar assumption or EU overlap/membership inference. The period evidence hash is a contextual qualification digest, not broad authorization to compare.
- The series declares CC BY 4.0; [World Bank dataset terms](https://www.worldbank.org/ext/en/legal/terms-conditions/datasets) also permit exceptions for some third-party data. Require existing machine-verified version-specific rights proof, attribution and qualified exact series terms. Do not infer rights from generic licensing, unknown permission, HTTP success or an inaccessible restrictions page. No new rights rule has been installed.
- All other frozen identity, quality, normalization, second retrieval and footnote gate failures remain blocking.
- No automatic mixing with reported/estimated/forecast observations, comparison, ranking, aggregates, legacy CSV, claims or M12 retrieval. A future publication-specific reference display/export policy must be explicit and separate.

## Activation and rollback

Before activation: adopt the separately registered pinned v2 validator in the lifecycle process; keep the v1 reader and transaction serializer for historical replay; add versioned machine transaction dispatch, reference-only partition generation and release/rollback checks; ensure reference-specific display uses the warning label with source, original status, citation, period, fiscal/aggregate restrictions and attribution. Validate all existing comparison, export, retrieval, lineage and governance consumers, including behavior when reference rows are present. Exact rights and qualified periods remain prerequisites. A separate explicitly authorized launch is required; this stage does not change active v1 or formal research files.

Downgrade of a migrated legacy bundle with empty reference partition is exact. A bundle containing reference observations **cannot** be downgraded to reported, estimate or forecast by relabeling; restore the separately bound original v1 snapshot instead. The formal ledger has not been changed.

Tests: source-published-policy.test.js uses bounded deterministic fixtures, prospective published-shape examples with synthetic digests (not permission), fail-closed policy, exact regeneration, rejection of tampering, draft-only reference previews, v1 runtime rejection and lossless nonempty legacy rollback. The normal CI never retrieves live research evidence.
