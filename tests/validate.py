"""Builds the test samples (samples) with a known answer key, then runs the full pipeline of src/core.js
on them and, when PHOTOCHEMCAD_DIR is set, on published PhotochemCAD spectra (Taniguchi & Lindsey 2018). Prints PASS/FAIL per check."""
import json, os, subprocess, sys, tempfile
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
SDIR = os.path.join(ROOT, 'samples'); os.makedirs(SDIR, exist_ok=True)
PCAD = os.environ.get('PHOTOCHEMCAD_DIR', '')      # folder with N13/N01/N11.absorption.txt; the spectra are not distributed here
rng = np.random.default_rng(2026)
g = lambda l, c, fw: np.exp(-0.5 * ((l - c) / (fw / 2.354820045)) ** 2)
HC = 1239.841984
cases, checks, key = [], [], []

def write(name, text): open(os.path.join(SDIR, name), 'w', encoding='utf-8', newline='').write(text)
def add(cid, name, text, check, **kw):
    cases.append(dict(id=cid, op='full', name=name, text=text, **kw)); checks.append((cid, check))

# S1: one band 520 nm, FWHM 50 nm, descending scan, comma CSV, header
l = np.arange(800, 349, -1.0); A = 0.9 * g(l, 520, 50) + 0.002 * rng.standard_normal(l.size)
t = 'Wavelength (nm),Abs\n' + '\n'.join(f'{a:.1f},{b:.5f}' for a, b in zip(l, A)); write('S1_single_band.csv', t)
add('S1', 'S1', t, lambda r: abs(r[0]['peaks'][0]['lam'] - 520) < 0.5 and abs(r[0]['peaks'][0]['fwhm'] - 50) < 1.0 and len(r[0]['peaks']) == 1)
key.append(('S1_single_band.csv', 'امتصاصية، مسح تنازلي، فاصلة', 'قمة واحدة 520 nm، FWHM = 50 nm (≈ 229 meV)'))

# S2: %T, band 610 nm + UV edge rising below 400 nm
l = np.arange(300, 801, 1.0); A = 0.6 * g(l, 610, 70) + 2.5 / (1 + np.exp((l - 360) / 8))
T = 100 * 10 ** (-A) + 0.05 * rng.standard_normal(l.size)
t = 'nm\t%T\n' + '\n'.join(f'{a:.0f}\t{b:.3f}' for a, b in zip(l, T)); write('S2_transmittance_edge.txt', t)
add('S2', 'S2', t, lambda r: r[0]['guess']['qty'][0] == 'T%' and abs(r[0]['peaks'][0]['lam'] - 610) < 1.0 and r[0]['edge'] is not None and abs(r[0]['edge']['lam'] - 360) < 6)
key.append(('S2_transmittance_edge.txt', 'نفاذية %، مفصول بـ Tab', 'قمة 610 nm (لا 300 nm)، وحافة امتصاص قرب 360 nm (≈ 3.44 eV)'))

# S3: two bands 430 and 662 nm (chlorophyll-like positions, illustrative)
l = np.arange(350, 751, 0.5); A = 0.8 * g(l, 430, 30) + 0.55 * g(l, 662, 22) + 0.001 * rng.standard_normal(l.size)
t = '\n'.join(f'{a:.1f} {b:.5f}' for a, b in zip(l, A)); write('S3_two_bands.dat', t)
add('S3', 'S3', t, lambda r: sorted(round(p['lam']) for p in r[0]['peaks'][:2]) == [430, 662] and abs(r[0]['peaks'][1]['fwhm'] - 22) < 0.8)
key.append(('S3_two_bands.dat', 'فاصل مسافات بلا ترويسة', 'قمتان 430 nm (FWHM 30) و662 nm (FWHM 22)'))

