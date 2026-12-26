/* Ekranlar: giriş, oyuncu seçme, yeni oyuncu, ada haritası, öğretmen. */
(function () {
  'use strict';
  var KK = window.KK, el = KK.el, S = KK.state, P = KK.profiles;
  var ICON = ['yıldız', 'arı', 'kasa_mavi', 'ev', 'elma', 'el', 'balon_m', 'dişli', 'şeker', 'kütük', 'elmas', 'kayık', 'kupa', 'sepet', 'sandık', 'kedi', 'kitap', 'gemi', 'kalem', 'kaptan', 'klasör', 'mantar', 'kalp', 'anahtar', 'boya_kırmızı', 'kale', 'araba_k', 'robot', 'lamba_açık', 'fırtına'];

  /* ---------- giriş ---------- */
  KK.screen('home', function () {
    var robi;
    return {
      mount: function (root) {
        KK.setBg(root, 'bg_0');
        var logo = el('div', { class: 'logo' }, el('img', { src: 'assets/img/brand/logo.png', alt: 'Sivas Robotik Akademi', draggable: 'false' }));
        var title = el('h1', { class: 'title' }), row = el('div', { class: 'title-caps' });
        'KLAVYE'.split('').forEach(function (c, i) { var k = KK.cap(c); k.style.animationDelay = i * .12 + 's'; row.append(k); });
        title.append(row, el('span', null, 'Kaptanı')); title.setAttribute('aria-label', 'Klavye Kaptanı');
        var cur = P.current();
        root.append(logo, title, el('p', { class: 'subtitle' }, 'Robi ile fare ve klavye macerası'), el('div', { class: 'home-btns' },
          KK.btn('play', cur ? 'Devam et: ' + cur.name : 'Başla', 'green huge', function () { if (cur) KK.go('map', {}); else KK.go(P.list().length ? 'players' : 'new'); }),
          el('div', { class: 'home-row' }, P.list().length ? KK.btn(null, 'Başka oyuncu', 'white', function () { KK.go('players'); }) : null, KK.btn(null, 'Öğretmen', 'white', function () { KK.go('teacher'); }))));
        var r = el('div', { class: 'home-robi' }); robi = KK.robi(r); root.append(r);
      },
      start: function () { robi.say('Merhaba! Ben Robi. Fırtına klavyemin tuşlarını adalara savurdu. Onları birlikte toplayalım mı?', 'wave'); },
      unmount: function () { robi.stop(); }
    };
  });

  /* ---------- kim oynuyor ---------- */
  KK.screen('players', function () {
    return { mount: function (root) {
      KK.setBg(root, 'bg_1'); var grid = el('div', { class: 'players' });
      P.list().sort(function (a, b) { return a.name.localeCompare(b.name, 'tr'); }).forEach(function (q) {
        grid.append(el('button', { type: 'button', class: 'pcard', onclick: function () { KK.audio.unlock(); KK.audio.sfx('select'); P.select(q.id); KK.go('map', {}); } }, KK.img(q.avatar, '', 130), el('b', null, q.name), el('small', null, q.grade + '. sınıf  ·  ' + P.starsOf(q) + ' yıldız')));
      });
      grid.append(el('button', { type: 'button', class: 'pcard add', onclick: function () { KK.audio.unlock(); KK.audio.sfx('click'); KK.go('new'); } }, KK.icon('plus'), el('b', null, 'Yeni oyuncu')));
      root.append(KK.btn('home', 'Ana ekran', 'round lv-back', function () { KK.go('home'); }), el('h2', { class: 'big-h' }, 'Kim oynuyor?'), grid);
    } };
  });

  /* ---------- yeni oyuncu ---------- */
  KK.screen('new', function () {
    var name, st = { grade: 1, avatar: KK.pick(KK.AVATARS), cursor: 'mavi' };
    return {
      mount: function (root) {
        KK.setBg(root, 'bg_1');
        name = el('input', { type: 'text', maxlength: '28', placeholder: 'Adını yaz', autocomplete: 'off', spellcheck: 'false', 'aria-label': 'Adın' });
        var go = KK.btn('next', 'Maceraya başla', 'green big', save); go.disabled = true;
        name.addEventListener('input', function () { go.disabled = !clean(); }); name.addEventListener('keydown', function (e) { if (e.key === 'Enter' && clean()) save(); });
        function clean() { return name.value.replace(/\s+/g, ' ').trim(); }
        function save() { var n = clean(); if (!n) return; n = n.split(' ').map(function (w) { return KK.upper(w[0]) + w.slice(1); }).join(' '); st.name = n; P.select(P.add(st).id); KK.go('map', {}); }
        function group(label, key, opts, cls) {
          var g = el('div', { class: 'opts ' + cls }); opts.forEach(function (o) { var b = el('button', { type: 'button', class: st[key] === o.v ? 'sel' : '', 'aria-label': o.l, onclick: function () { KK.audio.unlock(); KK.audio.sfx('select'); st[key] = o.v; [].forEach.call(g.children, function (c) { c.classList.remove('sel'); }); b.classList.add('sel'); if (key === 'cursor') preview(); } }, o.n || o.l); g.append(b); });
          return el('div', { class: 'field' }, el('label', null, label), g);
        }
        function preview() { var keep = P.current; P.current = function () { return { cursor: st.cursor }; }; KK.applyCursor(); P.current = keep; }
        root.append(KK.btn('home', 'Ana ekran', 'round lv-back', function () { KK.applyCursor(); KK.go('home'); }), el('div', { class: 'newcard' }, el('h2', null, 'Kaptan kimliği'),
          el('div', { class: 'field' }, el('label', null, 'Adın'), name),
          group('Sınıfın', 'grade', [{ v: 1, l: '1. sınıf' }, { v: 2, l: '2. sınıf' }], 'gr'),
          group('Resmin', 'avatar', KK.AVATARS.map(function (a) { return { v: a, l: a, n: KK.img(a, '', 84) }; }), 'av'),
          group('İmlecin', 'cursor', KK.CURSORS.map(function (a) { return { v: a, l: a + ' imleç', n: KK.img('im_' + a, '', 64) }; }), 'cu'), go));
        this.name = name;
      },
      start: function () { this.name.focus(); }
    };
  });

  /* ---------- harita ---------- */
  var POS = [[250, 500], [565, 385], [880, 500], [1195, 385], [1510, 500]];
  KK.screen('map', function () {
    var robi, line;
    return {
      mount: function (root, o) {
        var q = P.current(); if (!q) { setTimeout(function () { KK.go('home'); }); return; }
        var next = 1; while (next <= 30 && q.stars[next]) next++;
        var w = o.w != null ? KK.clamp(o.w, 0, 5) : Math.floor((Math.min(next, 30) - 1) / 5), W = KK.WORLDS[w], all = P.doneOf(q) >= 30;
        KK.setBg(root, W.bg);
        var tabs = el('div', { class: 'tabs' });
        KK.WORLDS.forEach(function (x, i) { var d = 0; for (var n = i * 5 + 1; n <= i * 5 + 5; n++) if (q.stars[n]) d++; tabs.append(el('button', { type: 'button', class: (i === w ? 'sel' : '') + (KK.isOpen(i * 5 + 1) ? '' : ' closed'), style: { '--c': x.renk }, onclick: function () { KK.audio.sfx('click'); KK.go('map', { w: i }); } }, el('b', null, x.kisa), el('small', null, d + '/5'))); });
        root.append(KK.btn('home', 'Ana ekran', 'round lv-back', function () { KK.go('home'); }), tabs, el('h2', { class: 'big-h world' }, (w + 1) + '. ada: ' + W.ad));
        var svg = el('div', { class: 'fill' }); svg.innerHTML = '<svg viewBox="0 0 1920 1080"><path d="M250 500Q400 330 565 385T880 500 1195 385 1510 500" fill="none" stroke="#23304a" stroke-opacity=".25" stroke-width="34" stroke-linecap="round"/><path d="M250 500Q400 330 565 385T880 500 1195 385 1510 500" fill="none" stroke="#fff" stroke-width="22" stroke-linecap="round" stroke-dasharray="2 40"/></svg>'; root.append(svg);
        POS.forEach(function (p, i) {
          var n = w * 5 + i + 1, open = KK.isOpen(n), st = q.stars[n] || 0, stars = el('div', { class: 'nstars' }); for (var s = 0; s < 3; s++) stars.append(KK.img(s < st ? 'yıldız_dolu' : 'yıldız_boş', '', 46));
          var b = el('button', { type: 'button', class: 'node' + (open ? '' : ' locked') + (n === next ? ' next' : '') + (st ? ' done' : ''), 'data-n': n, 'aria-label': n + '. bölüm, ' + KK.levels[n].ad, style: { left: p[0] + 'px', top: p[1] + 'px', '--c': W.renk } }, el('span', { class: 'disc' }, KK.img(open ? ICON[n - 1] : 'kilit')), el('i', null, String(n)), stars, el('em', null, KK.levels[n].ad));
          b.addEventListener('click', function () { KK.audio.unlock(); if (!open) { KK.audio.sfx('wrong'); KK.flash(b, 'shakeb', 400); robi.say('Önce ' + (n - 1 >= next ? next : n - 1) + '. bölümü bitirelim!', 'think'); return; } KK.audio.sfx('swoosh'); KK.go('level', { n: n }); });
          root.append(b);
        });
        if (w > 0) root.append(KK.btn('back', 'Önceki ada', 'round mv l', function () { KK.go('map', { w: w - 1 }); }));
        if (w < 5) root.append(KK.btn('next', 'Sonraki ada', 'round mv r', function () { KK.go('map', { w: w + 1 }); }));
        /* geri kazanılan tuşlar */
        var kb = KK.keyboard({}), have = 0; KK.REWARD.forEach(function (ks, i) { ks.forEach(function (k) { var ok = !!q.stars[i + 1]; if (ok) have++; kb.mark(k, 'lost', !ok); if (o.just === i + 1) kb.mark(k, 'ok'); }); });
        root.append(el('div', { class: 'mapkb' }, el('header', null, el('b', null, 'Klavyen'), el('span', null, have + ' / 48 tuş')), el('div', { class: 'mk' }, kb.root)));
        root.append(el('div', { class: 'chip' }, KK.img(q.avatar, '', 74), el('div', null, el('b', null, q.name), el('small', null, q.grade + '. sınıf  ·  ' + P.starsOf(q) + ' / 90 yıldız'))));
        if (all || S.get('unlockAll')) root.append(KK.btn(null, 'Belgem', 'yellow certbtn', function () { KK.go('cert'); }));
        var r = el('div', { class: 'map-robi' }); robi = KK.robi(r); root.append(r);
        line = all ? 'Bütün tuşlar geri döndü! Belgeni alabilirsin.' : o.just && o.just % 5 === 0 ? 'Bu ada tamam! Yeni adamız: ' + W.ad + '. Hazır mısın?' : P.doneOf(q) === 0 ? 'Hoş geldin Kaptan ' + q.name + '! Parlayan yere tıkla, ilk tuşu kurtaralım.' : 'Sırada ' + next + '. bölüm var: ' + KK.levels[next].ad + '.';
      },
      start: function () { if (robi) robi.say(line, 'wave'); },
      unmount: function () { if (robi) robi.stop(); }
    };
  });

  /* ---------- öğretmen ---------- */
  var passed = false;
  KK.screen('teacher', function () {
    return { mount: function (root) {
      KK.setBg(root, 'bg_1'); var card = el('div', { class: 'tcard' });
      root.append(KK.btn('home', 'Ana ekran', 'round lv-back', function () { KK.go('home'); }), card);
      if (passed) return panel();
      var a = KK.irand(6, 9), b = KK.irand(12, 19), inp = el('input', { type: 'text', inputmode: 'numeric', maxlength: '4', 'aria-label': 'Sonuç' }), msg = el('p', { class: 'msg' });
      function check() { if (+inp.value === a * b) { passed = true; card.textContent = ''; panel(); } else { msg.textContent = 'Sonuç yanlış, tekrar deneyin.'; inp.value = ''; inp.focus(); } }
      inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') check(); });
      card.classList.add('gate'); card.append(el('h2', null, 'Öğretmen girişi'), el('p', null, 'Devam etmek için işlemi yapın: ' + a + ' × ' + b), inp, msg, KK.btn('next', 'Giriş', 'green', check));

      function panel() {
        card.className = 'tcard'; card.textContent = '';
        function tog(label, key) { var c = el('input', { type: 'checkbox' }); c.checked = !!S.get(key); c.addEventListener('change', function () { S.set(key, c.checked); }); return el('label', { class: 'trow' }, c, label); }
        var tn = el('input', { type: 'text', maxlength: '40', placeholder: 'Belgede görünecek ad' }); tn.value = S.get('teacher'); tn.addEventListener('input', function () { S.set('teacher', tn.value.trim()); });
        var vol = el('input', { type: 'range', min: '0', max: '1', step: '0.05' }); vol.value = S.get('volume'); vol.addEventListener('input', function () { S.set('volume', +vol.value); });
        var note = el('p', { class: 'msg' }), file = el('input', { type: 'file', accept: '.json,application/json', hidden: true });
        file.addEventListener('change', function () { var f = file.files[0]; if (!f) return; f.text().then(function (t) { P.importJSON(t); list(); note.textContent = 'Yedek yüklendi.'; }).catch(function (e) { note.textContent = e instanceof SyntaxError ? 'Dosya okunamadı.' : e.message; }); file.value = ''; });
        var body = el('tbody'), tab = el('table', null, el('thead', null, el('tr', null, el('th', null, 'Öğrenci'), el('th', null, 'Sınıf'), el('th', null, 'Bölüm'), el('th', null, 'Yıldız'), el('th', null, 'Süre'), el('th', null, ''))), body);
        function list() {
          body.textContent = ''; if (!P.list().length) body.append(el('tr', null, el('td', { colspan: '6' }, 'Henüz öğrenci yok. Ana ekrandan "Başla" ile eklenir.')));
          P.list().sort(function (a, b) { return a.name.localeCompare(b.name, 'tr'); }).forEach(function (q) {
            var g = el('select', { 'aria-label': 'Sınıf' }, el('option', { value: '1' }, '1. sınıf'), el('option', { value: '2' }, '2. sınıf')); g.value = String(q.grade); g.addEventListener('change', function () { P.update(q.id, { grade: +g.value }); });
            var del = el('button', { type: 'button', class: 'lnk red' }, 'Sil'); del.addEventListener('click', function () { if (del.dataset.y) { P.remove(q.id); list(); } else { del.dataset.y = 1; del.textContent = 'Emin misiniz?'; setTimeout(function () { delete del.dataset.y; del.textContent = 'Sil'; }, 3000); } });
            body.append(el('tr', null, el('td', null, KK.img(q.avatar, '', 44), q.name), el('td', null, g), el('td', null, P.doneOf(q) + ' / 30'), el('td', null, P.starsOf(q) + ' / 90'), el('td', null, Math.round(q.seconds / 60) + ' dk'), el('td', null, el('button', { type: 'button', class: 'lnk', onclick: function () { P.select(q.id); KK.go('cert', { teacher: true }); } }, 'Belge'), del)));
          });
        }
        list();
        card.append(el('h2', null, 'Öğretmen paneli'), el('div', { class: 'tscroll' }, tab), el('div', { class: 'tset' }, el('div', null, el('label', { class: 'trow' }, 'Eğitmen adı', tn), el('label', { class: 'trow' }, 'Ses düzeyi', vol)), el('div', null, tog('Arka plan müziği', 'musicOn'), tog('Robi sesli konuşsun', 'ttsFallback'), tog('Bütün bölümlerin kilidini aç', 'unlockAll'))),
          el('div', { class: 'tact' }, KK.btn('save', 'Yedek al', 'white', function () { KK.download(new Blob([P.exportJSON()], { type: 'application/json' }), 'klavye-kaptani-yedek.json'); }), KK.btn(null, 'Yedek yükle', 'white', function () { file.click(); }), file, note));
      }
    } };
  });
  KK.download = function (blob, name) { var u = URL.createObjectURL(blob), a = el('a', { href: u, download: name }); document.body.append(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 4000); };
})();
