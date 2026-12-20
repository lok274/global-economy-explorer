# Stage 71 — Provider Evidence Request Planning & Gap Tracking

Stage 70 provides an independently anchored, fully replayed continuity checkpoint. The ten WDI percentage-series observations still lack authenticated provider evidence and version-specific redistribution proof. Stage 71 turns the current private reconciliation into a deterministic per-observation worklist and individually selectable unsent evidence request drafts. It does not obtain evidence, contact any party, record submission, authenticate a statement, accept a grant, or change publication eligibility.

## Private local workflow

Use Node 22+ and a clean checkout. Keep the independently retained Stage 70 checkpoint token, checkpoint, ordered journals, worklist, and packets in restricted private storage outside **every** Git worktree (directory 0700, files 0600). Never upload these files, tokens, identifiers or receipts to Git, CI, shared/public storage or the live site. Each input path must be absolute, normalized, JSON, symlink-free and regular. Use new output names; no overwrite. The existing maximum of four journal files applies, with 32 MiB per journal, 64 KiB checkpoint, 128 KiB worklist and 32 KiB packet limits.

```sh
node scripts/publication/provider-request-planning.js --prepare /private/checkpoint.json EXPECTED_CHECKPOINT /private/worklist.json /private/segment-1.json
node scripts/publication/provider-request-planning.js --verify /private/checkpoint.json EXPECTED_CHECKPOINT /private/worklist.json /private/segment-1.json
```

Pass every accepted Stage 69 segment in order after the output/input argument. EXPECTED_CHECKPOINT is the separately protected accepted Stage 70 token, not a digest read from an untrusted checkpoint. Each operation invokes the full Stage 70 recovery/replay engine in memory and validates its closed gates, latest report, exact Stage 68 plan, all ten request identities, record bindings and both immutable ledger digests. The worklist itself is a projection, not a new evidence source, and has no document contents or claim text.

### Worklist and gap tracking

Each row is bound to the exact observation, series, economy, year, source version, lineage receipt, rights key, reconciliation digest and fixed WDI locator. The action identifies the corresponding evidence collection task:

| Current Stage 68 state | Next action |
| --- | --- |
| awaiting-response-evidence | Obtain exact original evidence |
| conflicting-response-context | Clarify conflicting declarations and/or response identity |
| shared-artifact-needs-row-binding | Obtain exact row-specific document scope |
| unregistered-response-context | Obtain authoritative row-specific corroboration |

All rows retain every canonical Stage 68 blocker and continue to require authoritative evidence for the original provider, source release, record identifier, compilation chain and redistribution basis. A declaration's context is missing, declared but unauthenticated, or conflicting. Extra fixed questions are added for identity conflicts, conflicting fields and shared cross-row artifacts; a conflict never hides a sharing gap. The worklist reports counts by action and series, missing declarations, shared-row gaps and local response context. These are workflow counts, not confidence scores, response rates or a count of qualifying documents. Exact duplicates remain in the original Stage 68 input and count only once in the row's unique receipt count. No receipt identifier, response ID, claimed sender, locator, declared claim digest/text, artifact digest or bytes are copied into the worklist. The reconciliation binding digest is not permission or sender authentication.

### Single-observation packet

Pick the exact request digest from the current private worklist (do not guess an identifier).

```sh
node scripts/publication/provider-request-planning.js --packet /private/checkpoint.json EXPECTED_CHECKPOINT /private/worklist.json EXACT_REQUEST_SHA256 /private/observation-draft.json /private/segment-1.json
node scripts/publication/provider-request-planning.js --verify-packet /private/checkpoint.json EXPECTED_CHECKPOINT /private/worklist.json /private/observation-draft.json /private/segment-1.json
```

A packet contains a private binding to the current worklist, request, task, observation, lineage and checkpoint. The English plain-text `draftText` is a documentation request for the exact public-style WDI indicator, economy, observation year, archived snapshot date and official record locator, with the relevant fixed questions. It includes no observation value, response details, private token or receipt, and makes no claim of permission. The fixed helpdesk knowledgebase URL is contact context only, not a verified recipient, address, live link check or delivery channel. The draft is unsent; the tool does not open a website, send mail, fill a form or produce a submission receipt. The entire JSON is private. An operator may independently decide whether and how to request evidence, and must not disclose private bindings or sensitive contents. No contact is required by this stage.

The worklist is regenerated from the supplied accepted checkpoint and compared in full, and the packet is regenerated from its exact selection and compared in full. A changed history, rollover, new accepted response or modified worklist/packet makes prior outputs stale against the new accepted checkpoint even if a row's apparent state is unchanged. No stale draft is silently reinterpreted or merged. Re-prepare and explicitly choose the request again. Old private files remain untouched. As in Stage 70, the tool cannot establish which token is newest; independently protected custody remains essential.

## Verification and limits

Offline tests perform real Stage 68–70 replay using only synthetic Stage 67 fixtures, with ten exact requests across two series, all four action categories, duplicate/conflict/shared evidence, complete unauthenticated claims, missing declarations, exact draft questions, privacy omission checks, 19 rehashed mutations, stale/incorrect checkpoints and unsupported command rejection. The actual accepted Stage 70 checkpoint is replayed locally with zero responses; the resulting worklist still shows ten evidence requests and fifty missing declarations. No actual message is sent, no response simulated as real, and no private data is checked into CI. Both publication ledgers, frozen observations, five GDP references, v2 active and v3 draft remain unchanged. This stage is not authority, rights clearance, data acquisition or release.
