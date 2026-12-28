/* ==========================================================================
   Interactive Math & Physics Lab — Zero-Login Local Progress Tracker
   Saves visited tools, completed tools, active-day streak, and last tool
   directly in localStorage ("mip.progress.v1") — works offline & everywhere.
   Supports JSON Export/Import for backup across devices with no account.
   ========================================================================== */
(function () {
  var STORAGE_KEY = "mip.progress.v1";
  var TOTAL_EST = 136;

  var NON_TOOL_PAGES = {
    "": 1,
    "index.html": 1,
    "tools.html": 1,
    "learn.html": 1,
    "about.html": 1,
    "contact.html": 1,
    "faq.html": 1,
    "file-library.html": 1,
    "full-lab.html": 1,
    "admin-files.html": 1,
    "delete-account.html": 1,
    "privacy-policy.html": 1,
    "terms.html": 1,
    "disclaimer.html": 1,
    "404.html": 1
  };

  function getTodayKey() {
    var d = new Date();
    var y = d.getFullYear();
    var m = String(d.getMonth() + 1).padStart(2, "0");
    var day = String(d.getDate()).padStart(2, "0");
    return y + "-" + m + "-" + day;
  }

  function currentFile() {
    var p = (window.location.pathname || "").split("/").pop() || "index.html";
    return p.toLowerCase();
  }

  function cleanTitle(raw) {
    return String(raw || "")
      .replace(/\s*[—–\-|]\s*Interactive Math.*$/i, "")
      .replace(/\s*[—–\-|]\s*Math & Physics Lab.*$/i, "")
      .replace(/\s+/g, " ")
      .trim();
  }

  function defaultData() {
    return { v: 1, visited: {}, completed: {}, days: [], lastTool: null };
  }

  function load() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultData();
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") return defaultData();
      return {
        v: 1,
        visited: parsed.visited && typeof parsed.visited === "object" ? parsed.visited : {},
        completed: parsed.completed && typeof parsed.completed === "object" ? parsed.completed : {},
        days: Array.isArray(parsed.days) ? parsed.days : [],
        lastTool: parsed.lastTool || null
      };
    } catch (e) {
      return defaultData();
    }
  }

  function save(data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {}
    try {
      window.dispatchEvent(new CustomEvent("mip:progresschange", { detail: data }));
    } catch (e) {}
  }

  function calcStreak(days) {
    if (!days || !days.length) return 0;
    var set = {};
    days.forEach(function (d) { set[d] = 1; });
    var streak = 0;
    var d = new Date();
    // Allow streak to stay alive if today isn't logged yet but yesterday is
    var todayKey = getTodayKey();
    if (!set[todayKey]) d.setDate(d.getDate() - 1);
    for (var i = 0; i < 400; i++) {
      var key = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
      if (set[key]) {
        streak++;
        d.setDate(d.getDate() - 1);
      } else {
        break;
      }
    }
    return streak;
  }

  function recordVisit(file, title) {
    if (!file || NON_TOOL_PAGES[file]) return;
    var data = load();
    var now = Date.now();
    var existing = data.visited[file] || { title: title || file, count: 0, firstAt: now, lastAt: now };
    existing.title = title || existing.title || file;
    existing.count = (existing.count || 0) + 1;
    existing.lastAt = now;
    data.visited[file] = existing;
    data.lastTool = file;
    var today = getTodayKey();
    if (data.days.indexOf(today) === -1) {
      data.days.push(today);
      if (data.days.length > 400) data.days = data.days.slice(-400);
    }
    save(data);
  }

  function toggleCompleted(file, title) {
    if (!file) return false;
    var data = load();
    var isDone;
    if (data.completed[file]) {
      delete data.completed[file];
      isDone = false;
    } else {
      var now = Date.now();
      data.completed[file] = now;
      if (!data.visited[file]) {
        data.visited[file] = { title: title || file, count: 1, firstAt: now, lastAt: now };
      } else if (title) {
        data.visited[file].title = title;
      }
      var today = getTodayKey();
      if (data.days.indexOf(today) === -1) data.days.push(today);
      isDone = true;
    }
    save(data);
    return isDone;
  }

  function isCompleted(file) {
    return Boolean(load().completed[file]);
  }

  function relativeTime(ts) {
    if (!ts) return "";
    var diff = Math.max(0, Math.floor((Date.now() - ts) / 1000));
    if (diff < 60) return "just now";
    if (diff < 3600) return Math.floor(diff / 60) + "m ago";
    if (diff < 86400) return Math.floor(diff / 3600) + "h ago";
    var days = Math.floor(diff / 86400);
    return days === 1 ? "yesterday" : days + "d ago";
  }

  function escHtml(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // Update Progress nav pill badge + all card checkmarks on index.html / tools.html
  function syncUI() {
    var data = load();
    var doneCount = Object.keys(data.completed).length;
    var visitedCount = Object.keys(data.visited).length;

    // Nav button count pill
    var navBtns = document.querySelectorAll("[data-progress-open]");
    navBtns.forEach(function (btn) {
      var label = btn.querySelector(".mip-prog-count");
      if (label) {
        label.textContent = doneCount > 0 ? doneCount : (visitedCount > 0 ? visitedCount : "");
        label.style.display = (doneCount > 0 || visitedCount > 0) ? "inline-flex" : "none";
      }
    });

    // Simulator Done button(s)
    var file = currentFile();
    var doneHere = Boolean(data.completed[file]);
    document.querySelectorAll("[data-mark-done]").forEach(function (btn) {
      btn.classList.toggle("is-done", doneHere);
      btn.setAttribute("aria-pressed", doneHere ? "true" : "false");
      if (btn.dataset.compact === "true") {
        btn.textContent = doneHere ? "\u2713" : "\u25CB";
        btn.title = doneHere ? "Completed (click to undo)" : "Mark as completed";
      } else {
        btn.textContent = doneHere ? "\u2713 Done" : "Mark Done";
        btn.title = doneHere ? "Saved as completed — click to undo" : "Save this tool as completed";
      }
    });

    // Cards on index.html and tools.html
    var cards = document.querySelectorAll("main .card[href]");
    if (cards.length) {
      cards.forEach(function (card) {
        var href = (card.getAttribute("href") || "").split("#")[0].toLowerCase();
        if (!href || NON_TOOL_PAGES[href]) return;
        var isDone = Boolean(data.completed[href]);
        var isVis = Boolean(data.visited[href]);
        card.classList.toggle("mip-card-done", isDone);
        card.classList.toggle("mip-card-visited", !isDone && isVis);

        var foot = card.querySelector(".card-foot");
        if (foot && !foot.querySelector(".mip-card-check")) {
          var chk = document.createElement("button");
          chk.type = "button";
          chk.className = "mip-card-check";
          chk.setAttribute("aria-label", "Toggle completed");
          chk.addEventListener("click", function (ev) {
            ev.preventDefault();
            ev.stopPropagation();
            var tEl = card.querySelector(".card-title");
            var titleText = tEl ? tEl.textContent.trim().split("\n")[0] : href;
            toggleCompleted(href, titleText);
            syncUI();
          });
          foot.insertBefore(chk, foot.querySelector(".card-go") || null);
        }
        var existingChk = foot && foot.querySelector(".mip-card-check");
        if (existingChk) {
          existingChk.classList.toggle("is-done", isDone);
          existingChk.textContent = isDone ? "\u2713 Done" : (isVis ? "Visited" : "\u25CB Mark");
          existingChk.title = isDone ? "Completed — click to unmark" : "Mark as completed";
        }
      });
    }

    // Hero continue banner on index.html
    var continueSlot = document.getElementById("mipContinueBanner");
    if (continueSlot) {
      if (data.lastTool && data.visited[data.lastTool]) {
        var item = data.visited[data.lastTool];
        continueSlot.hidden = false;
        continueSlot.innerHTML =
          '<div class="mip-continue-inner">' +
            '<div class="mip-continue-copy">' +
              '<span class="mip-continue-kicker">Saved on this device &middot; ' + visitedCount + ' explored &middot; ' + doneCount + ' completed</span>' +
              '<strong>Continue: ' + escHtml(item.title) + '</strong>' +
            '</div>' +
            '<a class="btn-primary mip-continue-btn" href="' + escHtml(data.lastTool) + '">Resume &rarr;</a>' +
          '</div>';
      } else {
        continueSlot.hidden = true;
      }
    }
  }

  // Modal UI for "My Progress"
  function ensureModal() {
    var ov = document.getElementById("mip-progress-overlay");
    if (ov) return ov;
    ov = document.createElement("div");
    ov.id = "mip-progress-overlay";
    ov.setAttribute("role", "dialog");
    ov.setAttribute("aria-modal", "true");
    ov.setAttribute("aria-label", "My Progress");
    ov.innerHTML =
      '<div id="mip-progress-modal">' +
        '<div class="mip-pm-head">' +
          '<div><p class="mip-pm-kicker">Saved Automatically</p><h3>My <em>Progress</em></h3></div>' +
          '<button type="button" id="mip-pm-close" aria-label="Close">&times;</button>' +
        '</div>' +
        '<div id="mip-pm-body"></div>' +
      '</div>';
    document.body.appendChild(ov);

    ov.addEventListener("click", function (e) {
      if (e.target === ov) closeModal();
    });
    ov.querySelector("#mip-pm-close").addEventListener("click", closeModal);
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && ov.classList.contains("open")) closeModal();
    });
    return ov;
  }

  var confirmResetArmed = false;

  function renderModal() {
    var ov = ensureModal();
    var body = ov.querySelector("#mip-pm-body");
    var data = load();
    var visitedEntries = Object.keys(data.visited).map(function (k) {
      return { file: k, title: data.visited[k].title || k, lastAt: data.visited[k].lastAt || 0, count: data.visited[k].count || 1, done: Boolean(data.completed[k]) };
    }).sort(function (a, b) { return b.lastAt - a.lastAt; });

    var doneEntries = Object.keys(data.completed).map(function (k) {
      var v = data.visited[k];
      return { file: k, title: (v && v.title) || k, doneAt: data.completed[k] };
    }).sort(function (a, b) { return b.doneAt - a.doneAt; });

    var visitedCount = visitedEntries.length;
    var doneCount = doneEntries.length;
    var streak = calcStreak(data.days);
    var totalCards = document.querySelectorAll("main .card[href]").length;
    var denom = totalCards >= 100 ? totalCards : TOTAL_EST;
    var pct = Math.min(100, Math.round((doneCount / denom) * 100));

    var recentHtml = visitedEntries.slice(0, 8).map(function (item) {
      return (
        '<div class="mip-pm-row">' +
          '<a href="' + escHtml(item.file) + '" class="mip-pm-link">' +
            '<span class="mip-pm-title">' + escHtml(item.title) + '</span>' +
            '<span class="mip-pm-meta">' + relativeTime(item.lastAt) + (item.count > 1 ? " &middot; " + item.count + "&times;" : "") + '</span>' +
          '</a>' +
          '<button type="button" class="mip-pm-toggle' + (item.done ? " is-done" : "") + '" data-toggle-file="' + escHtml(item.file) + '" data-toggle-title="' + escHtml(item.title) + '">' +
            (item.done ? "\u2713 Done" : "Mark") +
          '</button>' +
        '</div>'
      );
    }).join("");

    var html =
      '<p class="mip-pm-note">No login required &mdash; your progress saves right in this browser. Use Export/Import to back it up or move it to another device.</p>' +
      '<div class="mip-pm-stats">' +
        '<div class="mip-pm-stat"><strong>' + doneCount + '</strong><span>Completed</span></div>' +
        '<div class="mip-pm-stat"><strong>' + visitedCount + '</strong><span>Explored</span></div>' +
        '<div class="mip-pm-stat"><strong>' + streak + 'd</strong><span>Streak</span></div>' +
      '</div>' +
      '<div class="mip-pm-bar-wrap">' +
        '<div class="mip-pm-bar-label"><span>Completion</span><span>' + doneCount + ' / ' + denom + ' (' + pct + '%)</span></div>' +
        '<div class="mip-pm-bar"><div class="mip-pm-bar-fill" style="width:' + pct + '%"></div></div>' +
      '</div>' +
      '<div class="mip-pm-section">' +
        '<h4>Recently Explored</h4>' +
        (recentHtml || '<p class="mip-pm-empty">Open any math or physics tool to start tracking your progress automatically.</p>') +
      '</div>' +
      '<div class="mip-pm-actions">' +
        '<button type="button" class="mip-pm-btn" id="mip-pm-export">Export Backup</button>' +
        '<label class="mip-pm-btn" for="mip-pm-import">Import Backup<input type="file" id="mip-pm-import" accept="application/json,.json" hidden></label>' +
        '<button type="button" class="mip-pm-btn mip-pm-danger" id="mip-pm-reset">' + (confirmResetArmed ? "Confirm Reset" : "Reset") + '</button>' +
      '</div>' +
      '<p class="mip-pm-status" id="mip-pm-status"></p>';

    body.innerHTML = html;

    body.querySelectorAll("[data-toggle-file]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        toggleCompleted(btn.dataset.toggleFile, btn.dataset.toggleTitle);
        syncUI();
        renderModal();
      });
    });

    var expBtn = body.querySelector("#mip-pm-export");
    if (expBtn) {
      expBtn.addEventListener("click", function () {
        var blob = new Blob([JSON.stringify(load(), null, 2)], { type: "application/json" });
        var url = URL.createObjectURL(blob);
        var a = document.createElement("a");
        a.href = url;
        a.download = "mathintphys-progress-" + getTodayKey() + ".json";
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        var st = body.querySelector("#mip-pm-status");
        if (st) st.textContent = "Progress backup downloaded.";
      });
    }

    var impInput = body.querySelector("#mip-pm-import");
    if (impInput) {
      impInput.addEventListener("change", function () {
        var file = impInput.files && impInput.files[0];
        if (!file) return;
        var reader = new FileReader();
        reader.onload = function () {
          try {
            var incoming = JSON.parse(String(reader.result || "{}"));
            if (!incoming || typeof incoming !== "object") throw new Error("Invalid file");
            var clean = {
              v: 1,
              visited: incoming.visited && typeof incoming.visited === "object" ? incoming.visited : {},
              completed: incoming.completed && typeof incoming.completed === "object" ? incoming.completed : {},
              days: Array.isArray(incoming.days) ? incoming.days : [],
              lastTool: typeof incoming.lastTool === "string" ? incoming.lastTool : null
            };
            save(clean);
            confirmResetArmed = false;
            syncUI();
            renderModal();
            var st = body.querySelector("#mip-pm-status");
            if (st) st.textContent = "Progress restored successfully.";
          } catch (err) {
            var st2 = body.querySelector("#mip-pm-status");
            if (st2) st2.textContent = "Could not read that backup file.";
          }
        };
        reader.readAsText(file);
      });
    }

    var resetBtn = body.querySelector("#mip-pm-reset");
    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        if (!confirmResetArmed) {
          confirmResetArmed = true;
          renderModal();
          return;
        }
        confirmResetArmed = false;
        save(defaultData());
        syncUI();
        renderModal();
        var st = body.querySelector("#mip-pm-status");
        if (st) st.textContent = "Progress cleared.";
      });
    }
  }

  function openModal() {
    confirmResetArmed = false;
    var ov = ensureModal();
    renderModal();
    ov.classList.add("open");
  }

  function closeModal() {
    confirmResetArmed = false;
    var ov = document.getElementById("mip-progress-overlay");
    if (ov) ov.classList.remove("open");
  }

  // Expose tiny public API for theme/immersive scripts
  window.MIPProgress = {
    load: load,
    isCompleted: isCompleted,
    toggleCurrent: function () {
      var file = currentFile();
      var res = toggleCompleted(file, cleanTitle(document.title));
      syncUI();
      return res;
    },
    open: openModal,
    sync: syncUI
  };

  function boot() {
    // Auto-record visits on every tool/lab/simulator page!
    var file = currentFile();
    if (!NON_TOOL_PAGES[file]) {
      recordVisit(file, cleanTitle(document.title));
    }

    document.addEventListener("click", function (ev) {
      var openBtn = ev.target && ev.target.closest ? ev.target.closest("[data-progress-open]") : null;
      if (openBtn) {
        ev.preventDefault();
        openModal();
        return;
      }
      var markBtn = ev.target && ev.target.closest ? ev.target.closest("[data-mark-done]") : null;
      if (markBtn) {
        ev.preventDefault();
        window.MIPProgress.toggleCurrent();
      }
    });

    window.addEventListener("storage", function (e) {
      if (e.key === STORAGE_KEY) syncUI();
    });

    syncUI();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