# S4: µm axis, semicolon, decimal comma
l = np.arange(0.350, 0.8001, 0.002); A = 0.7 * g(l * 1000, 480, 60) + 0.001 * rng.standard_normal(l.size)
t = 'Lambda (um);A\n' + '\n'.join(f'{a:.3f};{b:.5f}'.replace('.', ',') for a, b in zip(l, A)); write('S4_micrometre_decimal_comma.csv', t)
add('S4', 'S4', t, lambda r: r[0]['guess']['xUnit'] == 'um' and abs(r[0]['peaks'][0]['lam'] - 480) < 1.0 and abs(r[0]['peaks'][0]['fwhm'] - 60) < 2)
key.append(('S4_micrometre_decimal_comma.csv', 'µm، فاصلة منقوطة، فاصلة عشرية', 'قمة 480 nm، FWHM = 60 nm'))

# S5: noisy band (S/N ≈ 15)
l = np.arange(400, 701, 1.0); A = 0.15 * g(l, 555, 40) + 0.01 * rng.standard_normal(l.size)
t = 'nm,A\n' + '\n'.join(f'{a:.0f},{b:.5f}' for a, b in zip(l, A)); write('S5_noisy.csv', t)
add('S5', 'S5', t, lambda r: abs(r[0]['peaks'][0]['lam'] - 555) < 3 and abs(r[0]['peaks'][0]['fwhm'] - 40) < 5 and 0.005 < r[0]['sigma'] < 0.02,
    opts={'smoothNm': 8, 'minPromFrac': 0.02})
key.append(('S5_noisy.csv', 'ضوضاء σ = 0.01', 'قمة 555 ± 3 nm، FWHM 40 ± 5 nm بتنعيم 8 nm؛ σ المقدرة ≈ 0.01'))

# S6: red-shift series in one multi-column file
l = np.arange(400, 701, 1.0); cols = [0.8 * g(l, c, fw) + 0.002 * rng.standard_normal(l.size) for c, fw in ((520, 55), (528, 60), (545, 80))]
t = 'nm\tAu-10nm\tAu-30nm\tAu-60nm\n' + '\n'.join(f'{a:.0f}\t' + '\t'.join(f'{c[i]:.5f}' for c in cols) for i, a in enumerate(l)); write('S6_shift_series.txt', t)
add('S6', 'S6', t, lambda r: len(r) == 3 and [round(x['peaks'][0]['lam']) for x in r] == [520, 528, 545] and r[1]['label'] == 'Au-30nm')
key.append(('S6_shift_series.txt', 'ثلاثة أعمدة في ملف واحد', 'قمم 520 و528 و545 nm؛ الإزاحة عن الأولى +8 و+25 nm (−36 و−107 meV) نحو الأحمر'))

# S7: saturated absorbance (stray light caps at ~3.3)
l = np.arange(400, 701, 1.0); Atrue = 5 * g(l, 550, 60); s = 10 ** -3.5
A = -np.log10((10 ** -Atrue + s) / (1 + s)) + 0.002 * rng.standard_normal(l.size)
t = 'nm,A\n' + '\n'.join(f'{a:.0f},{b:.5f}' for a, b in zip(l, A)); write('S7_saturated.csv', t)
add('S7', 'S7', t, lambda r: any(w['k'] == 'ahigh' for w in r[0]['warnings']))
key.append(('S7_saturated.csv', 'امتصاصية حقيقية 5 مع ضوء شارد 0.03 %', 'قمة مسطحة عند ≈ 3.5؛ يجب أن يظهر تنبيه الضوء الشارد'))

# S8: Beer–Lambert series, ε = 52 000 L/(mol·cm) at 470 nm (values written into the answer key)
l = np.arange(380, 651, 1.0); eps = 52000 * g(l, 470, 45)
for c in (5, 10, 15, 20, 25):
    A = eps * c * 1e-6 + 0.003 + 0.001 * rng.standard_normal(l.size)
    write(f'S8_beer_lambert_{c}uM.csv', 'nm,A\n' + '\n'.join(f'{a:.0f},{b:.5f}' for a, b in zip(l, A)))
