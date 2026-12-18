import { readStaticEvidence } from "../providers/static-evidence.js";
import { compileEvidenceBundle, evidenceContext, evidencePublicationBundle } from "../evidence-contracts.js";
import { readonlySnapshot } from "./readonly.js";

// Custom providers supply a raw bundle; compilation is mandatory before query.
// Production compiles exactly once per static release; no publication write API.
function evidenceQueries(publication){
  return Object.freeze({
    publication,
    listObservations:mode=>{
      const p=publication();
      return p.valid&&['reported','estimate','forecast'].includes(mode)?p.observations[mode]:Object.freeze([]);
    },
    listClaims:(ids,mode)=>{
      const p=publication();
      return Object.freeze(!p.valid||!['reported','estimate','forecast'].includes(mode)?[]:p.claims.filter(c=>c.economyIds.every(id=>ids.includes(id))&&(!c.observationMode||c.observationMode===mode)));
    },
    resolveClaimCitations:claim=>{
      const p=publication();
      const published=p.valid&&p.claims.find(c=>c.id===claim?.id);
      if(!published)return Object.freeze([]);
      return Object.freeze(published.citationIds.map(id=>p.citations.find(c=>c.id===id)).filter(Boolean).map(c=>Object.freeze({citation:c,source:p.sources.find(s=>s.id===c.sourceRef)})).filter(x=>x.source));
    }
  });
}
function createEvidenceRepository(readBundle,context=evidenceContext()){
  const snapshot=readonlySnapshot(compileEvidenceBundle(readBundle(),context));
  return evidenceQueries(()=>snapshot);
}
function registeredEvidenceBundle(partitions=readStaticEvidence().observations){
  return evidencePublicationBundle(readStaticEvidence().registry,partitions);
}
let cachedEvidencePublication;
function getEvidencePublication(){
  if(!cachedEvidencePublication)cachedEvidencePublication=readonlySnapshot(compileEvidenceBundle(registeredEvidenceBundle(),evidenceContext()));
  return cachedEvidencePublication;
}
const evidenceRepository=evidenceQueries(getEvidencePublication);
export { createEvidenceRepository, evidenceRepository, getEvidencePublication, registeredEvidenceBundle };
