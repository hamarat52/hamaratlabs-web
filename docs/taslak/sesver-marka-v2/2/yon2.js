// Yön 2 · Tarif: o an söylenen kelime sahnede büyük durur, ağırlığı sesin gücünü izler (300 -> 780).
// Altında cümlenin tamamı: söylenen kelimeler mürekkep, sıradaki soluk.
// Hareket azaltma: büyük kelime yok, cümle tek parça siyah durur; çalan tarif kalın + mercan durdur işaretiyle belli.
(function () {
  var kok = document.querySelector('.y2');
  var sahne = kok.querySelector('.sahne');
  var soz = kok.querySelector('.soz__k');
  var cumle = kok.querySelector('.cumle');
  var sonKelime = -1;
  var sonId = null;
  var cumleSpan = [];
  var olcer = document.createElement('canvas').getContext('2d');

  function cumleKur(kelimeler) {
    cumle.textContent = '';
    cumleSpan = kelimeler.map(function (w, i) {
      var s = document.createElement('span');
      s.textContent = w.k;
      cumle.appendChild(s);
      if (i < kelimeler.length - 1) cumle.appendChild(document.createTextNode(' '));
      return s;
    });
  }

  // Kelimeyi sahne genişliğine sığdır: en kalın hâlinde (780) bile taşmasın.
  function sigdir(k) {
    var en = sahne.clientWidth;
    var tavan = window.innerWidth < 900 ? 96 : 184;
    olcer.font = '780 100px "Host Grotesk"';
    var w100 = olcer.measureText(k).width || 1;
    return Math.max(28, Math.min(tavan, Math.floor((en * 0.97 * 100) / w100)));
  }

  window.sesleriBagla(kok, {
    kok: '../',
    onKare: function (f) {
      if (!f) {
        sonKelime = -1;
        sonId = null;
        soz.textContent = '';
        cumleSpan.forEach(function (s) { s.className = ''; });
        return;
      }
      if (f.id !== sonId) {
        sonId = f.id;
        cumleKur(f.kelimeler);
        sonKelime = -1;
      }
      if (f.sakin) {
        // Hareket yok: cümle bütün, siyah; büyük kelime gösterilmez.
        soz.textContent = '';
        cumleSpan.forEach(function (s) { s.className = 'soylendi'; });
        return;
      }
      if (f.kelime !== sonKelime) {
        sonKelime = f.kelime;
        var k = f.kelimeler[f.kelime].k;
        soz.textContent = k;
        soz.style.fontSize = sigdir(k) + 'px';
        cumleSpan.forEach(function (s, i) { s.className = i < f.kelime ? 'soylendi' : i === f.kelime ? 'simdi' : ''; });
      }
      soz.style.fontWeight = String(Math.round(300 + Math.min(1, f.level) * 480));
    }
  });
})();