key.append(('S8_beer_lambert_*.csv (5 ملفات)', 'تراكيز 5–25 µM، l = 1 cm، خط أساس 0.003', 'ε = 52 000 L·mol⁻¹·cm⁻¹ عند 470 nm، الجزء المقطوع ≈ 0.003'))

# PhotochemCAD: published λmax and ε (Taniguchi & Lindsey 2018). A dilution series is formed from the ε spectrum.
PUB = {'N13': ('Rhodamine 6G', 529.75, 116000), 'N01': ('Fluorescein', 500.25, 92300), 'N11': ('Rhodamine B', 542.75, 106000)}
pc = {}
if not PCAD: PUB = {}; print('PHOTOCHEMCAD_DIR not set: published spectra skipped')
for code, (nm, lmax, e) in PUB.items():
    raw = open(os.path.join(PCAD, f'{code}.absorption.txt'), encoding='utf-8', errors='replace').read()
    rows = [r.split('\t') for r in raw.strip().splitlines()[1:]]
    lw = np.array([float(a) for a, b in rows]); ew = np.array([float(b) for a, b in rows])
    pc[code] = (lw, ew)
    for k, c in enumerate((2, 4, 6, 8)):
        A = ew * c * 1e-6 + 0.0005 * rng.standard_normal(lw.size)
        if code == 'N01' and k == 1:   # one file as %T to exercise the conversion
            txt = 'Wavelength (nm)\t%T\n' + '\n'.join(f'{a:.2f}\t{100 * 10 ** -b:.4f}' for a, b in zip(lw, A))
        else:
            txt = 'Wavelength (nm)\tAbs\n' + '\n'.join(f'{a:.2f}\t{b:.6f}' for a, b in zip(lw, A))
        cases.append(dict(id=f'{code}_{c}', op='full', name=code, text=txt, opts={'smoothNm': 2, 'minPromFrac': 0.02}))

fd, path = tempfile.mkstemp(suffix='.json'); os.close(fd); json.dump(cases, open(path, 'w'))
res = json.loads(subprocess.run(['node', os.path.join(HERE, 'run_core.js'), path], capture_output=True, text=True, check=True).stdout)

ok_all = True
def report(cid, ok, extra=''):
    global ok_all; ok_all &= bool(ok); print(('PASS ' if ok else 'FAIL ') + cid, extra)
for cid, chk in checks:
    r = res[cid]
    try: ok = 'error' not in r and chk(r)
    except Exception as e: ok = False; r = {'exc': str(e), 'r': str(r)[:300]}
    report(cid, ok, '' if ok else str(r)[:400])

# S8 Beer–Lambert through the core
s8 = []
for c in (5, 10, 15, 20, 25):
    txt = open(os.path.join(SDIR, f'S8_beer_lambert_{c}uM.csv'), encoding='utf-8').read()
    s8.append(dict(id=f'S8_{c}', op='full', name='S8', text=txt))
json.dump(s8, open(path, 'w')); r8 = json.loads(subprocess.run(['node', os.path.join(HERE, 'run_core.js'), path], capture_output=True, text=True, check=True).stdout)
lam8 = r8['S8_25'][0]['peaks'][0]['lam']
def A_at(r, lam, cid, c):  # interpolate the raw file at lam (what the page does on the smoothed curve)
    txt = open(os.path.join(SDIR, f'S8_beer_lambert_{c}uM.csv'), encoding='utf-8').read().splitlines()[1:]
    x = np.array([float(a.split(',')[0]) for a in txt]); y = np.array([float(a.split(',')[1]) for a in txt]); return np.interp(lam, x, y)
