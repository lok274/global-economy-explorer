# Stage 57 — Automated Source Acquisition & Evidence Binding

## Purpose

Acquire public official WDI source evidence through a bounded, anonymous HTTPS process, then match the retrieved bytes and exact observation identities to Stage 56's registered frozen evidence. Distinguish a successful download, exact frozen-byte match, exact row binding, and a current contextual documentary candidate. A captured document is not a release grant. Stage 55 publication policy and formal ledger remain unchanged.

## Fixed source plan

`pilot` selects the registered 13-country 2024 GDP selection (16 requests); `all` selects the latest registered 715 rows across five series (41 requests). The plan, selection, source version, endpoints and expected digests are generated in code from the pinned manifest and Stage 56 report, never from a user-supplied URL or private verdict.

- Source metadata before and after, exact raw response, alternate retrieval, and indicator metadata: 5 pinned endpoints for pilot / 17 for all.
- World Bank Metadata API: exact Series, Country and combined Country/Series metadata queries. Bind only a unique, exact source=2, concept and variable ID from a complete single-page envelope. The combined query may return separate Country and Series concepts instead of Country-Series; those are not treated as exact country-series evidence. Field pointers and value hashes are indexed once per variable, with rows referencing those indices.
- Public document candidates: indicator pages, World Bank summary terms, restricted-data notes, dataset terms, licensing page, reporting period policy, India and EU context, ILO methodology for unemployment. No scraped text is treated as permission or a row-specific status. Capture and retain current document bytes locally if available, with hash and provenance, not a claim that these are archived historical proofs.

API contract: [World Bank Metadata API](https://datahelpdesk.worldbank.org/knowledgebase/articles/1886695-metadata-api-queries) and [Indicator API](https://datahelpdesk.worldbank.org/knowledgebase/articles/898599-indicator-api-queries). Public license references include [dataset terms](https://www.worldbank.org/ext/en/legal/terms-conditions/datasets) and [data access and licensing](https://datacatalog.worldbank.org/public-licenses); these remain documentary candidates, including when the source anchors match.

## Transport and private replay

- Only fixed official HTTPS URLs, GET, anonymous, no request body, cookies, API key, user-provided URL, redirects, HTML execution, or external uploads. Node's normal HTTPS trust configuration applies; the CLI does not defeat TLS or introduce proxy credentials.
- One sequential read at a time, max 48 endpoints, 2 attempts, 10 s/request attempt, 180 s total, 1 MiB/response and 12 MiB total successful raw payload; 32 MiB cap on private JSON. Reject unexpected content type, invalid JSON/UTF-8, empty/oversized payload, redirects, and unsafe endpoints. Retry only bounded transient failures; respect bounded Retry-After or stop rather than retry earlier than requested. Capture sanitized reason codes rather than raw errors.
- Source anchors must match the exact registered SHA-256 digests before **and** after. Each row requires both raw series responses, indicator metadata SHA-256s and exact unique country/series/year record hashes matching registered values, status and footnotes. Equal numbers alone, changed formatting, drift, missing records or incomplete capture cannot bind a frozen row. Contextual documents do not become exact row proofs merely because the data anchors match.
- Every capture is recorded once with its exact bytes encoded in base64 and SHA-256 (failed captures have no body). Replay rebuilds the plan, decodes/validates bytes, reconstructs the entire binding report and compares the canonical result. It rejects changed endpoints, stale plans, altered bindings, and mismatched bytes/hashes. **Offline replay checks internal consistency and correspondence to trusted registered digests, not historical network-origin authenticity**: an adversary can recreate an unpinned current document and its digest. No such document can authorize publication. No capture has a mechanism to write the formal data or ledger.
- Detailed bundles can contain official source documents/records; never commit or upload them. Use a new, absolute private JSON filepath outside the checkout. Existing bounded private I/O prevents overwrites/symlinks and writes with 0600 permissions; preflight is before the network request. Verification is offline. Only summaries are emitted to stdout; no raw document is displayed. No scheduled live retrieval or new workflow is introduced; CI uses local fixtures exclusively.

## Local use (Node 22+)

```sh
node scripts/wdi-publication.js engine-acquisition-plan pilot
node scripts/wdi-publication.js engine-acquisition-plan all
node scripts/wdi-publication.js engine-acquire pilot /absolute/private/stage57-pilot.json
node scripts/wdi-publication.js engine-acquisition-verify /absolute/private/stage57-pilot.json
node scripts/wdi-publication.js engine-acquire all /absolute/private/stage57-all.json
node scripts/wdi-publication.js engine-acquisition-verify /absolute/private/stage57-all.json
node tests/source-acquisition.test.js
npm test
```

A completed capture may contain failed endpoints: read its endpoint-code counts, anchor state, exact-frozen-row count and candidate counts. Zero new permission, scope or status proofs are granted, even if the exact row replay succeeds. The remaining requirements and existing eligibility are copied from Stage 56, not overridden. For the baseline, all 715 records remain blocked (712 unspecified, 3 missing); no formal data is installed. Future policy work must establish exact version-specific attribution/redistribution, exact period/scope, and authoritative observed/estimated/forecast semantics from sufficient source documents before changing Stage 55 eligibility.

## Validation

The regression tests use the actual registered frozen bytes delivered via in-memory fixture responses, plus synthetic metadata and document responses. They cover both selections, source drift, format drift, row edits, identity and concept mismatches, partial failures, corrupt/oversized payloads, redirects, HTTP errors, retries, timeouts, aggregate budget, offline tamper detection, private path safety and formal-data immutability. Real official HTTPS retrieval is optional and separate from CI; it may fail because of upstream availability or restrictions. The observed live summary belongs in the PR description, not an uploaded research bundle.

## Compatibility capacity maintenance

Stage 57's new immutable runtime roots exceeded the former 12,000-file envelope for the **explicit local full-compatibility production export**. Increase that export's validator limit (including the v7 full-history production format) to 16,000 files. Keep the default active-plus-pinned production, preview/development and older non-full formats at 12,000 files; keep per-file, 256 MiB total, manifest byte ceilings, retention registry and existing runtime history unchanged. This does not alter normal performance budgets, authorize deployment, or remove historical source files. Regression tests check full-history creation, verification, backward compatibility and the two file-count ceilings.
