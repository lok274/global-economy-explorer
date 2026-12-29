import { EVIDENCE_REGISTRY } from "../evidence-registry.js";
import { OFFICIAL_OBSERVATIONS } from "../official-observations.js";

function readStaticEvidence(){return {registry:EVIDENCE_REGISTRY,observations:OFFICIAL_OBSERVATIONS};}
export { readStaticEvidence };
