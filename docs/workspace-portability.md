# Stage 29 — Local Research Workspace Backup & Portability

## Purpose and usage

Browser storage is scoped to an origin: a move from GitHub Pages to Firebase Hosting, a new browser or a new device does not automatically carry over existing saved comparisons or learning progress. This stage adds explicit local-only backup and restore without changing the hosting project.

1. Open Learn → 來源與資料狀態 → 備份與遷移本機工作區 (also linked from saved comparisons).
2. Select saved comparisons (default), optionally research notes and quiz answers (both off by default). Download the JSON over HTTPS or localhost.
3. At the destination on the **same build environment**, select the original file. Review the counts and conflicts. No writes occur during preview.
4. Choose merge (default, keeps existing conflicts) or replace (only included sections, including intentionally empty sections). Confirm and apply. Keep the original backup until the destination is verified.

## Contract v1

- Canonical UTF-8 JSON envelope: kind, schemaVersion, environment, createdAt (UTC ISO timestamp), sections, sha256. Digest is SHA-256 of canonical compact JSON without the digest field. The file is the exact pretty-printed UTF-8 JSON plus newline, so duplicate keys, edits and unknown fields are rejected. A valid hash is integrity only, **not authentication or trusted evidence**.
- Sections: savedComparisons (0–6, stable catalogue IDs, exact comparison settings; derived display labels are not exported), studyNotes (string), quizAnswers (safe existing state-contract IDs and integer choice 0–99; no scoring/answer-correctness assertion). No official data, evidence registry, review/approval records, feature flags, credentials, theme, caches or arbitrary storage keys.
- Maximum backup file 2 MiB, resulting stored payload 1 MiB. Invalid versions, environment mismatch, malformed IDs, unknown data modes, duplicate comparison IDs/semantic keys, any overflow or invalid digest fail closed.
- Merge appends unique comparison sets, skips semantic duplicates and rejects different sets with same ID, or a total >6. Existing nonempty notes and conflicting quiz answers stay unchanged; conflicts are reported. Replace only affects sections present in backup. Preview and a separate explicit confirmation precede any write.
- Restores respect the existing comparison feature flag. Same-environment only; production-to-production across origins is supported, preview/development-to-production is rejected.
- Import snapshots current workspace and latest known raw storage; rejects changed workspace, external tab writes detected before commit, unhydrated storage and known storage errors. A synchronous single-key write occurs before state update; quota failure leaves the existing state/storage unchanged. Browser localStorage does not offer cross-tab compare-and-swap: simultaneous writes at the same instant can still race. Close other tabs during restore. Legacy invalid data must be resolved before import.
- Backup is plaintext; never share sensitive data or commit it. Filename guard, gitignore and release allowlist exclude the designated backup filename, not arbitrary renamed data. No upload, cloud sync, credentials, account, automatic migration or Firebase deployment. File is user-owned; secure storage is user's responsibility.
- The Stage 28 performance reference is appended as v5, preserving previous baselines and existing absolute/relative thresholds. The baseline is the measured exact shared Stage 28 local source subset (two pre-existing documentation files only present in remote packaging), not live measurements or revised historical records.

## Validation

Automated contract, integrity, privacy, merge/replace, capacity, storage-error and concurrent-preview checks use synthetic in-memory data. The isolated preview Chrome smoke exercises Learn navigation, opt-in defaults, no writes until confirmation, actual restore and production key isolation on desktop and narrow viewports. Existing release/regression, hosting and security gates continue to run. No real user data or cloud project is used.
