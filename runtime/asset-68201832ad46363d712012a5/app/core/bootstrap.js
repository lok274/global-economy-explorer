import { appConfiguration } from "./configuration.js";
import { closeInspector } from "../components/common.js";
import { inspectorKey } from "../components/inspector-focus.js";
import { bindActions } from "./actions.js";
import { render, setView, updateHeaderBadges } from "./router.js";
import { state, subscribeState } from "./state.js";
import { loadLocalWorkspace } from "./storage.js";
import { bindThemeControls } from "./theme.js";
import { configureViews } from "./view-registry.js";

/* Only entrypoint with DOM bootstrap side effects. All preceding modules are declarations. */
function startApplication(){
  const warning=document.getElementById('configuration-warning');
  if(warning)warning.hidden=appConfiguration.status!=='fallback';
  configureViews();
  bindActions();
  document.getElementById('workspace-mode').addEventListener('change',e=>setView(state.view,{compareDataMode:e.target.value}));
  document.querySelectorAll('.nav-tab').forEach(btn => {
    btn.addEventListener('click', () => setView(btn.dataset.nav));
  });
  document.getElementById('brand-home-btn').addEventListener('click', () => setView('explore'));
  document.getElementById('compare-tray-btn').addEventListener('click', () => setView('compare', { compareSubTab: 'data' }));
  document.getElementById('open-methodology-btn').addEventListener('click', () => setView('learn', { learnSubTab: 'sources' }));
  document.querySelectorAll('[data-jump-learn]').forEach(btn => {
    btn.addEventListener('click', () => setView('learn', { learnSubTab: btn.dataset.jumpLearn }));
  });
  document.getElementById('inspector-close-btn').addEventListener('click', closeInspector);
  document.getElementById('inspector-return-btn').addEventListener('click', closeInspector);
  document.getElementById('inspector-dismiss-area').addEventListener('click', closeInspector);
  document.addEventListener('keydown', e => {
    if(inspectorKey(e,document)==='close')closeInspector();
  });


  bindThemeControls();
  subscribeState(()=>updateHeaderBadges(),{select:s=>[s.view,s.activeEconomyId,s.compareIds],equals:(a,b)=>a.every((v,i)=>v===b[i])});
  loadLocalWorkspace();
  updateHeaderBadges();
  // Only recognize the public research-link namespace; no arbitrary URL-derived state.
  const openResearchLink=()=>{
    if(!window.location?.hash?.startsWith('#gese-compare-'))return false;
    setView('compare',{compareSubTab:'data'});
    return true;
  };
  window.addEventListener?.('hashchange',openResearchLink);
  if(!openResearchLink())render();
}
startApplication();

export { startApplication };
