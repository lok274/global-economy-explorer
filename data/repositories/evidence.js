import { readStaticEvidence } from "../providers/static-evidence.js";
import { compileEvidenceBundle, evidenceContext, evidencePublicationBundle } from "../evidence-contracts.js";
import { readonlySnapshot } from "./readonly.js";
import { publicationIndex } from "./publication-index.js";

// Custom providers supply a raw bundle; compilation is mandatory before query.
// Production compiles exactly once per static release; no publication write API.
function evidenceQueries(publication){
  return Object.freeze({
    publication,
    listObservations:mode=>{
      const p=publication();
      return p.valid&&['reported','estimate','forecast'].includes(mode)?p.observations[mode]:Object.freeze([]);
    },
    findObservations:(mode,economyId,indicatorId,year)=>publicationIndex(publication()).observations(mode,economyId,indicatorId,year),
    getObservation:(mode,id)=>publicationIndex(publication()).observation(mode,id),
    listClaims:(ids,mode)=>publicationIndex(publication()).claims(mode,ids),
    resolveClaimCitations:claim=>{
      const p=publication();
      const index=publicationIndex(p),published=index.claim(claim?.id);
      if(!published)return Object.freeze([]);
      return Object.freeze(published.citationIds.map(id=>index.citation(id)).filter(Boolean).map(c=>Object.freeze({citation:c,source:index.source(c.sourceRef)})).filter(x=>x.source));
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
