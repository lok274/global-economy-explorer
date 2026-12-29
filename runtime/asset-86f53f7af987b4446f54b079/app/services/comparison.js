import { researchRepository } from "../../data/repository.js";
import { state } from "../core/state.js";
import { compareEconomySeries } from "../../data/comparison-engine.js";
import { cacheModeTags, dataCache } from "../../data/repositories/cache-registry.js";
import { isReadonlyData, readonlySnapshot } from "../../data/repositories/readonly.js";

/* State-scoped adapter: all numerical data comes through the validated observation repository and M03 engine. */
function getEconomyById(id) {
  return researchRepository.catalog.getEconomy(id);
}
const comparisonStore=dataCache.region('comparisons');
/* M03 adapter: key includes ordered IDs, requested mode, status and applied manual year.
 * No draft UI state, no mutable custom input, no invalid request admitted to cache. */
function alignComparisonSeries(economyIds,indicatorId,mode,manualYear,dataMode='reported',{cache=true}={}) {
  const catalog=researchRepository.catalog,economies=researchRepository.observations.listEconomies(dataMode);
  const indicators=catalog.indicatorMap(),sources=catalog.sourceDirectory(),years=catalog.teachingYears();
  const publication=dataMode==='illustrative'?null:researchRepository.evidence.publication();
  const calculate=()=>{
    const result=compareEconomySeries({economyIds,indicatorId,mode,manualYear,dataMode,economies,indicators,sources,years});
    if(dataMode!=='illustrative'&&!publication.valid){
      result.warnings.push('正式證據登記冊未通過驗證，已封鎖正式觀測；不以示範數據替代。');
      result.rows.forEach(r=>{if(r.value===null){r.missingKind='registry_blocked';r.missingReason='正式證據登記冊驗證失敗，觀測已封鎖。';}});
    }
    return result;
  };
  // Bulk audit paths need fresh results, not thousands of one-use entries.
  if(!cache)return calculate();
  const build=()=>readonlySnapshot(calculate());
  const deps=[economies,indicators,sources,years,publication];
  if(!Array.isArray(economyIds)||economyIds.length<2||economyIds.length>4||new Set(economyIds).size!==economyIds.length||!economyIds.every(id=>typeof id==='string'&&economies.some(e=>e.id===id))||
    typeof indicatorId!=='string'||!Object.hasOwn(indicators,indicatorId)||!['common','manual','latest'].includes(mode)||
    !['reported','forecast','estimate','illustrative'].includes(dataMode)||mode==='manual'&&(!Number.isInteger(manualYear)||manualYear<1||manualYear>9999)||!deps.every(isReadonlyData))return build();
  const key=JSON.stringify([dataMode,mode,indicatorId,economyIds,mode==='manual'?manualYear:null]);
  return comparisonStore.read(key,deps,build,cacheModeTags(dataMode));
}
function getCurrentComparison() {return alignComparisonSeries(state.compareIds,state.compareIndicator,state.compareYearMode,state.compareManualYear,state.compareDataMode);}

export { alignComparisonSeries, getCurrentComparison, getEconomyById };
