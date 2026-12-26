/* İsme özel başarı belgesi. Tek çizim (A4 yatay tuval) hem ekranda, hem yazıcıda, hem PNG'de kullanılır. */
(function () {
  'use strict';
  var KK = window.KK, el = KK.el, W = 2480, H = 1754, N = '#23304a';
  function load(src) { return new Promise(function (ok) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = function () { ok(null); }; i.src = src; }); }
  function font(c, px, w) { c.font = (w || 800) + ' ' + px + 'px "Baloo 2", "Trebuchet MS", sans-serif'; }
  function fitText(c, t, x, y, px, max, w) { do { font(c, px, w); px -= 4; } while (c.measureText(t).width > max && px > 40); c.fillText(t, x, y); }

  function draw(cv, o, im) {
    var c = cv.getContext('2d'), g = c.createLinearGradient(0, 0, 0, H); c.clearRect(0, 0, W, H);
    g.addColorStop(0, '#bfe8ff'); g.addColorStop(1, '#eafaff'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    /* çerçeve: klavye tuşları */
    var keys = 'KLAVYEKAPTANIFAREUSTASIROBİİLEOYNADIÖĞRENDİBAŞARDI'.split(''), cols = ['#ffd6e4', '#ffe9b0', '#d2f3cf', '#cfe7ff', '#e4d9ff'], k = 0;
    function cap(x, y, w, h) { c.fillStyle = 'rgba(35,48,74,.22)'; rr(x, y + 9, w, h, 22); c.fill(); c.fillStyle = cols[k % 5]; rr(x, y, w, h, 22); c.fill(); c.lineWidth = 6; c.strokeStyle = N; c.stroke(); c.fillStyle = N; font(c, 54); c.textAlign = 'center'; c.fillText(keys[k % keys.length], x + w / 2, y + h / 2 + 19); k++; }
    function rr(x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
    var nx = 21, ny = 13, kw = (W - 80) / nx, kh = (H - 80) / ny, i;
    for (i = 0; i < nx; i++) cap(40 + i * kw + 5, 40, kw - 10, kh - 16);
    for (i = 1; i < ny; i++) cap(40 + (nx - 1) * kw + 5, 40 + i * kh, kw - 10, kh - 16);
    for (i = nx - 2; i >= 0; i--) cap(40 + i * kw + 5, 40 + (ny - 1) * kh, kw - 10, kh - 16);
    for (i = ny - 2; i > 0; i--) cap(45, 40 + i * kh, kw - 10, kh - 16);
    c.fillStyle = '#fffdf7'; rr(190, 200, W - 380, H - 400, 60); c.fill(); c.lineWidth = 10; c.strokeStyle = N; c.stroke(); c.lineWidth = 5; c.strokeStyle = '#ffb02e'; rr(216, 226, W - 432, H - 452, 44); c.stroke();
    if (im.logo) c.drawImage(im.logo, 270, 270, 270, 270);
    if (im.kupa) c.drawImage(im.kupa, W - 540, 270, 260, 260);
    c.textAlign = 'center'; c.fillStyle = '#f0463c'; font(c, 150); c.fillText('BAŞARI BELGESİ', W / 2, 425); c.fillStyle = N; font(c, 58, 600); c.fillText('Klavye Kaptanı', W / 2, 510);
    c.fillStyle = '#5a6a88'; font(c, 50, 600); c.fillText('Bu belge', W / 2, 628);
    c.fillStyle = '#1f6fd1'; fitText(c, o.name || ' ', W / 2, 772, 150, 1500);
    c.strokeStyle = '#ffb02e'; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(560, 822); c.lineTo(W - 560, 822); c.stroke();
    c.fillStyle = N; font(c, 52, 600); (o.done >= 30 ? ['adlı öğrencimize, 6 adadaki 30 bölümün hepsini tamamlayarak', 'fareyi ve klavyeyi ustalıkla kullandığı için verilmiştir.'] : ['adlı öğrencimize, fare ve klavye macerasında', o.done + ' bölümü başarıyla tamamladığı için verilmiştir.']).forEach(function (t, j) { c.fillText(t, W / 2, 910 + j * 70); });
    /* yıldız özeti */
    c.fillStyle = '#fff3cf'; rr(W / 2 - 430, 1040, 860, 170, 85); c.fill(); c.lineWidth = 6; c.strokeStyle = N; c.stroke(); if (im.star) { c.drawImage(im.star, W / 2 - 400, 1052, 146, 146); c.drawImage(im.star, W / 2 + 254, 1052, 146, 146); } c.fillStyle = N; font(c, 84); c.fillText(o.stars + ' yıldız', W / 2, 1155);
    if (im.robi) c.drawImage(im.robi, 270, 1010, 480, 509);
    function foot(x, top, label) { c.fillStyle = N; if (top) fitText(c, top, x, 1424, 54, 480, 800); c.strokeStyle = N; c.lineWidth = 4; c.beginPath(); c.moveTo(x - 250, 1444); c.lineTo(x + 250, 1444); c.stroke(); c.fillStyle = '#5a6a88'; font(c, 42, 600); c.fillText(label, x, 1500); }
    foot(1080, o.date, 'Tarih'); foot(1900, o.teacher, 'Eğitmen');
    c.fillStyle = N; font(c, 46); c.fillText('Sivas Robotik Akademi', 1490, 1320);
  }

  KK.screen('cert', function () {
    var robi, alive = true;
    return {
      mount: function (root, opts) {
        var q = KK.profiles.current(); if (!q) { setTimeout(function () { KK.go('home'); }); return; }
        KK.setBg(root, 'bg_6');
        var cv = el('canvas', { width: W, height: H, class: 'cert', role: 'img', 'aria-label': q.name + ' adına başarı belgesi' }), im = {};
        var o = { name: q.name, stars: KK.profiles.starsOf(q), done: KK.profiles.doneOf(q), teacher: KK.state.get('teacher'), date: new Date().toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' }) };
        var inp = el('input', { type: 'text', maxlength: '40', 'aria-label': 'Belgedeki ad' }); inp.value = q.name; inp.addEventListener('input', function () { o.name = inp.value.trim(); draw(cv, o, im); });
        var side = el('div', { class: 'cert-side' }, el('label', null, 'Belgedeki ad', inp), KK.btn('print', 'Yazdır', 'green', function () { window.print(); }),
          KK.btn('save', 'Resim olarak indir', 'blue', function () { cv.toBlob(function (b) { if (b) KK.download(b, 'Klavye Kaptani - ' + (o.name || 'belge').replace(/[^\wçğıöşüÇĞİÖŞÜ -]/g, '') + '.png'); }, 'image/png'); }),
          KK.btn('back', opts.teacher ? 'Panele dön' : 'Haritaya dön', 'white', function () { KK.go(opts.teacher ? 'teacher' : 'map', {}); }));
        var r = el('div', { class: 'cert-robi' }); robi = KK.robi(r);
        root.append(cv, side, r);
        Promise.all([load(KK.certImages.logo), load(KK.certImages.robi), load(KK.src('kupa')), load(KK.src('yıldız_dolu')), document.fonts ? Promise.all([document.fonts.load('800 60px "Baloo 2"', 'AĞŞİ'), document.fonts.load('600 60px "Baloo 2"', 'AĞŞİ')]).catch(function () {}) : 0]).then(function (z) { im = { logo: z[0], robi: z[1], kupa: z[2], star: z[3] }; if (alive) draw(cv, o, im); });
      },
      start: function () { if (!robi) return; KK.audio.sfx('win'); KK.confetti(90); robi.say('Tebrikler Kaptan ' + KK.profiles.current().name + '! Bu belge senin.', 'cheer'); },
      unmount: function () { alive = false; if (robi) robi.stop(); }
    };
  });
})();
