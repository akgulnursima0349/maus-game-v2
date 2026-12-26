/* Ada 3: ok tuşları. */
(function () {
  'use strict';
  var KK = window.KK, el = KK.el, D = { LEFT: [-1, 0], RIGHT: [1, 0], UP: [0, -1], DOWN: [0, 1] };
  function dirOf(k) { return D[k[0]] ? k[0] : null; }

  /* ızgara labirent: '#': duvar */
  function grid(L, rows, size, theme) {
    var R = rows.length, C = rows[0].length, x0 = (L.W - C * size) / 2, y0 = (L.H - R * size) / 2 - 40, cells = [];
    var box = L.box('maze ' + (theme || ''), x0, y0, C * size, R * size);
    rows.forEach(function (row, y) { cells.push([]); row.split('').forEach(function (c, x) { var d = el('i', { class: c === '#' ? 'wall' : 'floor', style: { left: x * size + 'px', top: y * size + 'px', width: size + 'px', height: size + 'px' } }); box.append(d); cells[y].push(c); }); });
    return {
      R: R, C: C, size: size, cells: cells, box: box, px: function (x, y) { return [x0 + (x + .5) * size, y0 + (y + .5) * size]; }, wall: function (x, y) { return !cells[y] || !cells[y][x] || cells[y][x] === '#'; },
      /* hedefe giden ilk adım */
      step: function (from, targets, block) {
        var q = [[from[0], from[1], null]], seen = {}; seen[from] = 1;
        while (q.length) { var n = q.shift(); if (n[2] && targets.some(function (t) { return t[0] === n[0] && t[1] === n[1]; })) return n[2]; for (var k in D) { var x = n[0] + D[k][0], y = n[1] + D[k][1]; if (this.wall(x, y) || seen[[x, y]] || (block && block(x, y))) continue; seen[[x, y]] = 1; q.push([x, y, n[2] || k]); } }
        return null;
      }
    };
  }
  function carve(C, R, loops) {
    var g = []; for (var y = 0; y < R; y++) g.push(new Array(C).fill('#'));
    (function dig(x, y) { g[y][x] = '.'; KK.shuffle(Object.keys(D)).forEach(function (k) { var a = x + D[k][0] * 2, b = y + D[k][1] * 2; if (a > 0 && b > 0 && a < C - 1 && b < R - 1 && g[b][a] === '#') { g[y + D[k][1]][x + D[k][0]] = '.'; dig(a, b); } }); })(1, 1);
    for (var i = 0; i < loops; i++) { var px = KK.irand(1, C - 2), py = KK.irand(1, R - 2); if ((px + py) % 2) g[py][px] = '.'; }
    return g.map(function (r) { return r.join(''); });
  }

  KK.level(11, {
    ad: 'Elmas Labirenti', beceri: 'Dört ok tuşu', zemin: 'çimen',
    giris: 'Elmasları topla! Robotu klavyenin ok tuşlarıyla yürüt.',
    build: function (L) {
      var G2 = L.G === 2, g = grid(L, G2 ? carve(17, 9, 8) : carve(11, 7, 8), G2 ? 80 : 104), pos = [1, 1], gems = [], me, p = g.px(1, 1), free = [];
      me = L.put('robot', p[0], p[1], g.size * .86, 'walker');
      for (var y = 1; y < g.R; y += 2) for (var x = 1; x < g.C; x += 2) if (x + y > 3) free.push([x, y]);
      KK.shuffle(free).slice(0, G2 ? 10 : 6).forEach(function (c, i) { var q = g.px(c[0], c[1]), o = L.put(['elmas', 'elmas_k', 'elmas_y'][i % 3], q[0], q[1], g.size * .62, 'bob'); o.c = c; gems.push(o); });
      L.total(gems.length); L.pad(['LEFT', 'UP', 'DOWN', 'RIGHT']); me.style.zIndex = 3;
      L.key(function (k) {
        var d = dirOf(k); if (!d) return; var x = pos[0] + D[d][0], y = pos[1] + D[d][1];
        if (g.wall(x, y)) { KK.audio.sfx('drop'); KK.flash(me, 'shake', 300); return; }
        pos = [x, y]; var q = g.px(x, y); L.move(me, q[0], q[1]); KK.audio.sfx('click');
        var o = gems.filter(function (z) { return z.c[0] === x && z.c[1] === y; })[0]; if (o) { gems.splice(gems.indexOf(o), 1); o.remove(); L.hit(q[0], q[1]); }
      });
      L.goal = function () { return gems.length ? { key: g.step(pos, gems.map(function (o) { return o.c; })) } : null; };
    }
  });

  KK.level(12, {
    ad: 'Nehir Gezisi', beceri: 'Tuşu basılı tutma', zemin: 'su',
    giris: 'Kayığı yukarı ve aşağı oklarla yönet. Tuşu basılı tutabilirsin. Meyveleri topla, kayalardan kaç!',
    build: function (L) {
      var need = L.G === 1 ? 12 : 20, sp = L.G === 1 ? 300 : 430, y = 420, v = 0, list = [], wait = .5, safe = 0, me = L.put('kayık', 230, y, 180, 'boat');
      L.total(need); L.pad(['UP', 'DOWN'], 1270, 790); me.style.zIndex = 3;
      L.loop(function (dt) {
        var a = (L.held.DOWN ? 1 : 0) - (L.held.UP ? 1 : 0); v += (a * 470 - v) * Math.min(1, dt * 7); y = KK.clamp(y + v * dt, 100, 730); L.move(me, 230, y); me.style.rotate = v / 60 + 'deg'; safe = Math.max(0, safe - dt);
        wait -= dt; if (wait <= 0) { var bad = Math.random() < .42, last = list[list.length - 1], yy; do yy = KK.rand(110, 720); while (last && Math.abs(yy - last.y) < 150); var o = L.put(bad ? 'kaya' : KK.pick(['elma', 'muz', 'şeker', 'yıldız']), L.W + 90, yy, bad ? 150 : 110, bad ? '' : 'bob'); o.bad = bad; list.push(o); wait = (L.G === 1 ? 1.15 : .8) * KK.rand(.85, 1.2); }
        list.slice().forEach(function (o) {
          L.move(o, o.x - sp * dt, o.y); var hit = Math.abs(o.x - 230) < 100 && Math.abs(o.y - y - 10) < (o.bad ? 88 : 105);
          if (hit && o.bad && !o.done && !safe) { o.done = true; safe = 1; L.miss(me); L.say('Kayaya çarptık! Okla kaç.', 'think', true); }
          if (hit && !o.bad) { rm(o); L.hit(o.x, o.y); } else if (o.x < -100) rm(o);
        });
      });
      function rm(o) { list.splice(list.indexOf(o), 1); o.remove(); }
      L.goal = function () {
        var rock = list.filter(function (o) { return o.bad && o.x > 90 && o.x < 700 && Math.abs(o.y - y) < 150; })[0];
        if (rock) { var up = rock.y > y; if (y < 180 && up) up = rock.y - y > 60; if (y > 650 && !up) up = y - rock.y < 60; return { hold: up ? 'UP' : 'DOWN' }; }
        var f = list.filter(function (o) { return !o.bad && o.x > 230; })[0]; if (!f || Math.abs(f.y - y) < 40) return { hold: null }; return { hold: f.y < y ? 'UP' : 'DOWN' };
      };
    }
  });

  KK.level(13, {
    ad: 'Ok Dansı', beceri: 'Yön sırası ve hafıza', zemin: 'kale',
    giris: function (L) { return L.G === 1 ? 'Dans zamanı! Oklara soldan sağa bak ve aynı sırayla bas.' : 'Dans zamanı! Oklara iyi bak, birazdan gizlenecekler. Sonra aynı sırayla bas.'; },
    build: function (L) {
      var lens = L.G === 1 ? [3, 3, 4, 4, 5] : [3, 4, 4, 5, 5, 6], r = -1, seq = [], i = 0, row = L.box('steps', 40, 70, 1350, 190), ready = false, K = Object.keys(D), t = 0;
      var me = el('div', { class: 'ob dancer', style: { width: '380px', height: '400px' } }, el('img', { src: 'assets/img/robi/wave.webp', alt: '' })); me.s = 380; L.board.append(me); L.move(me, 715, 510);
      L.total(lens.reduce(function (a, b) { return a + b; })); L.pad(['LEFT', 'UP', 'DOWN', 'RIGHT']);
      function next() {
        r++; i = 0; seq = []; for (var j = 0; j < lens[r]; j++) { var k; do k = KK.pick(K); while (j > 1 && k === seq[j - 1] && k === seq[j - 2]); seq.push(k); }
        row.textContent = ''; seq.forEach(function (k) { row.append(KK.cap(k, 'popin')); }); ready = true; clearTimeout(t);
        if (L.G === 2) { ready = false; t = L.later(1000 + seq.length * 650, hide); }
      }
      function hide() { ready = true; [].forEach.call(row.children, function (c, j) { if (j >= i) c.classList.add('secret'); }); if (r === 0) L.say('Şimdi sıra sende!'); }
      L.key(function (k) {
        var d = dirOf(k); if (!d) return; if (!ready) { hide(); }
        if (d !== seq[i]) { L.miss(row); row.children[i].classList.remove('secret'); L.robi.pose('think'); return; }
        row.children[i].classList.remove('secret'); row.children[i].classList.add('ok'); i++;
        L.move(me, 715 + D[d][0] * 130, 510 + D[d][1] * 45); me.style.rotate = D[d][0] * 9 + 'deg'; L.later(240, function () { L.move(me, 715, 510); me.style.rotate = '0deg'; });
        L.hit(155 + i * 140, 170); if (L.alive() && i === seq.length) { ready = true; L.robi.pose('happy'); i = 0; seq = []; L.later(900, next); }
      });
      next(); L.goal = function () { return seq.length && ready ? { key: seq[i] } : null; };
    }
  });

  KK.level(14, {
    ad: 'Kelime Sepeti', beceri: 'Sağ ve sol ok, harf sırası', zemin: 'gökyüzü',
    giris: 'Sağ ve sol oklarla sepeti kaydır. Kelimenin sıradaki harfini yakala!',
    build: function (L) {
      var words = KK.shuffle(KK.words[L.G].filter(function (w) { return w[0].length >= 3 && w[0].length <= (L.G === 1 ? 4 : 5); })).slice(0, L.G === 1 ? 3 : 4), r = -1, i = 0, x = 715, v = 0, list = [], wait = 0, me = L.put('sepet', x, 700, 190), top = L.box('wordrow', 165, 16, 1100, 130), w, since = 0;
      L.total(words.reduce(function (a, b) { return a + b[0].length; }, 0)); L.pad(['LEFT', 'RIGHT'], null, 815); me.style.zIndex = 3;
      function next() { r++; i = 0; w = words[r][0]; draw(); }
      function draw() { top.textContent = ''; top.append(KK.img(words[r][1], '', 110)); w.split('').forEach(function (c, j) { top.append(el('div', { class: 'tile' + (j < i ? ' ok' : j === i ? ' now' : '') }, c)); }); }
      next();
      L.loop(function (dt) {
        var a = (L.held.RIGHT ? 1 : 0) - (L.held.LEFT ? 1 : 0); v += (a * (L.G === 1 ? 620 : 760) - v) * Math.min(1, dt * 10); x = KK.clamp(x + v * dt, 100, L.W - 100); L.move(me, x, 700);
        wait -= dt; if (wait <= 0) {
          since++; var good = since >= 2 || Math.random() < .5, c = w[i]; if (!good) do c = KK.pick('AEİKLMNORSTUYBDÇŞ'.split('')); while (c === w[i]); else since = 0;
          var o = L.put(null, KK.clamp(x + KK.rand(-480, 480), 110, L.W - 110), 170, 110, 'falling'); o.append(el('div', { class: 'tile big' }, c)); o.c = c; list.push(o); wait = L.G === 1 ? 1.5 : 1.05;
        }
        list.slice().forEach(function (o) {
          L.move(o, o.x, o.y + (L.G === 1 ? 190 : 270) * dt);
          if (o.y > 640 && o.y < 720 && Math.abs(o.x - x) < 105) {
            rm(o); if (o.c === w[i]) { i++; draw(); L.hit(x, 660); if (L.alive() && i === w.length) { L.say(w + '!', 'happy'); next(); } } else { L.miss(me); L.robi.pose('think'); }
          } else if (o.y > 800) rm(o);
        });
      });
      function rm(o) { list.splice(list.indexOf(o), 1); o.remove(); }
      L.goal = function () {
        var bad = list.filter(function (o) { return o.c !== w[i] && o.y > 470 && o.y < 730 && Math.abs(o.x - x) < 150; })[0]; if (bad) { var rt = bad.x < x; if (x < 260) rt = true; if (x > L.W - 260) rt = false; return { hold: rt ? 'RIGHT' : 'LEFT' }; }
        var g = list.filter(function (o) { return o.c === w[i] && o.y < 690; })[0]; if (!g || Math.abs(g.x - x) < 40) return { hold: null }; return { hold: g.x > x ? 'RIGHT' : 'LEFT' };
      };
    }
  });

  KK.level(15, {
    ad: 'Hazine Odası', beceri: 'Oklar ve Enter', zemin: 'kağıt',
    giris: 'Önce anahtarı al, sonra kilitli kapının önünde Enter tuşuna bas. Sandığı da Enter ile aç!',
    build: function (L) {
      var MAPS = [
        ['###########', '#S..#....C#', '#.#.#.###.#', '#.#...#...#', '#.###D#.#.#', '#..K#...#.#', '###########'],
        ['#############', '#S....#....K#', '#.###.#.###.#', '#...#...#...#', '###.#####.#.#', '#C.D......#.#', '#############'],
        ['###############', '#S..#.....#..K#', '#.#.#.###.#.#.#', '#.#...#.#...#.#', '#.#####.#####.#', '#.....#.......#', '#.###.#####D###', '#...#.......C.#', '###############']
      ].slice(0, L.G === 1 ? 2 : 3), r = -1, g, me, pos, key, door, chest, objs = [], busy;
      L.total(MAPS.length * 3); L.pad(['LEFT', 'UP', 'DOWN', 'RIGHT', 'ENTER']);
      function next() {
        r++; busy = false; objs.forEach(function (o) { o.remove(); }); objs = []; if (g) g.box.remove();
        var m = MAPS[r], P = {}; m.forEach(function (row, y) { row.split('').forEach(function (c, x) { if (/[SKDC]/.test(c)) P[c] = [x, y]; }); });
        g = grid(L, m, m[0].length > 13 ? 80 : 98, 'stone'); pos = P.S;
        function mk(id, c, k) { var q = g.px(c[0], c[1]), o = L.put(id, q[0], q[1], g.size * k); o.c = c; objs.push(o); return o; }
        door = mk('kapı', P.D, .98); key = mk('anahtar', P.K, .78); key.classList.add('bob'); chest = mk('sandık', P.C, .86); me = mk('robot', P.S, .84); me.classList.add('walker'); me.has = false;
      }
      function adj(o) { return Math.abs(o.c[0] - pos[0]) + Math.abs(o.c[1] - pos[1]) === 1; }
      function same(o) { return o.c[0] === pos[0] && o.c[1] === pos[1]; }
      L.key(function (k) {
        if (busy) return; var d = dirOf(k);
        if (d) {
          var x = pos[0] + D[d][0], y = pos[1] + D[d][1], isDoor = door && door.c[0] === x && door.c[1] === y;
          if (g.wall(x, y) || isDoor || (chest.c[0] === x && chest.c[1] === y)) { KK.audio.sfx('drop'); KK.flash(me, 'shake', 300); if (isDoor) L.say(me.has ? 'Anahtarın var! Enter tuşuna bas.' : 'Kapı kilitli. Önce anahtarı bul!', 'think', true); else if (chest.c[0] === x && chest.c[1] === y) L.say('Sandık burada! Enter tuşuna bas.', null, true); return; }
          pos = [x, y]; var q = g.px(x, y); L.move(me, q[0], q[1]); KK.audio.sfx('click');
          if (key && same(key)) { key.remove(); key = null; me.has = true; me.append(KK.img('anahtar', 'mini')); L.hit(q[0], q[1]); L.say('Anahtarı buldun! Şimdi kapıya git.', 'happy', true); }
        } else if (k.indexOf('ENTER') >= 0) {
          if (door && adj(door) && me.has) { var a = door; a.classList.add('shrink'); door = null; me.has = false; me.querySelector('.mini').remove(); setTimeout(function () { a.remove(); }, 260); L.hit(a.x, a.y); }
          else if (adj(chest)) { chest.firstChild.src = KK.src('sandık_açık'); KK.flash(chest, 'bump', 500); busy = true; L.hit(chest.x, chest.y); if (L.alive()) L.later(1300, next); }
          else L.miss(me);
        }
      });
      next();
      L.goal = function () {
        if (busy) return null; var t = key ? [key.c] : null, bl = function (x, y) { return (door && door.c[0] === x && door.c[1] === y) || (chest.c[0] === x && chest.c[1] === y); };
        if (t) return { key: g.step(pos, t, bl) };
        var o = door || chest; if (adj(o)) return { key: 'ENTER' };
        return { key: g.step(pos, Object.keys(D).map(function (k) { return [o.c[0] + D[k][0], o.c[1] + D[k][1]]; }), bl) };
      };
    }
  });
})();
