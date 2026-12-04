// Yön 1 · Perde: konuşan tasvir perdeye yapışır (keskinleşir), çenesi sesin gücüyle açılır,
// kolu hece başlarında jest yapar, gövdesi çubuğun ucundaki gibi hafifçe sallanır.
// Hareket azaltma: konuşan tasvir keskin ve çenesi sabit aralık açık durur, adı kehribar; başka hareket yok.
(function () {
  var kok = document.querySelector('.y1');
  var parca = {};
  kok.querySelectorAll('.tasvir').forEach(function (b) {
    var q = function (s) {
      var el = b.querySelector(s);
      return el ? { el: el, p: el.getAttribute('data-pivot') } : null;
    };
    parca[b.dataset.avatar] = { govde: q('.t-govde'), cene: q('.t-cene'), kol: q('.t-kol'), kolA: 0, kolH: 0 };
  });

  function dondur(o, a, ek) {
    if (!o) return;
    o.el.setAttribute('transform', (ek || '') + 'rotate(' + a.toFixed(2) + ' ' + o.p + ')');
  }

  function sifirla() {
    Object.keys(parca).forEach(function (id) {
      var p = parca[id];
      p.kolA = 0;
      p.kolH = 0;
      dondur(p.govde, 0);
      dondur(p.cene, 0);
      dondur(p.kol, 0);
    });
  }

  window.sesleriBagla(kok, {
    kok: '../',
    onKare: function (f) {
      sifirla();
      if (!f || !f.id) return;
      var p = parca[f.id];
      if (f.sakin) {
        dondur(p.cene, 12);
        return;
      }
      // Çene: sesin seviyesi (0-24 derece). Kol: hece başında itki alan yaylı salınım.
      dondur(p.cene, 24 * Math.min(1, f.level));
      if (f.beat) p.kolH -= 5.5;
      p.kolH += (-p.kolA) * 0.12;
      p.kolH *= 0.82;
      p.kolA += p.kolH;
      dondur(p.kol, p.kolA);
      // Gövde: çubuk ucunda hafif kalkış ve eğilme.
      var y = -5 * f.level;
      dondur(p.govde, 1.6 * f.level * Math.sin(f.time * 5.3), 'translate(0 ' + y.toFixed(2) + ') ');
    }
  });
})();
