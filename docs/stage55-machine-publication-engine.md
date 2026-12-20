# Stage 55 — Automated Data Quality & Publication Engine

## Boundary
No independent person or AI reviewer, account registration, token, network call, approval packet or direct deployment. Candidate generation and verification are offline. The formal ledger is genesis and every formal data file and original snapshot is unchanged. Ordinary Git code/CI and immutable history rules remain. The existing evidence contract v1 requires a review-shaped provenance field for published records; its explicit machine-policy label and audit digest describe automated provenance, not a human or AI reviewer. Actual formal installation and deployment are outside this Stage 55 PR.

## Run in the repository (Node 22+)

```sh
node scripts/wdi-publication.js engine-audit pilot
node scripts/wdi-publication.js engine-audit all
node scripts/wdi-publication.js engine-prepare pilot "$(git rev-parse HEAD)" "$(date -u +%F)" /absolute/private/candidate.json
node scripts/wdi-publication.js engine-verify /absolute/private/candidate.json
# Only after a real historic transaction exists:
node scripts/wdi-publication.js engine-rollback GENESIS "$(git rev-parse HEAD)" "$(date -u +%F)" /absolute/private/rollback.json
```
Pilot audits 13 records; all audits 715 latest registered rows. Candidate output is a new bounded private JSON only (max 32 MiB, exclusive atomic hard link, no overwrite or symlink, outside checkout). Filesystems without hard links fail closed. A blocked candidate contains no transaction or formal file payload; an eligible candidate contains the exact replayed transaction and generated formal file bytes but is not an installed release. Verification rebuilds from current registered sources and formal ledger; a changed package or base ledger is rejected. CI verifies that a later real ledger addition binds the exact previous Git SHA. No upload of private candidates or credentials.

## Deterministic rules
- Original snapshot, registered manifest, both source metadata versions, unique source row, second same-provider value/status, conversion, draft and citation digests must match.
- World Bank [V2 API documentation](https://datahelpdesk.worldbank.org/knowledgebase/articles/1886674-new-features-and-enhancements-in-the-v2-api) documents F as forecast. This is the only explicit flag mapped in v1; null is missing; blank, undocumented and unknown flags remain unspecified. Explicit F may change the isolated candidate mode without modifying the frozen draft or raw data. No case/whitespace inference or generic SDMX flag mapping.
- [World Bank terms](https://data.worldbank.org/summary-terms-of-use) are subject to indicator-specific exceptions and attribution. A license string in staging is insufficient. Rights/scope proof keys are bound to versioned code-owned rules and pinned official evidence bytes; there are currently no such complete rules. These source-policy rules are not an independent reviewer or external verdict interface. Future rules must be versioned without rewriting policies used by historical transactions.
- Fiscal and aggregate records are excluded in v1. An explicitly empty primary footnote is distinct from missing or unmatched nonempty notes; scope still requires exact proof. Never claim second retrieval returned an absent footnote.
- Grade A, finite value, exact citation, valid schema and mapping are required. A blocked row blocks its entire selected cohort. Revision only for same logical key and scope with strictly later retrieval date. Rollback appends transactions, never rewrites history.
- Actual latest batch: 715 rows, 712 unspecified, 3 missing and 0 eligible. All 13 pilot records remain unspecified. Synthetic forecast and rollback tests exercise success only in memory. Real-source replay rejects synthetic transactions.

## Security and operations
Machine candidate replay accepts only transactions rederived from registered original evidence and code-owned rules. Reject obsolete reviewer/AI receipts, stale/forged candidates, duplicate or downgraded observations and broken history. No write/deploy command. No new workflow or schedule. A later real formal release requires regeneration of governance/lineage, runtime, integrity and regression assets plus successful CI; this stage does not authorize pushing formal research data.
