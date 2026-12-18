# Security Policy — Global Economy Explorer

## System and scope

This repository and GitHub Pages app publish publicly accessible economic teaching and research files. The UI is not an authentication or confidentiality boundary. The entire public repository, its Git history, staged official snapshots, submitted review packets, and formal release receipts may be read or copied. “Draft”, “formal”, and “illustrative” refer to evidence status, not access control. Never store secrets, credentials, restricted data, personally identifying private records, or unauthorized materials here. Browser workspace state is untrusted, same-origin local storage, not an encrypted private vault.

Scope: application and local storage, repository/data contracts and ingestion, public review submission, trusted Node attestation/publication scripts, GitHub workflows, generated immutable assets, governance/monitor/security consoles, recovery tooling and their interactions.

## Threat model and trust boundaries

- Visitors control URL parameters, local browser storage, uploaded/local JSON, and JavaScript execution in their own browser. They never acquire GitHub permissions from those inputs.
- External source/API responses and PR packet text are untrusted data. Bound parsing, validate canonical contracts, data identity, paths, raw bytes and version before use.
- The actual review/authorization boundary is GitHub's identity, permission and exact PR/commit/plan evidence observed by trusted Node commands: reviewer at least write with independent account from submitter, authorizer maintain/admin and independent from reviewer for promotion. UI labels/packet claims are not authorization. Historic receipts are not a substitute for fresh authorization.
- Source code and immutable data are public. A malicious repository writer or compromised account may alter both code and checksums. GitHub branch protection/settings, MFA and token scope are genuine remote controls; this framework does not assert that they are enabled and does not change them.
- CI on PR code may be manipulated by the PR itself; trusted main-branch workflow revalidation and deliberate authorized deployment remain necessary. Do not run privileged workflows on untrusted code.

## Security invariants

- Default deny unpublished/unclassified *content* for public repository admission. Published content includes explicitly approved public drafts; privacy is not achieved by splitting JS partitions. Classification, ignore rules and credential scan assist the owner; do not upload potentially sensitive material in the first place.
- No browser/guest may change formal ledger, activate candidate data, mint review approval or get privileged credentials. No GitHub token in client, saved workspace or artifact. Browser storage accepts bounded validated local data only.
- Preserve independent account identities, exact review PR contents/head, source snapshot fingerprints, preview digest and authorization receipt; fail closed on mismatch, revoked permission or invalid provenance. Do not widen GitHub role permissions without a separately authorized policy decision.
- Raw registered data, versioned runtime, sealed release details, submitted packets and fixed coverage anchor are immutable; ledger is append-only under existing publication rules. Never overwrite a previously deployed version or invent approvals.
- Use explicit read-only workflow permissions, fixed upstream full commit SHA action references, no persistent checkout credentials; operations that read authenticated provenance run only on trusted branch. No automation can push, promote, grant rights or restore in place.
- Enforce application meta CSP: same-origin code, no unsafe inline script or eval; monitor may connect to the fixed GitHub API origin, other app pages same-origin. Disallow embedded object/iframe loads and network form submissions. Inline styles remain for current charts/layout. Do not claim meta CSP can enforce frame-ancestors, HTTP-level permissions, HSTS or report-only.
- Security reports show rule identifiers and safe paths only; never matched secret values. Backups are private local bundles outside the repo, hash verified and restored in a new isolated directory. Do not upload secret-bearing backups or automatically push.

## Reportable findings and severity context

Report realistic bypass of authenticated review/authorization, unauthorized publication, manipulation of immutable data or formal sources, executable content injection affecting another user, credential exposure or exfiltration, unsafe workflow permissions or untrusted execution, disclosure of private information, or recovery failures. Prioritize reachable impact and affected scope; false semantic approval, poisoning formal statistics, or credential leakage are material even when the application has no personal accounts. Public read access to intentionally published content is expected, not evidence of a private ACL bypass. A disclosure of unexpectedly sensitive data remains reportable. Do not downgrade findings merely because a local or static frontend is involved.

## Known limitations and unresolved decisions

No comprehensive security audit, penetration test, full-history secret scanning, reliable PII/DLP classification, server-side private authorization, full HTTP security headers, automated identity/2FA or branch-protection verification, continuous security-alert delivery, or externally held verified backup is established by this implementation. CSP same-origin is not project-path isolation on a shared GitHub Pages origin; inline styles are retained. Hashes and version IDs are not independent cryptographic signatures. Local backup tests do not prove disaster recovery for actual production. Do not treat these gaps as owner-approved exclusions or accepted risk. Owner must decide future private storage, independent review staffing, branch/ruleset policy, credential rotation and offline retention.

## Reporting

Do not post credentials, exploit payloads or private data in public Issues. Notify the repository maintainer privately through a mutually agreed channel; if no private reporting channel is established, request one without including details. For a confirmed exposed credential, revoke/rotate before trying to remove Git history. Record non-sensitive incident details and evidence with the existing monitoring and governance workflow.
