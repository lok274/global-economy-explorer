# Stage 22 — Incident & Problem Management

## Scope and trust
This project is a public static site. incidents.html is a private **in-memory local working area**, not a multi-user incident database, authenticated workflow or public incident record. Refreshing loses data unless the maintainer explicitly downloads the private JSON. Do not enter secrets, personal information or detailed exploitable incident material; never commit the journal or upload to public Actions, Pages or a public issue. Existing GitHub Issues or a separately approved private incident system remain the authoritative operational record (maintainer manually creates/updates it); no automatic issue writes, acknowledgments, close, notifications, schedule, on-call service, deploy or data mutation. Use security reporting paths for sensitive issues.

## Triage
Impact and urgency each range 1 (highest) to 4 (lowest), evaluated manually. Monitoring severity does not directly determine incident priority. Matrix:

| Impact / urgency | 1 | 2 | 3 | 4 |
| --- | --- | --- | --- | --- |
| 1 | P1 | P1 | P2 | P3 |
| 2 | P1 | P2 | P2 | P3 |
| 3 | P2 | P2 | P3 | P4 |
| 4 | P3 | P3 | P4 | P4 |

Proposed reference objectives (not authorized SLA): P1 acknowledge 15 min / resolve 4h; P2 60 min / 24h; P3 4h / 72h; P4 24h / 7d. The elapsed time starts at declared detection time, highest priority ever recorded applies without clock reset, latest resolution time is cleared on reopen; elapsed may include earlier closed intervals and is not availability or response SLA. Future/inconsistent assessment is unknown. Targets are wall-clock, no business-hour exclusions, not promises of human service. Action due dates are independently chosen and overdue means unverified after due date.

## Workflow
1. Create an incident with observed impact, service, self-described owner, UTC timestamp, impact and urgency. No real record is prepopulated. Acknowledge -> investigating -> optional mitigated -> resolved -> closed with reason/evidence at each step. Re-triage before resolution with recorded reason. Reopen resolved/closed to investigating; first reopen linked closed problem if applicable.
2. Create a problem, link one or multiple non-closed incidents (each incident at most one problem). Record root cause and supporting evidence (self-reported, not independent technical proof). Add improvements with due dates and owner. Each improvement must be completed then explicitly verified with evidence; no identity or independent review assertion.
3. Problem closure requires RCA, linked incidents resolved/closed, and at least one current-cycle improvement with all current-cycle improvements verified. Any incident ever reaching P1/P2 can close only after its linked problem closes. Reopening a problem preserves prior events/actions as historical, clears current RCA, requires new analysis and current-cycle action(s). No deletion or editing of past events through UI.
4. Use Stage 19 append-only settings, Stage 20 forward-recovery PR and Stage 21 isolated restoration. Actual repair, change authorization, containment, production restoration and closure of authoritative external issues occur separately.

## Evidence integration
Import Stage 12 monitor report JSON. Existing validator normalizes check structure and recomputes alerts/aggregate; only fail, warn, unknown emitted as references, no raw detail or supplied severity/alert fields transferred. Fingerprint is SHA-256 of normalized report; reference includes check ID, source commit/run/attempt if present, completed time and status. Unknown is not confirmed failure. Correlate recurring check IDs manually with existing incident; duplicated same normalized report/check reference rejected within a workspace.
For Stage 21 import actual manifest and paired report; existing validators verify manifest digest and cross-linked report shape/measurements. A successful rehearsal offers a reference-only item; out-of-target or unknown metrics provide additional references, never automatically a real outage. No production RPO/RTO assertion and no actual restored bytes are read. References are local/unattested even when a GitHub run ID is provided; visit trusted run independently before treating it as evidence. Only manual attach to a non-closed incident, no auto-create or auto-close.

## Private journal handling
Workspace is capped at 1,000 events / 2 MiB. Canonical JSON with schema/policy, sequential event UTC time, exact typed fields and SHA-256 of canonical body. Replay rejects invalid state, unknown fields, dangling links, duplicate evidence and out-of-order events; no in-place update. Hash is self-computed, not a signature or proof against a person rewriting the entire file. Import requires current events be an exact prefix of incoming journal; to switch, first export then explicitly clear. Separate copies can diverge; no auto merge. Maintain trusted previous copies in private storage independent of public source backup. Journal filename and ignored output directories are blocked from the site's classified tree. No browser storage or network write. Use downloaded canonical JSON only.
```sh
node scripts/incident-management.js --verify-policy
node scripts/incident-management.js --verify ../incident-workspace-private.json
node scripts/incident-management.js --verify-history ../earlier-private.json ../incident-workspace-private.json
node scripts/incident-management.js --monitor ../monitoring-report.json
node scripts/incident-management.js --recovery ../snapshot/manifest.json ../rehearsal/report.json
```
CLI reads bounded regular files and outputs only structural summary or minimal references; no raw private titles, owners, notes or secret values; errors generic. It does not store or alter incident records. Keep private files outside repo and avoid placing them in CI. CI runs only synthetic test fixtures plus static policy; monitoring checks policy offline, never inspects real private journal. Existing schedules and permissions unchanged.

Stage 20 release policy v3 includes incidents.html, with legacy v1/v2 manifests still accepted. Stage 21 source snapshot policy remains unchanged; private incident journal excluded from public capture and must be independently maintained. Browser UI simulation and local CLI tests are not authenticated multi-user or live production site verification.
