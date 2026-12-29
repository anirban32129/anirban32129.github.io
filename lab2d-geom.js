/* ==========================================================================
   lab2d-geom.js — 18 Geometry, Trig, Measurement, Symmetry, Patterns & Algebra Labs
   pythagoras, trig, trianglecongruence, trianglesimilarity, sectiondivision,
   area, shapearea, perimeter, volume, volxform, net, geobox, geometry,
   symline, symrot, patterns, algebra, algebraproof
   ========================================================================== */
(function () {
  var L = window.Lab2D;
  var D = L.D;

  /* 1. PYTHAGORAS */
  L.register('pythagoras', {
    duration: 2.8,
    controls: [
      { id: 'a', label: 'Base (a)', type: 'range', min: 2, max: 12, step: 0.5, value: 3 },
      { id: 'b', label: 'Height (b)', type: 'range', min: 2, max: 12, step: 0.5, value: 4 }
    ],
    presets: [
      { label: '3–4–5', values: { a: 3, b: 4 } },
      { label: '5–12–13', values: { a: 5, b: 12 } },
      { label: '6–8–10', values: { a: 6, b: 8 } }
    ],
    info: function (s) {
      var a2 = s.a * s.a, b2 = s.b * s.b, c2 = a2 + b2, c = Math.sqrt(c2);
      return {
        formula: D.fmt(s.a, 1) + '² + ' + D.fmt(s.b, 1) + '² = ' + D.fmt(c, 2) + '²  (' + D.fmt(a2, 1) + ' + ' + D.fmt(b2, 1) + ' = ' + D.fmt(c2, 1) + ')',
        sub: 'The square on the hypotenuse equals the sum of squares on the legs',
        stats: [['a²', D.fmt(a2, 1)], ['b²', D.fmt(b2, 1)], ['c² = a²+b²', D.fmt(c2, 1)], ['c = √c²', D.fmt(c, 2)]],
        steps: [
          'Build square <code>a² = ' + D.fmt(a2, 1) + '</code> along the base leg.',
          'Build square <code>b² = ' + D.fmt(b2, 1) + '</code> along the vertical leg.',
          'Combine their areas onto the hypotenuse: <code>c = √(' + D.fmt(c2, 1) + ') = ' + D.fmt(c, 2) + '</code>.'
        ]
      };
    },
    draw: function (ctx, w, h, s, t, _, pal, D) {
      D.dotGrid(ctx, w, h, 24, pal.grid);
      var p = D.easeOut(t);
      var a = s.a, b = s.b;
      var sc = Math.min((w * 0.42) / (a + b), (h * 0.42) / (a + b), 26);
      var ox = w * 0.44 - (a * sc) / 2, oy = h * 0.56 + (b * sc) / 2;
      var Ax = ox, Ay = oy, Bx = ox + a * sc, By = oy, Cx = ox, Cy = oy - b * sc;

      // Square on a (below)
      ctx.save(); ctx.globalAlpha = p;
      ctx.fillStyle = D.alpha(pal.accent, 0.22); ctx.fillRect(Ax, Ay, a * sc, a * sc);
      ctx.strokeStyle = pal.accent; ctx.lineWidth = 2; ctx.strokeRect(Ax, Ay, a * sc, a * sc);
      D.text(ctx, 'a²=' + D.fmt(a * a, 0), Ax + (a * sc) / 2, Ay + (a * sc) / 2, pal.accent, '700 12.5px "JetBrains Mono", monospace');

      // Square on b (left)
      ctx.fillStyle = D.alpha(pal.accent2, 0.22); ctx.fillRect(Ax - b * sc, Cy, b * sc, b * sc);
      ctx.strokeStyle = pal.accent2; ctx.lineWidth = 2; ctx.strokeRect(Ax - b * sc, Cy, b * sc, b * sc);
      D.text(ctx, 'b²=' + D.fmt(b * b, 0), Ax - (b * sc) / 2, Cy + (b * sc) / 2, pal.accent2, '700 12.5px "JetBrains Mono", monospace');

      // Square on c (outward normal to BC)
      var dx = Bx - Cx, dy = By - Cy;
      var nx = dy, ny = -dx;
      ctx.beginPath();
      ctx.moveTo(Cx, Cy); ctx.lineTo(Bx, By); ctx.lineTo(Bx + nx, By + ny); ctx.lineTo(Cx + nx, Cy + ny); ctx.closePath();
      ctx.fillStyle = D.alpha(pal.amber, 0.24); ctx.fill();
      ctx.strokeStyle = pal.amber; ctx.lineWidth = 2; ctx.stroke();
      D.text(ctx, 'c²=' + D.fmt(a * a + b * b, 0), (Cx + Bx + nx) / 2, (Cy + By + ny) / 2, pal.amber, '700 13px "JetBrains Mono", monospace');
      ctx.restore();

      // Right triangle
      ctx.beginPath(); ctx.moveTo(Ax, Ay); ctx.lineTo(Bx, By); ctx.lineTo(Cx, Cy); ctx.closePath();
      ctx.fillStyle = D.alpha(pal.ink, 0.08); ctx.fill();
      ctx.strokeStyle = pal.ink; ctx.lineWidth = 2.8; ctx.stroke();
      D.rightAngle(ctx, Ax, Ay, 0, -Math.PI / 2, 13, pal.ink);
    }
  });

  /* 2. TRIGONOMETRY — UNIT CIRCLE (ALL 6 LENGTHS) + LIVE WAVE */
  L.register('trig', {
    continuous: true,
    liveInfo: true,
    autoPlay: false,
    pauseOnPreset: true,
    resetElapsedOnEdit: true,
    controls: [
      { id: 'deg', label: 'Angle (θ)', type: 'range', min: 0, max: 360, step: 1, value: 45, unit: '°' },
      { id: 'wave', label: 'Show Graph', type: 'seg', value: 'sin', options: [{ v: 'sin', label: 'sin θ' }, { v: 'cos', label: 'cos θ' }, { v: 'tan', label: 'tan θ' }] },
      { id: 'segs', label: 'Show Lengths', type: 'seg', value: 'all', options: [{ v: 'all', label: 'All 6' }, { v: 'sc', label: 'sin/cos' }, { v: 'ts', label: 'tan/sec' }, { v: 'cc', label: 'cot/csc' }] }
    ],
    presets: [
      { label: '30°', values: { deg: 30, wave: 'sin', segs: 'all' } },
      { label: '45°', values: { deg: 45, wave: 'sin', segs: 'all' } },
      { label: '60°', values: { deg: 60, wave: 'cos', segs: 'ts' } },
      { label: '120°', values: { deg: 120, wave: 'sin', segs: 'all' } }
    ],
    info: function (s, _, el) {
      var cur = (s.deg + el * 22) % 360;
      var rad = cur * Math.PI / 180;
      var si = Math.sin(rad), co = Math.cos(rad);
      var ta = Math.abs(co) < 0.04 ? NaN : si / co;
      var se = Math.abs(co) < 0.04 ? NaN : 1 / co;
      var cs = Math.abs(si) < 0.04 ? NaN : 1 / si;
      var ct = Math.abs(si) < 0.04 ? NaN : co / si;
      var f = function (v) { return isNaN(v) ? '∞' : D.fmt(v, 2); };
      return {
        formula: 'θ = ' + Math.round(cur) + '°  |  sin=' + f(si) + ' · cos=' + f(co) + ' · tan=' + f(ta) + ' · cot=' + f(ct) + ' · sec=' + f(se) + ' · csc=' + f(cs),
        sub: 'Live geometric lengths of all 6 trig functions on a unit circle (r = 1)',
        stats: [
          ['sin θ', f(si)],
          ['cos θ', f(co)],
          ['tan θ', f(ta)],
          ['cot θ', f(ct)],
          ['sec θ', f(se)],
          ['csc θ', f(cs)]
        ],
        steps: [
          '<strong>sin θ</strong> = vertical leg from x-axis to P; <strong>cos θ</strong> = horizontal leg from origin to P.',
          'Draw the tangent line at P to meet the axes: x-axis intercept T gives <strong>tan θ</strong> (PT) and <strong>sec θ</strong> (OT).',
          'y-axis intercept C gives <strong>cot θ</strong> (PC) and <strong>csc θ</strong> (OC). Hit <strong>▶ Play</strong> to animate or click any preset!'
        ]
      };
    },
    draw: function (ctx, w, h, s, _, el, pal, D) {
      D.dotGrid(ctx, w, h, 24, pal.grid);
      var cur = (s.deg + el * 22) % 360;
      var rad = cur * Math.PI / 180;
      var si = Math.sin(rad), co = Math.cos(rad);
      var r = Math.min(w * 0.175, h * 0.28, 96);
      var cx = Math.max(r + 82, w * 0.27), cy = h * 0.53;

      var showSC = s.segs === 'all' || s.segs === 'sc';
      var showTS = s.segs === 'all' || s.segs === 'ts';
      var showCC = s.segs === 'all' || s.segs === 'cc';

      var safe = function (v) { return Math.abs(v) > 0.08; };
      var tanVal = safe(co) ? si / co : NaN;
      var secVal = safe(co) ? 1 / co : NaN;
      var cotVal = safe(si) ? co / si : NaN;
      var cscVal = safe(si) ? 1 / si : NaN;

      // Unit circle axes & circle
      ctx.strokeStyle = pal.axis; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(cx - r - 64, cy); ctx.lineTo(cx + r + 76, cy); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx, cy - r - 60); ctx.lineTo(cx, cy + r + 60); ctx.stroke();
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.strokeStyle = pal.ink; ctx.lineWidth = 1.8; ctx.stroke();

      var px = cx + co * r, py = cy - si * r;

      // Angle arc
      ctx.beginPath();
      ctx.arc(cx, cy, 22, -rad, 0, false);
      ctx.strokeStyle = D.alpha(pal.amber, 0.85); ctx.lineWidth = 2; ctx.stroke();
      D.text(ctx, Math.round(cur) + '°', cx + Math.cos(rad / 2) * 34, cy - Math.sin(rad / 2) * 34, pal.amber, '700 10px "JetBrains Mono", monospace');

      // Radius (length = 1)
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(px, py); ctx.strokeStyle = pal.accent; ctx.lineWidth = 2.4; ctx.stroke();

      // 1) sin & cos segments
      if (showSC) {
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(px, cy); ctx.strokeStyle = pal.accent2; ctx.lineWidth = 3.2; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(px, cy); ctx.lineTo(px, py); ctx.strokeStyle = pal.rose; ctx.lineWidth = 3.2; ctx.stroke();
        var cosOff = Math.abs(co) < 0.3 ? (co >= 0 ? 30 : -30) : 0;
        D.pillLabel(ctx, 'cos=' + D.fmt(co, 2), (cx + px) / 2 + cosOff, cy + (si >= 0 ? 18 : -18), D.alpha(pal.accent2, 0.16), pal.accent2);
        D.pillLabel(ctx, 'sin=' + D.fmt(si, 2), px + (co >= 0 ? 40 : -40), (cy + py) / 2, D.alpha(pal.rose, 0.16), pal.rose);
      }

      // 2) tan & sec segments via tangent line to x-axis intercept T(sec θ, 0)
      if (showTS && !isNaN(secVal) && Math.abs(secVal) <= 2.35) {
        var tx = cx + secVal * r, ty = cy;
        var secY = cy + (si >= 0 ? 36 : -36);
        ctx.beginPath(); ctx.moveTo(cx, secY); ctx.lineTo(tx, secY);
        ctx.strokeStyle = '#7c3aed'; ctx.lineWidth = 2.8; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx, secY); ctx.moveTo(tx, cy); ctx.lineTo(tx, secY);
        ctx.strokeStyle = D.alpha('#7c3aed', 0.45); ctx.lineWidth = 1.2; ctx.stroke();
        D.pillLabel(ctx, 'sec=' + D.fmt(secVal, 2), (cx + tx) / 2, secY + (si >= 0 ? 15 : -15), D.alpha('#7c3aed', 0.15), '#7c3aed');

        ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(tx, ty);
        ctx.strokeStyle = pal.amber; ctx.lineWidth = 3.0; ctx.stroke();
        D.dot(ctx, tx, ty, 4.5, pal.amber, pal.card, 1.5);
        D.pillLabel(ctx, 'tan=' + D.fmt(tanVal, 2), (px + tx) / 2 + (co >= 0 ? 36 : -36), (py + ty) / 2 - (si >= 0 ? 12 : -12), D.alpha(pal.amber, 0.18), pal.amber);
      } else if (showTS) {
        D.pillLabel(ctx, 'tan/sec → ∞', cx, cy + r + 38, D.alpha('#7c3aed', 0.15), '#7c3aed');
      }

      // 3) cot & csc segments via tangent line to y-axis intercept C(0, csc θ)
      if (showCC && !isNaN(cscVal) && Math.abs(cscVal) <= 2.35) {
        var cyInt = cy - cscVal * r, cxInt = cx;
        var cscX = cx + (co >= 0 ? -42 : 42);
        ctx.beginPath(); ctx.moveTo(cscX, cy); ctx.lineTo(cscX, cyInt);
        ctx.strokeStyle = '#0f766e'; ctx.lineWidth = 2.8; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cscX, cy); ctx.moveTo(cx, cyInt); ctx.lineTo(cscX, cyInt);
        ctx.strokeStyle = D.alpha('#0f766e', 0.45); ctx.lineWidth = 1.2; ctx.stroke();
        D.pillLabel(ctx, 'csc=' + D.fmt(cscVal, 2), cscX + (co >= 0 ? -36 : 36), (cy + cyInt) / 2, D.alpha('#0f766e', 0.16), '#0f766e');

        ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(cxInt, cyInt);
        ctx.strokeStyle = '#0284c7'; ctx.lineWidth = 3.0; ctx.stroke();
        D.dot(ctx, cxInt, cyInt, 4.5, '#0284c7', pal.card, 1.5);
        D.pillLabel(ctx, 'cot=' + D.fmt(cotVal, 2), (px + cxInt) / 2 + (co >= 0 ? 12 : -12), (py + cyInt) / 2 + (si >= 0 ? -20 : 20), D.alpha('#0284c7', 0.16), '#0284c7');
      } else if (showCC) {
        D.pillLabel(ctx, 'cot/csc → ∞', cx - r - 24, cy - 26, D.alpha('#0f766e', 0.16), '#0f766e');
      }

      D.dot(ctx, px, py, 6.2, pal.amber, pal.card, 2);

      // Wave graph on right
      var gx = cx + r + 88, gw = Math.max(96, w - gx - 20);
      if (gw >= 96) {
        ctx.strokeStyle = pal.axis; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(gx, cy); ctx.lineTo(gx + gw, cy); ctx.stroke();
        ctx.strokeStyle = pal.border; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(gx, cy - r); ctx.lineTo(gx, cy + r); ctx.stroke();
        ctx.beginPath();
        var started = false;
        for (var i = 0; i <= 140; i++) {
          var u = i / 140;
          var a = u * Math.PI * 2;
          var yVal = s.wave === 'sin' ? Math.sin(a) : (s.wave === 'cos' ? Math.cos(a) : Math.tan(a));
          if (s.wave === 'tan' && Math.abs(yVal) > 2.8) { started = false; continue; }
          var wx = gx + u * gw, wy = cy - D.clamp(yVal, -2.5, 2.5) * r * (s.wave === 'tan' ? 0.38 : 1);
          if (!started) { ctx.moveTo(wx, wy); started = true; } else ctx.lineTo(wx, wy);
        }
        ctx.strokeStyle = s.wave === 'sin' ? pal.rose : (s.wave === 'cos' ? pal.accent2 : pal.amber);
        ctx.lineWidth = 2.6; ctx.stroke();

        var markU = (cur % 360) / 360;
        var myVal = s.wave === 'sin' ? si : (s.wave === 'cos' ? co : D.clamp(isNaN(tanVal) ? 2.5 : tanVal, -2.5, 2.5));
        var mx = gx + markU * gw, my = cy - myVal * r * (s.wave === 'tan' ? 0.38 : 1);
        if (s.wave === 'sin') {
          ctx.save(); ctx.setLineDash([5, 4]); ctx.strokeStyle = D.alpha(pal.rose, 0.45); ctx.lineWidth = 1.4;
          ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(mx, my); ctx.stroke(); ctx.restore();
        }
        D.dot(ctx, mx, my, 5.8, pal.amber, pal.card, 2);
        D.text(ctx, s.wave + ' θ', gx + gw - 20, cy - r - 12, pal.muted, '700 11.5px "JetBrains Mono", monospace');
      }

      // Live legend bar pinned cleanly at top-left showing all 6 numerical lengths
      var fStr = function (v) { return isNaN(v) ? '∞' : D.fmt(v, 2); };
      D.pillLabel(ctx, 'r=1  sin=' + fStr(si) + '  cos=' + fStr(co) + '  tan=' + fStr(tanVal) + '  cot=' + fStr(cotVal) + '  sec=' + fStr(secVal) + '  csc=' + fStr(cscVal), w / 2, 22, D.alpha(pal.card, 0.92), pal.ink, D.alpha(pal.border, 0.8));
    }
  });

  /* 3. TRIANGLE CONGRUENCE */
  L.register('trianglecongruence', {
    duration: 2.8,
    controls: [
      { id: 'rule', label: 'Rule', type: 'seg', value: 'SSS', options: [{ v: 'SSS', label: 'SSS' }, { v: 'SAS', label: 'SAS' }, { v: 'ASA', label: 'ASA' }] },
      { id: 'slide', label: 'Overlay Match', type: 'range', min: 0, max: 100, step: 1, value: 0, unit: '%' }
    ],
    presets: [
      { label: 'Side by Side', values: { rule: 'SSS', slide: 0 } },
      { label: 'Snap Together!', values: { rule: 'SAS', slide: 100 } }
    ],
    info: function (s) {
      var desc = { SSS: 'All 3 corresponding sides equal', SAS: '2 sides + included angle equal', ASA: '2 angles + included side equal' }[s.rule];
      return {
        formula: '△ABC ≅ △DEF  (' + s.rule + ' Congruence)',
        sub: desc + ' — exact same shape AND size',
        stats: [['Criterion', s.rule], ['Sides', 'a=d, b=e, c=f'], ['Angles', '∠A=∠D, ∠B=∠E'], ['Scale Factor', 'k = 1.00']],
        steps: [
          'Two triangles are <strong>congruent (≅)</strong> if one slides/rotates exactly onto the other.',
          'Slide <strong>Overlay Match</strong> to 100% to verify a zero-gap fit under <strong>' + s.rule + '</strong>.'
        ]
      };
    },
    draw: function (ctx, w, h, s, t, _, pal, D) {
      D.dotGrid(ctx, w, h, 24, pal.grid);
      var ov = s.slide > 0 ? s.slide / 100 : D.easeInOut(Math.max(0, (t - 0.35) / 0.55));
      var baseA = { x: w * 0.28, y: h * 0.65 };
      var offX = D.lerp(w * 0.40, 0, ov);
      var tri = function (ox, oy, col, lbl) {
        var A = { x: ox - 68, y: oy + 12 }, B = { x: ox + 78, y: oy + 12 }, C = { x: ox - 16, y: oy - 110 };
        ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(B.x, B.y); ctx.lineTo(C.x, C.y); ctx.closePath();
        ctx.fillStyle = D.alpha(col, 0.2); ctx.fill();
        ctx.strokeStyle = col; ctx.lineWidth = 2.8; ctx.stroke();
        D.text(ctx, lbl, ox + 2, oy - 34, col, '700 13px "JetBrains Mono", monospace');
        [A, B, C].forEach(function (pt) { D.dot(ctx, pt.x, pt.y, 4.5, col, pal.card, 1.5); });
      };
      tri(baseA.x + (ov * w * 0.22), baseA.y, pal.accent, '△ABC');
      tri(baseA.x + (ov * w * 0.22) + offX, baseA.y, pal.accent2, '△DEF');
      D.pillLabel(ctx, ov > 0.9 ? 'EXACT MATCH (≅)' : s.rule + ' proof', w / 2, h - 28, D.alpha(ov > 0.9 ? pal.green : pal.accent, 0.16), ov > 0.9 ? pal.green : pal.accent, ov > 0.9 ? pal.green : pal.accent);
    }
  });

  /* 4. TRIANGLE SIMILARITY */
  L.register('trianglesimilarity', {
    duration: 2.2,
    controls: [
      { id: 'k', label: 'Scale Factor (k)', type: 'range', min: 0.5, max: 2.2, step: 0.1, value: 1.5, unit: '×' }
    ],
    presets: [
      { label: '0.7× Smaller', values: { k: 0.7 } },
      { label: '1.0× Equal', values: { k: 1.0 } },
      { label: '1.8× Larger', values: { k: 1.8 } }
    ],
    info: function (s) {
      return {
        formula: '△ABC ~ △DEF  (k = ' + D.fmt(s.k, 1) + ',  Area = k² = ' + D.fmt(s.k * s.k, 2) + '×)',
        sub: 'Same angles, all side lengths scaled by k',
        stats: [['Length Ratio', '1 : ' + D.fmt(s.k, 1)], ['Area Ratio', '1 : ' + D.fmt(s.k * s.k, 2)], ['Angles', 'Unchanged'], ['Rule', 'AA / SSS~']],
        steps: [
          'Multiply every side of △ABC by <code>k = ' + D.fmt(s.k, 1) + '</code> to get △DEF.',
          'Every interior angle remains identical.',
          'Area scales by <code>k² = ' + D.fmt(s.k * s.k, 2) + '×</code>!'
        ]
      };
    },
    draw: function (ctx, w, h, s, t, _, pal, D) {
      D.dotGrid(ctx, w, h, 24, pal.grid);
      var k = D.lerp(1, s.k, D.easeOut(t));
      var base1 = 100, h1 = 80;
      var x1 = w * 0.25, y1 = h * 0.74;
      ctx.beginPath(); ctx.moveTo(x1 - base1 / 2, y1); ctx.lineTo(x1 + base1 / 2, y1); ctx.lineTo(x1 - 12, y1 - h1); ctx.closePath();
      ctx.fillStyle = D.alpha(pal.accent, 0.2); ctx.fill(); ctx.strokeStyle = pal.accent; ctx.lineWidth = 2.4; ctx.stroke();
      D.text(ctx, '△ABC (1×)', x1, y1 + 22, pal.accent, '700 12.5px "JetBrains Mono", monospace');

      var b2 = Math.min(260, base1 * k), h2 = Math.min(220, h1 * k);
      var x2 = w * 0.66, y2 = h * 0.74;
      ctx.beginPath(); ctx.moveTo(x2 - b2 / 2, y2); ctx.lineTo(x2 + b2 / 2, y2); ctx.lineTo(x2 - 12 * (b2 / base1), y2 - h2); ctx.closePath();
      ctx.fillStyle = D.alpha(pal.amber, 0.2); ctx.fill(); ctx.strokeStyle = pal.amber; ctx.lineWidth = 2.6; ctx.stroke();
      D.text(ctx, '△DEF (' + D.fmt(s.k, 1) + '×)', x2, y2 + 22, pal.amber, '700 12.5px "JetBrains Mono", monospace');
    }
  });

  /* 5. LINE SECTION DIVISION */
  L.register('sectiondivision', {
    duration: 2.2,
    controls: [
      { id: 'm', label: 'Ratio m', type: 'range', min: 1, max: 6, step: 1, value: 2 },
      { id: 'n', label: 'Ratio n', type: 'range', min: 1, max: 6, step: 1, value: 3 },
      { id: 'mode', label: 'Type', type: 'seg', value: 'int', options: [{ v: 'int', label: 'Internal' }, { v: 'ext', label: 'External' }] }
    ],
    info: function (s) {
      var x1 = 1, x2 = 7, y1 = 1, y2 = 5;
      var px, py;
      if (s.mode === 'int') {
        px = (s.m * x2 + s.n * x1) / (s.m + s.n); py = (s.m * y2 + s.n * y1) / (s.m + s.n);
      } else {
        var den = s.m - s.n;
        px = den === 0 ? NaN : (s.m * x2 - s.n * x1) / den;
        py = den === 0 ? NaN : (s.m * y2 - s.n * y1) / den;
      }
      return {
        formula: 'P = (' + D.fmt(px, 2) + ', ' + D.fmt(py, 2) + ')  |  AP:PB = ' + s.m + ':' + s.n,
        sub: s.mode === 'int' ? 'Internal division: P lies between A(1,1) and B(7,5)' : 'External division: P lies beyond the segment',
        stats: [['A', '(1, 1)'], ['B', '(7, 5)'], ['Ratio m:n', s.m + ' : ' + s.n], ['Mode', s.mode === 'int' ? 'Internal' : 'External']],
        steps: [
          s.mode === 'int' ? '<code>P = ((mx₂ + nx₁)/(m+n), (my₂ + ny₁)/(m+n))</code>' : '<code>P = ((mx₂ − nx₁)/(m−n), (my₂ − ny₁)/(m−n))</code>',
          s.m === s.n && s.mode === 'ext' ? 'When <code>m = n</code>, external division is undefined (parallel!).' : 'Point <code>P</code> splits <code>AB</code> in ratio <code>' + s.m + ':' + s.n + '</code>.'
        ]
      };
    },
    draw: function (ctx, w, h, s, t, _, pal, D) {
      D.dotGrid(ctx, w, h, 24, pal.grid);
      var p = D.easeOut(t);
      var Ax = w * 0.24, Ay = h * 0.68, Bx = w * 0.72, By = h * 0.32;
      var frac = s.mode === 'int' ? s.m / (s.m + s.n) : (s.m === s.n ? 0.5 : s.m / (s.m - s.n));
      var Px = Ax + (Bx - Ax) * D.clamp(frac, -0.3, 1.35);
      var Py = Ay + (By - Ay) * D.clamp(frac, -0.3, 1.35);
      ctx.beginPath(); ctx.moveTo(Ax, Ay); ctx.lineTo(Bx, By); ctx.strokeStyle = pal.accent; ctx.lineWidth = 3; ctx.stroke();
      if (s.mode === 'ext' && s.m !== s.n) {
        ctx.save(); ctx.setLineDash([6, 4]); ctx.beginPath(); ctx.moveTo(Bx, By); ctx.lineTo(Px, Py); ctx.strokeStyle = pal.amber; ctx.lineWidth = 2.2; ctx.stroke(); ctx.restore();
      }
      var curX = D.lerp(Ax, Px, p), curY = D.lerp(Ay, Py, p);
      D.dot(ctx, Ax, Ay, 7, pal.accent, pal.card, 2);
      D.dot(ctx, Bx, By, 7, pal.accent2, pal.card, 2);
      if (!(s.mode === 'ext' && s.m === s.n)) D.dot(ctx, curX, curY, 8.5, pal.amber, pal.card, 2);
      D.text(ctx, 'A', Ax - 16, Ay + 10, pal.accent, '700 13px "JetBrains Mono", monospace');
      D.text(ctx, 'B', Bx + 16, By - 10, pal.accent2, '700 13px "JetBrains Mono", monospace');
      D.pillLabel(ctx, s.mode === 'ext' && s.m === s.n ? 'Undefined (m = n)' : ('P (' + s.m + ':' + s.n + ')'), curX, curY - 24, D.alpha(pal.amber, 0.16), pal.amber, pal.amber);
    }
  });

  /* 6. AREA */
  L.register('area', {
    duration: 2.2,
    controls: [
      { id: 'shape', label: 'Shape', type: 'seg', value: 'rect', options: [{ v: 'rect', label: 'Rect' }, { v: 'tri', label: 'Triangle' }, { v: 'circle', label: 'Circle' }] },
      { id: 'w', label: 'Base / Radius', type: 'range', min: 2, max: 10, step: 1, value: 7 },
      { id: 'h', label: 'Height', type: 'range', min: 2, max: 8, step: 1, value: 5 }
    ],
    info: function (s) {
      var area = s.shape === 'rect' ? s.w * s.h : (s.shape === 'tri' ? 0.5 * s.w * s.h : Math.PI * s.w * s.w * 0.25);
      var fml = s.shape === 'rect' ? s.w + ' × ' + s.h + ' = ' + area : (s.shape === 'tri' ? '½ × ' + s.w + ' × ' + s.h + ' = ' + D.fmt(area, 1) : 'πr² = ' + D.fmt(area, 2));
      return {
        formula: 'Area = ' + fml + ' unit²',
        sub: 'Counting unit squares enclosed inside the boundary',
        stats: [['Shape', s.shape], ['Base/r', s.shape === 'circle' ? D.fmt(s.w / 2, 1) : s.w], ['Height', s.shape === 'circle' ? '—' : s.h], ['Area', D.fmt(area, 2)]],
        steps: [
          'Area measures the 2D surface covered in unit squares.',
          'Formula: <code>' + fml + '</code>.'
        ]
      };
    },
    draw: function (ctx, w, h, s, t, _, pal, D) {
      D.lineGrid(ctx, 20, 20, w - 40, h - 40, 28, pal.grid);
      var unit = 32, cx = w / 2, cy = h / 2, p = D.easeOut(t);
      if (s.shape === 'rect') {
        var rw = s.w * unit, rh = s.h * unit;
        var ox = cx - rw / 2, oy = cy - rh / 2;
        ctx.fillStyle = D.alpha(pal.accent, 0.25 * p); ctx.fillRect(ox, oy, rw, rh);
        D.lineGrid(ctx, ox, oy, rw, rh, unit, D.alpha(pal.accent, 0.45));
        ctx.strokeStyle = pal.accent; ctx.lineWidth = 2.8; ctx.strokeRect(ox, oy, rw, rh);
        D.text(ctx, s.w + ' units', cx, oy + rh + 22, pal.accent, '700 13px "JetBrains Mono", monospace');
        D.text(ctx, s.h, ox - 18, cy, pal.accent, '700 13px "JetBrains Mono", monospace');
      } else if (s.shape === 'tri') {
        var bw = s.w * unit, bh = s.h * unit;
        ctx.beginPath(); ctx.moveTo(cx - bw / 2, cy + bh / 2); ctx.lineTo(cx + bw / 2, cy + bh / 2); ctx.lineTo(cx, cy - bh / 2); ctx.closePath();
        ctx.fillStyle = D.alpha(pal.accent2, 0.28 * p); ctx.fill(); ctx.strokeStyle = pal.accent2; ctx.lineWidth = 2.8; ctx.stroke();
        ctx.save(); ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.moveTo(cx, cy - bh / 2); ctx.lineTo(cx, cy + bh / 2); ctx.strokeStyle = pal.amber; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
        D.text(ctx, 'b = ' + s.w, cx, cy + bh / 2 + 22, pal.accent2, '700 13px "JetBrains Mono", monospace');
        D.text(ctx, 'h=' + s.h, cx + 26, cy, pal.amber, '700 12.5px "JetBrains Mono", monospace');
      } else {
        var rad = (s.w * 0.5) * unit * 1.1;
        ctx.beginPath(); ctx.arc(cx, cy, rad, 0, Math.PI * 2);
        ctx.fillStyle = D.alpha(pal.amber, 0.25 * p); ctx.fill(); ctx.strokeStyle = pal.amber; ctx.lineWidth = 2.8; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + rad, cy); ctx.strokeStyle = pal.rose; ctx.lineWidth = 2.6; ctx.stroke();
        D.text(ctx, 'r = ' + D.fmt(s.w / 2, 1), cx + rad / 2, cy - 14, pal.rose, '700 12.5px "JetBrains Mono", monospace');
      }
    }
  });

  /* 7. SHAPE AREA TRANSFORMATION (SHEARING PARALLELOGRAM -> RECTANGLE) */
  L.register('shapearea', {
    duration: 3.0,
    controls: [
      { id: 'morph', label: 'Transform → Rectangle', type: 'range', min: 0, max: 100, step: 1, value: 0, unit: '%' }
    ],
    presets: [
      { label: 'Parallelogram', values: { morph: 0 } },
      { label: 'Halfway Shear', values: { morph: 50 } },
      { label: 'Rectangle!', values: { morph: 100 } }
    ],
    info: function (s) {
      return {
        formula: 'Area(Parallelogram) = b × h = Area(Rectangle)',
        sub: 'Slide to cut off the right triangle and snap it onto the left side!',
        stats: [['Base', '8'], ['Height', '5'], ['Area', '40 unit²'], ['Transform', s.morph + '%']],
        steps: [
          'Slice a vertical right triangle off the parallelogram.',
          'Slide that triangle to the opposite edge.',
          'It forms an exact rectangle with the SAME base <code>b</code>, height <code>h</code>, and area!'
        ]
      };
    },
    draw: function (ctx, w, h, s, t, _, pal, D) {
      D.dotGrid(ctx, w, h, 24, pal.grid);
      var m = s.morph > 0 ? s.morph / 100 : D.easeInOut(Math.max(0, (t - 0.18) / 0.65));
      var bw = 220, bh = 132, cut = 62;
      var ox = w / 2 - bw / 2 - 12, oy = h / 2 - bh / 2;
      // Main body (trapezoid)
      ctx.beginPath();
      ctx.moveTo(ox, oy + bh); ctx.lineTo(ox + bw, oy + bh); ctx.lineTo(ox + bw, oy); ctx.lineTo(ox + cut, oy); ctx.closePath();
      ctx.fillStyle = D.alpha(pal.accent, 0.24); ctx.fill(); ctx.strokeStyle = pal.accent; ctx.lineWidth = 2.4; ctx.stroke();
      // Sliding triangle
      var sx = D.lerp(0, -bw, m);
      ctx.beginPath();
      ctx.moveTo(ox + bw + sx, oy + bh); ctx.lineTo(ox + bw + cut + sx, oy); ctx.lineTo(ox + bw + sx, oy); ctx.closePath();
      ctx.fillStyle = D.alpha(pal.amber, 0.34); ctx.fill(); ctx.strokeStyle = pal.amber; ctx.lineWidth = 2.4; ctx.stroke();
      D.pillLabel(ctx, m > 0.9 ? 'Perfect Rectangle: Area = b × h' : 'Sliding triangle (' + Math.round(m * 100) + '%)', w / 2, h - 30, D.alpha(pal.accent, 0.14), pal.accent, D.alpha(pal.accent, 0.45));
    }
  });

  /* 8. PERIMETER (ANIMATED WALKING TRACE) */
  L.register('perimeter', {
    duration: 3.4,
    controls: [
      { id: 'w', label: 'Length (l)', type: 'range', min: 2, max: 12, step: 1, value: 8 },
      { id: 'h', label: 'Width (w)', type: 'range', min: 2, max: 9, step: 1, value: 5 }
    ],
    info: function (s) {
      var per = 2 * (s.w + s.h);
      return {
        formula: 'P = 2(l + w) = 2(' + s.w + ' + ' + s.h + ') = ' + per + ' units',
        sub: 'Watch the tracer walk all the way around the outside border',
        stats: [['Length', s.w], ['Width', s.h], ['Perimeter', per], ['Area', s.w * s.h]],
        steps: [
          'Perimeter is the total distance around the edge.',
          'Add all four sides: <code>' + s.w + ' + ' + s.h + ' + ' + s.w + ' + ' + s.h + ' = ' + per + '</code>.'
        ]
      };
    },
    draw: function (ctx, w, h, s, t, _, pal, D) {
      D.dotGrid(ctx, w, h, 24, pal.grid);
      var unit = Math.min(34, (w - 130) / s.w, (h - 130) / s.h);
      var rw = s.w * unit, rh = s.h * unit;
      var ox = w / 2 - rw / 2, oy = h / 2 - rh / 2;
      ctx.fillStyle = D.alpha(pal.accent, 0.1); ctx.fillRect(ox, oy, rw, rh);
      ctx.strokeStyle = pal.border; ctx.lineWidth = 2; ctx.strokeRect(ox, oy, rw, rh);

      var per = 2 * (s.w + s.h);
      var walked = D.easeOut(t) * per;
      var segs = [
        [ox, oy, ox + rw, oy, s.w],
        [ox + rw, oy, ox + rw, oy + rh, s.h],
        [ox + rw, oy + rh, ox, oy + rh, s.w],
        [ox, oy + rh, ox, oy, s.h]
      ];
      var rem = walked, hx = ox, hy = oy;
      ctx.strokeStyle = pal.amber; ctx.lineWidth = 5; ctx.lineCap = 'round';
      segs.forEach(function (sg) {
        if (rem <= 0) return;
        var f = D.clamp(rem / sg[4], 0, 1);
        var ex = D.lerp(sg[0], sg[2], f), ey = D.lerp(sg[1], sg[3], f);
        ctx.beginPath(); ctx.moveTo(sg[0], sg[1]); ctx.lineTo(ex, ey); ctx.stroke();
        hx = ex; hy = ey; rem -= sg[4];
      });
      D.dot(ctx, hx, hy, 8, pal.rose, pal.card, 2);
      D.pillLabel(ctx, 'Walked: ' + D.fmt(walked, 1) + ' / ' + per, w / 2, oy + rh + 34, D.alpha(pal.amber, 0.16), pal.amber, pal.amber);
    }
  });

  /* 9. VOLUME (CRISP ISOMETRIC 2D BOX — NO WEBGL) */
  function drawIsoBox(ctx, cx, cy, lx, ly, lz, u, pal, D, label) {
    var ix = function (x, y) { return (x - y) * 0.866 * u; };
    var iy = function (x, y, z) { return (x + y) * 0.5 * u - z * u; };
    var baseY = cy + (lx + ly) * 0.15 * u;
    var p = function (x, y, z) { return { x: cx + ix(x, y), y: baseY + iy(x, y, z) }; };
    // Draw 3 visible faces
    var poly = function (pts, fill) {
      ctx.beginPath(); pts.forEach(function (q, i) { if (!i) ctx.moveTo(q.x, q.y); else ctx.lineTo(q.x, q.y); });
      ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = pal.ink; ctx.lineWidth = 1.6; ctx.stroke();
    };
    poly([p(0, 0, lz), p(lx, 0, lz), p(lx, ly, lz), p(0, ly, lz)], D.alpha(pal.accent, 0.34)); // top
    poly([p(0, ly, 0), p(lx, ly, 0), p(lx, ly, lz), p(0, ly, lz)], D.alpha(pal.accent2, 0.38)); // left-front
    poly([p(lx, 0, 0), p(lx, ly, 0), p(lx, ly, lz), p(lx, 0, lz)], D.alpha(pal.amber, 0.42)); // right-front
    if (label) D.pillLabel(ctx, label, cx, baseY + iy(lx, ly, 0) + 28, D.alpha(pal.accent, 0.14), pal.accent, D.alpha(pal.accent, 0.4));
  }
  L.register('volume', {
    duration: 2.2,
    controls: [
      { id: 'l', label: 'Length (l)', type: 'range', min: 1, max: 6, step: 1, value: 4 },
      { id: 'w', label: 'Width (w)', type: 'range', min: 1, max: 6, step: 1, value: 3 },
      { id: 'h', label: 'Height (h)', type: 'range', min: 1, max: 6, step: 1, value: 3 }
    ],
    info: function (s) {
      var vol = s.l * s.w * s.h;
      var sa = 2 * (s.l * s.w + s.w * s.h + s.l * s.h);
      return {
        formula: 'V = ' + s.l + ' × ' + s.w + ' × ' + s.h + ' = ' + vol + ' unit³',
        sub: 'Lightweight isometric 2D view — zero WebGL required',
        stats: [['Volume', vol + ' u³'], ['Base Area', s.l * s.w + ' u²'], ['Surface Area', sa + ' u²'], ['Layers', s.h]],
        steps: [
          'Base layer holds <code>' + s.l + ' × ' + s.w + ' = ' + (s.l * s.w) + '</code> unit cubes.',
          'Stack <code>' + s.h + '</code> identical layers → total volume <code>' + vol + '</code> cubes.'
        ]
      };
    },
    draw: function (ctx, w, h, s, t, _, pal, D) {
      D.dotGrid(ctx, w, h, 24, pal.grid);
      var curH = Math.max(0.15, s.h * D.easeOut(t));
      var u = Math.min(34, Math.min(w, h) / (Math.max(s.l, s.w, s.h) * 2.5));
      drawIsoBox(ctx, w / 2, h * 0.56, s.l, s.w, curH, u, pal, D, 'V = ' + (s.l * s.w * s.h) + ' unit³');
    }
  });

  /* 10. VOLUME TRANSFORMATION */
  L.register('volxform', {
    duration: 2.8,
    controls: [
      { id: 'r', label: 'Cylinder Radius', type: 'range', min: 1, max: 5, step: 0.5, value: 2.5 },
      { id: 'h', label: 'Height', type: 'range', min: 2, max: 8, step: 0.5, value: 5 }
    ],
    info: function (s) {
      var vCyl = Math.PI * s.r * s.r * s.h;
      var vCone = vCyl / 3;
      return {
        formula: 'V(Cone) = ⅓ × V(Cylinder) = ' + D.fmt(vCone, 1) + '  vs  ' + D.fmt(vCyl, 1),
        sub: 'A cone holds exactly one-third the liquid of a cylinder with the same base & height',
        stats: [['Cylinder', D.fmt(vCyl, 1)], ['Cone (⅓)', D.fmt(vCone, 1)], ['Ratio', '1 : 3'], ['Radius', s.r]],
        steps: [
          'Cylinder volume: <code>πr²h = ' + D.fmt(vCyl, 1) + '</code>.',
          'Pouring 3 full cones fills the cylinder exactly once!'
        ]
      };
    },
    draw: function (ctx, w, h, s, t, _, pal, D) {
      D.dotGrid(ctx, w, h, 24, pal.grid);
      var p = D.easeOut(t);
      var rw = 90 + s.r * 10, rh = 90 + s.h * 14;
      var cyX = w * 0.34, coX = w * 0.68, botY = h * 0.78;
      // Cylinder filled to 1/3
      D.roundRect(ctx, cyX - rw / 2, botY - rh, rw, rh, 12);
      ctx.strokeStyle = pal.accent; ctx.lineWidth = 2.4; ctx.stroke();
      ctx.fillStyle = D.alpha(pal.accent, 0.36);
      ctx.fillRect(cyX - rw / 2 + 2, botY - (rh / 3) * p, rw - 4, (rh / 3) * p);
      D.text(ctx, 'Cylinder (⅓ full)', cyX, botY + 24, pal.accent, '700 12.5px "JetBrains Mono", monospace');
      // Cone full
      ctx.beginPath(); ctx.moveTo(coX - rw / 2, botY); ctx.lineTo(coX + rw / 2, botY); ctx.lineTo(coX, botY - rh); ctx.closePath();
      ctx.fillStyle = D.alpha(pal.amber, 0.34); ctx.fill();
      ctx.strokeStyle = pal.amber; ctx.lineWidth = 2.4; ctx.stroke();
      D.text(ctx, 'Cone (100% full)', coX, botY + 24, pal.amber, '700 12.5px "JetBrains Mono", monospace');
      D.arrow(ctx, coX - rw * 0.4, botY - rh * 0.55, cyX + rw * 0.55, botY - rh * 0.25, pal.rose, 2.4, 9);
      D.pillLabel(ctx, '1 Cone = ⅓ Cylinder', w / 2, 34, D.alpha(pal.rose, 0.14), pal.rose, pal.rose);
    }
  });

  /* 11. 3D NET (UNFOLDED 2D CUBE NET) */
  L.register('net', {
    duration: 2.8,
    controls: [
      { id: 'fold', label: 'Fold / Unfold', type: 'range', min: 0, max: 100, step: 1, value: 0, unit: '%' }
    ],
    presets: [
      { label: 'Flat Net (0%)', values: { fold: 0 } },
      { label: 'Half Fold (50%)', values: { fold: 50 } },
      { label: 'Closed Cube', values: { fold: 100 } }
    ],
    info: function (s) {
      return {
        formula: 'Cube Net: 6 congruent squares · Surface Area = 6a²',
        sub: 'Slide to fold the flat cross net into a closed cube',
        stats: [['Faces', '6'], ['Edges', '12'], ['Vertices', '8'], ['Fold', s.fold + '%']],
        steps: [
          'A cube unfolds into 6 equal square faces connected along hinges.',
          'Each pair of opposite faces shares the same color.'
        ]
      };
    },
    draw: function (ctx, w, h, s, t, _, pal, D) {
      D.dotGrid(ctx, w, h, 24, pal.grid);
      var f = s.fold > 0 ? s.fold / 100 : D.easeInOut(Math.max(0, Math.sin(t * Math.PI) * 0.9));
      if (f > 0.88) {
        var u = Math.min(44, Math.min(w, h) / 6.2);
        drawIsoBox(ctx, w / 2, h * 0.56, 3, 3, 3, u, pal, D, 'Folded into Cube (6 congruent faces)');
        return;
      }
      var sq = Math.min(72, (w - 120) / 4.4, (h - 90) / 3.4);
      var cx = w / 2 - sq * 0.5, cy = h / 2 - sq * 0.5;
      var k = 1 - f * 0.78;
      var faces = [
        { x: 0, y: 0, fw: sq, fh: sq, c: pal.accent, l: 'Bottom' },
        { x: 0, y: -sq * k, fw: sq, fh: sq * k, c: pal.accent2, l: 'Back' },
        { x: 0, y: sq, fw: sq, fh: sq * k, c: pal.accent2, l: 'Front' },
        { x: -sq * k, y: 0, fw: sq * k, fh: sq, c: pal.amber, l: 'Left' },
        { x: sq, y: 0, fw: sq * k, fh: sq, c: pal.amber, l: 'Right' },
        { x: sq + sq * k, y: 0, fw: sq * k, fh: sq, c: pal.accent, l: 'Top' }
      ];
      faces.forEach(function (fc, i) {
        var fx = cx + fc.x, fy = cy + fc.y;
        ctx.fillStyle = D.alpha(fc.c, 0.24 + (i === 5 ? 0.08 : 0));
        ctx.fillRect(fx, fy, fc.fw, fc.fh);
        ctx.strokeStyle = fc.c; ctx.lineWidth = 2.2;
        ctx.strokeRect(fx, fy, fc.fw, fc.fh);
        if (k > 0.72) D.text(ctx, fc.l, fx + fc.fw / 2, fy + fc.fh / 2, pal.ink, '600 11px "JetBrains Mono", monospace');
      });
      D.pillLabel(ctx, f > 0.15 ? 'Folding Net (' + Math.round(f * 100) + '%)' : 'Unfolded Cross Net', w / 2, h - 26, D.alpha(pal.accent, 0.14), pal.accent, D.alpha(pal.accent, 0.4));
    }
  });

  /* 12. DIGITAL GEOMETRY BOX */
  L.register('geobox', {
    duration: 3.2,
    controls: [
      { id: 'tool', label: 'Construction', type: 'seg', value: 'perp', options: [{ v: 'perp', label: 'Perp Bisector' }, { v: 'eqtri', label: 'Eq Triangle' }] },
      { id: 'r', label: 'Compass Radius', type: 'range', min: 70, max: 160, step: 5, value: 120, unit: ' px' }
    ],
    info: function (s) {
      return {
        formula: s.tool === 'perp' ? 'Perpendicular Bisector via Two Equal Compass Arcs' : 'Equilateral Triangle (60°–60°–60°) via Compass',
        sub: 'Classic Euclidean straightedge & compass animation',
        stats: [['Tool', 'Compass + Ruler'], ['Radius', s.r + ' px'], ['Method', s.tool === 'perp' ? 'Bisector' : 'Eq Triangle'], ['Angle', s.tool === 'perp' ? '90°' : '60°']],
        steps: [
          'Draw segment <code>AB</code> with the straightedge.',
          'Swing equal-radius compass arcs centered at <code>A</code> and <code>B</code>.',
          'Connect the arc intersections to complete the construction!'
        ]
      };
    },
    draw: function (ctx, w, h, s, t, _, pal, D) {
      D.dotGrid(ctx, w, h, 24, pal.grid);
      var p1 = D.easeOut(t / 0.4), p2 = D.easeOut((t - 0.35) / 0.4), p3 = D.easeOut((t - 0.7) / 0.3);
      var Ax = w / 2 - s.r * 0.65, Bx = w / 2 + s.r * 0.65, y0 = h * 0.56;
      ctx.beginPath(); ctx.moveTo(Ax, y0); ctx.lineTo(Bx, y0); ctx.strokeStyle = pal.ink; ctx.lineWidth = 2.6; ctx.stroke();
      ctx.beginPath(); ctx.arc(Ax, y0, s.r, -1.2, -1.2 + 2.4 * p1); ctx.strokeStyle = D.alpha(pal.accent, 0.75); ctx.setLineDash([6, 4]); ctx.lineWidth = 1.8; ctx.stroke();
      ctx.beginPath(); ctx.arc(Bx, y0, s.r, Math.PI + 1.2 - 2.4 * p2, Math.PI + 1.2); ctx.strokeStyle = D.alpha(pal.amber, 0.75); ctx.stroke(); ctx.setLineDash([]);
      var d = Bx - Ax, dy = Math.sqrt(Math.max(0, s.r * s.r - (d / 2) * (d / 2)));
      if (p3 > 0) {
        if (s.tool === 'perp') {
          ctx.beginPath(); ctx.moveTo(w / 2, y0 - dy * p3); ctx.lineTo(w / 2, y0 + dy * p3);
          ctx.strokeStyle = pal.accent2; ctx.lineWidth = 2.8; ctx.stroke();
          D.rightAngle(ctx, w / 2, y0, 0, -Math.PI / 2, 13, pal.accent2);
        } else {
          ctx.beginPath(); ctx.moveTo(Ax, y0); ctx.lineTo(w / 2, y0 - dy * p3); ctx.lineTo(Bx, y0);
          ctx.strokeStyle = pal.accent2; ctx.lineWidth = 2.8; ctx.stroke();
        }
      }
      D.dot(ctx, Ax, y0, 6, pal.accent, pal.card, 2);
      D.dot(ctx, Bx, y0, 6, pal.amber, pal.card, 2);
    }
  });

  /* 13. PARALLEL LINES & TRANSVERSAL */
  L.register('geometry', {
    duration: 2.0,
    controls: [
      { id: 'ang', label: 'Transversal Angle', type: 'range', min: 30, max: 150, step: 1, value: 62, unit: '°' }
    ],
    presets: [
      { label: '60°', values: { ang: 60 } },
      { label: '90° (Perp)', values: { ang: 90 } },
      { label: '125°', values: { ang: 125 } }
    ],
    info: function (s) {
      var alt = 180 - s.ang;
      return {
        formula: 'Corresponding = ' + s.ang + '°  ·  Co-interior sum = ' + s.ang + '° + ' + alt + '° = 180°',
        sub: 'Parallel lines cut by a transversal create matching color-coded angle pairs',
        stats: [['Acute/Optuse', s.ang + '°'], ['Supplement', alt + '°'], ['Alternate Int.', 'Equal'], ['Corresponding', 'Equal']],
        steps: [
          'Same-color angles are <strong>equal</strong> (corresponding, alternate interior, vertical).',
          'Adjacent or co-interior pairs always add to <strong>180°</strong>.'
        ]
      };
    },
    draw: function (ctx, w, h, s, t, _, pal, D) {
      D.dotGrid(ctx, w, h, 24, pal.grid);
      var y1 = h * 0.34, y2 = h * 0.66;
      ctx.strokeStyle = pal.ink; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(46, y1); ctx.lineTo(w - 46, y1); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(46, y2); ctx.lineTo(w - 46, y2); ctx.stroke();
      var rad = (s.ang * Math.PI) / 180;
      var cx = w / 2, cy = h / 2;
      var dx = Math.cos(rad) * 190, dy = Math.sin(rad) * 190;
      ctx.beginPath(); ctx.moveTo(cx + dx, cy - dy); ctx.lineTo(cx - dx, cy + dy);
      ctx.strokeStyle = pal.amber; ctx.lineWidth = 2.6; ctx.stroke();
      [y1, y2].forEach(function (yy) {
        var ix = cx + ((cy - yy) / dy) * dx;
        D.angleArc(ctx, ix, yy, 28, -rad, 0, D.alpha(pal.accent, 0.28), pal.accent, s.ang + '°');
        D.angleArc(ctx, ix, yy, 28, Math.PI, Math.PI + (Math.PI - rad), D.alpha(pal.rose, 0.24), pal.rose, (180 - s.ang) + '°');
        D.dot(ctx, ix, yy, 5, pal.amber, pal.card, 1.5);
      });
    }
  });

  /* 14. LINE SYMMETRY / MIRROR REFLECTION */
  L.register('symline', {
    duration: 2.8,
    controls: [
      { id: 'fold', label: 'Mirror Fold', type: 'range', min: 0, max: 100, step: 1, value: 0, unit: '%' }
    ],
    info: function (s) {
      return {
        formula: 'Reflection across vertical mirror axis (x → −x)',
        sub: 'Slide Mirror Fold to watch the shape fold seamlessly onto its reflection',
        stats: [['Axis', 'Vertical x = 0'], ['Distance', 'Equal both sides'], ['Orientation', 'Flipped'], ['Fold', s.fold + '%']],
        steps: [
          'Every point on the left is the exact same distance from the mirror line as its partner on the right.',
          'Fold along the dashed line to confirm perfect overlap.'
        ]
      };
    },
    draw: function (ctx, w, h, s, t, _, pal, D) {
      D.dotGrid(ctx, w, h, 24, pal.grid);
      var cx = w / 2, cy = h / 2;
      ctx.save(); ctx.setLineDash([7, 5]); ctx.strokeStyle = pal.rose; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(cx, 32); ctx.lineTo(cx, h - 32); ctx.stroke(); ctx.restore();
      var half = [[0, -100], [-65, -75], [-38, -22], [-108, 15], [-55, 92], [0, 62]];
      var f = s.fold > 0 ? s.fold / 100 : Math.max(0, Math.sin(t * Math.PI) * 0.85);
      var drawHalf = function (sx, col) {
        ctx.beginPath(); half.forEach(function (pt, i) { var x = cx + pt[0] * sx, y = cy + pt[1]; if (!i) ctx.moveTo(x, y); else ctx.lineTo(x, y); }); ctx.closePath();
        ctx.fillStyle = D.alpha(col, 0.28); ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 2.6; ctx.stroke();
      };
      drawHalf(1, pal.accent);
      drawHalf(-1 + f * 2, pal.accent2);
      D.pillLabel(ctx, 'Mirror Axis', cx, 26, D.alpha(pal.rose, 0.14), pal.rose, pal.rose);
    }
  });

  /* 15. ROTATIONAL SYMMETRY */
  L.register('symrot', {
    continuous: true,
    controls: [
      { id: 'order', label: 'Order of Symmetry', type: 'range', min: 2, max: 8, step: 1, value: 4 }
    ],
    presets: [
      { label: 'Order 3 (120°)', values: { order: 3 } },
      { label: 'Order 4 (90°)', values: { order: 4 } },
      { label: 'Order 6 (60°)', values: { order: 6 } }
    ],
    info: function (s) {
      return {
        formula: 'Order = ' + s.order + '  ·  Angle of Rotation = 360° ÷ ' + s.order + ' = ' + D.fmt(360 / s.order, 1) + '°',
        sub: 'Matches its original silhouette ' + s.order + ' times per full spin',
        stats: [['Order', s.order], ['Step Angle', D.fmt(360 / s.order, 1) + '°'], ['Full Turn', '360°'], ['Center', 'Fixed O']],
        steps: [
          'Spin around center <code>O</code> by <code>' + D.fmt(360 / s.order, 1) + '°</code>.',
          'Each click lands identically onto the ghost outline.'
        ]
      };
    },
    draw: function (ctx, w, h, s, _, el, pal, D) {
      D.dotGrid(ctx, w, h, 24, pal.grid);
      var cx = w / 2, cy = h / 2, r = Math.min(w, h) * 0.34;
      var drawStar = function (rot, stroke, fill) {
        ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot);
        ctx.beginPath();
        for (var i = 0; i < s.order * 2; i++) {
          var rad = i % 2 === 0 ? r : r * 0.44;
          var a = (i * Math.PI) / s.order - Math.PI / 2;
          if (!i) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad); else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
        }
        ctx.closePath();
        if (fill) { ctx.fillStyle = fill; ctx.fill(); }
        ctx.strokeStyle = stroke; ctx.lineWidth = 2.4; ctx.stroke();
        ctx.restore();
      };
      drawStar(0, D.alpha(pal.muted, 0.4), null);
      drawStar(el * 0.9, pal.accent, D.alpha(pal.accent, 0.24));
      D.dot(ctx, cx, cy, 6, pal.amber, pal.card, 2);
      D.pillLabel(ctx, 'Step = ' + D.fmt(360 / s.order, 1) + '°', cx, h - 28, D.alpha(pal.accent, 0.14), pal.accent, D.alpha(pal.accent, 0.4));
    }
  });

  /* 16. MATHEMATICAL PATTERNS */
  L.register('patterns', {
    duration: 2.8,
    controls: [
      { id: 'seq', label: 'Sequence Type', type: 'seg', value: 'ap', options: [{ v: 'ap', label: 'AP (+d)' }, { v: 'gp', label: 'GP (×r)' }, { v: 'fib', label: 'Fibonacci' }] },
      { id: 'terms', label: 'Terms (n)', type: 'range', min: 4, max: 9, step: 1, value: 7 }
    ],
    info: function (s) {
      var vals = [];
      for (var i = 0; i < s.terms; i++) {
        if (s.seq === 'ap') vals.push(2 + i * 3);
        else if (s.seq === 'gp') vals.push(Math.pow(2, i + 1));
        else vals.push(i < 2 ? 1 : vals[i - 1] + vals[i - 2]);
      }
      return {
        formula: vals.join(', '),
        sub: s.seq === 'ap' ? 'Arithmetic: add +3 each step' : (s.seq === 'gp' ? 'Geometric: multiply ×2 each step' : 'Fibonacci: sum of previous two terms'),
        stats: [['Type', s.seq.toUpperCase()], ['Terms', s.terms], ['Last Term', vals[vals.length - 1]], ['Sum', vals.reduce(function (a, b) { return a + b; }, 0)]],
        steps: [
          'Watch each bar grow following the sequence rule.',
          'First ' + s.terms + ' terms: <code>' + vals.join(', ') + '</code>.'
        ]
      };
    },
    draw: function (ctx, w, h, s, t, _, pal, D) {
      D.dotGrid(ctx, w, h, 24, pal.grid);
      var vals = [];
      for (var i = 0; i < s.terms; i++) {
        if (s.seq === 'ap') vals.push(2 + i * 3);
        else if (s.seq === 'gp') vals.push(Math.pow(2, i + 1));
        else vals.push(i < 2 ? 1 : vals[i - 1] + vals[i - 2]);
      }
      var maxV = Math.max.apply(null, vals);
      var pad = 46, gap = 12, bw = (w - pad * 2 - gap * (s.terms - 1)) / s.terms;
      var maxH = h - 108, p = D.easeOut(t);
      vals.forEach(function (v, i) {
        var tp = D.clamp(p * s.terms - i, 0, 1);
        var bh = Math.max(6, (v / maxV) * maxH * tp);
        var x = pad + i * (bw + gap), y = h - 46 - bh;
        D.roundRect(ctx, x, y, bw, bh, 8);
        ctx.fillStyle = D.alpha(i % 2 ? pal.accent2 : pal.accent, 0.34); ctx.fill();
        ctx.strokeStyle = i % 2 ? pal.accent2 : pal.accent; ctx.lineWidth = 2; ctx.stroke();
        if (tp > 0.3) D.text(ctx, String(v), x + bw / 2, y - 14, pal.ink, '700 12.5px "JetBrains Mono", monospace');
        D.text(ctx, 'n=' + (i + 1), x + bw / 2, h - 24, pal.muted, '500 11px "JetBrains Mono", monospace');
      });
    }
  });

  /* 17. ALGEBRA BALANCE SCALE */
  L.register('algebra', {
    duration: 2.2,
    controls: [
      { id: 'x', label: 'Try x =', type: 'range', min: 0, max: 10, step: 0.5, value: 3 },
      { id: 'b', label: 'Constant +b', type: 'range', min: 1, max: 6, step: 1, value: 3 },
      { id: 'c', label: 'Target c', type: 'range', min: 5, max: 20, step: 1, value: 11 }
    ],
    presets: [
      { label: '2x + 3 = 11', values: { x: 4, b: 3, c: 11 } },
      { label: '2x + 4 = 14', values: { x: 5, b: 4, c: 14 } }
    ],
    info: function (s) {
      var lhs = 2 * s.x + s.b, ans = (s.c - s.b) / 2, diff = lhs - s.c;
      return {
        formula: '2x + ' + s.b + ' = ' + s.c + '   →   x = ' + D.fmt(ans, 2),
        sub: Math.abs(diff) < 0.01 ? 'BALANCED! You solved the equation!' : (diff > 0 ? 'Left side too heavy (try smaller x)' : 'Right side heavier (try larger x)'),
        stats: [['LHS (2x+' + s.b + ')', D.fmt(lhs, 1)], ['RHS', s.c], ['Status', Math.abs(diff) < 0.01 ? 'Balanced ✓' : 'Tilted'], ['Exact x', D.fmt(ans, 2)]],
        steps: [
          'Subtract <code>' + s.b + '</code> from both sides → <code>2x = ' + (s.c - s.b) + '</code>.',
          'Divide both sides by <code>2</code> → <code>x = ' + D.fmt(ans, 2) + '</code>.'
        ]
      };
    },
    draw: function (ctx, w, h, s, t, _, pal, D) {
      D.dotGrid(ctx, w, h, 24, pal.grid);
      var lhs = 2 * s.x + s.b, diff = lhs - s.c;
      var tilt = D.clamp(diff * 0.035, -0.22, 0.22);
      var cx = w / 2, pivotY = h * 0.56;
      // Stand
      ctx.beginPath(); ctx.moveTo(cx - 30, h - 42); ctx.lineTo(cx, pivotY); ctx.lineTo(cx + 30, h - 42); ctx.closePath();
      ctx.fillStyle = D.alpha(pal.muted, 0.3); ctx.fill(); ctx.strokeStyle = pal.axis; ctx.lineWidth = 2; ctx.stroke();
      ctx.save(); ctx.translate(cx, pivotY); ctx.rotate(-tilt);
      ctx.strokeStyle = pal.ink; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-170, 0); ctx.lineTo(170, 0); ctx.stroke();
      // Left pan
      D.roundRect(ctx, -210, -48, 96, 44, 10); ctx.fillStyle = D.alpha(pal.accent, 0.25); ctx.fill(); ctx.strokeStyle = pal.accent; ctx.lineWidth = 2; ctx.stroke();
      D.text(ctx, '2x+' + s.b + ' = ' + D.fmt(lhs, 1), -162, -26, pal.accent, '700 12px "JetBrains Mono", monospace');
      // Right pan
      D.roundRect(ctx, 114, -48, 96, 44, 10); ctx.fillStyle = D.alpha(pal.amber, 0.25); ctx.fill(); ctx.strokeStyle = pal.amber; ctx.lineWidth = 2; ctx.stroke();
      D.text(ctx, String(s.c), 162, -26, pal.amber, '700 14px "JetBrains Mono", monospace');
      ctx.restore();
      D.dot(ctx, cx, pivotY, 8, Math.abs(diff) < 0.01 ? pal.green : pal.rose, pal.card, 2);
      D.pillLabel(ctx, Math.abs(diff) < 0.01 ? 'PERFECT BALANCE ✓' : (diff > 0 ? 'Left heavier ↓' : 'Right heavier ↓'), cx, h * 0.16, D.alpha(Math.abs(diff) < 0.01 ? pal.green : pal.rose, 0.16), Math.abs(diff) < 0.01 ? pal.green : pal.rose, Math.abs(diff) < 0.01 ? pal.green : pal.rose);
    }
  });

  /* 18. ALGEBRA VISUAL PROOF (a + b)² */
  L.register('algebraproof', {
    duration: 2.6,
    controls: [
      { id: 'a', label: 'Length a', type: 'range', min: 2, max: 7, step: 0.5, value: 4 },
      { id: 'b', label: 'Length b', type: 'range', min: 1, max: 5, step: 0.5, value: 2 }
    ],
    info: function (s) {
      var a2 = s.a * s.a, ab = s.a * s.b, b2 = s.b * s.b, tot = (s.a + s.b) * (s.a + s.b);
      return {
        formula: '(' + s.a + ' + ' + s.b + ')² = ' + D.fmt(a2, 1) + ' + 2(' + D.fmt(ab, 1) + ') + ' + D.fmt(b2, 1) + ' = ' + D.fmt(tot, 1),
        sub: 'Geometric dissection proof of (a + b)² = a² + 2ab + b²',
        stats: [['a²', D.fmt(a2, 1)], ['2ab', D.fmt(2 * ab, 1)], ['b²', D.fmt(b2, 1)], ['(a+b)²', D.fmt(tot, 1)]],
        steps: [
          'Slice a square of side <code>(a + b)</code> into 4 rectangles.',
          'Add areas: <code>a²</code> + <code>ab</code> + <code>ab</code> + <code>b²</code> = <code>a² + 2ab + b²</code>.'
        ]
      };
    },
    draw: function (ctx, w, h, s, t, _, pal, D) {
      D.dotGrid(ctx, w, h, 24, pal.grid);
      var size = Math.min(w - 160, h - 105, 290);
      var ox = w / 2 - size / 2, oy = h / 2 - size / 2 + 4;
      var sa = (s.a / (s.a + s.b)) * size, sb = size - sa;
      var box = function (x, y, bw, bh, c, lbl) {
        ctx.fillStyle = D.alpha(c, 0.28); ctx.fillRect(x, y, bw, bh);
        ctx.strokeStyle = c; ctx.lineWidth = 2.2; ctx.strokeRect(x, y, bw, bh);
        D.text(ctx, lbl, x + bw / 2, y + bh / 2, c, '700 13.5px "JetBrains Mono", monospace');
      };
      box(ox, oy, sa, sa, pal.accent, 'a²=' + D.fmt(s.a * s.a, 1));
      box(ox + sa, oy, sb, sa, pal.amber, 'ab=' + D.fmt(s.a * s.b, 1));
      box(ox, oy + sa, sa, sb, pal.amber, 'ab=' + D.fmt(s.a * s.b, 1));
      box(ox + sa, oy + sa, sb, sb, pal.accent2, 'b²=' + D.fmt(s.b * s.b, 1));
      D.text(ctx, 'a=' + s.a, ox + sa / 2, oy - 16, pal.accent, '700 12.5px "JetBrains Mono", monospace');
      D.text(ctx, 'b=' + s.b, ox + sa + sb / 2, oy - 16, pal.accent2, '700 12.5px "JetBrains Mono", monospace');
    }
  });
})();
