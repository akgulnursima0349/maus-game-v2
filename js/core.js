/* Çekirdek: yardımcılar, kayıt (profiller) ve sahne ölçekleme. Klasik script: file:// ile de açılır. */
(function () {
  'use strict';
  var KK = (window.KK = window.KK || {});

  KK.el = function (tag, attrs) {
    var n = document.createElement(tag); attrs = attrs || {};
    Object.keys(attrs).forEach(function (k) {
      var v = attrs[k];
      if (v == null || v === false) return;
      if (k === 'class') n.className = v;
      else if (k === 'style' && typeof v === 'object') Object.keys(v).forEach(function (s) { n.style.setProperty(s, v[s]); });
      else if (k.slice(0, 2) === 'on') n.addEventListener(k.slice(2), v);
      else n.setAttribute(k, v === true ? '' : v);
    });
    for (var i = 2; i < arguments.length; i++) {
      var c = arguments[i];
      if (c == null) continue;
      n.append(c.nodeType ? c : document.createTextNode(String(c)));
    }
    return n;
  };
  KK.clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  KK.rand = function (a, b) { return a + Math.random() * (b - a); };
  KK.irand = function (a, b) { return Math.floor(KK.rand(a, b + 1)); };
  KK.pick = function (a) { return a[Math.floor(Math.random() * a.length)]; };
  KK.shuffle = function (arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  };
  KK.upper = function (s) { return String(s).toLocaleUpperCase('tr-TR'); };
  KK.flash = function (n, cls, ms) {
    n.classList.remove(cls); void n.offsetWidth; n.classList.add(cls);
    setTimeout(function () { n.classList.remove(cls); }, ms || 600);
  };
  KK.reduced = function () { return !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); };

  /* ---------- kayıt ---------- */
  var KEY = 'klavye-kaptani:v1';
  var defaults = { musicOn: true, muted: false, volume: 0.7, ttsFallback: true, unlockAll: false, teacher: '', profiles: [], currentId: null };
  var data = JSON.parse(JSON.stringify(defaults));
  try {
    var p = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (p) Object.keys(defaults).forEach(function (k) { if (p[k] !== undefined) data[k] = p[k]; });
  } catch (e) { /* kayıt kapalı olabilir, oyun yine çalışır */ }
  var subs = [];
  function save() { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) {} }
  function emit(k) { subs.forEach(function (f) { f(k); }); }

  KK.state = {
    get: function (k) { return data[k]; },
    set: function (k, v) { data[k] = v; save(); emit(k); },
    onChange: function (f) { subs.push(f); }
  };
  function byId(id) { return data.profiles.filter(function (q) { return q.id === id; })[0] || null; }
  KK.profiles = {
    list: function () { return data.profiles.slice(); },
    get: byId,
    current: function () { return byId(data.currentId); },
    select: function (id) { data.currentId = id; save(); emit('profile'); },
    add: function (o) {
      var q = { id: 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), name: o.name, grade: o.grade || 1,
        avatar: o.avatar || 'kedi', cursor: o.cursor || 'mavi', stars: {}, seconds: 0, keys: 0, created: Date.now() };
      data.profiles.push(q); save(); emit('profile'); return q;
    },
    update: function (id, patch) { var q = byId(id); if (q) { Object.assign(q, patch); save(); emit('profile'); } },
    remove: function (id) {
      data.profiles = data.profiles.filter(function (q) { return q.id !== id; });
      if (data.currentId === id) data.currentId = null;
      save(); emit('profile');
    },
    starsOf: function (q) { var t = 0; Object.keys(q.stars).forEach(function (k) { t += q.stars[k]; }); return t; },
    doneOf: function (q) { return Object.keys(q.stars).length; },
    finish: function (n, stars, sec) {
      var q = KK.profiles.current(); if (!q) return;
      q.stars[n] = Math.max(q.stars[n] || 0, stars); q.seconds += Math.round(sec); save(); emit('profile');
    },
    exportJSON: function () { return JSON.stringify({ app: 'klavye-kaptani', v: 1, profiles: data.profiles }, null, 1); },
    importJSON: function (txt) {
      var o = JSON.parse(txt);
      if (!o || o.app !== 'klavye-kaptani' || !Array.isArray(o.profiles)) throw new Error('Bu dosya bir Klavye Kaptanı yedeği değil.');
      o.profiles.forEach(function (raw) {
        if (!raw || typeof raw.name !== 'string') return;
        var stars = {};
        Object.keys(raw.stars || {}).forEach(function (k) { if (+k >= 1 && +k <= 30) stars[+k] = KK.clamp(+raw.stars[k] || 1, 1, 3); });
        var q = { id: String(raw.id || 'p' + Math.random().toString(36).slice(2)), name: raw.name.slice(0, 40), grade: raw.grade === 2 ? 2 : 1,
          avatar: String(raw.avatar || 'kedi'), cursor: String(raw.cursor || 'mavi'), stars: stars, seconds: +raw.seconds || 0, keys: +raw.keys || 0, created: +raw.created || Date.now() };
        data.profiles = data.profiles.filter(function (z) { return z.id !== q.id; }); data.profiles.push(q);
      });
      save(); emit('profile');
    }
  };

  /* ---------- sahne: 1920x1080 tasarlanır, pencereye sığdırılır ---------- */
  var stage = document.getElementById('stage'), scale = 1;
  function fit() { scale = Math.min(innerWidth / 1920, innerHeight / 1080); stage.style.setProperty('--s', scale); }
  addEventListener('resize', fit); fit();
  KK.stage = {
    el: stage,
    at: function (cx, cy) { var r = stage.getBoundingClientRect(); return { x: (cx - r.left) / scale, y: (cy - r.top) / scale }; },
    in: function (node, cx, cy) { var r = node.getBoundingClientRect(); return { x: (cx - r.left) / scale, y: (cy - r.top) / scale }; }
  };

  /* ---------- klavye olayını Türkçe tuşa çevirme ----------
   * Bilgisayar İngilizce düzende olsa bile Türkçe Q klavyedeki fiziksel yer (e.code) kabul edilir. */
  var CODE = { KeyI: 'I', Quote: 'İ', BracketLeft: 'Ğ', BracketRight: 'Ü', Semicolon: 'Ş', Comma: 'Ö', Period: 'Ç',
    Space: 'SPACE', Enter: 'ENTER', NumpadEnter: 'ENTER', Backspace: 'BACK', ArrowLeft: 'LEFT', ArrowRight: 'RIGHT', ArrowUp: 'UP', ArrowDown: 'DOWN',
    ShiftLeft: 'SHIFT', ShiftRight: 'SHIFT', ControlLeft: 'CTRL', ControlRight: 'CTRL' };
  'QWERTYUOPASDFGHJKLZXCVBNM'.split('').forEach(function (c) { CODE['Key' + c] = c; });
  for (var d = 0; d < 10; d++) { CODE['Digit' + d] = String(d); CODE['Numpad' + d] = String(d); }
  KK.keysOf = function (e) {
    var out = [], k = CODE[e.code]; 
    if (e.key && e.key.length === 1 && e.key !== ' ') out.push(KK.upper(e.key));
    if (k && out.indexOf(k) < 0) out.push(k);
    if (!k) { var alt = { Enter: 'ENTER', Backspace: 'BACK', ' ': 'SPACE', Shift: 'SHIFT', Control: 'CTRL', ArrowLeft: 'LEFT', ArrowRight: 'RIGHT', ArrowUp: 'UP', ArrowDown: 'DOWN' }[e.key]; if (alt) out.push(alt); }
    return out;
  };
})();
