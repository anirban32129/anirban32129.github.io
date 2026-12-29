/* ==========================================================================
   lab2d-arith.js — 11 Arithmetic & Number Line Interactive 2D Canvas Labs
   add, subtract, multiply, divide, factors, multiples, hcf, lcm,
   natline, wholeline, intline
   ========================================================================== */
(function () {
  var L = window.Lab2D;
  var D = L.D;

  function drawNumberLine(ctx, x0, x1, y, minV, maxV, pal, D, accent) {
    D.arrow(ctx, x0 - 10, y, x1 + 14, y, pal.axis, 2.2, 8);
    if (minV < 0) D.arrow(ctx, x0 + 6, y, x0 - 16, y, pal.axis, 2.2, 8);
    var span = Math.max(1, maxV - minV);
    var stepPx = (x1 - x0) / span;
    var every = span > 28 ? 5 : (span > 16 ? 2 : 1);
    for (var v = minV; v <= maxV; v++) {
      var px = x0 + (v - minV) * stepPx;
      var major = (v === 0) || (v % every === 0);
      ctx.beginPath();
      ctx.moveTo(px, y - (v === 0 ? 11 : (major ? 7 : 4)));
      ctx.lineTo(px, y + (v === 0 ? 11 : (major ? 7 : 4)));
      ctx.strokeStyle = v === 0 ? (accent || pal.accent) : pal.axis;
      ctx.lineWidth = v === 0 ? 2.6 : 1.5;
      ctx.stroke();
      if (major) {
        D.text(ctx, String(v), px, y + 22, v === 0 ? (accent || pal.accent) : pal.muted,
          (v === 0 ? '700 ' : '500 ') + '11.5px "JetBrains Mono", monospace');
      }
    }
    return function (v) { return x0 + (v - minV) * stepPx; };
  }

  function drawHop(ctx, xA, xB, y, h, color, p, labelText, D) {
    if (p <= 0) return;
    var t = D.clamp(p, 0, 1);
    var mx = (xA + xB) / 2;
    var cy = y - h * 2;
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    var steps = 28;
    for (var i = 0; i <= Math.ceil(steps * t); i++) {
      var u = Math.min(t, i / steps);
      var qx = (1 - u) * (1 - u) * xA + 2 * (1 - u) * u * mx + u * u * xB;
      var qy = (1 - u) * (1 - u) * y + 2 * (1 - u) * u * cy + u * u * y;
      if (i === 0) ctx.moveTo(qx, qy); else ctx.lineTo(qx, qy);
    }
    ctx.stroke();
    var endX = (1 - t) * (1 - t) * xA + 2 * (1 - t) * t * mx + t * t * xB;
    var endY = (1 - t) * (1 - t) * y + 2 * (1 - t) * t * cy + t * t * y;
    D.dot(ctx, endX, endY, 4.5, color);
    if (labelText && t > 0.35) {
      ctx.globalAlpha = D.clamp((t - 0.35) / 0.35, 0, 1);
      D.text(ctx, labelText, mx, y - h - 10, color, '700 12px "JetBrains Mono", monospace');
    }
    ctx.restore();
  }

  /* 1. ADDITION */
  L.register('add', {
    duration: 3.2,
    controls: [
      { id: 'a', label: 'First Number (a)', type: 'range', min: 1, max: 12, step: 1, value: 5 },
      { id: 'b', label: 'Second Number (b)', type: 'range', min: 1, max: 12, step: 1, value: 4 }
    ],
    presets: [
      { label: '5 + 4', values: { a: 5, b: 4 } },
      { label: '7 + 8', values: { a: 7, b: 8 } },
      { label: '10 + 6', values: { a: 10, b: 6 } }
    ],
    info: function (s) {
      var sum = s.a + s.b;
      return {
        formula: s.a + ' + ' + s.b + ' = ' + sum,
        sub: 'Combining two groups & hopping forward on the number line',
        stats: [['Group A', s.a], ['Group B', s.b], ['Sum (A + B)', sum], ['Commutative', s.b + ' + ' + s.a + ' = ' + sum]],
        steps: [
          'Start with <code>' + s.a + '</code> tiles in the first group.',
          'Slide <code>' + s.b + '</code> more tiles in to join them.',
          'On the number line, jump forward from <code>' + s.a + '</code> by <code>+' + s.b + '</code> to land on <code>' + sum + '</code>.'
        ]
      };
    },
    draw: function (ctx, w, h, s, t, _, pal, D) {
      D.dotGrid(ctx, w, h, 24, pal.grid);
      var p1 = D.easeOut(t / 0.45);
      var p2 = D.easeInOut((t - 0.35) / 0.45);
      var p3 = D.easeOut((t - 0.65) / 0.35);
      var r = Math.min(18, (w - 110) / Math.max(12, s.a + s.b + 4) * 0.44);
      var gap = r * 2.55;
      var totalW = (s.a + s.b - 1) * gap;
      var baseY = h * 0.36;
      var startX = w / 2 - totalW / 2;

      D.text(ctx, 'Group A (' + s.a + ')', startX + ((s.a - 1) * gap) / 2, baseY - r - 28, pal.accent, '600 12.5px "Plus Jakarta Sans", sans-serif');
      for (var i = 0; i < s.a; i++) {
        var drop = (1 - D.clamp(p1 * 1.4 - i * 0.05, 0, 1)) * 28;
        D.dot(ctx, startX + i * gap, baseY - drop, r, pal.accent, pal.card, 2);
      }
      var slideOff = (1 - p2) * 58;
      var bCenter = startX + (s.a + (s.b - 1) / 2) * gap + slideOff;
      D.text(ctx, 'Group B (+' + s.b + ')', bCenter, baseY - r - 28, pal.amber, '600 12.5px "Plus Jakarta Sans", sans-serif');
      for (var j = 0; j < s.b; j++) {
        D.dot(ctx, startX + (s.a + j) * gap + slideOff, baseY, r, pal.amber, pal.card, 2);
      }
      if (p3 > 0) {
        ctx.save(); ctx.globalAlpha = p3;
        D.roundRect(ctx, startX - r - 10, baseY - r - 10, totalW + r * 2 + 20, r * 2 + 20, r + 10);
        ctx.strokeStyle = D.alpha(pal.accent2, 0.55);
        ctx.setLineDash([6, 4]); ctx.lineWidth = 2; ctx.stroke();
        D.pillLabel(ctx, 'Total = ' + (s.a + s.b), w / 2, baseY + r + 26, D.alpha(pal.accent2, 0.14), pal.accent2, D.alpha(pal.accent2, 0.4));
        ctx.restore();
      }

      var maxV = Math.max(12, s.a + s.b + 2);
      var mapX = drawNumberLine(ctx, 48, w - 48, h * 0.78, 0, maxV, pal, D);
      drawHop(ctx, mapX(0), mapX(s.a), h * 0.78, 42, pal.accent, p1, '+' + s.a, D);
      drawHop(ctx, mapX(s.a), mapX(s.a + s.b), h * 0.78, 52, pal.amber, p2, '+' + s.b, D);
      if (p3 > 0) D.dot(ctx, mapX(s.a + s.b), h * 0.78, 7 * p3 + 2, pal.accent2, pal.card, 2);
    }
  });

  /* 2. SUBTRACTION */
  L.register('subtract', {
    duration: 3.2,
    controls: [
      { id: 'a', label: 'Start Value (a)', type: 'range', min: 2, max: 16, step: 1, value: 11 },
      { id: 'b', label: 'Take Away (b)', type: 'range', min: 1, max: 14, step: 1, value: 4 }
    ],
    presets: [
      { label: '11 − 4', values: { a: 11, b: 4 } },
      { label: '10 − 7', values: { a: 10, b: 7 } },
      { label: '6 − 9', values: { a: 6, b: 9 } }
    ],
    info: function (s) {
      var diff = s.a - s.b;
      return {
        formula: s.a + ' − ' + s.b + ' = ' + diff,
        sub: diff >= 0 ? 'Taking away tiles and stepping left on the number line' : 'Stepping below zero into negative integers!',
        stats: [['Start', s.a], ['Remove', s.b], ['Difference', diff], ['Check', diff + ' + ' + s.b + ' = ' + s.a]],
        steps: [
          'Begin with <code>' + s.a + '</code> markers on the board.',
          'Cross out and fade away <code>' + Math.min(s.a, s.b) + '</code> markers' + (s.b > s.a ? ' (and borrow <code>' + (s.b - s.a) + '</code> below zero)' : '') + '.',
          'Step left <code>−' + s.b + '</code> units on the number line to reach <code>' + diff + '</code>.'
        ]
      };
    },
    draw: function (ctx, w, h, s, t, _, pal, D) {
      D.dotGrid(ctx, w, h, 24, pal.grid);
      var diff = s.a - s.b;
      var p1 = D.easeOut(t / 0.4);
      var p2 = D.easeInOut((t - 0.35) / 0.5);
      var r = Math.min(18, (w - 110) / Math.max(10, s.a + 2) * 0.42);
      var gap = r * 2.5;
      var startX = w / 2 - ((s.a - 1) * gap) / 2;
      var baseY = h * 0.34;
      var keep = Math.max(0, s.a - s.b);

      for (var i = 0; i < s.a; i++) {
        var removed = i >= keep;
        ctx.save();
        var lift = removed ? p2 * 34 : 0;
        ctx.globalAlpha = removed ? (1 - p2 * 0.72) : 1;
        D.dot(ctx, startX + i * gap, baseY - lift, r, removed ? pal.rose : pal.accent, pal.card, 2);
        if (removed && p2 > 0.2) {
          ctx.strokeStyle = pal.rose; ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.moveTo(startX + i * gap - r * 0.65, baseY - lift - r * 0.65);
          ctx.lineTo(startX + i * gap + r * 0.65, baseY - lift + r * 0.65);
          ctx.stroke();
        }
        ctx.restore();
      }
      D.pillLabel(ctx, diff >= 0 ? ('Remaining = ' + diff) : ('Deficit = ' + diff + ' (below 0)'), w / 2, baseY + r + 32,
        D.alpha(diff >= 0 ? pal.accent : pal.rose, 0.14), diff >= 0 ? pal.accent : pal.rose, D.alpha(diff >= 0 ? pal.accent : pal.rose, 0.4));

      var minV = Math.min(0, diff - 1);
      var maxV = Math.max(10, s.a + 2);
      var mapX = drawNumberLine(ctx, 48, w - 48, h * 0.77, minV, maxV, pal, D);
      drawHop(ctx, mapX(0), mapX(s.a), h * 0.77, 42, pal.accent, p1, String(s.a), D);
      drawHop(ctx, mapX(s.a), mapX(diff), h * 0.77, 56, pal.rose, p2, '−' + s.b, D);
      if (p2 > 0.9) D.dot(ctx, mapX(diff), h * 0.77, 7, pal.accent2, pal.card, 2);
    }
  });

  /* 3. MULTIPLICATION */
  L.register('multiply', {
    duration: 3.4,
    controls: [
      { id: 'a', label: 'Rows (a)', type: 'range', min: 1, max: 10, step: 1, value: 4 },
      { id: 'b', label: 'Columns (b)', type: 'range', min: 1, max: 12, step: 1, value: 6 }
    ],
    presets: [
      { label: '4 × 6', values: { a: 4, b: 6 } },
      { label: '7 × 8', values: { a: 7, b: 8 } },
      { label: '3 × 9', values: { a: 3, b: 9 } }
    ],
    info: function (s) {
      var prod = s.a * s.b;
      var rep = Array(s.a).fill(s.b).join(' + ');
      return {
        formula: s.a + ' × ' + s.b + ' = ' + prod,
        sub: 'Array grid of rows × columns = repeated addition',
        stats: [['Rows', s.a], ['Columns', s.b], ['Product', prod], ['Skip Step', 'by ' + s.b]],
        steps: [
          'Build <code>' + s.a + '</code> equal rows with <code>' + s.b + '</code> tiles in each row.',
          'Repeated addition: <code>' + rep + ' = ' + prod + '</code>.',
          'Rotating the grid shows the commutative law: <code>' + s.b + ' × ' + s.a + ' = ' + prod + '</code>.'
        ]
      };
    },
    draw: function (ctx, w, h, s, t, _, pal, D) {
      D.dotGrid(ctx, w, h, 24, pal.grid);
      var maxW = w - 160, maxH = h - 125;
      var cell = Math.min(44, maxW / s.b, maxH / s.a);
      var gw = cell * s.b, gh = cell * s.a;
      var ox = w / 2 - gw / 2 + 12, oy = h / 2 - gh / 2 + 4;
      var total = s.a * s.b;
      var shown = Math.ceil(D.easeOut(t) * total);

      var idx = 0;
      for (var r = 0; r < s.a; r++) {
        var rowHue = r % 2 === 0 ? pal.accent : pal.accent2;
        for (var c = 0; c < s.b; c++) {
          idx++;
          if (idx > shown) continue;
          var x = ox + c * cell + 3, y = oy + r * cell + 3;
          D.roundRect(ctx, x, y, cell - 6, cell - 6, Math.min(8, cell * 0.2));
          ctx.fillStyle = D.alpha(rowHue, 0.2); ctx.fill();
          ctx.strokeStyle = rowHue; ctx.lineWidth = 1.6; ctx.stroke();
          if (cell >= 24) D.text(ctx, String(idx), x + (cell - 6) / 2, y + (cell - 6) / 2, pal.ink, '600 ' + Math.round(cell * 0.34) + 'px "JetBrains Mono", monospace');
        }
        D.text(ctx, String((r + 1) * s.b), ox + gw + 26, oy + r * cell + cell / 2, pal.amber, '600 12px "JetBrains Mono", monospace', 'left');
      }
      D.text(ctx, s.b + ' columns', ox + gw / 2, oy - 24, pal.accent, '700 13px "Plus Jakarta Sans", sans-serif');
      ctx.save(); ctx.translate(ox - 28, oy + gh / 2); ctx.rotate(-Math.PI / 2);
      D.text(ctx, s.a + ' rows', 0, 0, pal.accent2, '700 13px "Plus Jakarta Sans", sans-serif');
      ctx.restore();
      D.pillLabel(ctx, 'Total = ' + shown + ' / ' + total, w / 2, oy + gh + 32, D.alpha(pal.accent, 0.14), pal.accent, D.alpha(pal.accent, 0.4));
    }
  });

  /* 4. DIVISION */
  L.register('divide', {
    duration: 3.4,
    controls: [
      { id: 'total', label: 'Total Items', type: 'range', min: 1, max: 30, step: 1, value: 14 },
      { id: 'groups', label: 'Equal Groups', type: 'range', min: 1, max: 8, step: 1, value: 4 }
    ],
    presets: [
      { label: '14 ÷ 4', values: { total: 14, groups: 4 } },
      { label: '24 ÷ 6', values: { total: 24, groups: 6 } },
      { label: '23 ÷ 5', values: { total: 23, groups: 5 } }
    ],
    info: function (s) {
      var q = Math.floor(s.total / s.groups);
      var rem = s.total % s.groups;
      return {
        formula: s.total + ' ÷ ' + s.groups + ' = ' + q + (rem ? '  R ' + rem : '  (exact)'),
        sub: 'Fair-sharing items into equal baskets with live remainder',
        stats: [['Dividend', s.total], ['Divisor', s.groups], ['Quotient', q], ['Remainder', rem]],
        steps: [
          'Deal <code>' + s.total + '</code> dots one by one into <code>' + s.groups + '</code> equal groups.',
          'Each group receives exactly <code>' + q + '</code> dots.',
          rem ? '<code>' + rem + '</code> leftover dot(s) cannot be split equally, so Remainder = <code>' + rem + '</code>.' : 'Nothing is left over! <code>' + s.groups + ' × ' + q + ' = ' + s.total + '</code>.',
          'Check: <code>(' + s.groups + ' × ' + q + ') + ' + rem + ' = ' + s.total + '</code>.'
        ]
      };
    },
    draw: function (ctx, w, h, s, t, _, pal, D) {
      D.dotGrid(ctx, w, h, 24, pal.grid);
      var q = Math.floor(s.total / s.groups);
      var rem = s.total % s.groups;
      var shown = Math.ceil(D.easeOut(t) * s.total);
      var cols = Math.min(4, s.groups);
      var rows = Math.ceil(s.groups / cols);
      var padX = 36, bw = (w - padX * 2 - (cols - 1) * 16) / cols;
      var bh = Math.min(130, (h - 110 - (rows - 1) * 14) / rows);
      var topY = 28;
      var placed = 0;

      for (var g = 0; g < s.groups; g++) {
        var col = g % cols, row = Math.floor(g / cols);
        var bx = padX + col * (bw + 16), by = topY + row * (bh + 14);
        D.roundRect(ctx, bx, by, bw, bh, 14);
        ctx.fillStyle = D.alpha(pal.accent, 0.08); ctx.fill();
        ctx.strokeStyle = D.alpha(pal.accent, 0.45); ctx.lineWidth = 1.6; ctx.stroke();
        D.text(ctx, 'Group ' + (g + 1), bx + bw / 2, by + 17, pal.muted, '600 11px "JetBrains Mono", monospace');

        var cnt = 0;
        for (var k = 0; k < q; k++) {
          var dealIdx = k * s.groups + g + 1;
          if (dealIdx <= shown) cnt++;
        }
        var dotCols = Math.max(2, Math.ceil(Math.sqrt(Math.max(1, q) * 1.4)));
        var dr = Math.min(11, (bw - 24) / (dotCols * 2.4), (bh - 42) / (Math.ceil(Math.max(1, q) / dotCols) * 2.5));
        for (var d = 0; d < cnt; d++) {
          var dc = d % dotCols, dro = Math.floor(d / dotCols);
          var dx = bx + bw / 2 + (dc - (dotCols - 1) / 2) * dr * 2.45;
          var dy = by + 44 + dro * dr * 2.45;
          D.dot(ctx, dx, dy, dr, pal.accent, pal.card, 1.5);
          placed++;
        }
      }
      var remY = h - 42;
      if (rem > 0) {
        D.roundRect(ctx, w / 2 - 150, remY - 22, 300, 44, 12);
        ctx.fillStyle = D.alpha(pal.rose, 0.1); ctx.fill();
        ctx.strokeStyle = D.alpha(pal.rose, 0.45); ctx.lineWidth = 1.5; ctx.setLineDash([5, 4]); ctx.stroke(); ctx.setLineDash([]);
        var remShown = Math.max(0, shown - q * s.groups);
        D.text(ctx, 'Remainder (' + remShown + '/' + rem + ')', w / 2 - 68, remY, pal.rose, '700 12px "JetBrains Mono", monospace');
        for (var m = 0; m < remShown; m++) {
          D.dot(ctx, w / 2 + 26 + m * 22, remY, 8, pal.rose, pal.card, 1.5);
        }
      } else {
        D.pillLabel(ctx, 'Exact split — Remainder = 0!', w / 2, remY, D.alpha(pal.green, 0.14), pal.green, D.alpha(pal.green, 0.45));
      }
    }
  });

  /* 5. FACTORS */
  function getFactorPairs(n) {
    var pairs = [];
    for (var i = 1; i * i <= n; i++) {
      if (n % i === 0) pairs.push([i, n / i]);
    }
    return pairs;
  }
  L.register('factors', {
    duration: 3.2,
    controls: [
      { id: 'n', label: 'Number (N)', type: 'range', min: 2, max: 36, step: 1, value: 12 },
      { id: 'pair', label: 'Factor Pair Index', type: 'range', min: 0, max: 4, step: 1, value: 1 }
    ],
    presets: [
      { label: '12', values: { n: 12, pair: 1 } },
      { label: '24', values: { n: 24, pair: 2 } },
      { label: '17 (prime)', values: { n: 17, pair: 0 } },
      { label: '36 (square)', values: { n: 36, pair: 4 } }
    ],
    info: function (s) {
      var pairs = getFactorPairs(s.n);
      var list = [];
      pairs.forEach(function (p) { list.push(p[0]); if (p[1] !== p[0]) list.push(p[1]); });
      list.sort(function (a, b) { return a - b; });
      var active = pairs[Math.min(Math.round(s.pair), pairs.length - 1)];
      return {
        formula: s.n + ' = ' + active[0] + ' × ' + active[1],
        sub: list.length === 2 ? s.n + ' is a PRIME number (only 1 rectangle!)' : s.n + ' has ' + list.length + ' factors: ' + list.join(', '),
        stats: [['Active Pair', active[0] + ' × ' + active[1]], ['Total Factors', list.length], ['Type', list.length === 2 ? 'Prime' : (Math.sqrt(s.n) % 1 === 0 ? 'Perfect Square' : 'Composite')], ['Pairs', pairs.length]],
        steps: [
          'A factor divides <code>' + s.n + '</code> evenly into a complete rectangle with zero leftovers.',
          'All factor pairs of <code>' + s.n + '</code>: <code>' + pairs.map(function (p) { return p[0] + '×' + p[1]; }).join(', ') + '</code>.',
          'Slide <strong>Factor Pair Index</strong> to morph between every valid rectangle.'
        ]
      };
    },
    draw: function (ctx, w, h, s, t, _, pal, D) {
      D.dotGrid(ctx, w, h, 24, pal.grid);
      var pairs = getFactorPairs(s.n);
      var idx = Math.min(Math.round(s.pair), pairs.length - 1);
      var rCount = pairs[idx][0], cCount = pairs[idx][1];
      var cell = Math.min(46, (w - 150) / cCount, (h - 140) / rCount);
      var gw = cell * cCount, gh = cell * rCount;
      var ox = w / 2 - gw / 2, oy = h / 2 - gh / 2 - 14;
      var p = D.easeOut(t);
      var k = 0;
      for (var r = 0; r < rCount; r++) {
        for (var c = 0; c < cCount; c++) {
          k++;
          if (k > Math.ceil(p * s.n)) continue;
          D.roundRect(ctx, ox + c * cell + 2, oy + r * cell + 2, cell - 4, cell - 4, Math.min(7, cell * 0.2));
          ctx.fillStyle = D.alpha(pal.accent, 0.2); ctx.fill();
          ctx.strokeStyle = pal.accent; ctx.lineWidth = 1.5; ctx.stroke();
        }
      }
      D.text(ctx, cCount + ' cols', ox + gw / 2, oy - 18, pal.accent, '700 13px "JetBrains Mono", monospace');
      D.text(ctx, rCount + ' rows', ox - 14, oy + gh / 2, pal.accent2, '700 13px "JetBrains Mono", monospace', 'right');
      var list = [];
      pairs.forEach(function (pr) { list.push(pr[0]); if (pr[1] !== pr[0]) list.push(pr[1]); });
      list.sort(function (a, b) { return a - b; });
      var chipW = 36, startX = w / 2 - ((list.length - 1) * chipW) / 2;
      var chipY = h - 38;
      list.forEach(function (fv, i) {
        var isAct = fv === rCount || fv === cCount;
        D.pillLabel(ctx, String(fv), startX + i * chipW, chipY, isAct ? pal.accent : D.alpha(pal.muted, 0.14), isAct ? pal.onAccent : pal.ink, isAct ? pal.accent : pal.border);
      });
    }
  });

  /* 6. MULTIPLES */
  L.register('multiples', {
    duration: 3.4,
    controls: [
      { id: 'n', label: 'Base Number (n)', type: 'range', min: 2, max: 12, step: 1, value: 4 },
      { id: 'count', label: 'Number of Jumps', type: 'range', min: 3, max: 10, step: 1, value: 6 }
    ],
    presets: [
      { label: 'Multiples of 4', values: { n: 4, count: 6 } },
      { label: 'Multiples of 7', values: { n: 7, count: 5 } },
      { label: 'Multiples of 9', values: { n: 9, count: 5 } }
    ],
    info: function (s) {
      var list = [];
      for (var i = 1; i <= s.count; i++) list.push(i * s.n);
      return {
        formula: list.slice(0, 6).join(', ') + (s.count > 6 ? ', …' : ''),
        sub: 'Equal skip-jumps of +' + s.n + ' along the number line',
        stats: [['Base', s.n], ['Jumps', s.count], ['Largest', s.n * s.count], ['Rule', 'k × ' + s.n]],
        steps: [
          'Start at <code>0</code> and take repeated jumps of length <code>' + s.n + '</code>.',
          'Every landing spot is a multiple: <code>' + list.join(', ') + '</code>.',
          'The <code>k</code>-th multiple equals <code>k × ' + s.n + '</code>.'
        ]
      };
    },
    draw: function (ctx, w, h, s, t, _, pal, D) {
      D.dotGrid(ctx, w, h, 24, pal.grid);
      var maxV = s.n * s.count;
      var lineY = h * 0.62;
      var mapX = drawNumberLine(ctx, 44, w - 44, lineY, 0, maxV, pal, D);
      var prog = D.easeOut(t) * s.count;
      for (var k = 1; k <= s.count; k++) {
        var hp = D.clamp(prog - (k - 1), 0, 1);
        if (hp <= 0) break;
        drawHop(ctx, mapX((k - 1) * s.n), mapX(k * s.n), lineY, Math.min(82, 46 + (k % 2) * 14), k % 2 ? pal.accent : pal.accent2, hp, '+' + s.n, D);
        if (hp > 0.9) {
          D.dot(ctx, mapX(k * s.n), lineY, 6, pal.amber, pal.card, 2);
          D.pillLabel(ctx, String(k * s.n), mapX(k * s.n), h * 0.25, D.alpha(pal.amber, 0.14), pal.amber, D.alpha(pal.amber, 0.4));
        }
      }
      D.text(ctx, 'First ' + s.count + ' multiples of ' + s.n, w / 2, h * 0.13, pal.muted, '600 13px "Plus Jakarta Sans", sans-serif');
    }
  });

  /* 7. HCF */
  L.register('hcf', {
    duration: 3.0,
    controls: [
      { id: 'a', label: 'First Number (A)', type: 'range', min: 4, max: 36, step: 1, value: 18 },
      { id: 'b', label: 'Second Number (B)', type: 'range', min: 4, max: 36, step: 1, value: 24 }
    ],
    presets: [
      { label: '18 & 24', values: { a: 18, b: 24 } },
      { label: '12 & 16', values: { a: 12, b: 16 } },
      { label: '14 & 21', values: { a: 14, b: 21 } },
      { label: '9 & 14 (coprime)', values: { a: 9, b: 14 } }
    ],
    info: function (s) {
      var g = D.gcd(s.a, s.b);
      var common = [];
      for (var i = 1; i <= g; i++) if (s.a % i === 0 && s.b % i === 0) common.push(i);
      return {
        formula: 'HCF(' + s.a + ', ' + s.b + ') = ' + g,
        sub: 'Largest equal tile that exactly measures both bars',
        stats: [['A', s.a], ['B', s.b], ['HCF / GCD', g], ['Common Factors', common.join(', ')]],
        steps: [
          'Draw bars of length <code>' + s.a + '</code> and <code>' + s.b + '</code>.',
          'Slice both into equal tiles of size <code>' + g + '</code> — no remainder on either bar!',
          '<code>' + s.a + ' = ' + (s.a / g) + ' × ' + g + '</code> and <code>' + s.b + ' = ' + (s.b / g) + ' × ' + g + '</code>.'
        ]
      };
    },
    draw: function (ctx, w, h, s, t, _, pal, D) {
      D.dotGrid(ctx, w, h, 24, pal.grid);
      var g = D.gcd(s.a, s.b);
      var maxV = Math.max(s.a, s.b);
      var pad = 54, barW = w - pad * 2;
      var unit = barW / maxV;
      var p = D.easeOut(t);

      function drawBar(val, y, color, label) {
        D.text(ctx, label + ' = ' + val + '  (' + (val / g) + ' × ' + g + ')', pad, y - 18, color, '700 13px "JetBrains Mono", monospace', 'left');
        var tiles = val / g;
        var tw = g * unit;
        for (var i = 0; i < tiles; i++) {
          var tp = D.clamp(p * tiles - i, 0, 1);
          if (tp <= 0) break;
          D.roundRect(ctx, pad + i * tw + 2, y, tw - 4, 42, 8);
          ctx.fillStyle = D.alpha(color, 0.22 * tp); ctx.fill();
          ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.stroke();
          if (tw > 28) D.text(ctx, String(g), pad + i * tw + tw / 2, y + 21, color, '700 12.5px "JetBrains Mono", monospace');
        }
      }
      drawBar(s.a, h * 0.28, pal.accent, 'Bar A');
      drawBar(s.b, h * 0.56, pal.accent2, 'Bar B');

      D.roundRect(ctx, pad, h * 0.78, g * unit, 26, 7);
      ctx.fillStyle = pal.amber; ctx.fill();
      D.text(ctx, 'Largest common tile = ' + g, pad + g * unit + 12, h * 0.78 + 13, pal.amber, '700 13px "Plus Jakarta Sans", sans-serif', 'left');
    }
  });

  /* 8. LCM */
  L.register('lcm', {
    duration: 3.6,
    controls: [
      { id: 'a', label: 'Jump A', type: 'range', min: 2, max: 12, step: 1, value: 4 },
      { id: 'b', label: 'Jump B', type: 'range', min: 2, max: 12, step: 1, value: 6 }
    ],
    presets: [
      { label: 'LCM(4, 6)', values: { a: 4, b: 6 } },
      { label: 'LCM(3, 5)', values: { a: 3, b: 5 } },
      { label: 'LCM(6, 8)', values: { a: 6, b: 8 } }
    ],
    info: function (s) {
      var l = D.lcm(s.a, s.b);
      var g = D.gcd(s.a, s.b);
      return {
        formula: 'LCM(' + s.a + ', ' + s.b + ') = ' + l,
        sub: 'First landing spot where both hoppers meet!',
        stats: [['HCF', g], ['LCM', l], ['A Jumps', l / s.a], ['B Jumps', l / s.b]],
        steps: [
          'Top hopper jumps by <code>' + s.a + '</code>; bottom hopper jumps by <code>' + s.b + '</code>.',
          'They first land on the exact same number at <code>' + l + '</code>.',
          'Shortcut: <code>LCM = (A × B) ÷ HCF = (' + s.a + ' × ' + s.b + ') ÷ ' + g + ' = ' + l + '</code>.'
        ]
      };
    },
    draw: function (ctx, w, h, s, t, _, pal, D) {
      D.dotGrid(ctx, w, h, 24, pal.grid);
      var l = D.lcm(s.a, s.b);
      var yA = h * 0.42, yB = h * 0.72;
      var mapX = drawNumberLine(ctx, 44, w - 44, yA, 0, l, pal, D);
      drawNumberLine(ctx, 44, w - 44, yB, 0, l, pal, D);
      var cur = D.easeOut(t) * l;
      var jA = l / s.a, jB = l / s.b;
      for (var i = 1; i <= jA; i++) {
        var hp = D.clamp((cur - (i - 1) * s.a) / s.a, 0, 1);
        if (hp > 0) drawHop(ctx, mapX((i - 1) * s.a), mapX(i * s.a), yA, 38, pal.accent, hp, i === jA ? String(l) : ('+' + s.a), D);
      }
      for (var j = 1; j <= jB; j++) {
        var hpb = D.clamp((cur - (j - 1) * s.b) / s.b, 0, 1);
        if (hpb > 0) drawHop(ctx, mapX((j - 1) * s.b), mapX(j * s.b), yB, 38, pal.accent2, hpb, j === jB ? String(l) : ('+' + s.b), D);
      }
      if (t > 0.85) {
        ctx.save(); ctx.strokeStyle = pal.amber; ctx.lineWidth = 2.5; ctx.setLineDash([6, 4]);
        ctx.beginPath(); ctx.moveTo(mapX(l), yA - 18); ctx.lineTo(mapX(l), yB + 12); ctx.stroke();
        ctx.setLineDash([]);
        D.pillLabel(ctx, 'Meet at LCM = ' + l, mapX(l) - 36, h * 0.17, D.alpha(pal.amber, 0.16), pal.amber, pal.amber);
        ctx.restore();
      }
    }
  });

  /* 9, 10, 11. NUMBER LINES (Natural, Whole, Integer) */
  function registerNumberLine(id, minV, maxV, startVal, showNeg, titleNote) {
    L.register(id, {
      duration: 2.6,
      controls: [
        { id: 'pos', label: 'Start Point', type: 'range', min: minV, max: maxV, step: 1, value: startVal },
        { id: 'move', label: 'Jump (Δ)', type: 'range', min: showNeg ? -8 : 0, max: 8, step: 1, value: showNeg ? -5 : 3 }
      ],
      presets: showNeg ? [
        { label: '2 − 5 = −3', values: { pos: 2, move: -5 } },
        { label: '−4 + 7 = 3', values: { pos: -4, move: 7 } },
        { label: '−2 − 4 = −6', values: { pos: -2, move: -4 } }
      ] : [
        { label: 'Start at ' + minV, values: { pos: minV, move: 4 } },
        { label: 'Hop +5', values: { pos: Math.min(maxV - 5, minV + 2), move: 5 } }
      ],
      info: function (s) {
        var end = s.pos + s.move;
        var out = end < minV || end > maxV;
        return {
          formula: s.pos + (s.move >= 0 ? ' + ' + s.move : ' − ' + Math.abs(s.move)) + ' = ' + end,
          sub: titleNote + (out ? ' (outside this line range!)' : ''),
          stats: [['Set', id === 'natline' ? 'ℕ = {1, 2, 3, …}' : (id === 'wholeline' ? '𝕎 = {0, 1, 2, …}' : 'ℤ = {…, −1, 0, 1, …}')], ['Start', s.pos], ['Move', (s.move >= 0 ? '+' : '') + s.move], ['Landing', end]],
          steps: [
            'Locate <code>' + s.pos + '</code> on the number line.',
            s.move >= 0 ? 'Move <code>' + s.move + '</code> steps to the right (increasing).' : 'Move <code>' + Math.abs(s.move) + '</code> steps to the left (decreasing).',
            out ? 'Notice: <code>' + end + '</code> leaves this number set! Expand to Integers (ℤ) to include negatives.' : 'You land squarely on <code>' + end + '</code>.'
          ]
        };
      },
      draw: function (ctx, w, h, s, t, _, pal, D) {
        D.dotGrid(ctx, w, h, 24, pal.grid);
        var ly = h * 0.56;
        var end = s.pos + s.move;
        var lo = Math.min(minV, end < minV ? end : minV);
        var hi = Math.max(maxV, end > maxV ? end : maxV);
        var mapX = drawNumberLine(ctx, 48, w - 48, ly, lo, hi, pal, D, pal.accent);
        if (id === 'natline') {
          D.pillLabel(ctx, 'Starts at 1 (no 0, no negatives)', w / 2, h * 0.16, D.alpha(pal.accent, 0.12), pal.accent, D.alpha(pal.accent, 0.35));
        } else if (id === 'wholeline') {
          D.pillLabel(ctx, 'Includes 0 + counting numbers', w / 2, h * 0.16, D.alpha(pal.accent2, 0.12), pal.accent2, D.alpha(pal.accent2, 0.35));
        } else {
          D.pillLabel(ctx, 'Negative  ←  0  →  Positive', w / 2, h * 0.16, D.alpha(pal.violet, 0.12), pal.violet, D.alpha(pal.violet, 0.35));
        }
        var p = D.easeOut(t);
        D.dot(ctx, mapX(s.pos), ly, 7.5, pal.accent, pal.card, 2);
        D.pillLabel(ctx, 'Start: ' + s.pos, mapX(s.pos), ly + 48, D.alpha(pal.accent, 0.14), pal.accent, D.alpha(pal.accent, 0.35));
        if (s.move !== 0) {
          drawHop(ctx, mapX(s.pos), mapX(end), ly, Math.min(90, 38 + Math.abs(s.move) * 7), s.move > 0 ? pal.green : pal.rose, p, (s.move > 0 ? '+' : '') + s.move, D);
          if (p > 0.9) {
            var outside = end < minV;
            D.dot(ctx, mapX(end), ly, 8.5, outside ? pal.rose : pal.amber, pal.card, 2);
            D.pillLabel(ctx, (outside ? 'Outside set: ' : 'End: ') + end, mapX(end), ly + 80, D.alpha(outside ? pal.rose : pal.amber, 0.15), outside ? pal.rose : pal.amber, D.alpha(outside ? pal.rose : pal.amber, 0.45));
          }
        }
      }
    });
  }
  registerNumberLine('natline', 1, 12, 3, false, 'Natural numbers start at 1 and count upward forever');
  registerNumberLine('wholeline', 0, 12, 0, false, 'Whole numbers add zero (0) to the natural numbers');
  registerNumberLine('intline', -10, 10, 2, true, 'Integers extend infinitely left (negative) and right (positive)');
})();
