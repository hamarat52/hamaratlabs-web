// Konuşma boyunca tasvir çizimlerinin kutularında kaldığını izler (olc.py "jsdosya"; Promise, awaitPromise ile).
// 3 sn boyunca her karede her tasvirin çizim sınırını ölçer; en kötü taşmayı (px) ve çakışmayı döndürür.
new Promise((bitti) => {
  const tasvirler = [...document.querySelectorAll('.tasvir')];
  const enKotu = {};
  let cakisma = 0;
  let kare = 0;
  const sinir = (b) => {
    let x1 = Infinity, y1 = Infinity, x2 = -Infinity, y2 = -Infinity;
    [...b.querySelector('svg').children].filter((e) => e.tagName !== 'defs').forEach((e) => {
      const q = e.getBoundingClientRect();
      if (!q.width && !q.height) return;
      x1 = Math.min(x1, q.left); y1 = Math.min(y1, q.top); x2 = Math.max(x2, q.right); y2 = Math.max(y2, q.bottom);
    });
    return { x1, y1, x2, y2 };
  };
  const bas = performance.now();
  const adim = () => {
    kare += 1;
    const c = tasvirler.map((b) => {
      const k = b.getBoundingClientRect();
      const s = sinir(b);
      const tasma = Math.max(0, k.left - s.x1, s.x2 - k.right, k.top - s.y1, s.y2 - k.bottom);
      const id = b.dataset.avatar;
      enKotu[id] = Math.max(enKotu[id] || 0, tasma);
      return s;
    });
    for (let i = 0; i < c.length; i += 1) for (let j = i + 1; j < c.length; j += 1) {
      if (Math.min(c[i].x2, c[j].x2) - Math.max(c[i].x1, c[j].x1) > 0 && Math.min(c[i].y2, c[j].y2) - Math.max(c[i].y1, c[j].y1) > 0) cakisma += 1;
    }
    if (performance.now() - bas < 3000) requestAnimationFrame(adim);
    else bitti({ kare, enKotuTasmaPx: Object.fromEntries(Object.entries(enKotu).map(([k, v]) => [k, +v.toFixed(2)])), cakismaKaresi: cakisma });
  };
  requestAnimationFrame(adim);
})
