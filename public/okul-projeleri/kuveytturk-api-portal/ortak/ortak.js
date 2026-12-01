/* Kuveyt Türk API Market · iki yönün (akiskan, urun) ortak davranışları.
   - Görüşme penceresi: [data-gorusme] düğmeleri 30 dk online görüşme seçicisini açar (örnek akış, ağ isteği yok).
   - Sıralı adımlar: [data-sira] içindeki [data-sira-adim] öğeleri ekrana girince birer birer .aktif olur, sonuncuda durur.
   - Ürünler menüsü: Esc ile kapanır.
   Hareket ilkesi: 150-400 ms, ease-out; prefers-reduced-motion: reduce ise son durum animasyonsuz. */
(function () {
  'use strict';
  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $$(s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); }
  function en() { return root.lang === 'en'; }
  function T(tr, e) { return en() ? e : tr; }

  /* Ekrana girince bir kez çalıştır (oran: görünür kısım eşiği). Öğe ekrandan uzunsa eşik, ekranın yarısını
     dolduracak orana düşürülür; yoksa mobilde uzun listeler hiç tetiklenmez. */
  function girince(el, fn, oran) {
    if (!('IntersectionObserver' in window)) { fn(); return; }
    var esik = oran || 0.45, h = el.getBoundingClientRect().height;
    if (h > 0) esik = Math.max(0.05, Math.min(esik, (window.innerHeight * 0.5) / h));
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { io.disconnect(); fn(); } });
    }, { threshold: esik });
    io.observe(el);
  }
  /* Görünürlüğü sürekli izle: döngülü sahneler ekrandan çıkınca dursun */
  function gorunurluk(el, fn, oran) {
    if (!('IntersectionObserver' in window)) { fn(true); return; }
    new IntersectionObserver(function (es) { es.forEach(function (e) { fn(e.isIntersecting); }); }, { threshold: oran || 0.2 }).observe(el);
  }
  /* ---------- Otomatik hareket için durdurma yolu (WCAG 2.2.2, Ek 6) ----------
     Duraklatılabilir zamanlayıcı: sonra(ms, fn) adımları duraklat()'ta kalan süreleriyle saklanır,
     devam()'da kaldığı yerden sürer; temizle() hepsini iptal eder. */
  function zamanlayici() {
    var liste = [], durdu = false;
    function kur(o) { o.bitis = Date.now() + o.kalan; o.id = setTimeout(function () { o.bitti = true; o.fn(); }, o.kalan); }
    return {
      sonra: function (ms, fn) { var o = { fn: fn, kalan: ms }; liste.push(o); if (!durdu) kur(o); },
      temizle: function () { liste.forEach(function (o) { clearTimeout(o.id); }); liste = []; durdu = false; },
      duraklat: function () {
        if (durdu) return; durdu = true;
        var s = Date.now();
        liste.forEach(function (o) { if (o.bitti) return; clearTimeout(o.id); o.kalan = Math.max(0, o.bitis - s); });
      },
      devam: function () { if (!durdu) return; durdu = false; liste.forEach(function (o) { if (!o.bitti) kur(o); }); },
      durdu: function () { return durdu; }
    };
  }
  /* Oynat/Duraklat düğmesi. durum = düğmenin yapacağı iş: 'duraklat' (oynuyor), 'oynat' (duraklatıldı), 'tekrar' (bitti).
     Metinli düğmede görünen metin değişir (erişilebilir ad = metin). .ikon düğmede ad sabittir (aria-label),
     durum aria-pressed ile bildirilir (true = duraklatıldı). */
  var OYNAT_IKON = {
    duraklat: '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M5.5 3.5v9M10.5 3.5v9"/></svg>',
    oynat: '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path class="dolu" d="M5 3.2v9.6L12.6 8z"/></svg>',
    tekrar: '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M3 8a5 5 0 1 0 1.5-3.6M3 2.5v2.5h2.5"/></svg>'
  };
  var OYNAT_METIN = { duraklat: ['Duraklat', 'Pause'], oynat: ['Oynat', 'Play'], tekrar: ['Tekrar oynat', 'Replay'] };
  function oynatDurum(b, durum) {
    if (!b) return;
    b.dataset.durum = durum; b.hidden = false;
    if (b.classList.contains('ikon')) { b.innerHTML = OYNAT_IKON[durum]; b.setAttribute('aria-pressed', String(durum === 'oynat')); return; }
    b.innerHTML = OYNAT_IKON[durum] + '<span>' + T(OYNAT_METIN[durum][0], OYNAT_METIN[durum][1]) + '</span>';
  }
  document.addEventListener('kt:lang', function () { $$('.oynat-btn[data-durum]').forEach(function (b) { oynatDurum(b, b.dataset.durum); }); });
  window.KTO = { girince: girince, gorunurluk: gorunurluk, reduce: reduce, T: T, zamanlayici: zamanlayici, oynatDurum: oynatDurum };

  /* ---------- Alıntı kartları: data-kart-renk → --kart-renk (kenarlık, logo zemini, tırnak) ---------- */
  $$('[data-kart-renk]').forEach(function (k) { k.style.setProperty('--kart-renk', k.dataset.kartRenk); });

  /* ---------- Sıralı adımlar ---------- */
  $$('[data-sira]').forEach(function (kap) {
    var adimlar = $$('[data-sira-adim]', kap);
    if (!adimlar.length) return;
    kap.classList.add('sira-hazir');
    if (reduce) { adimlar.forEach(function (a) { a.classList.add('aktif'); }); kap.classList.add('sira-bitti'); return; }
    var ara = parseInt(kap.dataset.sira, 10) || 700;
    girince(kap, function () {
      adimlar.forEach(function (a, i) {
        setTimeout(function () {
          a.classList.add('aktif');
          if (i === adimlar.length - 1) kap.classList.add('sira-bitti');
        }, 250 + i * ara);
      });
    }, 0.5);
  });

  /* ---------- Ürünler menüsü: Esc kapatır ---------- */
  $$('.nav-dd').forEach(function (dd) {
    dd.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      dd.classList.add('dd-kapali');
      var t = dd.querySelector(':scope > a'); if (t) t.focus();
    });
    dd.addEventListener('pointerleave', function () { dd.classList.remove('dd-kapali'); });
    dd.addEventListener('focusout', function (e) { if (!dd.contains(e.relatedTarget)) dd.classList.remove('dd-kapali'); });
  });

  /* ---------- Görüşme penceresi ---------- */
  var SAATLER = ['10:00', '11:00', '13:30', '14:30', '16:00'];
  var modal = null, sonOdak = null, secim = { gun: null, saat: null };

  function isGunleri() {
    var out = [], d = new Date(); d.setHours(12, 0, 0, 0);
    while (out.length < 5) { d.setDate(d.getDate() + 1); var g = d.getDay(); if (g !== 0 && g !== 6) out.push(new Date(d)); }
    return out;
  }
  function gunYaz(d, uzun) {
    var loc = en() ? 'en-GB' : 'tr-TR';
    return uzun ? d.toLocaleDateString(loc, { weekday: 'long', day: 'numeric', month: 'long' })
                : { g: d.toLocaleDateString(loc, { weekday: 'short' }).replace('.', ''), n: d.getDate(), a: d.toLocaleDateString(loc, { month: 'short' }).replace('.', '') };
  }
  /* Örnek doluluk: bazı saatler dolu görünsün, seçim gerçek takvim gibi dursun */
  function dolu(gi, si) { return (gi * 2 + si) % 5 === 3; }

  function kur() {
    modal = document.createElement('div');
    modal.className = 'gm';
    modal.hidden = true;
    modal.innerHTML =
      '<div class="gm-arka" data-gm-kapat></div>' +
      '<div class="gm-kutu" role="dialog" aria-modal="true" aria-labelledby="gm-baslik" aria-describedby="gm-alt">' +
        '<button type="button" class="gm-x" data-gm-kapat aria-label=""><svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M5 5l10 10M15 5 5 15"/></svg></button>' +
        '<div class="gm-govde" data-gm-form>' +
          '<p class="gm-not"><span data-t="ornek"></span></p>' +
          '<h2 id="gm-baslik" data-t="baslik"></h2>' +
          '<p class="gm-alt" id="gm-alt" data-t="alt"></p>' +
          '<form novalidate autocomplete="off">' +
            '<fieldset class="gm-set"><legend data-t="gun"></legend><div class="gm-gunler" role="radiogroup"></div></fieldset>' +
            '<fieldset class="gm-set"><legend data-t="saat"></legend><div class="gm-saatler" role="radiogroup"></div><p class="gm-err" data-err="secim" role="alert"></p></fieldset>' +
            '<div class="gm-alanlar">' +
              '<label class="gm-alan"><span data-t="ad"></span><input type="text" name="ad" autocomplete="name" required><em class="gm-err" data-err="ad" role="alert"></em></label>' +
              '<label class="gm-alan"><span data-t="eposta"></span><input type="email" name="eposta" autocomplete="email" required><em class="gm-err" data-err="eposta" role="alert"></em></label>' +
              '<label class="gm-alan gm-genis"><span data-t="sirket"></span><input type="text" name="sirket" autocomplete="organization" required><em class="gm-err" data-err="sirket" role="alert"></em></label>' +
            '</div>' +
            '<div class="gm-alt-sira"><p class="gm-ozet" aria-live="polite"></p><button type="submit" class="gm-btn"><span data-t="planla"></span><svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true"><path d="M6 3l5 5-5 5"/></svg></button></div>' +
          '</form>' +
        '</div>' +
        '<div class="gm-govde gm-tamam" data-gm-tamam hidden tabindex="-1">' +
          '<span class="gm-onay" aria-hidden="true"><svg viewBox="0 0 40 40" width="64" height="64"><circle cx="20" cy="20" r="18"/><path d="M12.5 20.5l5 5 10-11"/></svg></span>' +
          '<h2 data-t="tamamB"></h2>' +
          '<p class="gm-tamam-zaman"></p>' +
          '<p class="gm-alt" data-t="tamamA"></p>' +
          '<button type="button" class="gm-btn" data-gm-kapat><span data-t="kapat"></span></button>' +
        '</div>' +
        '<div class="gm-diger"><p data-t="diger"></p><ul>' +
          '<li><svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><rect x="2.5" y="4.5" width="15" height="11" rx="2"/><path d="M3 5.5l7 5.5 7-5.5"/></svg><span>apimarket@ornek.kuveytturk</span><em class="gm-etiket" data-t="ornekE"></em></li>' +
          '<li><svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M6.5 2.5h-2a2 2 0 0 0-2 2.2C3.3 11.6 8.4 16.7 15.3 17.5a2 2 0 0 0 2.2-2v-2l-3.6-1.4-1.6 1.6a10 10 0 0 1-5-5l1.6-1.6z"/></svg><span>0850 XXX XX XX</span><em class="gm-etiket" data-t="ornekE"></em></li>' +
        '</ul></div>' +
      '</div>';
    document.body.appendChild(modal);
    modal.addEventListener('click', function (e) { if (e.target.closest('[data-gm-kapat]')) kapat(); });
    modal.addEventListener('keydown', tuzak);
    modal.querySelector('form').addEventListener('submit', gonder);
    modal.querySelector('.gm-gunler').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) sec('gun', +b.dataset.i); });
    modal.querySelector('.gm-saatler').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b && !b.disabled) sec('saat', +b.dataset.i); });
    [modal.querySelector('.gm-gunler'), modal.querySelector('.gm-saatler')].forEach(function (g) {
      g.addEventListener('keydown', function (e) {
        if (['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'].indexOf(e.key) < 0) return;
        var bs = $$('button:not(:disabled)', g), i = bs.indexOf(document.activeElement); if (i < 0) return;
        var n = bs[(i + (e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : bs.length - 1)) % bs.length];
        n.focus(); n.click(); e.preventDefault();
      });
    });
    $$('input', modal).forEach(function (i) { i.addEventListener('input', function () { var er = modal.querySelector('[data-err="' + i.name + '"]'); er.textContent = ''; i.removeAttribute('aria-invalid'); }); });
  }

  var METIN = {
    ornek: ['Örnek akış · davet gönderilmez', 'Sample flow · no invite is sent'],
    baslik: ['İş birliği için görüşelim', 'Let’s talk partnerships'],
    alt: ['30 dakikalık online tanışma. Ürününüze uygun servisleri ve canlıya geçiş adımlarını birlikte konuşalım.', 'A 30-minute online intro. We go through the services that fit your product and the steps to go live.'],
    gun: ['Gün seçin', 'Pick a day'], saat: ['Saat seçin (30 dk)', 'Pick a time (30 min)'],
    ad: ['Ad soyad', 'Full name'], eposta: ['İş e-postası', 'Work email'], sirket: ['Şirket', 'Company'],
    planla: ['Görüşmeyi planla', 'Schedule the call'],
    tamamB: ['Görüşmeniz planlandı', 'Your call is scheduled'],
    tamamA: ['Örnek akış: davet gönderilmez, bilgileriniz bu sayfadan çıkmaz.', 'Sample flow: no invite is sent and your details never leave this page.'],
    kapat: ['Tamam', 'Done'],
    diger: ['Görüşme yerine yazmak ya da aramak isterseniz', 'Prefer to write or call instead?'],
    ornekE: ['örnek', 'sample']
  };
  function yaziYenile() {
    $$('[data-t]', modal).forEach(function (el) { var m = METIN[el.dataset.t]; if (m) el.textContent = T(m[0], m[1]); });
    modal.querySelector('.gm-x').setAttribute('aria-label', T('Kapat', 'Close'));
    var gunler = isGunleri();
    modal.querySelector('.gm-gunler').innerHTML = gunler.map(function (d, i) {
      var g = gunYaz(d), on = secim.gun === i;
      return '<button type="button" role="radio" data-i="' + i + '" aria-checked="' + on + '"' + (on || (secim.gun === null && i === 0) ? '' : ' tabindex="-1"') + '><small>' + g.g + '</small><b>' + g.n + '</b><small>' + g.a + '</small></button>';
    }).join('');
    saatYaz();
  }
  function saatYaz() {
    var gi = secim.gun;
    modal.querySelector('.gm-saatler').innerHTML = SAATLER.map(function (s, i) {
      var bekle = gi === null, d = !bekle && dolu(gi, i), kapali = bekle || d, on = secim.saat === i && !kapali;
      return '<button type="button" role="radio" data-i="' + i + '" aria-checked="' + on + '"' + (d ? ' class="dolu"' : bekle ? ' class="bekle"' : '') + (kapali ? ' disabled' : '') + (on ? '' : ' tabindex="-1"') + '>' + s + (d ? '<small>' + T('dolu', 'taken') + '</small>' : '') + '</button>';
    }).join('');
    var ilk = modal.querySelector('.gm-saatler button:not(:disabled)'); if (ilk && secim.saat === null) ilk.tabIndex = 0;
    ozetYaz();
  }
  function ozetYaz() {
    var o = modal.querySelector('.gm-ozet');
    if (secim.gun === null || secim.saat === null) { o.textContent = secim.gun === null ? T('Önce bir gün seçin.', 'Pick a day first.') : T('Bir saat seçin.', 'Pick a time.'); o.classList.remove('dolu'); return; }
    o.textContent = gunYaz(isGunleri()[secim.gun], true) + ', ' + SAATLER[secim.saat] + T(' · 30 dk', ' · 30 min');
    o.classList.add('dolu');
  }
  function sec(tur, i) {
    if (tur === 'gun') { secim.gun = i; if (secim.saat !== null && dolu(i, secim.saat)) secim.saat = null; yaziYenile(); var b = modal.querySelector('.gm-gunler [data-i="' + i + '"]'); if (b) b.focus(); }
    else { secim.saat = i; saatYaz(); var s = modal.querySelector('.gm-saatler [data-i="' + i + '"]'); if (s) s.focus(); }
    modal.querySelector('[data-err="secim"]').textContent = '';
  }
  function gonder(e) {
    e.preventDefault();
    var f = e.target, ilkHata = null;
    if (secim.gun === null || secim.saat === null) { modal.querySelector('[data-err="secim"]').textContent = secim.gun === null ? T('Gün ve saat seçin.', 'Pick a day and a time.') : T('Bir saat seçin.', 'Pick a time.'); ilkHata = modal.querySelector(secim.gun === null ? '.gm-gunler button' : '.gm-saatler button:not(:disabled)'); }
    [['ad', function (v) { return v.trim().length >= 2; }, ['Adınızı yazın.', 'Enter your name.']],
     ['eposta', function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()); }, ['Geçerli bir e-posta yazın.', 'Enter a valid email.']],
     ['sirket', function (v) { return v.trim().length >= 2; }, ['Şirket adını yazın.', 'Enter your company.']]].forEach(function (k) {
      var i = f.elements[k[0]];
      if (!k[1](i.value)) { modal.querySelector('[data-err="' + k[0] + '"]').textContent = T(k[2][0], k[2][1]); i.setAttribute('aria-invalid', 'true'); ilkHata = ilkHata || i; }
    });
    if (ilkHata) { ilkHata.focus(); return; }
    var btn = f.querySelector('.gm-btn');
    btn.setAttribute('aria-busy', 'true');
    setTimeout(function () {
      btn.removeAttribute('aria-busy');
      modal.querySelector('[data-gm-form]').hidden = true;
      var t = modal.querySelector('[data-gm-tamam]');
      t.querySelector('.gm-tamam-zaman').textContent = gunYaz(isGunleri()[secim.gun], true) + ', ' + SAATLER[secim.saat] + T(' · 30 dk online görüşme', ' · 30 min online call');
      t.hidden = false; modal.classList.add('gm-bitti');
      t.focus();
    }, reduce ? 0 : 450);
  }
  function odaklanabilir() { return $$('button:not(:disabled), input, [tabindex="0"], a[href]', modal).filter(function (el) { return !el.closest('[hidden]') && el.offsetParent !== null; }); }
  function tuzak(e) {
    if (e.key === 'Escape') { e.preventDefault(); kapat(); return; }
    if (e.key !== 'Tab') return;
    var l = odaklanabilir(); if (!l.length) return;
    var ilk = l[0], son = l[l.length - 1];
    if (e.shiftKey && (document.activeElement === ilk || !modal.contains(document.activeElement))) { son.focus(); e.preventDefault(); }
    else if (!e.shiftKey && document.activeElement === son) { ilk.focus(); e.preventDefault(); }
  }
  function ac(tetik) {
    if (!modal) kur();
    sonOdak = tetik || document.activeElement;
    /* İlk iş günü seçili açılır, saatler hemen seçilebilir (Ek 2) */
    secim = { gun: 0, saat: null };
    modal.querySelector('form').reset();
    $$('.gm-err', modal).forEach(function (x) { x.textContent = ''; });
    $$('[aria-invalid]', modal).forEach(function (x) { x.removeAttribute('aria-invalid'); });
    modal.querySelector('[data-gm-form]').hidden = false;
    modal.querySelector('[data-gm-tamam]').hidden = true;
    modal.classList.remove('gm-bitti');
    yaziYenile();
    modal.hidden = false;
    document.body.classList.add('gm-acik');
    requestAnimationFrame(function () { requestAnimationFrame(function () { modal.classList.add('acik'); }); });
    var ilk = modal.querySelector('.gm-gunler [aria-checked="true"]') || modal.querySelector('.gm-gunler button'); if (ilk) ilk.focus({ preventScroll: true });
  }
  function kapat() {
    if (!modal || modal.hidden) return;
    modal.classList.remove('acik');
    document.body.classList.remove('gm-acik');
    setTimeout(function () { modal.hidden = true; }, reduce ? 0 : 160);
    if (sonOdak && sonOdak.focus) sonOdak.focus({ preventScroll: true });
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-gorusme]');
    if (!t) return;
    e.preventDefault();
    ac(t);
  });
  window.KTO.gorusmeAc = ac;

  /* ---------- "Asistan hazırlar, son onay sizde": üç kart sırayla oynar (urun) ----------
     1 Bağlayın: komut satırı yazılır → 2 İsteyin: istek cümlesi yazılır → 3 Onaylayın: imleç Onayla'ya basar.
     Aynı anda alttaki araç sütunu vurgulanır (Okur → Test işlemi yapar → Onay ister). Ekrana girince bir kez oynar.
     Dayanıklılık (Ek 5): metin HTML'de yalnız .tam'da bir kez durur ve ekran okuyucu onu okur. Yazı katmanı .yaz'ı
     JS oluşturur; .tam'ı gizlemek ve katmanı konumlamak satır içi stille yapılır, CSS gelmese de metin tek kez görünür.
     Mini imleç HTML'de hidden; yalnız gösterilirken açılır.
     Durdurma (Ek 6): oynarken başlıktaki düğme "Duraklat" (sahne kaldığı yerde donar), duraklatılınca "Oynat"
     (kaldığı yerden sürer), bitince "Tekrar oynat". Reduced motion: son durum, düğme yok. */
  $$('.how-sahne').forEach(function (sahne) {
    var bolum = sahne.closest('section') || document;
    var kartlar = $$(':scope > li', sahne), araclar = bolum.querySelector('.how-araclar');
    var sutunlar = araclar ? $$('.tool-col', araclar) : [];
    var dugme = bolum.querySelector('.how-tekrar'), imlec = sahne.querySelector('.imlec.mini');
    var z = zamanlayici(), yazilar = [];
    function sonra(ms, fn) { z.sonra(ms, fn); }
    function sutun(n) { sutunlar.forEach(function (s) { s.classList.toggle('vurgu', s.dataset.a === String(n)); }); }
    function yaziKatmani() {
      yazilar = $$('.yazilir', sahne).map(function (kap) {
        var y = document.createElement('span');
        y.className = 'yaz'; y.setAttribute('aria-hidden', 'true'); y.hidden = true;
        y.style.cssText = 'position:absolute;inset:0;padding:inherit';
        kap.style.position = 'relative'; kap.appendChild(y);
        return { kap: kap, tam: kap.querySelector('.tam'), yaz: y };
      });
    }
    /* Oyun sırasında .tam saydam (yer tutar, ekran okuyucu okur), görünen metin .yaz'da */
    function yaziModu(acik) {
      yazilar.forEach(function (o) { o.yaz.textContent = ''; o.yaz.hidden = !acik; o.tam.style.color = acik ? 'transparent' : ''; o.kap.classList.remove('yaziyor'); });
    }
    function yaz(kap, t0, hiz) {
      var hedef = kap.querySelector('.yaz'), metin = kap.querySelector('.tam').textContent;
      kap.classList.add('yaziyor'); hedef.textContent = '';
      for (var i = 1; i <= metin.length; i++) (function (k) { sonra(t0 + k * hiz, function () { hedef.textContent = metin.slice(0, k); }); })(i);
      sonra(t0 + metin.length * hiz + 120, function () { kap.classList.remove('yaziyor'); });
      return t0 + metin.length * hiz + 120;
    }
    function imlecGizle() { if (!imlec) return; imlec.classList.remove('gor', 'tik'); imlec.hidden = true; }
    function sifirla() {
      z.temizle(); sahne.classList.remove('duraklatildi');
      sahne.classList.add('hazir', 'oyun'); if (araclar) araclar.classList.add('hazir');
      kartlar.forEach(function (k) { k.classList.remove('aktif', 'bitti', 'sonuc-var'); });
      yaziModu(true);
      var ap = sahne.querySelector('.mini-ap'); if (ap) ap.classList.remove('onaylandi');
      sutun(0); imlecGizle();
    }
    function son() {
      z.temizle(); sahne.classList.remove('duraklatildi');
      sahne.classList.remove('hazir', 'oyun'); if (araclar) araclar.classList.remove('hazir');
      kartlar.forEach(function (k) { k.classList.remove('aktif'); k.classList.add('bitti', 'sonuc-var'); });
      yaziModu(false);
      var ap = sahne.querySelector('.mini-ap'); if (ap) ap.classList.add('onaylandi');
      sutun(0); imlecGizle();
    }
    function imlecGit(el) {
      var s = kartlar[2].getBoundingClientRect(), r = el.getBoundingClientRect();
      imlec.style.setProperty('--x', (r.left - s.left + r.width * .55) + 'px');
      imlec.style.setProperty('--y', (r.top - s.top + r.height * .6) + 'px');
    }
    function oyna() {
      sifirla();
      oynatDurum(dugme, 'duraklat');
      var t = 300, k1 = kartlar[0], k2 = kartlar[1], k3 = kartlar[2];
      sonra(t, function () { k1.classList.add('aktif'); sutun(1); });
      t = yaz(k1.querySelector('.yazilir'), t + 350, 28);
      sonra(t + 150, function () { k1.classList.add('sonuc-var'); });
      t += 900;
      sonra(t, function () { k1.classList.remove('aktif'); k1.classList.add('bitti'); k2.classList.add('aktif'); sutun(2); });
      t = yaz(k2.querySelector('.yazilir'), t + 350, 40);
      sonra(t + 150, function () { k2.classList.add('sonuc-var'); });
      t += 900;
      var b = k3.querySelector('.mini-ap b'), v = k3.querySelector('.mini-ap i');
      sonra(t, function () {
        k2.classList.remove('aktif'); k2.classList.add('bitti'); k3.classList.add('aktif'); sutun(3);
        if (imlec) {
          imlec.hidden = false;
          imlec.style.transition = 'none'; imlecGit(v); imlec.style.setProperty('--y', (parseFloat(imlec.style.getPropertyValue('--y')) + 60) + 'px');
          void imlec.offsetWidth; imlec.style.transition = ''; imlec.classList.add('gor');
        }
      });
      t += 450;
      sonra(t, function () { if (imlec) imlecGit(b); });
      t += 520;
      sonra(t, function () {
        if (imlec) { imlec.classList.remove('tik'); void imlec.offsetWidth; imlec.classList.add('tik'); }
        b.classList.add('bas'); sonra(160, function () { b.classList.remove('bas'); });
      });
      t += 220;
      sonra(t, function () { k3.querySelector('.mini-ap').classList.add('onaylandi'); k3.classList.add('sonuc-var'); });
      t += 1100;
      sonra(t, function () {
        k3.classList.remove('aktif'); k3.classList.add('bitti'); sutun(0);
        sahne.classList.remove('hazir', 'oyun'); if (araclar) araclar.classList.remove('hazir');
        yaziModu(false);
        if (imlec) imlec.classList.remove('gor');
        oynatDurum(dugme, 'tekrar');
      });
      sonra(t + 300, imlecGizle);
    }
    if (reduce) { son(); return; }
    yaziKatmani();
    if (dugme) dugme.addEventListener('click', function () {
      var d = dugme.dataset.durum;
      if (d === 'duraklat') { z.duraklat(); sahne.classList.add('duraklatildi'); oynatDurum(dugme, 'oynat'); }
      else if (d === 'oynat') { sahne.classList.remove('duraklatildi'); z.devam(); oynatDurum(dugme, 'duraklat'); }
      else oyna();
    });
    sifirla();
    girince(sahne, oyna, 0.5);
  });

  /* ---------- Kapanış kartı destesi (urun): öndeki kart yukarı-arkaya kayarak çıkar, sıradaki öne gelir (320 ms) ----------
     İlk dönüş bölüm görünür olduktan 1,5 sn sonra, sonra 3 sn'de bir. Fare üstündeyken de döner (Ek 5); ekran
     dışında ve sekme gizliyken durur. 2.-4. kartlar HTML'de hidden (CSS gelmese deste dağılmaz), JS açar.
     Durdurma (Ek 6, WCAG 2.2.2): "Örnek veri" yanındaki ikon düğmesi (aria-pressed). Kullanıcı duraklattıysa
     deste o sayfada kendiliğinden yeniden başlamaz. Reduced motion: deste sabit, yalnız ilk kart görünür, düğme yok. */
  $$('.deste').forEach(function (d) {
    var kartlar = $$('.dk', d), n = kartlar.length;
    if (!n) return;
    kartlar[0].dataset.i = '0';
    /* Stil dosyası yoksa (kartlar üst üste konumlanmamışsa) deste tek kart olarak kalır, dönmez */
    if (reduce || n < 2 || getComputedStyle(kartlar[0]).position !== 'absolute') return;
    kartlar.forEach(function (k) { k.hidden = false; });
    var sira = kartlar.map(function (_, i) { return i; });
    function diz() { sira.forEach(function (ki, pos) { kartlar[ki].dataset.i = String(Math.min(pos, 3)); }); }
    diz();
    var SURE = 320, ARA = 3000, ILK = 1500;
    var ilk = 0, zam = 0, gorunur = false, mesgul = false, kullaniciDurdurdu = false;
    var dugme = (d.closest('.deste-alan') || d.parentNode).querySelector('.deste-dur');
    function dondur() {
      if (mesgul) return; mesgul = true;
      var on = kartlar[sira[0]];
      sira.push(sira.shift());
      on.classList.add('cikan');
      diz();
      setTimeout(function () {
        on.style.transition = 'none'; on.classList.remove('cikan'); void on.offsetWidth; on.style.transition = '';
        mesgul = false;
      }, SURE);
    }
    function guncelle() {
      if (!gorunur || document.hidden || kullaniciDurdurdu) { clearTimeout(ilk); clearInterval(zam); ilk = zam = 0; return; }
      if (ilk || zam) return;
      ilk = setTimeout(function () { ilk = 0; dondur(); zam = setInterval(dondur, ARA); }, ILK);
    }
    if (dugme) {
      oynatDurum(dugme, 'duraklat');
      dugme.addEventListener('click', function () {
        kullaniciDurdurdu = !kullaniciDurdurdu;
        oynatDurum(dugme, kullaniciDurdurdu ? 'oynat' : 'duraklat');
        guncelle();
      });
    }
    document.addEventListener('visibilitychange', guncelle);
    gorunurluk(d, function (g) { gorunur = g; guncelle(); }, 0.3);
  });
})();
