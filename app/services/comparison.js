import { state } from "../core/state.js";
import { INDICATORS, SOURCES, YEARS } from "../../data/catalog.js";
import { compareEconomySeries } from "../../data/comparison-engine.js";
import { getEvidencePublication } from "../../data/evidence-contracts.js";
import { observationEconomies, workspaceIdentityEconomies } from "../../data/observation-repository.js";

/* State-scoped adapter: all numerical data comes through the validated observation repository and M03 engine. */
function getEconomyById(id) {
  return workspaceIdentityEconomies().find(e => e.id === id);
}

/* M03 adapter: all quantitative consumers use the same pure comparison engine. */
function alignComparisonSeries(economyIds,indicatorId,mode,manualYear,dataMode='reported') {
  const result=compareEconomySeries({economyIds,indicatorId,mode,manualYear,dataMode,economies:observationEconomies(dataMode),indicators:INDICATORS,sources:SOURCES,years:YEARS});
  if(dataMode!=='illustrative'&&!getEvidencePublication().valid){
    result.warnings.push('正式證據登記冊未通過驗證，已封鎖正式觀測；不以示範數據替代。');
    result.rows.forEach(r=>{if(r.value===null){r.missingKind='registry_blocked';r.missingReason='正式證據登記冊驗證失敗，觀測已封鎖。';}});
  }
  return result;
}
function getCurrentComparison() {return alignComparisonSeries(state.compareIds,state.compareIndicator,state.compareYearMode,state.compareManualYear,state.compareDataMode);}

export { alignComparisonSeries, getCurrentComparison, getEconomyById };
