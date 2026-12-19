import { readStaticEvidence } from "../providers/static-evidence.js";
import { evidenceContext, evidencePublicationBundle } from "../evidence-contracts.js";
import { compileVersionedEvidence } from "../evidence-version-router.js";
import { readonlySnapshot } from "./readonly.js";
import { publicationIndex } from "./publication-index.js";
import { dataCache } from "./cache-registry.js";

// Custom providers supply a raw bundle; compilation is mandatory before query.
// Production compiles once per cache generation; no publication write API.
const EMPTY_OBSERVATIONS=Object.freeze([]);
function evidenceQueries(publication){
  return Object.freeze({
    publication,
    listObservations:mode=>{
      const p=publication();
      return p.valid&&['reported','estimate','forecast'].includes(mode)?p.observations[mode]:EMPTY_OBSERVATIONS;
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
  const snapshot=readonlySnapshot(compileVersionedEvidence(readBundle(),context));
  return evidenceQueries(()=>snapshot);
}
function registeredEvidenceBundle(partitions=readStaticEvidence().observations){
  return evidencePublicationBundle(readStaticEvidence().registry,partitions);
}
const evidenceStore=dataCache.region('publication');
function getEvidencePublication(){
  return evidenceStore.read('static',[],()=>readonlySnapshot(compileVersionedEvidence(registeredEvidenceBundle(),evidenceContext())),['formal']);
}
const evidenceRepository=evidenceQueries(getEvidencePublication);
export { createEvidenceRepository, evidenceRepository, getEvidencePublication, registeredEvidenceBundle };
