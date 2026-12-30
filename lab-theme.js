/* ==========================================================================
   Interactive Math & Physics Lab — Shared Theme, Nav & Progress Loader
   Persists light/dark theme in localStorage ("mip.theme"), defaults to light.
   Automatically loads lab-progress.js for zero-login progress saving everywhere.
   ========================================================================== */
(function () {
  var KEY = "mip.theme";

  function getSavedTheme() {
    try {
      var v = localStorage.getItem(KEY);
      if (v === "dark" || v === "light") return v;
    } catch (e) {}
    return "light";
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    var btns = document.querySelectorAll("[data-theme-toggle]");
    for (var i = 0; i < btns.length; i++) {
      var b = btns[i];
      b.setAttribute("aria-label", theme === "dark" ? "Switch to light theme" : "Switch to dark theme");
      b.setAttribute("title", theme === "dark" ? "Switch to light theme" : "Switch to dark theme");
      b.textContent = theme === "dark" ? "\u2600" : "\u263E";
    }
    try {
      window.dispatchEvent(new CustomEvent("mip:themechange", { detail: { theme: theme } }));
    } catch (e) {}
  }

  applyTheme(getSavedTheme());

  function loadProgressScript() {
    if (window.MIPProgress || document.getElementById("mip-progress-script")) return;
    var sc = document.createElement("script");
    sc.id = "mip-progress-script";
    sc.src = "lab-progress.js";
    sc.defer = true;
    document.head.appendChild(sc);
  }

  function loadAIScript() {
    if (window.__MIP_AI_LOADED__ || document.getElementById("mip-ai-script")) return;
    if (/\/404\.html$/i.test(location.pathname || "")) return;
    var sc = document.createElement("script");
    sc.id = "mip-ai-script";
    sc.src = "lab-ai.js?v=1";
    sc.defer = true;
    document.head.appendChild(sc);
  }

  function initUI() {
    applyTheme(getSavedTheme());
    loadProgressScript();
    loadAIScript();

    document.addEventListener("click", function (ev) {
      var btn = ev.target && ev.target.closest ? ev.target.closest("[data-theme-toggle]") : null;
      if (btn) {
        var cur = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
        var next = cur === "dark" ? "light" : "dark";
        try { localStorage.setItem(KEY, next); } catch (e) {}
        applyTheme(next);
        return;
      }
      var dockToggle = ev.target && ev.target.closest ? ev.target.closest(".mip-dock-toggle") : null;
      if (dockToggle) {
        var d = document.getElementById("mip-sim-dock");
        if (d) d.classList.toggle("mip-open");
      }
    });

    var menuBtn = document.querySelector(".nav-menu-btn");
    var navLinks = document.querySelector(".nav-links");
    if (menuBtn && navLinks) {
      menuBtn.addEventListener("click", function () {
        var open = navLinks.classList.toggle("open");
        menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
        menuBtn.textContent = open ? "\u2715" : "\u2630";
      });
      document.addEventListener("click", function (e) {
        if (!navLinks.classList.contains("open")) return;
        if (!navLinks.contains(e.target) && !menuBtn.contains(e.target)) {
          navLinks.classList.remove("open");
          menuBtn.setAttribute("aria-expanded", "false");
          menuBtn.textContent = "\u2630";
        }
      });
    }

    if (document.body && document.body.getAttribute("data-mip-sim") === "true" && !document.getElementById("mip-sim-dock")) {
      var dock = document.createElement("div");
      dock.id = "mip-sim-dock";
      dock.setAttribute("aria-label", "Lab navigation");
      dock.innerHTML =
        '<div class="mip-dock-items">' +
          '<a href="index.html" class="mip-dock-link" title="Back to Math & Physics Lab Home">\u2190 Lab</a>' +
          '<span class="mip-dock-sep" aria-hidden="true"></span>' +
          '<a href="tools.html" class="mip-dock-link" title="Browse all tools">Tools</a>' +
          '<button type="button" class="mip-dock-btn" data-mark-done data-compact="true" aria-label="Mark as completed" title="Mark as completed">\u25CB</button>' +
          '<button type="button" class="mip-dock-btn" data-theme-toggle aria-label="Toggle theme" title="Toggle theme">\u263E</button>' +
        '</div>' +
        '<button type="button" class="mip-dock-toggle" aria-label="Open Lab navigation" title="Lab navigation">\u03C0</button>';
      document.body.appendChild(dock);
      applyTheme(getSavedTheme());
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initUI);
  } else {
    initUI();
  }
})();
