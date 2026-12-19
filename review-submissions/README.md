# Unattested WDI review submissions

This directory is for review-only PRs, not the formal evidence registry. Put exactly one new exported, validated JSON packet in a PR targeting gh-pages; no other changed files. The verified independent reviewer must be the GitHub account declared in the packet and distinct from the PR submitter. They must have repository write, maintain or admin permission and approve the exact head commit after all recorded events.

Do not submit secrets or personal sensitive notes to this public repository. No submitted packet authorizes publication. Run the trusted base-branch read-only workflow 'WDI independent human review attestation' after the independent approval. Do not merge simply to publish data. See [quality and review workflow](../docs/quality-review-workflow.md).

**公開儲存庫安全限制：**此目錄及正式交易鏈中封存的封包均可公開閱讀（包括 GitHub 帳戶名稱、證據文字與理由）。不得提交密碼、API token、機密數據、個人識別資料或未獲公開權的資料；機器秘密掃描僅作輔助，不是私人儲存。提交前執行 `node scripts/security-framework.js --scan` 並人工覆查。已經公開的憑證須立即撤銷/輪換。

For the separate Stage 53B AI-only pilot, the sole new file must end in `_ai.json` and contain a signed AI response registered by the trusted policy. No GitHub human Approve or maintainer per-batch authorization comment is required for that lane; see [AI agent review](../docs/ai-agent-review.md). No private key, worksheet, or private notes.
