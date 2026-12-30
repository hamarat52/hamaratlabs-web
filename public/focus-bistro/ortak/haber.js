// Üç hikâyenin tek e-posta formu. Kayıt kapalıysa (ya da sunucuya ulaşılamazsa) form yerine kısa bir söz görünür;
// kayıt açılınca form kendiliğinden gelir, sayfanın yeniden yayımlanması gerekmez.
(() => {
  const UC = '/api/focus-bistro/haber';
  const ADRES = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;
  // Onay cümlesi değişirse functions/api/focus-bistro/haber.js içindeki sürüm de değişir.
  const ONAY = 'Focus Bistro çıkınca bu adrese e-posta gönderilmesini kabul ediyorum.';

  const FORM = `
    <div class="yaz">
      <label for="eposta">E-posta adresin</label>
      <div class="satir">
        <input id="eposta" type="email" inputmode="email" autocomplete="email" autocapitalize="off" spellcheck="false" maxlength="254" placeholder="adin@ornek.com" aria-describedby="haber-hata" />
        <button class="dugme" type="submit">Çıkınca haber ver</button>
      </div>
      <div class="tuzak" aria-hidden="true"><input id="fb-ek" type="text" tabindex="-1" autocomplete="off" /></div>
      <label class="onay" for="onay"><input id="onay" type="checkbox" aria-describedby="haber-hata" /><span>${ONAY}</span></label>
      <p class="hata" id="haber-hata" role="alert" hidden></p>
      <p class="soz">Başka bir şey için kullanmayız. <a href="gizlilik/" target="_blank" rel="noopener">Aydınlatma metni<span class="gizli"> (yeni sekmede açılır)</span></a></p>
    </div>
    <div class="tamam" role="status" tabindex="-1" hidden>
      <strong>Tamam, aklımızda.</strong>
      <p>Kapı açılınca <b data-adres></b> adresine yazarız. Şimdi telefonu bırakabilirsin.</p>
      <button type="button">Başka bir adres yaz</button>
    </div>`;
  const KAPALI = `
    <div class="yakinda" tabindex="-1">
      <strong>Haber listesi çok yakında burada açılıyor.</strong>
      <p>Yine uğra, kapının önündeyiz.</p>
    </div>`;

  async function iste(secenek) {
    const kes = new AbortController();
    const sure = setTimeout(() => kes.abort(), 8000);
    try {
      const r = await fetch(UC, { ...secenek, signal: kes.signal });
      return { oldu: r.ok, veri: await r.json() };
    } finally {
      clearTimeout(sure);
    }
  }
  const acikMi = () =>
    iste()
      .then(({ oldu, veri }) => oldu && veri.acik === true)
      .catch(() => false);

  function formuKur(form) {
    const [alan, onay, tuzak] = ['#eposta', '#onay', '#fb-ek'].map((s) => form.querySelector(s));
    const [hata, yaz, tamam] = ['.hata', '.yaz', '.tamam'].map((s) => form.querySelector(s));
    const gonder = form.querySelector('[type="submit"]');
    function soyle(metin, kim) {
      hata.textContent = metin;
      hata.hidden = !metin;
      for (const el of [alan, onay]) {
        if (el === kim) el.setAttribute('aria-invalid', 'true');
        else el.removeAttribute('aria-invalid');
      }
      kim?.focus();
    }
    alan.addEventListener('input', () => soyle(''));
    onay.addEventListener('change', () => soyle(''));
    let mesgul = false;
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (mesgul) return;
      const adres = alan.value.trim();
      if (!adres) return soyle('Buraya e-posta adresini yazman yeterli.', alan);
      if (!ADRES.test(adres) || alan.validity.typeMismatch) return soyle('Bu adreste bir şey eksik gibi. Örnek: adin@ornek.com', alan);
      if (!onay.checked) return soyle('Sana yazabilmemiz için kutuyu işaretlemen gerekiyor.', onay);
      soyle('');
      mesgul = true;
      gonder.setAttribute('aria-disabled', 'true');
      try {
        const { oldu, veri } = await iste({
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ adres, hikaye: document.documentElement.dataset.h, onay: true, tuzak: tuzak.value })
        });
        if (oldu && veri.tamam) {
          tamam.querySelector('[data-adres]').textContent = adres;
          yaz.hidden = true;
          tamam.hidden = false;
          tamam.focus({ preventScroll: true });
          form.dispatchEvent(new CustomEvent('yazildi', { bubbles: true }));
        } else if (veri.hata === 'adres') soyle('Bu adreste bir şey eksik gibi. Örnek: adin@ornek.com', alan);
        else soyle('Şu an olmadı. Birazdan bir daha dener misin?');
      } catch {
        soyle('Şu an olmadı. Birazdan bir daha dener misin?');
      } finally {
        mesgul = false;
        gonder.removeAttribute('aria-disabled');
      }
    });
    tamam.querySelector('button').addEventListener('click', () => {
      tamam.hidden = true;
      yaz.hidden = false;
      alan.value = '';
      onay.checked = false;
      alan.focus();
    });
  }

  function kur() {
    const form = document.querySelector('form.haber');
    form.noValidate = true;
    const hazir = acikMi().then((acik) => {
      const baslik = form.querySelector('h2, h3');
      form.innerHTML = acik ? FORM : KAPALI;
      if (baslik) (form.querySelector('.yaz') ?? form).prepend(baslik);
      form.dataset.durum = acik ? 'acik' : 'kapali';
      if (acik) formuKur(form);
    });
    for (const a of document.querySelectorAll('a[href="#haber"]')) {
      a.addEventListener('click', async (e) => {
        e.preventDefault();
        await hazir;
        dispatchEvent(new Event('alana-gidiliyor')); // alan bir canlandırmanın içindeyse yerini şimdi alır
        form.scrollIntoView({ block: 'center', behavior: 'instant' });
        const nereye = form.querySelector('.yakinda, .tamam:not([hidden])') ?? form.querySelector('#eposta');
        nereye.focus({ preventScroll: true });
      });
    }
  }
  window.BistroHaber = { kur };
})();
