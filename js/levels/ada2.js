/* Ada 2: tuşları tanıma. */
(function () {
  'use strict';
  var KK = window.KK, el = KK.el;
  function letters(L, n) {
    var g = KK.letterGroups, pool = L.G === 1 ? (g[0] + g[1]).split('') : g.join('').split('');
    var o = KK.shuffle(pool); while (o.length < n) o = o.concat(KK.shuffle(pool)); return o.slice(0, n);
  }
  KK.lettersFor = letters;

  KK.level(6, {
    ad: 'Tuş Avı', beceri: 'Harflerin klavyedeki yeri', zemin: 'klavye',
    giris: 'Karttaki harfe bak. Aynısını klavyende bul ve bas!',
    build: function (L) {
      var list = letters(L, L.G === 1 ? 10 : 16), i = 0, kb = L.keyboard(), card = L.box('bigcard', 590, 90, 250, 290), t = 0;
      L.total(list.length);
      function show() { card.textContent = list[i]; KK.flash(card, 'pop', 350); kb.set([]); clearTimeout(t); if (L.G === 1) t = L.later(3500, function () { if (L.alive()) kb.set(list[i]); }); }
      show();
      L.key(function (k) {
        if (k[0] === 'SHIFT' || k[0] === 'CTRL') return;
        if (k.indexOf(list[i]) < 0) { L.miss(card); kb.set(list[i]); L.robi.pose('think'); return; }
        i++; L.hit(715, 230); if (L.alive()) show(); else kb.set([]);
      });
      L.goal = function () { return { key: list[i] }; };
    }
  });

  KK.level(7, {
    ad: 'Harf Balonları', beceri: 'Harfi hızlı bulma', zemin: 'gökyüzü',
    giris: 'Balonların üstünde harfler var! Harfin tuşuna bas, balon patlasın.',
    build: function (L) {
      var need = L.G === 1 ? 12 : 20, same = L.G === 1 ? 2 : 4, sp = L.G === 1 ? 62 : 98, bag = [], live = [], K = ['balon_m', 'balon_y', 'balon_s', 'balon_p', 'balon_o'], wait = 0, lane = 0;
      L.total(need);
      function add() {
        if (!bag.length) bag = letters(L, 12);
        var c = bag.pop(); if (live.some(function (o) { return o.c === c; })) return;
        lane = (lane + KK.irand(2, 3)) % 6; var o = L.put(KK.pick(K), 170 + lane * 218, L.H + 110, 210, 'balloon'); o.append(el('b', null, c)); o.c = c; live.push(o);
      }
      L.loop(function (dt) {
        wait -= dt; if (wait <= 0 && live.length < same && L.count() + live.length < need) { add(); wait = L.G === 1 ? 1.5 : .8; }
        live.slice().forEach(function (o) { L.move(o, o.x + Math.sin(performance.now() / 700 + o.x) * .4, o.y - sp * dt); if (o.y < -110) { live.splice(live.indexOf(o), 1); o.remove(); L.miss(); L.act(); } });
      });
      L.key(function (k) {
        if (/^(SHIFT|CTRL|SPACE)$/.test(k[0])) return;
        var o = live.filter(function (q) { return k.indexOf(q.c) >= 0; }).sort(function (a, b) { return a.y - b.y; })[0];
        if (!o) { L.miss(); return; }
        live.splice(live.indexOf(o), 1); o.remove(); KK.audio.sfx('pop'); L.hit(o.x, o.y);
      });
      L.goal = function () { var o = live.filter(function (q) { return q.y < L.H; })[0]; return o ? { key: o.c, tip: [o.x, o.y] } : null; };
    }
  });

  KK.level(8, {
    ad: 'Klavye Tamircisi', beceri: 'Klavye düzenini gözleme', zemin: 'klavye',
    giris: function (L) { return L.G === 1 ? 'Klavyenin tuşları düşmüş! Tuşları sürükle, aynı harfin üstüne bırak.' : 'Tuşlar düşmüş ve yerleri boş kalmış! Önündeki gerçek klavyeye bak, her tuşu doğru yerine götür.'; },
    build: function (L) {
      var n = L.G === 1 ? 7 : 10, ls = KK.shuffle('QWERTYUIOPĞÜASDFGHJKLŞİZXCVBNMÖÇ'.split('')).slice(0, n), kb = L.keyboard({ y: 480 }), caps = [], u = 80, left = (L.W - kb.W) / 2;
      L.total(n);
      ls.forEach(function (c, i) {
        var k = kb.get(c), hole = [left + parseFloat(k.style.left) + 36, 480 + parseFloat(k.style.top) + 35]; k.classList.add('hole'); if (L.G === 2) k.classList.add('blank');
        var cap = KK.cap(c), o = L.put(null, 150 + (i % (n > 7 ? 5 : 7)) * (n > 7 ? 280 : 188) + KK.rand(-20, 20), (n > 7 ? 120 + Math.floor(i / 5) * 200 : 230) + KK.rand(-40, 40), 100, 'capob'); o.append(cap); o.c = c; o.hole = hole; caps.push(o);
        L.drag(o, { up: function () {
          var h = caps.filter(function (q) { return Math.hypot(q.hole[0] - o.x, q.hole[1] - o.y) < 48; }).sort(function (a, b) { return Math.hypot(a.hole[0] - o.x, a.hole[1] - o.y) - Math.hypot(b.hole[0] - o.x, b.hole[1] - o.y); })[0];
          if (!h) return false;
          if (h !== o) { L.miss(kb.get(h.c)); L.say(L.G === 1 ? 'Bu başka bir harfin yeri. Harflere iyi bak!' : 'Gerçek klavyene bak. ' + o.c + ' harfi nerede?', 'think'); return false; }
          k.classList.remove('hole', 'blank'); KK.flash(k, 'ok', 900); caps.splice(caps.indexOf(o), 1); o.remove(); L.hit(hole[0], hole[1]);
        } });
      });
      L.goal = function () { var o = caps[0]; return o ? { drag: [o.x, o.y, o.hole[0], o.hole[1]] } : null; };
    }
  });

  KK.level(9, {
    ad: 'Kaç Tane?', beceri: 'Rakam tuşları', zemin: 'klavye',
    giris: function (L) { return L.G === 1 ? 'Say bakalım kaç tane var? Sayısını klavyenin üst sırasında bul ve bas.' : 'İki grubu topla! Sonucu klavyenin üst sırasındaki rakamlarla bas.'; },
    build: function (L) {
      var n = L.G === 1 ? 8 : 10, K = ['elma', 'balık', 'yıldız', 'mantar', 'ördek', 'kalp', 'top', 'arı', 'şeker', 'lale'], kb = L.keyboard(), ans = 0, i = 0, layer, prev = 0;
      L.total(n);
      function next() {
        if (layer) layer.remove(); layer = L.box('count', 65, 30, 1300, 420); kb.set([]);
        var id = K[i % K.length];
        if (L.G === 1) { do ans = KK.irand(1, 9); while (ans === prev); group(id, ans, 175); }
        else { do ans = KK.irand(2, 9); while (ans === prev); var a = KK.irand(1, ans - 1); group(id, a, 145); layer.append(el('b', { class: 'op' }, '+')); group(id, ans - a, 145); layer.append(el('b', { class: 'op' }, '= ?')); }
        prev = ans;
      }
      function group(id, k, s) { var g = el('div', { class: 'grp', style: { 'max-width': (L.G === 1 ? 960 : 430) + 'px' } }); s = k > 6 && L.G === 2 ? 100 : s; for (var j = 0; j < k; j++) { var im = KK.img(id, 'popin', s); im.style.animationDelay = j * .06 + 's'; g.append(im); } layer.append(g); }
      next();
      L.key(function (k) {
        if (!/^\d$/.test(k[k.length - 1]) && !/^\d$/.test(k[0])) { if (k[0] !== 'SHIFT') { L.miss(layer); L.say('Rakamlar klavyenin en üst sırasında.', 'think'); } return; }
        if (k.indexOf(String(ans)) < 0) { L.miss(layer); L.say('Bir daha say, acele etme.', 'think'); return; }
        i++; L.hit(715, 240); if (L.alive()) { L.robi.pose('happy'); next(); }
      });
      L.goal = function () { return { key: String(ans) }; };
    }
  });

  KK.level(10, {
    ad: 'Zıpla Robi!', beceri: 'Boşluk tuşu ve zamanlama', zemin: 'çimen',
    giris: 'Robi koşuyor! Önüne engel çıkınca boşluk tuşuna bas ve zıplat. Boşluk, klavyenin en uzun tuşu!',
    build: function (L) {
      var need = L.G === 1 ? 10 : 16, sp0 = L.G === 1 ? 400 : 560, sp = sp0, gy = 680, y = 0, vy = 0, obs = [], wait = 1.4, slow = 0, far = [];
      L.total(need); L.board.append(el('div', { class: 'ground' }));
      for (var i = 0; i < 9; i++) far.push(L.put(KK.pick(['ağaç', 'çiçek', 'lale', 'mantar']), i * 200, gy - 95, 92, 'far'));
      var me = el('div', { class: 'ob runner', style: { width: '190px', height: '200px' } }, el('img', { src: 'assets/img/robi/happy.webp', alt: '' })); me.s = 190; L.board.append(me); L.move(me, 270, gy - 100);
      L.pad(['SPACE'], null, 810);
      L.loop(function (dt) {
        slow = Math.max(0, slow - dt); sp = slow ? sp0 * .5 : sp0;
        far.forEach(function (o) { L.move(o, o.x - sp * .35 * dt, o.y); if (o.x < -100) L.move(o, o.x + 1800, o.y); });
        vy -= 2500 * dt; y = Math.max(0, y + vy * dt); if (!y && vy < 0) { vy = 0; }
        L.move(me, 270, gy - 95 - y); me.classList.toggle('run', !y);
        wait -= dt; if (wait <= 0) { var o = L.put(KK.pick(['kütük', 'kaya', 'çit']), L.W + 90, gy - 50, 120); obs.push(o); wait = KK.rand(1.75, 2.7) * (L.G === 1 ? 1.15 : 1); }
        obs.slice().forEach(function (o) {
          L.move(o, o.x - sp * dt, o.y);
          if (!o.bad && Math.abs(o.x - 270) < 74 && y < 74) { o.bad = true; slow = 1; L.miss(me); L.say('Hop! Engel yaklaşınca boşluk tuşuna bas.', 'think', true); }
          if (o.x < 150 && !o.done) { o.done = true; if (!o.bad) { L.hit(270, gy - 250); } }
          if (o.x < -100) { obs.splice(obs.indexOf(o), 1); o.remove(); }
        });
      });
      function jump() { if (!y) { vy = 1080; KK.audio.sfx('jump'); } }
      L.key(function (k) { if (k.indexOf('SPACE') >= 0) jump(); });
      L.goal = function () { var o = obs.filter(function (q) { return !q.done && q.x > 270; })[0]; return o && o.x - 270 < sp * .36 && !y ? { key: 'SPACE' } : null; };
    }
  });
})();
