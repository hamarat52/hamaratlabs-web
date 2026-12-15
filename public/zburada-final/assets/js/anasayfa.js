/* =========================================================================
   zBurada · anasayfa.js
   Hero kartları (deste): öndeki kart sırayla değişir, tıklayınca sıradaki öne gelir.
   Otomatik geçiş fare üstündeyken, klavye odağı içerideyken, sekme gizliyken
   ve hareket azaltma tercihinde durur. Dış kütüphane yok.
   ========================================================================= */
(() => {
  "use strict";
  const kok = document.querySelector(".v2-kartlar");
  if (!kok) return;
  const sahne = kok.querySelector(".v2-kartlar__sahne");
  const kartlar = [...sahne.querySelectorAll(".v2-polaroid")];
  const noktalar = [...kok.querySelectorAll(".v2-kartlar__noktalar button")];
  const durDugme = kok.querySelector(".v2-kartlar__dur");
  const n = kartlar.length;
  if (n < 2) return;
  const SURE = 4500;
  const azHareket = matchMedia("(prefers-reduced-motion: reduce)");

  let aktif = 0;
  let zaman = null;
  let kullaniciDurdu = azHareket.matches; // hareket azaltma: otomatik geçiş hiç başlamaz
  let uzerinde = false;
  let odakta = false;

  const calisiyor = () => !kullaniciDurdu && !uzerinde && !odakta && !document.hidden;

  function zamanla() {
    clearTimeout(zaman);
    const acik = calisiyor();
    if (acik) zaman = setTimeout(() => goster(aktif + 1), SURE);
    // Kendiliğinden dönerken ekran okuyucuyu her kartta konuşturma.
    sahne.setAttribute("aria-live", acik ? "off" : "polite");
  }

  function animasyon(k, sinif) {
    k.classList.remove(sinif);
    void k.offsetWidth; // aynı sınıfı art arda yeniden başlat
    k.classList.add(sinif);
  }

  function goster(yeni) {
    yeni = ((yeni % n) + n) % n;
    if (yeni !== aktif) {
      aktif = yeni;
      kartlar.forEach((k, i) => {
        const onceki = Number(k.dataset.konum);
        const konum = (i - aktif + n) % n;
        k.dataset.konum = String(konum);
        k.setAttribute("aria-hidden", konum === 0 ? "false" : "true");
        if (azHareket.matches) return;
        // Öndeki kart aşağı süzülüp destenin arkasına geçer.
        if (onceki === 0 && konum === n - 1) animasyon(k, "cikiyor");
      });
      noktalar.forEach((d, i) => d.setAttribute("aria-current", i === aktif ? "true" : "false"));
    }
    zamanla();
  }

  kartlar.forEach(k => k.addEventListener("animationend", () => k.classList.remove("cikiyor")));

  function dugmeGuncelle() {
    durDugme.dataset.durum = kullaniciDurdu ? "durdu" : "calisiyor";
    durDugme.setAttribute("aria-label", kullaniciDurdu ? "Otomatik geçişi başlat" : "Otomatik geçişi durdur");
  }

  // Tıklama: her tıkta sıradaki kart öne gelir.
  sahne.addEventListener("click", () => goster(aktif + 1));

  noktalar.forEach((d, i) => d.addEventListener("click", () => goster(i)));

  durDugme.addEventListener("click", () => {
    kullaniciDurdu = !kullaniciDurdu;
    // Açıkça başlatıldıysa fare/odak beklemeden dön.
    if (!kullaniciDurdu) { uzerinde = false; odakta = false; }
    dugmeGuncelle();
    zamanla();
  });

  kok.addEventListener("keydown", (e) => {
    const noktada = noktalar.includes(document.activeElement);
    let hedef = null;
    if (e.key === "ArrowRight") hedef = aktif + 1;
    else if (e.key === "ArrowLeft") hedef = aktif - 1;
    else if (e.key === "Home") hedef = 0;
    else if (e.key === "End") hedef = n - 1;
    else if ((e.key === "Enter" || e.key === " ") && e.target === sahne) hedef = aktif + 1;
    if (hedef === null) return;
    e.preventDefault();
    goster(hedef);
    if (noktada) noktalar[aktif].focus();
  });

  kok.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") { uzerinde = true; zamanla(); } });
  kok.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") { uzerinde = false; zamanla(); } });
  // Yalnız klavye odağı durdurur (fareyle tıklanan düğme :focus-visible olmaz).
  kok.addEventListener("focusin", (e) => { if (e.target.matches(":focus-visible")) { odakta = true; zamanla(); } });
  kok.addEventListener("focusout", (e) => { if (!kok.contains(e.relatedTarget)) { odakta = false; zamanla(); } });
  document.addEventListener("visibilitychange", zamanla);
  azHareket.addEventListener?.("change", () => { if (azHareket.matches) { kullaniciDurdu = true; dugmeGuncelle(); zamanla(); } });

  kok.querySelector(".v2-kartlar__alt").hidden = false;
  dugmeGuncelle();
  zamanla();
})();
