// Şiirde Hakikat yazı sayfası.
// 1) Eski sunum bağlantıları (/okul-projeleri/siirde-hakikat/#12, #12.3) sunumun yeni adresine gider.
(function () {
  var h = location.hash;
  if (/^#\d+(\.\d+)?$/.test(h)) location.replace('/okul-projeleri/siirde-hakikat/sunum/' + h);
})();

// 2) Gömülü sunum için tam ekran düğmesi (tarayıcı izin vermiyorsa düğme gizli kalır; "Yeni sekmede aç" her zaman var).
document.addEventListener('DOMContentLoaded', function () {
  var btn = document.querySelector('[data-tam-ekran]');
  var fr = document.getElementById('sunum-cerceve');
  if (!btn || !fr) return;
  var iste = fr.requestFullscreen || fr.webkitRequestFullscreen;
  var izin = document.fullscreenEnabled || document.webkitFullscreenEnabled;
  if (!iste || !izin) return;
  btn.hidden = false;
  btn.addEventListener('click', function () {
    var p = iste.call(fr);
    var odak = function () {
      try { fr.contentWindow.focus(); } catch (e) { /* aynı köken; olmazsa tıklamak yeter */ }
    };
    if (p && p.then) p.then(odak, function () {}); else odak();
  });
});
