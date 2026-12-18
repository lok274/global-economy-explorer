# Stage 27 — Accessibility & Browser Quality Assurance

Stage 27 improves existing public pages instead of introducing another dashboard. Independent static checks cover every declared release page. The main app and WDI review now have keyboard bypass links targeting focusable main landmarks; primary view buttons expose current view rather than incomplete ARIA tab semantics. Inspector dialog isolates background siblings using inert, cycles Tab/Shift+Tab, closes on Escape and restores the original actionable focus (fallback to main if the original control is removed). Existing data modes and publication gates are unchanged. Focus indicators, reduced motion and narrower header layout have been improved.

## Run
```sh
node scripts/accessibility-management.js --verify-static
node tests/accessibility-management.test.js
mkdir -p accessibility-output
node scripts/accessibility-management.js --assess release-output/preview > accessibility-output/frontend-quality.json
# Optional stricter manual mode:
node scripts/accessibility-management.js --assess release-output/preview --browser-required
```
The input directory must be an exact verified **preview** release package, not a deployment or a live URL. Static source checks include language, title, viewport zoom, main landmark, keyboard bypass, main heading, ID uniqueness, aria/label references, labels, control names, img alt presence, tabindex order and tab semantics. They are project-specific heuristics for explicit HTML shells, not a general HTML parser or complete accessibility-tree evaluation. Dynamic templates and visual design are not exhaustively covered. Any failing static check rejects the gate.

When a working standard installed Chromium is available, the smoke harness launches an isolated temporary browser profile with sandbox enabled; uses a loopback-only HTTP server with an exact verified-file allowlist; denies external requests through DevTools; and checks the 18 shipped pages at desktop 1280×800 and narrow 390×844. Tests initial document readiness, real Tab/Enter navigation to main, runtime exceptions, relevant failed local resources and external request isolation; the monitoring page must show its honest offline fallback when its exact initial read-only GitHub API request is deliberately blocked (all unexpected external requests fail the gate); on the main page also checks keyboard route selection and theme switching. Horizontal overflow is measured for diagnosis but is not a hard gate: scrolling tables and existing mobile layout need review. Browser errors are gating when a session runs; unavailable browser executable or launch is explicitly **not-run**, never marked pass. The optional browser-required flag makes a non-run fail the command. No browser downloads or privileged sandbox bypass.

CI stores a frontend-quality artifact (30 days) after generating the verified preview package. The same static checks run in normal npm tests and monitoring; no external site traffic or deployment. Reports contain only policy, pass/fail states, diagnostic counts and package identity, not browsing content/user data. SHA-256 identifies output integrity, not attested authorship.

## Limits / manual follow-up
This is neither a complete WCAG audit nor a compliance claim. It does not verify all dynamic interactions, contrast ratios, screen-reader behavior, zoom/reflow at every viewport, text alternatives' correctness, all browsers, or field Core Web Vitals. Use actual keyboard/screen-reader review, visual contrast checks and cross-device tests before claiming accessibility. Browser not-run is a remaining gap. No new release page: release format remains v7. Stage 26 fixed performance baseline added as v3 (append-only; original v1/v2 historical reports remain valid), unchanged absolute thresholds and per-release relative budgets.
