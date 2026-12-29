// Reuse the existing public policy baseline; validate current integrity using only aggregate metadata.
import { SECURITY_INDEX as POLICY_BASELINE } from "../data/security-index.js";
import { INTEGRITY_SUMMARY } from "./integrity-summary.js";
import {snapshotPagesPolicy} from "./review-retirement.js";
const SECURITY_INDEX=Object.freeze({...snapshotPagesPolicy(POLICY_BASELINE),integrity:INTEGRITY_SUMMARY});
export { SECURITY_INDEX };
