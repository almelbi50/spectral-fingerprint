"""End-to-end in the real page: upload the test files through the file input, type concentrations in the table,
read the results the page shows. Also an XSS file-name check."""
import os, sys, glob, re
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
URL = 'file:///' + os.path.join(ROOT, 'dist', 'spectro-compare.html').replace(chr(92), '/')
SD = os.path.join(ROOT, 'samples'); OUT = sys.argv[1] if len(sys.argv) > 1 else HERE
ok_all = True
def rep(name, ok, extra=''):
    global ok_all; ok_all &= bool(ok); print(('PASS ' if ok else 'FAIL ') + name, extra)
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 390, 'height': 860}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(URL)
    # Beer–Lambert series
    s8 = sorted(glob.glob(os.path.join(SD, 'S8_*.csv')), key=lambda f: int(re.search(r'(\d+)uM', f).group(1)))
    pg.set_input_files('#file', s8); pg.wait_for_timeout(600)
    for i, f in enumerate(s8):
        c = re.search(r'(\d+)uM', f).group(1)
        pg.locator('#samples tr[data-id] .s_c').nth(i).fill(c); pg.locator('#samples tr[data-id] .s_c').nth(i).dispatch_event('change')
    pg.click('button[data-p=p_beer]'); pg.wait_for_timeout(200)
    beer = pg.inner_text('#p_beer'); m = re.search(r'([\d.]+e\+\d+|\d[\d.]*)\s*±\s*([\d.]+)', beer)
    eps = float(m.group(1)) if m else None
    print(beer[:900])
    rep('UI Beer–Lambert ε (expected ≈ 52 000 at 470 nm)', eps and abs(eps - 52000) < 300, f'ε = {m.group(0) if m else beer[:200]}')
    pg.screenshot(path=os.path.join(OUT, 'e2e_beer_390.png'), full_page=False)
    # other samples
    pg.click('#clear')
    files = [os.path.join(SD, n) for n in ('S2_transmittance_edge.txt', 'S6_shift_series.txt', 'S7_saturated.csv', 'S4_micrometre_decimal_comma.csv')]
    pg.set_input_files('#file', files); pg.wait_for_timeout(800)
    names = pg.eval_on_selector_all('#samples .s_name', 'e => e.map(x => x.value)')
    rep('multi-column file split into samples', {'Au-10nm', 'Au-30nm', 'Au-60nm'} <= set(names), str(names))
    qty = pg.eval_on_selector_all('#samples .s_q', 'e => e.map(x => x.value)'); xu = pg.eval_on_selector_all('#samples .s_x', 'e => e.map(x => x.value)')
    rep('quantity and unit detected (T%, µm)', 'T%' in qty and 'um' in xu, f'{qty} {xu}')
    pg.click('button[data-p=p_warn]'); w = pg.inner_text('#p_warn')
    rep('stray-light warning shown', 'الضوء الشارد' in w)
    rep('unit conversion note shown', 'حُوّل المحور الأفقي' in w)
    pg.click('button[data-p=p_peaks]'); pk = pg.inner_text('#p_peaks')
    rep('S2 band 610 nm, not the UV edge', '610.' in pk and '300.0' not in pk)
    # XSS file name
    xf = os.path.join(OUT, '<img src=x onerror=alert(1)>.csv')
    try:
        open(xf, 'w').write('nm,A\n' + '\n'.join(f'{400 + i},{0.5}' for i in range(30)))
        dialogs = []; pg.on('dialog', lambda d: (dialogs.append(d.message), d.dismiss()))
        pg.set_input_files('#file', [xf]); pg.wait_for_timeout(500)
        rep('file name is escaped (no script run)', not dialogs and pg.query_selector('#samples img') is None and pg.query_selector('#readlog img') is None)
    except OSError:
        print('SKIP XSS file name (not allowed by the file system)')
    rep('no JS errors', not errs, str(errs))
    b.close()
print('ALL PASS' if ok_all else 'SOME FAILED'); sys.exit(0 if ok_all else 1)
