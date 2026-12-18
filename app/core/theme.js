/* Theme preference before first paint; bindings invoked by bootstrap after DOM exists. */
(function() {
      try {
        var saved = localStorage.getItem("gese_theme");
        var dark = saved ? saved === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches;
        document.documentElement.setAttribute("data-theme", dark ? "dark" : "light");
      } catch (e) {}
    })();
  
function updateThemeLabel() {
  const cur = document.documentElement.getAttribute("data-theme") || "light";
  const lbl = document.getElementById("theme-toggle-label");
  if (lbl) lbl.textContent = cur === "dark" ? "☀ 淺色" : "☾ 深色";
}
function bindThemeControls(){
  const themeToggleBtn = document.getElementById("theme-toggle-btn");
  if (themeToggleBtn) {
    themeToggleBtn.addEventListener("click", () => {
      const cur = document.documentElement.getAttribute("data-theme") || "light";
      const next = cur === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      try { localStorage.setItem("gese_theme", next); } catch (e) {}
      updateThemeLabel();
    });
  }
  updateThemeLabel();
}
