# Stage 67 — Observation-Level Provider Provenance & Evidence Requests

This stage investigates the ten 2024 percentage-series observations retained as drafts by Stages 64–66: real GDP growth (NY.GDP.MKTP.KD.ZG) and services value added as a percentage of GDP (NV.SRV.TOTL.ZS), each for IDN, IND, JPN, SGP and ZAF. It preserves the existing five GDP reference observations, active evidence contract 2.0.0, draft 3.0.0 and both ledgers.

## Procedure

Use Node 22+ in a clean checkout, with the complete verified Stage 66 private bundle and a private directory outside the repository. Never put the source bundle, resulting capture, raw responses, evidence request queue or row receipts in Git, CI artifacts, public storage or an external message.

```sh
node scripts/publication/observation-provider-evidence.js --plan
node scripts/publication/observation-provider-evidence.js --acquire /absolute/private/stage66.json /absolute/private/stage67.json
node scripts/publication/observation-provider-evidence.js --verify /absolute/private/stage67.json
node tests/observation-provider-evidence.test.js
```

The registry fixes the source version, manifest, previous qualification registry, source anchors, ledgers, series, period and selected economies. The twelve HTTPS requests use the existing bounded transport: before/after source anchors, concept and metatype catalogues, two full-cohort observation queries (including footnotes), two dimensional data queries, two country/series metadata queries and two selected-country/series/year metadata queries. The [World Bank Metadata API documentation](https://datahelpdesk.worldbank.org/knowledgebase/articles/1886695-metadata-api-queries) defines metadata concepts and types; the [dataset terms](https://www.worldbank.org/ext/en/legal/terms-conditions/datasets) are context, not new record-specific permission.

Every capture is retained in the private file, with its exact hash, response status and registration state. Replay validates the nested Stage 66 report and recomputes the complete Stage 67 plan, row receipts, summary and queue from the captured bytes. No network is needed for replay. Digest binding establishes reproducibility of the local captured evidence; it is not a cryptographic authentication of original providers.

## Evidence distinctions

- Archived and fresh observations are mapped to the exact economy, series and year. Fresh matches require both source anchors, matching archived primary record hash, matching dimensional record hash and the original blank source status. A complete but different response cannot replace archived evidence.
- The archived row's footnote is hashed with a JSON pointer and classified as explicitly empty, whitespace-only or nonempty context. A concept catalogue listing FootNote does not establish row-level provenance.
- Country notes and series Source fields are linked as separate contextual receipts. Series contributor categories do not identify which contributor supplied any specific observation.
- Year-scoped metadata is only examined for an exact FootNote variable identity. An unavailable endpoint, invalid shape, absent matching variable, ambiguous identity, empty fields and current nonempty exact context are distinct states. Even exact nonempty context is unregistered evidence, not proof of origin or redistribution rights.
- Each row has a deterministic evidence request with its official data locator and lineage digest. The queue asks for the original provider/release, source record/revision and compilation chain, and version-specific applicable redistribution conditions/third-party limitations. It includes no data values and is not automatically sent. The [World Bank Data Help Desk](https://datahelpdesk.worldbank.org/knowledgebase) is the contact context.
- Provider origin and redistribution proof remain unresolved. No new reference or formal eligibility, rights grants, approval, network message, ledger write, contract activation, publication, or deployment command exists.

## Verification

The initial local live capture reproduced both WDI source anchors, the catalogue and both registered combined metadata captures. All 12 endpoint captures returned HTTP 200; five matched registered byte digests and seven were current unregistered captures. All ten archived observations had explicitly empty footnotes, and all ten matched the fresh primary and dimensional records. The returned year metadata contained Country and Series context but no exact FootNote variable for any of the ten rows. Zero exact original providers and zero redistribution proofs were qualified. This is a capture-specific result; later runs may differ or fail closed.

Offline regression fixtures exercise unavailable endpoints, full cohort replay, changed footnotes and incorrect dimensions, ambiguous metadata, wrong economy and year, unregistered exact context, rehashed report/queue/permission tampering, invalid commands and unchanged public artifacts. CI uses only committed source fixtures and synthetic supplemental metadata; private live captures are never prerequisites.
