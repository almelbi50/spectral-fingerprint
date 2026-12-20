"""Independent checks of src/core.js:
SciPy (savgol_filter, find_peaks/peak_prominences/peak_widths, linregress) and colour-science (CIE XYZ, Lab, dominant wavelength)."""
import json, os, subprocess, tempfile, sys
import numpy as np
from scipy.signal import savgol_filter, find_peaks, peak_prominences, peak_widths
from scipy.stats import linregress
import colour

HERE = os.path.dirname(os.path.abspath(__file__))
rng = np.random.default_rng(7)
cases, checks = [], []
def add(c, check): cases.append(c); checks.append((c['id'], check))

# 1. Savitzky–Golay vs scipy (mode='interp')
x = np.linspace(400, 700, 301); y = np.exp(-0.5 * ((x - 520) / 18) ** 2) + 0.02 * rng.standard_normal(x.size)
for win, p, der in [(11, 2, 0), (21, 3, 0), (11, 2, 1), (15, 3, 2)]:
    ref = savgol_filter(y, win, p, deriv=der, delta=1.0, mode='interp')
    add({'id': f'sg{win}{p}{der}', 'op': 'savgol', 'y': y.tolist(), 'win': win, 'p': p, 'der': der, 'h': 1.0},
        lambda r, ref=ref: np.max(np.abs(np.array(r) - ref)) < 1e-9 * max(1, np.max(np.abs(ref))) * 1e3)

# 2. peaks vs scipy on a smooth two-band curve with a rising UV edge
x2 = np.linspace(300, 800, 1001)
y2 = 0.8 * np.exp(-0.5 * ((x2 - 430) / 12) ** 2) + 0.6 * np.exp(-0.5 * ((x2 - 662) / 9) ** 2) + 2.0 * np.exp(-(x2 - 300) / 25)
pk, _ = find_peaks(y2, prominence=0.02 * (y2.max() - y2.min()))
prom = peak_prominences(y2, pk)[0]; wd = peak_widths(y2, pk, rel_height=0.5)
step = x2[1] - x2[0]
ref_pk = sorted([(p, pr, w * step) for p, pr, w in zip(pk, prom, wd[0])], key=lambda t: -t[1])
def chk_peaks(r, ref=ref_pk):
    if len(r) != len(ref): return False
    return all(abs(a['prom'] - b[1]) < 1e-9 and abs(a['fwhm'] - b[2]) < 1e-6 and abs(a['lam'] - x2[b[0]]) <= step for a, b in zip(r, ref))
add({'id': 'peaks', 'op': 'peaks', 'x': x2.tolist(), 'y': y2.tolist(), 'minPromFrac': 0.02}, chk_peaks)

# 3. Gaussian band: exact FWHM and position
for c0, fw in [(520.3, 50.0), (450.0, 12.0)]:
    g = np.exp(-0.5 * ((x2 - c0) / (fw / 2.354820045)) ** 2)
    add({'id': f'g{c0}', 'op': 'peaks', 'x': x2.tolist(), 'y': g.tolist(), 'minPromFrac': 0.02},
        lambda r, c0=c0, fw=fw: abs(r[0]['lam'] - c0) < 0.02 and abs(r[0]['fwhm'] - fw) < 0.02)

