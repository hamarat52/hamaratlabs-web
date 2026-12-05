// Tasvirlerin telefonda çakışmadığının ölçüsü (olc.py "jsdosya" adımı).
// Her .tasvir düğmesinin kutusu ile içindeki çizimin gerçek sınırı (svg'nin defs dışındaki tüm alt öğeleri,
// dönüşümler dahil, kırpma uygulanmadan) karşılaştırılır; ayrıca çizimler birbirine biniyor mu bakılır.
(() => {
  const r = (b) => ({ x: +b.left.toFixed(1), y: +b.top.toFixed(1), sag: +b.right.toFixed(1), alt: +b.bottom.toFixed(1) });
  const tasvirler = [...document.querySelectorAll('.tasvir')].map((b) => {
    const kutu = b.getBoundingClientRect();
    let x1 = Infinity, y1 = Infinity, x2 = -Infinity, y2 = -Infinity;
    [...b.querySelector('svg').children].filter((e) => e.tagName !== 'defs').forEach((e) => {
      const q = e.getBoundingClientRect();
      if (!q.width && !q.height) return;
      x1 = Math.min(x1, q.left); y1 = Math.min(y1, q.top); x2 = Math.max(x2, q.right); y2 = Math.max(y2, q.bottom);
    });
    const cizim = { left: x1, top: y1, right: x2, bottom: y2 };
    const pay = 0.5;
    return {
      id: b.dataset.avatar,
      kutu: r(kutu),
      cizim: r(cizim),
      icinde: x1 >= kutu.left - pay && x2 <= kutu.right + pay && y1 >= kutu.top - pay && y2 <= kutu.bottom + pay,
      kutuG: Math.round(kutu.width), kutuY: Math.round(kutu.height)
    };
  });
  const cakisma = [];
  for (let i = 0; i < tasvirler.length; i += 1) {
    for (let j = i + 1; j < tasvirler.length; j += 1) {
      const a = tasvirler[i].cizim, b = tasvirler[j].cizim;
      const ust = Math.min(a.sag, b.sag) - Math.max(a.x, b.x);
      const dik = Math.min(a.alt, b.alt) - Math.max(a.y, b.y);
      if (ust > 0 && dik > 0) cakisma.push(`${tasvirler[i].id}-${tasvirler[j].id} ${ust.toFixed(1)}px`);
    }
  }
  return { tasvirler, cakisma };
})()
