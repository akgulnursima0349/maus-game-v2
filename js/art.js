/* Kodla çizilen nesneler. Hepsi 200x200 tuvalde, Robi ile aynı kalın lacivert çizgi dilinde.
 * KK.src('elma') bir görsel adresi verir; data/images.js içinde karşılığı varsa o dosya kullanılır. */
(function () {
  'use strict';
  var KK = window.KK, N = '#23304a';
  var S = 'stroke="' + N + '" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"';
  function p(d, f, x) { return '<path d="' + d + '" fill="' + (f || 'none') + '" ' + S + ' ' + (x || '') + '/>'; }
  function q(d, f, o) { return '<path d="' + d + '" fill="' + f + '" opacity="' + (o == null ? 1 : o) + '"/>'; }
  function c(x, y, r, f) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + f + '" ' + S + '/>'; }
  function d(x, y, r, f, o) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + f + '" opacity="' + (o == null ? 1 : o) + '"/>'; }
  function e(x, y, a, b, f, t) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + a + '" ry="' + b + '" fill="' + f + '" ' + S + (t ? ' transform="rotate(' + t + ' ' + x + ' ' + y + ')"' : '') + '/>'; }
  function r(x, y, w, h, k, f) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + k + '" fill="' + f + '" ' + S + '/>'; }
  function hl(x, y, a, b, t) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + a + '" ry="' + b + '" fill="#fff" opacity=".5" transform="rotate(' + (t || -30) + ' ' + x + ' ' + y + ')"/>'; }
  function face(x, y, s) {
    s = s || 1;
    return d(x - 20 * s, y, 6.5 * s, N) + d(x + 20 * s, y, 6.5 * s, N) + d(x - 18 * s, y - 2.5 * s, 2.2 * s, '#fff') + d(x + 22 * s, y - 2.5 * s, 2.2 * s, '#fff') +
      '<path d="M' + (x - 9 * s) + ' ' + (y + 9 * s) + 'q' + 9 * s + ' ' + 11 * s + ' ' + 18 * s + ' 0" fill="none" stroke="' + N + '" stroke-width="' + 5 * s + '" stroke-linecap="round"/>' +
      d(x - 32 * s, y + 12 * s, 7 * s, '#ff7d7d', .45) + d(x + 32 * s, y + 12 * s, 7 * s, '#ff7d7d', .45);
  }
  var STAR = 'M100 18l24 52 57 7-42 39 11 56-50-28-50 28 11-56-42-39 57-7z';
  function star(f) { return p(STAR, f); }
  function balloon(f) { return p('M100 150q-14 18 2 38', 'none') + e(100, 82, 58, 68, f) + p('M90 150h20l-10-10z', f) + hl(78, 54, 12, 22); }
  function gem(f, l) { return p('M50 40h100l36 46-86 92L14 86z', f) + q('M50 44l24 42 26-42z', l, .75) + p('M14 86h172M74 86l26 92 26-92M74 86L100 40l26 46', 'none'); }
  function crate(f, l) { return r(22, 40, 156, 138, 14, f) + q('M30 48h140v22H30z', '#fff', .28) + r(42, 82, 116, 62, 12, l); }
  function folder(f, l) { return p('M20 52q0-14 14-14h44l18 20h70q14 0 14 14v84q0 14-14 14H34q-14 0-14-14z', f) + p('M20 88h160v68q0 14-14 14H34q-14 0-14-14z', l); }
  function arrow(f) { return p('M36 18l128 84-56 12 32 56-30 16-32-58-42 38z', f) + q('M48 42l74 50-32 6z', '#fff', .4); }
  function car(f) { return p('M14 128q0-26 28-30l16-34q6-12 20-12h48q12 0 20 10l22 34q22 2 22 24v22H14z', f) + p('M62 96l12-26q2-4 8-4h12v30zM106 66h16q6 0 10 6l16 24h-42z', '#cfefff') + c(56, 146, 22, '#4a5878') + c(146, 146, 22, '#4a5878') + d(56, 146, 8, '#fff') + d(146, 146, 8, '#fff') + d(182, 116, 6, '#ffe27a'); }

  var A = {
    /* kelime resimleri */
    elma: p('M100 58c-34-22-78 0-74 50 4 46 40 78 74 62 34 16 70-16 74-62 4-50-40-72-74-50z', '#f0463c') + p('M100 58q-2-24 12-36', 'none') + p('M112 34q24-18 44-2-20 20-44 2z', '#5cc25a') + hl(56, 92, 10, 22) + face(104, 112),
    top: c(100, 104, 76, '#fff') + p('M100 28q-34 76 0 152M100 28q34 76 0 152', '#f0463c') + p('M28 84q72 34 144 0', 'none') + hl(66, 62, 10, 18, 40),
    ay: p('M130 24a80 80 0 1 0 44 112A66 66 0 0 1 130 24z', '#ffd84a') + hl(50, 92, 9, 24, 8) + face(74, 122, .8),
    ev: r(40, 92, 120, 86, 6, '#fff1d6') + p('M18 100l82-74 82 74z', '#f0463c') + r(84, 122, 34, 56, 6, '#b8703a') + r(52, 112, 24, 24, 4, '#7fd0f8') + r(126, 112, 24, 24, 4, '#7fd0f8') + d(110, 152, 4, '#ffd84a'),
    at: p('M52 178l10-62q-20-8-28 8 0-40 34-50l22-46 14 20q48 6 66 60 2 14-14 16l-46-14 4 68z', '#c98549') + p('M90 28q-34 10-40 60', 'none') + d(122, 74, 7, N) + d(158, 106, 4, N),
    arı: e(66, 66, 34, 22, '#dff4ff', 40) + e(122, 62, 34, 22, '#dff4ff', -40) + e(100, 118, 66, 50, '#ffd035') + p('M84 72q-14 46 0 92M120 74q14 44 0 88', 'none', 'style="stroke-width:16"') + p('M166 118l22 4-20 12', N) + d(56, 108, 7, N) + p('M48 126q8 8 16 2', 'none') + p('M52 74q-10-22-26-24M66 68q0-20-10-34', 'none'),
    balık: p('M140 104l44-42q8 42 0 84z', '#ff8a1f') + p('M18 104q50-76 128 0-78 76-128 0z', '#ff9f3d') + p('M92 70q16-28 38-20-2 22-10 32', '#ff8a1f') + d(54, 94, 9, '#fff') + d(54, 94, 6, N) + p('M84 80q14 24 0 48', 'none') + p('M36 116q8 6 16 2', 'none'),
    kedi: p('M44 100L38 32l42 26h40l42-26-6 68q14 74-56 76-70-2-56-76z', '#ff9f3d') + p('M52 48l4 26 18-14zM148 48l-4 26-18-14z', '#ffc7c7') + p('M100 60v22M84 62v14M116 62v14', 'none') + face(100, 112, 1.2) + p('M30 118l26 4M30 140l26-6M170 118l-26 4M170 140l-26-6', 'none'),
    köpek: e(100, 104, 66, 66, '#e8b47a') + p('M44 66q-34 4-28 68 26 10 36-30zM156 66q34 4 28 68-26 10-36-30z', '#8a5a34') + e(100, 130, 34, 26, '#fff1dc') + e(100, 118, 13, 9, N) + d(74, 90, 8, N) + d(126, 90, 8, N) + p('M100 128v10q-10 10-18 2M100 138q10 10 18 2', 'none'),
    kuş: p('M150 96l36-10-26 34z', '#3d8ff0') + e(94, 104, 64, 58, '#5aa9ff') + p('M96 104q40-10 48 28-44 18-48-28z', '#2f7de0') + p('M34 92L8 104l26 12z', '#ffb02e') + d(64, 84, 10, '#fff') + d(62, 85, 6, N) + p('M84 162v20M108 162v20', 'none'),
    güneş: [0, 45, 90, 135, 180, 225, 270, 315].map(function (a) { return p('M88 30l12-24 12 24z', '#ff9f3d', 'transform="rotate(' + a + ' 100 100)"'); }).join('') + c(100, 100, 58, '#ffd035') + hl(76, 72, 9, 18, 40) + face(100, 100, 1.1),
    yıldız: star('#ffd035') + hl(72, 78, 7, 14) + face(100, 104),
    çiçek: p('M100 120v68M100 160q26-26 44-10-18 22-44 10z', '#5cc25a') + [0, 72, 144, 216, 288].map(function (a) { return e(100, 42, 24, 28, '#ff8fb8').replace('/>', ' transform="rotate(' + a + ' 100 84)"/>'); }).join('') + c(100, 84, 22, '#ffd035'),
    ağaç: p('M82 188l6-62h24l6 62z', '#b8703a') + p('M100 14c34 0 44 24 42 36 34 4 42 52 6 66-16 24-80 24-96 0-36-14-28-62 6-66-2-12 8-36 42-36z', '#5cc25a') + hl(70, 58, 10, 20) + d(120, 74, 8, '#f0463c') + d(78, 98, 8, '#f0463c') + d(126, 108, 8, '#f0463c'),
    gemi: p('M100 24v94', 'none') + p('M108 30q58 30 58 80h-58z', '#fff') + p('M92 46q-40 26-44 64h44z', '#ffd035') + p('M16 122h168q-8 52-46 52H62q-38 0-46-52z', '#f0463c') + q('M24 130h152v10H26z', '#fff', .5) + p('M100 24l24 8-24 8', '#3d8ff0'),
    araba: car('#3d8ff0'), araba_k: car('#f0463c'), araba_b: car('#8c9ab5'),
    kitap: p('M100 50q-36-24-84-12v118q48-10 84 14 36-24 84-14V38q-48-12-84 12z', '#fff') + p('M100 50v120', 'none') + p('M34 66q26-4 46 6M34 92q26-4 46 6M120 72q20-10 46-6M120 98q20-10 46-6', 'none', 'style="stroke:#7fb4e8"'),
    kalem: '<g transform="rotate(40 100 100)">' + r(78, 20, 44, 118, 4, '#ffd035') + r(78, 12, 44, 24, 8, '#ff8fb8') + p('M78 138l22 46 22-46z', '#ffe7c4') + q('M92 166l8 18 8-18z', N) + p('M100 40v96', 'none', 'style="stroke-width:4"') + '</g>',
    kapı: r(40, 14, 120, 174, 10, '#b8703a') + r(60, 34, 80, 54, 6, '#d99559') + r(60, 106, 80, 62, 6, '#d99559') + c(142, 100, 7, '#ffd035'),
    kutu: p('M24 72l76-34 76 34-76 36z', '#f3c07e') + p('M24 72v78l76 38V108zM176 72v78l-76 38V108z', '#dc9d56') + p('M62 54l76 36v26', 'none', 'style="stroke:#fff1d6"'),
    balon: balloon('#f0463c') + face(100, 84, 1), balon_m: balloon('#3d9bf5'), balon_y: balloon('#4cc262'), balon_s: balloon('#ffc72d'), balon_p: balloon('#ff7fb0'), balon_o: balloon('#a77bf3'),
    bulut: p('M54 154q-38 0-38-34 0-32 34-34 6-46 52-46 44 0 52 42 32 0 32 36 0 36-36 36z', '#fff') + face(102, 112, 1.1),
    fırtına: p('M54 134q-38 0-38-34 0-32 34-34 6-46 52-46 44 0 52 42 32 0 32 36 0 36-36 36z', '#8f9dc4') + p('M66 78l26 10M136 78l-26 10', 'none') + d(80, 96, 7, N) + d(122, 96, 7, N) + p('M86 118q15-12 30 0', 'none') + p('M100 134l-18 30h20l-10 28 34-38h-20l14-20z', '#ffd035'),
    roket: p('M66 112l-34 34v26l40-18zM134 112l34 34v26l-40-18z', '#f0463c') + p('M80 160q20 44 40 0z', '#ffb02e') + p('M100 8q44 44 36 112l-12 40H76l-12-40Q56 52 100 8z', '#fff') + p('M100 8q24 24 32 52H68q8-28 32-52z', '#f0463c') + c(100, 92, 20, '#7fd0f8') + hl(94, 86, 5, 9, 40),
    uçak: p('M20 92l22 10L30 128l-14-6zM76 92L56 34h22l50 50zM80 118l-14 56h22l42-54z', '#3d8ff0') + p('M18 84q80-10 136 0 36 8 34 22-2 14-36 16-80 6-122-14z', '#fff') + p('M150 86q18 4 22 14h-26z', '#7fd0f8') + d(76, 98, 5, N) + d(98, 98, 5, N) + d(120, 98, 5, N),
    anahtar: c(60, 100, 40, '#ffd035') + c(60, 100, 15, '#fff') + p('M98 90h86v20h-14v18h-16v-18h-14v14h-16v-14H98z', '#ffd035'),
    robot: r(46, 62, 108, 84, 22, '#8bd44a') + p('M100 62V36', 'none') + c(100, 28, 11, '#ffb02e') + r(28, 88, 18, 32, 8, '#ff8a1f') + r(154, 88, 18, 32, 8, '#ff8a1f') + d(76, 98, 15, '#fff') + d(124, 98, 15, '#fff') + d(78, 99, 8, N) + d(122, 99, 8, N) + p('M82 124q18 12 36 0', 'none') + r(66, 150, 68, 34, 12, '#8bd44a'),
    şemsiye: p('M100 34v126q0 20 20 20t18-20', 'none', 'style="stroke-width:10"') + p('M14 108Q22 28 100 24q78 4 86 84-22-18-44 0-20-18-42 0-22-18-42 0-22-18-44 0z', '#f0463c') + p('M58 108q4-60 42-84 38 24 42 84-20-18-42 0-22-18-42 0z', '#ffd035'),
    şeker: p('M52 100L14 66l-2 68zM148 100l38-34 2 68z', '#ff8fb8') + c(100, 100, 50, '#ff5f97') + p('M74 64q42 26 20 84M112 54q36 34 14 90', 'none', 'style="stroke:#fff;stroke-width:9"') + '<circle cx="100" cy="100" r="50" fill="none" ' + S + '/>',
    mantar: p('M76 108q6 40-6 68h60q-12-28-6-68z', '#fff1dc') + p('M18 112Q22 28 100 26q78 2 82 86-82 26-164 0z', '#f0463c') + d(66, 72, 13, '#fff') + d(112, 58, 11, '#fff') + d(144, 90, 12, '#fff') + face(100, 142, .75),
    muz: p('M40 40q-6 120 116 122 18 0 20-14-74 2-96-112z', '#ffd035') + p('M40 40l4-18h22l14 14z', '#b8703a') + p('M62 62q14 76 82 90', 'none', 'style="stroke-width:4"'),
    ördek: p('M44 118q-22 58 60 58 78 0 80-72-30 18-60 6-20-8-14-32 6-48-34-50-38 0-40 40 0 14 8 24z', '#ffd84a') + p('M38 66L8 76q8 18 34 14z', '#ff8a1f') + d(66, 58, 7, N) + p('M96 128q34 22 54-4', 'none'),
    lale: p('M100 104v84M100 178q-40-8-44-52 34 8 44 52zM100 178q40-8 44-52-34 8-44 52z', '#5cc25a') + p('M54 30l26 24 20-36 20 36 26-24q10 84-46 86-56-2-46-86z', '#ff5f97'),
    dağ: p('M8 172L78 40l34 54 18-26 62 104z', '#8c9ab5') + p('M78 40l24 38-16 10-14-10-14 6z', '#fff') + p('M130 68l22 38-16-4-10 6-10-12z', '#fff'),
    hediye: r(34, 84, 132, 96, 8, '#3d9bf5') + r(24, 58, 152, 34, 8, '#5ab0ff') + r(86, 58, 28, 122, 2, '#ffd035') + p('M100 58q-52-8-42-34 16-14 42 34zM100 58q52-8 42-34-16-14-42 34z', '#ffd035'),
    pasta: r(26, 104, 148, 74, 12, '#ffe7c4') + p('M26 116q0-28 28-28h92q28 0 28 28-12 20-26 2-12 20-24 0-12 20-24 0-12 20-24 0-12 20-26-2-12 18-24 0z', '#ff8fb8') + r(92, 48, 16, 40, 4, '#7fd0f8') + p('M100 18q18 20 0 28-18-8 0-28z', '#ffb02e'),
    kale: p('M20 180V60h26v18h22V60h26v18h12V60h26v18h22V60h26v120z', '#d8c6f5') + p('M80 180v-34q20-30 40 0v34z', '#8a6fc9') + p('M100 58V16l34 14-34 12', '#f0463c'),
    /* oyun nesneleri */
    yıldız_dolu: star('#ffd035') + hl(72, 78, 7, 14), yıldız_boş: star('#e3e9f4'),
    elmas: gem('#4fd0f0', '#d6f7ff'), elmas_k: gem('#ff6b8b', '#ffd6df'), elmas_y: gem('#5fd77a', '#d9ffe0'),
    kasa_kırmızı: crate('#f0463c', '#ff8b84'), kasa_mavi: crate('#3d8ff0', '#8cc2ff'), kasa_sarı: crate('#fbc02d', '#ffe48d'), kasa_yeşil: crate('#3fb85a', '#93e2a4'),
    boya_kırmızı: c(100, 100, 74, '#f0463c') + hl(70, 64, 11, 22, 45) + face(100, 104, 1.2), boya_mavi: r(28, 28, 144, 144, 24, '#3d8ff0') + hl(56, 56, 9, 18, 45) + face(100, 104, 1.2),
    boya_sarı: p('M100 20l88 150H12z', '#fbc02d') + face(100, 128, 1.1), boya_yeşil: p('M56 24h88l44 76-44 76H56L12 100z', '#3fb85a') + face(100, 104, 1.2),
    kaya: p('M20 160q-6-60 34-84 40-34 84-6 44 20 44 90-80 24-162 0z', '#9aa7c0') + p('M62 96q20-22 44-16M120 124q20 0 26 14', 'none') + hl(64, 108, 7, 16, 30),
    kütük: r(14, 64, 172, 72, 34, '#b8703a') + e(158, 100, 24, 34, '#e8b47a') + p('M36 86h70M30 112h84', 'none', 'style="stroke-width:5"') + c(158, 100, 8, '#b8703a'),
    çit: p('M36 180V64l18-22 18 22v116zM128 180V64l18-22 18 22v116z', '#d99559') + r(12, 88, 176, 24, 8, '#d99559') + r(12, 134, 176, 24, 8, '#d99559'),
    kayık: p('M100 20v90', 'none') + p('M108 26q50 30 52 76h-52z', '#fff') + p('M14 112h172q-12 58-52 58H66q-40 0-52-58z', '#ff9f3d') + q('M22 120h156v10H25z', '#fff', .45) + p('M100 20l-26 10 26 10', '#8bd44a'),
    sandık: p('M22 92q0-50 40-50h76q40 0 40 50z', '#d9853f') + r(22, 92, 156, 82, 8, '#c06f2d') + r(84, 78, 32, 40, 6, '#ffd035') + d(100, 98, 6, N),
    sandık_açık: p('M26 72Q28 16 64 16h72q36 0 38 56z', '#8a4f22') + e(100, 84, 66, 26, '#ffd035') + r(22, 92, 156, 82, 8, '#c06f2d') + r(84, 88, 32, 34, 6, '#ffe48d') + d(70, 72, 8, '#fff') + d(124, 70, 6, '#fff'),
    sepet: p('M50 78q2-54 50-54t50 54', 'none', 'style="stroke-width:12"') + p('M16 78h168l-22 98H38z', '#e8b47a') + p('M28 108h144M36 142h128M70 78l6 98M130 78l-6 98', 'none', 'style="stroke-width:5"'),
    klasör: folder('#f0b429', '#ffd35c'), klasör_m: folder('#3d8ff0', '#7ab5ff') + c(100, 128, 0, 'none') + p('M66 152l22-28 16 18 12-12 20 22z', '#fff'),
    klasör_n: folder('#e0528a', '#ff8fb8') + e(84, 146, 11, 9, '#fff') + e(124, 138, 11, 9, '#fff') + p('M94 146v-36l40-8v36', 'none'), klasör_o: folder('#3fb85a', '#7fdc93') + r(68, 112, 64, 38, 18, '#fff') + p('M84 122v18M75 131h18', 'none', 'style="stroke-width:5"') + d(118, 131, 6, '#f0463c'),
    dosya_m: p('M38 14h88l38 38v134H38z', '#fff') + p('M126 14v38h38', '#dbe6f5') + p('M54 156l30-44 22 26 14-16 26 34z', '#5cc25a') + c(126, 88, 11, '#ffd035'), dosya_n: p('M38 14h88l38 38v134H38z', '#fff') + p('M126 14v38h38', '#dbe6f5') + e(80, 150, 14, 11, '#ff5f97') + e(128, 140, 14, 11, '#ff5f97') + p('M93 150V94l48-10v56', 'none'),
    dosya_o: p('M38 14h88l38 38v134H38z', '#fff') + p('M126 14v38h38', '#dbe6f5') + r(52, 94, 98, 58, 28, '#7fd0f8') + p('M78 110v26M65 123h26', 'none') + d(124, 123, 9, '#f0463c'),
    çöp: p('M42 62h116l-12 124H54z', '#b9c6dc') + r(28, 40, 144, 24, 10, '#d5deec') + p('M80 40q0-20 20-20t20 20M76 86l4 76M100 86v76M124 86l-4 76', 'none'),
    çamur: p('M20 128q-4-32 34-30 8-38 46-24 34-20 46 18 40-4 36 34 6 38-34 32-30 22-52 2-32 16-46-6-32 4-30-26z', '#a5764c') + d(76, 116, 9, '#c79a6d') + d(124, 128, 7, '#c79a6d') + d(100, 100, 6, '#c79a6d'),
    kilit: p('M62 92V66q0-40 38-40t38 40v26', 'none', 'style="stroke-width:16"') + r(38, 88, 124, 92, 20, '#fbc02d') + c(100, 126, 11, N) + p('M100 130v24', 'none', 'style="stroke-width:10"'),
    kupa: p('M52 40H18q0 56 50 58M148 40h34q0 56-50 58', 'none', 'style="stroke-width:12"') + p('M46 22h108q2 92-54 104-56-12-54-104z', '#ffd035') + p('M88 124h24v28h26v26H62v-26h26z', '#ffb02e') + p('M100 42l8 18 19 2-14 13 4 19-17-10-17 10 4-19-14-13 19-2z', '#fff') ,
    bayrak: p('M50 188V18', 'none', 'style="stroke-width:12"') + p('M54 24q36-20 66 0t60 0v78q-30 20-60 0t-66 0z', '#f0463c'),
    lamba_açık: d(100, 80, 82, '#ffe27a', .45) + p('M100 20q52 0 54 54 0 28-28 52v22H74v-22Q46 102 46 74q2-54 54-54z', '#ffe27a') + r(74, 148, 52, 30, 8, '#8c9ab5') + p('M84 82l16 18 16-18', 'none'), lamba: p('M100 20q52 0 54 54 0 28-28 52v22H74v-22Q46 102 46 74q2-54 54-54z', '#e6ecf5') + r(74, 148, 52, 30, 8, '#8c9ab5') + p('M84 82l16 18 16-18', 'none'),
    kalp: p('M100 178Q12 118 20 66q8-42 46-38 24 4 34 28 10-24 34-28 38-4 46 38 8 52-80 112z', '#ff5f7e') + hl(54, 64, 9, 18, 30),
    el: p('M78 176q-30-24-46-58-6-16 10-18 12 0 24 22V32q2-14 14-14t14 14v54q26-6 40 0 30 6 34 30 4 40-18 60z', '#fff') + p('M94 88v24M118 88v20M142 94v16', 'none', 'style="stroke-width:5"'),
    ok_im: arrow('#fff'),
    el_im: p('M78 176q-30-24-46-58-6-16 10-18 12 0 24 22V32q2-14 14-14t14 14v54q26-6 40 0 30 6 34 30 4 40-18 60z', '#ffe7c4'),
    kaptan: p('M30 104q-14-56 70-64 84 8 70 64-70-22-140 0z', '#fff') + p('M34 102q66-22 132 0l-4 26q-62-20-124 0z', '#23304a') + c(100, 82, 15, '#ffd035'),
    dişli: [0, 45, 90, 135].map(function (a) { return '<rect x="82" y="14" width="36" height="172" rx="8" fill="#9fb0cd" ' + S + ' transform="rotate(' + a + ' 100 100)"/>'; }).join('') + d(100, 100, 58, '#9fb0cd') + c(100, 100, 24, '#fff')
  };
  /* imleçler: ucu sol üstte, sistem imleci gibi hassas */
  A.im_mavi = arrow('#3d9bf5'); A.im_kırmızı = arrow('#f0463c'); A.im_yeşil = arrow('#4cc262'); A.im_mor = arrow('#a77bf3');
  A.im_yıldız = arrow('#ffd035') + '<g transform="translate(112 96) scale(.45)">' + star('#ff8fb8') + '</g>';
  A.im_roket = '<g transform="rotate(-38 100 100)">' + A.roket + '</g>';

  var cache = {};
  KK.artNames = Object.keys(A);
  KK.svgOf = function (id) { return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200">' + (A[id] || c(100, 100, 60, '#f0f')) + '</svg>'; };
  KK.uri = function (svg) { return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); };
  KK.src = function (id) {
    if (KK.images && KK.images[id]) return KK.images[id];
    if (!A[id]) console.error('Çizim yok:', id);
    return cache[id] || (cache[id] = KK.uri(KK.svgOf(id)));
  };
  KK.img = function (id, cls, size) {
    var im = KK.el('img', { src: KK.src(id), alt: '', draggable: 'false', class: cls || '' });
    if (size) { im.style.width = size + 'px'; im.style.height = size + 'px'; }
    return im;
  };
  KK.CURSORS = ['mavi', 'kırmızı', 'yeşil', 'mor', 'yıldız', 'roket'];
  KK.AVATARS = ['kedi', 'köpek', 'kuş', 'balık', 'robot', 'güneş', 'ördek', 'roket', 'mantar', 'arı', 'yıldız', 'kaptan'];
  KK.applyCursor = function () {
    var q = KK.profiles.current(), id = 'im_' + (q && A['im_' + q.cursor] ? q.cursor : 'mavi');
    var svg = KK.svgOf(id).replace('width="200" height="200"', 'width="52" height="52"');
    var hot = id === 'im_roket' ? '9 9' : '9 5';
    document.documentElement.style.setProperty('--cur', 'url("' + KK.uri(svg).replace(/"/g, '%22') + '") ' + hot + ', auto');
  };
  KK.state.onChange(function (k) { if (k === 'profile') KK.applyCursor(); });
  KK.applyCursor();
})();
