import { isIllustrativeWorkspace } from "../services/data-access.js";
import { closeInspector } from "../components/common.js";
import { state, updateState, beginRouteLoad, settleRouteLoad } from "./state.js";
import { navigationStatePatch } from "./state-contract.js";
import { researchRepository } from "../../data/repository.js";
import { COMPARISON_DATA_MODES } from "../../data/comparison-engine.js";

/* Navigation, workspace status, view dispatch and rebind lifecycle. */
function updateHeaderBadges() {
  const badge = document.getElementById('compare-count-badge');
  if(badge)badge.textContent = state.compareIds.length;
  const activeEc = researchRepository.catalog.getEconomy(state.activeEconomyId);
  const pill = document.getElementById('nav-active-economy-pill');
  if (pill && activeEc) pill.textContent = activeEc.name;

  document.querySelectorAll('.nav-tab').forEach(btn => {
    const isSel = btn.dataset.nav === state.view;
    btn.setAttribute('aria-current', isSel?'page':'false');
  });
}

function setView(viewName, extra = {}) {
  if(routing?.allowView&&!routing.allowView(viewName))return false;
  const patch=navigationStatePatch(viewName,extra);
  const previousMode=state.compareDataMode;
  if(!patch||!updateState(patch,'route/navigate'))return false;
  if(previousMode!==state.compareDataMode)closeInspector();
  const result=render();
  window.scrollTo({top:0,behavior:window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches?'auto':'smooth'});
  return result;
}

let routing=null,lastRender=Promise.resolve(true);
function configureRouter(config){
  if(routing)throw Error('Router already configured');
  routing=Object.freeze({...config});
}
function navigationRevision(){return state.routeLoad.requestId;}
function whenRenderSettled(){return lastRender;}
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
  if(!routing)throw Error('Router not configured');
  const token=beginRouteLoad();
  if(token===null)return false;
  const plan=routing.plan(state);
  const commit=()=>{
    if(token!==navigationRevision())return false;
    main.innerHTML=routing.draw(plan);
    main.setAttribute('aria-busy','false');
    routing.bind(plan);
    return settleRouteLoad(token,'ready');
  };
  const fail=()=>{
    if(token!==navigationRevision())return false;
    settleRouteLoad(token,'error','功能或資料暫時無法載入');
    main.setAttribute('aria-busy','false');
    main.innerHTML='<section role="alert" class="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 space-y-3"><h1 class="font-semibold">功能或資料暫時無法載入</h1><p class="text-sm text-[var(--muted-foreground)]">未成功載入的資料不會以零、示範或其他模式補替。請檢查連線後重試；若仍失敗，重新整理網頁以取得最新版本。</p><button id="route-retry" type="button" class="border rounded px-4 py-2">重試載入</button> <button id="route-reload" type="button" class="border rounded px-4 py-2">重新整理</button></section>';
    document.getElementById('route-retry')?.addEventListener('click',()=>render());
    document.getElementById('route-reload')?.addEventListener('click',()=>window.location.reload());
    return false;
  };
  if(routing.ready(plan)){
    try{const ok=commit();lastRender=Promise.resolve(ok);return ok;}
    catch(error){console.error('View render failed',error);const ok=fail();lastRender=Promise.resolve(ok);return ok;}
  }
  main.setAttribute('aria-busy','true');
  main.innerHTML='<section role="status" aria-live="polite" class="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5"><h1 class="font-semibold">正在載入功能及資料…</h1><p class="text-sm text-[var(--muted-foreground)] mt-2">首次開啟此功能可能需要稍候。</p></section>';
  lastRender=Promise.resolve().then(()=>routing.prepare(plan)).then(commit).catch(error=>{if(token!==navigationRevision())return false;console.error('View load failed',error);return fail();});
  return lastRender;
}

export { configureRouter, navigationRevision, render, setView, updateHeaderBadges, whenRenderSettled };
