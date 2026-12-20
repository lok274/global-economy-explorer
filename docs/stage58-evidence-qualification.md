# Stage 58 — Automated Evidence Qualification & Publication Eligibility

## Purpose and boundary

Stage 58 checks Stage 57 private acquisitions against a code-owned versioned evidence registry and the existing Stage 55 machine publication policy. It distinguishes a documented current source declaration, corroborating context, an exact formal publication proof, and publication eligibility. This is a machine-only diagnostic/candidate tool; it does not change the publication ledger, install a release, modify registered data, contact a reviewer or activate a publication workflow.

## Qualification rules

- Rebuild and verify every acquisition with Stage 57. Reconstruct the selected registered machine audit, including exact manifest, source version, raw and second record, normalized observation, citation, status, rights key and scope key. Use either the 13-row pilot or the 715-row selection. A full capture can qualify the pilot without re-downloading; a pilot cannot qualify all.
- The versioned registry records only SHA-256 digests, source identity and a few official public metadata labels, not raw research responses. Its entries are from the successful actual Stage 57 HTTPS capture examined on 2026-12-20. Accept a registered Series exact response digest only when the batch/manifest/version, before/after anchors, frozen indicator metadata and exact provider organization agree. The fields Dataset, IndicatorName, Source, License_Type, License_URL, Periodicity, Unitofmeasure and Referenceperiod must match the code-owned rule. Report the exact field pointers and value hashes. Never use a similarly named indicator or arbitrary license string. New/changed source versions or documents fail closed until a new versioned registry is explicitly introduced.
- The five captured indicator declarations specify CC BY-4.0 and identify the original source organization(s). The current licensing documents' exact registered response digests are recognized separately. These are qualified **source license declarations and attribution context**, not the exact version-specific legal permission required by Stage 55. The World Bank's [licensing page](https://datacatalog.worldbank.org/public-licenses) explains attribution and license terms; its [restricted data documentation](https://data.worldbank.org/restricted-data) notes possible third-party conditions. Neither a public declaration nor a hash of an unpinned private document can bypass formal rights policy.
- Verify annual frequency, reference-year range, unit, currency, and raw-to-normalized transformation. This is series unit/periodicity context, not country-year scope proof. For the **2024 nominal GDP pilot only**, recognize exact Country SpecialNotes response/value digests for four calendar-year countries (IDN, JPN, SGP, ZAF), one fiscal-year country (IND) and EU aggregate context. The official [WDI reporting period guidance](https://datahelpdesk.worldbank.org/knowledgebase/articles/201203-are-all-wdi-series-on-a-calendar-year-reporting-pe) explains calendar-year assignment of fiscal periods. The [India country metadata](https://databank.worldbank.org/metadataglossary/world-development-indicators/country/IND) specifies a March fiscal year end. The helpdesk HTML shell can change on a fresh retrieval; a unique bounded exact article block (not arbitrary stripped text) has a separately pinned SHA-256. When only this article hash matches, report that whole-document bytes differ and recognize period context only; never use this exception for license or release proofs. Compare the expected dates to the exact draft, detect discrepancies, and retain the India fiscal/EU aggregate blockers. Do not infer all other countries or historical years from general annual frequency or absence of a special note. EU aggregate context does not prove membership or overlap.
- Never infer an observation is reported from blank status, a draft status, an annual range, or Country ExternaldebtReportingstatus (not GDP). Preserve source-null and Stage 55 documented forecast handling. Keep old atomic publication policy decisions and require its exact code-owned rights and scope proof digests plus current exact frozen binding and no detected scope conflict. Report distinct blockers; a verified qualification bundle still cannot authorize deployment.

## Commands (Node 22+)

```sh
# Reuse a Stage 57 private acquisition (all may also be used for pilot)
node scripts/wdi-publication.js engine-qualify pilot /absolute/private/stage57-all.json
node scripts/wdi-publication.js engine-qualify all /absolute/private/stage57-all.json
node scripts/wdi-publication.js engine-qualification-prepare pilot /absolute/private/stage57-all.json /absolute/private/stage58-pilot.json
node scripts/wdi-publication.js engine-qualification-verify /absolute/private/stage58-pilot.json

# Single explicitly initiated live acquisition + qualification + private bundle
node scripts/wdi-publication.js engine-qualify-live pilot /absolute/private/stage58-live.json
node scripts/wdi-publication.js engine-qualification-verify /absolute/private/stage58-live.json
node tests/evidence-qualification.test.js
npm test
```

Summary commands emit counts and blocker classes only. Bundles include the embedded private acquisition and detailed report, restricted to a new absolute JSON path outside the checkout (existing size, mode 0600, symlink and overwrite controls). The qualifier does not accept caller-written rules, proof flags or verdicts. Offline replay is exact and compares full reconstruction; it cannot establish historical network origin for arbitrary unpinned captures. A previously observed digest in the versioned registry can qualify a matching declaration but is not a legal grant or a proof of historical authenticity. Do not upload or commit private bundles. Live capture is explicit, bounded and anonymous using Stage 57; CI is fixture-only.

## Observed baseline

Replayed the actual Stage 57 full source capture: exact frozen records matched 715/715. All five indicator metadatasets passed license declaration, source attribution, annual/reference range and unit checks for the 715 rows. Current dataset terms and licensing pages matched registered hashes. A fresh pilot acquisition also reproduced the declarations; the public helpdesk shell changed while its exact bounded article block matched. Prime pilot: 13/13 series declarations corroborated, 5/13 country-period context corroborated, 1/13 EU aggregate context only, 7/13 exact period source unresolved. For other years or indicators the narrow country-period rule deliberately does not apply. No status classification, final exact rights or scope proof was invented. 712 statuses unspecified, 3 null, 0 eligible; all 13 pilot rows blocked. The Stage 55 policy and formal data remain unchanged.

The positive decision path is tested entirely with synthetic objects; tests assert forged metadata with plausible license fields but a nonregistered full digest cannot qualify. Actual private captures are separately replayed locally; no raw captured source bytes are added to the repo.
