import { compileEvidenceBundle, EVIDENCE_CONTRACT_VERSION } from "./evidence-contracts.js";

/* The real evidence reader is a closed, code-owned dispatch table.
 * This is not the demonstration version registry. Adding a real reader requires
 * an approved contract lifecycle change, a pinned validator and regression tests. */
const ACTIVE_EVIDENCE_RUNTIME_VERSION='1.0.0';
const readers=Object.freeze({'1.0.0':compileEvidenceBundle});
const READABLE_EVIDENCE_VERSIONS=Object.freeze(Object.keys(readers));
function rejected(code,message){
 return {valid:false,issues:[{path:'$.schemaVersion',code,message}],observations:{reported:[],estimate:[],forecast:[]},claims:[],sources:[],citations:[]};
}
function compileVersionedEvidence(bundle,context){
 if(EVIDENCE_CONTRACT_VERSION!==ACTIVE_EVIDENCE_RUNTIME_VERSION)return rejected('runtime_registry_mismatch','Active canonical validator differs from version router');
 if(!bundle||typeof bundle!=='object'||Array.isArray(bundle)||!Object.hasOwn(bundle,'schemaVersion')||typeof bundle.schemaVersion!=='string'||!Object.hasOwn(readers,bundle.schemaVersion))return rejected('unsupported_contract_version','Unregistered or unreadable evidence contract version');
 // The pinned validator checks each record tag, all fields and cross-record rules.
 // It returns the same publication projection as before; no data migration here.
 return readers[bundle.schemaVersion](bundle,context);
}
export {ACTIVE_EVIDENCE_RUNTIME_VERSION,READABLE_EVIDENCE_VERSIONS,compileVersionedEvidence};
