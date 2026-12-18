import { closeInspector } from "../components/common.js";
import { state } from "./state.js";
import { getEconomyById } from "../services/comparison.js";
import { COMPARISON_DATA_MODES } from "../../data/comparison-engine.js";
import { isIllustrativeWorkspace } from "../../data/observation-repository.js";

/* Navigation, workspace status, view dispatch and rebind lifecycle. */
function updateHeaderBadges() {
  const badge = document.getElementById('compare-count-badge');
  badge.textContent = state.compareIds.length;
  const activeEc = getEconomyById(state.activeEconomyId);
  const pill = document.getElementById('nav-active-economy-pill');
  if (pill && activeEc) pill.textContent = activeEc.name;

  document.querySelectorAll('.nav-tab').forEach(btn => {
    const isSel = btn.dataset.nav === state.view;
    btn.setAttribute('aria-selected', String(isSel));
  });
}

function setView(viewName, extra = {}) {
  if(Object.hasOwn(extra,'compareDataMode')){
    if(!Object.hasOwn(COMPARISON_DATA_MODES,extra.compareDataMode))return;
    if(extra.compareDataMode!==state.compareDataMode)closeInspector();
  }
  state.view = viewName;
  Object.assign(state, extra);
  updateHeaderBadges();
  render();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

let viewRenderers = null;
let afterRender = null;
function configureRouter(renderers, bindEvents) {
  if (viewRenderers) throw Error('Router already configured');
  viewRenderers = Object.freeze({...renderers});
  afterRender = bindEvents;
}
function render() {
  const workspaceSelect=document.getElementById('workspace-mode');
  if(workspaceSelect)workspaceSelect.value=state.compareDataMode;
  const status=document.getElementById('workspace-status');
  if(status)status.textContent=isIllustrativeWorkspace()?'教學示範工作區 · 非正式':'正式研究工作區 · '+COMPARISON_DATA_MODES[state.compareDataMode];
  const sticky=document.getElementById('workspace-sticky-label');
  if(sticky)sticky.textContent=isIllustrativeWorkspace()?'教學示範 · 非正式':COMPARISON_DATA_MODES[state.compareDataMode];
  const desc=document.getElementById('workspace-description');
  if(desc)desc.textContent=isIllustrativeWorkspace()?'原型示範數值及尚待覆核的研究草稿；禁止作正式排名或引用為實績。':'只讀取所選資料狀態的觀測；缺失不以示範填補。已查核基本資料與統計實績分開。';
  const main = document.getElementById('app-main');
  if (!viewRenderers || !afterRender) throw Error('Router not configured');
  const renderer = viewRenderers[state.view];
  if (!renderer) throw Error('Unknown application view: '+state.view);
  main.innerHTML = renderer();
  afterRender();
}

export { configureRouter, render, setView, updateHeaderBadges };
