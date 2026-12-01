/* Yön 3 · Ürün — dil, sahne akışı, onay kartları, sekmeler, kopyala, konsol. Tüm sayfalarda ortak. */
(function () {
  'use strict';
  var root = document.documentElement;
  root.classList.add('js');
  function $$(s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); }

  /* Doküman menüsü mobilde kapalı başlar */
  if (window.matchMedia('(max-width: 1100px)').matches) $$('.side-in[open]').forEach(function (d) { d.open = false; });

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function setLang(lang) {
    root.lang = lang;
    $$('[data-en],[data-en-html]').forEach(function (el) {
      if (el.dataset.tr === undefined) el.dataset.tr = el.innerHTML;
      el.innerHTML = lang === 'en' ? (el.dataset.enHtml !== undefined ? el.dataset.enHtml : esc(el.dataset.en)) : el.dataset.tr;
    });
    $$('[data-en-label]').forEach(function (el) {
      if (el.dataset.trLabel === undefined) el.dataset.trLabel = el.getAttribute('aria-label') || '';
      el.setAttribute('aria-label', lang === 'en' ? el.dataset.enLabel : el.dataset.trLabel);
    });
    $$('.lang button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.lang === lang)); });
    try { localStorage.setItem('kt-lang', lang); } catch (e) {}
    document.dispatchEvent(new CustomEvent('kt:lang', { detail: lang }));
  }
  $$('.lang button').forEach(function (b) { b.addEventListener('click', function () { setLang(b.dataset.lang); }); });
  var q = new URLSearchParams(location.search).get('lang'), saved = null;
  try { saved = localStorage.getItem('kt-lang'); } catch (e) {}
  if ((q || saved) === 'en') setLang('en');
  var en = function () { return root.lang === 'en'; };

  /* Sahne: [data-seq] öğeleri sırayla görünür (hero demosu #demo kendi senaryosunu oynatır) */
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  $$('.stage').forEach(function (stage) {
    if (stage.querySelector('#demo')) return;
    var seq = $$('[data-seq]', stage);
    if (!seq.length || reduce) { stage.classList.add('played'); return; }
    seq.forEach(function (el, i) { setTimeout(function () { el.classList.add('shown'); }, 500 + i * 420); });
    setTimeout(function () { stage.classList.add('played'); }, 500 + seq.length * 420 + 700);
  });

  /* Onay kartları: [data-approve] → hedef çağrı satırı data-target */
  $$('[data-approve]').forEach(function (card) {
    var res = card.querySelector('.ap-result');
    var row = card.dataset.target ? document.querySelector(card.dataset.target) : null;
    var pill = row && row.querySelector('.pill');
    var bas = card.querySelector('.ap-top b');
    function finish(ok) {
      card.classList.add('done');
      res.textContent = ok ? (en() ? 'Approved. The test refund ran in the test environment.' : 'Onaylandı. Test iadesi test ortamında çalıştı.')
                           : (en() ? 'Cancelled. No call was made.' : 'Vazgeçildi. Çağrı yapılmadı.');
      if (bas) { if (bas.dataset.ilk === undefined) bas.dataset.ilk = bas.innerHTML; bas.textContent = ok ? (en() ? 'Approved' : 'Onaylandı') : (en() ? 'Cancelled' : 'Vazgeçildi'); }
      if (row) { row.classList.remove('wait'); row.classList.add(ok ? 'ok' : 'no'); }
      if (pill) { if (pill.dataset.ilk === undefined) pill.dataset.ilk = pill.innerHTML; pill.textContent = ok ? (en() ? 'Approved' : 'Onaylandı') : (en() ? 'Cancelled' : 'Vazgeçildi'); }
    }
    card.ktSifirla = function () {
      card.classList.remove('done'); res.textContent = '';
      if (bas && bas.dataset.ilk !== undefined) { bas.innerHTML = bas.dataset.ilk; delete bas.dataset.ilk; }
      if (pill && pill.dataset.ilk !== undefined) { pill.innerHTML = pill.dataset.ilk; delete pill.dataset.ilk; }
      if (row) row.classList.remove('ok', 'no', 'wait');
    };
    var y = card.querySelector('.ap-yes'), n = card.querySelector('.ap-no');
    if (y) y.addEventListener('click', function () { finish(true); });
    if (n) n.addEventListener('click', function () { finish(false); });
  });

  /* ---- Hero demosu (urun/index): boş sohbet → mesaj yazılır → imleç gönderir → araçlar tek tek ✓ →
     token sonrası ödeme önizlemesi → iade onay bekler → imleç Onayla'ya basar → kısa bekleme, baştan.
     Ekrana girince başlar, ekrandan çıkınca durur; reduced motion: son durum. Kullanıcı karta kendisi basarsa demo durur.
     Durdurma (Ek 6, WCAG 2.2.2): sağ üstteki düğme oynarken "Duraklat" (döngü kaldığı yerde donar, kendiliğinden
     yeniden başlamaz), duraklatılınca "Oynat" (kaldığı yerden sürer), kullanıcı karta bastıysa "Tekrar oynat". */
  var sc = document.getElementById('demo');
  if (sc) (function () {
    var stage = sc.closest('.stage');
    var chat = sc.querySelector('.chat'), comp = sc.querySelector('.composer'), girdi = comp.querySelector('.girdi'), gonder = comp.querySelector('.gonder');
    var hos = sc.querySelector('.hosgeldin'), pvBos = sc.querySelector('.pv-bos'), imlec = sc.querySelector('.imlec');
    var card = sc.querySelector('.approve'), yes = card.querySelector('.ap-yes'), no = card.querySelector('.ap-no');
    var dugme = stage.querySelector('.demo-tekrar');
    var KTO = window.KTO, z = KTO.zamanlayici(), durum = KTO.oynatDurum;
    function D(k) { return sc.querySelector('[data-d="' + k + '"]'); }
    var gorunur = false, oynuyor = false, durdu = false, duraklatildi = false;
    function sonra(ms, fn) { z.sonra(ms, fn); }
    function temizle() { z.temizle(); duraklatildi = false; sc.classList.remove('duraklatildi'); }
    function goster(el) { el.classList.add('var'); void el.offsetWidth; el.classList.add('gor'); }
    function gizle(el) { el.classList.remove('var', 'gor'); }
    function imlecGit(el, fx, fy) {
      var s = sc.getBoundingClientRect(), r = el.getBoundingClientRect();
      imlec.style.setProperty('--x', (r.left - s.left + r.width * (fx == null ? .5 : fx) - 5) + 'px');
      imlec.style.setProperty('--y', (r.top - s.top + r.height * (fy == null ? .55 : fy) - 3) + 'px');
    }
    function tik(el) {
      imlec.classList.remove('tik'); void imlec.offsetWidth; imlec.classList.add('tik');
      if (el) { el.classList.add('bas'); sonra(160, function () { el.classList.remove('bas'); }); }
    }
    function yukari() {
      chat.classList.add('bos');
      comp.style.setProperty('--yukari', '0px');
      var hedef = hos.offsetTop + hos.offsetHeight + 22;
      comp.style.setProperty('--yukari', Math.min(0, hedef - comp.offsetTop) + 'px');
    }
    function sifirla() {
      temizle();
      sc.classList.remove('cikis');
      $$('.d-adim', sc).forEach(gizle);
      $$('.call', sc).forEach(function (c) { c.classList.remove('calisiyor', 'ok', 'wait', 'no'); });
      if (card.ktSifirla) card.ktSifirla();
      pvBos.classList.remove('git', 'yok');
      girdi.textContent = ''; comp.classList.remove('yaziyor', 'dolu', 'odak');
      chat.classList.remove('cikiyor');
      comp.style.transition = 'none'; yukari(); void comp.offsetWidth; comp.style.transition = '';
      imlec.classList.remove('gor', 'tik'); imlec.hidden = true;
      imlecGit(comp, .82, 1.6);
    }
    function sonDurum() {
      temizle();
      chat.classList.remove('bos', 'cikiyor');
      $$('.d-adim', sc).forEach(function (el) { el.classList.add('var', 'gor'); });
      $$('.call', sc).forEach(function (c) { c.classList.remove('calisiyor', 'wait'); c.classList.add('ok'); });
      pvBos.classList.add('yok');
      girdi.textContent = ''; comp.classList.remove('yaziyor', 'dolu', 'odak');
      yes.click();
    }
    function cagri(el, sure, sonu) {
      goster(el); el.classList.add('calisiyor');
      sonra(sure, function () { el.classList.remove('calisiyor'); sonu(); });
    }
    function oyna() {
      oynuyor = true; sifirla(); durum(dugme, 'duraklat');
      var metin = D('mesaj').textContent.trim(), t = 400;
      sonra(t, function () { imlec.hidden = false; void imlec.offsetWidth; imlec.classList.add('gor'); imlecGit(comp, .45, .5); });
      t += 520;
      sonra(t, function () { tik(); comp.classList.add('odak', 'yaziyor'); });
      var hiz = 26;
      for (var i = 1; i <= metin.length; i++) (function (k) { sonra(t + 150 + k * hiz, function () { girdi.textContent = metin.slice(0, k); }); })(i);
      t += 150 + metin.length * hiz + 260;
      sonra(t, function () { comp.classList.remove('yaziyor'); comp.classList.add('dolu'); imlecGit(gonder); });
      t += 460;
      sonra(t, function () { tik(gonder); });
      t += 180;
      sonra(t, function () {
        girdi.textContent = ''; comp.classList.remove('dolu', 'odak');
        chat.classList.add('cikiyor');
        imlecGit(comp, .8, 2.4);
      });
      t += 200;
      sonra(t, function () { chat.classList.remove('bos', 'cikiyor'); goster(D('mesaj')); });
      t += 650;
      sonra(t, function () { goster(D('cevap')); });
      t += 500;
      sonra(t, function () { cagri(D('c1'), 600, function () { D('c1').classList.add('ok'); }); });
      t += 800;
      sonra(t, function () {
        cagri(D('c2'), 650, function () {
          D('c2').classList.add('ok');
          pvBos.classList.add('git');
          sonra(220, function () { pvBos.classList.add('yok'); goster(D('odeme')); goster(D('taslak')); });
        });
      });
      t += 1500;
      sonra(t, function () { goster(D('c3')); D('c3').classList.add('wait'); });
      t += 380;
      sonra(t, function () { goster(card); });
      t += 700;
      sonra(t, function () { imlecGit(yes); });
      t += 520;
      sonra(t, function () { tik(yes); });
      t += 170;
      sonra(t, function () { yes.click(); });
      t += 2800;
      sonra(t, function () { sc.classList.add('cikis'); imlec.classList.remove('gor'); sonra(300, function () { if (!imlec.classList.contains('gor')) imlec.hidden = true; }); });
      t += 380;
      sonra(t, function () { oynuyor = false; if (gorunur && !durdu) oyna(); else if (reduce) durum(dugme, 'tekrar'); });
    }
    /* Kullanıcı karta kendisi basarsa demo o sonuçta durur */
    [yes, no].forEach(function (b) {
      b.addEventListener('click', function (e) {
        if (!e.isTrusted) return;
        durdu = true; temizle(); oynuyor = false; imlec.classList.remove('gor'); durum(dugme, 'tekrar');
      });
    });
    function duraklat() { duraklatildi = true; z.duraklat(); sc.classList.add('duraklatildi'); durum(dugme, 'oynat'); }
    dugme.addEventListener('click', function () {
      var d = dugme.dataset.durum;
      if (d === 'duraklat') duraklat();
      else if (d === 'oynat' && oynuyor) { duraklatildi = false; sc.classList.remove('duraklatildi'); z.devam(); durum(dugme, 'duraklat'); }
      else { durdu = false; oyna(); }
    });
    if (reduce) { sonDurum(); return; }
    sifirla();
    new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        gorunur = e.isIntersecting;
        if (gorunur && !oynuyor && !durdu && !duraklatildi) oyna();
        if (!gorunur && oynuyor && !duraklatildi) { temizle(); oynuyor = false; }
      });
    }, { threshold: 0.35 }).observe(sc);
    /* Dil değişince sahne yeni dille baştan kurulur; kullanıcı duraklattıysa baştan ama duraklatılmış kalır */
    document.addEventListener('kt:lang', function () {
      if (durdu || !oynuyor) return;
      var dur = duraklatildi; oyna(); if (dur) duraklat();
    });
    window.addEventListener('resize', function () { if (oynuyor || durdu) return; sifirla(); });
  })();

  /* Kurulum kapıları */
  var doors = $$('.door');
  function openDoor(d) {
    doors.forEach(function (x) {
      var on = x === d;
      x.setAttribute('aria-selected', String(on));
      x.tabIndex = on ? 0 : -1;
      var p = document.getElementById(x.getAttribute('aria-controls'));
      if (p) p.hidden = !on;
    });
  }
  doors.forEach(function (d, i) {
    d.addEventListener('click', function () { openDoor(d); });
    d.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { var n = doors[(i + (e.key === 'ArrowRight' ? 1 : doors.length - 1)) % doors.length]; openDoor(n); n.focus(); }
    });
  });

  /* Genel sekmeler: [data-tabs=ad] > [data-tab=x]  ↔  [data-tabpanel="ad:x"] */
  $$('[data-tabs]').forEach(function (list) {
    var name = list.dataset.tabs, tabs = $$('[data-tab]', list);
    function sel(t) {
      tabs.forEach(function (x) {
        var on = x === t;
        x.setAttribute('aria-selected', String(on));
        x.tabIndex = on ? 0 : -1;
        $$('[data-tabpanel="' + name + ':' + x.dataset.tab + '"]').forEach(function (p) { p.hidden = !on; });
      });
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { sel(t); });
      t.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { var n = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length]; sel(n); n.focus(); e.preventDefault(); }
      });
    });
  });

  /* Kopyala */
  $$('.copy[data-copy]').forEach(function (b) {
    b.addEventListener('click', function () {
      var t = $$(b.dataset.copy).filter(function (el) { return !el.closest('[hidden]'); })[0];
      if (!t) return;
      var label = b.querySelector('.copy-label') || b;
      var done = function () {
        if (label.dataset.orj === undefined) label.dataset.orj = label.innerHTML;
        label.textContent = en() ? 'Copied ✓' : 'Kopyalandı ✓';
        b.classList.add('kopyalandi');
        clearTimeout(b._kt);
        b._kt = setTimeout(function () { label.innerHTML = label.dataset.orj; delete label.dataset.orj; b.classList.remove('kopyalandi'); }, 1800);
      };
      if (navigator.clipboard) navigator.clipboard.writeText(t.innerText).then(done, done); else done();
    });
  });

  /* Doküman konsolu: Gönder → örnek yanıt (ağ isteği yok) */
  var send = document.getElementById('gonder');
  if (send) {
    var out = document.getElementById('konsol-yanit');
    send.addEventListener('click', function () {
      out.classList.remove('ready');
      out.classList.add('loading');
      send.disabled = true;
      setTimeout(function () { out.classList.remove('loading'); out.classList.add('ready'); send.disabled = false; }, 650);
    });
  }
})();

/* Mobil menü: tam ekran katman (header'daki backdrop-filter fixed konumu bozduğu için nav body'ye taşınır) */
(function () {
  var d = document.querySelector('details.m-menu'); if (!d) return;
  var nav = d.querySelector('nav'); if (!nav || document.querySelector('.m-full')) return;
  var full = document.createElement('div'); full.className = 'm-full'; full.setAttribute('role', 'dialog'); full.setAttribute('aria-modal', 'true');
  full.innerHTML = '<div class="m-full-top"><b>Kuveyt Türk</b><button type="button" class="m-close" aria-label="Menüyü kapat"><svg viewBox="0 0 24 24" width="20" height="20"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>';
  full.appendChild(nav); document.body.appendChild(full);
  function kapat() { d.open = false; document.body.classList.remove('m-open'); }
  d.addEventListener('toggle', function () { document.body.classList.toggle('m-open', d.open); });
  full.querySelector('.m-close').addEventListener('click', kapat);
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) kapat(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') kapat(); });
})();

(function () { var s = document.querySelector("body > div[style*=\"position:sticky\"]"); if (!s) return; function o() { document.documentElement.style.setProperty("--serit-h", s.offsetHeight + "px"); } o(); window.addEventListener("resize", o); })();
