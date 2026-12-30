// B · 25 dakika: kaydırma sayacı işletir. Kedi tezgâhta bir uçtan öbür uca yürür, kamera dükkâna yaklaşır, sonunda fiş çıkar.
window.Bistro.hazir(() => {
  const { azalt, sinirla, klip, gecilen, kaydirinca } = window.Bistro;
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
  if (azalt) {
    klip($('#yuruyen')).kare('yuru', 5);
    return;
  }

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

  let sonAn = null;
  function oyna() {
    const p = gecilen(seans);
    const u = sinirla((p - BASLA) / (BITTI - BASLA));
    const sn = Math.ceil((1 - u) * 1500);
    sayac.textContent = `${String(Math.floor(sn / 60)).padStart(2, '0')}:${String(sn % 60).padStart(2, '0')}`;
    masa.classList.toggle('acik', p > BASLA);
    const { top, bottom } = masa.getBoundingClientRect();
    const calissin = p > BASLA && top < innerHeight && bottom > 0;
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
    const x = -0.35 * kedi + u * (en - 0.6 * kedi);
    yuruyenKap.style.transform = `translateX(${x}px)`;
    yuruyen.kare('yuru', Math.floor(((x + kedi) / (kedi * 0.88 * 0.432)) * 24));
  }
  kaydirinca(oyna);

  // "Dükkânı aç" ilk dakikaya kaydırır
  $('#ac').addEventListener('click', (e) => {
    e.preventDefault();
    scrollTo({ top: seans.offsetTop + yolPayi(23.4) * (seans.offsetHeight - innerHeight), behavior: 'smooth' });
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
