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

## Stage 91 — Browser Validation Resilience

Stage 90 production acceptance (run 50961148928) completed its first CI job in 128 seconds, but reported browser `not-run / browser-launch-unavailable` (Chromium 159.0.8154.0, zero browser checks). The second attempt of the **same commit** took another 168 seconds and obtained all 816 real Chrome checks. The different runner/browser environment means it is not known whether a same-run fallback would have prevented that particular rerun.

Keep the existing ordered installed-command discovery, but discover lazily so the normal path probes and launches only the first working candidate. If the initial launch returns null before acquiring a usable DevTools session, the existing launch cleanup path is completed and at most one additional launch is attempted: prefer the next version-verified installed command, otherwise retry the first command with a new isolated temporary profile. Fixed list, at most four version probes and two total launch attempts; existing per-attempt timeouts and sandbox/network restrictions remain intact. No downloads, installation, new dependencies, live site access or privileged sandbox bypass. An explicit browser override does not discover alternatives. A thrown launcher error is not retried. Once a session is acquired, all original protocol/server/page/resource failure gates remain hard failures; do not retry a failing smoke test. Two unavailable launches still report `not-run / browser-launch-unavailable`; the report identifies the last attempted browser (or the one actually used), and the existing stricter flag and production probe still require a real pass. Artifact shape, integrity digest, two viewports and all existing browser checks are unchanged.

Fixtures instrument discovery and launch counts, alternate and same-command startup fallbacks, unavailable/explicit override behavior and post-acquisition failure/cleanup. They do not claim a synthetic browser pass. The optimization can avoid a full CI rerun when the bounded in-job alternative succeeds; it adds no extra launch on the normal path, may add startup time on an unavailable runner, and cannot guarantee successful launch or overall CI/billing savings. No browser runtime assets, official research data, security, recovery, or deployment policy changes.

## Stage 159 — Chromium startup diagnostics and recheck

Stage 159 supersedes the Stage 91 limit of two launch attempts. The normal path still uses one launch. Until a page DevTools session connects, a failed launch cleans up its temporary profile and the harness tries the next installed command immediately. If both fail, it waits one second before a final launch. A missing alternative falls back to the first verified command with a fresh profile. Discovery remains lazy, with up to four version probes and three launches. Explicit overrides stay on the configured command. An unexpected launcher exception aborts the run. Once connected, any protocol, local server, browser check or resource failure remains a failure. The sandbox, loopback endpoint and external request restrictions still apply.

The existing frontend report records each launch in `browser.startup` with a fixed command name and outcome. A `connected` entry records only CDP acquisition. Check `browser.status` and the check rows for the actual result. No browser command means zero attempts and `no-working-installed-chromium`. Three unavailable launches give `browser-launch-unavailable`. Both produce `not-run` with zero browser checks. Earlier artifacts may lack attempt details.

- For `spawn-error` or `early-exit`, check that the runner can start the installed Chromium with its sandbox enabled.
- For `port-timeout` or `invalid-port`, check temporary profile storage and available runner resources.
- For `target-unavailable`, `endpoint-rejected` or `cdp-unavailable`, check the installed browser and local DevTools startup. Keep the loopback restriction in place.

Use the original checkout and verify the same preview package ID before a separate strict recheck. Follow the instructions in the [operational summary](release-management.md#stage-159--verification-follow-up). Keep the fresh JSON separate from the original evidence. A successful recheck leaves the original run's result unchanged.
