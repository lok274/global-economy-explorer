import { environmentStorageKey } from "../../config/environment.js";
import { state, subscribeState, updateState } from "./state.js";

/* Theme controls; prepaint is a separate, isolated script. */
function updateThemeLabel() {
  const cur = document.documentElement.getAttribute("data-theme") || "light";
  const lbl = document.getElementById("theme-toggle-label");
  if (lbl) lbl.textContent = cur === "dark" ? "☀ 淺色" : "☾ 深色";
}
function bindThemeControls(){
  updateState({theme:document.documentElement.getAttribute("data-theme")==="dark"?"dark":"light"},'theme/hydrate');
  subscribeState(theme=>{document.documentElement.setAttribute("data-theme",theme);updateThemeLabel();},{select:s=>s.theme});
  const themeToggleBtn = document.getElementById("theme-toggle-btn");
  if (themeToggleBtn) {
    themeToggleBtn.addEventListener("click", () => {
      const next=state.theme==="dark"?"light":"dark";
      if(!updateState({theme:next},'theme/toggle'))return;
      try { localStorage.setItem(environmentStorageKey("gese_theme"), next); } catch (e) {}
    });
  }
  updateThemeLabel();
}

export { bindThemeControls };
