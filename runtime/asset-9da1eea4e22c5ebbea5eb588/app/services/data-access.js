import { state } from "../core/state.js";
import { researchRepository } from "../../data/repository.js";

// Only this application adapter reads UI workspace state. Repository queries
// have explicit scope and never depend on the last selected UI mode.
function isIllustrativeWorkspace(){return state.compareDataMode==='illustrative';}
function workspaceTeaching(key){return researchRepository.teaching.read(key,state.compareDataMode);}
function workspaceIdentityEconomies(){return isIllustrativeWorkspace()?workspaceTeaching('ECONOMY_OVERVIEWS'):researchRepository.catalog.listEconomies();}
function workspaceTeachingItem(key,id){return researchRepository.teaching.getById(key,id,state.compareDataMode);}
function workspaceIndicatorExplanation(ind,kind){
  if(isIllustrativeWorkspace())return (workspaceTeaching('ILLUSTRATIVE_INDICATOR_EXPLANATIONS')[ind.id]?.[kind==='can'?'canExplain':'cannotExplain']||'尚待補充教學說明。');
  return kind==='can'?'僅可解讀符合契約的實際觀測；未有資料時不推論。':'不同期間、統計範圍、方法和版本不得混用；候選來源並非觀測證據。';
}
export { isIllustrativeWorkspace, workspaceIdentityEconomies, workspaceIndicatorExplanation, workspaceTeaching, workspaceTeachingItem };
