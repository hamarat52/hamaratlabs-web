// Tek adres, üç hikâye: her açılışta öncekinden farklı biri gelir; ?h=a, ?h=b, ?h=c o hikâyeyi açar.
// Yalnız seçilen hikâyenin dosyaları iner. Cihazda tek kayıt durur: son hikâyenin harfi.
(async () => {
  const HARFLER = ['a', 'b', 'c'];
  const ANAHTAR = 'focus-bistro:son-hikaye';
  const TEMA = { a: '#15151c', b: '#ffffff', c: '#f7c9b4' };
  const istenen = new URLSearchParams(location.search).get('h');
  let son;
  try { son = localStorage.getItem(ANAHTAR); } catch { /* Depolama engelliyse sayfa yine açılır. */ }
  const adaylar = HARFLER.filter((h) => h !== son);
  const harf = HARFLER.includes(istenen) ? istenen : adaylar[Math.floor(Math.random() * adaylar.length)];
  const ozet = document.querySelector('#yalin');
  const betik = (yol) => new Promise((oldu, hata) => {
    const el = document.createElement('script');
    el.src = yol;
    el.onload = oldu;
    el.onerror = hata;
    document.head.append(el);
  });
  const stil = document.createElement('link');
  stil.rel = 'stylesheet';
  stil.href = `${harf}/${harf}.css`;
  document.documentElement.dataset.h = harf;
  try {
    const [govde] = await Promise.all([
      fetch(`${harf}/govde.txt`).then((r) => {
        if (!r.ok) throw new Error(`Hikâye HTTP ${r.status}`);
        return r.text();
      }),
      new Promise((oldu, hata) => {
        stil.onload = oldu;
        stil.onerror = hata;
        document.head.append(stil);
      }),
      betik('ortak/haber.js'),
      betik('ortak/ortak.js')
    ]);
    const sablon = document.createElement('template');
    sablon.innerHTML = govde;
    document.documentElement.classList.add('hazirlaniyor');
    document.body.append(sablon.content);
    window.Bistro.kur();
    await betik(`${harf}/${harf}.js`);
    const renk = document.createElement('meta');
    renk.name = 'theme-color';
    renk.content = TEMA[harf];
    document.head.append(renk);
    document.documentElement.classList.remove('hazirlaniyor');
    try { localStorage.setItem(ANAHTAR, harf); } catch { /* Kayıt kapalıysa sorun değil. */ }
    if (location.hash === '#haber') document.querySelector('.ust a[href="#haber"]').click();
  } catch (hata) {
    // Dosya inmezse okunur özet kalır.
    console.error('Focus Bistro açılamadı.', hata);
    stil.disabled = true;
    document.documentElement.classList.remove('hazirlaniyor');
    document.body.replaceChildren(ozet);
    ozet.hidden = false;
    document.querySelector('#acilis-hata').hidden = false;
  }
})();
