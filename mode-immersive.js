/* ==========================================================================
   Interactive Math Lab — Full-Viewport 3D Immersive HUD Controller
   Turns each 3D mode page into a clean 100vw x 100dvh full-screen experience
   with a minimal floating title badge and collapsible frosted Controls drawer.
   ========================================================================== */
(function () {
  function init() {
    var stage = document.getElementById("popStage");
    var controls = document.querySelector(".controls");
    if (!stage || !controls) return;

    // Activate immersive full-viewport mode when #popStage is the active canvas
    function syncImmersive() {
      var st = window.getComputedStyle(stage);
      var anyOtherStage = false;
      var panels = document.querySelectorAll('.stage3d:not(#popStage)');
      for (var i = 0; i < panels.length; i++) {
        var ps = window.getComputedStyle(panels[i]);
        if (ps.display !== "none" && ps.visibility !== "hidden") {
          anyOtherStage = true;
          break;
        }
      }
      var shouldImmersive = st.display !== "none" || anyOtherStage;
      document.body.classList.toggle("mip-immersive", shouldImmersive);
      // Force Three.js ResizeObserver/resize listeners to fit full viewport
      setTimeout(function () { window.dispatchEvent(new Event("resize")); }, 40);
      setTimeout(function () { window.dispatchEvent(new Event("resize")); }, 220);
    }

    // Grab the unique emblem, kicker, and title generated in .u-topbar / .u-hero
    var emblemEl = document.querySelector(".u-emblem");
    var kickerEl = document.querySelector(".u-kicker");
    var nameEl = document.querySelector(".u-brand-name");

    var emblemHtml = emblemEl ? emblemEl.innerHTML : "";
    var kickerTxt = kickerEl ? kickerEl.textContent : "Math Lab";
    var nameTxt = nameEl ? nameEl.textContent : document.title.replace(/\s*—.*$/, "");

    // Build minimal floating top-left title badge
    if (!document.getElementById("mipHudTitle")) {
      var badge = document.createElement("div");
      badge.id = "mipHudTitle";
      badge.className = "u-hud-title";
      badge.innerHTML =
        '<span class="u-hud-emblem">' + emblemHtml + "</span>" +
        '<span class="u-hud-text">' +
          '<span class="u-hud-kicker">' + kickerTxt + "</span>" +
          '<span class="u-hud-name">' + nameTxt + "</span>" +
        "</span>";
      document.body.appendChild(badge);
    }

    // Build minimal floating top-right HUD action strip
    if (!document.getElementById("mipHudActions")) {
      var bar = document.createElement("div");
      bar.id = "mipHudActions";
      bar.className = "u-hud-actions";
      bar.innerHTML =
        '<button type="button" class="u-hud-pill u-hud-primary" id="mipControlsToggle" aria-expanded="false" aria-controls="controls">' +
          '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="4" y1="6" x2="20" y2="6"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="18" x2="20" y2="18"/><circle cx="9" cy="6" r="2" fill="currentColor"/><circle cx="15" cy="12" r="2" fill="currentColor"/><circle cx="10" cy="18" r="2" fill="currentColor"/></svg>' +
          "<span>Controls</span>" +
        "</button>" +
        '<a href="index.html" class="u-hud-pill u-hud-link-desktop" title="Back to Lab Home">&larr; Lab</a>' +
        '<a href="tools.html" class="u-hud-pill u-hud-link-desktop" title="Browse all tools">Tools</a>' +
        '<button type="button" class="u-hud-pill u-hud-icon" data-theme-toggle aria-label="Toggle theme" title="Toggle theme">&#9790;</button>';
      document.body.appendChild(bar);
    }

    var toggleBtn = document.getElementById("mipControlsToggle");
    function setOpen(open) {
      document.body.classList.toggle("mip-controls-open", open);
      if (toggleBtn) {
        toggleBtn.setAttribute("aria-expanded", open ? "true" : "false");
        var span = toggleBtn.querySelector("span");
        if (span) span.textContent = open ? "Close" : "Controls";
      }
    }

    if (toggleBtn) {
      toggleBtn.addEventListener("click", function (e) {
        e.stopPropagation();
        setOpen(!document.body.classList.contains("mip-controls-open"));
      });
    }

    // ESC closes drawer
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && document.body.classList.contains("mip-controls-open")) {
        setOpen(false);
      }
    });

    // Clicking empty 3D canvas closes drawer gently on narrow screens
    stage.addEventListener("pointerdown", function () {
      if (window.innerWidth <= 820 && document.body.classList.contains("mip-controls-open")) {
        setOpen(false);
      }
    });

    // Auto-collapse drawer when user taps Generate on mobile so they immediately see the 3D result
    var genBtn = document.getElementById("genBtn");
    if (genBtn) {
      genBtn.addEventListener("click", function () {
        if (window.innerWidth <= 820) {
          setTimeout(function () { setOpen(false); }, 120);
        }
      });
    }

    // Watch mode switches (for full-lab.html switching between 3D and 2D panels)
    var obs = new MutationObserver(syncImmersive);
    obs.observe(stage, { attributes: true, attributeFilter: ["style", "class"] });

    // Hide empty or all-disabled .actions-row pill (e.g. non-arithmetic modes like Clock)
    function syncActionsRow() {
      var ar = document.querySelector(".actions-row");
      if (!ar) return;
      var btns = ar.querySelectorAll("button");
      var anyActive = false;
      for (var i = 0; i < btns.length; i++) {
        var bs = window.getComputedStyle(btns[i]);
        if (bs.display !== "none" && bs.visibility !== "hidden" && !btns[i].disabled) anyActive = true;
      }
      ar.style.opacity = anyActive ? "" : "0";
      ar.style.pointerEvents = anyActive ? "" : "none";
    }

    syncImmersive();
    syncActionsRow();
    setInterval(syncActionsRow, 800);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
