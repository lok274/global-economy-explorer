import { compileVersionedEvidence, READABLE_EVIDENCE_VERSIONS } from "../data/evidence-version-router.js";
import { evidenceContext } from "../data/evidence-contracts.js";
import { LIMIT_BYTES, POLICY, parseInput, sha256Bytes, digest, summarize } from "./engine.js";

// Read-only real-version inspection; never grants publication or executes a migration.
async function inspectBytes(bytes){
 if(!(bytes instanceof Uint8Array)||bytes.byteLength>LIMIT_BYTES)throw Error('Input must be a UTF-8 JSON file <= 4 MiB');
 const byteSha256=await sha256Bytes(bytes);
 const base={schemaVersion:'1.0.0',policyVersion:POLICY,scope:'local-read-only-inspection',notApproval:true,notPublication:true,byteSha256,bytes:bytes.length,readableVersions:[...READABLE_EVIDENCE_VERSIONS]};
 let bundle;
 try{bundle=parseInput(new TextDecoder('utf-8',{fatal:true}).decode(bytes));}catch{return {...base,status:'blocked',declaredVersion:null,canonicalSha256:null,counts:null,issues:[{code:'invalid_json_or_limits',count:1}]};}
 const declaredVersion=typeof bundle?.schemaVersion==='string'&&/^(0|[1-9]\d{0,5})\.(0|[1-9]\d{0,5})\.(0|[1-9]\d{0,5})$/.test(bundle.schemaVersion)?bundle.schemaVersion:null;
 let result;
 try{result=compileVersionedEvidence(bundle,evidenceContext());}catch{result={valid:false,issues:[{code:'validation_error'}]};}
 const issueCounts=new Map();
 for(const i of result.issues||[]){const code=typeof i.code==='string'&&/^[a-z_]{1,60}$/.test(i.code)?i.code:'invalid_contract';issueCounts.set(code,(issueCounts.get(code)||0)+1);}
 return {...base,status:result.valid?'valid':'blocked',declaredVersion,canonicalSha256:await digest(bundle),counts:result.valid?summarize(bundle):null,issues:[...issueCounts].sort(([a],[b])=>a.localeCompare(b)).map(([code,count])=>({code,count}))};
}
export { inspectBytes };
