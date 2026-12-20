> **Stage 57 存檔：** 舊服務水平控制台及 CLI 保留供歷史分析；每日工作流不再自動建立或上傳 SLO 樣本，原 SLO 所需診斷規則及歷史樣本仍保持相容。日常請使用 [簡易系統管理](simplified-operations.md)。

# Stage 24 — Service Level & Reliability Management

The console is a read-only, local memory assessment of sampled operational checks. Objectives are proposed internal service-level objectives (SLO), not contractual SLAs, continuous site uptime, official economic statistics, or authorization to publish.

## Policy
| Objective | Target (eligible sampled calendar days) | Required monitor rules |
|---|---:|---|
| Delivery | 95% | pipeline.baseline, pipeline.runtime, pipeline.regression, pipeline.release, pipeline.changes |
| Data quality & citation | 95% | quality.grid, quality.values, quality.recheck, schema.contract, citation.integrity, citation.lineage |
| WDI source | 90% | source.availability, schema.live |
| Freshness & coverage | 90% | freshness.retrieval, freshness.upstream, coverage.regression |
| Security & publication governance | 95% | security.preflight, publication.integrity, publication.authority |

The seven- or thirty-day denominator is every complete UTC calendar day before the specified exclusive end date (never today's incomplete day). An individual report covers only the instant(s) sampled, not the full day. Reports are grouped by **completion UTC day**. A fail or warn for any required rule marks that sample adverse; missing/unknown/NA is unknown; all required pass means good. An adverse sample makes the day adverse; otherwise a day is good only if every supplied sample is good. Unobserved days are unknown. Repeated runs in one day never increase the daily denominator; retries are retained, so a retry cannot erase a previously observed adverse result if both are supplied. Exact duplicates are deduplicated; conflicting content for a run/attempt or different commits for the same run rejected. Missing reports (including unsuccessful runs that never emitted a report) cannot be reconstructed by this tool.

For N days, G good, B adverse, U unknown, possible success range is [G/N, (G+U)/N]. Coverage is (G+B)/N. Display percentages are truncated to basis points. Allowed adverse days = floor(N*(1-target)), so short windows have coarse error budgets. Remaining budget range is [max(0,allowed-B-U), max(0,allowed-B)]. Confirmed breach if B exceeds allowed; otherwise incomplete if any unknown, met only if no unknown and within budget. Budget is in sampled calendar days, not minutes of outage. All objective thresholds are versioned in services/policy.js; change only via reviewed policy revision. No threshold changes occur from importing reports.

## Inputs and commands
- Actions monitoring workflow continues its existing trusted-branch schedule and gates. It now captures a compact sample from its actual report when available: validates the existing monitor contract, checks workflow origin/commit/run/attempt against current trusted job context, strips narrative/values, preserves fixed rule statuses and SHA-256 of the normalized source report.
- Download and unzip monitoring report.json or service-sample artifact slo-sample.json; multiple files may be imported. The browser validates structure/check order/sample fingerprints and source identities syntactically, **not cryptographically authenticated**. A workflow-shaped JSON is not a GitHub attestation. Missing evidence is visible; incomplete supplied historical coverage can never establish actual uptime. Maintain a complete private archive if true historical analysis is needed (artifacts expire after 30 days).
- Input limits: 500 samples, 256 KiB/file, 32 MiB per import, no storage or upload in browser. Samples must describe workflow reports, not local/offline checks; include canonical UTC timestamps. Historical policy mismatch fails closed.
- CLI `node scripts/service-level-management.js --capture PATH` converts a workflow-shaped Stage 12 report (in CI verifies actual environment context; locally not attested). `node scripts/service-level-management.js --evaluate YYYY-MM-DD 7|30 FILE...` outputs a deterministic SHA-256-bound assessment; no files yields unknown days. Nonzero means invalid input/policy; an unmet SLO is diagnostic and does not override the existing monitor job's own failure status.
- `node scripts/service-level-management.js --verify-policy`, then normal acceptance and immutable runtime generators, tests, regression and release checks. Private sample/assessment artifacts never become repository source, research records, or automated incidents. Use Stage 22/23 and existing release policies to review confirmed breaches or gaps.
