// B · 25 dakika: kaydırma sayacı işletir. Kedi tezgâhta bir uçtan öbür uca yürür, kamera dükkâna yaklaşır, sonunda fiş çıkar.
window.Bistro.hazir(() => {
  const { azalt, sinirla, klip, kaydirinca } = window.Bistro;
  const $ = (s) => document.querySelector(s);

  // --- Büyüme kaydırıcısı: ilk günün resmi solar, büyümüş dükkân altından çıkar ---
  const buyut = $('#buyut');
  const ilkGun = $('.resimler img');
  function buyutuldu() {
    const v = +buyut.value / 100;
    ilkGun.style.opacity = 1 - sinirla((v - 0.08) / 0.8);
    ilkGun.style.transform = `scale(${1 - 0.18 * v})`;
    buyut.setAttribute('aria-valuetext', v < 0.3 ? 'İlk gün' : v < 0.75 ? 'Büyüyor' : 'Epey odak sonra');
  }
  buyut.addEventListener('input', buyutuldu);
  buyutuldu();

  $('#haber').addEventListener('yazildi', () => {
    const k = $('#bekleyen').klip;
    k.oynat('mest', { dongu: false, bitti: () => k.oynat('otur') });
  });
  const hareketiAzalt = matchMedia('(prefers-reduced-motion: reduce)');
  const seans = $('#seans');
  const masa = $('.masa');
  const anlar = [...document.querySelectorAll('.an')].map((el) => ({ el, dk: +el.dataset.dk }));
  const sayac = $('#sayac');
  const kamera = $('.kamera');
  const video = $('#ilk');
  const yuruyenKap = $('.yuruyen');
  const yuruyen = klip($('#yuruyen'));
  const yumusak = (u) => u * u * (3 - 2 * u);
  // Yolun ilk parçası açılış ekranıdır; sayaç ondan sonra işler, son parçada 00:00 durur
  const [BASLA, BITTI] = [0.05, 0.96];
  const yolPayi = (dk) => BASLA + (1 - dk / 25) * (BITTI - BASLA);

  // 100svh tarayıcı çubuğu oynadığında da sabit. Eski 620svh yol birimini aynen koru.
  const eskiYol = () => seans.offsetHeight * (620 / 815);
  let konum = (y) => y;
  let kutlama;
  let animasyonlar = [];
  let oynamaSayisi = 0;
  let hazir = true;
  function sakinles() {
    for (const animasyon of animasyonlar) animasyon.cancel();
    animasyonlar = [];
  }
  function canlandir(el, kareler, secenek) {
    animasyonlar.push(el.animate(kareler, secenek));
  }
  function kutla(tamam, ekranda) {
    masa.classList.toggle('sifir', tamam);
    if (!tamam || !ekranda || hareketiAzalt.matches) sakinles();
    if (tamam && ekranda && hazir && kutlama && oynamaSayisi < 2 && !hareketiAzalt.matches) {
      hazir = false;
      oynamaSayisi++;
      kutlama();
    }
  }
  import('./kutlama.js')
    .then(({ kur }) => kur({ masa, sayac: sayac.parentElement, canlandir }))
    .then((oynat) => {
      kutlama = oynat;
      masa.classList.add('kutlama-hazir');
      if (!hareketiAzalt.matches) oyna();
    })
    .catch(() => { /* Görsel yüklenemezse sayaç ve fiş yine çalışır. */ });
  if (azalt) {
    yuruyen.kare('yuru', 5);
    masa.classList.add('sifir');
  }
  import('./durak.js').then(({ durakKur }) => {
    konum = durakKur(hareketiAzalt);
    oyna();
  }).catch(() => {});
  hareketiAzalt.addEventListener('change', () => {
    document.documentElement.classList.toggle('canli', !hareketiAzalt.matches);
    if (hareketiAzalt.matches) {
      sakinles();
      video.pause();
      masa.classList.add('sifir');
    } else oyna();
  });

  let sonAn = null;
  function oyna() {
    if (hareketiAzalt.matches) return;
    const y = scrollY;
    const basY = y + seans.getBoundingClientRect().top;
    const yol = eskiYol();
    const hedef = Math.ceil(basY + BITTI * yol);
    const gecerliY = konum(y, hedef);
    const tamam = gecerliY >= hedef - 0.5;
    const p = tamam ? BITTI : sinirla((gecerliY - basY) / yol, 0, BITTI);
    if (p < BITTI - 0.02) hazir = true;
    const u = sinirla((p - BASLA) / (BITTI - BASLA));
    const sn = Math.ceil((1 - u) * 1500);
    sayac.textContent = `${String(Math.floor(sn / 60)).padStart(2, '0')}:${String(sn % 60).padStart(2, '0')}`;
    masa.classList.toggle('acik', p > BASLA);
    const { top, bottom } = masa.getBoundingClientRect();
    const calissin = p > BASLA && !tamam && top < innerHeight && bottom > 0;
    if (calissin && video.paused) video.play().catch(() => {});
    else if (!calissin && !video.paused) video.pause();
    const simdi = anlar.filter(({ dk }) => p >= (dk === 25 ? 0 : yolPayi(dk) - 0.012)).at(-1);
    if (simdi !== sonAn) {
      sonAn?.el.classList.remove('simdi');
      simdi.el.classList.add('simdi');
      sonAn = simdi;
    }
    // Yaklaşır, orada kalır, sonda uzaklaşır. Dükkânın ortası resmin (%52, %45) noktasıdır
    const yakin = yumusak(sinirla((p - 0.07) / 0.3)) * (1 - 0.85 * yumusak(sinirla((p - 0.84) / 0.12)));
    const olcek = 1 + 1.35 * yakin;
    kamera.style.transform = `translate(-50%, -50%) scale(${olcek}) translate(${-2 * yakin}%, ${5 * yakin}%)`;
    // Kedi: attığı adım gittiği yola uyar
    const [en, kedi] = [innerWidth, yuruyenKap.offsetWidth];
    const x = -0.35 * kedi + u * (en - 0.65 * kedi - 10);
    yuruyenKap.style.transform = `translateX(${x}px)`;
    yuruyen.kare('yuru', Math.floor(((x + kedi) / (kedi * 0.88 * 0.432)) * 24));
    kutla(tamam, top >= -2 && bottom > 0);
  }
  kaydirinca(oyna);

  // "Dükkânı aç" ilk dakikaya kaydırır
  $('#ac').addEventListener('click', (e) => {
    if (hareketiAzalt.matches) return;
    e.preventDefault();
    scrollTo({ top: scrollY + seans.getBoundingClientRect().top + yolPayi(23.4) * eskiYol(), behavior: 'smooth' });
  });

  // Fiş bir kez çıkar
  const kagit = $('.kagit');
  const goz = new IntersectionObserver(
    ([{ isIntersecting }]) => {
      if (!isIntersecting) return;
      goz.disconnect();
      kagit.classList.add('cikti');
    },
    { rootMargin: '0px 0px -12% 0px' }
  );
  goz.observe($('.agiz'));
  // Üst düğmeyle gelen beklemez: fiş çıkmış olur, alan yerinde durur
  addEventListener('alana-gidiliyor', () => {
    goz.disconnect();
    kagit.classList.add('cikti', 'hemen');
  });
});
