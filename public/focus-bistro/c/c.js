// C · Bugün nasıl geçti?: cevap odadaki kediyi, sözünü ve altındaki bölümlerin sırasını değiştirir. Cevap saklanmaz.
window.Bistro.hazir(() => {
  const { azalt, klip, kaydirinca } = window.Bistro;
  const $ = (s) => document.querySelector(s);

  // Kliplerin çekimdeki ölçüsü: karenin eni ve yerin payı kedinin boyuna, durduğu yer karenin enine oranla
  const DURUS = {
    otur: { en: 300 / 380, x: 130 / 300, yer: 18 / 380, bas: 0.93 },
    mest: { en: 300 / 380, x: 130 / 300, yer: 18 / 380, bas: 0.93 },
    uyu: { en: 420 / 400, x: 200 / 420, yer: 18 / 400, bas: 0.5 },
    tabela: { en: 470 / 370, x: 130 / 470, yer: 18 / 370, bas: 0.93 },
    yumak: { en: 620 / 230, x: 90 / 620, yer: 18 / 230, bas: 1.05 }
  };
  const CEVAP = {
    telefon: {
      soz: 'Benim de patim hep yumağa gidiyor.',
      ek: 'Yumak orada duruyorsa pati gider. Sana kızacak değilim.',
      kedi: ['yumak'],
      sira: ['telefon', 'dukkan', 'fis', 'arkadas']
    },
    basla: {
      soz: 'Kapıyı açmak en zoru, bilirim.',
      ek: 'Tabelayı ben çeviririm. Sen yalnız otur, yeter.',
      kedi: ['tabela', 'otur'],
      sira: ['dukkan', 'fis', 'telefon', 'arkadas']
    },
    yorgun: {
      soz: 'O zaman gel, kıvrıl şuraya.',
      ek: 'Bugün bir şey yetiştirmen gerekmiyor. Dükkân bekler, küsmez.',
      kedi: ['uyu'],
      sira: ['arkadas', 'dukkan', 'telefon', 'fis']
    },
    iyi: {
      soz: 'Oh, içim ısındı.',
      ek: 'Böyle günlerin fişi de güzel çıkar. Anlat, dinliyorum.',
      kedi: ['mest', 'otur'],
      sira: ['fis', 'dukkan', 'arkadas', 'telefon']
    }
  };

  const oda = $('#oda');
  const kap = $('#odadaki');
  const kedi = klip(kap.querySelector('canvas'));
  let durus = 'otur';
  function yerlestir() {
    const { en, x, yer, bas } = DURUS[durus];
    const genis = innerWidth >= 900;
    // Telefonda yumağın çevresindeki saydam alan değil, kedi ve yumak öne çıksın.
    const boy = genis ? 300 : durus === 'yumak' ? innerWidth / 1.92 : 230;
    const w = en * boy;
    const zemin = oda.offsetHeight * (genis ? 0.09 : durus === 'yumak' ? 0.105 : 0.085);
    const nerede = durus === 'yumak' ? (genis ? innerWidth / 2 - 330 : 52) : genis ? innerWidth / 2 - 150 : 116;
    Object.assign(kap.style, { width: `${w}px`, left: `${nerede - x * w}px`, bottom: `${zemin - yer * boy}px` });
    // Balon başının hemen üstünde durur
    $('.sohbet').style.bottom = `${zemin + boy * bas + 26}px`;
    oda.style.setProperty('--kuyruk', `${Math.round(nerede - $('.sohbet').offsetLeft + 0.13 * boy)}px`);
  }
  // Sırayla oynar, sonuncusu döner
  function oynat([ilk, ...sonra]) {
    durus = ilk;
    kedi.oynat(ilk, sonra.length ? { dongu: false, bitti: () => oynat(sonra) } : {});
    requestAnimationFrame(yerlestir);
  }
  yerlestir();
  addEventListener('resize', yerlestir);
  new IntersectionObserver(
    ([{ isIntersecting }], goz) => {
      if (!isIntersecting) return;
      goz.disconnect();
      if (durus === 'otur') oynat(['otur']);
    },
    { rootMargin: '500px' }
  ).observe(oda);

  const [senin, cevap, degistir] = [$('#senin'), $('#cevap'), $('.degistir')];
  const yeniden = (el, sinif) => {
    el.classList.remove('belirir', 'sonra');
    void el.offsetWidth;
    el.classList.add(...sinif.split(' '));
  };
  const bolumler = $('#bolumler');
  for (const dugme of document.querySelectorAll('[data-cevap]')) {
    dugme.addEventListener('click', () => {
      const { soz, ek, kedi: hareket, sira } = CEVAP[dugme.dataset.cevap];
      for (const b of document.querySelectorAll('[data-cevap]')) b.setAttribute('aria-pressed', b === dugme);
      senin.textContent = dugme.textContent;
      senin.hidden = degistir.hidden = false;
      cevap.querySelector('h2').textContent = soz;
      cevap.querySelector('p').textContent = ek;
      yeniden(senin, 'belirir');
      yeniden(cevap, 'belirir sonra');
      for (const ad of sira) bolumler.append(bolumler.querySelector(`[data-bolum="${ad}"]`));
      oda.scrollIntoView({ block: 'start', behavior: azalt ? 'auto' : 'smooth' });
      cevap.focus({ preventScroll: true });
      setTimeout(() => oynat(hareket), azalt ? 0 : 500);
    });
  }

  // Tabela: dükkân açılır ve kapanır
  const tabela = $('#tabela');
  tabela.addEventListener('click', () => {
    const acik = tabela.getAttribute('aria-pressed') !== 'true';
    tabela.setAttribute('aria-pressed', acik);
    tabela.setAttribute('aria-label', acik ? 'Tabelayı çevir, dükkânı kapat' : 'Tabelayı çevir, dükkânı aç');
    tabela.parentElement.classList.toggle('acik', acik);
  });

  // Arkadaşın görünüşü
  const secilen = $('#secilen');
  for (const b of document.querySelectorAll('[data-tip]')) {
    b.addEventListener('click', () => {
      for (const o of document.querySelectorAll('[data-tip]')) o.setAttribute('aria-pressed', o === b);
      const kucuk = b.querySelector('img');
      secilen.src = kucuk.src;
      secilen.alt = kucuk.alt;
      yeniden(secilen, 'belirir');
    });
  }

  const gece = $('.gece');
  const ust = $('.ust');
  kaydirinca(() => ust.classList.toggle('gecede', gece.getBoundingClientRect().top < 40));

  $('#haber').addEventListener('yazildi', () => {
    const k = $('#bekleyen').klip;
    k.oynat('mest', { dongu: false, bitti: () => k.oynat('otur') });
  });
});
