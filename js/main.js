(function () {
  'use strict';
  var KK = window.KK, q = new URLSearchParams(location.search), s = q.get('ekran'), n = +q.get('bolum');
  /* deneme kısayolları: ?bolum=7  ?bolum=7&sinif=2  ?ekran=map */
  if (n >= 1 && n <= 30) {
    if (!KK.profiles.current()) KK.profiles.select(KK.profiles.add({ name: 'Misafir', grade: q.get('sinif') === '2' ? 2 : 1 }).id);
    KK.go('level', { n: n });
  } else KK.go(/^(home|players|new|map|teacher|cert)$/.test(s) ? s : 'home');
})();
