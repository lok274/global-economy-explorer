import { readStaticCatalog } from "../providers/static-catalog.js";
import { ownValue, readonlySnapshot } from "./readonly.js";
import { dataCache } from "./cache-registry.js";

// Identity metadata and definitions are not evidence of observed values.
// A provider is evaluated once per repository instance, not on each render.
function createCatalogRepository(read=readStaticCatalog){
  const snapshot=readonlySnapshot(read());
  const economies=snapshot.ECONOMY_IDENTITIES;
  const economyMap=Object.fromEntries(economies.map(e=>[e.id,e]));
  const keyById=rows=>new Map(rows.map(row=>[row.id,row]));
  const moduleIndex=keyById(snapshot.CONTENT_MODULES),perspectiveIndex=keyById(snapshot.PERSPECTIVES),angleIndex=keyById(snapshot.RESEARCH_ANGLE_CATALOG);
  const byModule=new Map(),byGroup=new Map(),byDiscipline=new Map(),byPhase=new Map();
  const add=(index,key,row)=>{if(!index.has(key))index.set(key,[]);index.get(key).push(row);};
  for(const angle of snapshot.RESEARCH_ANGLE_CATALOG){add(byModule,angle.moduleId,angle);add(byGroup,angle.group,angle);add(byDiscipline,angle.discipline,angle);for(const phase of angle.phases)add(byPhase,phase,angle);}
  for(const index of [byModule,byGroup,byDiscipline,byPhase])for(const rows of index.values())Object.freeze(rows);
  const EMPTY=Object.freeze([]);
  return Object.freeze({
    listEconomies:()=>economies,
    getEconomy:id=>ownValue(economyMap,id),
    indicatorMap:()=>snapshot.INDICATORS,
    getIndicator:id=>ownValue(snapshot.INDICATORS,id),
    sourceDirectory:()=>snapshot.SOURCES,
    getSourceCandidate:id=>ownValue(snapshot.SOURCES,id),
    listModules:()=>snapshot.CONTENT_MODULES,
    getModule:id=>moduleIndex.get(id),
    listPerspectives:()=>snapshot.PERSPECTIVES,
    getPerspective:id=>perspectiveIndex.get(id),
    listResearchAngles:()=>snapshot.RESEARCH_ANGLE_CATALOG,
    getResearchAngle:id=>angleIndex.get(id),
    researchAnglesFor:(facet,key)=>({module:byModule,group:byGroup,discipline:byDiscipline,phase:byPhase})[facet]?.get?.(key)||EMPTY,
    claimTypes:()=>snapshot.CLAIM_TYPES,
    teachingYears:()=>snapshot.YEARS,
    basicReviewDate:()=>snapshot.BASIC_INFO_REVIEW_DATE
  });
}
const catalogStore=dataCache.region('catalog');
const currentCatalog=()=>catalogStore.read('static',[],()=>createCatalogRepository(),['catalog']);
const catalogMethods=['listEconomies','getEconomy','indicatorMap','getIndicator','sourceDirectory','getSourceCandidate','listModules','getModule','listPerspectives','getPerspective','listResearchAngles','getResearchAngle','researchAnglesFor','claimTypes','teachingYears','basicReviewDate'];
let catalogRepository=Object.freeze(Object.fromEntries(catalogMethods.map(name=>[name,(...args)=>currentCatalog()[name](...args)])));
export { catalogRepository, createCatalogRepository };
