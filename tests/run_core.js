// Reads cases (JSON) from argv[2], runs the core, writes results JSON to stdout.
const S = require('../src/core.js'), CIE = require('../src/cie.js'), fs = require('fs');
const cases = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')), out = {};
for (const c of cases) {
  try {
    if (c.op === 'savgol') out[c.id] = Array.from(S.savgol(c.y, c.win, c.p, c.der, c.h));
    else if (c.op === 'peaks') out[c.id] = S.findPeaks(c.x, c.y, { minPromFrac: c.minPromFrac, sigma: 0 });
    else if (c.op === 'colour') out[c.id] = S.colour(CIE, c.x, c.y);
    else if (c.op === 'beer') out[c.id] = S.beerLambert(c.pts, c.l, c.origin);
    else if (c.op === 'parse') { const p = S.parse(c.text, c.name); out[c.id] = { x: p.x, series: p.series, guess: p.guess, dc: p.decimalComma, d: p.delimiter }; }
    else if (c.op === 'full') {
      const p = S.parse(c.text, c.name), res = [];
      p.series.forEach((s, k) => {
        const sp = S.prepare(p.x, s.y, c.xUnit || p.guess.xUnit, c.qty || p.guess.qty[k]);
        const a = S.analyse(sp, c.opts || { smoothNm: 4, minPromFrac: 0.02 }, CIE);
        res.push({ label: s.label, guess: p.guess, peaks: a.peaks.map(q => ({ lam: q.lam, E: q.E, y: q.y, prom: q.prom, fwhm: q.fwhm, fwhmE: q.fwhmE, truncated: q.truncated })),
                   edge: a.edge, colour: a.colour, warnings: a.warnings, sigma: a.sigma, step: a.step, range: a.range });
      });
      out[c.id] = res;
    }
  } catch (e) { out[c.id] = { error: String(e && e.message || e) }; }
}
process.stdout.write(JSON.stringify(out));
