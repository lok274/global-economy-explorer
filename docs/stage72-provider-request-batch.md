# Stage 72 — Provider Evidence Request Batch Assembly & Safe Operator Handoff

Stage 71 creates ten individually verified unsent drafts. Stage 72 groups the exact complete cohort into two indicator-specific batches of five observations, making manual documentation requests less repetitive while preserving individual evidence scope. No evidence is acquired, submission is tracked, recipient verified, message sent, provider authenticated, grant accepted, contract activated or research data installed.

## Private workflow

Use Node 22+ and a clean checkout. Retain the independently accepted Stage 70 checkpoint token, checkpoint, all ordered journals, current Stage 71 worklist and all ten Stage 71 packets separately protected outside **every** Git worktree. The batch binding manifest and plaintext drafts are private too. Keep directories mode 0700 and output files mode 0600. Never upload them, their internal bindings or tokens to Git, CI, public/shared storage or the production website. Use absolute, normalized, symlink-free regular file paths and new output names. Four journals maximum, 32 MiB per journal, 64 KiB checkpoint, 128 KiB worklist, 32 KiB each individual packet, 128 KiB batch and 16 KiB each plaintext file. The verified plaintext is a local draft; no actual contact is authorized or claimed by producing it.

The examples use one journal and a shell glob for ten packet paths from a restricted directory known to contain exactly those ten JSON files. Pass all accepted journal paths in order; list the ten packets explicitly if the directory has any other matching files.

```sh
node scripts/publication/provider-request-batch.js --prepare /private/checkpoint.json EXPECTED_CHECKPOINT /private/worklist.json /private/batch.json --journals /private/segment-1.json --packets /private/packet-*.json
node scripts/publication/provider-request-batch.js --verify /private/checkpoint.json EXPECTED_CHECKPOINT /private/worklist.json /private/batch.json --journals /private/segment-1.json --packets /private/packet-*.json
```

The independently retained token must correspond to the current accepted checkpoint, not a hash taken from an untrusted file. The tool fully replays Stage 70 through the Stage 71 worklist and individually replays all ten source packets, using the existing Stage 71 verifier without weakening it. The complete cohort is mandatory: missing, extra, duplicated, replaced, wrong-row or stale packets fail. Packet input order is irrelevant; the output order is the pinned series/economy order. Journal order remains mandatory. The batch stores only worklist/checkpoint, row/question and packet bindings, not opaque source responses, raw bytes, claim text, private recipient information or response receipt IDs. Each row retains its exact series, economy, year, source version, lineage and individual packet digest. Both immutable ledger digests and all closed gates remain pinned.

### Per-observation questions, not per-series rights

Each group is one series with exactly five independent observations, IDN, IND, JPN, SGP, ZAF. The plain-text draft lists the five common questions once, but explicitly requires separate Q1–Q5 responses for each observation: original provider, source release, record identifier, compilation chain and version-specific redistribution basis. Shared documents are accepted only as requests for citations with separate exact row or scope references; their existence cannot establish a universal provider or rights status. Row-specific additional identity, field-conflict or shared-document questions are rendered under the exact row, not under unrelated observations. Even complete declared answers remain unauthenticated.

The fixed official helpdesk knowledgebase URL in the private batch is **context only**, not a verified recipient or delivery channel. The draft is strictly constructed from verified public-style WDI row locators and fixed question text, not copied from any user/provider document or individual packet text. It contains no observation values, receipt IDs, claims, sender, internal tokens, source-version digest or private observation IDs. The English text is a local documentation draft only and explicitly disclaims assumed permission or publication approval.

### Render and verify the exact plaintext handoff

Select one of the exact registered indicator codes; this does not choose a recipient or send anything. The render command reconstructs and verifies the full batch before exclusively writing a new mode-0600 UTF-8 text file. Verification compares exact bytes including newline and rejects edited, substituted, wrong-series or stale text.

```sh
node scripts/publication/provider-request-batch.js --render /private/checkpoint.json EXPECTED_CHECKPOINT /private/worklist.json /private/batch.json NV.SRV.TOTL.ZS /private/services-draft.txt --journals /private/segment-1.json --packets /private/packet-*.json
node scripts/publication/provider-request-batch.js --verify-text /private/checkpoint.json EXPECTED_CHECKPOINT /private/worklist.json /private/batch.json NV.SRV.TOTL.ZS /private/services-draft.txt --journals /private/segment-1.json --packets /private/packet-*.json
```

Use `NY.GDP.MKTP.KD.ZG` for the second draft. No arbitrary free-text merge or plaintext edits are supported; updates require regeneration from the current accepted checkpoint and freshly verified Stage 71 files. The operator may independently decide whether, when and how to request documentation and must never disclose the private JSON or token. The tool neither certifies the recipient nor proof of consent, receipt or delivery. No external website access or provider contact is needed. Every operation replays the underlying data, so running it several times may take time. The tool prints only aggregate status and digest summaries; text remains a private local file.

## Verification and limitations

Synthetic fixtures exercise 10 exact packets, 2 batches, 50 common row-question applications, all targeted additional followups with conflicting/shared evidence, complete unauthenticated claims, missing/extra/duplicate/forged packets, stale checkpoints, 14 rehashed batch mutations, byte-exact UTF-8 text including wrong-series and edited-text rejection, and unsupported action flags. Local real-history replay starts from zero responses; verifies ten individual packets, two drafts, ten distinct observations and fifty row-question applications. No new data, grant, submission or provider response exists. Existing five GDP reference observations, frozen research data, both ledgers and the active v2/draft v3 contracts remain unchanged. Stage 72 provides a packaging and checking aid; it does not resolve the underlying evidence gaps.
