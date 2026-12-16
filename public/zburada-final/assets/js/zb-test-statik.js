/* =========================================================================
   zBurada: zb-test-statik.js (statik kopya; kaynak: zb-test-motoru/assets/js/zb-test.js)
   Sayfaya soru/şık metinleri (script.zb-test-veri) ve puanlama verisi
   (script.zb-test-puan) gömülür; sonuç tarayıcıda hesaplanır, istek atılmaz.
   ========================================================================= */
// Puanlama: eklentinin inc/puanla.php zb_test_puanla() + zb_test_sonuc() ile birebir.
window.ZBTestPuan = (function () {
  "use strict";
  const yuvarla = (x) => Math.floor(x + 0.5);
  const puanOf = (s) => (s && s.puan && typeof s.puan === "object" && !Array.isArray(s.puan)) ? s.puan : {};
  function puanla(test, cevaplar) {
    const kodlar = Object.keys(test.boyutlar);
    const toplam = {}, enCok = {};
    kodlar.forEach(b => { toplam[b] = 0; enCok[b] = 0; });
    let genel = 0, genelEnCok = 0;
    test.sorular.forEach((soru, i) => {
      kodlar.forEach(b => { enCok[b] += Math.max(...soru.secenekler.map(s => puanOf(s)[b] || 0)); });
      genelEnCok += Math.max(...soru.secenekler.map(s => Object.values(puanOf(s)).reduce((a, c) => a + c, 0)));
      const secilen = soru.secenekler[cevaplar[i]];
      if (secilen) {
        Object.entries(puanOf(secilen)).forEach(([b, p]) => { toplam[b] = (toplam[b] || 0) + p; genel += p; });
      }
    });
    const toplamPuan = Object.values(toplam).reduce((a, c) => a + c, 0) || 1;
    const oran = {};
    kodlar.forEach(b => { oran[b] = yuvarla(100 * toplam[b] / toplamPuan); });
    const sirali = kodlar.slice().sort((a, b) => {
      const fark = toplam[b] - toplam[a];
      return fark !== 0 ? fark : enCok[a] - enCok[b];
    });
    return { ust: sirali[0], uyum: yuvarla(100 * genel / (genelEnCok || 1)), oran };
  }
  function sonuc(test, cevaplar) {
    const p = puanla(test, cevaplar);
    const profil = test.profiller[p.ust];
    let metin = profil.metin;
    if (p.uyum < 45) {
      metin += " Yine de cevapların " + test.ad.toLocaleLowerCase("tr") + " alanının senin için ilk sırada olmayabileceğini gösteriyor; Kariyer Haritası ile başka alanlara da bak.";
    }
    return {
      ad: profil.ad, rol: profil.rol, metin, sonraki: profil.sonraki, uyum: p.uyum, test_ad: test.ad,
      boyutlar: Object.keys(test.boyutlar).map(kod => ({ ad: test.boyutlar[kod], oran: p.oran[kod] }))
    };
  }
  return { puanla, sonuc };
})();