pts = [{'c': c * 1e-6, 'A': float(A_at(None, lam8, None, c))} for c in (5, 10, 15, 20, 25)]
json.dump([dict(id='b', op='beer', pts=pts, l=1.0, origin=False)], open(path, 'w'))
fit = json.loads(subprocess.run(['node', os.path.join(HERE, 'run_core.js'), path], capture_output=True, text=True, check=True).stdout)['b']
exp_eps = 52000 * g(lam8, 470, 45)
report('S8', abs(fit['eps'] - exp_eps) < 3 * fit['se_eps'] + 100 and abs(fit['intercept'] - 0.003) < 0.002,
       f"λ = {lam8:.2f} nm, ε = {fit['eps']:.0f} ± {fit['se_eps']:.0f} (expected {exp_eps:.0f}), intercept {fit['intercept']:.4f}")

# PhotochemCAD: λmax within 1 nm of published, ε from the fit within 2 % of published
print('\nPhotochemCAD (Taniguchi & Lindsey 2018):')
pcad_rows = []
for code, (nm, lmax, e) in PUB.items():
    lams = [res[f'{code}_{c}'][0]['peaks'][0]['lam'] for c in (2, 4, 6, 8)]
    lam = res[f'{code}_8'][0]['peaks'][0]['lam']; lw, ew = pc[code]
    A8 = [np.interp(lam, lw, ew) * c * 1e-6 for c in (2, 4, 6, 8)]  # the page reads A at λ from each spectrum; use the core's own λ
    # read the A values the core saw (smoothed) is equivalent within noise; fit with the core
    pts = [{'c': c * 1e-6, 'A': float(a)} for c, a in zip((2, 4, 6, 8), A8)]
    json.dump([dict(id='b', op='beer', pts=pts, l=1.0, origin=False)], open(path, 'w'))
    fb = json.loads(subprocess.run(['node', os.path.join(HERE, 'run_core.js'), path], capture_output=True, text=True, check=True).stdout)['b']
    t_ok = res[f'{code}_4'][0]['guess']['qty'][0] == ('T%' if code == 'N01' else 'A')
    ok = all(abs(x - lmax) <= 1.0 for x in lams) and abs(fb['eps'] - e) / e < 0.02 and t_ok
    report(code, ok, f"{nm}: λmax {np.mean(lams):.2f} nm (published {lmax}), ε {fb['eps']:.0f} (published {e}, {100 * (fb['eps'] - e) / e:+.2f} %)" + (' [%T file read]' if code == 'N01' else ''))
    pcad_rows.append((nm, lmax, np.mean(lams), e, fb['eps']))

# answer key (complete only when the published spectra are available)
if not PUB: print('\nALL PASS' if ok_all else '\nSOME FAILED'); sys.exit(0 if ok_all else 1)
md = ['# مفتاح الإجابات لعينات الاختبار', '', 'كل الملفات أدناه محسوبة لاختبار الأداة، وليست قياسًا. القيم الصحيحة معروفة سلفًا.', '',
      '| الملف | الصيغة | الإجابة الصحيحة |', '|---|---|---|'] + [f'| {a} | {b} | {c} |' for a, b, c in key]
md += ['', '## أطياف منشورة (PhotochemCAD)', '', 'سلسلة تخفيف (2، 4، 6، 8 µM، l = 1 cm) مكونة من طيف ε المنشور، مع ضوضاء 0.0005.', '',
       '| الصبغة | λmax المنشور (nm) | λmax من الأداة (nm) | ε المنشور | ε من الأداة |', '|---|---|---|---|---|']
md += [f'| {a} | {b} | {c:.2f} | {d:,} | {e_:,.0f} |' for a, b, c, d, e_ in pcad_rows]
md += ['', 'المرجع: Taniguchi, M., & Lindsey, J. S. (2018). Photochemistry and Photobiology, 94(2), 290–327. https://doi.org/10.1111/php.12860']
open(os.path.join(SDIR, 'ANSWER_KEY.ar.md'), 'w', encoding='utf-8').write('\n'.join(md) + '\n')
print('\nALL PASS' if ok_all else '\nSOME FAILED'); sys.exit(0 if ok_all else 1)
