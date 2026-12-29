import { appConfiguration } from "./configuration.js";
import { closeInspector } from "../components/common.js";
import { inspectorKey } from "../components/inspector-focus.js";
import { bindActions } from "./actions.js";
import { setView, updateHeaderBadges } from "./router.js";
import { state, subscribeState } from "./state.js";
import { loadLocalWorkspace } from "./storage.js";
import { bindThemeControls } from "./theme.js";
import { configureViews } from "./view-registry.js";
import { researchRepository } from "../../data/repository.js";

function openResearchProfile(code,location){
  if(!researchRepository.catalog.getEconomy(code)){
    location.replace('./wdi-review.html');
    return;
  }
  const warning=document.getElementById('configuration-warning');
  if(warning)warning.hidden=appConfiguration.status!=='fallback';
  configureViews({allowView:view=>view==='profile'});
  bindActions();
  document.getElementById('workspace-mode').addEventListener('change',e=>setView('profile',{compareDataMode:e.target.value}));
  for(const id of ['inspector-close-btn','inspector-return-btn','inspector-dismiss-area']){
    document.getElementById(id).addEventListener('click',closeInspector);
  }
  document.addEventListener('keydown',e=>{if(inspectorKey(e,document)==='close')closeInspector();});
  bindThemeControls();
  loadLocalWorkspace();
  const updateProfileNavigation=()=>{
    updateHeaderBadges();
    document.getElementById('brand-home-btn').href='./wdi-review.html?economy='+state.activeEconomyId;
    document.title=researchRepository.catalog.getEconomy(state.activeEconomyId).name+' · 經濟體檔案 | Global Economy Explorer';
  };
  subscribeState(updateProfileNavigation,{select:s=>s.activeEconomyId});
  setView('profile',{activeEconomyId:code});
  updateProfileNavigation();
}

export { openResearchProfile };
