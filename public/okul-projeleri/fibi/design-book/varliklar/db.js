// Fibi Design Book: büyük görünüm (dialog), kimlik kopyalama, menüde etkin bölüm. Kütüphane yok.
(function () {
  "use strict";
  var dlg = document.querySelector("dialog.buyuk");
  var linkler = Array.prototype.slice.call(document.querySelectorAll("a[data-buyuk]"));
  var sira = -1;
  var acan = null;

  function goster(i) {
    if (!dlg || i < 0 || i >= linkler.length) return;
    sira = i;
    var a = linkler[i];
    var img = dlg.querySelector(".buyuk-gorsel img");
    img.removeAttribute("src");
    img.alt = a.dataset.kimlik + ": " + a.dataset.baslik;
    img.src = a.getAttribute("href");
    dlg.querySelector(".b-kimlik").textContent = a.dataset.kimlik;
    var durum = dlg.querySelector(".b-durum");
    durum.textContent = a.dataset.durum;
    durum.className = "b-durum durum d-" + ({ "Seçildi": "secildi", "Aday": "aday", "Konsept": "konsept", "Taslak": "taslak", "Bekliyor": "bekliyor" }[a.dataset.durum] || "taslak");
    dlg.querySelector(".b-baslik").textContent = a.dataset.baslik;
    dlg.querySelector(".b-olcu").textContent = a.dataset.olcu;
    dlg.querySelector(".b-sira").textContent = (i + 1) + " / " + linkler.length;
    dlg.querySelector(".b-onceki").disabled = i === 0;
    dlg.querySelector(".b-sonraki").disabled = i === linkler.length - 1;
  }

  if (dlg && typeof dlg.showModal === "function") {
    linkler.forEach(function (a, i) {
      a.addEventListener("click", function (ev) {
        if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.button !== 0) return;
        ev.preventDefault();
        acan = a;
        goster(i);
        document.documentElement.classList.add("kilit");
        dlg.showModal();
        dlg.querySelector(".b-kapat").focus();
      });
    });
    dlg.querySelector(".b-kapat").addEventListener("click", function () { dlg.close(); });
    dlg.querySelector(".b-onceki").addEventListener("click", function () { goster(sira - 1); });
    dlg.querySelector(".b-sonraki").addEventListener("click", function () { goster(sira + 1); });
    dlg.addEventListener("keydown", function (ev) {
      if (ev.key === "ArrowLeft") { ev.preventDefault(); goster(sira - 1); }
      else if (ev.key === "ArrowRight") { ev.preventDefault(); goster(sira + 1); }
    });
    dlg.addEventListener("click", function (ev) {
      if (ev.target === dlg || ev.target.classList.contains("buyuk-gorsel")) dlg.close();
    });
    dlg.addEventListener("close", function () {
      dlg.querySelector(".buyuk-gorsel img").removeAttribute("src");
      document.documentElement.classList.remove("kilit");
      if (acan) acan.focus();
    });
  }

  // Kimliği panoya kopyala
  var bildirim = document.querySelector(".bildirim");
  var zaman = null;
  function bildir(metin) {
    if (!bildirim) return;
    bildirim.textContent = metin;
    bildirim.classList.add("gorunur");
    clearTimeout(zaman);
    zaman = setTimeout(function () { bildirim.classList.remove("gorunur"); }, 1600);
  }
  document.addEventListener("click", function (ev) {
    var b = ev.target.closest ? ev.target.closest("button.kimlik") : null;
    if (!b) return;
    var k = b.dataset.kimlik;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(k).then(function () { bildir(k + " kopyalandı"); }, function () { bildir(k); });
    } else {
      bildir(k);
    }
  });

  // Menüde etkin bölüm: kaydırmaya göre, menünün altına ulaşmış son bölüm
  var menu = document.querySelectorAll(".menu a");
  var bolumler = Array.prototype.slice.call(document.querySelectorAll("section.bolum"));
  var menuEl = document.querySelector(".menu");
  if (menu.length && bolumler.length && menuEl) {
    var harita = {};
    menu.forEach(function (a) { harita[a.getAttribute("href").slice(1)] = a; });
    var onceki = null;
    var bekliyor = false;
    var guncelle = function () {
      bekliyor = false;
      var esik = menuEl.offsetHeight + 48;
      var secili = null;
      bolumler.forEach(function (s) { if (s.getBoundingClientRect().top <= esik) secili = s; });
      // Menü yapıştıysa ama ilk bölüme henüz inilmediyse ilk bölüm etkin sayılır
      if (!secili && menuEl.getBoundingClientRect().top <= 0) secili = bolumler[0];
      var a = secili ? harita[secili.id] : null;
      if (a === onceki) return;
      menu.forEach(function (x) { x.classList.remove("etkin"); x.removeAttribute("aria-current"); });
      onceki = a;
      if (a) {
        a.classList.add("etkin");
        a.setAttribute("aria-current", "true");
        var ul = a.closest("ul");
        if (ul) ul.scrollTo({ left: Math.max(0, a.offsetLeft - 24), behavior: "auto" });
      }
    };
    var iste = function () { if (!bekliyor) { bekliyor = true; window.requestAnimationFrame(guncelle); } };
    window.addEventListener("scroll", iste, { passive: true });
    window.addEventListener("resize", iste);
    guncelle();
  }
})();
