/* ==========================================================================
   lab2d-angles.js — 11 Angle, Polygon Sum, Exterior Angle & Circle Theorem Labs
   angle, gons, trianglesum, quadsum, pentagonsum, hexagonsum,
   exttri, extquad, extpentagon, exthexagon, circletheorems
   ========================================================================== */
(function () {
  var L = window.Lab2D;
  var D = L.D;

  /* 1. INTERACTIVE ANGLE & PROTRACTOR */
  function angleType(d) {
    if (d === 0) return 'Zero';
    if (d < 90) return 'Acute';
    if (d === 90) return 'Right';
    if (d < 180) return 'Obtuse';
    if (d === 180) return 'Straight';
    if (d < 360) return 'Reflex';
    return 'Full Turn';
  }
  L.register('angle', {
    duration: 2.2,
    hint: 'Drag on canvas to rotate ray',
    controls: [
      { id: 'deg', label: 'Angle (θ)', type: 'range', min: 0, max: 360, step: 1, value: 60, unit: '°' }
    ],
    presets: [
      { label: '45° Acute', values: { deg: 45 } },
      { label: '90° Right', values: { deg: 90 } },
      { label: '135° Obtuse', values: { deg: 135 } },
      { label: '180° Straight', values: { deg: 180 } },
      { label: '240° Reflex', values: { deg: 240 } }
    ],
    onPointer: function (ev, pt, w, h, s, setVal) {
      if (ev !== 'down' && ev !== 'move') return;
      var cx = w / 2, cy = h * 0.6;
      var a = -Math.atan2(pt.y - cy, pt.x - cx);
      if (a < 0) a += Math.PI * 2;
      setVal('deg', Math.round((a * 180) / Math.PI), false);
    },
    info: function (s) {
      var rad = s.deg * Math.PI / 180;
      return {
        formula: 'θ = ' + s.deg + '°  (' + angleType(s.deg) + ')  =  ' + D.fmt(rad, 3) + ' rad',
        sub: 'Live protractor classifying acute, right, obtuse, straight & reflex angles',
        stats: [['Type', angleType(s.deg)], ['Radians', D.fmt(rad, 3)], ['Complement', s.deg <= 90 ? (90 - s.deg) + '°' : '—'], ['Supplement', s.deg <= 180 ? (180 - s.deg) + '°' : '—']],
        steps: [
          'Keep the base ray fixed along <code>0°</code> and sweep the moving ray counter-clockwise.',
          'At <code>' + s.deg + '°</code>, this angle is classified as <strong>' + angleType(s.deg) + '</strong>.',
          'Radian conversion: <code>' + s.deg + ' × π/180 = ' + D.fmt(rad, 3) + ' rad</code>.'
        ]
      };
    },
    draw: function (ctx, w, h, s, t, _, pal, D) {
      D.dotGrid(ctx, w, h, 24, pal.grid);
      var cx = w / 2, cy = h * 0.6;
      var r = Math.min(w * 0.36, h * 0.44);
      var curDeg = s.deg * D.easeOut(t);
      var rad = -curDeg * Math.PI / 180;

      // Protractor arc
      ctx.beginPath(); ctx.arc(cx, cy, r, Math.PI, 0, false);
      ctx.fillStyle = D.alpha(pal.accent, 0.06); ctx.fill();
      ctx.strokeStyle = pal.border; ctx.lineWidth = 1.6; ctx.stroke();
      for (var d = 0; d <= 180; d += 10) {
        var a = -d * Math.PI / 180;
        var maj = d % 30 === 0;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * (r - (maj ? 12 : 6)), cy + Math.sin(a) * (r - (maj ? 12 : 6)));
        ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
        ctx.strokeStyle = maj ? pal.axis : pal.border; ctx.lineWidth = maj ? 1.8 : 1; ctx.stroke();
        if (maj) D.text(ctx, d + '°', cx + Math.cos(a) * (r + 17), cy + Math.sin(a) * (r + 17), pal.muted, '500 10.5px "JetBrains Mono", monospace');
      }

      // Sweep fill
      ctx.beginPath(); ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, r * 0.56, 0, rad, true);
      ctx.closePath();
      ctx.fillStyle = D.alpha(pal.accent, 0.22); ctx.fill();
      ctx.beginPath(); ctx.arc(cx, cy, r * 0.56, 0, rad, true);
      ctx.strokeStyle = pal.accent; ctx.lineWidth = 2.4; ctx.stroke();

      if (Math.round(curDeg) === 90) D.rightAngle(ctx, cx, cy, 0, -Math.PI / 2, 18, pal.amber);

      // Rays
      D.arrow(ctx, cx, cy, cx + r * 1.05, cy, pal.axis, 3, 10);
      D.arrow(ctx, cx, cy, cx + Math.cos(rad) * r * 1.05, cy + Math.sin(rad) * r * 1.05, pal.accent, 3.2, 10);
      D.dot(ctx, cx, cy, 6.5, pal.amber, pal.card, 2);
      D.pillLabel(ctx, Math.round(curDeg) + '° · ' + angleType(Math.round(curDeg)), cx, h - 30, D.alpha(pal.accent, 0.14), pal.accent, D.alpha(pal.accent, 0.45));
    }
  });

  /* 2. 2D POLYGONS GALLERY (GONS) */
  var GON_NAMES = { 3: 'Triangle', 4: 'Quadrilateral', 5: 'Pentagon', 6: 'Hexagon', 7: 'Heptagon', 8: 'Octagon', 9: 'Nonagon', 10: 'Decagon', 11: 'Hendecagon', 12: 'Dodecagon' };
  L.register('gons', {
    duration: 2.6,
    controls: [
      { id: 'n', label: 'Number of Sides (n)', type: 'range', min: 3, max: 12, step: 1, value: 6 }
    ],
    presets: [
      { label: 'Triangle (3)', values: { n: 3 } },
      { label: 'Pentagon (5)', values: { n: 5 } },
      { label: 'Hexagon (6)', values: { n: 6 } },
      { label: 'Octagon (8)', values: { n: 8 } }
    ],
    info: function (s) {
      var sum = (s.n - 2) * 180;
      var each = sum / s.n;
      var ext = 360 / s.n;
      return {
        formula: (GON_NAMES[s.n] || s.n + '-gon') + '  ·  Sum = (' + s.n + '−2)×180° = ' + sum + '°',
        sub: 'Regular ' + s.n + '-sided polygon with diagonals & angle breakdown',
        stats: [['Sides', s.n], ['Interior Angle', D.fmt(each, 1) + '°'], ['Exterior Angle', D.fmt(ext, 1) + '°'], ['Diagonals', (s.n * (s.n - 3)) / 2]],
        steps: [
          'Pick one vertex and draw <code>' + (s.n - 3) + '</code> diagonal(s) to split the polygon into <code>' + (s.n - 2) + '</code> triangles.',
          'Interior sum = <code>(' + s.n + ' − 2) × 180° = ' + sum + '°</code>.',
          'Each regular interior angle = <code>' + sum + '° ÷ ' + s.n + ' = ' + D.fmt(each, 1) + '°</code>.'
        ]
      };
    },
    draw: function (ctx, w, h, s, t, _, pal, D) {
      D.dotGrid(ctx, w, h, 24, pal.grid);
      var cx = w / 2, cy = h / 2 - 4, r = Math.min(w, h) * 0.36;
      var pts = D.polyVerts(cx, cy, r, s.n);
      var p = D.easeOut(t);
      // Triangulation fan from vertex 0
      for (var i = 1; i < s.n - 1; i++) {
        var tp = D.clamp(p * (s.n - 2) - (i - 1), 0, 1);
        if (tp <= 0) continue;
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        ctx.lineTo(pts[i].x, pts[i].y);
        ctx.lineTo(pts[i + 1].x, pts[i + 1].y);
        ctx.closePath();
        ctx.fillStyle = D.alpha(i % 2 ? pal.accent : pal.accent2, 0.16 * tp); ctx.fill();
        ctx.strokeStyle = D.alpha(pal.amber, 0.55); ctx.setLineDash([5, 4]); ctx.lineWidth = 1.6; ctx.stroke(); ctx.setLineDash([]);
      }
      ctx.beginPath();
      pts.forEach(function (pt, i) { if (i === 0) ctx.moveTo(pt.x, pt.y); else ctx.lineTo(pt.x, pt.y); });
      ctx.closePath();
      ctx.strokeStyle = pal.accent; ctx.lineWidth = 2.8; ctx.stroke();
      pts.forEach(function (pt, i) { D.dot(ctx, pt.x, pt.y, i === 0 ? 6.5 : 5, i === 0 ? pal.amber : pal.accent, pal.card, 2); });
      D.pillLabel(ctx, (GON_NAMES[s.n] || s.n + '-gon') + ' · ' + (s.n - 2) + ' triangles = ' + ((s.n - 2) * 180) + '°', cx, h - 28, D.alpha(pal.accent, 0.14), pal.accent, D.alpha(pal.accent, 0.45));
    }
  });

  /* 3-6. INTERIOR ANGLE SUM PROOFS (Triangle 180°, Quad 360°, Pentagon 540°, Hexagon 720°) */
  function registerInteriorSum(id, n, name, colorsPick) {
    L.register(id, {
      duration: 3.4,
      controls: [
        { id: 'skew', label: 'Shape Distortion', type: 'range', min: -35, max: 35, step: 1, value: 0, unit: '%' }
      ],
      presets: [
        { label: 'Regular', values: { skew: 0 } },
        { label: 'Skewed Left', values: { skew: -26 } },
        { label: 'Skewed Right', values: { skew: 26 } }
      ],
      info: function (s) {
        var total = (n - 2) * 180;
        var each = total / n;
        return {
          formula: 'Σ interior angles = (' + n + ' − 2) × 180° = ' + total + '°',
          sub: 'Triangulate into ' + (n - 2) + ' triangle(s) & tear all ' + n + ' corners together!',
          stats: [['Polygon', name], ['Triangles', n - 2], ['Angle Sum', total + '°'], ['Regular Each', D.fmt(each, 1) + '°']],
          steps: [
            'Even when you skew the ' + name.toLowerCase() + ', the total interior angle sum NEVER changes.',
            'Split from vertex A into <code>' + (n - 2) + '</code> triangles.',
            n === 3 ? 'Slide all 3 corner wedges together to form a flat <strong>180° straight line</strong>!' : 'Sum = <code>' + (n - 2) + ' × 180° = ' + total + '°</code> (<code>' + (total / 360) + '</code> full circle' + (total > 360 ? 's' : '') + ').'
          ]
        };
      },
      draw: function (ctx, w, h, s, t, _, pal, D) {
        D.dotGrid(ctx, w, h, 24, pal.grid);
        var cx = w / 2, cy = h * 0.45, r = Math.min(w, h) * 0.34;
        var base = D.polyVerts(cx, cy, r, n, n === 4 ? -Math.PI / 4 : -Math.PI / 2);
        var sk = s.skew / 100;
        var pts = base.map(function (pt, i) {
          var dx = (i === 0 ? sk * 42 : (i === 1 ? -sk * 24 : sk * 18 * (i % 2 ? -1 : 1)));
          var dy = (i === 0 ? Math.abs(sk) * 18 : (i % 2 ? sk * 22 : -sk * 12));
          return { x: pt.x + dx, y: pt.y + dy };
        });

        var pSplit = D.easeOut(t / 0.45);
        var pGather = D.easeInOut((t - 0.5) / 0.45);
        var colors = [pal.accent, pal.amber, pal.accent2, pal.rose, pal.violet, pal.green];

        // Triangulation fan
        for (var i = 1; i < n - 1; i++) {
          ctx.beginPath();
          ctx.moveTo(pts[0].x, pts[0].y); ctx.lineTo(pts[i].x, pts[i].y); ctx.lineTo(pts[i + 1].x, pts[i + 1].y);
          ctx.closePath();
          ctx.fillStyle = D.alpha(colors[i % colors.length], 0.14 * pSplit); ctx.fill();
          ctx.strokeStyle = D.alpha(pal.amber, 0.55 * pSplit); ctx.setLineDash([5, 4]); ctx.lineWidth = 1.6; ctx.stroke(); ctx.setLineDash([]);
        }
        // Outline
        ctx.beginPath();
        pts.forEach(function (pt, i) { if (i === 0) ctx.moveTo(pt.x, pt.y); else ctx.lineTo(pt.x, pt.y); });
        ctx.closePath();
        ctx.strokeStyle = pal.ink; ctx.lineWidth = 2.6; ctx.stroke();

        // Corner angle wedges
        var gx = cx, gy = h * 0.85;
        var running = -Math.PI;
        var tot = (n - 2) * 180;
        var angleSumDeg = 0;
        for (var v = 0; v < n; v++) {
          var prev = pts[(v - 1 + n) % n];
          var curr = pts[v];
          var next = pts[(v + 1) % n];
          var a1 = Math.atan2(prev.y - curr.y, prev.x - curr.x);
          var a2 = Math.atan2(next.y - curr.y, next.x - curr.x);
          var diff = a2 - a1;
          while (diff < 0) diff += Math.PI * 2;
          if (diff > Math.PI) { var tmp = a1; a1 = a2; a2 = tmp; diff = Math.PI * 2 - diff; }
          var deg = diff * 180 / Math.PI;
          angleSumDeg += deg;
          var wr = 26;
          var col = colors[v % colors.length];
          ctx.beginPath(); ctx.moveTo(curr.x, curr.y); ctx.arc(curr.x, curr.y, wr, a1, a1 + diff); ctx.closePath();
          ctx.fillStyle = D.alpha(col, 0.34); ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 1.8; ctx.stroke();
          var mid = a1 + diff / 2;
          D.text(ctx, Math.round(deg) + '°', curr.x + Math.cos(mid) * (wr + 16), curr.y + Math.sin(mid) * (wr + 16), col, '700 11px "JetBrains Mono", monospace');

          // Gather strip along bottom showing straight/circle sum
          if (pGather > 0) {
            var wedgeR = Math.min(34, h * 0.09);
            if (n === 3) {
              ctx.beginPath(); ctx.moveTo(gx, gy);
              ctx.arc(gx, gy, wedgeR, running, running + diff * pGather); ctx.closePath();
              ctx.fillStyle = D.alpha(col, 0.55); ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 1.5; ctx.stroke();
              running += diff;
            }
          }
          D.dot(ctx, curr.x, curr.y, 4.5, col, pal.card, 1.5);
        }
        D.pillLabel(ctx, (n - 2) + ' × 180° = ' + Math.round(angleSumDeg) + '°', cx, h * 0.89, D.alpha(pal.accent, 0.14), pal.accent, D.alpha(pal.accent, 0.45));
      }
    });
  }
  registerInteriorSum('trianglesum', 3, 'Triangle');
  registerInteriorSum('quadsum', 4, 'Quadrilateral');
  registerInteriorSum('pentagonsum', 5, 'Pentagon');
  registerInteriorSum('hexagonsum', 6, 'Hexagon');

  /* 7-10. EXTERIOR ANGLE SUM (ALWAYS 360°) */
  function registerExteriorSum(id, n, name) {
    L.register(id, {
      duration: 3.8,
      controls: [
        { id: 'size', label: 'Shrink Polygon → Point', type: 'range', min: 0, max: 100, step: 1, value: 0, unit: '%' }
      ],
      presets: [
        { label: 'Full Size', values: { size: 0 } },
        { label: 'Mid Shrink', values: { size: 55 } },
        { label: 'Meet at 360°!', values: { size: 96 } }
      ],
      info: function (s) {
        var ext = 360 / n;
        return {
          formula: n + ' × ' + D.fmt(ext, 1) + '° = 360°  (always!)',
          sub: 'Slide "Shrink Polygon" to merge all exterior turns into one full circle',
          stats: [['Polygon', name], ['Exterior Angle', D.fmt(ext, 1) + '°'], ['Interior Angle', D.fmt(180 - ext, 1) + '°'], ['Total Turn', '360°']],
          steps: [
            'Extend every side straight out past each corner.',
            'As you walk around the ' + name.toLowerCase() + ', you turn by <code>' + D.fmt(ext, 1) + '°</code> at each corner.',
            'Slide <strong>Shrink Polygon</strong> to 100% — all <code>' + n + '</code> colored wedges snap into a perfect <strong>360° circle</strong>!'
          ]
        };
      },
      draw: function (ctx, w, h, s, t, _, pal, D) {
        D.dotGrid(ctx, w, h, 24, pal.grid);
        var cx = w / 2, cy = h / 2, maxR = Math.min(w, h) * 0.28;
        var shrink = s.size > 0 ? s.size / 100 : D.easeInOut(Math.max(0, (t - 0.35) / 0.55)) * 0.85;
        var r = Math.max(4, maxR * (1 - shrink));
        var pts = D.polyVerts(cx, cy, r, n, -Math.PI / 2);
        var extLen = 78;
        var colors = [pal.accent, pal.amber, pal.accent2, pal.rose, pal.violet, pal.green];

        ctx.beginPath();
        pts.forEach(function (pt, i) { if (i === 0) ctx.moveTo(pt.x, pt.y); else ctx.lineTo(pt.x, pt.y); });
        ctx.closePath();
        ctx.fillStyle = D.alpha(pal.accent, 0.12); ctx.fill();
        ctx.strokeStyle = pal.ink; ctx.lineWidth = 2.4; ctx.stroke();

        for (var i = 0; i < n; i++) {
          var prev = pts[(i - 1 + n) % n];
          var curr = pts[i];
          var next = pts[(i + 1) % n];
          var dirIn = Math.atan2(curr.y - prev.y, curr.x - prev.x);
          var dirOut = Math.atan2(next.y - curr.y, next.x - curr.x);
          var col = colors[i % colors.length];
          // Extended ray
          D.arrow(ctx, curr.x, curr.y, curr.x + Math.cos(dirIn) * extLen, curr.y + Math.sin(dirIn) * extLen, col, 2, 7);
          var diff = dirOut - dirIn;
          while (diff < 0) diff += Math.PI * 2;
          if (diff > Math.PI) diff -= Math.PI * 2;
          var wr = 34 + shrink * 28;
          ctx.beginPath(); ctx.moveTo(curr.x, curr.y);
          ctx.arc(curr.x, curr.y, wr, dirIn, dirIn + diff, diff < 0);
          ctx.closePath();
          ctx.fillStyle = D.alpha(col, 0.36); ctx.fill();
          ctx.strokeStyle = col; ctx.lineWidth = 1.8; ctx.stroke();
          var mid = dirIn + diff / 2;
          D.text(ctx, D.fmt(360 / n, 0) + '°', curr.x + Math.cos(mid) * (wr + 16), curr.y + Math.sin(mid) * (wr + 16), col, '700 11.5px "JetBrains Mono", monospace');
        }
        D.pillLabel(ctx, 'Exterior Turn Sum = 360°', cx, h - 28, D.alpha(pal.amber, 0.16), pal.amber, pal.amber);
      }
    });
  }
  registerExteriorSum('exttri', 3, 'Triangle');
  registerExteriorSum('extquad', 4, 'Quadrilateral');
  registerExteriorSum('extpentagon', 5, 'Pentagon');
  registerExteriorSum('exthexagon', 6, 'Hexagon');

  /* 11. CIRCLE THEOREMS */
  L.register('circletheorems', {
    continuous: false,
    autoPlay: true,
    duration: 2.2,
    hint: 'Move angle slider to drag P around circle',
    controls: [
      { id: 'thm', label: 'Theorem', type: 'seg', value: 'center', options: [{ v: 'center', label: 'Center = 2×' }, { v: 'thales', label: 'Semicircle 90°' }, { v: 'samearc', label: 'Same Arc' }] },
      { id: 'pos', label: 'Point P Position', type: 'range', min: -140, max: -20, step: 1, value: -75, unit: '°' }
    ],
    presets: [
      { label: 'Center = 2×', values: { thm: 'center', pos: -75 } },
      { label: 'Thales 90°', values: { thm: 'thales', pos: -60 } },
      { label: 'Same Segment', values: { thm: 'samearc', pos: -50 } }
    ],
    info: function (s) {
      if (s.thm === 'thales') {
        return {
          formula: '∠APB = 90°  (for any P on the semicircle!)',
          sub: 'Thales’ Theorem: an angle subtended by a diameter is always right',
          stats: [['Chord AB', 'Diameter (180°)'], ['Inscribed ∠P', '90°'], ['Triangle', 'Right-Angled'], ['Rule', '180° ÷ 2 = 90°']],
          steps: [
            'Points <code>A</code> and <code>B</code> sit at opposite ends of a diameter.',
            'Drag <strong>Point P</strong> anywhere along the top arc — <code>∠APB</code> stays locked at <strong>90°</strong>!'
          ]
        };
      }
      if (s.thm === 'samearc') {
        return {
          formula: '∠APB = ∠AQB  (angles in the same segment are equal)',
          sub: 'Both P and Q stand on the same chord AB',
          stats: [['∠APB', '50°'], ['∠AQB', '50°'], ['Center ∠AOB', '100°'], ['Chord', 'Shared AB']],
          steps: [
            'Pick two points <code>P</code> and <code>Q</code> on the major arc above chord <code>AB</code>.',
            'No matter where <code>P</code> slides, <code>∠APB</code> stays equal to <code>∠AQB</code>.'
          ]
        };
      }
      return {
        formula: '∠AOB = 2 × ∠APB',
        sub: 'Angle at the center is ALWAYS twice the angle at the circumference',
        stats: [['Center ∠AOB', '120°'], ['Edge ∠APB', '60°'], ['Ratio', '2 : 1'], ['Arc', 'Minor AB']],
        steps: [
          'Fix points <code>A</code> and <code>B</code> on the circle so the center angle is <code>120°</code>.',
          'Move <code>P</code> anywhere on the upper arc — <code>∠APB</code> stays locked at <code>60°</code>!'
        ]
      };
    },
    draw: function (ctx, w, h, s, t, _, pal, D) {
      D.dotGrid(ctx, w, h, 24, pal.grid);
      var cx = w / 2, cy = h / 2 + 4, r = Math.min(w, h) * 0.37;
      var aA = s.thm === 'thales' ? Math.PI : Math.PI * 0.83;
      var aB = s.thm === 'thales' ? 0 : Math.PI * 0.17;
      var A = { x: cx + Math.cos(aA) * r, y: cy + Math.sin(aA) * r };
      var B = { x: cx + Math.cos(aB) * r, y: cy + Math.sin(aB) * r };
      var aP = (s.pos * Math.PI) / 180;
      var P = { x: cx + Math.cos(aP) * r, y: cy + Math.sin(aP) * r };

      // Circle
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = D.alpha(pal.accent, 0.05); ctx.fill();
      ctx.strokeStyle = pal.axis; ctx.lineWidth = 2.2; ctx.stroke();

      // Chord / diameter
      ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(B.x, B.y);
      ctx.strokeStyle = pal.ink; ctx.lineWidth = 2.2; ctx.stroke();

      if (s.thm === 'center') {
        ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(cx, cy); ctx.lineTo(B.x, B.y);
        ctx.strokeStyle = pal.amber; ctx.lineWidth = 2.4; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, 34, aB, aA, false); ctx.closePath();
        ctx.fillStyle = D.alpha(pal.amber, 0.25); ctx.fill();
        D.text(ctx, '120°', cx, cy + 44, pal.amber, '700 13px "JetBrains Mono", monospace');
      }
      if (s.thm === 'samearc') {
        var Q = { x: cx + Math.cos(-2.15) * r, y: cy + Math.sin(-2.15) * r };
        ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(Q.x, Q.y); ctx.lineTo(B.x, B.y);
        ctx.strokeStyle = pal.accent2; ctx.lineWidth = 2.2; ctx.stroke();
        D.dot(ctx, Q.x, Q.y, 6.5, pal.accent2, pal.card, 2);
        D.text(ctx, 'Q (≈60°)', Q.x - 16, Q.y - 18, pal.accent2, '700 12px "JetBrains Mono", monospace');
      }

      ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(P.x, P.y); ctx.lineTo(B.x, B.y);
      ctx.strokeStyle = pal.accent; ctx.lineWidth = 2.8; ctx.stroke();

      if (s.thm === 'thales') {
        D.rightAngle(ctx, P.x, P.y, Math.atan2(A.y - P.y, A.x - P.x), Math.atan2(B.y - P.y, B.x - P.x), 15, pal.rose);
      }

      D.dot(ctx, cx, cy, 5, pal.amber, pal.card, 1.5);
      D.dot(ctx, A.x, A.y, 6.5, pal.ink, pal.card, 2);
      D.dot(ctx, B.x, B.y, 6.5, pal.ink, pal.card, 2);
      D.dot(ctx, P.x, P.y, 7.5, pal.accent, pal.card, 2);
      D.text(ctx, 'O', cx, cy - 14, pal.muted, '700 12px "JetBrains Mono", monospace');
      D.text(ctx, 'A', A.x - 16, A.y + 4, pal.ink, '700 13px "JetBrains Mono", monospace');
      D.text(ctx, 'B', B.x + 16, B.y + 4, pal.ink, '700 13px "JetBrains Mono", monospace');
      var angleDeg = s.thm === 'thales' ? 90 : 60;
      D.pillLabel(ctx, 'P · ∠APB = ' + angleDeg + '°', P.x, P.y - 24, D.alpha(pal.accent, 0.16), pal.accent, pal.accent);
    }
  });
})();
