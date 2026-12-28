/* ==========================================================================
   Interactive Math Lab — Full-Viewport 3D Immersive HUD Controller
   Moves .controls AND every tool-specific *StageControls slider panel into
   one sleek translucent frosted-glass drawer (#mipHudDrawer) preserving 100%
   of DOM IDs, inline toggles, and event listeners.
   Auto-opens on desktop when a page has active sliders so they're never hidden.
   ========================================================================== */
(function () {
  function init() {
    var stage = document.getElementById("popStage");
    var controls = document.querySelector(".controls");
    if (!stage || !controls) return;

    // 1. Build unified HUD drawer and dock .controls + all *StageControls inside it
    var drawer = document.getElementById("mipHudDrawer");
    if (!drawer) {
      drawer = document.createElement("aside");
      drawer.id = "mipHudDrawer";
      drawer.className = "mip-hud-drawer";
      drawer.setAttribute("aria-label", "Controls and Sliders");
      document.body.appendChild(drawer);
    }

    var stageCtrlPanels = Array.prototype.slice.call(
      document.querySelectorAll(".angle-stage-controls, #triLabStageControls")
    );

    // Move real DOM nodes (keeps all event listeners & JS references intact!)
    // Put active sliders/stage controls FIRST so they're front-and-center at the top of the drawer!
    if (stageCtrlPanels.length) {
      stageCtrlPanels.forEach(function (el) {
        if (el.parentNode !== drawer) drawer.appendChild(el);
      });
    }
    if (controls.parentNode !== drawer) {
      drawer.appendChild(controls);
    }

    function hasVisibleSliders() {
      for (var i = 0; i < stageCtrlPanels.length; i++) {
        var ps = window.getComputedStyle(stageCtrlPanels[i]);
        if (ps.display !== "none" && ps.visibility !== "hidden") {
          if (stageCtrlPanels[i].querySelector('input[type="range"], button, select')) {
            return true;
          }
        }
      }
      return false;
    }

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
      setTimeout(function () { window.dispatchEvent(new Event("resize")); }, 40);
      setTimeout(function () { window.dispatchEvent(new Event("resize")); }, 220);
    }

    // Grab unique emblem, kicker, and title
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
        '<button type="button" class="u-hud-pill u-hud-primary" id="mipControlsToggle" aria-expanded="false" aria-controls="mipHudDrawer">' +
          '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="4" y1="6" x2="20" y2="6"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="18" x2="20" y2="18"/><circle cx="9" cy="6" r="2" fill="currentColor"/><circle cx="15" cy="12" r="2" fill="currentColor"/><circle cx="10" cy="18" r="2" fill="currentColor"/></svg>' +
          "<span>Sliders</span>" +
        "</button>" +
        '<a href="index.html" class="u-hud-pill u-hud-link-desktop" title="Back to Lab Home">&larr; Lab</a>' +
        '<a href="tools.html" class="u-hud-pill u-hud-link-desktop" title="Browse all tools">Tools</a>' +
        '<button type="button" class="u-hud-pill u-hud-icon" data-theme-toggle aria-label="Toggle theme" title="Toggle theme">&#9790;</button>';
      document.body.appendChild(bar);
    }

    var toggleBtn = document.getElementById("mipControlsToggle");
    function getClosedLabel() {
      return hasVisibleSliders() ? "Sliders" : "Controls";
    }
    function setOpen(open) {
      document.body.classList.toggle("mip-controls-open", open);
      if (toggleBtn) {
        toggleBtn.setAttribute("aria-expanded", open ? "true" : "false");
        var span = toggleBtn.querySelector("span");
        if (span) span.textContent = open ? "Hide" : getClosedLabel();
      }
    }

    if (toggleBtn) {
      toggleBtn.addEventListener("click", function (e) {
        e.stopPropagation();
        setOpen(!document.body.classList.contains("mip-controls-open"));
      });
    }

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && document.body.classList.contains("mip-controls-open")) {
        setOpen(false);
      }
    });

    stage.addEventListener("pointerdown", function () {
      if (window.innerWidth <= 820 && document.body.classList.contains("mip-controls-open")) {
        setOpen(false);
      }
    });

    var genBtn = document.getElementById("genBtn");
    if (genBtn) {
      genBtn.addEventListener("click", function () {
        if (window.innerWidth <= 820) {
          setTimeout(function () { setOpen(false); }, 120);
        }
      });
    }

    // Watch mode switches so full-lab & locked modes update cleanly
    var obs = new MutationObserver(function () {
      syncImmersive();
      if (!document.body.classList.contains("mip-controls-open")) {
        var span = toggleBtn && toggleBtn.querySelector("span");
        if (span) span.textContent = getClosedLabel();
      }
    });
    obs.observe(stage, { attributes: true, attributeFilter: ["style", "class"] });
    stageCtrlPanels.forEach(function (el) {
      obs.observe(el, { attributes: true, attributeFilter: ["style", "class"] });
    });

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

    // Wait one tick after lockMode() dispatches its change event, then auto-open
    // the translucent drawer on desktop when the page has interactive sliders!
    setTimeout(function () {
      if (window.innerWidth >= 900 && hasVisibleSliders()) {
        setOpen(true);
      } else {
        setOpen(false);
      }
    }, 180);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
