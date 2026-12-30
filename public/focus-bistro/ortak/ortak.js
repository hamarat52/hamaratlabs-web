// Üç hikâyenin ortak çalışma zamanı. Sahne medyası yalnız görünürken oynar.
(() => {
  const azalt = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sinirla = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

  // Kliplerin kare ölçüsü, sayısı ve hızı (varlik/kedi/<ad>.webp)
  const KLIPLER = {
    yuru: { en: 420, boy: 380, kare: 24, sutun: 6, kps: 30 },
    otur: { en: 330, boy: 418, kare: 50, sutun: 10, kps: 11.94 },
    mest: { en: 330, boy: 506, kare: 34, sutun: 8, kps: 16 },
    uyu: { en: 440, boy: 252, kare: 28, sutun: 7, kps: 7.84 },
    tabela: { en: 494, boy: 420, kare: 48, sutun: 8, kps: 15 },
    yumak: { en: 496, boy: 264, kare: 108, sutun: 9, kps: 12 },
    yat: { en: 704, boy: 682, kare: 22, sutun: 6, kps: 14.67 },
    yatdur: { en: 704, boy: 682, kare: 32, sutun: 8, kps: 7.64 },
    yatmest: { en: 704, boy: 682, kare: 30, sutun: 6, kps: 12.5 }
  };
  const resimler = {};
  const varlik = new URL('../varlik/kedi/', document.currentScript.src);
  function resimAl(ad) {
    resimler[ad] ??= new Promise((oldu, olmadi) => {
      const r = new Image();
      r.onload = async () => {
        try { await r.decode(); } catch { /* Yüklenmiş resim çizilebilir. */ }
        oldu(r);
      };
      r.onerror = olmadi;
      r.src = new URL(`${ad}.webp`, varlik);
    });
    return resimler[ad];
  }

  /** Tuvalde bir klip oynatır. Yalnız ekrandayken çizer. */
  function klip(tuval) {
    const g = tuval.getContext('2d');
    let gorunur = false;
    let is = null; // { ad, resim, bas, dongu, bitti }
    let son = '';
    function ciz(ad, resim, i) {
      const { sutun } = KLIPLER[ad];
      const en = resim.naturalWidth / sutun;
      const boy = resim.naturalHeight / Math.ceil(KLIPLER[ad].kare / sutun);
      const ne = ad + i;
      if (ne === son) return;
      son = ne;
      // Kedi hep aynı yere basar: boyu uzun olan kare yukarı taşar
      if (tuval.width !== en) tuval.width = en;
      if (tuval.height !== boy) tuval.height = boy;
      g.clearRect(0, 0, en, boy);
      g.drawImage(resim, (i % sutun) * en, Math.floor(i / sutun) * boy, en, boy, 0, 0, en, boy);
    }
    function don(simdi) {
      if (!is) return;
      const { kare, kps } = KLIPLER[is.ad];
      is.bas ??= simdi;
      let i = Math.floor(((simdi - is.bas) / 1000) * kps);
      if (is.dongu) i %= kare;
      else if (i >= kare) {
        const { bitti } = is;
        ciz(is.ad, is.resim, kare - 1);
        is = null;
        bitti?.();
        return;
      }
      ciz(is.ad, is.resim, i);
      if (gorunur) requestAnimationFrame(don);
      else is.uyuyor = true;
    }
    const goz = new IntersectionObserver(
      ([{ isIntersecting }]) => {
        gorunur = isIntersecting;
        if (gorunur && is?.uyuyor) {
          is.uyuyor = false;
          requestAnimationFrame(don);
        }
      },
      { rootMargin: '120px' }
    );
    goz.observe(tuval);
    let sira = 0;
    return {
      get ad() {
        return is?.ad;
      },
      async oynat(ad, { dongu = true, bitti } = {}) {
        const benim = ++sira;
        const resim = await resimAl(ad);
        if (benim !== sira) return;
        if (azalt) {
          // Hareket istemeyen ziyaretçi tek, durağan bir kare görür
          is = null;
          ciz(ad, resim, dongu ? 0 : KLIPLER[ad].kare >> 1);
          if (!dongu) setTimeout(() => benim === sira && bitti?.(), 1600);
          return;
        }
        const calisiyor = is && !is.uyuyor;
        is = { ad, resim, bas: null, dongu, bitti };
        if (!calisiyor) requestAnimationFrame(don);
      },
      /** Tek kare: kaydırmanın sürdüğü yürüyüş için */
      async kare(ad, i) {
        const benim = ++sira;
        is = null;
        const resim = await resimAl(ad);
        if (benim === sira) ciz(ad, resim, i % KLIPLER[ad].kare);
      }
    };
  }

  /** Okşama: dokununca, üstünde gezinince ya da klavyeyle basınca `mest`, sonra eski hâline döner */
  function oksa(dugme, k, { dur, mest, once }) {
    let mesgul = false;
    let yol = 0;
    function sev() {
      if (mesgul) return;
      mesgul = true;
      once?.();
      k.oynat(mest, { dongu: false, bitti: () => { mesgul = false; k.oynat(dur); } }); // prettier-ignore
    }
    dugme.addEventListener('click', sev);
    dugme.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      yol += Math.abs(e.movementX);
      if (yol > 110) {
        yol = 0;
        sev();
      }
    });
    return sev;
  }

  // <canvas data-klip="otur"> yaklaşınca kendiliğinden oynar; <button class="klip" data-oksa> okşanır
  function klipleriKur() {
    for (const tuval of document.querySelectorAll('canvas[data-klip]')) {
      const ad = tuval.dataset.klip;
      const { en, boy } = KLIPLER[ad];
      [tuval.width, tuval.height] = [en, boy];
      const k = klip(tuval);
      tuval.klip = k;
      const yakin = new IntersectionObserver(
        ([{ isIntersecting }]) => {
          if (!isIntersecting) return;
          yakin.disconnect();
          k.oynat(ad);
        },
        { rootMargin: '700px' }
      );
      yakin.observe(tuval);
      const dugme = tuval.closest('[data-oksa]');
      if (dugme) tuval.sev = oksa(dugme, k, { dur: ad, mest: dugme.dataset.oksa });
    }
  }

  function videolariKur() {
    const goz = new IntersectionObserver(
      (olan) => {
        for (const { target, isIntersecting } of olan) {
          if (isIntersecting) target.play().catch(() => {});
          else target.pause();
        }
      },
      { threshold: 0.2 }
    );
    // Poster, video kadar olmasa da ağırdır: ekrana iki boy kala iner.
    const yaklasan = new IntersectionObserver(
      (olan) => {
        for (const { target, isIntersecting } of olan) {
          if (!isIntersecting) continue;
          yaklasan.unobserve(target);
          target.poster = target.dataset.poster;
        }
      },
      { rootMargin: '1200px' }
    );
    for (const v of document.querySelectorAll('video')) {
      v.muted = true;
      if (v.dataset.poster) yaklasan.observe(v);
      if (v.hasAttribute('data-sahne')) continue; // B'de seansı başlatınca oynar.
      if (azalt) v.controls = true; // isteyen kendisi oynatır
      else goz.observe(v);
    }
  }

  /** Yapışkan sahnenin ne kadarının geçildiği, 0..1 */
  const gecilen = (bolum) => {
    const { top, height } = bolum.getBoundingClientRect();
    return sinirla(-top / Math.max(1, height - innerHeight));
  };
  /** Kaydırınca ve boy değişince, karede en çok bir kez */
  function kaydirinca(is) {
    let bekliyor = false;
    const iste = () => {
      if (bekliyor) return;
      bekliyor = true;
      requestAnimationFrame(() => {
        bekliyor = false;
        is();
      });
    };
    addEventListener('scroll', iste, { passive: true });
    addEventListener('resize', iste);
    is();
  }

  const hazir = (is) => {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', is, { once: true });
    else is();
  };
  function kur() {
    if (!azalt) document.documentElement.classList.add('canli');
    klipleriKur();
    videolariKur();
    window.BistroHaber.kur();
  }
  window.Bistro = { azalt, sinirla, klip, oksa, resimAl, gecilen, kaydirinca, hazir, kur, KLIPLER };
})();
