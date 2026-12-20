(function () {
  'use strict';
  var S = window.PLSpec, CIE = window.PL_CIE, HC = S.HC;
  var $ = function (id) { return document.getElementById(id); };
  var LANG = 'ar';
  try { if (/[?&#]lang=en|#en/.test(location.href)) LANG = 'en'; } catch (e) {}

  // ------------------------------------------------------------------ text
  var TX = {
    ar: {
      title: 'بصمة الطيف: مقارنة أطياف المطياف الضوئي لعدة عينات',
      lead: 'ارفع ملفات الامتصاصية أو النفاذية أو الانعكاسية من جهاز المطياف، وتحسب الأداة لكل عينة قممها وعرضها وطاقة الفوتون المقابلة، وإزاحة القمة بين العينات، ولون العينة بمعايير CIE، ومعامل الامتصاص من قانون بير-لامبرت. الحساب كله يجري في متصفحك ولا تُرفع ملفاتك إلى أي خادم.',
      h_in: 'ملفات القياس', drop_b: 'اسحب الملفات هنا أو اضغط للاختيار',
      drop_s: 'ملفات نصية (csv و txt و asc و dat): عمود الطول الموجي ثم عمود أو أكثر للامتصاصية أو النفاذية أو الانعكاسية.',
      demo: 'مثال: سلسلة تراكيز صبغة', demo2: 'مثال: إزاحة قمة', clear: 'مسح الكل',
      demo_note: 'منحنيات محسوبة للتوضيح، ليست قياسًا.',
      h_samples: 'العينات', samples_note: 'راجع وحدة المحور الأفقي ونوع الكمية لكل عينة كما تعرّفت عليها الأداة، وصحّحها إن لزم. التركيز وطول المسار لا يلزمان إلا لقانون بير-لامبرت.',
      c_on: 'عرض', c_line: 'الخط', c_name: 'العينة', c_x: 'المحور الأفقي', c_q: 'الكمية', c_c: 'التركيز', c_l: 'طول المسار (cm)', c_ref: 'المرجع', c_del: 'حذف',
      q_A: 'امتصاصية A', q_T: 'نفاذية (0–1)', 'q_T%': 'نفاذية %', q_R: 'انعكاسية (0–1)', 'q_R%': 'انعكاسية %',
      u_nm: 'nm', u_um: 'µm', 'u_cm-1': 'cm⁻¹', u_eV: 'eV',
      h_opts: 'خيارات العرض والتحليل', o_x: 'المحور الأفقي', o_x_nm: 'الطول الموجي (nm)', o_x_ev: 'طاقة الفوتون (eV)',
      o_y: 'المحور الرأسي', o_y_a: 'الامتصاصية A', o_y_t: 'النفاذية أو الانعكاسية %', o_y_n: 'امتصاصية مطبّعة على القمة', o_y_d1: 'المشتقة الأولى', o_y_d2: 'المشتقة الثانية (معكوسة)',
      o_sm: 'عرض التنعيم (nm)، صفر لإيقافه', o_pr: 'أدنى بروز للقمة (% من مدى المنحنى)', o_lim: 'حد الامتصاصية الموثوق', o_min: 'بداية المدى', o_max: 'نهاية المدى', o_showsm: 'ارسم المنحنى المنعّم',
      h_plot: 'الرسم المشترك', png: 'تنزيل الرسم PNG', svgdl: 'تنزيل الرسم SVG', csv1: 'جدول النتائج CSV', csv2: 'الأطياف المعالجة CSV', print: 'طباعة التقرير أو حفظه PDF',
      t_peaks: 'القمم والإزاحة', t_colour: 'اللون', t_beer: 'بير-لامبرت', t_warn: 'المعالجة والتنبيهات', t_method: 'الأسس العلمية والمراجع',
      foot: 'أداة من معامل الفيزياء',
      readok: 'قُرئ {0}: {1} نقطة، {2} منحنى.', readerr: 'تعذرت قراءة {0}: {1}',
      e_nodata: 'لم أجد عمودين رقميين على الأقل. تأكد أن الملف نصي وفيه الطول الموجي ثم القيم.', e_fewpoints: 'النقاط أقل من 10 بعد القراءة.',
      p_sample: 'العينة', p_lam: 'λ القمة (nm)', p_E: 'E (eV)', p_y: 'الارتفاع', p_fw: 'FWHM (nm)', p_fwE: 'FWHM (meV)', p_other: 'قمم أخرى (nm)',
      p_dl: 'Δλ (nm)', p_dE: 'ΔE (meV)', p_shift: 'الإزاحة', p_r: 'تشابه الشكل r', p_snr: 'الإشارة/الضوضاء', p_edge: 'حافة الامتصاص (eV)',
      red: 'نحو الأحمر', blue: 'نحو الأزرق', none: 'لا إزاحة', refw: 'مرجع', nomatch: 'لا قمة مقابلة',
      peaks_note: 'λ القمة رأس قطع مكافئ يُلاءم بالمربعات الصغرى على قمة الحزمة (النقاط الأعلى من 80% من بروزها) في المنحنى المنعّم. العرض FWHM عند نصف بروز القمة فوق قاعدتها، ويساوي العرض الكامل عند نصف الارتفاع لحزمة منفردة على خط أساس مستوٍ. الإزاحة تُقاس بين القمة الرئيسية للمرجع وأقرب قمة لها في كل عينة، وموجبها انزياح نحو الأحمر. حافة الامتصاص هي طاقة أشد ارتفاع للامتصاصية مع الطاقة، وتُعرض فقط إذا وقعت خارج الحزم، وليست فجوة الطاقة؛ لفجوة الطاقة استعمل منحنى تاوك في أداة تحليل أطياف النفاذية والانعكاسية.',
      col_note: 'اللون محسوب من منحنى النفاذية (أو الانعكاسية) تحت الإضاءة القياسية D65 والراصد القياسي CIE 1931 (2°). يتغير مع التركيز وطول المسار، فهو لون العينة كما قيست. المربع تقريب على الشاشة بفضاء sRGB.',
      col_Y: 'النفاذية الضوئية Y (%)', col_xy: 'الإحداثيات x, y', col_lab: 'L*, a*, b*', col_dom: 'الطول الموجي السائد أو المكمّل', col_comp: 'الطول الموجي المكمّل', col_compS: 'مكمّل', col_pur: 'النقاء اللوني', col_ach: 'عديم اللون تقريبًا',
      col_na: 'لا يُحسب اللون: المنحنى لا يغطي المدى 400–700 nm.', col_appr: 'تقريبي: مُدّ المنحنى بأقرب قيمة حتى 380–780 nm.', col_gam: 'اللون خارج نطاق sRGB، والمربع أقرب لون ممكن.',
      chroma: 'مخطط الألوان CIE 1931: المنحنى حدود الألوان الطيفية، والنقطة البيضاء إضاءة D65.',
      b_lam: 'الطول الموجي للتحليل (nm)', b_auto: 'تلقائي: القمة الرئيسية للعينة الأعلى تركيزًا', b_unit: 'وحدة التركيز', b_origin: 'المستقيم يمر بالأصل',
      b_need: 'أدخل التركيز لعينتين على الأقل في جدول العينات لتظهر النتائج.', b_c: 'التركيز', b_A: 'A عند λ', b_res: 'الباقي',
      b_eps: 'معامل الامتصاص', b_epsm: 'المولي ε', b_epsg: 'الكتلي a', b_int: 'الجزء المقطوع', b_r2: 'R²', b_n: 'عدد النقاط',
      b_w_int: 'الجزء المقطوع لا يساوي صفرًا ضمن ضعفي خطئه: راجع خط الأساس أو محلول المرجع.', b_w_hi: 'في السلسلة قيم امتصاصية فوق الحد الموثوق، وهناك ينحني الخط بسبب الضوء الشارد. استبعدها أو خفّف العينة.',
      b_w_n: 'ثلاث نقاط على الأقل لحساب خطأ الميل.', b_w_l: 'أدخل طول المسار لكل عينة (الافتراضي 1 cm).', b_mix: 'العينات بأطوال مسار مختلفة: تُحسب الملاءمة على A/l.',
      w_none: 'لا تنبيهات.', w_converted: 'حُوّل المحور الأفقي من {0} إلى nm.', w_nonuniform: 'خطوة الطول الموجي غير منتظمة، فأُعيد أخذ العينات على خطوة ثابتة بالاستيفاء الخطي.',
      w_tnonpos: '{0} نقطة نفاذيتها صفر أو أقل، فلا تُحسب لها امتصاصية حقيقية (أُخذت 10⁻⁶).', w_aneg: '{0} نقطة امتصاصيتها سالبة: غالبًا خط الأساس أو المرجع.',
      w_ahigh: '{0} نقطة امتصاصيتها فوق {1}، حيث يطغى الضوء الشارد ولا يُعتمد على القيمة. خفّف العينة أو قصّر المسار.',
      w_lowsnr: 'نسبة الإشارة إلى الضوضاء للقمة الرئيسية {0} فقط: موضع القمة وعرضها تقريبيان.', w_truncated: 'القمة الرئيسية لا تنزل إلى نصف بروزها داخل البيانات، فعرضها تقديري.',
      w_nopeak: 'لا قمة واضحة في المدى المقيس (قد يكون المنحنى حافة امتصاص فقط).', w_nocolour: 'المنحنى لا يغطي المدى المرئي 400–700 nm، فلا يُحسب اللون.',
      st_read: 'القراءة: فاصل «{0}»{1}، {2} نقطة.', st_dc: '، وفاصلة عشرية', st_grid: 'المدى {0}–{1} nm بخطوة {2} nm.', st_q: 'الكمية: {0}. المحور الأفقي: {1}.',
      st_sm: 'التنعيم: سافيتسكي-غولاي من الدرجة الثانية، نافذة {0} نقطة ({1} nm)، للتحليل فقط.', st_nosm: 'بلا تنعيم.', st_noise: 'الضوضاء المقدرة σ = {0}.',
      rep_h: 'تقرير مقارنة الأطياف', rep_date: 'التاريخ',
      noR: 'منحنيات الانعكاس لا تُعرض على محور الامتصاصية.'
    },
    en: {
      title: 'Spectral Fingerprint: spectrophotometer spectra comparison for several samples',
      lead: 'Upload absorbance, transmittance or reflectance files from a spectrophotometer. For each sample the tool finds the bands, their widths and photon energies, the band shift between samples, the colour of the sample by the CIE standards, and the absorption coefficient from the Beer–Lambert law. Everything runs in your browser; your files are not uploaded to any server.',
      h_in: 'Measurement files', drop_b: 'Drop files here or click to choose',
      drop_s: 'Text files (csv, txt, asc, dat): a wavelength column followed by one or more absorbance, transmittance or reflectance columns.',
      demo: 'Example: dye concentration series', demo2: 'Example: band shift', clear: 'Clear all',
      demo_note: 'Computed curves for illustration, not measurements.',
      h_samples: 'Samples', samples_note: 'Check the x-axis unit and the quantity the tool detected for each sample, and correct them if needed. Concentration and path length are needed only for the Beer–Lambert analysis.',
      c_on: 'Show', c_line: 'Line', c_name: 'Sample', c_x: 'x axis', c_q: 'Quantity', c_c: 'Concentration', c_l: 'Path (cm)', c_ref: 'Reference', c_del: 'Remove',
      q_A: 'Absorbance A', q_T: 'Transmittance (0–1)', 'q_T%': 'Transmittance %', q_R: 'Reflectance (0–1)', 'q_R%': 'Reflectance %',
      u_nm: 'nm', u_um: 'µm', 'u_cm-1': 'cm⁻¹', u_eV: 'eV',
      h_opts: 'Display and analysis options', o_x: 'x axis', o_x_nm: 'Wavelength (nm)', o_x_ev: 'Photon energy (eV)',
      o_y: 'y axis', o_y_a: 'Absorbance A', o_y_t: 'Transmittance or reflectance %', o_y_n: 'Absorbance normalised to the band', o_y_d1: 'First derivative', o_y_d2: 'Second derivative (inverted)',
      o_sm: 'Smoothing width (nm), 0 = off', o_pr: 'Minimum band prominence (% of range)', o_lim: 'Reliable absorbance limit', o_min: 'Range start', o_max: 'Range end', o_showsm: 'Plot the smoothed curve',
      h_plot: 'Combined plot', png: 'Download plot PNG', svgdl: 'Download plot SVG', csv1: 'Results table CSV', csv2: 'Processed spectra CSV', print: 'Print or save report as PDF',
      t_peaks: 'Bands and shift', t_colour: 'Colour', t_beer: 'Beer–Lambert', t_warn: 'Processing and warnings', t_method: 'Scientific basis and references',
      foot: 'A tool by Physics Labs',
      readok: 'Read {0}: {1} points, {2} curve(s).', readerr: 'Could not read {0}: {1}',
      e_nodata: 'No two numeric columns found. Make sure the file is text with wavelength followed by values.', e_fewpoints: 'Fewer than 10 points after reading.',
      p_sample: 'Sample', p_lam: 'Band λ (nm)', p_E: 'E (eV)', p_y: 'Height', p_fw: 'FWHM (nm)', p_fwE: 'FWHM (meV)', p_other: 'Other bands (nm)',
      p_dl: 'Δλ (nm)', p_dE: 'ΔE (meV)', p_shift: 'Shift', p_r: 'Shape similarity r', p_snr: 'S/N', p_edge: 'Absorption edge (eV)',
      red: 'red shift', blue: 'blue shift', none: 'no shift', refw: 'reference', nomatch: 'no matching band',
      peaks_note: 'Band λ is the vertex of a least-squares parabola fitted to the top of the band (points above 80 % of its prominence) on the smoothed curve. FWHM is the width at half the band prominence above its base, which equals the full width at half maximum for an isolated band on a flat baseline. The shift is measured between the main band of the reference and the nearest band of each sample; positive is a red shift. The absorption edge is the photon energy of the steepest rise of absorbance with energy; it is shown only outside the bands, and it is not the band gap, which needs a Tauc analysis (see the transmittance and reflectance analysis tool).',
      col_note: 'Colour is computed from the transmittance (or reflectance) curve under the standard illuminant D65 and the CIE 1931 (2°) standard observer. It changes with concentration and path length: it is the colour of the sample as measured. The swatch is an sRGB approximation on screen.',
      col_Y: 'Luminous transmittance Y (%)', col_xy: 'Chromaticity x, y', col_lab: 'L*, a*, b*', col_dom: 'Dominant or complementary wavelength', col_comp: 'Complementary wavelength', col_compS: 'complementary', col_pur: 'Excitation purity', col_ach: 'nearly achromatic',
      col_na: 'Colour not computed: the curve does not cover 400–700 nm.', col_appr: 'Approximate: the curve was extended with the nearest value to 380–780 nm.', col_gam: 'Outside the sRGB gamut; the swatch is the nearest displayable colour.',
      chroma: 'CIE 1931 chromaticity diagram: the curve bounds the spectral colours; the white point is illuminant D65.',
      b_lam: 'Analysis wavelength (nm)', b_auto: 'Auto: main band of the most concentrated sample', b_unit: 'Concentration unit', b_origin: 'Line through the origin',
      b_need: 'Enter the concentration of at least two samples in the samples table.', b_c: 'Concentration', b_A: 'A at λ', b_res: 'Residual',
      b_eps: 'Absorption coefficient', b_epsm: 'molar ε', b_epsg: 'mass a', b_int: 'Intercept', b_r2: 'R²', b_n: 'Points',
      b_w_int: 'The intercept differs from zero by more than twice its error: check the baseline or the reference solution.', b_w_hi: 'The series contains absorbances above the reliable limit, where stray light bends the line. Remove them or dilute the sample.',
      b_w_n: 'At least three points are needed for the slope error.', b_w_l: 'Enter the path length of each sample (default 1 cm).', b_mix: 'Different path lengths: the fit uses A/l.',
      w_none: 'No warnings.', w_converted: 'x axis converted from {0} to nm.', w_nonuniform: 'Non-uniform wavelength step: resampled on a constant step by linear interpolation.',
      w_tnonpos: '{0} point(s) with zero or negative transmittance: no real absorbance (10⁻⁶ used).', w_aneg: '{0} point(s) with negative absorbance: usually the baseline or the reference.',
      w_ahigh: '{0} point(s) with absorbance above {1}, where stray light dominates and the value is not reliable. Dilute the sample or use a shorter path.',
      w_lowsnr: 'Signal-to-noise of the main band is only {0}: band position and width are approximate.', w_truncated: 'The main band does not fall to half its prominence inside the data, so its width is an estimate.',
      w_nopeak: 'No clear band in the measured range (the curve may be an absorption edge only).', w_nocolour: 'The curve does not cover the visible range 400–700 nm, so no colour is computed.',
      st_read: 'Read: separator “{0}”{1}, {2} points.', st_dc: ', decimal comma', st_grid: 'Range {0}–{1} nm, step {2} nm.', st_q: 'Quantity: {0}. x axis: {1}.',
      st_sm: 'Smoothing: second-order Savitzky–Golay, {0}-point window ({1} nm), for the analysis only.', st_nosm: 'No smoothing.', st_noise: 'Estimated noise σ = {0}.',
      rep_h: 'Spectra comparison report', rep_date: 'Date',
      noR: 'Reflectance curves are not shown on the absorbance axis.'
    }
  };
  function t(k) { var s = (TX[LANG][k] != null ? TX[LANG][k] : k), a = arguments; return String(s).replace(/\{(\d)\}/g, function (m, i) { return a[+i + 1]; }); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function num(v) { v = String(v == null ? '' : v).trim(); if (v === '') return NaN; v = S.normDigits(v).replace(/[٫,]/g, '.').replace(/\s+/g, ''); return /^[-+]?(\d+\.?\d*|\.\d+)([eE][-+]?\d+)?$/.test(v) ? +v : NaN; }
  function f(v, d) { return v == null || !isFinite(v) ? '—' : (+v).toFixed(d); }
  function sig(v, n) { if (v == null || !isFinite(v)) return '—'; if (v === 0) return '0'; var e = Math.floor(Math.log10(Math.abs(v))); return (e >= 6 || e <= -5) ? v.toExponential(n - 1) : v.toFixed(Math.max(0, n - 1 - e)); }

  // ------------------------------------------------------------------ state
  var LINE = ['#05264B', '#4A73A6', '#6CBADD', '#232762', '#6192C3', '#1D3C70', '#4B5B6E', '#9FBFE0'];
  var DASH = ['', '7 4', '', '2 3', '10 4 2 4', '4 3', '', '7 4'];
  var samples = [], refId = null, uid = 0, demoOn = false;
  var beer = { lam: null, unit: 'uM', origin: false };
  var CUNIT = { M: 1, mM: 1e-3, uM: 1e-6, nM: 1e-9, 'g/L': 1, 'mg/L': 1e-3 };

  function addSample(name, x, y, xUnit, qty, src, extra) {
    var s = { id: ++uid, name: name, x: x, y: y, xUnit: xUnit, qty: qty, src: src || '', on: true, c: '', l: 1, color: (uid - 1) % LINE.length };
    if (extra) for (var k in extra) s[k] = extra[k];
    samples.push(s); if (refId == null) refId = s.id; return s;
  }

  // ------------------------------------------------------------------ reading files
  function errText(m) { return TX[LANG]['e_' + m] ? t('e_' + m) : esc(m); }
  function readFiles(list) {
    var files = Array.prototype.slice.call(list), pending = files.length, out = [];
    if (!pending) return;
    files.sort(function (a, b) { return a.name.localeCompare(b.name, undefined, { numeric: true }); });
    if (demoOn) { samples = []; refId = null; demoOn = false; $('demonote').hidden = true; }
    files.forEach(function (file, idx) {
      var r = new FileReader();
      r.onload = r.onerror = function () {
        var base = file.name.replace(/\.[^.]+$/, '');
        try { out[idx] = { file: file, base: base, p: S.parse(String(r.result || ''), base) }; }
        catch (e) { out[idx] = { file: file, err: e.message }; }
        if (--pending) return;
        var log = [];
        out.forEach(function (o) {
          if (o.err) { log.push('<span class="demo-note">' + t('readerr', esc(o.file.name), errText(o.err)) + '</span>'); return; }
          o.p.series.forEach(function (sr, k) {
            addSample(o.p.series.length > 1 ? sr.label : o.base, o.p.x, sr.y, o.p.guess.xUnit, o.p.guess.qty[k], o.file.name,
                      { parse: { d: o.p.delimiter, dc: o.p.decimalComma, n: o.p.x.length } });
          });
          log.push(t('readok', esc(o.file.name), o.p.x.length, o.p.series.length));
        });
        $('readlog').innerHTML = log.join('<br>'); update();
      };
      r.readAsText(file);
    });
  }

  // ------------------------------------------------------------------ demos (illustrative curves, labelled)
  function gauss(l, c, fw) { var s = fw / 2.35482; return Math.exp(-0.5 * (l - c) * (l - c) / (s * s)); }
  function noise(seed) { var x = seed; return function () { x = (x * 16807) % 2147483647; var u = x / 2147483647; x = (x * 16807) % 2147483647; var v = x / 2147483647; return Math.sqrt(-2 * Math.log(u + 1e-12)) * Math.cos(2 * Math.PI * v); }; }
  var demoKind = 0;
  function demo(kind) {
    demoKind = kind;
    samples = []; refId = null; demoOn = true;
    var lam = []; for (var w = 800; w >= 350; w -= 1) lam.push(w);
    var rnd = noise(12345);
    if (kind === 1) {
      // dye-like band: S0→S1 at 530 nm with a vibronic shoulder at 500 nm, ε(530) = 1.00e5 L/(mol·cm)
      var eps = lam.map(function (l) { return 1e5 * (gauss(l, 530, 34) + 0.32 * gauss(l, 497, 40)) + 9e3 * gauss(l, 360, 50); });
      var e0 = 1e5 * (1 + 0.32 * gauss(530, 497, 40)) + 9e3 * gauss(530, 360, 50);
      [2, 4, 6, 8, 10].forEach(function (c) {
        var y = eps.map(function (e) { return e * c * 1e-6 + 0.002 * rnd(); });
        addSample((LANG === 'ar' ? 'صبغة ' : 'Dye ') + c + ' µM', lam, y, 'nm', 'A', 'demo', { c: c, l: 1 });
      });
      beer.unit = 'uM';
    } else {
      // plasmon-like band red-shifting and broadening, on an interband background rising to the UV
      [[520, 55, 0.80], [528, 62, 0.78], [545, 85, 0.74]].forEach(function (p, k) {
        var y = lam.map(function (l) { return p[2] * gauss(l, p[0], p[1]) + 0.35 * Math.exp(-(l - 350) / 110) + 0.003 * rnd(); });
        addSample((LANG === 'ar' ? 'عينة ' : 'Sample ') + String.fromCharCode(65 + k), lam, y, 'nm', 'A', 'demo');
      });
    }
    $('demonote').hidden = false; $('readlog').innerHTML = '';
    update();
  }

  // ------------------------------------------------------------------ analysis
  function opts() {
    return { smoothNm: Math.max(0, num($('o_sm').value) || 0), minPromFrac: Math.max(0.002, (num($('o_pr').value) || 2) / 100), aLimit: num($('o_lim').value) || 3 };
  }
  function analyseAll() {
    var o = opts();
    samples.forEach(function (s) {
      try { s.sp = S.prepare(s.x, s.y, s.xUnit, s.qty); s.an = S.analyse(s.sp, o, CIE); s.err = null; }
      catch (e) { s.sp = null; s.an = null; s.err = e.message; }
    });
    var ref = samples.filter(function (s) { return s.id === refId && s.an; })[0] || samples.filter(function (s) { return s.an; })[0];
    if (ref) refId = ref.id;
    samples.forEach(function (s) {
      s.match = null; s.r = NaN;
      if (!s.an || !ref || !ref.an.main) return;
      var m = ref.an.main, tol = Math.max(m.fwhm || 0, 30), best = null;
      s.an.peaks.forEach(function (p) { if (Math.abs(p.lam - m.lam) <= tol && (!best || Math.abs(p.lam - m.lam) < Math.abs(best.lam - m.lam))) best = p; });
      s.match = best;
      var ya = ref.sp.kind === 'R' ? ref.sp.R : ref.sp.A, yb = s.sp.kind === 'R' ? s.sp.R : s.sp.A;
      if (ref.sp.kind === s.sp.kind) s.r = S.similarity(ref.sp.lam, ya, s.sp.lam, yb);
    });
  }

  // ------------------------------------------------------------------ sample table
  function selectHTML(cls, opts2, val, pref) {
    return '<select class="' + cls + '">' + opts2.map(function (o) { return '<option value="' + o + '"' + (o === val ? ' selected' : '') + '>' + esc(t(pref + o)) + '</option>'; }).join('') + '</select>';
  }
  function renderSamples() {
    var h = '<tr><th>' + t('c_on') + '</th><th>' + t('c_line') + '</th><th>' + t('c_name') + '</th><th>' + t('c_x') + '</th><th>' + t('c_q') + '</th><th>' + t('c_c') + '</th><th>' + t('c_l') + '</th><th>' + t('c_ref') + '</th><th class="noprint">' + t('c_del') + '</th></tr>';
    samples.forEach(function (s) {
      h += '<tr data-id="' + s.id + '"><td><input type="checkbox" class="s_on" aria-label="' + t('c_on') + '"' + (s.on ? ' checked' : '') + '></td>' +
        '<td><span class="sw" style="border-color:' + LINE[s.color] + ';border-top-style:' + (DASH[s.color] ? 'dashed' : 'solid') + '"></span></td>' +
        '<td><input type="text" class="s_name" value="' + esc(s.name) + '" aria-label="' + t('c_name') + '"></td>' +
        '<td>' + selectHTML('s_x', ['nm', 'um', 'cm-1', 'eV'], s.xUnit, 'u_') + '</td>' +
        '<td>' + selectHTML('s_q', ['A', 'T%', 'T', 'R%', 'R'], s.qty, 'q_') + '</td>' +
        '<td><input dir="ltr" type="text" autocomplete="off" class="s_c" inputmode="decimal" value="' + esc(s.c) + '" aria-label="' + t('c_c') + '"></td>' +
        '<td><input dir="ltr" type="text" autocomplete="off" class="s_l" inputmode="decimal" value="' + esc(s.l) + '" aria-label="' + t('c_l') + '"></td>' +
        '<td><input type="radio" name="ref" class="s_ref" aria-label="' + t('c_ref') + '"' + (s.id === refId ? ' checked' : '') + '></td>' +
        '<td class="noprint"><button type="button" class="x s_del" aria-label="' + t('c_del') + ' ' + esc(s.name) + '">×</button></td></tr>' +
        (s.err ? '<tr><td colspan="9" class="demo-note">' + esc(s.name) + ': ' + errText(s.err) + '</td></tr>' : '');
    });
    $('samples').innerHTML = h;
  }
  $('samples').addEventListener('change', function (e) {
    var tr = e.target.closest('tr[data-id]'); if (!tr) return;
    var s = samples.filter(function (q) { return q.id === +tr.dataset.id; })[0]; if (!s) return;
    var c = e.target.classList;
    if (c.contains('s_on')) s.on = e.target.checked;
    else if (c.contains('s_name')) s.name = e.target.value;
    else if (c.contains('s_x')) s.xUnit = e.target.value;
    else if (c.contains('s_q')) s.qty = e.target.value;
    else if (c.contains('s_c')) s.c = isFinite(num(e.target.value)) ? String(num(e.target.value)) : '';
    else if (c.contains('s_l')) s.l = num(e.target.value) > 0 ? num(e.target.value) : 1;
    else if (c.contains('s_ref')) refId = s.id;
    update(c.contains('s_c') || c.contains('s_l') || c.contains('s_name') || c.contains('s_on'));
  });
  $('samples').addEventListener('click', function (e) {
    if (!e.target.classList.contains('s_del')) return;
    var id = +e.target.closest('tr').dataset.id;
    samples = samples.filter(function (q) { return q.id !== id; });
    if (refId === id) refId = samples.length ? samples[0].id : null;
    update();
  });

  // ------------------------------------------------------------------ plot
  var NS = 'http://www.w3.org/2000/svg';
  function el(n, a, p) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; }
  function nice(lo, hi, n) {
    var span = hi - lo; if (!(span > 0)) { span = Math.abs(hi) || 1; lo -= span / 2; hi += span / 2; }
    var raw = span / n, mag = Math.pow(10, Math.floor(Math.log10(raw))), st = [1, 2, 2.5, 5, 10].map(function (m) { return m * mag; }).filter(function (v) { return v >= raw; })[0];
    var out = []; for (var v = Math.ceil(lo / st) * st; v <= hi + 1e-9 * span; v += st) out.push(+v.toFixed(10));
    return { ticks: out, step: st };
  }
  function curveFor(s, mode, xmode) {
    var sp = s.sp, an = s.an, lam = sp.lam, ysrc;
    var useSm = $('o_showsm').checked && an.win;
    if (mode === 'T') { ysrc = (sp.kind === 'R' ? sp.R : sp.T).map(function (v) { return 100 * v; }); if (useSm) ysrc = S.savgol(ysrc, an.win, 2, 0, 1); }
    else if (sp.kind === 'R') return null;
    else if (mode === 'A') ysrc = useSm ? an.smooth : sp.A;
    else if (mode === 'norm') { var h = an.main ? an.main.y : an.maxPoint.y, base = useSm ? an.smooth : sp.A; ysrc = base.map(function (v) { return v / h; }); }
    else {
      var w = an.win || S.winPoints(4, sp.step), d = S.savgol(sp.A, w, mode === 'd1' ? 2 : 3, mode === 'd1' ? 1 : 2, sp.step);
      if (mode === 'd1') ysrc = xmode === 'eV' ? d.map(function (v, i) { return -v * lam[i] * lam[i] / HC; }) : d;
      else ysrc = d.map(function (v) { return -v; });
    }
    return { x: lam.map(function (l) { return xmode === 'eV' ? HC / l : l; }), y: ysrc };
  }
  function yLabel(mode, xmode) {
    if (mode === 'A') return 'A';
    if (mode === 'T') return 'T, R (%)';
    if (mode === 'norm') return 'A / A(band)';
    if (mode === 'd1') return xmode === 'eV' ? 'dA/dE (eV⁻¹)' : 'dA/dλ (nm⁻¹)';
    return '−d²A/dλ² (nm⁻²)';
  }
  var plotData = null;
  function drawPlot() {
    var svg = $('plot'), box = $('plotbox'), W = Math.max(280, Math.round(box.clientWidth - 16)), narrow = W < 520;
    var mode = $('o_y').value, xmode = $('o_x').value, fs = narrow ? 11 : 12;
    var vis = samples.filter(function (s) { return s.on && s.an; }), curves = [], skippedR = false;
    vis.forEach(function (s) { var c = curveFor(s, mode, xmode); if (c) curves.push({ s: s, c: c }); else skippedR = true; });
    var colW = narrow ? Math.floor((W - 20) / 2) : 190, perRow = Math.max(1, Math.floor((W - 40) / colW)), legRows = Math.ceil(curves.length / perRow), legH = legRows ? legRows * 18 + 8 : 0;
    var PH = narrow ? 290 : 390, H = PH + legH;
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.setAttribute('height', H);
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    el('rect', { x: 0, y: 0, width: W, height: H, fill: '#ffffff' }, svg);
    var lmin = num($('o_min').value) || 0, lmax = num($('o_max').value) || 0;
    var xs = [], ys = [];
    curves.forEach(function (o) { o.c.x.forEach(function (x, i) { var l = xmode === 'eV' ? HC / x : x; if ((!lmin || l >= lmin) && (!lmax || l <= lmax) && isFinite(o.c.y[i])) { xs.push(x); ys.push(o.c.y[i]); } }); });
    var L = narrow ? 46 : 58, R = narrow ? 10 : 18, T = 16, B = (narrow ? 44 : 50) + legH, mono = 'JetBrains Mono, monospace';
    if (!xs.length) { plotData = null; var tx = el('text', { x: W / 2, y: H / 2, 'text-anchor': 'middle', fill: '#4B5B6E', 'font-size': 14 }, svg); tx.textContent = skippedR ? t('noR') : ''; return; }
    var x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs), y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys);
    if (mode === 'A' || mode === 'norm' || mode === 'T') y0 = Math.min(0, y0);
    var pad = (y1 - y0) * 0.06 || 0.1, nLab = (mode === 'A' || mode === 'norm') ? curves.filter(function (o) { return o.s.an.main; }).length : 0;
    y1 += pad + (y1 - y0) * (nLab ? 0.08 + 0.05 * Math.min(nLab, 4) : 0); if (y0 < 0) y0 -= pad;
    function X(v) { return L + (v - x0) / (x1 - x0) * (W - L - R); }
    function Y(v) { return H - B - (v - y0) / (y1 - y0) * (H - B - T); }
    var gx = nice(x0, x1, narrow ? 4 : 8), gy = nice(y0, y1, narrow ? 4 : 6);
    gy.ticks.forEach(function (v) { el('line', { x1: L, x2: W - R, y1: Y(v), y2: Y(v), stroke: '#EEF3F8' }, svg); var tt = el('text', { x: L - 6, y: Y(v) + 4, 'text-anchor': 'end', fill: '#4B5B6E', 'font-size': fs, 'font-family': mono }, svg); tt.textContent = +v.toPrecision(6); });
    gx.ticks.forEach(function (v) { el('line', { x1: X(v), x2: X(v), y1: H - B, y2: H - B + 5, stroke: '#4A73A6' }, svg); var tt = el('text', { x: X(v), y: H - B + 18, 'text-anchor': 'middle', fill: '#4B5B6E', 'font-size': fs, 'font-family': mono }, svg); tt.textContent = +v.toPrecision(6); });
    if (y0 < 0 && y1 > 0) el('line', { x1: L, x2: W - R, y1: Y(0), y2: Y(0), stroke: '#B9CADC' }, svg);
    el('line', { x1: L, x2: W - R, y1: H - B, y2: H - B, stroke: '#4A73A6' }, svg); el('line', { x1: L, x2: L, y1: T, y2: H - B, stroke: '#4A73A6' }, svg);
    var xl = el('text', { x: (L + W - R) / 2, y: H - legH - 8, 'text-anchor': 'middle', fill: '#05264B', 'font-size': fs, 'font-family': mono }, svg); xl.textContent = xmode === 'eV' ? 'E (eV)' : 'λ (nm)';
    var yl = el('text', { x: 12, y: (T + H - B) / 2, 'text-anchor': 'middle', fill: '#05264B', 'font-size': fs, 'font-family': mono, transform: 'rotate(-90 12 ' + ((T + H - B) / 2) + ')' }, svg); yl.textContent = yLabel(mode, xmode);
    var clip = el('clipPath', { id: 'pc' }, el('defs', {}, svg)); el('rect', { x: L, y: T, width: W - L - R, height: H - B - T }, clip);
    var g = el('g', { 'clip-path': 'url(#pc)' }, svg), labels = [];
    curves.forEach(function (o) {
      var d = '', pen = false;
      o.c.x.forEach(function (x, i) { var y = o.c.y[i]; if (!isFinite(y) || x < x0 || x > x1) { pen = false; return; } d += (pen ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Y(y).toFixed(1); pen = true; });
      el('path', { d: d, fill: 'none', stroke: LINE[o.s.color], 'stroke-width': o.s.id === refId ? 2.2 : 1.7, 'stroke-dasharray': DASH[o.s.color], 'stroke-linejoin': 'round' }, g);
      if ((mode === 'A' || mode === 'norm') && o.s.an.main) {
        o.s.an.peaks.forEach(function (p, k) {
          var px = xmode === 'eV' ? HC / p.lam : p.lam, py = mode === 'norm' ? p.y / (o.s.an.main.y) : p.y;
          if (px < x0 || px > x1) return;
          el('path', { d: 'M' + X(px) + ' ' + (Y(py) - 4) + 'l-4 -7h8z', fill: LINE[o.s.color] }, g);
          if (k === 0) labels.push({ x: X(px), y: Y(py) - 14, v: px, ref: o.s.id === refId ? 1 : 0, t: xmode === 'eV' ? f(p.E, 3) : f(p.lam, 1), c: LINE[o.s.color] });
        });
      }
    });
    // one label per distinct band position (reference first), stacked upward where they would collide
    labels.sort(function (a, b) { return b.ref - a.ref; });
    var placed = [];
    labels.forEach(function (lb) {
      if (placed.some(function (q) { return Math.abs(q.v - lb.v) < (xmode === 'eV' ? 0.006 : 1.5); })) return;
      var my = lb.y + 14; lb.y = T + 12;
      for (var guard = 0; guard < 8 && placed.some(function (q) { return Math.abs(q.x - lb.x) < 46 && Math.abs(q.y - lb.y) < 14; }); guard++) lb.y += 14;
      if (lb.y > my - 16) return;
      placed.push(lb);
      el('line', { x1: lb.x, x2: lb.x, y1: lb.y + 4, y2: my - 12, stroke: lb.c, 'stroke-dasharray': '1 3', 'stroke-width': 1 }, svg);
      var tt = el('text', { x: Math.min(Math.max(lb.x, L + 22), W - R - 22), y: lb.y, 'text-anchor': 'middle', fill: lb.c, 'font-size': fs, 'font-family': mono, stroke: '#fff', 'stroke-width': 3, 'paint-order': 'stroke' }, svg); tt.textContent = lb.t;
    });
    // legend below the axis title
    curves.forEach(function (o, i) {
      var cx = (i % perRow) * colW, yy = H - legH + 6 + Math.floor(i / perRow) * 18;
      var x0l = L + cx, xt = x0l + 34;
      el('line', { x1: x0l, x2: x0l + 28, y1: yy, y2: yy, stroke: LINE[o.s.color], 'stroke-width': o.s.id === refId ? 2.6 : 2, 'stroke-dasharray': DASH[o.s.color] }, svg);
      var ar = /[؀-ۿ]/.test(o.s.name), tt = el('text', { x: xt, y: yy + 4, 'text-anchor': ar ? 'end' : 'start', direction: ar ? 'rtl' : 'ltr', fill: '#05264B', 'font-size': fs, 'font-family': 'Tosh A, IBM Plex Sans Arabic, sans-serif' }, svg);
      var mx = Math.floor((colW - 44) / (fs * 0.55)); tt.textContent = o.s.name.length > mx ? o.s.name.slice(0, mx - 1) + '…' : o.s.name;
    });
    el('line', { id: 'cross', x1: 0, x2: 0, y1: T, y2: H - B, stroke: '#4A73A6', 'stroke-dasharray': '3 3', visibility: 'hidden' }, svg);
    plotData = { X0: x0, X1: x1, L: L, R: R, W: W, curves: curves, xmode: xmode, mode: mode };
    svg.setAttribute('aria-label', yLabel(mode, xmode) + ' / ' + (xmode === 'eV' ? 'E (eV)' : 'λ (nm)'));
  }
  function hover(ev) {
    var tip = $('tip'), svg = $('plot');
    if (!plotData) { tip.hidden = true; return; }
    var r = svg.getBoundingClientRect(), sx = (ev.clientX - r.left) / r.width * plotData.W;
    if (sx < plotData.L || sx > plotData.W - plotData.R) { tip.hidden = true; svg.querySelector('#cross').setAttribute('visibility', 'hidden'); return; }
    var xv = plotData.X0 + (sx - plotData.L) / (plotData.W - plotData.L - plotData.R) * (plotData.X1 - plotData.X0);
    var lines = [(plotData.xmode === 'eV' ? 'E = ' + f(xv, 3) + ' eV  λ = ' + f(HC / xv, 1) + ' nm' : 'λ = ' + f(xv, 1) + ' nm  E = ' + f(HC / xv, 3) + ' eV')];
    plotData.curves.forEach(function (o) {
      var xa = o.c.x, ya = o.c.y, asc = xa[0] < xa[xa.length - 1];
      var v = asc ? S.interp(xa, ya, xv) : S.interp(xa.slice().reverse(), ya.slice().reverse(), xv);
      lines.push(esc(o.s.name) + ': ' + sig(v, 4));
    });
    tip.innerHTML = lines.join('<br>'); tip.hidden = false;
    var bx = $('plotbox').getBoundingClientRect(), px = ev.clientX - bx.left, py = ev.clientY - bx.top;
    tip.style.left = Math.min(px + 12, bx.width - tip.offsetWidth - 4) + 'px'; tip.style.top = Math.max(4, py - tip.offsetHeight - 10) + 'px';
    var c = svg.querySelector('#cross'); c.setAttribute('x1', sx); c.setAttribute('x2', sx); c.setAttribute('visibility', 'visible');
  }
  $('plot').addEventListener('mousemove', hover);
  $('plot').addEventListener('mouseleave', function () { $('tip').hidden = true; var c = $('plot').querySelector('#cross'); if (c) c.setAttribute('visibility', 'hidden'); });

  // ------------------------------------------------------------------ results: peaks
  function renderPeaks() {
    var ok = samples.filter(function (s) { return s.an; }), ref = samples.filter(function (s) { return s.id === refId; })[0];
    var h = '<div class="tw"><table><tr><th>' + t('p_sample') + '</th><th class="n">' + t('p_lam') + '</th><th class="n">' + t('p_E') + '</th><th class="n">' + t('p_y') + '</th><th class="n">' + t('p_fw') + '</th><th class="n">' + t('p_fwE') + '</th><th class="n">' + t('p_other') + '</th><th class="n">' + t('p_dl') + '</th><th class="n">' + t('p_dE') + '</th><th>' + t('p_shift') + '</th><th class="n">' + t('p_r') + '</th><th class="n">' + t('p_snr') + '</th><th class="n">' + t('p_edge') + '</th></tr>';
    ok.forEach(function (s) {
      var m = s.an.main, others = s.an.peaks.slice(1, 5).map(function (p) { return f(p.lam, 1); }).join(', ') || '—';
      var dl = '—', dE = '—', sh = '—';
      if (s.id === refId) sh = t('refw');
      else if (ref && ref.an && ref.an.main) {
        if (s.match) { var d = s.match.lam - ref.an.main.lam, e = 1000 * (s.match.E - ref.an.main.E); dl = (d >= 0 ? '+' : '') + f(d, 1); dE = (e >= 0 ? '+' : '') + f(e, 0); sh = Math.abs(d) < Math.max(s.sp.step, 0.02 * (ref.an.main.fwhm || 0), 0.3) ? t('none') : d > 0 ? t('red') : t('blue'); }
        else sh = t('nomatch');
      }
      h += '<tr><td>' + esc(s.name) + '</td><td class="n">' + (m ? f(m.lam, 1) : '—') + '</td><td class="n">' + (m ? f(m.E, 3) : '—') + '</td><td class="n">' + (m ? sig(m.y, 3) : '—') +
        '</td><td class="n">' + (m ? f(m.fwhm, 1) + (m.truncated ? '*' : '') : '—') + '</td><td class="n">' + (m ? f(1000 * m.fwhmE, 0) : '—') + '</td><td class="n">' + others +
        '</td><td class="n">' + dl + '</td><td class="n">' + dE + '</td><td>' + sh + '</td><td class="n">' + (s.id === refId ? '1' : f(s.r, 4)) + '</td><td class="n">' + (isFinite(s.an.snr) ? f(s.an.snr, 0) : '—') +
        '</td><td class="n">' + (s.an.edge ? f(s.an.edge.E, 2) : '—') + '</td></tr>';
    });
    h += '</table></div><p class="note">' + t('peaks_note') + '</p>';
    $('p_peaks').innerHTML = h;
  }

  // ------------------------------------------------------------------ results: colour
  function chromaSVG(pts) {
    var W = 300, H = 330, L = 34, B = 26, sx = function (x) { return L + x / 0.8 * (W - L - 8); }, sy = function (y) { return H - B - y / 0.9 * (H - B - 8); };
    var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" style="max-width:340px;direction:ltr" role="img" aria-label="CIE 1931 xy">';
    var loc = CIE.locus.map(function (p) { return sx(p[1]).toFixed(1) + ',' + sy(p[2]).toFixed(1); });
    s += '<polygon points="' + loc.join(' ') + '" fill="#F7F9FB" stroke="#4A73A6" stroke-width="1.2"/>';
    [0, 0.2, 0.4, 0.6, 0.8].forEach(function (v) { s += '<text x="' + sx(v) + '" y="' + (H - 8) + '" font-size="10" text-anchor="middle" fill="#4B5B6E" font-family="JetBrains Mono,monospace">' + v.toFixed(1) + '</text>'; });
    [0.2, 0.4, 0.6, 0.8].forEach(function (v) { s += '<text x="' + (L - 4) + '" y="' + (sy(v) + 3) + '" font-size="10" text-anchor="end" fill="#4B5B6E" font-family="JetBrains Mono,monospace">' + v.toFixed(1) + '</text>'; });
    [460, 480, 500, 520, 540, 560, 580, 600, 620].forEach(function (w) { var p = CIE.locus[w - 380]; s += '<text x="' + (sx(p[1]) + (p[1] < 0.2 ? -6 : 6)) + '" y="' + (sy(p[2]) + 3) + '" font-size="9" text-anchor="' + (p[1] < 0.2 ? 'end' : 'start') + '" fill="#4B5B6E" font-family="JetBrains Mono,monospace">' + w + '</text>'; });
    var wp = S.cieTables(CIE);
    s += '<circle cx="' + sx(wp.x) + '" cy="' + sy(wp.y) + '" r="3" fill="none" stroke="#05264B"/><text x="' + (sx(wp.x) + 5) + '" y="' + (sy(wp.y) + 12) + '" font-size="10" fill="#05264B" font-family="JetBrains Mono,monospace">D65</text>';
    pts.forEach(function (p) { s += '<circle cx="' + sx(p.x).toFixed(1) + '" cy="' + sy(p.y).toFixed(1) + '" r="5" fill="' + p.hex + '" stroke="' + LINE[p.color] + '" stroke-width="2"/>'; });
    s += '<text x="' + (W - 4) + '" y="' + (H - 22) + '" font-size="11" text-anchor="end" fill="#05264B" font-family="STIX Two Text,serif" font-style="italic">x</text><text x="6" y="14" font-size="11" fill="#05264B" font-family="STIX Two Text,serif" font-style="italic">y</text></svg>';
    return s;
  }
  function renderColour() {
    var ok = samples.filter(function (s) { return s.an; }), pts = [];
    var h = '<div class="grid2 wide"><div><div class="tw"><table><tr><th>' + t('p_sample') + '</th><th></th><th class="n">' + t('col_Y') + '</th><th class="n">' + t('col_xy') + '</th><th class="n">' + t('col_lab') + '</th><th class="n">' + t('col_dom') + '</th><th class="n">' + t('col_pur') + '</th></tr>';
    var notes = [];
    ok.forEach(function (s) {
      var c = s.an.colour;
      if (!c) { h += '<tr><td>' + esc(s.name) + '</td><td colspan="6" class="note">' + t('col_na') + '</td></tr>'; return; }
      pts.push({ x: c.x, y: c.y, hex: c.hex, color: s.color });
      var dom = !c.dom ? '—' : c.dom.achromatic ? t('col_ach') : (c.dom.complementary ? t('col_compS') + ' ' : '') + '<span class="n" dir="ltr">' + f(c.dom.wl, 0) + ' nm</span>';
      h += '<tr><td>' + esc(s.name) + '</td><td><span class="colsw" style="background:' + c.hex + '" title="' + c.hex + '"></span></td><td class="n">' + f(c.Y, 1) + '</td><td class="n">' + f(c.x, 4) + ', ' + f(c.y, 4) +
        '</td><td class="n">' + f(c.L, 1) + ', ' + f(c.a, 1) + ', ' + f(c.b, 1) + '</td><td>' + dom + '</td><td class="n">' + (c.dom && !c.dom.achromatic ? f(100 * c.dom.purity, 0) + ' %' : '—') + '</td></tr>';
      if (c.approx) notes.push(esc(s.name) + ': ' + t('col_appr'));
      if (c.outOfGamut) notes.push(esc(s.name) + ': ' + t('col_gam'));
    });
    h += '</table></div><p class="note">' + t('col_note') + '</p>' + notes.map(function (n) { return '<div class="warn">' + n + '</div>'; }).join('') + '</div><div class="card">' + chromaSVG(pts) + '<p class="note">' + t('chroma') + '</p></div></div>';
    $('p_colour').innerHTML = h;
  }

  // ------------------------------------------------------------------ results: Beer–Lambert
  function renderBeer() {
    var withC = samples.filter(function (s) { return s.an && s.sp.kind === 'A' && s.c !== '' && isFinite(+s.c) && +s.c >= 0; });
    var h = '<div class="opts noprint"><label class="f"><span>' + t('b_lam') + '</span><input dir="ltr" type="text" autocomplete="off" id="b_lam" step="0.1" inputmode="decimal" placeholder="auto" value="' + (beer.lam == null ? '' : beer.lam) + '"></label>' +
      '<label class="f"><span>' + t('b_unit') + '</span><select id="b_unit">' + ['M', 'mM', 'uM', 'nM', 'g/L', 'mg/L'].map(function (u) { return '<option value="' + u + '"' + (u === beer.unit ? ' selected' : '') + '>' + u.replace('uM', 'µM') + '</option>'; }).join('') + '</select></label>' +
      '<label class="chk"><input type="checkbox" id="b_origin"' + (beer.origin ? ' checked' : '') + '><span>' + t('b_origin') + '</span></label></div>';
    if (withC.length < 2) { $('p_beer').innerHTML = h + '<p class="empty">' + t('b_need') + '</p>'; bindBeer(); return; }
    var lam = beer.lam;
    if (lam == null) { var top = withC.slice().sort(function (a, b) { return +b.c - +a.c; }).filter(function (s) { return s.an.main; })[0]; lam = top ? top.an.main.lam : NaN; }
    var u = CUNIT[beer.unit], molar = !/g\/L/.test(beer.unit), pts = [], ls = {}, hi = false, lim = opts().aLimit;
    withC.forEach(function (s) {
      var l = +s.l > 0 ? +s.l : 1; ls[l] = 1;
      var src = s.an.win ? s.an.smooth : s.sp.A, A = S.interp(s.sp.lam, src, lam);
      if (isFinite(A)) { pts.push({ c: +s.c * u, A: A / l, Araw: A, s: s, l: l }); if (A > lim) hi = true; }
    });
    var fit = S.beerLambert(pts, 1, beer.origin);
    h += '<p>λ = <span class="n">' + f(lam, 1) + ' nm</span> (<span class="n">' + f(HC / lam, 3) + ' eV</span>)' + (beer.lam == null ? ' · ' + t('b_auto') : '') + '</p>';
    if (!fit) { $('p_beer').innerHTML = h + '<p class="empty">' + t('b_need') + '</p>'; bindBeer(); return; }
    var unitE = molar ? 'L·mol⁻¹·cm⁻¹' : 'L·g⁻¹·cm⁻¹';
    h += '<div class="grid2"><div><div class="card"><div>' + t('b_eps') + ' (' + (molar ? t('b_epsm') : t('b_epsg')) + ')</div><div class="big">' + sig(fit.slope, 5) + (isFinite(fit.se_slope) ? ' ± ' + sig(fit.se_slope, 2) : '') + '</div><div class="n" style="font-size:13px">' + unitE + '</div>' +
      '<p style="margin:8px 0 0">' + t('b_int') + ': <span class="n">' + sig(fit.intercept, 3) + (isFinite(fit.se_intercept) ? ' ± ' + sig(fit.se_intercept, 2) : '') + ' cm⁻¹·l</span><br>' + t('b_r2') + ': <span class="n">' + f(fit.r2, 5) + '</span> · ' + t('b_n') + ': <span class="n">' + fit.n + '</span></p></div>';
    var w = [];
    if (fit.n < 3) w.push(t('b_w_n'));
    if (!fit.origin && isFinite(fit.se_intercept) && Math.abs(fit.intercept) > 2 * fit.se_intercept) w.push(t('b_w_int'));
    if (hi) w.push(t('b_w_hi'));
    if (Object.keys(ls).length > 1) w.push(t('b_mix'));
    h += w.map(function (x) { return '<div class="warn">' + x + '</div>'; }).join('');
    h += '<div class="tw" style="margin-top:10px"><table><tr><th>' + t('p_sample') + '</th><th class="n">' + t('b_c') + ' (' + beer.unit.replace('uM', 'µM') + ')</th><th class="n">l (cm)</th><th class="n">' + t('b_A') + '</th><th class="n">' + t('b_res') + '</th></tr>';
    pts.forEach(function (p) { h += '<tr><td>' + esc(p.s.name) + '</td><td class="n">' + sig(p.c / u, 4) + '</td><td class="n">' + sig(p.l, 3) + '</td><td class="n">' + f(p.Araw, 4) + '</td><td class="n">' + sig(p.l * (p.A - (fit.slope * p.c + fit.intercept)), 2) + '</td></tr>'; });
    h += '</table></div></div><div class="card">' + beerSVG(pts, fit, u) + '</div></div>';
    $('p_beer').innerHTML = h; bindBeer();
  }
  function beerSVG(pts, fit, u) {
    var W = 320, H = 240, L = 50, B = 36, T = 12, R = 12, cs = pts.map(function (p) { return p.c / u; }), as = pts.map(function (p) { return p.A; });
    var cx1 = Math.max.apply(null, cs) * 1.08, ay1 = Math.max.apply(null, as.concat([fit.intercept])) * 1.1;
    var X = function (c) { return L + c / cx1 * (W - L - R); }, Y = function (a) { return H - B - a / ay1 * (H - B - T); };
    var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" style="direction:ltr" role="img" aria-label="A/l vs c">';
    s += '<line x1="' + L + '" y1="' + (H - B) + '" x2="' + (W - R) + '" y2="' + (H - B) + '" stroke="#4A73A6"/><line x1="' + L + '" y1="' + T + '" x2="' + L + '" y2="' + (H - B) + '" stroke="#4A73A6"/>';
    nice(0, cx1, 4).ticks.forEach(function (v) { s += '<text x="' + X(v) + '" y="' + (H - B + 16) + '" font-size="11" text-anchor="middle" fill="#4B5B6E" font-family="JetBrains Mono,monospace">' + (+v.toPrecision(4)) + '</text>'; });
    nice(0, ay1, 4).ticks.forEach(function (v) { s += '<text x="' + (L - 5) + '" y="' + (Y(v) + 4) + '" font-size="11" text-anchor="end" fill="#4B5B6E" font-family="JetBrains Mono,monospace">' + (+v.toPrecision(4)) + '</text>'; });
    s += '<line x1="' + X(0) + '" y1="' + Y(fit.intercept) + '" x2="' + X(cx1) + '" y2="' + Y(fit.intercept + fit.slope * cx1 * u) + '" stroke="#6CBADD" stroke-width="2"/>';
    pts.forEach(function (p) { s += '<circle cx="' + X(p.c / u) + '" cy="' + Y(p.A) + '" r="4.5" fill="#05264B"/>'; });
    s += '<text x="' + ((L + W - R) / 2) + '" y="' + (H - 4) + '" font-size="11" text-anchor="middle" fill="#05264B" font-family="JetBrains Mono,monospace">c (' + beer.unit.replace('uM', 'µM') + ')</text>';
    s += '<text x="12" y="' + ((T + H - B) / 2) + '" font-size="11" text-anchor="middle" fill="#05264B" font-family="JetBrains Mono,monospace" transform="rotate(-90 12 ' + ((T + H - B) / 2) + ')">A / l (cm⁻¹)</text></svg>';
    return s;
  }
  function bindBeer() {
    var bl = $('b_lam'), bu = $('b_unit'), bo = $('b_origin');
    if (bl) bl.onchange = function () { beer.lam = isFinite(num(bl.value)) ? num(bl.value) : null; renderBeer(); };
    if (bu) bu.onchange = function () { beer.unit = bu.value; renderBeer(); };
    if (bo) bo.onchange = function () { beer.origin = bo.checked; renderBeer(); };
  }

  // ------------------------------------------------------------------ results: processing and warnings
  function renderWarn() {
    var h = '';
    samples.forEach(function (s) {
      h += '<h3>' + esc(s.name) + '</h3>';
      if (!s.an) { h += '<div class="warn">' + errText(s.err) + '</div>'; return; }
      var st = [];
      if (s.parse) st.push(t('st_read', s.parse.d, s.parse.dc ? t('st_dc') : '', s.parse.n));
      st.push(t('st_q', t('q_' + s.qty), t('u_' + s.xUnit)));
      st.push(t('st_grid', f(s.an.range[0], 1), f(s.an.range[1], 1), sig(s.an.step, 3)));
      st.push(s.an.win ? t('st_sm', s.an.win, f(s.an.win * s.an.step, 1)) : t('st_nosm'));
      st.push(t('st_noise', sig(s.an.sigma, 2)));
      h += '<ul class="steps">' + st.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>';
      var w = s.an.warnings.filter(function (x) { return x.k !== 'converted'; }).map(function (x) {
        if (x.k === 'ahigh') return t('w_ahigh', x.v, x.lim);
        if (x.k === 'lowsnr') return t('w_lowsnr', f(x.v, 0));
        return t('w_' + x.k, x.v);
      });
      s.an.warnings.filter(function (x) { return x.k === 'converted'; }).forEach(function (x) { h += '<p class="note">' + t('w_converted', t('u_' + x.v)) + '</p>'; });
      h += w.length ? w.map(function (x) { return '<div class="warn">' + x + '</div>'; }).join('') : '<p class="ok">' + t('w_none') + '</p>';
    });
    $('p_warn').innerHTML = h;
  }

  // ------------------------------------------------------------------ method and references
  var REFS = [
    'CIE. (2018). <i>Colorimetry</i> (4th ed., CIE 015:2018). International Commission on Illumination. <a href="https://doi.org/10.25039/TR.015.2018" target="_blank" rel="noopener">https://doi.org/10.25039/TR.015.2018</a>',
    'International Electrotechnical Commission. (1999). <i>Multimedia systems and equipment – Colour measurement and management – Part 2-1: Default RGB colour space – sRGB</i> (IEC 61966-2-1:1999).',
    'Mooney, J., &amp; Kambhampati, P. (2013). Get the basics right: Jacobian conversion of wavelength and energy scales for quantitative analysis of emission spectra. <i>The Journal of Physical Chemistry Letters, 4</i>(19), 3316–3318. <a href="https://doi.org/10.1021/jz401508t" target="_blank" rel="noopener">https://doi.org/10.1021/jz401508t</a>',
    'Savitzky, A., &amp; Golay, M. J. E. (1964). Smoothing and differentiation of data by simplified least squares procedures. <i>Analytical Chemistry, 36</i>(8), 1627–1639. <a href="https://doi.org/10.1021/ac60214a047" target="_blank" rel="noopener">https://doi.org/10.1021/ac60214a047</a>',
    'Sharpe, M. R. (1984). Stray light in UV-VIS spectrophotometers. <i>Analytical Chemistry, 56</i>(2), 339A–356A. <a href="https://doi.org/10.1021/ac00266a003" target="_blank" rel="noopener">https://doi.org/10.1021/ac00266a003</a>',
    'Swinehart, D. F. (1962). The Beer–Lambert law. <i>Journal of Chemical Education, 39</i>(7), 333. <a href="https://doi.org/10.1021/ed039p333" target="_blank" rel="noopener">https://doi.org/10.1021/ed039p333</a>',
    'Taniguchi, M., &amp; Lindsey, J. S. (2018). Database of absorption and fluorescence spectra of &gt;300 common compounds for use in PhotochemCAD. <i>Photochemistry and Photobiology, 94</i>(2), 290–327. <a href="https://doi.org/10.1111/php.12860" target="_blank" rel="noopener">https://doi.org/10.1111/php.12860</a>',
    'Tiesinga, E., Mohr, P. J., Newell, D. B., &amp; Taylor, B. N. (2021). CODATA recommended values of the fundamental physical constants: 2018. <i>Reviews of Modern Physics, 93</i>(2), 025010. <a href="https://doi.org/10.1103/RevModPhys.93.025010" target="_blank" rel="noopener">https://doi.org/10.1103/RevModPhys.93.025010</a>',
    'Virtanen, P., Gommers, R., Oliphant, T. E., et al. (2020). SciPy 1.0: Fundamental algorithms for scientific computing in Python. <i>Nature Methods, 17</i>(3), 261–272. <a href="https://doi.org/10.1038/s41592-019-0686-2" target="_blank" rel="noopener">https://doi.org/10.1038/s41592-019-0686-2</a>'
  ];
  var METHOD = {
    ar: '<h2>الأسس العلمية</h2>' +
      '<h3>الامتصاصية والنفاذية</h3><p>الامتصاصية العشرية تُحسب من النفاذية <i class="v">T</i> (نسبة الضوء النافذ إلى الساقط)، وتتناسب مع التركيز وطول المسار بحسب قانون بير-لامبرت [6]:</p><div class="eq">A = −log<sub>10</sub> T = ε l c</div>' +
      '<p>حيث <i class="v">ε</i> معامل الامتصاص المولي و<i class="v">l</i> طول المسار و<i class="v">c</i> التركيز. ملفات الانعكاسية تُعرض وتُحلل كما هي، ولا تُحوّل إلى امتصاصية.</p>' +
      '<h3>طاقة الفوتون</h3><div class="eq">E = hc/λ = 1239.841984 eV·nm / λ</div><p>بقيم <i class="v">h</i> و<i class="v">c</i> و<i class="v">e</i> المضبوطة في CODATA 2018 [8]. الامتصاصية والنفاذية كميتان نقطيتان، فتُنقلان إلى محور الطاقة دون تصحيح يعقوبي، وهذا التصحيح يلزم الكثافات الطيفية مثل أطياف الانبعاث فقط [3]. عرض القمة بالطاقة يُحسب من حافتي العرض بالطول الموجي: <span class="n">ΔE = hc/λ₁ − hc/λ₂</span>.</p>' +
      '<h3>التنعيم والمشتقات</h3><p>مرشح سافيتسكي-غولاي [4]: ملاءمة كثيرة حدود من الدرجة الثانية بالمربعات الصغرى في نافذة متحركة، تحفظ موضع القمة وارتفاعها ما دامت النافذة أضيق من عرض القمة. يُستعمل المنحنى المنعّم للتحليل فقط، ويبقى المنحنى الأصلي في الرسم ما لم تختر غير ذلك. المشتقة الثانية المعكوسة تُظهر الحزم المتداخلة قممًا منفصلة.</p>' +
      '<h3>القمم وعرضها</h3><p>تُعرَّف القمة وبروزها وعرضها بتعريفات مكتبة SciPy [9]: البروز ارتفاع القمة فوق أعلى القاعدتين على جانبيها، والعرض FWHM عند نصف البروز باستيفاء خطي. وموضع القمة رأس قطع مكافئ يُلاءم بالمربعات الصغرى على النقاط الأعلى من 80% من البروز، فيتوسط الضوضاء بدل أن يتبع نقطة واحدة. تُقبل القمة إذا زاد بروزها على النسبة المختارة من مدى المنحنى وعلى خمسة أضعاف الضوضاء المقدرة حولها، لأن ضوضاء الامتصاصية تكبر كثيرًا حيث تصغر النفاذية. ولا تُعد القيمة العظمى عند طرف الملف قمة، لأنها غالبًا بداية حافة امتصاص.</p>' +
      '<h3>اللون</h3><p>القيم الثلاثية <i class="v">X</i> و<i class="v">Y</i> و<i class="v">Z</i> تُحسب من النفاذية أو الانعكاسية <i class="v">τ(λ)</i> كل 5 nm من 380 إلى 780 nm، تحت الإضاءة D65 وبالراصد القياسي CIE 1931 [1]:</p><div class="eq">X = k Σ S(λ) τ(λ) x̄(λ) Δλ ،  k = 100 / Σ S(λ) ȳ(λ) Δλ</div>' +
      '<p>ومنها الإحداثيات <i class="v">x</i> و<i class="v">y</i>، والنفاذية الضوئية <i class="v">Y</i>، وقيم CIELAB، والطول الموجي السائد (أو المكمّل للألوان الأرجوانية) والنقاء اللوني من تقاطع الخط الواصل بين النقطة البيضاء ولون العينة مع حدود الألوان الطيفية [1]. والمربع الملون تحويل إلى sRGB [2].</p>' +
      '<h3>قانون بير-لامبرت</h3><p>تُقرأ الامتصاصية عند طول موجي واحد لكل عينة، وتُلاءم مع التركيز بالمربعات الصغرى العادية، فالميل مقسومًا على طول المسار هو معامل الامتصاص، مع خطئه المعياري وخطأ الجزء المقطوع ومعامل التحديد. الجزء المقطوع البعيد عن الصفر يدل غالبًا على مشكلة في خط الأساس أو المرجع.</p>' +
      '<h3>حدود القياس</h3><p>عند الامتصاصية العالية يصل إلى الكاشف ضوء شارد من خارج الطول الموجي المقيس، فتبدو الامتصاصية أقل من حقيقتها وينحني خط بير-لامبرت [5]. الحد الافتراضي 3 يمكن تعديله حسب جهازك.</p>' +
      '<h3>التحقق</h3><p>اختُبرت الحسابات بمقارنتها بمكتبة SciPy للتنعيم والقمم والانحدار الخطي، وبمكتبة colour-science للحسابات اللونية، وعلى أطياف منشورة لصبغات قياسية من قاعدة بيانات PhotochemCAD [7]: رودامين 6G والفلوريسين ورودامين B، فجاء موضع القمة ضمن 0.5 nm من القيمة المنشورة، ومعامل الامتصاص المولي ضمن 0.4% منها.</p>' +
      '<h2>المراجع</h2>',
    en: '<h2>Scientific basis</h2>' +
      '<h3>Absorbance and transmittance</h3><p>Decadic absorbance is computed from the transmittance <i class="v">T</i> (transmitted over incident light) and is proportional to concentration and path length by the Beer–Lambert law [6]:</p><div class="eq">A = −log<sub>10</sub> T = ε l c</div>' +
      '<p>where <i class="v">ε</i> is the molar absorption coefficient, <i class="v">l</i> the path length and <i class="v">c</i> the concentration. Reflectance files are shown and analysed as they are, not converted to absorbance.</p>' +
      '<h3>Photon energy</h3><div class="eq">E = hc/λ = 1239.841984 eV·nm / λ</div><p>with the exact CODATA 2018 values of <i class="v">h</i>, <i class="v">c</i> and <i class="v">e</i> [8]. Absorbance and transmittance are point quantities, so they move to the energy axis without a Jacobian correction; that correction applies only to spectral densities such as emission spectra [3]. The band width in energy is computed from the two wavelength edges: <span class="n">ΔE = hc/λ₁ − hc/λ₂</span>.</p>' +
      '<h3>Smoothing and derivatives</h3><p>Savitzky–Golay filter [4]: a second-order least-squares polynomial in a moving window, which preserves band position and height while the window is narrower than the band. The smoothed curve is used for the analysis only; the plot shows the original unless you choose otherwise. The inverted second derivative shows overlapping bands as separate peaks.</p>' +
      '<h3>Bands and widths</h3><p>Peak, prominence and width follow the SciPy definitions [9]: prominence is the height of the peak above the higher of its two bases, and FWHM is the width at half the prominence, by linear interpolation. The band position is the vertex of a least-squares parabola over the points above 80 % of the prominence, so it averages the noise instead of following a single point. A band is accepted when its prominence exceeds the chosen fraction of the curve range and five times the noise estimated around it, because absorbance noise grows sharply where the transmittance is small. A maximum at the edge of the file is not a band: it is usually the start of an absorption edge.</p>' +
      '<h3>Colour</h3><p>Tristimulus values <i class="v">X</i>, <i class="v">Y</i>, <i class="v">Z</i> are computed from the transmittance or reflectance <i class="v">τ(λ)</i> every 5 nm from 380 to 780 nm, under illuminant D65 with the CIE 1931 standard observer [1]:</p><div class="eq">X = k Σ S(λ) τ(λ) x̄(λ) Δλ,  k = 100 / Σ S(λ) ȳ(λ) Δλ</div>' +
      '<p>From them come the chromaticity <i class="v">x</i>, <i class="v">y</i>, the luminous transmittance <i class="v">Y</i>, CIELAB, and the dominant (or, for purples, complementary) wavelength and excitation purity from the intersection of the line from the white point through the sample with the spectral locus [1]. The swatch is an sRGB conversion [2].</p>' +
      '<h3>Beer–Lambert law</h3><p>Absorbance is read at one wavelength for each sample and fitted against concentration by ordinary least squares; the slope over the path length is the absorption coefficient, with its standard error, the intercept error and the coefficient of determination. An intercept far from zero usually points to a baseline or reference problem.</p>' +
      '<h3>Measurement limits</h3><p>At high absorbance, stray light from outside the measured wavelength reaches the detector, so the absorbance reads low and the Beer–Lambert line bends [5]. The default limit of 3 can be changed for your instrument.</p>' +
      '<h3>Validation</h3><p>The calculations were tested against SciPy for smoothing, peaks and linear regression, against colour-science for colorimetry, and on published spectra of standard dyes from the PhotochemCAD database [7] (rhodamine 6G, fluorescein, rhodamine B): band positions within 0.5 nm and molar absorption coefficients within 0.4 % of the published values.</p>' +
      '<h2>References</h2>'
  };
  function renderMethod() { $('p_method').innerHTML = METHOD[LANG] + '<ol class="refs">' + REFS.map(function (r) { return '<li>' + r + '</li>'; }).join('') + '</ol>'; }

  // ------------------------------------------------------------------ exports
  function download(name, text, type) {
    var b = new Blob([text], { type: type }), a = document.createElement('a');
    a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  function csvq(v) { v = String(v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }
  $('csv1').onclick = function () {
    var ref = samples.filter(function (s) { return s.id === refId; })[0], rows = [['sample', 'lambda_peak_nm', 'E_peak_eV', 'height', 'FWHM_nm', 'FWHM_meV', 'other_bands_nm', 'dlambda_nm', 'dE_meV', 'similarity_r', 'SNR', 'edge_eV', 'Y_percent', 'x', 'y', 'L', 'a', 'b', 'dominant_nm', 'complementary', 'purity']];
    samples.filter(function (s) { return s.an; }).forEach(function (s) {
      var m = s.an.main, c = s.an.colour, d = s.match && ref && ref.an && ref.an.main && s.id !== refId ? s.match : null;
      rows.push([s.name, m ? m.lam.toFixed(2) : '', m ? m.E.toFixed(4) : '', m ? m.y.toPrecision(5) : '', m ? m.fwhm.toFixed(2) : '', m ? (1000 * m.fwhmE).toFixed(1) : '',
        s.an.peaks.slice(1, 5).map(function (p) { return p.lam.toFixed(1); }).join(' '), d ? (d.lam - ref.an.main.lam).toFixed(2) : '', d ? (1000 * (d.E - ref.an.main.E)).toFixed(1) : '',
        isFinite(s.r) ? s.r.toFixed(5) : '', isFinite(s.an.snr) ? s.an.snr.toFixed(0) : '', s.an.edge ? s.an.edge.E.toFixed(3) : '',
        c ? c.Y.toFixed(2) : '', c ? c.x.toFixed(4) : '', c ? c.y.toFixed(4) : '', c ? c.L.toFixed(2) : '', c ? c.a.toFixed(2) : '', c ? c.b.toFixed(2) : '',
        c && c.dom && !c.dom.achromatic ? c.dom.wl.toFixed(1) : '', c && c.dom ? !!c.dom.complementary : '', c && c.dom && !c.dom.achromatic ? c.dom.purity.toFixed(4) : '']);
    });
    download('spectra-results.csv', '﻿' + rows.map(function (r) { return r.map(csvq).join(','); }).join('\n'), 'text/csv');
  };
  $('csv2').onclick = function () {
    var rows = [['sample', 'lambda_nm', 'E_eV', 'A', 'T_or_R_percent', 'A_smoothed']];
    samples.filter(function (s) { return s.an; }).forEach(function (s) {
      s.sp.lam.forEach(function (l, i) { rows.push([s.name, l.toFixed(3), (HC / l).toFixed(5), s.sp.kind === 'A' ? s.sp.A[i].toPrecision(6) : '', (100 * (s.sp.kind === 'R' ? s.sp.R[i] : s.sp.T[i])).toPrecision(6), s.sp.kind === 'A' ? s.an.smooth[i].toPrecision(6) : '']); });
    });
    download('spectra-processed.csv', '﻿' + rows.map(function (r) { return r.map(csvq).join(','); }).join('\n'), 'text/csv');
  };
  function svgText() { var s = new XMLSerializer().serializeToString($('plot')); if (!/xmlns=/.test(s)) s = s.replace('<svg', '<svg xmlns="' + NS + '"'); return s; }
  $('svgdl').onclick = function () { download('spectra-plot.svg', svgText(), 'image/svg+xml'); };
  $('png').onclick = function () {
    var svg = $('plot'), vb = svg.getAttribute('viewBox').split(' ').map(Number), sc = 3, img = new Image();
    img.onload = function () {
      var c = document.createElement('canvas'); c.width = vb[2] * sc; c.height = vb[3] * sc;
      var g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
      c.toBlob(function (b) { var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'spectra-plot.png'; document.body.appendChild(a); a.click(); setTimeout(function () { a.remove(); }, 500); });
    };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgText());
  };
  $('print').onclick = function () { window.print(); };

  // ------------------------------------------------------------------ wiring
  function update(light) {
    if (!light) analyseAll();
    $('main').hidden = !samples.length;
    if (!samples.length) return;
    if (!light) renderSamples();
    drawPlot(); renderPeaks(); renderColour(); renderBeer(); renderWarn(); renderMethod();
  }
  ['o_sm', 'o_pr', 'o_lim'].forEach(function (id) { $(id).addEventListener('change', function () { update(); }); });
  ['o_x', 'o_y', 'o_min', 'o_max', 'o_showsm'].forEach(function (id) { $(id).addEventListener('change', function () { drawPlot(); }); });
  var drop = $('drop');
  drop.addEventListener('click', function () { $('file').click(); });
  drop.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); $('file').click(); } });
  drop.addEventListener('dragover', function (e) { e.preventDefault(); drop.classList.add('over'); });
  drop.addEventListener('dragleave', function () { drop.classList.remove('over'); });
  drop.addEventListener('drop', function (e) { e.preventDefault(); drop.classList.remove('over'); readFiles(e.dataTransfer.files); });
  $('file').addEventListener('change', function () { readFiles(this.files); this.value = ''; });
  $('demo').addEventListener('click', function () { demo(1); });
  var d2 = document.createElement('button'); d2.type = 'button'; d2.className = 'sec'; d2.id = 'demo2'; d2.setAttribute('data-t', 'demo2'); $('demo').after(d2);
  d2.addEventListener('click', function () { demo(2); });
  $('clear').addEventListener('click', function () { samples = []; refId = null; demoOn = false; $('demonote').hidden = true; $('readlog').innerHTML = ''; update(); });
  $('tabs').addEventListener('click', function (e) {
    var b = e.target.closest('button[data-p]'); if (!b) return;
    Array.prototype.forEach.call($('tabs').children, function (x) { x.setAttribute('aria-selected', x === b ? 'true' : 'false'); $(x.dataset.p).hidden = x !== b; });
  });
  function applyLang() {
    document.documentElement.lang = LANG; document.documentElement.dir = LANG === 'ar' ? 'rtl' : 'ltr';
    Array.prototype.forEach.call(document.querySelectorAll('[data-t]'), function (n) { n.textContent = t(n.getAttribute('data-t')); });
    $('lang').textContent = LANG === 'ar' ? 'English' : 'العربية';
    document.title = t('title') + ' | ' + (LANG === 'ar' ? 'معامل الفيزياء' : 'Physics Labs');
    $('ver').textContent = S.VERSION;
    if (demoOn && demoKind) { demo(demoKind); return; }
    update();
  }
  $('lang').addEventListener('click', function () { LANG = LANG === 'ar' ? 'en' : 'ar'; applyLang(); });
  var rw = 0; window.addEventListener('resize', function () { var w = $('plotbox').clientWidth; if (Math.abs(w - rw) > 4 && plotData) { rw = w; drawPlot(); } });
  window.PLSpecApp = { samples: function () { return samples; }, demo: demo, readText: function (name, text) { var p = S.parse(text, name); p.series.forEach(function (s, k) { addSample(p.series.length > 1 ? s.label : name, p.x, s.y, p.guess.xUnit, p.guess.qty[k], name, { parse: { d: p.delimiter, dc: p.decimalComma, n: p.x.length } }); }); update(); }, setConc: function (i, c, l) { samples[i].c = c; if (l) samples[i].l = l; update(); }, beer: beer, update: update };
  // embedded in an article: report the page height so the iframe can fit it
  var lastH = 0;
  function postH() { var w = document.querySelector('.wrap') || document.body, h = Math.ceil(w.getBoundingClientRect().bottom + (window.scrollY || 0) + 16); if (Math.abs(h - lastH) > 2 && window.parent !== window) { lastH = h; try { window.parent.postMessage({ plspec: h }, '*'); } catch (e) {} } }
  if (window.ResizeObserver) new ResizeObserver(postH).observe(document.querySelector('.wrap') || document.body); else setInterval(postH, 800);
  window.addEventListener('load', postH);
  applyLang();
})();
