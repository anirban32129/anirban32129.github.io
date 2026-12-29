/* ==========================================================================
   lab2d-frac.js — 7 Fractions, Decimals, Percentages, Units & Clock Labs
   fraction, fracmul, fracdiv, placevalue, percentage, unitconv, clock
   ========================================================================== */
(function () {
  var L = window.Lab2D;
  var D = L.D;

  /* 1. FRACTION PIZZA */
  L.register('fraction', {
    duration: 2.2,
    controls: [
      { id: 'num', label: 'Numerator (shaded)', type: 'range', min: 0, max: 16, step: 1, value: 3 },
      { id: 'den', label: 'Denominator (slices)', type: 'range', min: 1, max: 12, step: 1, value: 8 }
    ],
    presets: [
      { label: '1/2', values: { num: 1, den: 2 } },
      { label: '3/4', values: { num: 3, den: 4 } },
      { label: '5/8', values: { num: 5, den: 8 } },
      { label: '7/4 (improper)', values: { num: 7, den: 4 } }
    ],
    info: function (s) {
      var g = D.gcd(s.num, s.den);
      var sn = s.num / g, sd = s.den / g;
      var pct = (s.num / s.den) * 100;
      var whole = Math.floor(s.num / s.den), rem = s.num % s.den;
      return {
        formula: s.num + ' / ' + s.den + (g > 1 ? '  =  ' + sn + ' / ' + sd : '') + '  =  ' + D.fmt(s.num / s.den, 3),
        sub: s.num > s.den ? 'Improper fraction — mixed number ' + whole + (rem ? ' ' + rem + '/' + s.den : '') : 'Part-of-a-whole fraction pizza & bar model',
        stats: [['Simplified', sn + '/' + sd], ['Decimal', D.fmt(s.num / s.den, 3)], ['Percent', D.fmt(pct, 1) + '%'], ['Type', s.num > s.den ? 'Improper' : (s.num === s.den ? 'One Whole' : 'Proper')]],
        steps: [
          'Each whole circle is cut into <code>' + s.den + '</code> equal slices.',
          'Shade <code>' + s.num + '</code> slice(s) in total' + (s.num > s.den ? ' (spilling onto a second pizza!)' : '') + '.',
          'Simplified: divide top and bottom by HCF <code>' + g + '</code> → <code>' + sn + '/' + sd + '</code>.'
        ]
      };
    },
    draw: function (ctx, w, h, s, t, _, pal, D) {
      D.dotGrid(ctx, w, h, 24, pal.grid);
      var pies = Math.max(1, Math.ceil(s.num / s.den));
      var p = D.easeOut(t);
      var r = Math.min(pies === 1 ? 116 : 86, (w - 90) / (pies * 2.25));
      var gap = r * 2.35;
      var startX = w / 2 - ((pies - 1) * gap) / 2;
      var cy = h * 0.44;
      var drawn = s.num * p;

      for (var k = 0; k < pies; k++) {
        var cx = startX + k * gap;
        ctx.save();
        ctx.beginPath(); ctx.arc(cx, cy, r + 6, 0, Math.PI * 2);
        ctx.fillStyle = D.alpha(pal.amber, 0.25); ctx.fill();
        ctx.strokeStyle = pal.amber; ctx.lineWidth = 2.5; ctx.stroke();
        ctx.restore();
        for (var i = 0; i < s.den; i++) {
          var a0 = -Math.PI / 2 + (i * Math.PI * 2) / s.den;
          var a1 = -Math.PI / 2 + ((i + 1) * Math.PI * 2) / s.den;
          var globalIdx = k * s.den + i;
          var fillAmt = D.clamp(drawn - globalIdx, 0, 1);
          ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, r, a0, a1); ctx.closePath();
          ctx.fillStyle = fillAmt > 0 ? D.alpha(pal.accent, 0.28 + 0.56 * fillAmt) : pal.card;
          ctx.fill();
          ctx.strokeStyle = pal.border; ctx.lineWidth = 1.6; ctx.stroke();
        }
        D.text(ctx, 'Pizza ' + (k + 1), cx, cy + r + 24, pal.muted, '600 12px "JetBrains Mono", monospace');
      }
      // Fraction bar underneath
      var bw = Math.min(440, w - 90), bx = w / 2 - bw / 2, by = h * 0.80;
      D.roundRect(ctx, bx, by, bw, 28, 8);
      ctx.fillStyle = pal.card; ctx.fill(); ctx.strokeStyle = pal.border; ctx.lineWidth = 1.5; ctx.stroke();
      var fracW = Math.min(1, (s.num / s.den) / pies) * bw * p;
      if (fracW > 1) {
        D.roundRect(ctx, bx, by, fracW, 28, 8);
        ctx.fillStyle = D.alpha(pal.accent2, 0.78); ctx.fill();
      }
      D.text(ctx, s.num + ' / ' + s.den + '  (' + D.fmt((s.num / s.den) * 100, 1) + '%)', w / 2, by + 14, pal.ink, '700 12.5px "JetBrains Mono", monospace');
    }
  });

  /* 2. FRACTION MULTIPLICATION */
  L.register('fracmul', {
    duration: 3.2,
    controls: [
      { id: 'a', label: 'Numerator 1 (a)', type: 'range', min: 1, max: 6, step: 1, value: 2 },
      { id: 'b', label: 'Denominator 1 (b)', type: 'range', min: 2, max: 6, step: 1, value: 3 },
      { id: 'c', label: 'Numerator 2 (c)', type: 'range', min: 1, max: 6, step: 1, value: 3 },
      { id: 'd', label: 'Denominator 2 (d)', type: 'range', min: 2, max: 6, step: 1, value: 4 }
    ],
    presets: [
      { label: '2/3 × 3/4', values: { a: 2, b: 3, c: 3, d: 4 } },
      { label: '1/2 × 1/2', values: { a: 1, b: 2, c: 1, d: 2 } },
      { label: '3/5 × 2/3', values: { a: 3, b: 5, c: 2, d: 3 } }
    ],
    info: function (s) {
      var a = Math.min(s.a, s.b), c = Math.min(s.c, s.d);
      var rn = a * c, rd = s.b * s.d, g = D.gcd(rn, rd);
      return {
        formula: a + '/' + s.b + ' × ' + c + '/' + s.d + ' = ' + rn + '/' + rd + (g > 1 ? ' = ' + (rn / g) + '/' + (rd / g) : ''),
        sub: 'Overlapping area model: where blue columns meet orange rows',
        stats: [['Top × Top', a + ' × ' + c + ' = ' + rn], ['Bottom × Bottom', s.b + ' × ' + s.d + ' = ' + rd], ['Simplified', (rn / g) + '/' + (rd / g)], ['Decimal', D.fmt(rn / rd, 3)]],
        steps: [
          'Slice the unit square into <code>' + s.b + '</code> vertical strips and shade <code>' + a + '</code> columns (<code>' + a + '/' + s.b + '</code>).',
          'Overlay <code>' + s.d + '</code> horizontal strips and shade <code>' + c + '</code> rows (<code>' + c + '/' + s.d + '</code>).',
          'The doubly-shaded overlap has <code>' + rn + '</code> out of <code>' + rd + '</code> tiny cells!'
        ]
      };
    },
    draw: function (ctx, w, h, s, t, _, pal, D) {
      D.dotGrid(ctx, w, h, 24, pal.grid);
      var a = Math.min(s.a, s.b), c = Math.min(s.c, s.d);
      var size = Math.min(w - 220, h - 105, 290);
      var ox = w / 2 - size / 2, oy = h / 2 - size / 2 + 4;
      var p1 = D.easeOut(t / 0.45), p2 = D.easeOut((t - 0.35) / 0.45);
      var cw = size / s.b, ch = size / s.d;

      ctx.fillStyle = pal.card; ctx.fillRect(ox, oy, size, size);
      // Blue columns
      ctx.fillStyle = D.alpha(pal.accent, 0.34);
      ctx.fillRect(ox, oy, cw * a * p1, size);
      // Amber rows
      ctx.fillStyle = D.alpha(pal.amber, 0.34);
      ctx.fillRect(ox, oy, size, ch * c * p2);
      // Highlight overlap
      if (p2 > 0.2) {
        ctx.fillStyle = D.alpha(pal.green, 0.48 * D.clamp((p2 - 0.2) / 0.6, 0, 1));
        ctx.fillRect(ox, oy, cw * a, ch * c * p2);
      }
      ctx.strokeStyle = pal.axis; ctx.lineWidth = 1.2;
      for (var i = 0; i <= s.b; i++) {
        ctx.beginPath(); ctx.moveTo(ox + i * cw, oy); ctx.lineTo(ox + i * cw, oy + size); ctx.stroke();
      }
      for (var j = 0; j <= s.d; j++) {
        ctx.beginPath(); ctx.moveTo(ox, oy + j * ch); ctx.lineTo(ox + size, oy + j * ch); ctx.stroke();
      }
      ctx.strokeStyle = pal.ink; ctx.lineWidth = 2.2; ctx.strokeRect(ox, oy, size, size);
      D.text(ctx, a + '/' + s.b + ' columns', ox + (cw * a) / 2, oy - 18, pal.accent, '700 13px "JetBrains Mono", monospace');
      D.text(ctx, c + '/' + s.d + ' rows', ox - 14, oy + (ch * c) / 2, pal.amber, '700 13px "JetBrains Mono", monospace', 'right');
      D.pillLabel(ctx, 'Overlap: ' + (a * c) + '/' + (s.b * s.d), ox + size + 16 + 64, oy + size / 2, D.alpha(pal.green, 0.16), pal.green, pal.green);
    }
  });

  /* 3. FRACTION DIVISION */
  L.register('fracdiv', {
    duration: 3.4,
    controls: [
      { id: 'num', label: 'Dividend (whole/halves)', type: 'range', min: 1, max: 6, step: 1, value: 3 },
      { id: 'd', label: 'Divide by 1/d', type: 'range', min: 2, max: 8, step: 1, value: 4 }
    ],
    presets: [
      { label: '3 ÷ 1/4 = 12', values: { num: 3, d: 4 } },
      { label: '2 ÷ 1/5 = 10', values: { num: 2, d: 5 } },
      { label: '4 ÷ 1/2 = 8', values: { num: 4, d: 2 } }
    ],
    info: function (s) {
      var ans = s.num * s.d;
      return {
        formula: s.num + ' ÷ (1/' + s.d + ')  =  ' + s.num + ' × ' + s.d + '  =  ' + ans,
        sub: 'How many 1/' + s.d + ' pieces fit inside ' + s.num + ' whole bars?',
        stats: [['Dividend', s.num], ['Slice Size', '1/' + s.d], ['Reciprocal', '× ' + s.d + '/1'], ['Pieces Count', ans]],
        steps: [
          'Start with <code>' + s.num + '</code> whole bars.',
          'Cut every bar into equal pieces of size <code>1/' + s.d + '</code>.',
          'Count the pieces: <code>' + s.num + ' × ' + s.d + ' = ' + ans + '</code> pieces fit in total.'
        ]
      };
    },
    draw: function (ctx, w, h, s, t, _, pal, D) {
      D.dotGrid(ctx, w, h, 24, pal.grid);
      var p = D.easeOut(t);
      var totalPieces = s.num * s.d;
      var shown = Math.ceil(p * totalPieces);
      var pad = 48, barH = Math.min(38, (h - 110) / s.num - 10);
      var barW = w - pad * 2;
      var topY = h / 2 - ((s.num * (barH + 10)) - 10) / 2;
      var pieceW = barW / s.d;
      var cnt = 0;
      for (var r = 0; r < s.num; r++) {
        var y = topY + r * (barH + 10);
        for (var c = 0; c < s.d; c++) {
          cnt++;
          var x = pad + c * pieceW;
          D.roundRect(ctx, x + 2, y, pieceW - 4, barH, 6);
          ctx.fillStyle = cnt <= shown ? D.alpha(c % 2 ? pal.accent2 : pal.accent, 0.25) : pal.card;
          ctx.fill();
          ctx.strokeStyle = cnt <= shown ? (c % 2 ? pal.accent2 : pal.accent) : pal.border;
          ctx.lineWidth = 1.6; ctx.stroke();
          if (pieceW > 30) {
            D.text(ctx, cnt <= shown ? ('#' + cnt) : ('1/' + s.d), x + pieceW / 2, y + barH / 2, cnt <= shown ? pal.ink : pal.muted, '600 11px "JetBrains Mono", monospace');
          }
        }
      }
      D.pillLabel(ctx, shown + ' / ' + totalPieces + ' pieces of size 1/' + s.d, w / 2, h - 30, D.alpha(pal.accent, 0.14), pal.accent, D.alpha(pal.accent, 0.4));
    }
  });

  /* 4. PLACE VALUE */
  L.register('placevalue', {
    duration: 2.0,
    controls: [
      { id: 'tens', label: 'Tens (10)', type: 'range', min: 0, max: 9, step: 1, value: 2 },
      { id: 'ones', label: 'Ones (1)', type: 'range', min: 0, max: 9, step: 1, value: 4 },
      { id: 'tenths', label: 'Tenths (0.1)', type: 'range', min: 0, max: 9, step: 1, value: 6 },
      { id: 'hundredths', label: 'Hundredths (0.01)', type: 'range', min: 0, max: 9, step: 1, value: 5 }
    ],
    presets: [
      { label: '24.65', values: { tens: 2, ones: 4, tenths: 6, hundredths: 5 } },
      { label: '10.08', values: { tens: 1, ones: 0, tenths: 0, hundredths: 8 } },
      { label: '31.42', values: { tens: 3, ones: 1, tenths: 4, hundredths: 2 } }
    ],
    info: function (s) {
      var val = s.tens * 10 + s.ones + s.tenths * 0.1 + s.hundredths * 0.01;
      return {
        formula: D.fmt(val, 2) + ' = ' + (s.tens * 10) + ' + ' + s.ones + ' + ' + D.fmt(s.tenths * 0.1, 1) + ' + ' + D.fmt(s.hundredths * 0.01, 2),
        sub: 'Each column to the right is 10× smaller than the one to its left',
        stats: [['Tens', s.tens + ' (' + s.tens * 10 + ')'], ['Ones', s.ones], ['Tenths', s.tenths + ' (' + D.fmt(s.tenths * 0.1, 1) + ')'], ['Hundredths', s.hundredths + ' (' + D.fmt(s.hundredths * 0.01, 2) + ')']],
        steps: [
          'The decimal point separates whole units (left) from fractional parts (right).',
          '<code>' + s.tens + '</code> tens + <code>' + s.ones + '</code> ones make the whole part <code>' + (s.tens * 10 + s.ones) + '</code>.',
          '<code>' + s.tenths + '</code> tenths + <code>' + s.hundredths + '</code> hundredths add <code>' + D.fmt(s.tenths * 0.1 + s.hundredths * 0.01, 2) + '</code>.'
        ]
      };
    },
    draw: function (ctx, w, h, s, t, _, pal, D) {
      D.dotGrid(ctx, w, h, 24, pal.grid);
      var cols = [
        { k: 'Tens', sub: '× 10', v: s.tens, c: pal.violet },
        { k: 'Ones', sub: '× 1', v: s.ones, c: pal.accent },
        { k: 'Tenths', sub: '× 0.1', v: s.tenths, c: pal.accent2 },
        { k: 'Hundredths', sub: '× 0.01', v: s.hundredths, c: pal.amber }
      ];
      var pad = 34, gap = 14, cw = (w - pad * 2 - gap * 3 - 22) / 4;
      var topY = 44, bh = h - 108;
      var p = D.easeOut(t);

      cols.forEach(function (col, i) {
        var x = pad + i * (cw + gap) + (i >= 2 ? 22 : 0);
        D.roundRect(ctx, x, topY, cw, bh, 14);
        ctx.fillStyle = D.alpha(col.c, 0.07); ctx.fill();
        ctx.strokeStyle = D.alpha(col.c, 0.42); ctx.lineWidth = 1.6; ctx.stroke();
        D.text(ctx, col.k, x + cw / 2, topY + 20, col.c, '700 12.5px "Plus Jakarta Sans", sans-serif');
        D.text(ctx, col.sub, x + cw / 2, topY + 37, pal.muted, '600 11px "JetBrains Mono", monospace');

        var maxStack = bh - 108;
        var slot = maxStack / 9;
        for (var k = 0; k < col.v; k++) {
          var kp = D.clamp(p * 1.4 - k * 0.08, 0, 1);
          var by = topY + bh - 50 - (k + 1) * slot + (1 - kp) * -20;
          D.roundRect(ctx, x + 14, by + 2, cw - 28, slot - 4, 5);
          ctx.fillStyle = col.c; ctx.fill();
        }
        D.pillLabel(ctx, String(col.v), x + cw / 2, topY + bh - 24, col.c, pal.onAccent);
        if (i === 1) {
          D.dot(ctx, x + cw + gap / 2 + 11, topY + bh - 24, 6.5, pal.ink);
        }
      });
      var total = s.tens * 10 + s.ones + s.tenths * 0.1 + s.hundredths * 0.01;
      D.pillLabel(ctx, 'Value = ' + D.fmt(total, 2), w / 2, h - 28, D.alpha(pal.accent, 0.14), pal.accent, D.alpha(pal.accent, 0.45));
    }
  });

  /* 5. PERCENTAGE */
  L.register('percentage', {
    duration: 2.2,
    controls: [
      { id: 'pct', label: 'Percentage (%)', type: 'range', min: 0, max: 100, step: 1, value: 38 },
      { id: 'of', label: 'Of Total Value', type: 'range', min: 10, max: 500, step: 10, value: 200 }
    ],
    presets: [
      { label: '25% of 200', values: { pct: 25, of: 200 } },
      { label: '50% of 120', values: { pct: 50, of: 120 } },
      { label: '75% of 400', values: { pct: 75, of: 400 } },
      { label: '38% of 250', values: { pct: 38, of: 250 } }
    ],
    info: function (s) {
      var val = (s.pct / 100) * s.of;
      var g = D.gcd(s.pct, 100);
      return {
        formula: s.pct + '% of ' + s.of + ' = ' + D.fmt(val, 2),
        sub: 'Per-cent literally means "out of 100 equal squares"',
        stats: [['Fraction', (s.pct / g) + '/' + (100 / g)], ['Decimal', D.fmt(s.pct / 100, 2)], ['Part', D.fmt(val, 2)], ['Remaining', D.fmt(s.of - val, 2)]],
        steps: [
          'Fill <code>' + s.pct + '</code> out of <code>100</code> cells in the 10×10 grid.',
          'Write as a decimal: <code>' + s.pct + ' ÷ 100 = ' + D.fmt(s.pct / 100, 2) + '</code>.',
          'Multiply by the total: <code>' + D.fmt(s.pct / 100, 2) + ' × ' + s.of + ' = ' + D.fmt(val, 2) + '</code>.'
        ]
      };
    },
    draw: function (ctx, w, h, s, t, _, pal, D) {
      D.dotGrid(ctx, w, h, 24, pal.grid);
      var size = Math.min(260, h - 80, w * 0.45);
      var ox = Math.max(36, w * 0.28 - size / 2);
      var oy = h / 2 - size / 2;
      var cell = size / 10;
      var filled = Math.round(s.pct * D.easeOut(t));
      for (var i = 0; i < 100; i++) {
        var r = Math.floor(i / 10), c = i % 10;
        D.roundRect(ctx, ox + c * cell + 1.5, oy + r * cell + 1.5, cell - 3, cell - 3, 3.5);
        ctx.fillStyle = i < filled ? pal.accent : pal.card; ctx.fill();
        ctx.strokeStyle = i < filled ? pal.accent : pal.border; ctx.lineWidth = 1; ctx.stroke();
      }
      D.text(ctx, filled + ' / 100 squares', ox + size / 2, oy + size + 20, pal.accent, '700 12.5px "JetBrains Mono", monospace');

      // Right bar comparison
      var rx = ox + size + 44, rw = Math.max(120, w - rx - 38);
      var ry = h / 2 - 44;
      D.text(ctx, 'Scale to Total = ' + s.of, rx, ry - 18, pal.ink, '700 13.5px "Plus Jakarta Sans", sans-serif', 'left');
      D.roundRect(ctx, rx, ry, rw, 36, 10);
      ctx.fillStyle = pal.card; ctx.fill(); ctx.strokeStyle = pal.border; ctx.lineWidth = 1.6; ctx.stroke();
      var partW = rw * (s.pct / 100) * D.easeOut(t);
      if (partW > 2) {
        D.roundRect(ctx, rx, ry, partW, 36, 10);
        ctx.fillStyle = pal.accent2; ctx.fill();
      }
      var partVal = (s.pct / 100) * s.of;
      D.text(ctx, s.pct + '% = ' + D.fmt(partVal, 2), rx, ry + 62, pal.accent2, '700 15px "JetBrains Mono", monospace', 'left');
      D.text(ctx, (100 - s.pct) + '% left = ' + D.fmt(s.of - partVal, 2), rx, ry + 86, pal.muted, '600 13px "JetBrains Mono", monospace', 'left');
    }
  });

  /* 6. UNIT CONVERSION */
  var UNIT_CATS = {
    len: { label: 'Length', units: [{ u: 'km', k: 1000 }, { u: 'm', k: 1 }, { u: 'cm', k: 0.01 }, { u: 'mm', k: 0.001 }] },
    mass: { label: 'Mass', units: [{ u: 'kg', k: 1000 }, { u: 'g', k: 1 }, { u: 'mg', k: 0.001 }] },
    temp: { label: 'Temp', units: [{ u: '°C', k: 1 }, { u: '°F', k: 1 }, { u: 'K', k: 1 }] }
  };
  L.register('unitconv', {
    duration: 1.8,
    controls: [
      { id: 'cat', label: 'Quantity', type: 'seg', value: 'len', options: [{ v: 'len', label: 'Length' }, { v: 'mass', label: 'Mass' }, { v: 'temp', label: 'Temp' }] },
      { id: 'val', label: 'Input Value', type: 'range', min: 1, max: 100, step: 1, value: 25 }
    ],
    presets: [
      { label: '25 m', values: { cat: 'len', val: 25 } },
      { label: '50 g', values: { cat: 'mass', val: 50 } },
      { label: '100 °C', values: { cat: 'temp', val: 100 } }
    ],
    info: function (s) {
      if (s.cat === 'len') {
        return {
          formula: s.val + ' m = ' + D.fmt(s.val * 100, 0) + ' cm = ' + D.fmt(s.val * 1000, 0) + ' mm',
          sub: 'Step right ×10 / ×100 / ×1000; step left to divide',
          stats: [['km', D.fmt(s.val / 1000, 4)], ['m', s.val], ['cm', D.fmt(s.val * 100, 0)], ['mm', D.fmt(s.val * 1000, 0)]],
          steps: ['Metric prefixes scale by powers of <code>10</code>.', '<code>1 km = 1,000 m</code>, <code>1 m = 100 cm</code>, <code>1 cm = 10 mm</code>.']
        };
      }
      if (s.cat === 'mass') {
        return {
          formula: s.val + ' g = ' + D.fmt(s.val / 1000, 4) + ' kg = ' + D.fmt(s.val * 1000, 0) + ' mg',
          sub: 'Kilograms, grams, and milligrams in powers of 1,000',
          stats: [['kg', D.fmt(s.val / 1000, 4)], ['g', s.val], ['mg', D.fmt(s.val * 1000, 0)], ['Factor', '× / ÷ 1000']],
          steps: ['Move one step smaller → multiply by <code>1,000</code>.', 'Move one step larger → divide by <code>1,000</code>.']
        };
      }
      var f = s.val * 9 / 5 + 32, k = s.val + 273.15;
      return {
        formula: s.val + ' °C = ' + D.fmt(f, 1) + ' °F = ' + D.fmt(k, 2) + ' K',
        sub: 'Live side-by-side thermometer scales',
        stats: [['Celsius', s.val + ' °C'], ['Fahrenheit', D.fmt(f, 1) + ' °F'], ['Kelvin', D.fmt(k, 2) + ' K'], ['Formula', 'F = 1.8C + 32']],
        steps: ['<code>°F = (°C × 9/5) + 32</code>', '<code>K = °C + 273.15</code>']
      };
    },
    draw: function (ctx, w, h, s, t, _, pal, D) {
      D.dotGrid(ctx, w, h, 24, pal.grid);
      var p = D.easeOut(t);
      if (s.cat === 'temp') {
        var frac = D.clamp(s.val / 100, 0, 1) * p;
        var scales = [
          { name: 'Celsius', val: D.fmt(s.val, 1) + ' °C', lo: '0°', hi: '100°', c: pal.accent },
          { name: 'Fahrenheit', val: D.fmt(s.val * 9 / 5 + 32, 1) + ' °F', lo: '32°', hi: '212°', c: pal.rose },
          { name: 'Kelvin', val: D.fmt(s.val + 273.15, 1) + ' K', lo: '273 K', hi: '373 K', c: pal.amber }
        ];
        scales.forEach(function (sc, i) {
          var cx = w * (0.22 + i * 0.28), ty = 58, th = h - 135;
          D.roundRect(ctx, cx - 14, ty, 28, th, 14);
          ctx.fillStyle = pal.card; ctx.fill(); ctx.strokeStyle = pal.border; ctx.lineWidth = 2; ctx.stroke();
          var fh = th * frac;
          D.roundRect(ctx, cx - 10, ty + th - fh, 20, Math.max(8, fh), 10);
          ctx.fillStyle = sc.c; ctx.fill();
          D.dot(ctx, cx, ty + th + 4, 20, sc.c, pal.card, 2);
          D.text(ctx, sc.hi, cx + 22, ty + 6, pal.muted, '500 11px "JetBrains Mono", monospace', 'left');
          D.text(ctx, sc.lo, cx + 22, ty + th - 6, pal.muted, '500 11px "JetBrains Mono", monospace', 'left');
          D.text(ctx, sc.name, cx, ty - 22, sc.c, '700 13px "Plus Jakarta Sans", sans-serif');
          D.pillLabel(ctx, sc.val, cx, ty + th + 42, D.alpha(sc.c, 0.14), sc.c, D.alpha(sc.c, 0.4));
        });
        return;
      }
      var list = s.cat === 'len'
        ? [{ l: 'km', v: D.fmt(s.val / 1000, 4), f: 0.25, c: pal.violet }, { l: 'm', v: D.fmt(s.val, 0), f: 0.5, c: pal.accent }, { l: 'cm', v: D.fmt(s.val * 100, 0), f: 0.75, c: pal.accent2 }, { l: 'mm', v: D.fmt(s.val * 1000, 0), f: 1, c: pal.amber }]
        : [{ l: 'kg', v: D.fmt(s.val / 1000, 4), f: 0.34, c: pal.violet }, { l: 'g', v: D.fmt(s.val, 0), f: 0.67, c: pal.accent }, { l: 'mg', v: D.fmt(s.val * 1000, 0), f: 1, c: pal.amber }];
      var pad = 42, stepY = (h - 90) / list.length;
      list.forEach(function (item, i) {
        var y = 42 + i * stepY;
        var bw = (w - pad * 2 - 150) * item.f * p;
        D.roundRect(ctx, pad + 64, y, Math.max(16, bw), Math.min(40, stepY - 18), 10);
        ctx.fillStyle = D.alpha(item.c, 0.22); ctx.fill();
        ctx.strokeStyle = item.c; ctx.lineWidth = 2; ctx.stroke();
        D.text(ctx, item.l, pad + 48, y + 20, item.c, '700 15px "JetBrains Mono", monospace', 'right');
        D.text(ctx, item.v + ' ' + item.l, pad + 78 + Math.max(16, bw), y + 20, pal.ink, '700 13.5px "JetBrains Mono", monospace', 'left');
        if (i < list.length - 1) {
          D.text(ctx, s.cat === 'len' ? (i === 0 ? '↓ ×1000' : (i === 1 ? '↓ ×100' : '↓ ×10')) : '↓ ×1000', pad + 110, y + stepY - 10, pal.muted, '600 11px "JetBrains Mono", monospace');
        }
      });
    }
  });

  /* 7. ANALOG CLOCK */
  L.register('clock', {
    continuous: true,
    liveInfo: true,
    controls: [
      { id: 'hr', label: 'Hours', type: 'range', min: 0, max: 11, step: 1, value: 10 },
      { id: 'min', label: 'Minutes', type: 'range', min: 0, max: 59, step: 1, value: 10 },
      { id: 'speed', label: 'Tick Speed', type: 'seg', value: 1, options: [{ v: 1, label: '1× Real' }, { v: 60, label: '60×' }, { v: 600, label: 'Fast' }] }
    ],
    presets: [
      { label: '3:00 (90°)', values: { hr: 3, min: 0, speed: 1 } },
      { label: '6:00 (180°)', values: { hr: 6, min: 0, speed: 1 } },
      { label: '10:10', values: { hr: 10, min: 10, speed: 1 } }
    ],
    info: function (s, _, el) {
      var totSec = s.hr * 3600 + s.min * 60 + Math.floor(el * s.speed);
      var hh = Math.floor(totSec / 3600) % 12;
      var mm = Math.floor(totSec / 60) % 60;
      var ss = totSec % 60;
      var hAng = (hh + mm / 60) * 30;
      var mAng = (mm + ss / 60) * 6;
      var diff = Math.abs(hAng - mAng); if (diff > 180) diff = 360 - diff;
      var pad2 = function (n) { return (n < 10 ? '0' : '') + n; };
      return {
        formula: (hh === 0 ? 12 : hh) + ':' + pad2(mm) + ':' + pad2(ss) + '   |   Angle = ' + D.fmt(diff, 1) + '°',
        sub: 'Live analog clock showing hour, minute & second hand angles',
        stats: [['Hour Angle', D.fmt(hAng, 1) + '°'], ['Minute Angle', D.fmt(mAng, 1) + '°'], ['Gap Angle', D.fmt(diff, 1) + '°'], ['Rule', '|30H − 5.5M|']],
        steps: [
          'Minute hand sweeps <code>360° ÷ 60 = 6°</code> per minute.',
          'Hour hand sweeps <code>360° ÷ 12 = 30°</code> per hour (plus <code>0.5°</code> every minute).',
          'Smaller angle between hands: <code>' + D.fmt(diff, 1) + '°</code>.'
        ]
      };
    },
    draw: function (ctx, w, h, s, _, el, pal, D) {
      D.dotGrid(ctx, w, h, 24, pal.grid);
      var cx = w / 2, cy = h / 2, r = Math.min(w, h) * 0.41;
      var totSec = s.hr * 3600 + s.min * 60 + el * s.speed;
      var hA = -Math.PI / 2 + ((totSec / 3600) % 12) * (Math.PI * 2 / 12);
      var mA = -Math.PI / 2 + ((totSec / 60) % 60) * (Math.PI * 2 / 60);
      var sA = -Math.PI / 2 + (totSec % 60) * (Math.PI * 2 / 60);

      // Clock face
      ctx.beginPath(); ctx.arc(cx, cy, r + 9, 0, Math.PI * 2);
      ctx.fillStyle = D.alpha(pal.accent, 0.14); ctx.fill();
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = pal.card; ctx.fill();
      ctx.strokeStyle = pal.accent; ctx.lineWidth = 3; ctx.stroke();

      // Shaded gap angle
      var dA = mA - hA;
      while (dA <= -Math.PI) dA += Math.PI * 2;
      while (dA > Math.PI) dA -= Math.PI * 2;
      ctx.beginPath(); ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, r * 0.42, hA, hA + dA, dA < 0);
      ctx.closePath();
      ctx.fillStyle = D.alpha(pal.amber, 0.22); ctx.fill();

      // Ticks & numbers
      for (var i = 0; i < 60; i++) {
        var a = -Math.PI / 2 + i * Math.PI * 2 / 60;
        var major = i % 5 === 0;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * (r - (major ? 14 : 7)), cy + Math.sin(a) * (r - (major ? 14 : 7)));
        ctx.lineTo(cx + Math.cos(a) * (r - 2), cy + Math.sin(a) * (r - 2));
        ctx.strokeStyle = major ? pal.ink : pal.muted;
        ctx.lineWidth = major ? 2.4 : 1; ctx.stroke();
        if (major) {
          var num = i === 0 ? 12 : i / 5;
          D.text(ctx, String(num), cx + Math.cos(a) * (r - 28), cy + Math.sin(a) * (r - 28), pal.ink, '700 14px "Plus Jakarta Sans", sans-serif');
        }
      }
      // Hands
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(hA) * r * 0.54, cy + Math.sin(hA) * r * 0.54);
      ctx.strokeStyle = pal.ink; ctx.lineWidth = 6.5; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(mA) * r * 0.76, cy + Math.sin(mA) * r * 0.76);
      ctx.strokeStyle = pal.accent; ctx.lineWidth = 4.2; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(sA) * r * 0.84, cy + Math.sin(sA) * r * 0.84);
      ctx.strokeStyle = pal.rose; ctx.lineWidth = 1.8; ctx.stroke();
      D.dot(ctx, cx, cy, 6, pal.rose, pal.card, 2);
      var deg = Math.abs(dA) * 180 / Math.PI;
      D.pillLabel(ctx, D.fmt(deg, 1) + '°', cx + Math.cos(hA + dA / 2) * (r * 0.56), cy + Math.sin(hA + dA / 2) * (r * 0.56), D.alpha(pal.amber, 0.18), pal.amber, pal.amber);
    }
  });
})();
