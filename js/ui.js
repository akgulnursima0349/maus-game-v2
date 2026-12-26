/* Ortak arayüz: Robi, ekran klavyesi, düğmeler, parıltılar ve ekran geçişleri. */
(function () {
  'use strict';
  var KK = window.KK, el = KK.el;
  var fx = document.getElementById('fx'), host = document.getElementById('screen');

  /* ---------- ikonlu düğmeler ---------- */
  var IC = {
    home: '<path d="M12 34L32 15l20 19M19 30v20h26V30"/>', back: '<path d="M38 14L20 32l18 18"/>', next: '<path d="M26 14l18 18-18 18"/>',
    replay: '<path d="M48 32a16 16 0 1 1-6-12M44 10v12H32"/>', map: '<path d="M12 18l13-5 14 6 13-5v32l-13 5-14-6-13 5zM25 13v32M39 19v32"/>',
    full: '<path d="M14 25V14h11M39 14h11v11M50 39v11H39M25 50H14V39"/>', on: '<path d="M12 26h9l12-10v32L21 38h-9zM42 24q6 8 0 16M48 18q11 14 0 28"/>',
    off: '<path d="M12 26h9l12-10v32L21 38h-9zM42 26l12 12M54 26L42 38"/>', plus: '<path d="M32 14v36M14 32h36"/>', print: '<path d="M20 24V12h24v12M20 42h-8V24h40v18h-8M20 36h24v16H20z"/>',
    save: '<path d="M32 12v26M21 28l11 11 11-11M14 50h36"/>', gear: '<circle cx="32" cy="32" r="8"/><path d="M32 12v8M32 44v8M12 32h8M44 32h8M18 18l6 6M40 40l6 6M46 18l-6 6M24 40l-6 6"/>', play: '<path d="M23 14l26 18-26 18z" fill="#fff"/>'
  };
  KK.icon = function (n) { var s = el('span', { class: 'ico', 'aria-hidden': 'true' }); s.innerHTML = '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round">' + IC[n] + '</svg>'; return s; };
  KK.btn = function (icon, label, cls, fn) {
    var b = el('button', { type: 'button', class: 'btn ' + (cls || ''), 'aria-label': label }, icon ? KK.icon(icon) : null, /round/.test(cls) ? null : el('span', null, label));
    b.addEventListener('click', function (e) { KK.audio.unlock(); KK.audio.sfx('click'); b.blur(); fn(e); });
    return b;
  };

  /* ---------- parıltı ve konfeti ---------- */
  var COL = ['#ffd035', '#ff8fb8', '#7fd0f8', '#9be37a', '#b79bff', '#ff9f3d'];
  KK.burst = function (x, y, n, sp) {
    if (KK.reduced()) return;
    for (var i = 0; i < (n || 10); i++) (function (i) {
      var s = el('i', { class: 'spark', style: { left: x + 'px', top: y + 'px', background: COL[i % 6] } }); fx.append(s);
      var a = i / (n || 10) * 6.28 + Math.random() * .5, r = (sp || 110) * KK.rand(.6, 1.2);
      s.animate([{ transform: 'translate(-50%,-50%) scale(1)' }, { transform: 'translate(' + Math.cos(a) * r + 'px,' + (Math.sin(a) * r + 30) + 'px) scale(0)' }], { duration: KK.rand(450, 800), easing: 'cubic-bezier(.2,.7,.3,1)' }).onfinish = function () { s.remove(); };
    })(i);
  };
  KK.confetti = function (n) {
    if (KK.reduced()) return;
    for (var i = 0; i < (n || 60); i++) (function (i) {
      var s = el('i', { class: 'conf', style: { left: KK.rand(0, 1920) + 'px', background: COL[i % 6], width: KK.rand(12, 24) + 'px', height: KK.rand(16, 34) + 'px' } }); fx.append(s);
      s.animate([{ transform: 'translateY(-60px) rotate(0)' }, { transform: 'translate(' + KK.rand(-200, 200) + 'px,1160px) rotate(' + KK.rand(-900, 900) + 'deg)' }], { duration: KK.rand(1900, 3800), delay: KK.rand(0, 700), easing: 'cubic-bezier(.3,.2,.7,1)', fill: 'backwards' }).onfinish = function () { s.remove(); };
    })(i);
  };

  /* ---------- Robi ---------- */
  var POSE = { idle: 'idle', talk: 'talk_open', happy: 'happy', think: 'think', wave: 'wave', cheer: 'cheer' };
  Object.keys(POSE).forEach(function (k) { new Image().src = 'assets/img/robi/' + POSE[k] + '.webp'; });
  KK.robi = function (parent) {
    var img = el('img', { alt: 'Robi', draggable: 'false', src: 'assets/img/robi/idle.webp' });
    var bubble = el('div', { class: 'bubble', role: 'status' }), box = el('button', { type: 'button', class: 'robi', 'aria-label': 'Robi tekrar söylesin' }, img);
    parent.append(bubble, box);
    var tok = 0, tm = 0, last = '', R;
    function set(p) { img.src = 'assets/img/robi/' + POSE[p] + '.webp'; }
    function stop() { clearInterval(tm); box.classList.remove('talking'); }
    R = {
      box: box, bubble: bubble,
      say: function (text, pose, quiet) {
        var my = ++tok; last = text; stop();
        bubble.textContent = text; bubble.classList.toggle('long', text.length > 95); KK.flash(bubble, 'pop', 350);
        if (pose) { set(pose); KK.flash(box, 'hop', 600); }
        else { var o = false; box.classList.add('talking'); tm = setInterval(function () { o = !o; set(o ? 'talk' : 'idle'); }, 170); }
        var d = quiet ? new Promise(function (r) { setTimeout(r, 1400); }) : KK.audio.speak(text).done;
        return d.then(function () { if (my === tok) { stop(); set('idle'); } });
      },
      pose: function (p, ms) { var my = ++tok; stop(); set(p); KK.flash(box, 'hop', 600); setTimeout(function () { if (my === tok) set('idle'); }, ms || 1200); },
      stop: function () { tok++; stop(); KK.audio.stopVoice(); }
    };
    box.addEventListener('click', function () { box.blur(); KK.audio.sfx('pop'); if (last) R.say(last); });
    return R;
  };

  /* ---------- Türkçe Q ekran klavyesi ---------- */
  var U = 80, ROWS = [
    [['"', 1], ['1', 1], ['2', 1], ['3', 1], ['4', 1], ['5', 1], ['6', 1], ['7', 1], ['8', 1], ['9', 1], ['0', 1], ['*', 1], ['-', 1], ['BACK', 2]],
    [['Tab', 1.5]].concat('QWERTYUIOPĞÜ'.split('').map(function (c) { return [c, 1]; })),
    [['Caps', 1.75]].concat('ASDFGHJKLŞİ'.split('').map(function (c) { return [c, 1]; }), [[',', 1]]),
    [['SHIFT', 1.25], ['<', 1]].concat('ZXCVBNMÖÇ'.split('').map(function (c) { return [c, 1]; }), [['.', 1], ['SHIFT', 2.75]]),
    [['CTRL', 1.5], ['Fn', 1], ['Alt', 1], ['SPACE', 5.5], ['Alt Gr', 1.25], ['LEFT', 1.1875], ['UP', 1.1875], ['DOWN', 1.1875], ['RIGHT', 1.1875]]
  ];
  KK.keyLabel = { BACK: '⟵ Sil', ENTER: 'Enter', SPACE: 'Boşluk', SHIFT: 'Shift', CTRL: 'Ctrl', LEFT: '←', RIGHT: '→', UP: '↑', DOWN: '↓' };
  var ZONE = {}; [['1QAZ"<', 'z1'], ['2WSX', 'z2'], ['3EDC', 'z3'], ['45RTFGVB', 'z4'], ['67YUHJNM', 'z5'], ['8IKÖ', 'z3'], ['9OLÇ', 'z2'], ['0PŞĞİÜ.,*-', 'z1']].forEach(function (z) { z[0].split('').forEach(function (c) { ZONE[c] = z[1]; }); });
  var LIVE = /^([A-ZÇĞİÖŞÜ0-9]|BACK|ENTER|SPACE|SHIFT|CTRL|LEFT|RIGHT|UP|DOWN)$/;
  KK.keyboard = function (o) {
    o = o || {};
    var root = el('div', { class: 'kbd' }), map = {};
    function add(k, x, y, w, h) {
      var live = LIVE.test(k), b = el(live ? 'button' : 'div', { type: live ? 'button' : null, tabindex: live ? '-1' : null, class: 'key ' + (live ? (ZONE[k] || 'zs') : 'dead') + (k.length > 1 ? ' word' : ''), 'data-k': k,
        style: { left: x * U + 'px', top: y * U + 'px', width: (w * U - 8) + 'px', height: (h * U - 10) + 'px' } }, el('span', null, KK.keyLabel[k] || k));
      root.append(b); (map[k] = map[k] || []).push(b);
      if (live) {
        b.addEventListener('pointerdown', function (e) { if (e.button) return; e.preventDefault(); if (o.onDown) o.onDown(k); });
        ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (t) { b.addEventListener(t, function () { if (o.onUp) o.onUp(k); }); });
      }
    }
    ROWS.forEach(function (row, y) { var x = 0; row.forEach(function (k) { add(k[0], x, y, k[1], 1); x += k[1]; }); });
    add('ENTER', 13.75, 1, 1.25, 2);
    var glow = [];
    return {
      root: root, W: 15 * U, H: 5 * U, get: function (k) { return map[k] && map[k][0]; },
      press: function (k) { (map[k] || []).forEach(function (b) { KK.flash(b, 'down', 160); }); },
      glow: function (ks) { glow.forEach(function (b) { b.classList.remove('glow'); }); glow = []; [].concat(ks || []).forEach(function (k) { (map[k] || []).forEach(function (b) { b.classList.add('glow'); glow.push(b); }); }); },
      mark: function (k, cls, on) { (map[k] || []).forEach(function (b) { b.classList.toggle(cls, on !== false); }); }
    };
  };
  KK.cap = function (k, cls) { return el('div', { class: 'cap ' + (ZONE[k] || 'zs') + (k.length > 1 && !/LEFT|RIGHT|UP|DOWN/.test(k) ? ' word' : '') + ' ' + (cls || '') }, el('span', null, KK.keyLabel[k] || k)); };

  /* ---------- ekran geçişi ---------- */
  var reg = {}, cur = null, busy = false, queued = null;
  KK.screen = function (name, make) { reg[name] = make; };
  KK.current = function () { return cur && cur.name; };
  KK.go = function (name, opts) {
    if (busy) { queued = [name, opts]; return; }
    busy = true; KK.audio.stopVoice();
    var old = cur;
    if (old) { old.root.classList.remove('show'); if (old.inst.unmount) old.inst.unmount(); }
    setTimeout(function () {
      if (old) old.root.remove();
      fx.textContent = '';
      var root = el('section', { class: 'screen s-' + name });
      var inst = reg[name]() || {};
      cur = { name: name, root: root, inst: inst }; host.append(root);
      inst.mount(root, opts || {});
      void root.offsetWidth; root.classList.add('show');
      busy = false;
      if (inst.start) inst.start();
      if (queued) { var q = queued; queued = null; KK.go(q[0], q[1]); }
    }, old ? 260 : 0);
  };
  KK.setBg = function (root, id) { root.append(el('img', { class: 'bg', src: KK.bg(id), alt: '', draggable: 'false' })); };

  /* sağ üstteki sabit düğmeler */
  var hud = document.getElementById('hud');
  var fs = KK.btn('full', 'Tam ekran', 'round sm', function () { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(function () {}); });
  fs.hidden = !document.documentElement.requestFullscreen;
  var snd = KK.btn('on', 'Sesi aç veya kapat', 'round sm yellow', function () { KK.state.set('muted', !KK.state.get('muted')); if (KK.state.get('muted')) KK.audio.stopVoice(); paint(); });
  function paint() { snd.replaceChild(KK.icon(KK.state.get('muted') ? 'off' : 'on'), snd.firstChild); }
  paint(); hud.append(fs, snd);

  document.addEventListener('contextmenu', function (e) { if (!e.target.closest || !e.target.closest('input')) e.preventDefault(); });
  document.addEventListener('dragstart', function (e) { e.preventDefault(); });
  document.addEventListener('visibilitychange', function () { if (document.hidden) KK.audio.stopVoice(); });
})();
