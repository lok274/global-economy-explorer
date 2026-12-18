import { readStaticCatalog } from "../providers/static-catalog.js";
import { ownValue, readonlySnapshot } from "./readonly.js";

// Identity metadata and definitions are not evidence of observed values.
// A provider is evaluated once per repository instance, not on each render.
function createCatalogRepository(read=readStaticCatalog){
  const snapshot=readonlySnapshot(read());
  const economies=snapshot.ECONOMY_IDENTITIES;
  const economyMap=Object.fromEntries(economies.map(e=>[e.id,e]));
  return Object.freeze({
    listEconomies:()=>economies,
    getEconomy:id=>ownValue(economyMap,id),
    indicatorMap:()=>snapshot.INDICATORS,
    getIndicator:id=>ownValue(snapshot.INDICATORS,id),
    sourceDirectory:()=>snapshot.SOURCES,
    getSourceCandidate:id=>ownValue(snapshot.SOURCES,id),
    listModules:()=>snapshot.CONTENT_MODULES,
    listPerspectives:()=>snapshot.PERSPECTIVES,
    listResearchAngles:()=>snapshot.RESEARCH_ANGLE_CATALOG,
    claimTypes:()=>snapshot.CLAIM_TYPES,
    teachingYears:()=>snapshot.YEARS,
    basicReviewDate:()=>snapshot.BASIC_INFO_REVIEW_DATE
  });
}
let catalogRepository=createCatalogRepository();
export { catalogRepository, createCatalogRepository };
