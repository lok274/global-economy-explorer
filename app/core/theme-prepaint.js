/* Tiny classic prepaint entry; no application globals. */
(function() {
      try {
        var env = document.documentElement.getAttribute("data-release-environment");
        var key = env === "preview" || env === "development" ? "gese_theme::" + env : "gese_theme";
        var saved = localStorage.getItem(key);
        var dark = saved ? saved === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches;
        document.documentElement.setAttribute("data-theme", dark ? "dark" : "light");
      } catch (e) {}
    })();
  
