// A · Akış: kaydırdıkça saat ilerler; kedi kaydırmayla yürüyüp büyür, kendiliğinden yatar; kepenk yine kaydırmayla iner.
window.Bistro.hazir(() => {
  const { azalt, sinirla, klip, oksa, resimAl, gecilen, kaydirinca } = window.Bistro;
  const $ = (s) => document.querySelector(s);
  const saat = $('#saat');
  const gonderiler = [...document.querySelectorAll('[data-saat]')];
  const dakika = (yazi) => yazi.split('.').reduce((s, d) => s * 60 + +d, 0);
  const yazi = (dk) => `${String(Math.floor(dk / 60) % 24).padStart(2, '0')}.${String(Math.floor(dk % 60)).padStart(2, '0')}`;

  // Saat iki gönderi arasında düz ilerler; hızlı kaydırınca hızlı geçer
  function saatiKur() {
    const orta = innerHeight * 0.55;
    let [onceki, sonraki] = [null, null];
    for (const g of gonderiler) {
      const { top } = g.getBoundingClientRect();
      if (top <= orta) onceki = { top, dk: dakika(g.dataset.saat) };
      else {
        sonraki = { top, dk: dakika(g.dataset.saat) };
        break;
      }
    }
    if (!onceki) saat.textContent = gonderiler[0].dataset.saat;
    else if (!sonraki) saat.textContent = yazi(Math.min(onceki.dk + 4, onceki.dk + (orta - onceki.top) / 200));
    else saat.textContent = yazi(onceki.dk + ((orta - onceki.top) / (sonraki.top - onceki.top)) * (sonraki.dk - onceki.dk));
  }

  const sahne = $('#sahne');
  const cam = $('.cam');
  const yatan = klip($('#yatan canvas'));
  oksa($('#yatan'), yatan, { dur: 'yatdur', mest: 'yatmest' });
  const gunduz = $('.gunduz');
  const cubuk = () => document.documentElement.classList.toggle('gunduzde', gunduz.getBoundingClientRect().top < 30);

  if (azalt) {
    yatan.oynat('yatdur');
    kaydirinca(() => {
      saatiKur();
      cubuk();
    });
    return;
  }

  const gezen = $('.gezen');
  const yuruyen = klip($('#yuruyen'));
  const akan = $('.zemin .sutun');
  const [kepenk, tente] = [$('.kepenk'), $('.tente')];
  // Sahnenin payları: yürür, yatar ve sevilir, kepenk iner, kapalı durur
  const [GELDI, INIYOR, INDI] = [0.3, 0.56, 0.86];
  const yumusak = (u) => u * u * (3 - 2 * u);
  let yatiyor = false;
  let hazir = false;
  new IntersectionObserver(
    ([{ isIntersecting }]) => {
      if (!isIntersecting || hazir) return;
      hazir = true;
      for (const ad of ['yuru', 'yat', 'yatdur', 'yatmest']) resimAl(ad);
    },
    { rootMargin: '1500px' }
  ).observe(sahne);

  function yatir(simdi) {
    if (simdi === yatiyor) return;
    yatiyor = simdi;
    cam.classList.toggle('yatiyor', simdi);
    gezen.style.visibility = simdi ? 'hidden' : '';
    if (simdi) yatan.oynat('yat', { dongu: false, bitti: () => yatiyor && yatan.oynat('yatdur') });
  }

  // Yatan kedinin bastığı yer klibin (230,6; 469) noktasıdır; yürüyen oraya, klipteki boyuna (411/370) varır
  const ADIM = 0.54 * 0.8; // bir devirde alınan yol, kedinin kendi boyuyla
  function oyna() {
    saatiKur();
    cubuk();
    const p = gecilen(sahne);
    const b = akan.offsetWidth / 390;
    const u = sinirla(p / GELDI);
    const olcek = (0.36 + (411 / 370 - 0.36) * yumusak(sinirla(u * 1.15 - 0.15))) * 1;
    const yatanUst = $('#yatan').offsetTop;
    const x = (230.6 - 235) * b + (1 - u) * (innerWidth / 2 + 170 * b);
    const y = yatanUst + 469 * b;
    // Tuvaldeki basma noktası: %48,8 ve %95,3
    gezen.style.opacity = p > 0.002 ? 1 : 0;
    gezen.style.transform = `translate(${x - (205 - 195) * b}px, ${y - 362 * b}px) scale(${-olcek}, ${olcek})`;
    if (!yatiyor && p < GELDI + 0.02) yuruyen.kare('yuru', Math.floor((((u * (innerWidth / 2 + 170 * b)) / (370 * 0.62 * b)) / ADIM) * 24));
    yatir(p >= GELDI);
    // Akış kedi yatana kadar kayar, sonra kımıldamaz
    akan.style.transform = `translateY(${-140 * b * yumusak(u)}px)`;
    const k = sinirla((p - INIYOR) / (INDI - INIYOR));
    tente.style.transform = `translateY(${-130 + 130 * yumusak(sinirla(k * 3.2))}%)`;
    kepenk.style.transform = `translateY(${-104 + 104 * k}%)`;
    $('.kart').style.opacity = k > 0.9 ? 0 : 1;
  }
  kaydirinca(oyna);

  // Adres yazılınca kapıda bekleyen kedi sevinir
  $('#haber').addEventListener('yazildi', () => {
    const k = $('#bekleyen').klip;
    k.oynat('mest', { dongu: false, bitti: () => k.oynat('otur') });
  });
});
