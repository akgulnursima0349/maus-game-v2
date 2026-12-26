/* Ada 1: fare becerileri. */
(function () {
  'use strict';
  var KK = window.KK, el = KK.el;

  KK.level(1, {
    ad: 'Yıldız Avı', beceri: 'Hareketli hedefe tıklama', zemin: 'gökyüzü',
    giris: 'Yıldızlar uçup gidiyor! Üstlerine gel ve sol tuşla tıkla. Fırtına bulutuna sakın dokunma!',
    build: function (L) {
      var need = L.G === 1 ? 12 : 18, size = L.G === 1 ? 130 : 100, sp = L.G === 1 ? 90 : 150, list = [];
      L.total(need);
      function add(kind) {
        var o = L.put(kind === 'f' ? 'fırtına' : 'yıldız', KK.rand(120, L.W - 120), KK.rand(120, L.H - 120), kind === 'f' ? 150 : size, 'tap appear');
        var a = KK.rand(0, 6.28); o.vx = Math.cos(a) * sp; o.vy = Math.sin(a) * sp; o.kind = kind; list.push(o);
        o.addEventListener('pointerdown', function (e) {
          if (e.button || !L.alive()) return;
          if (kind === 'f') { L.miss(o); L.say('Bu fırtına bulutu! Sen yıldızları yakala.', 'think'); return; }
          list.splice(list.indexOf(o), 1); o.remove(); L.hit(o.x, o.y);
          if (L.alive() && L.count() + list.filter(function (q) { return q.kind === 'y'; }).length < need) add('y');
        });
      }
      for (var i = 0; i < 4; i++) add('y');
      add('f'); if (L.G === 2) add('f');
      L.loop(function (dt) { list.forEach(function (o) { var x = o.x + o.vx * dt, y = o.y + o.vy * dt; if (x < 80 || x > L.W - 80) o.vx *= -1; if (y < 80 || y > L.H - 80) o.vy *= -1; L.move(o, KK.clamp(x, 80, L.W - 80), KK.clamp(y, 80, L.H - 80)); }); });
      L.goal = function () {
        var f = list.filter(function (o) { return o.kind === 'f'; }), y = list.filter(function (o) { return o.kind === 'y' && f.every(function (q) { return Math.hypot(q.x - o.x, q.y - o.y) > 170; }); })[0];
        return y ? { at: [y.x, y.y] } : null;
      };
    }
  });

  KK.level(2, {
    ad: 'Dolambaçlı Yol', beceri: 'Fareyi kontrollü kaydırma', zemin: 'çimen',
    giris: 'Arıyı çiçeğe götür! Fareyi arının üstüne getir, sonra yoldan çıkmadan yavaşça ilerle. Tıklamana gerek yok.',
    build: function (L) {
      var PATHS = [
        [[130, 700], [430, 700], [430, 300], [800, 300], [800, 650], [1290, 650]],
        [[130, 180], [1000, 180], [1000, 430], [300, 430], [300, 720], [1290, 720]],
        [[130, 780], [130, 200], [420, 200], [420, 660], [720, 660], [720, 200], [1020, 200], [1020, 660], [1290, 660], [1290, 180]],
        [[130, 140], [1290, 140], [1290, 760], [330, 760], [330, 380], [1000, 380], [1000, 570], [620, 570]]
      ].slice(0, L.G === 1 ? 3 : 4), w = L.G === 1 ? 150 : 112, r = -1, pts, len, pos, on, svg, bee, flower;
      L.total(PATHS.length);
      function at(s) { for (var i = 1; i < pts.length; i++) { var d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); if (s <= d) return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * s / d, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * s / d]; s -= d; } return pts[pts.length - 1]; }
      function near(x, y) {   /* bulunulan yere yakın yol parçasındaki en yakın nokta */
        var best = null, s0 = 0;
        for (var i = 1; i < pts.length; i++) {
          var a = pts[i - 1], b = pts[i], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy), t = KK.clamp(((x - a[0]) * dx + (y - a[1]) * dy) / (d * d), 0, 1), D = Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t), s = s0 + d * t;
          if (Math.abs(s - pos) < 230 && (!best || D < best.d)) best = { d: D, s: s };
          s0 += d;
        }
        return best;
      }
      function next() {
        r++; if (svg) { svg.remove(); bee.remove(); flower.remove(); }
        pts = PATHS[r]; pos = 0; on = false; len = 0;
        for (var i = 1; i < pts.length; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
        var P = pts.map(function (p) { return p.join(','); }).join(' ');
        svg = el('div', { class: 'fill' }); svg.innerHTML = '<svg viewBox="0 0 1430 910" width="1430" height="910" fill="none" stroke-linejoin="round" stroke-linecap="round"><polyline points="' + P + '" stroke="#23304a" stroke-width="' + (w + 14) + '"/><polyline points="' + P + '" stroke="#ffe9bd" stroke-width="' + w + '"/><polyline points="' + P + '" stroke="#e8b877" stroke-width="7" stroke-dasharray="4 26"/></svg>';
        L.board.append(svg);
        var e = pts[pts.length - 1]; flower = L.put('çiçek', e[0], e[1], 130, 'bob'); bee = L.put('arı', pts[0][0], pts[0][1], 116, 'bob');
      }
      next();
      L.on(L.board, 'pointermove', function (e) {
        if (!L.alive()) return;
        var p = L.pt(e);
        if (!on) { if (Math.hypot(p.x - bee.x, p.y - bee.y) < 70) { on = true; L.act(); KK.audio.sfx('select'); bee.classList.add('lit'); } return; }
        var q = near(p.x, p.y);
        if (!q || q.d > w / 2 + 6) { on = false; bee.classList.remove('lit'); L.miss(bee); pos = Math.max(0, pos - 160); var b = at(pos); L.move(bee, b[0], b[1]); L.say('Yoldan çıktın! Arının üstüne gel ve tekrar dene.', 'think'); return; }
        L.act(); if (q.s > pos) { pos = q.s; }
        L.move(bee, p.x, p.y);
        if (len - pos < 40) { on = false; var f = flower; L.hit(f.x, f.y); if (L.alive()) { L.robi.pose('happy'); next(); } }
      });
      L.goal = function () { var out = [[bee.x, bee.y]], s = 0; for (var i = 1; i < pts.length; i++) { s += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); if (s > pos + 5) out.push(pts[i]); } return { path: out }; };
    }
  });

  KK.level(3, {
    ad: 'Renk Deposu', beceri: 'Sürükle ve bırak', zemin: 'kağıt',
    giris: 'Depo karışmış! Her şekli tut, basılı tutarak kendi renginin kasasına götür ve bırak.',
    build: function (L) {
      var C = ['kırmızı', 'mavi', 'sarı', 'yeşil'], n = L.G === 1 ? 8 : 14, items = [], bins = {};
      L.total(n);
      KK.shuffle(C).forEach(function (c, i) { bins[c] = L.put('kasa_' + c, 210 + i * 337, 770, 250, 'bin'); });
      var cells = []; for (var y = 0; y < 3; y++) for (var x = 0; x < 7; x++) cells.push([130 + x * 195, 110 + y * 185]);
      cells = KK.shuffle(cells);
      for (var i = 0; i < n; i++) (function (i) {
        var c = C[i % 4], o = L.put('boya_' + c, cells[i][0] + KK.rand(-20, 20), cells[i][1] + KK.rand(-14, 14), L.G === 1 ? 140 : 112, 'appear'); o.c = c; items.push(o);
        L.drag(o, { move: function () { C.forEach(function (k) { bins[k].classList.toggle('over', over(o, bins[k])); }); }, up: function () {
          C.forEach(function (k) { bins[k].classList.remove('over'); });
          var b = C.filter(function (k) { return over(o, bins[k]); })[0];
          if (!b) return false;
          if (b !== o.c) { L.miss(bins[b]); L.say('Bu kasa başka renk. Aynı rengi bul!', 'think'); return false; }
          L.lock(o); o.classList.add('shrink'); L.move(o, bins[b].x, bins[b].y - 40); KK.flash(bins[b], 'bump', 400); items.splice(items.indexOf(o), 1); L.hit(bins[b].x, bins[b].y - 60); setTimeout(function () { o.remove(); }, 260);
        } });
      })(i);
      function over(o, b) { return Math.abs(o.x - b.x) < 140 && Math.abs(o.y - b.y) < 150; }
      L.goal = function () { var o = items[items.length - 1]; return o ? { drag: [o.x, o.y, bins[o.c].x, bins[o.c].y] } : null; };
    }
  });

  KK.level(4, {
    ad: 'Sayıları Birleştir', beceri: 'Sırayla ve isabetli tıklama', zemin: 'kağıt',
    giris: function (L) { return L.G === 1 ? 'Birden başla, sayılara sırayla tıkla. Bakalım hangi resim çıkacak?' : 'Sayılara küçükten büyüğe sırayla tıkla. Dikkat, bazıları ikişer ikişer artıyor!'; },
    build: function (L) {
      var P = {
        yıldız: { f: '#ffd035', p: [[715, 90], [800, 330], [1060, 340], [855, 495], [930, 745], [715, 595], [500, 745], [575, 495], [370, 340], [630, 330]] },
        ev: { f: '#ff9f7a', p: [[715, 90], [900, 240], [900, 140], [980, 140], [980, 305], [1090, 400], [980, 400], [980, 770], [790, 770], [790, 560], [640, 560], [640, 770], [450, 770], [450, 400], [340, 400]] },
        gemi: { f: '#7fc4ff', p: [[700, 90], [980, 480], [720, 480], [720, 570], [1120, 570], [980, 770], [450, 770], [310, 570], [680, 570], [680, 480], [450, 480]] },
        roket: { f: '#ffb0c8', p: [[715, 70], [810, 190], [840, 340], [840, 520], [980, 680], [980, 790], [830, 700], [790, 780], [640, 780], [600, 700], [450, 790], [450, 680], [590, 520], [590, 340], [620, 190]] }
      };
      var set = L.G === 1 ? [['yıldız', 1], ['gemi', 1]] : [['ev', 1], ['roket', 2], ['gemi', 5]], r = -1, dots = [], idx = 0, layer, line, pts, busy;
      L.total(set.reduce(function (a, s) { return a + P[s[0]].p.length; }, 0));
      function next() {
        r++; if (layer) layer.remove(); busy = false; idx = 0; dots = []; pts = P[set[r][0]].p;
        layer = el('div', { class: 'fill' }); layer.innerHTML = '<svg viewBox="0 0 1430 910" width="1430" height="910"><polyline points="" fill="none" stroke="#23304a" stroke-width="10" stroke-linejoin="round" stroke-linecap="round"/></svg>';
        line = layer.querySelector('polyline'); L.board.append(layer);
        pts.forEach(function (p, i) {
          var d = el('button', { type: 'button', class: 'dot', style: { left: p[0] + 'px', top: p[1] + 'px' } }, String((i + 1) * set[r][1])); layer.append(d); dots.push(d);
          d.addEventListener('pointerdown', function (e) {
            if (e.button || busy || !L.alive() || i < idx) return;
            if (i !== idx) { L.miss(d); L.say('Sıradaki sayı ' + (idx + 1) * set[r][1] + '. Onu bul!', 'think'); return; }
            d.classList.add('ok'); idx++; line.setAttribute('points', pts.slice(0, idx).map(function (q) { return q.join(','); }).join(' '));
            var end = idx === pts.length;
            if (end) { busy = true; line.outerHTML = '<polygon points="' + pts.map(function (q) { return q.join(','); }).join(' ') + '" fill="' + P[set[r][0]].f + '" stroke="#23304a" stroke-width="12" stroke-linejoin="round" class="fillin"/>'; layer.classList.add('solved'); }
            L.hit(p[0], p[1]);
            if (end && L.alive()) { L.say('Bak, bir ' + set[r][0] + ' çıktı!', 'happy'); L.later(1900, next); }
          });
        });
      }
      next();
      L.goal = function () { return busy || !pts[idx] ? null : { at: pts[idx] }; };
    }
  });

  KK.level(5, {
    ad: 'Seçim Kutusu', beceri: 'Sürükleyerek çoklu seçim', zemin: 'masa', 
    giris: 'Hepsini tek seferde seçelim! Boş bir yere bas, basılı tutup kaydır ve istenenlerin etrafına kutu çiz.',
    build: function (L) {
      var KIND = ['elma', 'yıldız', 'balık', 'kalp', 'mantar', 'lale', 'elmas'], NAME = { elma: 'elmaları', yıldız: 'yıldızları', balık: 'balıkları', kalp: 'kalpleri', mantar: 'mantarları', lale: 'laleleri', elmas: 'elmasları' };
      var rounds = L.G === 1 ? 4 : 6, r = 0, items = [], want, rect, tag, box = null, busy = false, order = KK.shuffle(KIND);
      L.total(rounds);
      tag = L.box('task', 465, 18, 500, 92);
      function next() {
        items.forEach(function (o) { o.remove(); }); items = []; busy = false;
        want = order[r % order.length]; var others = KIND.filter(function (k) { return k !== want; });
        var cols = 7, rows = 4, cw = 190, ch = 180, x0 = 145, y0 = 215, sw = L.G === 1 ? 2 : KK.irand(2, 3), sh = 2, cx = KK.irand(0, cols - sw), cy = KK.irand(0, rows - sh);
        for (var y = 0; y < rows; y++) for (var x = 0; x < cols; x++) {
          var inn = x >= cx && x < cx + sw && y >= cy && y < cy + sh;
          if (!inn && Math.random() < (L.G === 1 ? .55 : .3)) continue;
          var o = L.put(inn ? want : KK.pick(others), x0 + x * cw, y0 + y * ch, 104, 'appear still'); o.want = inn; items.push(o);
        }
        rect = [x0 + (cx - .5) * cw + 14, y0 + (cy - .5) * ch + 12, x0 + (cx + sw - .5) * cw - 14, y0 + (cy + sh - .5) * ch - 12];
        tag.textContent = ''; tag.append(KK.img(want, '', 70), 'Bütün ' + NAME[want] + ' seç');
        if (r) L.say('Şimdi bütün ' + NAME[want] + ' seç!');
      }
      L.on(L.board, 'pointerdown', function (e) {
        if (e.button || busy || !L.alive()) return;
        e.preventDefault(); var a = L.pt(e); box = el('div', { class: 'rubber' }); L.board.append(box);
        function mv(ev) {
          var p = L.pt(ev), x = Math.min(a.x, p.x), y = Math.min(a.y, p.y), X = Math.max(a.x, p.x), Y = Math.max(a.y, p.y);
          Object.assign(box.style, { left: x + 'px', top: y + 'px', width: X - x + 'px', height: Y - y + 'px' });
          items.forEach(function (o) { o.sel = o.x > x && o.x < X && o.y > y && o.y < Y; o.classList.toggle('sel', o.sel); }); L.act();
        }
        function up() {
          removeEventListener('pointermove', mv); removeEventListener('pointerup', up); box.remove(); box = null;
          var s = items.filter(function (o) { return o.sel; }); items.forEach(function (o) { o.classList.remove('sel'); });
          if (!s.length) return;
          var ok = items.every(function (o) { return !!o.sel === o.want; }); items.forEach(function (o) { o.sel = false; });
          if (!ok) { L.miss(tag); L.say(s.some(function (o) { return !o.want; }) ? 'Kutuya başka şeyler de girdi. Yalnız istenenleri al!' : 'Bazıları dışarıda kaldı. Kutuyu biraz büyüt!', 'think'); return; }
          busy = true; s.forEach(function (o) { o.classList.add('shrink'); }); r++; L.hit((rect[0] + rect[2]) / 2, (rect[1] + rect[3]) / 2); if (L.alive()) { L.robi.pose('happy'); L.later(700, next); }
        }
        addEventListener('pointermove', mv); addEventListener('pointerup', up);
      });
      next();
      L.goal = function () { return busy ? null : { drag: rect }; };
    }
  });
})();
