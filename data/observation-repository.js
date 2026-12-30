import { COMPARISON_DATA_MODES, COMPARISON_MEMBERSHIP_SETS, comparisonBuildSeries, comparisonLatestOrder, comparisonMissingReason, comparisonRow } from "./comparison-engine.js";
import { evidenceContext } from "./evidence-contracts.js";
import { compileVersionedEvidence } from "./evidence-version-router.js";
import { catalogRepository } from "./repositories/catalog.js";
import { evidenceRepository, registeredEvidenceBundle } from "./repositories/evidence.js";
import { teachingRepository } from "./repositories/teaching.js";
import { readonlySnapshot, isReadonlyData } from "./repositories/readonly.js";
import { CACHE_POLICIES, cacheModeTags, dataCache } from "./repositories/cache-registry.js";
import { createCacheStore } from "./repositories/cache-store.js";

/* One status-scoped read boundary for every quantitative consumer.
 * This is data integrity isolation for public static assets, not access control. */
function isolateObservationEconomies({mode,identities,illustrativeEconomies,officialObservations,indicators=catalogRepository.indicatorMap()}) {
  if(!Object.hasOwn(COMPARISON_DATA_MODES,mode)) return [];
  if(mode==='illustrative'){
    const drafts=new Map(illustrativeEconomies.map(e=>[e.id,e]));
    return identities.map(identity=>{
      const draft=drafts.get(identity.id);
      return {...identity,observations:draft?.observations||{},missingReasons:draft?.missingReasons||{}};
    });
  }
  const current=Array.isArray(officialObservations[mode])?officialObservations[mode]:[];
  const byEconomy=new Map(identities.map(e=>[e.id,Object.create(null)]));
  // Single pass: reject misplaced status, unknown economy and indicator;
  // never infer or relabel an observation from another partition.
  for(const record of current){
    if(!record||record.status!==mode||!byEconomy.has(record.economyId)||
      typeof record.indicatorId!=='string'||!Object.hasOwn(indicators,record.indicatorId))continue;
    const group=byEconomy.get(record.economyId);
    (group[record.indicatorId] ||= []).push({...record});
  }
  return identities.map(identity=>({...identity,comparisonObservations:byEconomy.get(identity.id)}));
}
const EMPTY_ECONOMIES=Object.freeze([]);
function createObservationRepository({catalog,teaching,evidence},{observations=createCacheStore(CACHE_POLICIES.observations),latest:latestStore=createCacheStore(CACHE_POLICIES.latest)}={}){
  function observationSnapshot(mode){
    const formal=['reported','estimate','forecast'].includes(mode);
    if(!formal&&mode!=='illustrative')return null;
    const rows=formal?evidence.listObservations(mode):teaching.read('ECONOMY_OVERVIEWS',mode);
    const identities=catalog.listEconomies(),indicators=catalog.indicatorMap();
    const publication=formal?evidence.publication?.():null;
    const deps=[rows,identities,indicators,publication];
    const build=()=>{
      const result=readonlySnapshot(isolateObservationEconomies({mode,identities,illustrativeEconomies:formal?[]:rows,
        officialObservations:formal?{[mode]:rows}:{},indicators}));
      return Object.freeze({result,byId:new Map(result.map(e=>[e.id,e]))});
    };
    if(!deps.every(isReadonlyData))return build();
    return observations.read(mode,deps,build,cacheModeTags(mode));
  }
  function listEconomies(mode){return observationSnapshot(mode)?.result||EMPTY_ECONOMIES;}
  function latest(economyId,indicatorId,mode='reported'){
    const hit=observationSnapshot(mode),ind=catalog.getIndicator(indicatorId),ec=hit?.byId.get(economyId);
    if(!ind||!ec)return null;
    const years=catalog.teachingYears(),sources=catalog.sourceDirectory();
    const key=JSON.stringify([mode,economyId,indicatorId]);
    const build=()=>{
      const series=comparisonBuildSeries(ec,ind,years,mode,sources,COMPARISON_MEMBERSHIP_SETS);
      const observation=series.records.slice().sort(comparisonLatestOrder)[0]||null;
      // ec is already a detached, deeply frozen snapshot of this mode.
      // Reusing it avoids copying the entire history for every indicator.
      const {economy,...fields}=comparisonRow(ec,observation,observation?null:comparisonMissingReason(series,mode),null,null,ind,mode);
      return Object.freeze({economy,...readonlySnapshot(fields)});
    };
    if(![ind,years,sources].every(isReadonlyData))return build();
    return latestStore.read(key,[hit,ind,years,sources],build,cacheModeTags(mode));
  }
  function getEconomy(id,mode){return observationSnapshot(mode)?.byId.get(id);}
  return Object.freeze({listEconomies,latest,getEconomy});
}
// Use live dependency bindings to support independent fixture-provider tests.
let activeCatalog,activeTeaching,activeObservations;
function activeObservationRepository(){
  if(activeCatalog!==catalogRepository||activeTeaching!==teachingRepository){
    activeCatalog=catalogRepository;activeTeaching=teachingRepository;
    activeObservations=createObservationRepository({catalog:activeCatalog,teaching:activeTeaching,evidence:evidenceRepository},{observations:dataCache.region('observations'),latest:dataCache.region('latest')});
  }
  return activeObservations;
}
const observationRepository=Object.freeze({
  listEconomies:mode=>activeObservationRepository().listEconomies(mode),
  getEconomy:(id,mode)=>activeObservationRepository().getEconomy(id,mode),
  latest:(id,indicator,mode)=>activeObservationRepository().latest(id,indicator,mode)
});
function observationEconomies(mode){return observationRepository.listEconomies(mode);}
function latestObservation(id,indicator,mode='reported'){return observationRepository.latest(id,indicator,mode);}
function observationPartitionIssues(partitions){
  return compileVersionedEvidence(registeredEvidenceBundle(partitions),evidenceContext()).issues.map(x=>x.path+': '+x.message);
}

export { createObservationRepository, isolateObservationEconomies, latestObservation, observationEconomies, observationPartitionIssues, observationRepository };
