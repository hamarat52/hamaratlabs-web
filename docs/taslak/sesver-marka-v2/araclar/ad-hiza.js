// Ad satırı ile tasvirlerin hizası (olc.py "jsdosya"): her tasvirin ve kendi adının yatay merkezi,
// vurgulanan (kehribar) adın ve basılı tasvirin merkezi. Sütun genişliği içinde aynı mı?
(() => {
  const r = (e) => { const b = e.getBoundingClientRect(); return { x: +(b.left + b.width / 2).toFixed(1), w: +b.width.toFixed(1) }; };
  const satir = [...document.querySelectorAll('.tasvir')].map((t) => {
    const ad = document.querySelector(`.adlar [data-ad='${t.dataset.avatar}']`);
    const a = r(t), b = r(ad);
    // Yazının kendisinin çizildiği yer (kutu değil): metin aralığının sınırı.
    const rg = document.createRange(); rg.selectNodeContents(ad); const m = rg.getBoundingClientRect();
    const metinX = +(m.left + m.width / 2).toFixed(1);
    return { id: t.dataset.avatar, tasvirX: a.x, adX: b.x, metinX, fark: +(metinX - a.x).toFixed(1), ayniSutun: Math.abs(metinX - a.x) < a.w / 2, metin: ad.textContent };
  });
  const basili = document.querySelector(".tasvir[aria-pressed='true']");
  const kehribar = [...document.querySelectorAll('.adlar li')].filter((li) => getComputedStyle(li).color === 'rgb(242, 193, 78)');
  const vurgu = basili && kehribar.length === 1 ? (() => {
    const rg = document.createRange(); rg.selectNodeContents(kehribar[0]); const m = rg.getBoundingClientRect();
    const mx = +(m.left + m.width / 2).toFixed(1);
    return { basiliX: r(basili).x, vurguX: r(kehribar[0]).x, vurguMetinX: mx, vurguId: kehribar[0].dataset.ad, ayniSutun: Math.abs(r(basili).x - mx) < r(basili).w / 2 };
  })() : { basili: Boolean(basili), kehribar: kehribar.length };
  return { dir: document.documentElement.dir, satir, vurgu };
})()
