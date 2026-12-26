/* Ada 4: yazı yazma. */
(function () {
  'use strict';
  var KK = window.KK, el = KK.el;
  function mod(k) { return k[0] === 'SHIFT' || k[0] === 'CTRL'; }
  /* resim + harf kutuları. get(j) -> {t: yazı, c: sınıf} */
  function draw(row, pic, n, get) { row.textContent = ''; if (pic) row.append(KK.img(pic, 'pic', 220)); var g = el('div', { class: 'tiles' }); for (var j = 0; j < n; j++) { var q = get(j); g.append(el('div', { class: 'tile big ' + (q.c || '') }, q.t)); } row.append(g); }
  KK.drawTiles = draw;
  /* 1. sınıfta sıradaki tuş hep parlar, 2. sınıfta yalnız hatadan sonra */
  function guide(L, kb, k, force) { kb.set(k && (L.G === 1 || force) ? k : []); }

  function wordLevel(L, items, o) {
    var kb = L.keyboard(), row = L.box('typing', 40, 60, 1350, 380), w = 0, i = 0;
    L.total(items.reduce(function (a, b) { return a + b[0].length; }, 0));
    function show(force) { var t = items[w][0]; draw(row, items[w][1], t.length, function (j) { var sp = t[j] === ' '; return { t: sp ? '␣' : t[j], c: (sp ? 'space ' : '') + (j < i ? 'ok' : j === i ? 'now' : o.ghost ? 'ghost' : '') }; }); guide(L, kb, t[i] === ' ' ? 'SPACE' : t[i], force); }
    show();
    L.key(function (k) {
      if (mod(k)) return; var t = items[w][0], want = t[i] === ' ' ? 'SPACE' : t[i];
      if (k.indexOf(want) < 0) { L.miss(row); show(true); if (want === 'SPACE') L.say('Kelimelerin arasına boşluk koymalıyız. En uzun tuşa bas!', 'think', true); else L.robi.pose('think'); return; }
      i++; L.hit(); KK.audio.sfx('key');
      if (i === t.length) { L.spark(850, 250); if (!L.alive()) { show(); return; } L.say(t.toLocaleLowerCase('tr') + '. Harika!', 'happy'); w++; i = 0; }
      show();
    });
    L.goal = function () { var t = items[w] && items[w][0]; return t ? { key: t[i] === ' ' ? 'SPACE' : t[i] } : null; };
  }

  KK.level(16, { ad: 'Resimli Kelimeler', beceri: 'Kelime yazma', zemin: 'orman', giris: 'Resme bak ve altındaki kelimeyi klavyeyle yaz. Harfleri soldan sağa, sırayla bas.',
    build: function (L) { wordLevel(L, KK.shuffle(KK.words[L.G]).slice(0, L.G === 1 ? 6 : 8), {}); } });

  KK.level(17, { ad: 'Kayıp Harf', beceri: 'Eksik harfi bulma', zemin: 'orman', giris: 'Kelimelerin birer harfi kaybolmuş! Resme bak, eksik harfi bul ve bas.',
    build: function (L) {
      var it = KK.shuffle(KK.words[L.G]).slice(0, L.G === 1 ? 8 : 12), w = 0, m, kb = L.keyboard(), row = L.box('typing', 40, 60, 1350, 380), busy = false; L.total(it.length);
      function show(solved) { var t = it[w][0]; draw(row, it[w][1], t.length, function (j) { return j === m && !solved ? { t: '?', c: 'now' } : { t: t[j], c: j === m ? 'ok' : '' }; }); }
      function next() { m = KK.irand(L.G === 1 ? 0 : 1, it[w][0].length - 1); busy = false; kb.set([]); show(); }
      next();
      L.key(function (k) {
        if (mod(k) || busy) return;
        if (k.indexOf(it[w][0][m]) < 0) { L.miss(row); L.say('Resmin adını sesli söyle. Hangi harf eksik?', 'think', true); if (L.G === 1 || L.errors() % 2 === 0) kb.set(it[w][0][m]); return; }
        busy = true; show(true); L.hit(850, 250); if (!L.alive()) return; L.say(it[w][0].toLocaleLowerCase('tr') + '!', 'happy'); w++; L.later(900, next);
      });
      L.goal = function () { return busy ? null : { key: it[w][0][m] }; };
    } });

  KK.level(18, { ad: 'Boşluk Köprüsü', beceri: 'İki kelime ve boşluk', zemin: 'orman', giris: 'Artık iki kelime birden yazıyoruz! Kelimelerin arasında boşluk tuşuna basmayı unutma.',
    build: function (L) { wordLevel(L, KK.shuffle(KK.phrases[L.G]).slice(0, L.G === 1 ? 3 : 4), {}); } });

  KK.level(19, { ad: 'Yanlışı Sil', beceri: 'Silme tuşu', zemin: 'orman', giris: 'Fırtına kelimeleri bozmuş! Kırmızı harfleri silme tuşuyla sil, sonra doğrusunu yaz.',
    build: function (L) {
      var it = KK.shuffle(KK.words[L.G].filter(function (q) { return q[0].length >= 3 && q[0].length <= 6; })).slice(0, L.G === 1 ? 5 : 7), w = 0, cur, kb = L.keyboard(), row = L.box('typing', 40, 60, 1350, 380); L.total(it.length);
      var note = L.box('goalword', 440, 8, 550, 66);
      function good() { var t = it[w][0], j = 0; while (j < cur.length && cur[j] === t[j]) j++; return j; }
      function want() { return good() < cur.length ? 'BACK' : it[w][0][cur.length]; }
      function next() { var t = it[w][0], cut = L.G === 1 ? 1 : KK.irand(1, 2); cur = t.slice(0, t.length - cut).split(''); for (var j = 0; j < cut; j++) { var c; do c = KK.pick('AEKLMNRSTUOY'.split('')); while (c === t[cur.length]); cur.push(c); } show(); }
      function show(force) { var t = it[w][0], g = good(); note.textContent = 'Doğrusu: ' + t; draw(row, it[w][1], Math.max(t.length, cur.length), function (j) { return j < cur.length ? { t: cur[j], c: j < g ? 'ok' : 'bad' } : { t: '', c: j === cur.length ? 'now' : '' }; }); guide(L, kb, want(), force); }
      next();
      L.key(function (k) {
        if (mod(k)) return; var t = it[w][0], q = want();
        if (k.indexOf('BACK') >= 0) { if (cur.length) { cur.pop(); KK.audio.sfx('swoosh'); if (q !== 'BACK') L.miss(row); } show(); return; }
        if (q === 'BACK') { L.miss(row); show(true); L.say('Önce kırmızı harfi sil. Silme tuşu Enter’ın üstünde.', 'think', true); return; }
        if (k.indexOf(q) < 0) { if (cur.length < t.length && /^[A-ZÇĞİÖŞÜ]$/.test(k[0])) { cur.push(k[0]); } L.miss(row); show(true); return; }
        cur.push(q); KK.audio.sfx('key'); show();
        if (cur.length === t.length) { w++; L.hit(850, 250); if (L.alive()) { L.robi.pose('happy'); next(); } }
      });
      L.goal = function () { return it[w] ? { key: want() } : null; };
    } });

  KK.level(20, { ad: 'Büyük Harfle Başla', beceri: 'Shift tuşu', zemin: 'orman', giris: 'İsimler büyük harfle başlar! Shift tuşunu basılı tut, ilk harfe bas. Sonra Shift’i bırak ve devam et.',
    build: function (L) {
      var it = KK.shuffle(KK.names[L.G]).slice(0, L.G === 1 ? 4 : 5), w = 0, i = 0, kb = L.keyboard(), row = L.box('typing', 40, 60, 1350, 380); L.total(it.reduce(function (a, b) { return a + b[0].length; }, 0));
      function show(force) { var t = it[w][0]; draw(row, it[w][1], t.length, function (j) { return { t: t[j], c: j < i ? 'ok' : j === i ? 'now' : '' }; }); if (i === 0) kb.set(['SHIFT', KK.upper(t[0])]); else guide(L, kb, KK.upper(t[i]), force); }
      show();
      L.key(function (k, m) {
        if (mod(k)) return; var t = it[w][0], q = KK.upper(t[i]);
        if (k.indexOf(q) < 0) { L.miss(row); show(true); return; }
        if (i === 0 && !m.shift) { L.miss(row); L.say('Harf doğru ama küçük oldu! Shift’i basılı tutarken bas.', 'think', true); return; }
        if (i > 0 && m.shift) { L.miss(row); L.say('Şimdi küçük harf lazım. Shift’i bırak!', 'think', true); return; }
        i++; L.hit(); KK.audio.sfx('key'); if (i === t.length) { if (!L.alive()) return; L.spark(850, 250); L.say('Merhaba ' + t + '!', 'wave'); w++; i = 0; } show();
      });
      L.goal = function () { return it[w] ? { key: KK.upper(it[w][0][i]), shift: i === 0 } : null; };
    } });
})();
