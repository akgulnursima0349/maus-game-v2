/* Ada 6: hepsi bir arada. */
(function () {
  'use strict';
  var KK = window.KK, el = KK.el;

  KK.level(26, { ad: 'Harf Yağmuru', beceri: 'Hızlı tuş bulma', zemin: 'kale', giris: 'Fırtına harf yağdırıyor! Harfler kaleye düşmeden tuşlarına bas.',
    build: function (L) {
      var need = L.G === 1 ? 16 : 26, sp = L.G === 1 ? 72 : 105, live = [], bag = [], wait = .3, castle = L.put('kale', 715, 780, 300), storm = L.put('fırtına', 715, 90, 230, 'bob'), sx = 715, dir = 1;
      L.total(need); castle.style.zIndex = 0;
      L.loop(function (dt) {
        sx += dir * 170 * dt; if (sx < 200 || sx > L.W - 200) dir *= -1; L.move(storm, sx, 90);
        wait -= dt; if (wait <= 0 && live.length < (L.G === 1 ? 3 : 5) && L.count() + live.length < need) { if (!bag.length) bag = KK.lettersFor(L, 14); var c = bag.pop(); if (!live.some(function (o) { return o.c === c; })) { var o = L.put(null, KK.clamp(sx, 120, L.W - 120), 180, 120, 'drop'); o.append(el('b', null, c)); o.c = c; live.push(o); wait = L.G === 1 ? 1.9 : 1.05; } }
        live.slice().forEach(function (o) { L.move(o, o.x + (715 - o.x) * .12 * dt, o.y + sp * dt); if (o.y > 740) { live.splice(live.indexOf(o), 1); o.remove(); L.miss(castle); L.act(); } });
      });
      L.key(function (k) { if (/^(SHIFT|CTRL|SPACE)$/.test(k[0])) return; var o = live.filter(function (q) { return k.indexOf(q.c) >= 0; }).sort(function (a, b) { return b.y - a.y; })[0]; if (!o) { L.miss(); return; } live.splice(live.indexOf(o), 1); o.remove(); L.hit(o.x, o.y); });
      L.goal = function () { return live[0] ? { key: live[0].c } : null; };
    } });

  KK.level(27, { ad: 'Kelime Yarışı', beceri: 'Kelimeleri akıcı yazma', zemin: 'çimen', giris: 'Yarış başlıyor! Kelimeleri yazdıkça kırmızı araban ilerler. Gri arabayı geç!',
    build: function (L) {
      var it = KK.shuffle(KK.words[L.G].filter(function (q) { return q[0].length >= (L.G === 1 ? 2 : 4) && q[0].length < 7; })).slice(0, L.G === 1 ? 7 : 9), w = 0, i = 0, tot = it.reduce(function (a, b) { return a + b[0].length; }, 0), started = false, opp = 0, warned = false, kb = L.keyboard({ y: 496 });
      L.total(tot); L.box('road', 0, 40, L.W, 230); var flag = L.put('bayrak', 1350, 100, 110), a = L.put('araba_b', 100, 100, 130, 'car'), b = L.put('araba_k', 100, 208, 130, 'car'), row = L.box('typing small', 40, 285, 1350, 180); flag.style.zIndex = 0;
      function show(f) { if (!it[w]) return; var t = it[w][0]; KK.drawTiles(row, null, t.length, function (j) { return { t: t[j], c: j < i ? 'ok' : j === i ? 'now' : '' }; }); row.prepend(KK.img(it[w][1], 'pic', 150)); kb.set(L.G === 1 || f ? t[i] : []); }
      show();
      L.loop(function (dt) { if (started && opp < 1) { opp += dt / (tot * (L.G === 1 ? 4.2 : 2.6)); L.move(a, 100 + 1190 * opp, 100); if (opp >= 1 && !warned) { warned = true; L.say('Gri araba vardı ama sen de bitir! Bir dahakine geçersin.', 'think'); L.miss(); L.miss(); } } });
      L.key(function (k) { if (/^(SHIFT|CTRL)$/.test(k[0])) return; started = true; var t = it[w][0]; if (k.indexOf(t[i]) < 0) { L.miss(row); show(true); return; } i++; if (i === t.length) { w++; i = 0; L.spark(b.x, b.y); } L.hit(); L.move(b, 100 + 1190 * L.count() / tot, 208); show(); });
      L.goal = function () { return it[w] ? { key: it[w][0][i] } : null; };
    } });

  KK.level(28, { ad: 'Sayı Köprüsü', beceri: 'Rakam yazma ve Enter', zemin: 'su', giris: 'Köprüyü sayılarla kuracağız! Sonucu rakamlarla yaz, sonra Enter tuşuna bas.',
    build: function (L) {
      var n = L.G === 1 ? 7 : 10, i = 0, a, b, op, ans, txt = '', kb = L.keyboard({ y: 496 }), q = L.box('sum', 265, 24, 900, 170), br = L.box('bridge', 60, 330, 1310, 110), me = L.put('robot', 80, 275, 130, 'walker'), st = 1310 / n; L.total(n);
      function next() { txt = ''; var old = ans; do { if (L.G === 1) { a = KK.irand(1, 9); b = KK.irand(1, 10 - a); op = '+'; } else if (i % 3 === 2) { a = KK.irand(8, 18); b = KK.irand(1, Math.min(9, a - 1)); op = '−'; } else { a = KK.irand(4, 12); b = KK.irand(2, 8); op = '+'; } ans = String(op === '+' ? a + b : a - b); } while (ans === old); show(); }
      function show() { q.textContent = ''; q.append(a + ' ' + op + ' ' + b + ' = ', el('b', null, txt || '?')); }
      next();
      L.key(function (k) {
        var d = k.filter(function (c) { return /^\d$/.test(c); })[0];
        if (d) { if (txt.length < 2) { txt += d; KK.audio.sfx('key'); show(); } return; }
        if (k.indexOf('BACK') >= 0) { txt = txt.slice(0, -1); show(); return; }
        if (k.indexOf('ENTER') >= 0) {
          if (!txt) { L.say('Önce sonucu yaz, sonra Enter.', 'think', true); return; }
          if (txt !== ans) { L.miss(q); txt = ''; show(); L.say('Olmadı. ' + a + (op === '+' ? ' artı ' : ' eksi ') + b + ' kaç eder? Tekrar düşün.', 'think'); return; }
          br.append(el('i', { style: { left: i * st + 'px', width: st - 8 + 'px' } })); i++; L.move(me, 60 + st * i - st / 2, 275); L.hit(60 + st * i - st / 2, 330); if (L.alive()) { L.robi.pose('happy'); next(); }
        }
      });
      L.goal = function () { return { key: txt === ans ? 'ENTER' : ans.indexOf(txt) === 0 ? ans[txt.length] : 'BACK' }; };
    } });

  KK.level(29, { ad: 'Kumanda Merkezi', beceri: 'Karışık fare ve klavye', zemin: 'masa', giris: 'Kaptan sensin! Ekrandaki emri oku ve hemen yap. Bazen fare, bazen klavye gerekecek.',
    build: function (L) {
      var n = L.G === 1 ? 10 : 16, order = L.box('order', 165, 24, 1100, 140), ob = {}, cur = null, last = 0, bag = [];
      L.total(n);
      ob.lamba = L.put('lamba', 230, 380, 210, 'tap'); ob.kutu = L.put('hediye', 230, 680, 210, 'tap'); ob.kilit = L.put('kilit', 1200, 380, 210); ob.anahtar = L.put('anahtar', 1200, 700, 190); ob.robot = L.put('robot', 715, 480, 330);
      L.pad(['SPACE', 'ENTER'], 715, 780);
      L.drag(ob.anahtar, { home: [1200, 700], up: function (o) { if (Math.hypot(o.x - ob.kilit.x, o.y - ob.kilit.y) < 130) act('drag'); return false; } });
      [['lamba', 'right'], ['kutu', 'dbl']].forEach(function (z) { ob[z[0]].addEventListener('pointerdown', function (e) { if (!L.alive() || !cur) return; L.act(); if (z[1] === 'right') act(e.button === 2 ? 'right' : 'leftlamp'); else if (!e.button) { var t = performance.now(); KK.audio.sfx('click'); if (t - last < 650) { last = 0; act('dbl'); } else { last = t; if (cur.t !== 'dbl') act('one'); } } }); });
      ob.robot.classList.add('tap'); ob.robot.addEventListener('pointerdown', function (e) { if (!e.button) act('click'); });
      var KINDS = ['key', 'dbl', 'arrow', 'right', 'SPACE', 'drag', 'key', 'click', 'ENTER', 'num'];
      function next() {
        if (!bag.length) { bag = KK.shuffle(KINDS); } var t = bag.pop(), AR = { UP: 'yukarı', DOWN: 'aşağı', LEFT: 'sol', RIGHT: 'sağ' }, k, s;
        if (t === 'key') { k = KK.lettersFor(L, 1)[0]; s = '"' + k + '" harfine bas'; } else if (t === 'num') { k = String(KK.irand(1, 9)); s = k + ' rakamına bas'; } else if (t === 'arrow') { k = KK.pick(Object.keys(AR)); s = KK.upper(AR[k][0]) + AR[k].slice(1) + ' ok tuşuna bas'; }
        else if (t === 'SPACE') { k = t; s = 'Boşluk tuşuna bas'; } else if (t === 'ENTER') { k = t; s = 'Enter tuşuna bas'; } else s = { dbl: 'Hediyeye çift tıkla', right: 'Lambaya sağ tıkla', drag: 'Anahtarı kilide sürükle', click: 'Robota bir kere tıkla' }[t];
        cur = { t: k ? 'k' : t, k: k, s: s }; order.textContent = s; KK.flash(order, 'pop', 350); if (L.count()) L.say(s);
      }
      function act(t) { if (!cur || !L.alive()) return; if (cur.t !== t) { L.miss(order); L.robi.pose('think'); return; } win(); }
      function win() { var c = cur; cur = null; KK.flash(ob.robot, 'bump', 400); if (c.t === 'right') { ob.lamba.firstChild.src = KK.src('lamba_açık'); L.later(1200, function () { ob.lamba.firstChild.src = KK.src('lamba'); }); } L.hit(715, 480); if (L.alive()) L.later(420, next); }
      L.key(function (k) { if (!cur || /^(SHIFT|CTRL)$/.test(k[0])) return; if (cur.t === 'k' && k.indexOf(cur.k) >= 0) win(); else { L.miss(order); L.robi.pose('think'); } });
      next();
      L.goal = function () { if (!cur) return null; if (cur.k) return { key: cur.k }; var o = ob; return { dbl: { dbl: [o.kutu.x, o.kutu.y] }, right: { right: [o.lamba.x, o.lamba.y] }, click: { at: [o.robot.x, o.robot.y] }, drag: { drag: [o.anahtar.x, o.anahtar.y, o.kilit.x, o.kilit.y] } }[cur.t]; };
    } });

  KK.level(30, { ad: 'Büyük Fırtına', beceri: 'Final: kelimeler ve kendi adın', zemin: 'kale', bekle: 2600,
    giris: 'İşte fırtınanın kendisi! Kelimeleri yaz, güneşi güçlendir. En son kendi adını yazıp fırtınayı yeneceksin!',
    build: function (L) {
      var it = KK.shuffle(KK.words[L.G].filter(function (q) { return q[0].length >= 3; })).slice(0, L.G === 1 ? 5 : 7).map(function (q) { return { t: q[0], p: q[1] }; });
      var name = KK.upper(L.prof ? L.prof.name : 'KAPTAN').replace(/[ÂÎÛ]/g, function (c) { return { Â: 'A', Î: 'İ', Û: 'U' }[c]; }).replace(/[^A-ZÇĞİÖŞÜ0-9 ]/g, '').replace(/\s+/g, ' ').trim().split(' ')[0].slice(0, 12) || 'KAPTAN';
      it.push({ t: name, me: true }); var w = 0, i = 0, kb = L.keyboard({ y: 496 }), row = L.box('typing small', 40, 270, 1350, 200), storm = L.put('fırtına', 1130, 140, 260, 'bob'), sun = L.put('güneş', 300, 140, 130), tot = it.reduce(function (a, b) { return a + b.t.length; }, 0) + 1;
      L.total(tot);
      function show(f) { var q = it[w]; if (i === q.t.length) { kb.set('ENTER'); KK.drawTiles(row, null, q.t.length, function (j) { return { t: q.t[j], c: 'ok' }; }); return; } KK.drawTiles(row, null, q.t.length, function (j) { return { t: q.t[j], c: j < i ? 'ok' : j === i ? 'now' : '' }; }); if (q.p) row.prepend(KK.img(q.p, 'pic', 150)); kb.set(L.G === 1 || f ? q.t[i] : []); }
      function zap() {
        var p = L.count() / tot; sun.s = 130 + 150 * p; sun.style.width = sun.style.height = sun.s + 'px'; L.move(sun, 300, 140);
        if (!KK.reduced()) { var b = L.put('yıldız_dolu', 300, 140, 70); b.animate([{ translate: b.style.translate }, { translate: '1095px 105px', rotate: '360deg' }], { duration: 420, easing: 'ease-in' }).onfinish = function () { b.remove(); KK.flash(storm, 'shake', 300); }; b.style.opacity = 1; }
      }
      show();
      L.key(function (k) {
        if (/^(SHIFT|CTRL)$/.test(k[0])) return; var q = it[w];
        if (q.me && i === q.t.length) { if (k.indexOf('ENTER') < 0) { L.miss(row); return; } storm.classList.add('blown'); L.hit(1130, 140); L.say('Fırtına dağıldı! Bütün tuşlar geri döndü. Sen gerçek bir Klavye Kaptanısın!', 'cheer'); return; }
        if (k.indexOf(q.t[i]) < 0) { L.miss(row); show(true); return; }
        i++; L.hit(); KK.audio.sfx('key'); zap();
        if (i === q.t.length) { if (q.me) { L.say('Son vuruş için Enter tuşuna bas!'); } else { w++; i = 0; if (it[w].me) L.say('Şimdi son güç: kendi adını yaz!', 'cheer'); else L.robi.pose('happy'); } }
        show();
      });
      L.goal = function () { var q = it[w]; return { key: i === q.t.length ? 'ENTER' : q.t[i] }; };
    } });
})();
