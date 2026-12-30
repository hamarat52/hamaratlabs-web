// Yalnız ilk fiziksel inişte. Yukarı ve erişilebilir geçişlere dokunmaz.
// Dokunmatik savurma eşiği bir karede aşarsa doğal kaydırmayı kısa süre eşiğe düzeltir.
export function durakKur(hareketiAzalt) {
  const SURE = 1050;
  let kullanildi = false;
  let bitis = 0;
  let zamanlayici;
  let asagi = 0;
  let parmak;
  let onceki = scrollY;
  let hedef = Infinity;
  let tekerIzleniyor = false;

  function izle(izlensin) {
    if (tekerIzleniyor === izlensin) return;
    tekerIzleniyor = izlensin;
    if (izlensin) addEventListener('wheel', tekeriKarsila, { passive: false, capture: true });
    else removeEventListener('wheel', tekeriKarsila, true);
  }
  function birak() {
    clearTimeout(zamanlayici);
    bitis = asagi = 0;
    izle(false);
  }
  function tut(simdi) {
    // İlk konum düzeltmesinden önce kurulur: sonraki kod hata verse de durak açılır.
    kullanildi = true;
    bitis = simdi + SURE;
    zamanlayici = setTimeout(birak, SURE);
  }
  function tekeriKarsila(e) {
    if (!e.isTrusted || !e.cancelable || e.ctrlKey || e.deltaY <= 0 || hareketiAzalt.matches) return;
    const simdi = performance.now();
    const asacak = !kullanildi && e.deltaMode === 0 && scrollY < hedef && scrollY + e.deltaY >= hedef;
    if (!asacak && !(bitis > simdi && scrollY >= hedef - 1)) return;
    e.preventDefault();
    if (asacak) {
      tut(simdi);
      scrollTo({ top: hedef, behavior: 'instant' });
    }
  }
  function yon(delta) {
    if (delta < 0) birak();
    else if (delta > 0) asagi = performance.now() + 1600;
  }
  const pasif = { passive: true, capture: true };
  addEventListener('wheel', (e) => {
    if (e.isTrusted && !e.ctrlKey) yon(e.deltaY);
  }, pasif);
  addEventListener('touchstart', (e) => {
    parmak = e.isTrusted && e.touches.length === 1 && !e.target.closest('a,button,input') ? e.touches[0].clientY : undefined;
    if (parmak === undefined) birak();
  }, pasif);
  addEventListener('touchmove', (e) => {
    if (parmak === undefined || e.touches.length !== 1) return;
    const y = e.touches[0].clientY;
    if (Math.abs(parmak - y) < 2) return;
    yon(parmak - y);
    parmak = y;
  }, pasif);
  for (const olay of ['keydown', 'focusin', 'alana-gidiliyor', 'pagehide']) addEventListener(olay, birak, true);
  addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse') birak(); }, pasif);
  hareketiAzalt.addEventListener('change', birak);

  return function konum(y, esik) {
    if ((kullanildi && bitis === 0) || hareketiAzalt.matches) return y;
    hedef = esik;
    const simdi = performance.now();
    if (bitis && (simdi >= bitis || y < hedef - 1)) birak();
    if (!kullanildi && asagi > simdi && onceki < hedef && y >= hedef) tut(simdi);
    onceki = y;
    // Engelleme yapabilen tekerlek dinleyicisi yalnızca son iki ekran boyunda ve durakta etkin.
    izle(bitis > simdi || (!kullanildi && y < hedef && hedef - y <= 2 * innerHeight));
    if (bitis && y > hedef) {
      scrollTo({ top: hedef, behavior: 'instant' });
      return hedef;
    }
    return y;
  };
}
