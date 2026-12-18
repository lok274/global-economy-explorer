/* Tiny classic prepaint entry; no application globals. */
(function() {
      try {
        var saved = localStorage.getItem("gese_theme");
        var dark = saved ? saved === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches;
        document.documentElement.setAttribute("data-theme", dark ? "dark" : "light");
      } catch (e) {}
    })();
  
