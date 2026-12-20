# Stage 56 — Automated Source Evidence & Classification Resolution

## Purpose

Build on Stage 55 without changing its publication-policy ID, ledger, eligibility decisions, registered source snapshots, or published partitions. The new offline diagnostic resolves source product semantics from exact indicator metadata and reports precise missing evidence for both pilot and all-batch selections. It requires no independent people, AI agents, API keys, external verdicts, network calls, or browser JavaScript.

## Evidence boundary

1. Replay registered manifest, exact primary and second data records, metadata before/after retrieval, transformations and citations through Stage 55. Resolve product class only when the source dataset, series ID, SHA-256 of the exact frozen indicator metadata, exact title and named organizations match the code-owned catalog. Other metadata versions remain unresolved until a versioned rule is registered.
2. Distinguish the product class from an observation's status. The ILOEST modelled series includes national observations and imputed data; the ILO also produces projections. Do not mark all ILOEST observations as estimated, and never convert blanks to reported. Stage 55's explicit API F forecast classification and null handling are unchanged.
3. Display public documentary reference notes separately from frozen authoritative proofs. The current World Bank indicator license display is informative, not proof of rights for a historical version or of third-party terms. Frequency is informative, not proof of the exact country, reference period, aggregate membership, or units.
4. Report the exact source manifest, original record, observation, citation and metadata hashes, Stage 55 policy keys and proof hashes, blockers, and machine-generated evidence acquisition requirements. The report is diagnostic only, with publication and deployment always false. An exact replayer reconstructs the report from registered sources; a recomputed digest on an edited report cannot substitute for that replay.
5. Store no private evidence or reports in the checkout; no formal output writer or network acquisition is provided. A future policy version must register exact official evidence (including version, country, period, definition, comparable units/status and document bytes/hash), then validate it through the machine publication engine. An unrelated live ILO export or a matching numeric value alone is insufficient.

## Run locally (Node 22+)

```sh
node scripts/wdi-publication.js engine-evidence pilot
node scripts/wdi-publication.js engine-evidence all
node scripts/wdi-publication.js engine-evidence-prepare all /absolute/private/stage56.json
node scripts/wdi-publication.js engine-evidence-verify /absolute/private/stage56.json
node tests/source-evidence-resolution.test.js
npm test
```

The summary commands emit counts and diagnostic requirements, not row values. For the detailed report use a new absolute JSON path outside the checkout; the existing bounded private candidate I/O creates it with 0600 permissions, rejects symlinks and overwrites, and verifies the entire document. The report can become stale with later registered batches; do not treat it as authorization. No report is stored by the repository or sent to an external service.

## Baseline and next machine steps

Current registered latest batch: 715 rows, including the 13-row nominal GDP pilot. Five indicator metadata products map to three source-product types: 429 mixed-source national accounts, 143 international price statistics, and 143 ILO modeled-estimate-series rows. None of these descriptors resolves an individual row's reported/estimate/forecast status. 712 rows are unspecified and 3 source values are missing. No exact redistribution or period/scope proof is registered. All 715 remain blocked; formal release count remains zero. The requirements list is a machine-generated worklist, not a review assignment.

- Acquire exact versioned official row-status data for the source series, including source provider, matching revision, geography, year and indicator definition (712).
- Acquire version-bound source rights and attribution evidence and exact country-year period/scope evidence (715 each). The project must not assume permissions from generic terms.
- Add explicit fiscal-year and aggregate membership policy before supporting those special scopes (33 and 55 rows respectively; overlapping blockers).
- Do not publish source-null observations (3). Preserve the original raw records.

Public references checked 2026-12-20 are recorded in `scripts/publication/source-evidence-catalog.json` as paraphrased notes, not archived source proofs. The frozen indicator metadata referenced by the catalog already exists in the registered batch. No private evidence files or new research data are committed by this stage.
