# Spectral Fingerprint

[![CI](https://github.com/almelbi50/spectral-fingerprint/actions/workflows/ci.yml/badge.svg)](https://github.com/almelbi50/spectral-fingerprint/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

<div dir="rtl">

**بصمة الطيف** صفحة ويب واحدة لمقارنة منحنيات السبيكتروفوتوميتر: قمم الامتصاص وعرضها، وحافة الامتصاص، والمشتقات، وملاءمة قانون
بير–لامبرت، ولون العينة وفق CIE. تعمل داخل المتصفح بلا تثبيت، وتبقى ملفاتك على جهازك. الواجهة بالعربية والإنجليزية.
التفاصيل بالإنجليزية أدناه.

</div>

A single web page (Arabic and English) that compares spectrophotometer curves. Nothing to install, and your files stay in
your browser.

**Use it:** download [`dist/spectro-compare.html`](dist/spectro-compare.html) and open it in a browser.

- **Reading:** text files with any common separator, decimal commas, several samples per file; absorbance or transmittance;
  nm or µm. Quantities and units are detected and can be changed.
- **Bands:** position, prominence, and width in nm and in energy. A rising UV edge is not mistaken for a band.
- **Absorption edge, smoothing and derivatives** (Savitzky–Golay).
- **Beer–Lambert fit** of a concentration series: ε and intercept with standard errors.
- **Colour** from transmittance: CIE XYZ, xy, CIELAB and dominant wavelength for D65 and the 2° observer.
- **Warnings** for stray light at high absorbance and other common problems.
- **Output:** PNG, SVG, CSV and a printable report.

The examples built into the page are computed curves and labelled as such.

## Development

```bash
python build.py          # src/ → dist/spectro-compare.html
```

`src/core.js` (calculations) and `src/cie.js` (colour tables) have no page code and run in Node.

## Tests and validation

```bash
pip install -r requirements-test.txt && python -m playwright install chromium     # Node.js is also needed
pytest
```

- `tests/check_core.py`: the core against SciPy (smoothing, peaks, regression) and colour-science (colour values).
- `tests/validate.py`: computed files with known answers, written to `samples/` (answer key in Arabic:
  `samples/ANSWER_KEY.ar.md`).
- `tests/e2e.py`: uploads the files to the real page in a headless browser and reads the results it shows.

**Published spectra.** `validate.py` also compares the tool with the published band positions and molar absorption coefficients of
rhodamine 6G, fluorescein and rhodamine B (Taniguchi & Lindsey, 2018, https://doi.org/10.1111/php.12860): within 1 nm and 2 %.
The PhotochemCAD spectra are not included, because we found no licence that allows redistribution. To run this part, put
`N13.absorption.txt`, `N01.absorption.txt` and `N11.absorption.txt` in one folder and set `PHOTOCHEMCAD_DIR` to it.

## How this software was written (AI disclosure)

All source code in this repository, in every version, was written by generative AI, not by hand. The current version
was written with Claude models (Anthropic) through Claude Code, which also wrote the tests and the documentation. The
maintainer of [phy-lab.com](https://phy-lab.com) directed the work, set the method of analysis, supplied the
scientific references and reviewed the results. The checks listed above are there so that you can verify the tool
yourself; please report anything that looks wrong.

## Contributing and support

Please open an issue for questions and problems, in English or Arabic. See [CONTRIBUTING.md](CONTRIBUTING.md).

## Citation

See [CITATION.cff](CITATION.cff) (GitHub shows a "Cite this repository" button).

## Licence

Code and synthetic samples: [MIT](LICENSE). The phy-lab.com name identifies the project and is not licensed for use as a
mark by others. The page asks Google Fonts for its typefaces and falls back to system fonts offline.
The colour tables in `src/cie.js` are CIE 015:2018 data as tabulated by
[colour-science](https://github.com/colour-science/colour) (BSD-3-Clause, see [THIRD_PARTY.md](THIRD_PARTY.md)).
