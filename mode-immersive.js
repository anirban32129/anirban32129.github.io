/* ==========================================================================
   Interactive Math Lab — Full-Viewport 3D Immersive HUD Controller
   Shows ONLY the controls actually relevant to the current tool/file:
   - Hides the redundant Operation dropdown (#modeSelect) on standalone mode_*.html pages
   - Hides #genBtn ("Generate Groups") and generic #ctrlNote on live/slider modes
     that have no inputs inside .controls
   - Renames #genBtn accurately per mode when it IS needed
   - Strips "tap a person for details" on non-people modes
   - Docks all active *StageControls slider panels into #mipHudDrawer
   ========================================================================== */
(function () {
  var GEN_LABELS = {
    add: "Generate Groups",
    subtract: "Generate Groups",
    multiply: "Generate Groups",
    divide: "Generate Groups",
    hcf: "Generate Groups",
    lcm: "Generate Groups",
    factors: "Generate Factor Groups",
    multiples: "Generate Multiples",
    fraction: "Build Fraction",
    fracmul: "Build Fractions",
    fracdiv: "Build Fractions",
    percentage: "Show Percentage",
    placevalue: "Build Place Value",
    natline: "Update Number Line",
    wholeline: "Update Number Line",
    intline: "Update Number Line",
    perimeter: "Build Shape",
    area: "Build Shape",
    volume: "Build 3D Solid",
    net: "Build 3D Net",
    unitconv: "Convert Units"
  };

  var PEOPLE_MODES = {
    add: 1, subtract: 1, multiply: 1, divide: 1,
    hcf: 1, lcm: 1, factors: 1, multiples: 1, percentage: 1
  };

  function isStandaloneModePage() {
    return /\/mode_[^/]+\.html$/i.test(window.location.pathname || "");
  }

  function init() {
    var stage = document.getElementById("popStage");
    var controls = document.querySelector(".controls");
    if (!stage || !controls) return;

    var modeSelect = document.getElementById("modeSelect");
    var modeGroup = modeSelect ? modeSelect.closest(".ctrl-group") : null;
    var genBtn = document.getElementById("genBtn");
    var ctrlNote = document.getElementById("ctrlNote");
    var standalone = isStandaloneModePage();

    // Build unified frosted-glass drawer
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
    stageCtrlPanels.forEach(function (el) {
      if (el.parentNode !== drawer) drawer.appendChild(el);
    });
    if (controls.parentNode !== drawer) {
      drawer.appendChild(controls);
    }

    function currentMode() {
      return modeSelect ? String(modeSelect.value || "").trim() : "";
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

    // Dynamically inspect whether .controls has ANY real visible input group
    // besides the Operation dropdown, Generate button, and note.
    function hasRelevantControlInputs() {
      var children = controls.children;
      for (var i = 0; i < children.length; i++) {
        var ch = children[i];
        if (ch === modeGroup || ch === genBtn || ch === ctrlNote) continue;
        var cs = window.getComputedStyle(ch);
        if (cs.display !== "none" && cs.visibility !== "hidden") {
          return true;
        }
      }
      return false;
    }

    function applyRelevance() {
      var mode = currentMode();
      var hasStage = hasVisibleSliders();
      var hasInputs = hasRelevantControlInputs();

      // 1. Hide redundant Operation dropdown on standalone mode_*.html pages
      if (modeGroup) {
        modeGroup.style.display = standalone ? "none" : "";
      }

      // 2. Show #genBtn ONLY when the mode actually needs it, with the right label
      var genLabel = GEN_LABELS[mode];
      var showGen = Boolean(hasInputs || genLabel);
      if (mode && !(mode in GEN_LABELS) && hasStage) {
        showGen = false;
      }
      if (genBtn) {
        genBtn.style.display = showGen ? "" : "none";
        if (genLabel) genBtn.textContent = genLabel;
      }

      // 3. Hide redundant generic ctrlNote when the mode already has its own stage panel
      //    and no control inputs inside .controls
      if (ctrlNote) {
        ctrlNote.style.display = (hasStage && !hasInputs && !showGen) ? "none" : "";
      }

      // 4. Hide the entire .controls block on standalone pages when nothing inside it is relevant
      var showControlsBlock = !standalone || hasInputs || showGen;
      controls.style.display = showControlsBlock ? "" : "none";

      // Divider only when BOTH a stage slider panel AND relevant .controls are shown
      drawer.classList.toggle("mip-has-both", hasStage && showControlsBlock);

      // 5. Clean up stale "tap a person for details" orbit hint on non-people modes
      var hintEl = stage.querySelector(".stage-hint, .hint");
      if (hintEl) {
        if (!hintEl.dataset.mipOrigHint) hintEl.dataset.mipOrigHint = hintEl.textContent;
        if (mode && !PEOPLE_MODES[mode]) {
          hintEl.textContent = hintEl.dataset.mipOrigHint
            .replace(/\s*[·•\-]\s*tap a person for details/i, "")
            .trim();
        } else {
          hintEl.textContent = hintEl.dataset.mipOrigHint;
        }
      }
    }

    var lastImmersive = null;
    var resizeTimer = 0;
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
      if (shouldImmersive !== lastImmersive) {
        lastImmersive = shouldImmersive;
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(function () { window.dispatchEvent(new Event("resize")); }, 60);
      }
    }

    // Grab unique emblem, kicker, and title
    var emblemEl = document.querySelector(".u-emblem");
    var kickerEl = document.querySelector(".u-kicker");
    var nameEl = document.querySelector(".u-brand-name");
    var emblemHtml = emblemEl ? emblemEl.innerHTML : "";
    var kickerTxt = kickerEl ? kickerEl.textContent : "Math Lab";
    var nameTxt = nameEl ? nameEl.textContent : document.title.replace(/\s*—.*$/, "");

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

    if (!document.getElementById("mipHudActions")) {
      var bar = document.createElement("div");
      bar.id = "mipHudActions";
      bar.className = "u-hud-actions";
      bar.innerHTML =
        '<button type="button" class="u-hud-pill u-hud-primary" id="mipControlsToggle" aria-expanded="false" aria-controls="mipHudDrawer">' +
          '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="4" y1="6" x2="20" y2="6"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="18" x2="20" y2="18"/><circle cx="9" cy="6" r="2" fill="currentColor"/><circle cx="15" cy="12" r="2" fill="currentColor"/><circle cx="10" cy="18" r="2" fill="currentColor"/></svg>' +
          "<span>Controls</span>" +
        "</button>" +
        '<button type="button" class="u-hud-pill u-hud-done" data-mark-done aria-pressed="false" title="Save this tool as completed">Mark Done</button>' +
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

    if (genBtn) {
      genBtn.addEventListener("click", function () {
        setTimeout(syncActionsRow, 120);
        if (window.innerWidth <= 820) {
          setTimeout(function () { setOpen(false); }, 120);
        }
      });
    }

    // Re-evaluate relevance when mode changes (especially for full-lab.html)
    if (modeSelect) {
      modeSelect.addEventListener("change", function () {
        setTimeout(function () {
          applyRelevance();
          syncImmersive();
          syncActionsRow();
        }, 60);
      });
    }

    var obs = new MutationObserver(function () {
      syncImmersive();
      applyRelevance();
      if (!document.body.classList.contains("mip-controls-open")) {
        var span = toggleBtn && toggleBtn.querySelector("span");
        if (span) span.textContent = getClosedLabel();
      }
    });
    obs.observe(stage, { attributes: true, attributeFilter: ["style", "class"] });
    stageCtrlPanels.forEach(function (el) {
      obs.observe(el, { attributes: true, attributeFilter: ["style", "class"] });
    });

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

    var arEl = document.querySelector(".actions-row");
    if (arEl) {
      arEl.addEventListener("click", function () { setTimeout(syncActionsRow, 120); });
      new MutationObserver(syncActionsRow).observe(arEl, { subtree: true, attributes: true, attributeFilter: ["disabled", "style", "class"] });
    }

    syncImmersive();
    applyRelevance();
    syncActionsRow();

    setTimeout(function () {
      applyRelevance();
      syncActionsRow();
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
