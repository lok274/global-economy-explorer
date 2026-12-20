# Stage 70 — Provider Evidence Continuity & Verified Recovery

Stage 69 bounds each independently anchored journal to 16 append entries. Stage 70 adds an offline checkpoint for up to four ordered journals. It explicitly links each new segment to the **exact fully replayed Stage 68 materialization** of the preceding full segment. The cumulative Stage 68 limits (64 responses; 256 KiB per document; 2 MiB total document bytes, duplicates included) do not reset. The initial Stage 69 baseline may already contain responses; these count once. There are no new provider responses in the actual Stage 70 starting state.

## Private workflow (Node 22+)

Keep journals, checkpoints, independently recorded tokens, descriptors and recovered bundles in restricted local storage outside **every** Git worktree (directory mode 0700, files 0600). Never commit, send, share, publish or upload these to CI or a public directory. Use a clean checkout; the commands read local files only. Outputs are exclusive new JSON files; paths must be absolute, normalized, regular and symlink-free. Each journal is limited to 32 MiB and the checkpoint to 64 KiB. The checkpoint contains ordered digest descriptors and aggregate reconciliation counts, not artifact bytes, filenames or declared claims. It is still private.

Start with the previously retained Stage 69 accepted head (not a token copied from an untrusted file):

```sh
node scripts/publication/provider-evidence-continuity.js --init /private/history-0.json EXPECTED_STAGE69_HEAD /private/checkpoint-0.json
node scripts/publication/provider-evidence-continuity.js --verify /private/checkpoint-0.json EXPECTED_CHECKPOINT_0 /private/history-0.json
```

Record the printed checkpointSha256 separately in trusted private storage. Use that independently retained token whenever verifying. Retain the original files and tokens. The ordered list of journal files must exactly match the checkpoint; no filenames are taken from JSON. An old valid checkpoint is not necessarily the latest accepted checkpoint.

### Accept a strict descendant

If independently obtained genuine evidence later exists, use the Stage 69 descriptor and append commands to create a new journal version. Retain the resulting candidate head independently. The checkpoint does not append a document itself. Accept the result explicitly:

```sh
node scripts/publication/provider-evidence-continuity.js --advance /private/checkpoint-0.json EXPECTED_CHECKPOINT_0 /private/history-1.json EXPECTED_NEW_HEAD /private/checkpoint-1.json /private/history-0.json
node scripts/publication/provider-evidence-continuity.js --verify /private/checkpoint-1.json EXPECTED_CHECKPOINT_1 /private/history-1.json
```

Every previous entry (including duplicated, contradictory and shared-document evidence) must match exactly, with at least one new entry in the same genesis. The old accepted checkpoint and journals are required inputs. Identical, stale, shortened or divergent branches are refused. No automatic merge, repair or silent rebase. After successful acceptance, record the new checkpoint token separately; retain old versions.

### Rollover at the fixed 16-entry bound

When and only when the active journal has 16 entries, fewer than four segments are accepted, and cumulative record/byte capacity remains, prepare a new **empty** Stage 69 journal:

```sh
node scripts/publication/provider-evidence-continuity.js --prepare-rollover /private/checkpoint-full.json EXPECTED_FULL_CHECKPOINT /private/segment-2-0.json /private/segment-1-full.json
node scripts/publication/provider-evidence-continuity.js --advance /private/checkpoint-full.json EXPECTED_FULL_CHECKPOINT /private/segment-2-0.json EXPECTED_CANDIDATE_HEAD /private/checkpoint-rolled.json /private/segment-1-full.json
node scripts/publication/provider-evidence-continuity.js --verify /private/checkpoint-rolled.json EXPECTED_ROLLED_CHECKPOINT /private/segment-1-full.json /private/segment-2-0.json
```

Preparation does not accept or install the candidate. The new genesis contains precisely the prior fully replayed materialization, including its complete cumulative source, plan, responses, report, and closed gates. An unrelated baseline or an already populated second journal cannot be accepted as a rollover. Thereafter pass all sealed preceding journal paths followed by the accepted tail in order to every operation. Only the tail may advance. Preparation refuses exhausted capacity; a candidate cannot exceed the existing Stage 68 or Stage 69 bounds.

### Recover and verify

If a current materialization is lost, use the retained checkpoint token, checkpoint and all journal files to reconstruct the exact latest Stage 68 bundle:

```sh
node scripts/publication/provider-evidence-continuity.js --recover /private/checkpoint-rolled.json EXPECTED_ROLLED_CHECKPOINT /private/recovered-stage68.json /private/segment-1-full.json /private/segment-2-0.json
node scripts/publication/provider-evidence-intake.js --verify /private/recovered-stage68.json
```

Recovery does not install data, regenerate missing journal content or restore a database. Missing, swapped, duplicated, substituted or corrupted segments fail closed. Each segment is fully replayed through Stage 69 and Stage 68 against its checkpoint-bound head. Each bridge verifies the exact prior materialization (canonical object equality by SHA-256); descriptor digests, source and ledger policy, record counts, a complete reconstructed checkpoint and the external token must all match. An older valid prefix or a fully rehashed replacement cannot satisfy the independently retained latest checkpoint token. The tool does not certify which token is latest; independent custody is the operator's responsibility. A person who controls every private file and trusted token, or a compromised OS, remains outside the protection model. Hashes are not signatures, trusted timestamps, authenticated evidence or legal redistribution rights.

## Boundary and validation

No provider contacts, source refresh, response invention, authentication, grant ingestion, contract activation, published data, formal write, ledger change, data installation, deployment, browser storage, service or new scheduled workflow. Active v2 and draft v3 remain unchanged. The existing five GDP references are retained; ten requests remain awaiting evidence when using the actual zero-response history; no new qualified provider, redistribution rights or eligibility.

Offline fixtures replay the real Stage 68 and 69 engines with a synthetic Stage 67 source. They exercise 4 segments / 64 responses, strict descendants, fork/rollback rejection, explicit empty rollover, exact materialization, retained conflicts, duplicated/shared documents and counts, missing/reordered/repeated segments, stale tokens, 14 rehashed mutations, cumulative byte limit, preexisting records and invalid action flags. CI sees no actual private evidence; actual zero-response history is replayed locally using the retained Stage 69 head, then verified and recovered without inventing responses. No recovery of missing original records is promised.
