// Hareket azaltma sınaması (olc.py "jsdosya", iki kez çağrılır): hareket yazan her şeyin anlık izi.
// İlk çağrı izi saklar ve null döner; ikinci çağrı aynı mı diye bakar.
(() => {
  const iz = [...document.querySelectorAll('[data-hero] [transform], .bust [transform], .boya-perde')]
    .map((e) => (e.getAttribute('transform') || '') + (e.getAttribute('y') || '')).join('|') +
    '#' + [...document.querySelectorAll('.levha__metin span')].map((s) => s.className + getComputedStyle(s).filter).join('');
  if (window.__iz === undefined) { window.__iz = iz; return null; }
  return window.__iz === iz;
})()
