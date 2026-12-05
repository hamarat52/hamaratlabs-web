// Ses durumu (olc.py "jsdosya"): basılı düğmeler (aria-pressed) ve çalan ses (kökteki data-konusan).
(() => {
  const k = document.querySelector('.sayfa') || document.querySelector('.svp') || document.querySelector('[data-hero]');
  const b = [...document.querySelectorAll('[data-avatar]')].filter((x) => x.getAttribute('aria-pressed') === 'true').map((x) => x.dataset.avatar);
  return { basili: b.join(',') || '-', calan: k.dataset.konusan || '-' };
})()
