import { COMPARISON_DATA_MODES, COMPARISON_MEMBERSHIP_SETS, comparisonBuildSeries, comparisonLatestOrder, comparisonMissingReason, comparisonRow } from "./comparison-engine.js";
import { compileEvidenceBundle, evidenceContext } from "./evidence-contracts.js";
import { catalogRepository } from "./repositories/catalog.js";
import { evidenceRepository, registeredEvidenceBundle } from "./repositories/evidence.js";
import { teachingRepository } from "./repositories/teaching.js";
import { readonlySnapshot } from "./repositories/readonly.js";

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
function createObservationRepository({catalog,teaching,evidence}){
  const cache=new Map();
  function listEconomies(mode){
    const formal=['reported','estimate','forecast'].includes(mode);
    if(!formal&&mode!=='illustrative')return Object.freeze([]);
    const rows=formal?evidence.listObservations(mode):teaching.read('ECONOMY_OVERVIEWS',mode);
    const hit=cache.get(mode);
    if(hit?.rows===rows)return hit.result;
    const result=readonlySnapshot(isolateObservationEconomies({mode,identities:catalog.listEconomies(),
      illustrativeEconomies:formal?[]:rows,officialObservations:formal?{[mode]:rows}:{},
      indicators:catalog.indicatorMap()}));
    cache.set(mode,{rows,result,byId:new Map(result.map(e=>[e.id,e])),latest:new Map()});
    return result;
  }
  function latest(economyId,indicatorId,mode='reported'){
    listEconomies(mode);
    const hit=cache.get(mode),ind=catalog.getIndicator(indicatorId),ec=hit?.byId.get(economyId);
    if(!ind||!ec)return null;
    const key=JSON.stringify([economyId,indicatorId]);
    if(hit.latest.has(key))return hit.latest.get(key);
    const series=comparisonBuildSeries(ec,ind,catalog.teachingYears(),mode,catalog.sourceDirectory(),COMPARISON_MEMBERSHIP_SETS);
    const observation=series.records.slice().sort(comparisonLatestOrder)[0]||null;
    const result=readonlySnapshot(comparisonRow(ec,observation,observation?null:comparisonMissingReason(series,mode),null,null,ind,mode));
    hit.latest.set(key,result);return result;
  }
  function getEconomy(id,mode){listEconomies(mode);return cache.get(mode)?.byId.get(id);}
  return Object.freeze({listEconomies,latest,getEconomy});
}
// Use live dependency bindings to support independent fixture-provider tests.
let activeCatalog,activeTeaching,activeObservations;
function activeObservationRepository(){
  if(activeCatalog!==catalogRepository||activeTeaching!==teachingRepository){
    activeCatalog=catalogRepository;activeTeaching=teachingRepository;
    activeObservations=createObservationRepository({catalog:activeCatalog,teaching:activeTeaching,evidence:evidenceRepository});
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
  return compileEvidenceBundle(registeredEvidenceBundle(partitions),evidenceContext()).issues.map(x=>x.path+': '+x.message);
}

export { createObservationRepository, isolateObservationEconomies, latestObservation, observationEconomies, observationPartitionIssues, observationRepository };
