// Perde: konuşan tasvir perdeye yapışır (keskinleşir), çenesi sesin gücüyle açılır,
// kolu hece başlarında jest yapar, gövdesi çubuğun ucundaki gibi hafifçe kalkıp eğilir.
// Tasarlanan ses: ham deriden oyulmuş tasvir; konuşurken boya aşağıdan yukarı işler (kaydın ilerleyişi kadar).
// Hareket azaltma: konuşan tasvir keskin, çenesi sabit aralık açık, tasarlanan ses tam boyalı, adı kehribar; hareket yok.
// window.PerdeTasvir(kok) kare işleyicisini döndürür; bütün sayfa taslağı (1/sayfa/) bunu kendi motoruna bağlar.
(function () {
  window.PerdeTasvir = function (kok) {
    var parca = {};
    var boyaPerde = document.querySelector('.boya-perde');
    kok.querySelectorAll('.tasvir').forEach(function (b) {
      var q = function (s) {
        var el = b.querySelector(s);
        return el ? { el: el, p: el.getAttribute('data-pivot') } : null;
      };
      parca[b.dataset.avatar] = { govde: q('.t-govde'), cene: q('.t-cene'), kol: q('.t-kol'), kolA: 0, kolH: 0 };
      // Kol sınırı (derece): çizim dönerken kendi kutusundan taşmasın (data-sinir="alt üst").
      var kolEl = b.querySelector('.t-kol');
      var sinir = ((kolEl && kolEl.getAttribute('data-sinir')) || '-9 4').split(' ').map(Number);
      parca[b.dataset.avatar].sinir = sinir;
    });
    var sonId = null;

    function dondur(o, a, ek) {
      if (!o) return;
      o.el.setAttribute('transform', (ek || '') + 'rotate(' + a.toFixed(2) + ' ' + o.p + ')');
    }

    function sifirla(p) {
      p.kolA = 0;
      p.kolH = 0;
      dondur(p.govde, 0);
      dondur(p.cene, 0);
      dondur(p.kol, 0);
    }

    function boya(oran) {
      if (boyaPerde) boyaPerde.setAttribute('y', (300 - 300 * oran).toFixed(1));
    }

    return function onKare(f) {
      var id = f && parca[f.id] ? f.id : null;
      if (id !== sonId) {
        if (sonId) sifirla(parca[sonId]);
        if (sonId === 'tasarim') boya(0);
        sonId = id;
      }
      if (!id) return;
      var p = parca[id];
      if (id === 'tasarim') boya(f.sakin ? 1 : Math.min(1, 0.12 + f.progress * 1.05));
      if (f.sakin) {
        sifirla(p);
        dondur(p.cene, 12);
        return;
      }
      // Çene: sesin seviyesi (0-24 derece). Kol: hece başında itki alan yaylı salınım.
      dondur(p.cene, 24 * Math.min(1, f.level));
      if (f.beat) p.kolH -= 4.5;
      p.kolH += -p.kolA * 0.12;
      p.kolH *= 0.82;
      p.kolA += p.kolH;
      dondur(p.kol, Math.max(p.sinir[0], Math.min(p.sinir[1], p.kolA)));
      // Gövde: çubuk ucunda hafif kalkış ve eğilme (kutudan taşmayacak kadar küçük).
      var y = -3 * f.level;
      dondur(p.govde, 0.7 * f.level * Math.sin(f.time * 5.3), 'translate(0 ' + y.toFixed(2) + ') ');
    };
  };

  if (!window.PERDE_SAYFA) {
    var kok = document.querySelector('.y1');
    window.sesleriBagla(kok, { kok: '../', liste: window.SESVER_SESLER, onKare: window.PerdeTasvir(kok) });
  }
})();
