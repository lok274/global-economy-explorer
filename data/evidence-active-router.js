// Active registered contract dispatch for Node tools. Existing browser readers retain their v1 lane.
import {compileEvidenceBundle as legacy} from './evidence-contracts.js';
import {compileEvidenceBundle as active,EVIDENCE_CONTRACT_VERSION} from './evidence-contracts-v2.js';
const ACTIVE_EVIDENCE_RUNTIME_VERSION='2.0.0';
const readers=Object.freeze({'1.0.0':legacy,'2.0.0':active});
const READABLE_EVIDENCE_VERSIONS=Object.freeze(Object.keys(readers));
function compileVersionedEvidence(bundle,context){
 if(EVIDENCE_CONTRACT_VERSION===ACTIVE_EVIDENCE_RUNTIME_VERSION&&bundle&&typeof bundle==='object'&&!Array.isArray(bundle)&&Object.hasOwn(bundle,'schemaVersion')&&Object.hasOwn(readers,bundle.schemaVersion))return readers[bundle.schemaVersion](bundle,context);
 return {valid:false,issues:[{path:'$.schemaVersion',code:'unsupported_contract_version',message:'Unknown contract version'}],observations:{reported:[],estimate:[],forecast:[],source_published:[]},claims:[],sources:[],citations:[]};
}
export {ACTIVE_EVIDENCE_RUNTIME_VERSION,READABLE_EVIDENCE_VERSIONS,compileVersionedEvidence};
