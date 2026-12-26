/* Ada 5: gerçek bilgisayar becerileri. */
(function () {
  'use strict';
  var KK = window.KK, el = KK.el;

  KK.level(21, { ad: 'Dosya Düzeni', beceri: 'Çift tıklama ve klasöre taşıma', zemin: 'masa', giris: 'Masaüstü dağılmış! Karışık klasörüne çift tıkla: tık tık! Sonra dosyaları doğru klasöre sürükle.',
    build: function (L) {
      var T = { m: 'Resimler', n: 'Müzikler', o: 'Oyunlar' }, n = L.G === 1 ? 6 : 10, files = [], F = {}, open = false, last = 0, mix, win;
      L.total(n);
      Object.keys(T).forEach(function (k, i) { var f = F[k] = L.put('klasör_' + k, 1290, 150 + i * 260, 180, 'bin'); f.append(el('span', { class: 'cap-t' }, T[k])); });
      mix = L.put('klasör', 150, 160, 180, 'tap'); mix.append(el('span', { class: 'cap-t' }, 'Karışık'));
      mix.addEventListener('pointerdown', function (e) {
        if (e.button || open || !L.alive()) return; var t = performance.now(); KK.audio.sfx('click'); mix.classList.add('sel');
        if (t - last < 650) { open = true; L.act(); mix.style.opacity = .55; show(); L.say('Klasör açıldı! Dosyanın resmine bak ve doğru klasöre sürükle.', 'happy'); return; }
        last = t; L.later(700, function () { if (!open) L.say('Bir daha! Hızlıca iki kere bas: tık tık.', 'think', true); });
      });
      function show() {
        win = L.box('oswin', 290, 80, 830, 760, el('header', null, el('i'), el('i'), el('i'), 'Karışık'));
        var ks = KK.shuffle('mnomnomnom'.slice(0, n).split('')), cols = L.G === 1 ? 3 : 4;
        ks.forEach(function (k, i) {
          var o = L.put('dosya_' + k, 420 + (i % cols) * (cols === 3 ? 285 : 190), 270 + Math.floor(i / cols) * (n > 8 ? 205 : 300), n > 8 ? 130 : 160, 'appear'); o.k = k; files.push(o);
          L.drag(o, { move: function () { for (var q in F) F[q].classList.toggle('over', near(o, F[q])); }, up: function () {
            var hit = Object.keys(F).filter(function (q) { F[q].classList.remove('over'); return near(o, F[q]); })[0]; if (!hit) return false;
            if (hit !== o.k) { L.miss(F[hit]); L.say('Bu dosya ' + T[o.k] + ' klasörüne ait.', 'think'); return false; }
            L.lock(o); o.classList.add('shrink'); files.splice(files.indexOf(o), 1); KK.flash(F[hit], 'bump', 400); L.hit(F[hit].x, F[hit].y); setTimeout(function () { o.remove(); }, 260);
          } });
        });
      }
      function near(a, b) { return Math.abs(a.x - b.x) < 125 && Math.abs(a.y - b.y) < 125; }
      L.goal = function () { if (!open) return { dbl: [mix.x, mix.y] }; var o = files[0]; return o ? { drag: [o.x, o.y, F[o.k].x, F[o.k].y] } : null; };
    } });

  KK.level(22, { ad: 'Sağ Tık Ustası', beceri: 'Sağ tık menüsü', zemin: 'çimen', giris: 'Bu sefer farenin sağ tuşu lazım! Söylenen şeye sağ tıkla, açılan menüden doğru işi seç.',
    build: function (L) {
      var ACT = ['Aç', 'Büyüt', 'Sil'], JOB = { lamba: ['Aç', 'lambayı aç'], mantar: ['Büyüt', 'mantarı büyüt'], çamur: ['Sil', 'çamuru sil'], sandık: ['Aç', 'sandığı aç'], çiçek: ['Büyüt', 'çiçeği büyüt'], çöp: ['Sil', 'çöpü sil'] };
      var ks = KK.shuffle(L.G === 1 ? ['lamba', 'mantar', 'çamur', 'sandık', 'çiçek', 'çöp'] : ['lamba', 'mantar', 'çamur', 'sandık', 'çiçek', 'çöp', 'lamba', 'mantar', 'çamur']), obs = [], i = 0, menu = null, tag = L.box('task', 465, 18, 500, 92), order;
      L.total(ks.length); var c3 = ks.length > 6;
      ks.forEach(function (k, j) { var o = L.put(k, 260 + (j % 3) * 440, (c3 ? 220 : 270) + Math.floor(j / 3) * (c3 ? 235 : 330), c3 ? 150 : 190, 'tap appear'); o.k = k; obs.push(o); o.addEventListener('pointerdown', function (e) { click(o, e); }); });
      order = KK.shuffle(obs);
      function close() { if (menu) { menu.remove(); menu = null; } }
      function ask() { var o = order[i]; tag.textContent = ''; tag.append(KK.img(o.k, '', 70), KK.upper(JOB[o.k][1][0]) + JOB[o.k][1].slice(1)); }
      ask();
      function click(o, e) {
        if (!L.alive()) return; e.stopPropagation(); L.act(); var was = !!menu; close(); if (o.done || (was && e.button === 0)) return;
        if (e.button === 0) { KK.audio.sfx('click'); L.miss(o); L.say('Bu sol tuştu. Farenin sağ tuşuna bas!', 'think', true); return; }
        if (e.button !== 2) return; KK.audio.sfx('pop'); var p = L.pt(e);
        menu = el('div', { class: 'menu', style: { left: KK.clamp(p.x, 0, L.W - 260) + 'px', top: KK.clamp(p.y, 0, L.H - 270) + 'px' } }); menu.o = o;
        ACT.forEach(function (a) { menu.append(el('button', { type: 'button', onpointerdown: function (ev) { ev.stopPropagation(); }, onclick: function () { pick(o, a); } }, a)); }); L.board.append(menu);
      }
      function pick(o, a) {
        if (!L.alive()) return; close(); var w = order[i];
        if (o.k !== w.k) { L.miss(tag); L.say('Önce ' + JOB[w.k][1] + '!', 'think'); return; }
        if (a !== JOB[o.k][0]) { L.miss(o); L.say('Menüden "' + JOB[o.k][0] + '" yazanı seç.', 'think'); return; }
        o.done = true; o.classList.remove('tap'); if (o !== w) { order[order.indexOf(o)] = w; order[i] = o; }
        if (a === 'Sil') { o.classList.add('shrink'); setTimeout(function () { o.remove(); }, 260); } else if (a === 'Büyüt') o.classList.add('grown'); else o.firstChild.src = KK.src(o.k === 'lamba' ? 'lamba_açık' : 'sandık_açık');
        i++; L.hit(o.x, o.y); if (L.alive()) { ask(); L.say('Şimdi ' + JOB[order[i].k][1] + '.'); }
      }
      L.on(L.board, 'pointerdown', close);
      L.goal = function () { var o = order[i]; if (!o) return null; if (menu && menu.o === o) { var b = menu.children[ACT.indexOf(JOB[o.k][0])]; return { at: [menu.offsetLeft + b.offsetLeft + 60, menu.offsetTop + b.offsetTop + 34] }; } return { right: [o.x, o.y] }; };
    } });

  KK.level(23, { ad: 'Kopyala Yapıştır', beceri: 'Ctrl+C ve Ctrl+V', zemin: 'masa', giris: 'Deseni tamamla! Resme tıkla, Ctrl ve C ile kopyala. Boş kutuya tıkla, Ctrl ve V ile yapıştır.',
    build: function (L) {
      var SETS = KK.shuffle([['elma', 'yıldız'], ['balık', 'kalp'], ['kedi', 'top'], ['lale', 'arı'], ['roket', 'ay'], ['mantar', 'kuş']]), PAT = L.G === 1 ? ['ABABAB', 'ABABAB', 'AABAAB'] : ['AABAAB', 'ABBABB', 'ABAABA', 'AABBAA'], r = -1, pal = [], cells = [], sel = null, clip = null, slot = null, seq, lay = [], busy;
      L.total(PAT.reduce(function (a, p) { return a + holes(p).length; }, 0));
      function holes(p) { return L.G === 1 ? [p.length - 2, p.length - 1] : [2, p.length - 2, p.length - 1]; }
      var steps = L.box('ctrl', 95, 640, 1240, 220);
      ['Resme tıkla', 'C', 'Boş kutuya tıkla', 'V'].forEach(function (s, i) { var c = el('div', { class: 'stp' }, el('small', null, String(i + 1))); if (s.length === 1) { var k1 = KK.cap('CTRL'), k2 = KK.cap(s); c.append(el('div', { class: 'combo' }, k1, el('b', null, '+'), k2), el('span', null, s === 'C' ? 'Kopyala' : 'Yapıştır')); c.classList.add('tapc'); c.addEventListener('click', function () { combo(s); }); } else c.append(KK.img('ok_im', '', 80), el('span', null, s)); steps.append(c); });
      function stage() { var s = !clip && !sel ? 0 : sel && sel !== clip ? 1 : slot === null ? 2 : 3; [].forEach.call(steps.children, function (c, j) { c.classList.toggle('now', j === s); }); return s; }
      function next() {
        r++; busy = false; lay.forEach(function (o) { o.remove(); }); lay = []; pal = []; cells = []; sel = clip = slot = null; var S = SETS[r], p = PAT[r], h = holes(p); seq = p.split('').map(function (c) { return S[c === 'A' ? 0 : 1]; });
        S.forEach(function (id, i) { var o = L.put(id, 590 + i * 250, 130, 170, 'tap card'); o.id2 = id; pal.push(o); lay.push(o); o.addEventListener('pointerdown', function (e) { if (e.button || busy) return; L.act(); KK.audio.sfx('click'); sel = id; slot = null; paint(); }); });
        seq.forEach(function (id, i) { var hole = h.indexOf(i) >= 0, o = L.put(hole ? null : id, 190 + i * 210, 420, 180, 'cell' + (hole ? ' tap empty' : '')); o.want = hole ? id : null; cells.push(o); lay.push(o); if (hole) o.addEventListener('pointerdown', function (e) { if (e.button || busy || !o.want) return; L.act(); KK.audio.sfx('click'); slot = i; paint(); }); });
        paint();
      }
      function paint() { pal.forEach(function (o) { o.classList.toggle('sel', o.id2 === sel && slot === null); o.classList.toggle('copied', o.id2 === clip); }); cells.forEach(function (o, i) { o.classList.toggle('sel', i === slot); }); stage(); }
      function combo(k) {
        if (busy || !L.alive()) return;
        if (k === 'C') { if (!sel) { L.miss(steps); L.say('Önce yukarıdaki bir resme tıkla.', 'think', true); return; } clip = sel; KK.audio.sfx('select'); L.act(); L.say('Kopyalandı! Şimdi boş kutuya tıkla.', 'happy', true); paint(); return; }
        if (!clip) { L.miss(steps); L.say('Önce kopyalamalısın: Ctrl ve C.', 'think', true); return; }
        if (slot === null) { L.miss(steps); L.say('Nereye yapıştıralım? Boş kutuya tıkla.', 'think', true); return; }
        var o = cells[slot]; if (o.want !== clip) { L.miss(o); L.say('Desene uymadı. Sırayı baştan söyle bakalım!', 'think'); return; }
        o.append(KK.img(clip, 'popin')); o.want = null; o.classList.remove('empty', 'tap'); slot = null; paint(); L.hit(o.x, o.y);
        if (L.alive() && cells.every(function (q) { return !q.want; })) { busy = true; L.say('Desen tamam!', 'happy'); L.later(1300, next); }
      }
      L.key(function (k, m) { if (k[0] === 'CTRL') return; if (m.ctrl && k.indexOf('C') >= 0) combo('C'); else if (m.ctrl && k.indexOf('V') >= 0) combo('V'); else if (k.indexOf('C') >= 0 || k.indexOf('V') >= 0) L.say('Ctrl tuşunu basılı tutarken bas!', 'think', true); });
      next();
      L.goal = function () { if (busy) return null; var o = cells.filter(function (q) { return q.want; })[0]; if (!o) return null; if (clip !== o.want) { if (sel !== o.want) { var p = pal.filter(function (q) { return q.id2 === o.want; })[0]; return { at: [p.x, p.y] }; } return { combo: 'C' }; } if (cells.indexOf(o) !== slot) return { at: [o.x, o.y] }; return { combo: 'V' }; };
    } });

  KK.level(24, { ad: 'Kaydırma Kulesi', beceri: 'Fare tekerleği', zemin: 'kağıt', giris: 'Kule çok uzun! Fare tekerleğini çevirerek yukarı aşağı kaydır, listedeki eşyaları bul ve tıkla.',
    build: function (L) {
      var FL = L.G === 1 ? 8 : 12, h = 300, find = KK.shuffle(['anahtar', 'kedi', 'kitap', 'top', 'şemsiye', 'roket', 'hediye', 'elma', 'balon', 'lale']).slice(0, L.G === 1 ? 5 : 8), all = KK.shuffle(find.concat(['kutu', 'dişli', 'kalp', 'çiçek', 'mantar', 'yıldız', 'kalem', 'pasta', 'ördek', 'bulut', 'araba', 'uçak', 'şeker', 'muz', 'kupa', 'bayrak', 'ay', 'gemi', 'robot', 'kuş', 'ağaç', 'arı', 'lamba', 'sepet', 'köpek', 'at', 'balık', 'ev']).slice(0, FL * 3)), y = 0, max = FL * h - 890, left = find.slice(), pos = {};
      L.total(find.length);
      var tower = el('div', { class: 'tower' }), inner = el('div', { class: 'tin' }); tower.append(inner); L.board.append(tower);
      var cs = ['#ffd9d2', '#ffeec2', '#d8f3cf', '#cfeaff', '#e6dbff'];
      for (var f = 0; f < FL; f++) { var fl = el('div', { class: 'floor-row', style: { top: f * h + 'px', background: cs[f % 5] } }, el('b', null, String(FL - f))); inner.append(fl); for (var j = 0; j < 3; j++) (function (id, f, j) { if (!id) return; var o = L.put(id, 260 + j * 270 + KK.rand(-30, 30), f * h + 160, 170, 'tap', inner); pos[id] = o; o.addEventListener('pointerdown', function (e) { if (e.button || !L.alive() || o.done) return; if (left.indexOf(id) < 0) { L.miss(o); L.say('Bu listede yok. Sağdaki listeye bak!', 'think', true); return; } o.done = true; left.splice(left.indexOf(id), 1); o.classList.add('shrink'); li[id].classList.add('got'); L.hit(o.x + 20, o.y - y + 10); }); })(all[f * 3 + j], f, j); }
      var bar = L.box('sbar', 1010, 30, 44, 850), th = el('i'); bar.append(th);
      var li = {}, list = L.box('flist', 1090, 30, 310, 850, el('h3', null, 'Bul!')); find.forEach(function (id) { list.append(li[id] = el('div', null, KK.img(id, '', find.length > 5 ? 84 : 124))); });
      function set(v) { y = KK.clamp(v, 0, max); inner.style.transform = 'translateY(' + -y + 'px)'; th.style.height = 850 * 890 / (FL * h) + 'px'; th.style.top = y / max * (850 - 850 * 890 / (FL * h)) + 'px'; }
      set(max);
      L.on(L.board, 'wheel', function (e) { e.preventDefault(); set(y + KK.clamp(e.deltaY * (e.deltaMode ? 30 : 1), -260, 260)); L.act(); }, { passive: false });
      L.on(bar, 'pointerdown', function (e) { if (e.button) return; e.preventDefault(); function mv(ev) { set((L.pt(ev).y - 30) / 850 * max); L.act(); } mv(e); function up() { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); } addEventListener('pointermove', mv); addEventListener('pointerup', up); });
      L.key(function (k) { if (k[0] === 'UP') set(y - 200); if (k[0] === 'DOWN') set(y + 200); });
      L.goal = function () { var o = pos[left[0]]; if (!o) return null; var v = o.y - y; return v < 120 ? { wheel: -1 } : v > 780 ? { wheel: 1 } : { at: [o.x + 20, v + 10] }; };
    } });

  KK.level(25, { ad: 'Piksel Ressam', beceri: 'Renk seçme ve boyama', zemin: 'kağıt', giris: 'Soldaki resmin aynısını yap! Önce rengi seç, sonra kareleri boya. Basılı tutup sürükleyebilirsin.',
    build: function (L) {
      var C = { r: '#f0463c', y: '#ffd035', g: '#4cc262', b: '#3d9bf5', k: '#34425f', p: '#ff8fb8', o: '#ff9f3d', '.': '#ffffff' };
      var PICS = L.G === 1 ? [['.r.r.', 'rrrrr', 'rrrrr', '.rrr.', '..r..'], ['..g..', '.rrr.', 'rrrrr', 'rrrrr', '.rrr.']] : [['..yyy..', '.yyyyy.', 'yykykyy', 'yyyyyyy', 'ykyyyky', '.ykkky.', '..yyy..'], ['...r...', '..rrr..', '..bbb..', '..bkb..', '..bbb..', '.rbbbr.', '..o.o..']];
      var r = -1, pic, N, cells, cur = null, left, lay = [], ds = [], busy = false, paintDown = false, pal, brushes = {};
      L.total(PICS.reduce(function (a, p) { return a + p.join('').replace(/\./g, '').length; }, 0));
      function next() {
        r++; busy = false; lay.forEach(function (o) { o.remove(); }); lay = []; cells = []; cur = null; pic = PICS[r]; N = pic.length; var s = N > 5 ? 100 : 136, ms = N > 5 ? 52 : 72, gx = 640, gy = 40;
        lay.push(L.box('mini', 90, 60, N * ms + 20, N * ms + 20)); pic.forEach(function (row, y) { row.split('').forEach(function (c, x) { lay[0].append(el('i', { style: { left: x * ms + 10 + 'px', top: y * ms + 10 + 'px', width: ms + 'px', height: ms + 'px', background: C[c] } })); }); });
        var g = L.box('canvas', gx - 10, gy - 10, N * s + 20, N * s + 20); lay.push(g);
        pic.forEach(function (row, y) { row.split('').forEach(function (c, x) { var d = el('i', { style: { left: x * s + 10 + 'px', top: y * s + 10 + 'px', width: s + 'px', height: s + 'px' } }); d.c = c; d.now = '.'; d.p = [gx + (x + .5) * s, gy + (y + .5) * s]; cells.push(d); g.append(d);
          d.addEventListener('pointerdown', function (e) { if (e.button) return; e.preventDefault(); if (d.releasePointerCapture) try { d.releasePointerCapture(e.pointerId); } catch (x) {} paintDown = true; dab(d, true); }); d.addEventListener('pointerenter', function () { if (paintDown) dab(d, false); }); }); });
        pal = L.box('palette', 60, 520, 520, 330); lay.push(pal); brushes = {}; var used = pic.join('').replace(/\./g, '').split('').filter(function (c, i, a) { return a.indexOf(c) === i; }), cs = used.concat(['b', 'p', 'g', 'o', 'y'].filter(function (c) { return used.indexOf(c) < 0; })).slice(0, 4);
        KK.shuffle(cs).forEach(function (c) { var b = el('button', { type: 'button', class: 'paint', style: { background: C[c] }, 'aria-label': 'Boya' }); brushes[c] = b; b.addEventListener('pointerdown', function (e) { if (e.button) return; cur = c; KK.audio.sfx('select'); L.act(); for (var q in brushes) brushes[q].classList.toggle('sel', q === c); }); pal.append(b); });
      }
      function dab(d, first) {
        if (busy || !L.alive() || d.now === d.c && d.c !== '.') return;
        if (!cur) { if (first) { L.miss(pal); L.say('Önce bir renk seç.', 'think', true); } return; }
        if (d.c !== cur) { if (first) { L.miss(d); L.robi.pose('think'); } return; }
        d.now = cur; d.style.background = C[cur]; KK.flash(d, 'pop', 250); L.hit(); if (L.alive() && cells.every(function (q) { return q.now === q.c; })) { busy = true; L.say('Harika bir resim oldu!', 'happy'); L.later(1600, next); }
      }
      L.on(window, 'pointerup', function () { paintDown = false; });
      next();
      L.goal = function () { if (busy) return null; var d = cells.filter(function (q) { return q.c !== '.' && q.now !== q.c; }).sort(function (a, b) { return (b.c === cur) - (a.c === cur); })[0]; if (!d) return null; if (cur !== d.c) { var b = brushes[d.c]; return { at: [60 + b.offsetLeft + 50, 520 + b.offsetTop + 50] }; } return { at: d.p }; };
    } });
})();