# 4. colour vs colour-science
cmfs = colour.MSDS_CMFS['CIE 1931 2 Degree Standard Observer']; D65 = colour.SDS_ILLUMINANTS['D65']
wl = np.arange(380, 781, 5.0)
wp = colour.XYZ_to_xy(colour.sd_to_XYZ(colour.SpectralDistribution(dict(zip(wl, np.ones_like(wl)))), cmfs.copy().align(colour.SpectralShape(380, 780, 5)), D65.copy().align(colour.SpectralShape(380, 780, 5)), method='Integration') / 100)
for name, T in [('flat', np.ones_like(wl) * 0.5),
                ('red', 0.05 + 0.9 / (1 + np.exp(-(wl - 600) / 10))),
                ('magenta', 1 - 0.9 * np.exp(-0.5 * ((wl - 540) / 30) ** 2)),
                ('blue', 0.05 + 0.9 * np.exp(-0.5 * ((wl - 460) / 25) ** 2))]:
    sd = colour.SpectralDistribution(dict(zip(wl, T)))
    XYZ = colour.sd_to_XYZ(sd, cmfs.copy().align(colour.SpectralShape(380, 780, 5)), D65.copy().align(colour.SpectralShape(380, 780, 5)), method='Integration')
    xy = colour.XYZ_to_xy(XYZ / 100); Lab = colour.XYZ_to_Lab(XYZ / 100, wp)
    try:
        dw = colour.dominant_wavelength(xy, wp, cmfs)
        dwl = float(dw[0]); comp = dwl < 0 or (np.allclose(dw[1], dw[2]) is False and False)
    except Exception: dwl = None
    def chk(r, XYZ=XYZ, xy=xy, Lab=Lab, dwl=dwl, name=name):
        ok = abs(r['X'] - XYZ[0]) < 0.02 and abs(r['Y'] - XYZ[1]) < 0.02 and abs(r['Z'] - XYZ[2]) < 0.02
        ok &= abs(r['L'] - Lab[0]) < 0.02 and abs(r['a'] - Lab[1]) < 0.05 and abs(r['b'] - Lab[2]) < 0.05
        if name != 'flat' and dwl is not None and not r['dom'].get('achromatic'):
            ok &= abs(abs(r['dom']['wl']) - abs(dwl)) < 1.0
        if not ok: print('   colour', name, 'tool', {k: r[k] for k in ('X', 'Y', 'Z', 'L', 'a', 'b')}, r['dom'], '| ref', XYZ, Lab, dwl)
        return ok
    add({'id': 'col_' + name, 'op': 'colour', 'x': wl.tolist(), 'y': T.tolist()}, chk)

# 5. Beer–Lambert vs linregress
c = np.array([2, 4, 6, 8, 10]) * 1e-6; A = 116000 * c + 0.004 + 0.003 * rng.standard_normal(5)
lr = linregress(c, A)
add({'id': 'beer', 'op': 'beer', 'pts': [{'c': float(a), 'A': float(b)} for a, b in zip(c, A)], 'l': 1.0, 'origin': False},
    lambda r: abs(r['slope'] - lr.slope) < 1e-6 * lr.slope and abs(r['se_slope'] - lr.stderr) < 1e-6 * lr.stderr and abs(r['r2'] - lr.rvalue ** 2) < 1e-12 and abs(r['se_intercept'] - lr.intercept_stderr) < 1e-9)

# 6. parsing
add({'id': 'p1', 'op': 'parse', 'name': 's', 'text': 'Wavelength (nm);%T\r\n800,0;91,2\r\n799,0;91,0\r\n798,0;90,7\r\n797,0;90,1\r\n'},
    lambda r: r['dc'] and r['x'][0] == 800.0 and r['series'][0]['y'][0] == 91.2 and r['guess']['qty'][0] == 'T%' and r['guess']['xUnit'] == 'nm')
add({'id': 'p2', 'op': 'parse', 'name': 's', 'text': 'nm\tS1\tS2\tS3\n400\t0.1\t0.2\t0.3\n401\t0.11\t0.21\t0.31\n402\t0.12\t0.22\t0.32\n'},
    lambda r: len(r['series']) == 3 and r['series'][2]['label'] == 'S3')
add({'id': 'p3', 'op': 'parse', 'name': 's', 'text': '٤٠٠ ٠٫١٢\n٤٠١ ٠٫١٣\n٤٠٢ −٠٫٠١\n'},
    lambda r: r['x'][0] == 400 and abs(r['series'][0]['y'][2] + 0.01) < 1e-12)

fd, path = tempfile.mkstemp(suffix='.json'); os.close(fd)
json.dump(cases, open(path, 'w'))
res = json.loads(subprocess.run(['node', os.path.join(HERE, 'run_core.js'), path], capture_output=True, text=True, check=True).stdout)
ok_all = True
for cid, chk in checks:
    r = res[cid]
    ok = (not (isinstance(r, dict) and 'error' in r)) and bool(chk(r))
    ok_all &= ok
    print(('PASS ' if ok else 'FAIL ') + cid, '' if ok else str(r)[:300])
print('ALL PASS' if ok_all else 'SOME FAILED'); sys.exit(0 if ok_all else 1)
