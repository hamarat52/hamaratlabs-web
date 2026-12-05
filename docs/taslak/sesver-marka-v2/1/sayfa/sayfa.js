// Perde bütün sayfa: tek ses motoru (aynı anda tek ses, sayfanın her yerinde), üç ses motifi.
//  - İlk ekran: tasvirler (yon1.js PerdeTasvir).
//  - #nasil: söylenen kelime perdeye yapışır (keskinleşir); sıradakiler uzak gölge. Dinlenmede metin düz okunur.
//  - #klon: konuşan büstün çenesi sesin gücüyle açılır.
// Hareket azaltma: kelimeler hep keskin, çene sabit aralık açık; çalan düğme basılı ve kehribar.
(function () {
  var kok = document.querySelector('.sayfa');
  var y1 = document.querySelector('.y1');
  var heroIds = window.SESVER_SESLER.map(function (s) { return s.id; });
  var perde = window.PerdeTasvir(y1);

  // #nasil kelimeleri (motorun böldüğü gibi boşlukla).
  var cumleEl = document.querySelector('[data-cumle]');
  var levha = document.querySelector('[data-levha]');
  var kelimeler = cumleEl.textContent.trim().split(/\s+/);
  cumleEl.textContent = '';
  var spans = kelimeler.map(function (k, i) {
    var s = document.createElement('span');
    s.textContent = k;
    cumleEl.appendChild(s);
    if (i < kelimeler.length - 1) cumleEl.appendChild(document.createTextNode(' '));
    return s;
  });
  var sonKelime = -2;

  function nasil(f) {
    var aktif = f && f.id && f.id.indexOf('ornek-') === 0;
    levha.dataset.okuyor = aktif && !f.sakin ? '1' : '';
    if (!aktif || f.sakin) {
      if (sonKelime !== -2) spans.forEach(function (s) { s.className = ''; });
      sonKelime = -2;
      return;
    }
    if (f.kelime === sonKelime) return;
    sonKelime = f.kelime;
    spans.forEach(function (s, i) { s.className = i < f.kelime ? 'soylendi' : i === f.kelime ? 'simdi' : ''; });
  }

  // #klon büstleri.
  var bustler = {};
  document.querySelectorAll('.bust').forEach(function (b) {
    var c = b.querySelector('.t-cene');
    bustler[b.dataset.avatar] = { el: c, p: c.getAttribute('data-pivot') };
  });
  function klon(f) {
    Object.keys(bustler).forEach(function (id) {
      var o = bustler[id];
      var a = f && f.id === id ? (f.sakin ? 12 : 26 * Math.min(1, f.level)) : 0;
      o.el.setAttribute('transform', 'rotate(' + a.toFixed(2) + ' ' + o.p + ')');
    });
  }

  window.sesleriBagla(kok, {
    kok: '../../',
    onKare: function (f) {
      perde(f);
      nasil(f);
      klon(f);
    },
    onDurum: function (aktif, calan) {
      // İlk ekranın CSS'i (ad vurgusu, ipucu) .y1 üzerindeki durumu okur.
      y1.dataset.aktif = heroIds.indexOf(aktif) >= 0 ? aktif : '';
      y1.dataset.konusan = heroIds.indexOf(calan) >= 0 ? calan : '';
    }
  });

  // İndirme: algılanan sistemin düğmesi önde (indir.js'in kararı).
  var ilk = document.querySelector('[data-indir]');
  kok.dataset.os = (ilk && ilk.dataset.os) || 'other';

  // Tanıtım videosu: src ve play() aynı tıklamada (iOS); oynayınca odak videoya geçer.
  var cerceve = document.querySelector('[data-video]');
  var video = cerceve.querySelector('video');
  cerceve.querySelector('.cerceve__oynat').addEventListener('click', function () {
    if (!video.getAttribute('src')) video.src = '../../video/sesver-tanitim-1.4.0.mp4';
    video.controls = true;
    video.play().catch(function () {});
    cerceve.classList.add('basladi');
    video.focus({ preventScroll: true });
  });
})();
