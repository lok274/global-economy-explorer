# Stage 59 — Source-Specific Observation Status & Exact Publication Proof

## Scope and evidence boundaries

Stage 59 targets the frozen 13-row 2024 nominal GDP pilot. It adds no human or AI independent reviewer, no website JavaScript, no database writes, no release authorization, and no new network workflow. The Stage 55 deterministic machine policy and publication ledger are unchanged. Source facts, rights context and exact publication permission are separate concepts.

The World Bank [V2 API enhancements](https://datahelpdesk.worldbank.org/knowledgebase/articles/1886674-new-features-and-enhancements-in-the-v2-api) document forecast flag `F` and the per-observation footnote parameter. A blank flag is not a declaration of reported/actual status. [Advanced Data API Queries](https://datahelpdesk.worldbank.org/knowledgebase/articles/1886686-advanced-data-api-queries) describe multidimensional retrieval; its value-only response is not observation-status evidence. No other provider's status table is applied to WDI.

## Local operation

Node 22+; no API keys or account needed. Choose absolute paths outside the checkout, in a trusted private directory. Do not upload captured source responses, derived reports, or proof dossiers.

```sh
node scripts/wdi-publication.js engine-acquire pilot /private/wdi-acquisition.json
node scripts/wdi-publication.js engine-source-proof-plan
node scripts/wdi-publication.js engine-source-proof-acquire /private/wdi-acquisition.json /private/wdi-source-proof.json
node scripts/wdi-publication.js engine-source-proof-verify /private/wdi-source-proof.json
```

An existing exact Stage 57 acquisition with selection `all` can also be used. The tool replays Stage 57 and Stage 58 rather than trusting a supplied classification report. The new, fixed 16-request plan uses the frozen source metadata before and after, 13 exact registered citation URLs with footnotes, and one advanced data request for precisely the same 13 country/series/year tuples. It uses the bounded Stage 57 HTTPS transport, no redirects or credentials, no arbitrary endpoints, with response and total byte limits, retries and deadlines. A private bundle is written exclusively with mode 0600; the CLI prints only summary counts and checksums. Replaying stored bytes is integrity verification against registered evidence, not cryptographic authentication of live server origin.

## Decision states

- `explicit-forecast`: exactly replayed WDI numeric record with explicit `F`.
- `source-published-status-unspecified`: the exact WDI row and its value are corroborated, but the source flag is blank. This is a **diagnostic** label, not an actual/reported value, not a new formal observation mode, and not authorization.
- `missing`: source returned null; not publishable.
- `unrecognized-source-status`: nonempty undocumented status; not mapped.
- `unverified-source-row`: value, citation, earlier binding or source anchors not exact.

The exact direct citation must contain only one matching row, including the exact raw record digest, footnote and source flag. The dimension response must have exactly the intended rows, no duplicates or extra dimensions, exact source version and raw values. A mismatch blocks the affected row; invalid dimensions or failed source anchors block the entire current binding.

The private dossier binds existing Stage 55 rights/scope keys, row and citation digests, direct capture + record + JSON pointer, dimensional capture + record + JSON pointer, source version and qualified Stage 58 evidence. Rights context includes explicit series license and attribution and recognized terms; it still does not establish version-specific permission to redistribute all underlying source material. Period context includes exact qualified country notes and series unit/range; it is not the exact formal period and scope authorization. Fiscal periods and aggregate membership retain their existing v1 restrictions.

The registration queue deduplicates the common series rights key, preserves each row scope key, and lists unresolved status rows. Registration is diagnostic only, not a caller-controlled policy installer. `eligible` is contingent on the unchanged formal Stage 55 gate; the source proof bundle has no release/application command and always sets publication/deployment authorization false.

## Tests and next decision

`node tests/source-proof.test.js` exercises only deterministic fixtures: exact citations and dimensions, explicit forecast, blank/unknown/null flags, duplicate and changed rows, version drift, transport failure, proof tampering, private path restrictions and unchanged formal research files. It runs in the existing validation workflow; live network calls are local and not uploaded.

A future policy revision could model an explicit source-published-but-unclassified observation separately from actual, estimate and forecast, with distinct display and comparison restrictions. Such a policy migration must retain the original flag, require exact redistribution permission and period/scope evidence, and must not retroactively reinterpret the current formal ledger. Stage 59 does not implement or enable that policy.
