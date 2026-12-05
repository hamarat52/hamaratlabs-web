// Bütün sayfanın görünür kelime sayısı ve aktarılan bayt (olc.py "jsdosya" adımı).
// Görünüm alanına bakmadan, görünür (display/visibility/opaklık) bütün metin düğümleri; imza tek kelime.
// Aktarılan: Resource Timing transferSize (aynı köken) + belge; mp3/mp4 ayrı sayılır.
(() => {
  const isWord = (x) => /[\p{L}\p{N}]/u.test(x);
  const op = (el) => { let o = 1; for (let e = el; e; e = e.parentElement) o *= parseFloat(getComputedStyle(e).opacity); return o; };
  const sayilan = new Set();
  const kelimeler = [];
  const bolum = {};
  const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (tw.nextNode()) {
    const n = tw.currentNode; const txt = n.textContent.trim(); if (!txt) continue;
    const el = n.parentElement; if (!el || el.closest('script, style, noscript, svg, [hidden]')) continue;
    const cs = getComputedStyle(el); if (cs.visibility === 'hidden' || cs.display === 'none') continue;
    if (op(el) < 0.05) continue;
    const r = document.createRange(); r.selectNodeContents(n);
    if (![...r.getClientRects()].some((b) => b.width > 0 && b.height > 0)) continue;
    let w = txt.split(/\s+/).filter(isWord);
    const tek = el.closest('[data-tek-kelime]');
    if (tek) { if (sayilan.has(tek)) continue; sayilan.add(tek); w = [tek.textContent.trim()]; }
    kelimeler.push(...w);
    const b = el.closest('section[id], .bolum, footer, .y1');
    const ad = b ? (b.id || b.className.split(' ').pop()) : 'diger';
    bolum[ad] = (bolum[ad] || 0) + w.length;
  }
  const kaynak = performance.getEntriesByType('resource');
  const nav = performance.getEntriesByType('navigation')[0];
  const ortam = kaynak.filter((k) => /\.(mp3|mp4)(\?|$)/.test(k.name));
  const diger = kaynak.filter((k) => !/\.(mp3|mp4)(\?|$)/.test(k.name));
  const top = (a) => a.reduce((s, k) => s + (k.transferSize || 0), 0);
  return {
    kelime: kelimeler.length, bolum,
    aktarilan_kb: +((top(diger) + (nav ? nav.transferSize : 0)) / 1024).toFixed(1),
    ortam_kb: +(top(ortam) / 1024).toFixed(1),
    dosyalar: diger.map((k) => k.name.split('/').slice(-2).join('/') + ' ' + (k.transferSize / 1024).toFixed(1)),
    scrollHeight: document.documentElement.scrollHeight, innerHeight, ekran: +(document.documentElement.scrollHeight / innerHeight).toFixed(2),
    scrollWidth: document.documentElement.scrollWidth, innerWidth
  };
})()
