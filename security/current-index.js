// Preserve the historical public baseline; add only the explicit workflow amendment.
import { SECURITY_INDEX as POLICY_BASELINE } from "../data/security-index.js";
import { INTEGRITY_SUMMARY } from "./integrity-summary.js";
import { WORKFLOW_POLICY_EXTENSION } from "./workflow-policy-extension.js";
const workflows=Object.freeze({...POLICY_BASELINE.workflows,count:POLICY_BASELINE.workflows.count+WORKFLOW_POLICY_EXTENSION.addedWorkflows,uses:POLICY_BASELINE.workflows.uses+WORKFLOW_POLICY_EXTENSION.addedActionUses});
const SECURITY_INDEX=Object.freeze({...POLICY_BASELINE,workflows,integrity:INTEGRITY_SUMMARY});
export { SECURITY_INDEX };
