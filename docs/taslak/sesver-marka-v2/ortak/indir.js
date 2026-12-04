// İndirme düğmesi: sitedeki DownloadCta (src/sesver-site/SesVerSite.jsx) ile aynı sistem algılama.
// Sistem kesin biliniyorsa doğrudan o dosya ("Windows için indir" / "Mac için indir"),
// bilinmiyorsa (telefon, tablet, Linux) "Ücretsiz indir" -> #kur (sitede kurulum bölümü; taslakta yok).
(function () {
  var WIN_EXE = 'https://github.com/hamarat52/sesver/releases/latest/download/SesVer-Kurulum-Windows.exe';
  var MAC_DMG = 'https://github.com/hamarat52/sesver/releases/latest/download/SesVer-macOS.dmg';
  function detectOs() {
    var ua = navigator.userAgent || '';
    var uad = navigator.userAgentData;
    var platform = (uad && uad.platform) || navigator.platform || '';
    var touchMac = /Mac/i.test(platform) && navigator.maxTouchPoints > 1;
    if ((uad && uad.mobile) || /Android|iPhone|iPad|iPod|Mobi/i.test(ua) || touchMac) return 'other';
    if (/Win/i.test(platform) || /Windows NT/i.test(ua)) return 'win';
    if (/Mac/i.test(platform) || /Macintosh/i.test(ua)) return 'mac';
    return 'other';
  }
  var DOWNLOADS = { win: { href: WIN_EXE, label: 'Windows için indir' }, mac: { href: MAC_DMG, label: 'Mac için indir' } };
  var os = detectOs();
  document.querySelectorAll('[data-indir]').forEach(function (a) {
    var m = DOWNLOADS[os];
    a.dataset.os = os;
    a.href = m ? m.href : '#kur';
    a.querySelector('[data-indir-metin]').textContent = m ? m.label : 'Ücretsiz indir';
  });
})();
