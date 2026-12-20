/* PHY-LAB Spectrophotometer Comparison — computation core (no DOM).
   Used by the web page and by the Node tests.
   Methods and their sources:
   - Absorbance A = −log10(T), Beer–Lambert A = ε l c ............ Swinehart (1962)
   - Photon energy E = hc/λ, hc/e = 1239.841984 eV·nm ............. CODATA 2018 exact constants
   - A and T are point quantities: no Jacobian on the energy axis .. Mooney & Kambhampati (2013)
   - Savitzky–Golay smoothing and derivatives ...................... Savitzky & Golay (1964)
   - Peak prominence and width at half prominence ................... Virtanen et al. (2020), SciPy find_peaks
   - Colour: CIE 1931 2°, illuminant D65, XYZ, xy, CIELAB, dominant wavelength, purity ... CIE 015:2018
   - sRGB swatch .................................................... IEC 61966-2-1:1999
   - Stray-light limit at high absorbance ............................ Sharpe (1984)                       */
(function (root) {
  'use strict';
  var HC = 1239.841984;                       // eV·nm
  var VERSION = '2.0';

  // ------------------------------------------------------------------ numbers
  var AR_DIGITS = '٠١٢٣٤٥٦٧٨٩', FA_DIGITS = '۰۱۲۳۴۵۶۷۸۹';
  function normDigits(s) {
    return s.replace(/[٠-٩]/g, function (d) { return AR_DIGITS.indexOf(d); })
            .replace(/[۰-۹]/g, function (d) { return FA_DIGITS.indexOf(d); })
            .replace(/٫/g, '.').replace(/[−–]/g, '-').replace(/ /g, ' ');
  }
  function num(tok, decComma) {
    if (tok == null) return NaN;
    var t = tok.trim().replace(/^"|"$/g, '');
    if (decComma) t = t.replace(',', '.');
    if (!/^[-+]?(\d+\.?\d*|\.\d+)([eE][-+]?\d+)?$/.test(t)) return NaN;
    return parseFloat(t);
  }

  // ------------------------------------------------------------------ parsing
  function splitLine(line, d) {
    if (d === 'ws') return line.trim().split(/\s+/);
    return line.split(d);
  }
  function parse(text, name) {
    text = normDigits(String(text).replace(/^﻿/, ''));
    var lines = text.split(/\r\n|\r|\n/), cands = ['\t', ';', ',', 'ws'], best = null;
    cands.forEach(function (d) {
      [false, true].forEach(function (dc) {
        if (dc && d === ',') return;
        var rows = 0, cols = {};
        for (var i = 0; i < lines.length; i++) {
          var p = splitLine(lines[i], d).filter(function (t) { return t.trim() !== ''; });
          if (p.length < 2) continue;
          var nn = 0;
          for (var j = 0; j < p.length; j++) if (!isNaN(num(p[j], dc))) nn++;
          if (nn === p.length) { rows++; cols[p.length] = (cols[p.length] || 0) + 1; }
        }
        var nc = 0, cnt = 0;
        for (var k in cols) if (cols[k] > cnt || (cols[k] === cnt && +k > nc)) { cnt = cols[k]; nc = +k; }
        if (!best || cnt > best.cnt || (cnt === best.cnt && nc > best.nc)) best = { d: d, dc: dc, cnt: cnt, nc: nc };
      });
    });
    if (!best || best.cnt < 3) throw new Error('nodata');
    var header = '', data = [], firstData = -1;
    for (var i = 0; i < lines.length; i++) {
      var p = splitLine(lines[i], best.d).filter(function (t) { return t.trim() !== ''; });
      if (p.length === best.nc && p.every(function (t) { return !isNaN(num(t, best.dc)); })) {
        if (firstData < 0) firstData = i;
        data.push(p.map(function (t) { return num(t, best.dc); }));
      } else if (firstData < 0 && lines[i].trim() !== '') header = lines[i];
    }
    var hdr = header ? splitLine(header, best.d === 'ws' ? (/\t/.test(header) ? '\t' : 'ws') : best.d)
      .map(function (s) { return s.trim().replace(/^"|"$/g, ''); }).filter(function (s) { return s !== ''; }) : [];
    var x = data.map(function (r) { return r[0]; }), series = [];
    for (var c = 1; c < best.nc; c++) {
      var lab = hdr.length === best.nc ? hdr[c] : (best.nc > 2 ? (name + ' · ' + c) : name);
      series.push({ label: lab, y: data.map(function (r) { return r[c]; }) });
    }
    var xh = hdr.length === best.nc ? hdr[0] : header;
    return { name: name, x: x, series: series, header: header, xHeader: xh,
             delimiter: best.d === 'ws' ? 'space' : best.d === '\t' ? 'tab' : best.d, decimalComma: best.dc,
             guess: { xUnit: guessXUnit(x, xh), qty: series.map(function (s) { return guessQty(s.y, hdr.length === best.nc ? s.label : header); }) } };
  }
  function guessXUnit(x, h) {
    h = h || '';
    if (/cm\s*\^?-1|cm⁻¹|cm-1|1\/cm|wavenumber|wave number/i.test(h)) return 'cm-1';
    if (/µm|μm|\bum\b|micron/i.test(h)) return 'um';
    if (/\beV\b|energy/i.test(h)) return 'eV';
    if (/nm|nanomet|wavelength|λ/i.test(h)) return 'nm';
    var mn = Math.min.apply(null, x), mx = Math.max.apply(null, x);
    if (mn >= 100 && mx <= 3500) return 'nm';
    if (mn > 0.15 && mx <= 3.5) return 'um';
    if (mn >= 400 && mx > 3500) return 'cm-1';
    return 'nm';
  }
  function guessQty(y, h) {
    h = h || '';
    var mx = -Infinity, mn = Infinity;
    for (var i = 0; i < y.length; i++) { if (y[i] > mx) mx = y[i]; if (y[i] < mn) mn = y[i]; }
    var pct = mx > 1.5;
    if (/refl|%\s*R\b|\bR\s*%|\bR\b/i.test(h)) return pct ? 'R%' : 'R';
    if (/transm|%\s*T\b|\bT\s*%|\bT\b/i.test(h)) return pct ? 'T%' : 'T';
    if (/abs|\bA\b|\bOD\b|optical density/i.test(h)) return 'A';
    if (mx > 101) return 'A';                    // molar absorptivity or arbitrary units
    if (mx > 6) return 'T%';
    return 'A';
  }
  function toNm(v, unit) {
    if (unit === 'um') return v * 1000;
    if (unit === 'cm-1') return 1e7 / v;
    if (unit === 'eV') return HC / v;
    return v;
  }

  // ------------------------------------------------------------------ helpers
  function median(a) { var b = a.slice().sort(function (p, q) { return p - q; }), n = b.length; return n ? (n % 2 ? b[(n - 1) / 2] : (b[n / 2 - 1] + b[n / 2]) / 2) : NaN; }
  function interp(xs, ys, x) {           // xs ascending
    var n = xs.length;
    if (x < xs[0] || x > xs[n - 1]) return NaN;
    var lo = 0, hi = n - 1;
    while (hi - lo > 1) { var m = (lo + hi) >> 1; if (xs[m] <= x) lo = m; else hi = m; }
    var t = xs[hi] === xs[lo] ? 0 : (x - xs[lo]) / (xs[hi] - xs[lo]);
    return ys[lo] + t * (ys[hi] - ys[lo]);
  }

  // ------------------------------------------------------------------ preparation
  /* sample: {x, y, xUnit, qty}. Returns a spectrum on an ascending uniform wavelength grid. */
  function prepare(x, y, xUnit, qty) {
    var warn = [], pts = [];
    for (var i = 0; i < x.length; i++) if (isFinite(x[i]) && isFinite(y[i])) pts.push([toNm(x[i], xUnit), y[i]]);
    if (pts.length < 10) throw new Error('fewpoints');
    pts.sort(function (a, b) { return a[0] - b[0]; });
    var u = [];                                       // merge duplicates
    for (i = 0; i < pts.length; i++) {
      if (u.length && Math.abs(pts[i][0] - u[u.length - 1][0]) < 1e-9) { var l = u[u.length - 1]; l[1] = (l[1] * l[2] + pts[i][1]) / (l[2] + 1); l[2]++; }
      else u.push([pts[i][0], pts[i][1], 1]);
    }
    var lx = u.map(function (p) { return p[0]; }), ly = u.map(function (p) { return p[1]; });
    var d = []; for (i = 1; i < lx.length; i++) d.push(lx[i] - lx[i - 1]);
    var step = median(d), dmax = Math.max.apply(null, d), dmin = Math.min.apply(null, d);
    var uniform = (dmax - dmin) <= 0.02 * step;
    if (xUnit !== 'nm' && xUnit) warn.push({ k: 'converted', v: xUnit });
    if (!uniform) {
      if (xUnit === 'nm' || !xUnit) warn.push({ k: 'nonuniform' });
      step = Math.max(step, (lx[lx.length - 1] - lx[0]) / 20000);
      var gx = [], gy = [];
      for (var w = lx[0]; w <= lx[lx.length - 1] + 1e-9; w += step) { gx.push(w); gy.push(interp(lx, ly, w)); }
      lx = gx; ly = gy;
    }
    // quantities
    var A = new Array(lx.length), T = new Array(lx.length), R = null, base = qty;
    var nNonPos = 0, nNeg = 0;
    for (i = 0; i < lx.length; i++) {
      var v = ly[i];
      if (qty === 'T%' || qty === 'T') {
        var t = qty === 'T%' ? v / 100 : v;
        T[i] = t;
        if (t <= 0) { nNonPos++; t = 1e-6; }
        A[i] = -Math.log10(t);
      } else if (qty === 'R%' || qty === 'R') {
        if (!R) R = new Array(lx.length);
        R[i] = qty === 'R%' ? v / 100 : v; A[i] = NaN; T[i] = NaN;
      } else { A[i] = v; T[i] = Math.pow(10, -v); if (v < -0.02) nNeg++; }
    }
    if (nNonPos) warn.push({ k: 'tnonpos', v: nNonPos });
    if (nNeg) warn.push({ k: 'aneg', v: nNeg });
    return { lam: lx, A: A, T: T, R: R, kind: R ? 'R' : 'A', step: step, qty: base, warnings: warn };
  }

  // ------------------------------------------------------------------ Savitzky–Golay
  function solve(M, b) {                     // Gaussian elimination, small systems
    var n = b.length, a = M.map(function (r, i) { return r.concat([b[i]]); });
    for (var c = 0; c < n; c++) {
      var p = c; for (var r = c + 1; r < n; r++) if (Math.abs(a[r][c]) > Math.abs(a[p][c])) p = r;
      var tmp = a[c]; a[c] = a[p]; a[p] = tmp;
      for (r = 0; r < n; r++) if (r !== c) { var f = a[r][c] / a[c][c]; for (var k = c; k <= n; k++) a[r][k] -= f * a[c][k]; }
    }
    return a.map(function (r, i) { return r[n] / r[i]; });
  }
  /* Local polynomial (order p) least squares in a window of `win` points around each point;
     derivative `der` (0, 1, 2) per unit of x-step h. Edges use the nearest full window (as scipy mode='interp'). */
  function savgol(y, win, p, der, h) {
    var n = y.length; der = der || 0; h = h || 1;
    if (win < p + 2) win = p + 2 + ((p + 2) % 2 === 0 ? 1 : 0);
    if (win % 2 === 0) win++;
    if (win > n) win = n % 2 ? n : n - 1;
    var half = (win - 1) / 2, out = new Array(n), cache = {};
    function coeffs(off) {                    // evaluation offset from window centre
      if (cache[off]) return cache[off];
      var ATA = [], i, j, k;
      for (i = 0; i <= p; i++) { ATA.push([]); for (j = 0; j <= p; j++) { var s = 0; for (k = -half; k <= half; k++) s += Math.pow(k, i + j); ATA[i].push(s); } }
      var w = [];
      for (k = -half; k <= half; k++) {        // weight of y[k] for the derivative at `off`
        var e = []; for (i = 0; i <= p; i++) e.push(Math.pow(k, i));
        var c = solve(ATA, e), val = 0;
        for (i = der; i <= p; i++) { var f = 1; for (var q = 0; q < der; q++) f *= (i - q); val += c[i] * f * Math.pow(off, i - der); }
        w.push(val);
      }
      cache[off] = w; return w;
    }
    for (var i = 0; i < n; i++) {
      var c0 = Math.min(Math.max(i, half), n - 1 - half), w = coeffs(i - c0), s = 0;
      for (var k = -half; k <= half; k++) s += w[k + half] * y[c0 + k];
      out[i] = s / Math.pow(h, der);
    }
    out.centre = coeffs(0)[half];
    return out;
  }
  function winPoints(widthNm, step) { var w = Math.round(widthNm / step); if (w % 2 === 0) w++; return Math.max(5, w); }

  // ------------------------------------------------------------------ noise
  function noiseSigma(y, ys, c0) {
    var r = []; for (var i = 0; i < y.length; i++) if (isFinite(y[i]) && isFinite(ys[i])) r.push(y[i] - ys[i]);
    var m = median(r), mad = median(r.map(function (v) { return Math.abs(v - m); }));
    var f = 1 - (isFinite(c0) ? c0 : 0); if (f < 0.05) f = 0.05;
    return 1.4826 * mad / Math.sqrt(f);
  }

  // ------------------------------------------------------------------ peaks (SciPy definitions)
  function localMaxima(y) {
    var out = [], i = 1, n = y.length;
    while (i < n - 1) {
      if (y[i - 1] < y[i]) {
        var ahead = i + 1;
        while (ahead < n - 1 && y[ahead] === y[i]) ahead++;
        if (y[ahead] < y[i]) { out.push((i + ahead - 1) >> 1); i = ahead; continue; }
      }
      i++;
    }
    return out;
  }
  function prominence(y, p) {
    var i, lmin = y[p], rmin = y[p], li = p, ri = p;
    for (i = p; i >= 0; i--) { if (y[i] > y[p]) break; if (y[i] < lmin) { lmin = y[i]; li = i; } }
    var lb = i < 0 ? 0 : i;
    for (i = p; i < y.length; i++) { if (y[i] > y[p]) break; if (y[i] < rmin) { rmin = y[i]; ri = i; } }
    var base = Math.max(lmin, rmin);
    return { prom: y[p] - base, base: base, lbase: li, rbase: ri, lOpen: lb === 0 && li === 0, rOpen: ri === y.length - 1 };
  }
  function widthAt(x, y, p, pr, rel) {
    var h = y[p] - rel * pr.prom, i, xl, xr, tl = false, tr = false;
    for (i = p; i > pr.lbase && y[i] > h; i--);
    if (y[i] <= h && i < p) xl = x[i] + (h - y[i]) / (y[i + 1] - y[i]) * (x[i + 1] - x[i]);
    else { xl = x[i]; tl = true; }
    for (i = p; i < pr.rbase && y[i] > h; i++);
    if (y[i] <= h && i > p) xr = x[i] - (h - y[i]) / (y[i - 1] - y[i]) * (x[i] - x[i - 1]);
    else { xr = x[i]; tr = true; }
    return { xl: xl, xr: xr, h: h, truncated: tl || tr };
  }
  /* y: curve to search (smoothed). opts: {minPromFrac, sigma}. */
  function findPeaks(lam, ys, opts) {
    opts = opts || {};
    var fin = ys.filter(isFinite), range = Math.max.apply(null, fin) - Math.min.apply(null, fin);
    var thr = Math.max((opts.minPromFrac == null ? 0.02 : opts.minPromFrac) * range, 5 * (opts.sigma || 0));
    var peaks = [];
    localMaxima(ys).forEach(function (p) {
      var pr = prominence(ys, p);
      if (!(pr.prom >= thr) || pr.prom <= 0) return;
      // sub-sample position: parabola through the three points
      var a = ys[p - 1], b = ys[p], c = ys[p + 1], den = a - 2 * b + c, dx = den !== 0 ? 0.5 * (a - c) / den : 0;
      if (Math.abs(dx) > 1) dx = 0;
      var step = lam[p + 1] - lam[p], lp = lam[p] + dx * step, yp = b - 0.25 * (a - c) * dx;
      // position: least-squares parabola over the top of the band (points above base + 0.8·prominence),
      // which averages the noise that a three-point vertex follows; kept only if the vertex lies inside that span
      var cut = pr.base + 0.8 * pr.prom, lo = p, hi = p;
      while (lo > 0 && ys[lo - 1] >= cut) lo--;
      while (hi < ys.length - 1 && ys[hi + 1] >= cut) hi++;
      if (hi - lo >= 4) {
        var s0 = 0, s1 = 0, s2 = 0, s3 = 0, s4 = 0, t0 = 0, t1 = 0, t2 = 0;
        for (var k = lo; k <= hi; k++) { var u = k - p, v = ys[k], u2 = u * u; s0++; s1 += u; s2 += u2; s3 += u2 * u; s4 += u2 * u2; t0 += v; t1 += v * u; t2 += v * u2; }
        var M = [[s4, s3, s2, t2], [s3, s2, s1, t1], [s2, s1, s0, t0]];
        for (var r = 0; r < 3; r++) for (var q = r + 1; q < 3; q++) { var fct = M[q][r] / M[r][r]; for (var cc = r; cc < 4; cc++) M[q][cc] -= fct * M[r][cc]; }
        var C2 = M[2][3] / M[2][2], B2 = (M[1][3] - M[1][2] * C2) / M[1][1], A2 = (M[0][3] - M[0][1] * B2 - M[0][2] * C2) / M[0][0];
        var uv = A2 < 0 ? -B2 / (2 * A2) : NaN;
        if (uv >= lo - p && uv <= hi - p) { lp = lam[p] + uv * step; yp = A2 * uv * uv + B2 * uv + C2; }
      }
      var w = widthAt(lam, ys, p, pr, 0.5);
      peaks.push({ i: p, lam: lp, E: HC / lp, y: yp, prom: pr.prom, base: pr.base,
                   fwhm: w.xr - w.xl, xl: w.xl, xr: w.xr, half: w.h,
                   fwhmE: HC / w.xl - HC / w.xr, truncated: w.truncated });
    });
    peaks.sort(function (p, q) { return q.prom - p.prom; });
    return peaks;
  }

  // ------------------------------------------------------------------ absorption edge
  /* Photon energy of the steepest rise of A with E (inflection of the edge), from the SG first derivative.
     Not a band gap: that needs a Tauc analysis. */
  function edge(lam, A, step, win) {
    var d = savgol(A, win, 2, 1, step), best = -Infinity, bi = -1, n = lam.length, m = Math.max(2, Math.round(0.03 * n));
    for (var i = m; i < n - m; i++) {
      var dAdE = -d[i] * lam[i] * lam[i] / HC;   // dA/dE = dA/dλ · dλ/dE
      if (dAdE > best) { best = dAdE; bi = i; }
    }
    if (bi < 0 || !(best > 0)) return null;
    return { lam: lam[bi], E: HC / lam[bi], slope: best };
  }

  // ------------------------------------------------------------------ colour (CIE 015:2018)
  var M_SRGB = [[3.2406, -1.5372, -0.4986], [-0.9689, 1.8758, 0.0415], [0.0557, -0.2040, 1.0570]];
  function cieTables(cie) {
    if (cie._w) return cie._w;
    var k = 0, X = 0, Y = 0, Z = 0;
    cie.rows.forEach(function (r) { k += r[4] * r[2]; });
    k = 100 / k;
    cie.rows.forEach(function (r) { X += k * r[4] * r[1]; Y += k * r[4] * r[2]; Z += k * r[4] * r[3]; });
    cie._w = { k: k, X: X, Y: Y, Z: Z, x: X / (X + Y + Z), y: Y / (X + Y + Z) };
    return cie._w;
  }
  function labF(t) { var e = 216 / 24389; return t > e ? Math.cbrt(t) : (24389 / 27 * t + 16) / 116; }
  function segIntersect(px, py, dx, dy, ax, ay, bx, by) {        // ray p + t·d with segment a–b
    var ex = bx - ax, ey = by - ay, den = dx * ey - dy * ex;
    if (Math.abs(den) < 1e-14) return null;
    var t = ((ax - px) * ey - (ay - py) * ex) / den, u = ((ax - px) * dy - (ay - py) * dx) / den;
    return (t > 0 && u >= 0 && u <= 1) ? { t: t, u: u } : null;
  }
  function dominant(cie, x, y) {
    var w = cieTables(cie), dx = x - w.x, dy = y - w.y, dist = Math.hypot(dx, dy);
    if (dist < 0.004) return { achromatic: true };
    var L = cie.locus, best = null;
    function hit(sx, sy) {
      var b = null;
      for (var i = 0; i + 1 < L.length; i++) {
        var r = segIntersect(w.x, w.y, sx, sy, L[i][1], L[i][2], L[i + 1][1], L[i + 1][2]);
        if (r && (!b || r.t < b.t)) b = { t: r.t, wl: L[i][0] + r.u * (L[i + 1][0] - L[i][0]), purple: false };
      }
      var a = L[0], z = L[L.length - 1], rp = segIntersect(w.x, w.y, sx, sy, a[1], a[2], z[1], z[2]);
      if (rp && (!b || rp.t < b.t)) b = { t: rp.t, purple: true };
      return b;
    }
    best = hit(dx, dy);
    if (!best) return null;
    if (!best.purple) return { wl: best.wl, purity: dist / (best.t * Math.hypot(dx, dy)), complementary: false };
    var opp = hit(-dx, -dy);
    return { wl: opp ? opp.wl : NaN, purity: dist / (best.t * Math.hypot(dx, dy)), complementary: true };
  }
  /* lam ascending (nm), f: transmittance or reflectance factor (0–1). */
  function colour(cie, lam, f) {
    var lo = lam[0], hi = lam[lam.length - 1], approx = false;
    if (lo > 400 || hi < 700) return null;
    if (lo > 380 || hi < 780) approx = true;          // ends extended with the nearest measured value
    var w = cieTables(cie), X = 0, Y = 0, Z = 0;
    cie.rows.forEach(function (r) {
      var v = r[0] < lo ? f[0] : r[0] > hi ? f[f.length - 1] : interp(lam, f, r[0]);
      v = Math.max(0, v);
      X += w.k * r[4] * r[1] * v; Y += w.k * r[4] * r[2] * v; Z += w.k * r[4] * r[3] * v;
    });
    var s = X + Y + Z, x = s ? X / s : w.x, y = s ? Y / s : w.y;
    var L = 116 * labF(Y / w.Y) - 16, a = 500 * (labF(X / w.X) - labF(Y / w.Y)), b = 200 * (labF(Y / w.Y) - labF(Z / w.Z));
    var rgb = M_SRGB.map(function (m) { return (m[0] * X + m[1] * Y + m[2] * Z) / 100; }), clip = false;
    var hex = '#' + rgb.map(function (c) {
      if (c < 0 || c > 1) clip = true;
      c = Math.min(1, Math.max(0, c));
      c = c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055;
      var h = Math.round(c * 255).toString(16); return h.length < 2 ? '0' + h : h;
    }).join('');
    return { X: X, Y: Y, Z: Z, x: x, y: y, L: L, a: a, b: b, hex: hex, outOfGamut: clip, approx: approx, dom: dominant(cie, x, y) };
  }

  // ------------------------------------------------------------------ Beer–Lambert
  /* pts: [{c, A}], l in cm. Ordinary least squares A = m c + b (or b = 0). ε = m / l. */
  function beerLambert(pts, l, origin) {
    var n = pts.length; if (n < 2) return null;
    var sx = 0, sy = 0, sxx = 0, sxy = 0, i;
    pts.forEach(function (p) { sx += p.c; sy += p.A; sxx += p.c * p.c; sxy += p.c * p.A; });
    var m, b, se_m = NaN, se_b = NaN, ssr = 0, sst = 0, mx = sx / n, my = sy / n;
    if (origin) { m = sxy / sxx; b = 0; }
    else { var Sxx = sxx - n * mx * mx; m = (sxy - n * mx * my) / Sxx; b = my - m * mx; }
    pts.forEach(function (p) { var r = p.A - (m * p.c + b); ssr += r * r; sst += (p.A - (origin ? 0 : my)) * (p.A - (origin ? 0 : my)); });
    var dof = n - (origin ? 1 : 2);
    if (dof > 0) {
      var s2 = ssr / dof;
      if (origin) se_m = Math.sqrt(s2 / sxx);
      else { var Sx = sxx - n * mx * mx; se_m = Math.sqrt(s2 / Sx); se_b = Math.sqrt(s2 * (1 / n + mx * mx / Sx)); }
    }
    return { n: n, slope: m, intercept: b, se_slope: se_m, se_intercept: se_b, r2: sst > 0 ? 1 - ssr / sst : NaN,
             eps: m / l, se_eps: se_m / l, origin: !!origin };
  }

  // ------------------------------------------------------------------ similarity
  function similarity(l1, y1, l2, y2) {
    var lo = Math.max(l1[0], l2[0]), hi = Math.min(l1[l1.length - 1], l2[l2.length - 1]);
    if (hi - lo <= 0) return NaN;
    var a = [], b = [];
    for (var i = 0; i < l1.length; i++) if (l1[i] >= lo && l1[i] <= hi) { var v = interp(l2, y2, l1[i]); if (isFinite(v) && isFinite(y1[i])) { a.push(y1[i]); b.push(v); } }
    var n = a.length; if (n < 5) return NaN;
    var ma = a.reduce(function (s, v) { return s + v; }, 0) / n, mb = b.reduce(function (s, v) { return s + v; }, 0) / n, sab = 0, saa = 0, sbb = 0;
    for (i = 0; i < n; i++) { sab += (a[i] - ma) * (b[i] - mb); saa += (a[i] - ma) * (a[i] - ma); sbb += (b[i] - mb) * (b[i] - mb); }
    return sab / Math.sqrt(saa * sbb);
  }

  // ------------------------------------------------------------------ full analysis of one spectrum
  /* opts: {smoothNm, minPromFrac, aLimit} */
  function analyse(sp, opts, cie) {
    opts = opts || {};
    var y = sp.kind === 'R' ? sp.R : sp.A, warn = sp.warnings.slice();
    var win = opts.smoothNm > 0 ? winPoints(opts.smoothNm, sp.step) : 0;
    var ys = win ? savgol(y, win, 2, 0, 1) : y.slice();
    var wNoise = winPoints(Math.max(opts.smoothNm || 0, 4 * sp.step), sp.step);
    var ysN = savgol(y, wNoise, 2, 0, 1), sigma = noiseSigma(y, ysN, ysN.centre);
    var peaks = findPeaks(sp.lam, ys, { minPromFrac: opts.minPromFrac, sigma: sigma });
    // the noise is not uniform (absorbance from a small transmittance is far noisier), so each band must also
    // stand 5σ above the noise measured around it: 1.4826·MAD of the residuals over the band ± its width (≥ 15 points)
    var n0 = y.length, cN = 1 - (isFinite(ysN.centre) ? ysN.centre : 0); if (cN < 0.05) cN = 0.05;
    peaks = peaks.filter(function (p) {
      var w = Math.max(15, Math.round((p.fwhm || 0) / sp.step)), a = Math.max(0, p.i - w), b = Math.min(n0 - 1, p.i + w), r = [];
      for (var k = a; k <= b; k++) if (isFinite(y[k]) && isFinite(ysN[k])) r.push(y[k] - ysN[k]);
      var m = median(r), sl = 1.4826 * median(r.map(function (v) { return Math.abs(v - m); })) / Math.sqrt(cN);
      return !(p.prom < 5 * sl);
    });
    var aLimit = opts.aLimit || 3, nHigh = 0;
    if (sp.kind === 'A') for (var i = 0; i < y.length; i++) if (y[i] > aLimit) nHigh++;
    if (nHigh) warn.push({ k: 'ahigh', v: nHigh, lim: aLimit });
    var main = peaks[0] || null;
    if (main && main.prom < 10 * sigma) warn.push({ k: 'lowsnr', v: main.prom / sigma });
    if (main && main.truncated) warn.push({ k: 'truncated' });
    if (!peaks.length) warn.push({ k: 'nopeak' });
    var fT = sp.kind === 'R' ? sp.R : sp.T;
    var col = cie ? colour(cie, sp.lam, fT) : null;
    if (cie && !col) warn.push({ k: 'nocolour' });
    var ed = sp.kind === 'A' ? edge(sp.lam, sp.A, sp.step, winPoints(Math.max(opts.smoothNm || 0, 4), sp.step)) : null;
    // the steepest rise on the red flank of a band is not an absorption edge: keep the edge only outside the bands
    if (ed && peaks.some(function (p) { return ed.lam >= p.xl - 0.5 * p.fwhm && ed.lam <= p.xr + 0.5 * p.fwhm; })) ed = null;
    var mx = -Infinity, imx = 0;
    for (i = 0; i < y.length; i++) if (y[i] > mx) { mx = y[i]; imx = i; }
    return { smooth: ys, win: win, sigma: sigma, peaks: peaks, main: main, colour: col, edge: ed,
             range: [sp.lam[0], sp.lam[sp.lam.length - 1]], step: sp.step, maxPoint: { lam: sp.lam[imx], y: mx },
             snr: main ? main.prom / sigma : NaN, warnings: warn };
  }

  var api = { VERSION: VERSION, HC: HC, parse: parse, guessXUnit: guessXUnit, guessQty: guessQty, toNm: toNm,
              prepare: prepare, savgol: savgol, winPoints: winPoints, noiseSigma: noiseSigma, findPeaks: findPeaks,
              edge: edge, colour: colour, dominant: dominant, cieTables: cieTables, beerLambert: beerLambert,
              similarity: similarity, analyse: analyse, interp: interp, median: median, normDigits: normDigits };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.PLSpec = api;
})(this);
