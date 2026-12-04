// Yön 3 · Kutu: hoparlör ızgarası sesin gücüyle "nefes alır".
// Her delik merkeze uzaklığıyla gecikmeli olarak seviyeyi alır (zar gibi: ses ortadan dışa yayılır),
// delik büyür ve aydınlanır. Tuşun LED'i ve sayaç hangi sesin çaldığını gösterir.
// Hareket azaltma: ızgara tek düze yanık durur, hareket etmez; LED + sayaç yine çalışır.
(function () {
  var kok = document.querySelector('.y3');
  var cv = kok.querySelector('.izgara__c');
  var ctx = cv.getContext('2d');
  var sayac = kok.querySelector('.sayac');
  var sure = kok.querySelector('.sure');
  var delikler = [];
  var r0 = 3;
  var olcek = 1;
  var gecmis = new Float32Array(48);
  var bas = 0;
  var sakinCizildi = false;

  // İmza işareti: küçük ızgara, ortadaki delik kobalt.
  (function () {
    var g = kok.querySelector('.imza__delik');
    var ns = 'http://www.w3.org/2000/svg';
    var s = 6.4;
    for (var y = -3; y <= 3; y += 1) {
      for (var x = -3; x <= 3; x += 1) {
        var px = 20 + (x + (y % 2 ? 0.5 : 0)) * s;
        var py = 20 + y * s * 0.866;
        if (Math.hypot(px - 20, py - 20) > 15.5) continue;
        var c = document.createElementNS(ns, 'circle');
        c.setAttribute('cx', px.toFixed(2));
        c.setAttribute('cy', py.toFixed(2));
        c.setAttribute('r', '1.9');
        if (x === 0 && y === 0) c.setAttribute('class', 'on');
        g.appendChild(c);
      }
    }
  })();

  function kur() {
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    var w = cv.clientWidth;
    if (!w) return;
    olcek = dpr;
    cv.width = Math.round(w * dpr);
    cv.height = Math.round(w * dpr);
    var R = w / 2;
    var s = Math.max(10, w / 19);
    r0 = s * 0.27;
    delikler = [];
    var n = Math.ceil(R / (s * 0.866));
    var m = Math.ceil(R / s) + 1;
    for (var j = -n; j <= n; j += 1) {
      var y = j * s * 0.866;
      var kay = Math.abs(j) % 2 ? s / 2 : 0;
      for (var i = -m; i <= m; i += 1) {
        var px = i * s + kay;
        var d = Math.hypot(px, y);
        if (d > R - s * 0.75) continue;
        delikler.push({ x: px + R, y: y + R, d: d / R });
      }
    }
    ciz(null);
  }

  function renk(v) {
    // #34373a -> #eef1ff
    var r = Math.round(52 + (238 - 52) * v);
    var g = Math.round(55 + (241 - 55) * v);
    var b = Math.round(58 + (255 - 58) * v);
    return 'rgb(' + r + ',' + g + ',' + b + ')';
  }

  function ciz(seviye) {
    ctx.setTransform(olcek, 0, 0, olcek, 0, 0);
    ctx.clearRect(0, 0, cv.width, cv.height);
    for (var i = 0; i < delikler.length; i += 1) {
      var h = delikler[i];
      var v = 0;
      if (seviye === 'sabit') v = 0.55;
      else if (seviye) {
        var gec = Math.min(gecmis.length - 1, Math.floor(h.d * 16));
        v = gecmis[(bas - gec + gecmis.length) % gecmis.length] * (1 - 0.45 * h.d);
      }
      ctx.fillStyle = renk(Math.min(1, v));
      ctx.beginPath();
      ctx.arc(h.x, h.y, r0 * (1 + 0.85 * v), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function zaman(t) {
    t = Math.max(0, Math.floor(t || 0));
    return String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0');
  }

  window.sesleriBagla(kok, {
    kok: '../',
    onKare: function (f) {
      if (!f) {
        gecmis.fill(0);
        sakinCizildi = false;
        sayac.textContent = '00:00';
        sure.textContent = '';
        ciz(null);
        return;
      }
      sayac.textContent = zaman(f.time);
      sure.textContent = f.duration ? zaman(f.duration) : '';
      if (f.sakin) {
        if (!sakinCizildi) ciz('sabit');
        sakinCizildi = true;
        return;
      }
      sakinCizildi = false;
      bas = (bas + 1) % gecmis.length;
      gecmis[bas] = Math.min(1, f.level * (f.beat ? 1.15 : 1));
      ciz(true);
    }
  });

  kur();
  if (window.ResizeObserver) new ResizeObserver(kur).observe(cv);
  else window.addEventListener('resize', kur);
})();
