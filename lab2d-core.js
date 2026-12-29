/* ==========================================================================
   lab2d-core.js — Lightweight Zero-Dependency 2D Canvas Lab Runtime
   Shared across all 47 interactive math labs. DPR capped at 1.5, pauses on
   hidden tab or off-screen canvas, reacts live to Light/Dark theme changes.
   ========================================================================== */
(function () {
  var MODULES = {};

  function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function easeOut(t) { t = clamp(t, 0, 1); return 1 - Math.pow(1 - t, 3); }
  function easeInOut(t) {
    t = clamp(t, 0, 1);
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }
  function gcd(a, b) {
    a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b));
    while (b) { var t = b; b = a % b; a = t; }
    return a || 1;
  }
  function lcm(a, b) {
    a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b));
    return (a && b) ? (a / gcd(a, b)) * b : 0;
  }
  function fmt(n, d) {
    if (d === undefined) d = 2;
    if (!isFinite(n)) return '—';
    var p = Math.pow(10, d);
    var r = Math.round(n * p) / p;
    return Object.is(r, -0) ? '0' : String(r);
  }
  function hexAlpha(hex, alpha) {
    if (!hex || hex.charAt(0) !== '#') return hex;
    var h = hex.slice(1);
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var r = parseInt(h.slice(0, 2), 16);
    var g = parseInt(h.slice(2, 4), 16);
    var b = parseInt(h.slice(4, 6), 16);
    return 'rgba(' + r + ',' + g + ',' + b + ',' + alpha + ')';
  }
  function getPalette() {
    var cs = getComputedStyle(document.documentElement);
    var dark = document.documentElement.getAttribute('data-theme') === 'dark';
    var get = function (v, fb) { return (cs.getPropertyValue(v) || '').trim() || fb; };
    return {
      dark: dark,
      bg: get('--lab-canvas-bg', dark ? '#0f1a2d' : '#fcfbf8'),
      card: get('--lab-canvas-card', dark ? '#15233a' : '#ffffff'),
      grid: get('--lab-canvas-grid', dark ? 'rgba(148,179,219,0.085)' : 'rgba(16,32,51,0.065)'),
      axis: get('--lab-canvas-axis', dark ? 'rgba(185,200,219,0.48)' : 'rgba(16,32,51,0.42)'),
      ink: get('--lab-canvas-ink', dark ? '#eef3f9' : '#102033'),
      muted: get('--lab-canvas-muted', dark ? '#8ea3be' : '#5d7086'),
      border: get('--lab-canvas-border', dark ? 'rgba(148,179,219,0.22)' : 'rgba(16,32,51,0.13)'),
      accent: get('--lab-accent', dark ? '#60a5fa' : '#1d4ed8'),
      accent2: get('--lab-accent-2', dark ? '#2dd4bf' : '#0f766e'),
      amber: dark ? '#f59e0b' : '#b45309',
      rose: dark ? '#fb7185' : '#be123c',
      violet: dark ? '#a78bfa' : '#6d28d9',
      green: dark ? '#34d399' : '#047857',
      sky: dark ? '#38bdf8' : '#0369a1',
      orange: dark ? '#fb923c' : '#c2410c',
      onAccent: dark ? '#07131e' : '#ffffff'
    };
  }

  /* ---- Canvas Drawing Helpers ---- */
  var D = {
    clamp: clamp, lerp: lerp, easeOut: easeOut, easeInOut: easeInOut,
    gcd: gcd, lcm: lcm, fmt: fmt, alpha: hexAlpha,
    roundRect: function (ctx, x, y, w, h, r) {
      r = Math.min(r || 0, Math.abs(w) / 2, Math.abs(h) / 2);
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + w, y, x + w, y + h, r);
      ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r);
      ctx.arcTo(x, y, x + w, y, r);
      ctx.closePath();
    },
    dotGrid: function (ctx, w, h, step, color) {
      ctx.save();
      ctx.fillStyle = color;
      for (var x = step / 2; x < w; x += step) {
        for (var y = step / 2; y < h; y += step) {
          ctx.fillRect(x - 0.8, y - 0.8, 1.6, 1.6);
        }
      }
      ctx.restore();
    },
    lineGrid: function (ctx, x0, y0, w, h, step, color) {
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (var x = x0; x <= x0 + w + 0.1; x += step) {
        ctx.moveTo(Math.round(x) + 0.5, y0);
        ctx.lineTo(Math.round(x) + 0.5, y0 + h);
      }
      for (var y = y0; y <= y0 + h + 0.1; y += step) {
        ctx.moveTo(x0, Math.round(y) + 0.5);
        ctx.lineTo(x0 + w, Math.round(y) + 0.5);
      }
      ctx.stroke();
      ctx.restore();
    },
    arrow: function (ctx, x1, y1, x2, y2, color, lw, head) {
      lw = lw || 2; head = head || 9;
      var ang = Math.atan2(y2 - y1, x2 - x1);
      ctx.save();
      ctx.strokeStyle = color; ctx.fillStyle = color;
      ctx.lineWidth = lw; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x2, y2);
      ctx.lineTo(x2 - head * Math.cos(ang - 0.42), y2 - head * Math.sin(ang - 0.42));
      ctx.lineTo(x2 - head * Math.cos(ang + 0.42), y2 - head * Math.sin(ang + 0.42));
      ctx.closePath(); ctx.fill();
      ctx.restore();
    },
    pillLabel: function (ctx, text, x, y, bg, fg, border, font) {
      ctx.save();
      ctx.font = font || '600 12px "JetBrains Mono", ui-monospace, monospace';
      var tw = ctx.measureText(text).width;
      var px = 9, ph = 22;
      D.roundRect(ctx, x - tw / 2 - px, y - ph / 2, tw + px * 2, ph, 11);
      ctx.fillStyle = bg; ctx.fill();
      if (border) { ctx.strokeStyle = border; ctx.lineWidth = 1; ctx.stroke(); }
      ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(text, x, y + 0.5);
      ctx.restore();
    },
    dot: function (ctx, x, y, r, fill, stroke, sw) {
      ctx.save();
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = fill; ctx.fill();
      if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = sw || 2; ctx.stroke(); }
      ctx.restore();
    },
    rightAngle: function (ctx, vx, vy, a1, a2, size, color) {
      size = size || 13;
      var p1x = vx + Math.cos(a1) * size, p1y = vy + Math.sin(a1) * size;
      var p2x = vx + Math.cos(a2) * size, p2y = vy + Math.sin(a2) * size;
      var p3x = vx + (Math.cos(a1) + Math.cos(a2)) * size;
      var p3y = vy + (Math.sin(a1) + Math.sin(a2)) * size;
      ctx.save();
      ctx.strokeStyle = color; ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(p1x, p1y); ctx.lineTo(p3x, p3y); ctx.lineTo(p2x, p2y);
      ctx.stroke();
      ctx.restore();
    },
    angleArc: function (ctx, vx, vy, r, aStart, aEnd, fill, stroke, labelText) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(vx, vy);
      ctx.arc(vx, vy, r, aStart, aEnd, false);
      ctx.closePath();
      if (fill) { ctx.fillStyle = fill; ctx.fill(); }
      if (stroke) {
        ctx.beginPath();
        ctx.arc(vx, vy, r, aStart, aEnd, false);
        ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke();
      }
      if (labelText) {
        var mid = (aStart + aEnd) / 2;
        ctx.font = '600 11.5px "JetBrains Mono", ui-monospace, monospace';
        ctx.fillStyle = stroke || '#102033';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(labelText, vx + Math.cos(mid) * (r + 16), vy + Math.sin(mid) * (r + 16));
      }
      ctx.restore();
    },
    polyVerts: function (cx, cy, r, n, rot) {
      rot = rot === undefined ? -Math.PI / 2 : rot;
      var pts = [];
      for (var i = 0; i < n; i++) {
        var a = rot + (i * Math.PI * 2) / n;
        pts.push({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r, a: a });
      }
      return pts;
    },
    text: function (ctx, str, x, y, color, font, align, base) {
      ctx.save();
      ctx.font = font || '600 13px "Plus Jakarta Sans", sans-serif';
      ctx.fillStyle = color;
      ctx.textAlign = align || 'center';
      ctx.textBaseline = base || 'middle';
      ctx.fillText(str, x, y);
      ctx.restore();
    }
  };

  window.Lab2D = {
    D: D,
    getPalette: getPalette,
    register: function (name, def) {
      MODULES[name] = def;
    },
    boot: function (topicName) {
      var def = MODULES[topicName];
      var canvas = document.getElementById('labCanvas');
      var wrap = canvas && canvas.parentElement;
      if (!def || !canvas || !wrap) return;

      var ctx = canvas.getContext('2d');
      var controlsEl = document.getElementById('labControls');
      var formulaMainEl = document.getElementById('formulaMain');
      var formulaSubEl = document.getElementById('formulaSub');
      var statsEl = document.getElementById('labStats');
      var stepsEl = document.getElementById('labSteps');
      var hintEl = document.getElementById('canvasHint');

      var state = {};
      var ctrlDefs = def.controls || [];
      ctrlDefs.forEach(function (c) { state[c.id] = c.value; });

      var playing = def.autoPlay !== false;
      var continuous = !!def.continuous;
      var animDuration = def.duration || 4.0;
      var animT = continuous ? 0 : (def.startT !== undefined ? def.startT : 0);
      var elapsed = 0;
      var lastTs = 0;
      var rafId = 0;
      var visible = true;
      var width = 640, height = 400;
      var pal = getPalette();

      var valEls = {};
      var inputEls = {};
      var segBtnMap = {};

      function updateReadoutUI() {
        if (!def.info) return;
        var info = def.info(state, animT, elapsed);
        if (!info) return;
        if (formulaMainEl && info.formula !== undefined) formulaMainEl.textContent = info.formula;
        if (formulaSubEl && info.sub !== undefined) formulaSubEl.textContent = info.sub;
        if (statsEl && Array.isArray(info.stats)) {
          statsEl.innerHTML = info.stats.map(function (st) {
            return '<div class="lab2d-stat"><div class="lab2d-stat-k">' + esc(st[0]) +
              '</div><div class="lab2d-stat-v">' + esc(st[1]) + '</div></div>';
          }).join('');
        }
        if (stepsEl && Array.isArray(info.steps)) {
          stepsEl.innerHTML = info.steps.map(function (s) { return '<li>' + s + '</li>'; }).join('');
        }
      }

      function esc(s) {
        return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      }

      function formatVal(c, v) {
        if (typeof c.fmt === 'function') return c.fmt(v, state);
        return String(v) + (c.unit || '');
      }

      function setControlValue(id, v, restart) {
        state[id] = v;
        if (inputEls[id]) inputEls[id].value = v;
        if (valEls[id]) {
          var cd = ctrlDefs.find(function (x) { return x.id === id; });
          if (cd) valEls[id].textContent = formatVal(cd, v);
        }
        if (segBtnMap[id]) {
          segBtnMap[id].forEach(function (btn) {
            btn.classList.toggle('active', String(btn.getAttribute('data-val')) === String(v));
          });
        }
        if (typeof def.onChange === 'function') def.onChange(state, id);
        if (restart !== false && !continuous) {
          animT = 0;
          playing = true;
          syncPlayBtn();
        }
        updateReadoutUI();
        drawFrame();
      }

      var playBtn = null;
      function syncPlayBtn() {
        if (!playBtn) return;
        if (continuous) {
          playBtn.textContent = playing ? '⏸ Pause' : '▶ Play';
        } else {
          playBtn.textContent = playing ? '⏸ Pause' : (animT >= 0.999 ? '↻ Replay' : '▶ Animate');
        }
      }

      function buildControls() {
        if (!controlsEl) return;
        var html = '<h2 class="lab2d-section-label"><span>Controls</span><span>2D Live</span></h2>';
        ctrlDefs.forEach(function (c) {
          if (c.type === 'range') {
            html += '<div class="lab2d-field" data-field="' + c.id + '">' +
              '<div class="lab2d-field-top"><label for="ctrl_' + c.id + '">' + esc(c.label) + '</label>' +
              '<span class="lab2d-val" id="val_' + c.id + '">' + esc(formatVal(c, state[c.id])) + '</span></div>' +
              '<input type="range" id="ctrl_' + c.id + '" min="' + c.min + '" max="' + c.max +
              '" step="' + (c.step || 1) + '" value="' + c.value + '"></div>';
          } else if (c.type === 'seg') {
            html += '<div class="lab2d-field" data-field="' + c.id + '">' +
              '<div class="lab2d-field-top"><label>' + esc(c.label) + '</label></div>' +
              '<div class="lab2d-seg">' +
              c.options.map(function (opt) {
                var act = String(opt.v) === String(c.value) ? ' active' : '';
                return '<button type="button" class="lab2d-seg-btn' + act + '" data-seg="' + c.id + '" data-val="' + esc(opt.v) + '">' + esc(opt.label) + '</button>';
              }).join('') + '</div></div>';
          }
        });

        if (Array.isArray(def.presets) && def.presets.length) {
          html += '<div class="lab2d-field"><div class="lab2d-field-top"><label>Quick Examples</label></div>' +
            '<div class="lab2d-presets">' +
            def.presets.map(function (p, idx) {
              return '<button type="button" class="lab2d-preset" data-preset="' + idx + '">' + esc(p.label) + '</button>';
            }).join('') + '</div></div>';
        }

        if (def.showTransport !== false) {
          html += '<div class="lab2d-transport">' +
            '<button type="button" class="lab2d-btn lab2d-btn-primary" id="labPlayBtn">⏸ Pause</button>' +
            '<button type="button" class="lab2d-btn" id="labResetBtn">↺ Reset</button>' +
            '</div>';
        }
        controlsEl.innerHTML = html;

        ctrlDefs.forEach(function (c) {
          if (c.type === 'range') {
            var inp = document.getElementById('ctrl_' + c.id);
            valEls[c.id] = document.getElementById('val_' + c.id);
            inputEls[c.id] = inp;
            inp.addEventListener('input', function () {
              var nv = parseFloat(inp.value);
              state[c.id] = nv;
              if (valEls[c.id]) valEls[c.id].textContent = formatVal(c, nv);
              if (typeof def.onChange === 'function') def.onChange(state, c.id);
              if (def.resetElapsedOnEdit) elapsed = 0;
              if (!continuous && !playing && c.scrubOnEdit !== false) animT = 1;
              updateReadoutUI();
              drawFrame();
            });
          } else if (c.type === 'seg') {
            var btns = Array.prototype.slice.call(controlsEl.querySelectorAll('[data-seg="' + c.id + '"]'));
            segBtnMap[c.id] = btns;
            btns.forEach(function (b) {
              b.addEventListener('click', function () {
                var raw = b.getAttribute('data-val');
                var num = Number(raw);
                var v = (raw !== '' && !isNaN(num) && String(num) === raw) ? num : raw;
                setControlValue(c.id, v, true);
              });
            });
          }
        });

        controlsEl.querySelectorAll('[data-preset]').forEach(function (b) {
          b.addEventListener('click', function () {
            var p = def.presets[parseInt(b.getAttribute('data-preset'), 10)];
            if (!p) return;
            Object.keys(p.values).forEach(function (k) {
              setControlValue(k, p.values[k], false);
            });
            elapsed = 0;
            if (!continuous) animT = 0;
            playing = def.pauseOnPreset ? false : true;
            syncPlayBtn();
            updateReadoutUI();
            drawFrame();
          });
        });

        playBtn = document.getElementById('labPlayBtn');
        var resetBtn = document.getElementById('labResetBtn');
        if (playBtn) {
          playBtn.addEventListener('click', function () {
            if (!continuous && !playing && animT >= 0.999) {
              animT = 0;
              playing = true;
            } else {
              playing = !playing;
            }
            syncPlayBtn();
          });
        }
        if (resetBtn) {
          resetBtn.addEventListener('click', function () {
            ctrlDefs.forEach(function (c) { setControlValue(c.id, c.value, false); });
            animT = 0;
            elapsed = 0;
            playing = def.autoPlay !== false;
            syncPlayBtn();
            updateReadoutUI();
            drawFrame();
          });
        }
        syncPlayBtn();
      }

      if (hintEl) {
        if (def.hint) { hintEl.textContent = def.hint; hintEl.hidden = false; }
        else { hintEl.hidden = true; }
      }

      function resize() {
        var rect = wrap.getBoundingClientRect();
        var w = Math.max(260, Math.floor(rect.width));
        var h = Math.max(220, Math.floor(rect.height));
        var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        width = w; height = h;
        canvas.width = Math.floor(w * dpr);
        canvas.height = Math.floor(h * dpr);
        canvas.style.width = w + 'px';
        canvas.style.height = h + 'px';
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        drawFrame();
      }

      function drawFrame() {
        ctx.clearRect(0, 0, width, height);
        ctx.fillStyle = pal.bg;
        ctx.fillRect(0, 0, width, height);
        def.draw(ctx, width, height, state, animT, elapsed, pal, D);
      }

      function tick(ts) {
        rafId = requestAnimationFrame(tick);
        if (!lastTs) lastTs = ts;
        var dt = Math.min(0.05, (ts - lastTs) / 1000);
        lastTs = ts;
        if (!visible || document.hidden || !playing) return;
        elapsed += dt;
        if (continuous) {
          drawFrame();
          if (def.liveInfo) updateReadoutUI();
        } else {
          animT = Math.min(1, animT + dt / animDuration);
          drawFrame();
          if (def.liveInfo) updateReadoutUI();
          if (animT >= 1) {
            if (def.loop) {
              animT = 0;
            } else {
              playing = false;
              syncPlayBtn();
              updateReadoutUI();
            }
          }
        }
      }

      if (typeof def.onPointer === 'function') {
        var dragging = false;
        var getPos = function (e) {
          var r = canvas.getBoundingClientRect();
          return { x: e.clientX - r.left, y: e.clientY - r.top };
        };
        canvas.addEventListener('pointerdown', function (e) {
          dragging = true;
          canvas.setPointerCapture && canvas.setPointerCapture(e.pointerId);
          def.onPointer('down', getPos(e), width, height, state, setControlValue, D);
          updateReadoutUI(); drawFrame();
        });
        canvas.addEventListener('pointermove', function (e) {
          if (!dragging && !def.hoverPointer) return;
          def.onPointer(dragging ? 'move' : 'hover', getPos(e), width, height, state, setControlValue, D);
          updateReadoutUI(); drawFrame();
        });
        window.addEventListener('pointerup', function () { dragging = false; });
      }

      window.addEventListener('mip:themechange', function () {
        pal = getPalette();
        drawFrame();
      });

      if (typeof ResizeObserver !== 'undefined') {
        new ResizeObserver(resize).observe(wrap);
      } else {
        window.addEventListener('resize', resize);
      }

      if (typeof IntersectionObserver !== 'undefined') {
        new IntersectionObserver(function (entries) {
          visible = entries[0] ? entries[0].isIntersecting : true;
        }, { threshold: 0.05 }).observe(canvas);
      }

      buildControls();
      resize();
      updateReadoutUI();
      rafId = requestAnimationFrame(tick);
    }
  };
})();