(function () {
  "use strict";
  const $ = (s, k = document) => k.querySelector(s);
  const $$ = (s, k = document) => [...k.querySelectorAll(s)];
  const kacis = (t) => String(t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  function testiBaslat(kok) {
    let veri;
    try { veri = JSON.parse($(".zb-test-veri", kok).textContent); } catch (e) { return; }
    const testKey = veri.test;
    const azHareket = window.ZBOrtak ? window.ZBOrtak.azHareket : matchMedia("(prefers-reduced-motion: reduce)").matches;
    const oyun = kok;
    const ekranlar = $$(".ekran", oyun);
    const duyuru = $("#duyuru", oyun);
    const hataEl = $("#zb-test-hata", oyun);
    const KAYIT = "zb-test-" + testKey;
    const durum = { i: 0, cevaplar: new Array(veri.sorular.length).fill(null), kilit: false };

    function ekranGoster(ad) {
      ekranlar.forEach(e => e.hidden = e.dataset.ekran !== ad);
      const hedef = $(`[data-ekran="${ad}"] [tabindex="-1"]`, oyun);
      if (hedef) requestAnimationFrame(() => hedef.focus({ preventScroll: true }));
      if (oyun.classList.contains("odak")) oyun.scrollTop = 0;
    }
    function odakModu(ac) {
      const mobil = matchMedia("(max-width: 759px)").matches;
      oyun.classList.toggle("odak", ac && mobil);
      document.body.classList.toggle("odakta", ac && mobil);
    }
    function kaydet() { try { localStorage.setItem(KAYIT, JSON.stringify({ i: durum.i, cevaplar: durum.cevaplar })); } catch (e) {} }
    function temizle() { try { localStorage.removeItem(KAYIT); } catch (e) {} }
    function hataGoster(metin) {
      if (!hataEl) return;
      hataEl.textContent = metin || "";
      hataEl.hidden = !metin;
    }

    const ilerleme = $("#ilerleme", oyun);
    if (ilerleme) {
      ilerleme.style.setProperty("--adet", veri.sorular.length);
      ilerleme.innerHTML = veri.sorular.map(() => "<span></span>").join("");
    }

    function soruGoster() {
      const s = veri.sorular[durum.i];
      hataGoster("");
      $("#sayac", oyun).textContent = `Soru ${durum.i + 1} / ${veri.sorular.length}`;
      $$("span", ilerleme).forEach((seg, k) => { seg.className = k < durum.i ? "dolu" : (k === durum.i ? "simdi" : ""); });
      $("#soru-metni", oyun).textContent = s.metin;
      const liste = $("#secenekler", oyun);
      liste.innerHTML = "";
      s.secenekler.forEach((metin, k) => {
        const li = document.createElement("li");
        const b = document.createElement("button");
        b.type = "button"; b.className = "secenek";
        b.setAttribute("aria-pressed", String(durum.cevaplar[durum.i] === k));
        b.innerHTML = `<kbd aria-hidden="true">${k + 1}</kbd><span></span>`;
        b.querySelector("span").textContent = metin;
        b.addEventListener("click", () => secimYap(k));
        li.appendChild(b); liste.appendChild(li);
      });
      $("#geri", oyun).disabled = durum.i === 0;
      if (duyuru) duyuru.textContent = `Soru ${durum.i + 1} / ${veri.sorular.length}`;
      ekranGoster("soru");
    }

    function secimYap(k) {
      if (durum.kilit) return;
      durum.kilit = true;
      durum.cevaplar[durum.i] = k;
      $$(".secenek", oyun).forEach((b, j) => b.setAttribute("aria-pressed", String(j === k)));
      kaydet();
      setTimeout(() => {
        if (durum.i < veri.sorular.length - 1) { durum.kilit = false; durum.i++; soruGoster(); }
        else { sonucIste(); }
      }, azHareket ? 120 : 420);
    }

    function sayaclaYaz(el, hedef) {
      if (azHareket) { el.textContent = "%" + hedef; return; }
      const bas = performance.now(), sure = 1100;
      const adim = (t) => {
        const x = Math.min(1, (t - bas) / sure);
        el.textContent = "%" + Math.round(hedef * (1 - Math.pow(1 - x, 3)));
        if (x < 1) requestAnimationFrame(adim);
      };
      requestAnimationFrame(adim);
    }

    // STATİK KOPYA: sunucu yok. Puanlama eklentinin inc/puanla.php mantığıyla
    // tarayıcıda yapılır (script.zb-test-puan); hiçbir yere istek gitmez.
    async function sonucIste() {
      oyun.setAttribute("aria-busy", "true");
      if (duyuru) duyuru.textContent = "Sonucun hesaplanıyor…";
      try {
        let puan = null;
        try { puan = JSON.parse($(".zb-test-puan", kok).textContent); } catch (e) {}
        if (!puan) throw new Error("puanlama verisi yok");
        if (durum.cevaplar.some((c, i) => !Number.isInteger(c) || c < 0 || c >= veri.sorular[i].secenekler.length)) {
          throw new Error("Her soruyu cevaplamalısın.");
        }
        sonucGoster(window.ZBTestPuan.sonuc(puan, durum.cevaplar));
      } catch (e) {
        hataGoster("Sonucun şu an hesaplanamadı (" + (e.message || "bağlantı hatası") + "). Son şıkkı tekrar seçerek yeniden deneyebilirsin.");
        if (duyuru) duyuru.textContent = "Sonuç alınamadı, tekrar dene.";
      } finally {
        oyun.removeAttribute("aria-busy");
        durum.kilit = false;
      }
    }

    function sonucGoster(p) {
      temizle();
      const uyum = p.uyum;
      $("#profil-adi", oyun).textContent = p.ad;
      $("#rol-chip", oyun).textContent = `Rolün: ${p.rol}`;
      $("#profil-aciklama", oyun).textContent = p.metin;
      $("#sonraki-metin", oyun).textContent = p.sonraki;
      $("#halka", oyun).setAttribute("aria-label", `${p.test_ad} ile uyumun yüzde ${uyum}`);
      const kutu = $("#boyutlar", oyun);
      const enYuksek = Math.max(...p.boyutlar.map(b => b.oran), 1);
      kutu.innerHTML = `<span class="etiket" style="font-size:.7rem">Tarzının dağılımı</span>` + p.boyutlar.map(b =>
        `<div class="boyut"><span>${kacis(b.ad)}</span><div class="boyut__iz" role="img" aria-label="${kacis(b.ad)} yüzde ${Number(b.oran)}"><div class="boyut__dolgu" data-deger="${Math.round(100 * b.oran / enYuksek)}"></div></div><output>%${Number(b.oran)}</output></div>`
      ).join("");
      const kart = $("#kkart", oyun);
      kart.classList.remove("gir"); void kart.offsetWidth; kart.classList.add("gir");
      const dolgu = $("#halka-dolgu", oyun);
      dolgu.style.transition = "none"; dolgu.style.strokeDashoffset = 326.73; void dolgu.getBoundingClientRect(); dolgu.style.transition = "";
      $$(".boyut__dolgu", kutu).forEach(d => d.style.width = "0%");
      ekranGoster("sonuc");
      if (duyuru) duyuru.textContent = `Sonucun hazır: ${p.ad}. ${p.test_ad} ile uyumun yüzde ${uyum}.`;
      requestAnimationFrame(() => requestAnimationFrame(() => {
        dolgu.style.strokeDashoffset = 326.73 * (1 - uyum / 100);
        $$(".boyut__dolgu", kutu).forEach((d, k) => setTimeout(() => d.style.width = d.dataset.deger + "%", azHareket ? 0 : 150 * k));
      }));
      sayaclaYaz($("#uyum", oyun), uyum);
    }

    function baslat() { durum.i = 0; durum.cevaplar.fill(null); odakModu(true); soruGoster(); }
    function yenidenBaslat() { temizle(); baslat(); }

    $("#basla", oyun)?.addEventListener("click", baslat);
    $("#geri", oyun)?.addEventListener("click", () => { if (durum.i > 0 && !durum.kilit) { durum.i--; soruGoster(); } });
    $$("[data-yeniden]", oyun).forEach(b => b.addEventListener("click", yenidenBaslat));
    $("#oyun-kapat", oyun)?.addEventListener("click", () => odakModu(false));

    // Sayfadaki "teste başla" bağlantıları
    $$(`[data-baslat="${testKey}"]`).forEach(a => a.addEventListener("click", (e) => {
      e.preventDefault();
      oyun.scrollIntoView({ behavior: azHareket ? "auto" : "smooth", block: "start" });
      const gorunen = ekranlar.find(x => !x.hidden);
      if (gorunen && gorunen.dataset.ekran === "giris") setTimeout(baslat, azHareket ? 0 : 450);
      else odakModu(true);
    }));

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && oyun.classList.contains("odak")) { odakModu(false); return; }
      const soruEkrani = $('[data-ekran="soru"]', oyun);
      if (!soruEkrani || soruEkrani.hidden) return;
      if (e.target.matches("input, textarea")) return;
      const harita = { "1": 0, "2": 1, "3": 2, "4": 3, "a": 0, "b": 1, "c": 2, "d": 3 };
      const k = harita[e.key.toLowerCase()];
      if (k !== undefined && k < veri.sorular[durum.i].secenekler.length) { e.preventDefault(); secimYap(k); }
      if (e.key === "ArrowLeft" && durum.i > 0 && !durum.kilit) { e.preventDefault(); durum.i--; soruGoster(); }
    });

    try {
      const eski = JSON.parse(localStorage.getItem(KAYIT) || "null");
      if (eski && Array.isArray(eski.cevaplar) && eski.cevaplar.length === veri.sorular.length && eski.cevaplar.some(c => c !== null)) {
        durum.cevaplar = eski.cevaplar.map((c, i) => (Number.isInteger(c) && c >= 0 && c < veri.sorular[i].secenekler.length) ? c : null);
        const ilkBos = durum.cevaplar.findIndex(c => c === null);
        durum.i = ilkBos === -1 ? veri.sorular.length - 1 : ilkBos;
        const g = $('[data-ekran="giris"]', oyun);
        const devam = document.createElement("button");
        devam.type = "button"; devam.className = "btn btn--limon";
        devam.textContent = `Kaldığın yerden devam et (Soru ${durum.i + 1})`;
        devam.addEventListener("click", () => { odakModu(true); soruGoster(); });
        $(".ekran__alt", g)?.prepend(devam);
      }
    } catch (e) {}
  }

  document.addEventListener("DOMContentLoaded", () => {
    $$(".oyun[data-test]").forEach(testiBaslat);
  });
})();
