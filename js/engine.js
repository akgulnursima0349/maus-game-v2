/* Bölüm motoru. Her bölüm: KK.level(n, { ad, beceri, zemin, giris, build(L) }).
 * L.goal: "şu an yapılması gereken" hareketi döndürür. İpucu eli/parlayan tuş ve otomatik testler bunu kullanır:
 *   {key:'A'}  {at:[x,y]}  {dbl:[x,y]}  {right:[x,y]}  {drag:[x1,y1,x2,y2]}  {path:[[x,y]...]}  {wheel:1|-1}  {hold:'UP'|null}  {combo:'C'} */
(function () {
  'use strict';
  var KK = window.KK, el = KK.el, LV = KK.levels = {}, W = 1430, H = 910;
  KK.WORLDS = [
    { ad: 'Fare Adası', kisa: 'Fare', bg: 'bg_1', renk: '#5cc25a' }, { ad: 'Tuş Kasabası', kisa: 'Tuşlar', bg: 'bg_2', renk: '#ff9f3d' }, { ad: 'Ok Nehri', kisa: 'Oklar', bg: 'bg_3', renk: '#2fb0dc' },
    { ad: 'Kelime Ormanı', kisa: 'Kelimeler', bg: 'bg_4', renk: '#2f9e6a' }, { ad: 'Bilgisayar Odası', kisa: 'Bilgisayar', bg: 'bg_5', renk: '#e0528a' }, { ad: 'Fırtına Kalesi', kisa: 'Kale', bg: 'bg_6', renk: '#8a6fd9' }
  ];
  /* her bölümde geri kazanılan tuşlar: toplam 48 */
  KK.REWARD = ['A', 'N', 'E', 'T', 'İ L', 'O K', 'U R', 'I M', '1 2 3', 'SPACE', 'UP DOWN', 'LEFT RIGHT', 'Ü S', 'Ö Y', 'ENTER', 'D Z', 'Ç B', 'G C', 'BACK', 'SHIFT', '4 5', 'Ş P', 'CTRL', 'H V', '6 7', 'Ğ', 'F', '8 9', 'J', '0'].map(function (s) { return s.split(' '); });
  KK.level = function (n, cfg) { LV[n] = cfg; };
  KK.isOpen = function (n) { var q = KK.profiles.current(); return n === 1 || KK.state.get('unlockAll') || !!(q && (q.stars[n] || q.stars[n - 1])); };

  KK.screen('level', function () {
    var L, ends = [], alive = true;
    return {
      mount: function (root, opts) {
        var n = opts.n, cfg = LV[n], prof = KK.profiles.current(), world = KK.WORLDS[Math.floor((n - 1) / 5)];
        var t0 = performance.now(), total = 0, got = 0, errs = 0, finished = false, onKey = null, kb = null, idle = 0, hintEl = null, lastAct = performance.now(), sticky = false;
        KK.setBg(root, world.bg);
        var fill = el('i'), cnt = el('b', null, ''), bar = el('div', { class: 'pbar' }, el('div', { class: 'ptrack' }, fill), cnt);
        root.append(KK.btn('map', 'Haritaya dön', 'round lv-back', function () { KK.go('map', { w: Math.floor((n - 1) / 5) }); }),
          el('div', { class: 'lv-title' }, el('b', { style: { background: world.renk } }, String(n)), el('span', null, cfg.ad)), bar);
        var frame = el('div', { class: 'frame' }), board = el('div', { class: 'board' }), side = el('div', { class: 'side' });
        board.style.backgroundImage = 'url("' + KK.bg(cfg.zemin || 'kağıt') + '")';
        frame.append(board); root.append(frame, side);
        var robi = KK.robi(side);

        function on(t, ty, f, o) { t.addEventListener(ty, f, o); ends.push(function () { t.removeEventListener(ty, f, o); }); }
        function clearHint() { if (hintEl) { hintEl.remove(); hintEl = null; } if (kb && kb._hinted) { kb.glow(kb._base); kb._hinted = false; } }
        function act() { lastAct = performance.now(); clearHint(); }

        L = {
          n: n, G: prof ? prof.grade : 1, W: W, H: H, board: board, robi: robi, prof: prof, held: {}, goal: function () { return null; },
          on: on, alive: function () { return alive && !finished; },
          later: function (ms, f) { var t = setTimeout(function () { if (alive) f(); }, ms); ends.push(function () { clearTimeout(t); }); return t; },
          loop: function (f) {
            var last = performance.now(), id;
            (function tick(t) { if (!alive) return; id = requestAnimationFrame(tick); var dt = Math.min(.05, Math.max(0, (t - last) / 1000)); last = t; if (!finished) f(dt); })(last);
            ends.push(function () { cancelAnimationFrame(id); });
          },
          pt: function (e) { return KK.stage.in(board, e.clientX, e.clientY); },
          /* çizimi merkezinden yerleştirir */
          put: function (id, x, y, s, cls, parent) {
            var o = el('div', { class: 'ob ' + (cls || ''), style: { width: s + 'px', height: s + 'px' } }); if (id) o.append(KK.img(id));
            o.s = s; L.move(o, x, y); (parent || board).append(o); return o;
          },
          box: function (cls, x, y, w, h) { var o = el('div', { class: cls, style: { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px', position: 'absolute' } }); for (var i = 5; i < arguments.length; i++) if (arguments[i] != null) o.append(arguments[i]); board.append(o); return o; },
          move: function (o, x, y) { o.x = x; o.y = y; o.style.translate = (x - o.s / 2) + 'px ' + (y - o.s / 2) + 'px'; },
          total: function (k) { total = k; upd(); },
          count: function () { return got; }, errors: function () { return errs; },
          hit: function (x, y) { got++; upd(); act(); KK.audio.sfx('step', got % 8); if (x != null) spark(x, y); if (got >= total) L.finish(); return got; },
          miss: function (node) { errs++; act(); KK.audio.sfx('wrong'); if (node) KK.flash(node, 'shake', 400); },
          spark: spark, act: act,
          say: function (t, pose, quiet) { return robi.say(t, pose, quiet); },
          key: function (f) { onKey = f; },
          keyboard: function (o) {
            o = o || {};
            kb = KK.keyboard({ onDown: function (k) { down([k], {}); }, onUp: function (k) { L.held[k] = false; } }); kb._base = [];
            kb.root.style.left = (W - kb.W) / 2 + 'px'; kb.root.style.top = (o.y || 496) + 'px'; board.append(el('div', { class: 'kbtray', style: { top: ((o.y || 496) - 16) + 'px' } }), kb.root);
            var g = kb.glow; kb.set = function (k) { kb._base = k; g(k); }; return kb;
          },
          /* ekrandaki küçük tuş takımı (dokunmatik ekran ve hatırlatma için) */
          pad: function (keys, x, y) {
            var p = el('div', { class: 'pad', style: { left: (x == null ? W / 2 : x) + 'px', top: (y || 820) + 'px' } });
            keys.forEach(function (k) {
              var c = KK.cap(k); c.setAttribute('data-k', k); p.append(c);
              c.addEventListener('pointerdown', function (e) { e.preventDefault(); down([k], {}); });
              ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (t) { c.addEventListener(t, function () { L.held[k] = false; }); });
            });
            board.append(p); L._pad = p; return p;
          },
          drag: function (o, h) {
            o.classList.add('grab');
            o.addEventListener('pointerdown', function (e) {
              if (e.button || finished || (h.can && !h.can())) return;
              e.preventDefault(); act(); var a = L.pt(e), dx = o.x - a.x, dy = o.y - a.y, sx = o.x, sy = o.y;
              o.classList.add('held'); KK.audio.sfx('pop');
              function mv(ev) { var q = L.pt(ev); L.move(o, KK.clamp(q.x + dx, 0, W), KK.clamp(q.y + dy, 0, H)); if (h.move) h.move(o); lastAct = performance.now(); }
              function up() {
                removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); o.classList.remove('held');
                if (!alive) return;
                if (h.up(o) === false) { o.classList.add('fly'); L.move(o, h.home ? h.home[0] : sx, h.home ? h.home[1] : sy); setTimeout(function () { o.classList.remove('fly'); }, 300); } else KK.audio.sfx('drop');
              }
              addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up);
            });
          },
          lock: function (o) { o.style.pointerEvents = 'none'; o.classList.remove('grab'); },
          finish: function () {
            if (finished) return; finished = true; clearHint(); L.held = {};
            var stars = errs <= Math.max(1, total * .12) ? 3 : errs <= Math.max(3, total * .5) ? 2 : 1, first = prof && !prof.stars[n];
            KK.profiles.finish(n, stars, (performance.now() - t0) / 1000);
            KK.audio.sfx('win'); KK.confetti(50);
            setTimeout(function () { if (alive) panel(stars, first); }, cfg.bekle || 900);
          },
          _down: function (ks, e) { down(ks, e); }
        };
        KK.active = L;

        function spark(x, y) { KK.burst(frame.offsetLeft + 10 + x, frame.offsetTop + 10 + y, 10, 110); }
        function upd() { fill.style.width = (total ? KK.clamp(got / total, 0, 1) * 100 : 0) + '%'; cnt.textContent = Math.min(got, total) + ' / ' + total; }
        function down(ks, e) {
          if (finished || !alive) return;
          ks.forEach(function (k) { L.held[k] = true; });
          if (kb) {
            kb.press(ks[ks.length - 1]);
            if (ks[0] === 'SHIFT' && !e.code) { sticky = !sticky; kb.mark('SHIFT', 'on', sticky); return; }
          }
          if (L._pad) ks.forEach(function (k) { var c = L._pad.querySelector('[data-k="' + k + '"]'); if (c) KK.flash(c, 'down', 140); });
          if (e.repeat) return;
          var up = !!e.shiftKey || sticky;
          if (sticky && ks[0] !== 'SHIFT') { sticky = false; kb.mark('SHIFT', 'on', false); }
          act(); if (prof) prof.keys++;
          if (onKey) onKey(ks, { shift: up, ctrl: !!(e.ctrlKey || e.metaKey) });
        }
        on(window, 'keydown', function (e) {
          if (/^F\d+$/.test(e.key) || e.key === 'Escape' || e.key === 'Tab' || (e.ctrlKey && e.shiftKey) || ((e.ctrlKey || e.metaKey) && !/^(c|v|control|meta)$/i.test(e.key))) return;
          if (finished) { if (e.key === 'Enter' || e.key === ' ') return; }
          e.preventDefault(); down(KK.keysOf(e), e);
        });
        on(window, 'keyup', function (e) { KK.keysOf(e).forEach(function (k) { L.held[k] = false; }); });
        on(window, 'blur', function () { L.held = {}; });
        on(board, 'pointerdown', function () { act(); });

        /* ipucu: bir süre hareket yoksa ne yapılacağını göster */
        function hint() {
          var g = L.goal(); if (!g) return;
          var k = g.key || g.hold;
          if (k) { if (kb) { kb.glow([].concat(kb._base || [], k)); kb._hinted = true; } if (L._pad) { var c = L._pad.querySelector('[data-k="' + k + '"]'); if (c) KK.flash(c, 'glow', 2500); } return; }
          var a = g.at || g.dbl || g.right || (g.drag && g.drag.slice(0, 2)) || (g.path && g.path[0]) || (g.wheel && [W - 140, H / 2]); if (!a) return;
          clearHint(); hintEl = L.put('el_im', a[0] + 26, a[1] + 50, 100, 'hand'); hintEl.classList.add(g.dbl ? 'h2' : 'h1');
          if (g.right) hintEl.append(el('em', null, 'sağ tuş')); if (g.dbl) hintEl.append(el('em', null, 'tık tık'));
          if (g.at) { var h = hintEl, tm = setInterval(function () { var q = L.goal(); if (h !== hintEl || !alive) { clearInterval(tm); return; } if (q && q.at) L.move(h, q.at[0] + 26, q.at[1] + 50); }, 40); }   /* hareketli hedefi izler */
          var to = g.drag ? [[g.drag[2], g.drag[3]]] : g.path ? g.path.slice(1) : g.wheel ? [[a[0], a[1] + 140 * g.wheel]] : null;
          if (to && !KK.reduced()) { hintEl.classList.remove('h1'); hintEl.animate([{ translate: hintEl.style.translate }].concat(to.map(function (q) { return { translate: (q[0] - 24) + 'px ' + q[1] + 'px' }; })), { duration: 900 + 500 * to.length, iterations: 3, easing: 'ease-in-out' }); }
        }
        var iv = setInterval(function () { if (finished || document.hidden) return; if (performance.now() - lastAct > (L.G === 1 ? 7000 : 11000)) { lastAct = performance.now() - 2000; if (!hintEl) hint(); } }, 500);
        ends.push(function () { clearInterval(iv); });

        function panel(stars, first) {
          if (root.querySelector('.win')) return;
          var row = el('div', { class: 'win-stars' });
          for (var i = 0; i < 3; i++) (function (i) { var im = KK.img(i < stars ? 'yıldız_dolu' : 'yıldız_boş', '', i === 1 ? 190 : 150); im.style.animationDelay = (.15 + i * .28) + 's'; row.append(im); if (i < stars) setTimeout(function () { if (alive) KK.audio.sfx('star'); }, 250 + i * 280); })(i);
          var caps = el('div', { class: 'win-caps' }); KK.REWARD[n - 1].forEach(function (k) { caps.append(KK.cap(k)); });
          var last = n === 30, btns = el('div', { class: 'win-btns' },
            KK.btn('replay', 'Tekrar oyna', 'blue', function () { KK.go('level', { n: n }); }), KK.btn('map', 'Harita', 'white', function () { KK.go('map', { w: Math.floor((n - 1) / 5), just: first ? n : 0 }); }),
            last ? KK.btn('next', 'Belgemi al', 'green big', function () { KK.go('cert'); }) : KK.btn('next', 'Sonraki', 'green big', function () { if (n % 5 === 0) KK.go('map', { w: n / 5, just: first ? n : 0 }); else KK.go('level', { n: n + 1 }); }));
          root.append(el('div', { class: 'win' }, el('div', { class: 'win-card' }, el('h2', null, KK.pick(['Harikasın!', 'Bravo Kaptan!', 'Süpersin!', 'Aferin sana!'])), row, el('p', null, first ? 'Klavyene geri dönen tuşlar' : 'Bu tuşlar zaten klavyende'), caps, btns)));
          robi.say(stars === 3 ? 'Üç yıldız! Mükemmel oynadın!' : stars === 2 ? 'Çok iyi! İki yıldız kazandın.' : 'Başardın! Tekrar oynarsan daha çok yıldız alabilirsin.', 'cheer');
        }
        cfg.build(L); L._intro = cfg.giris;
        if (typeof L._intro === 'function') L._intro = L._intro(L);
      },
      start: function () { L.say(L._intro); },
      unmount: function () { alive = false; L.robi.stop(); ends.forEach(function (f) { f(); }); KK.active = null; }
    };
  });
})();
