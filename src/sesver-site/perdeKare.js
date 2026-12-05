// Perde ilk ekranının kare işleyicisi (taslak: docs/taslak/sesver-marka-v2/1/yon1.js PerdeTasvir, aynı davranış).
// Konuşan tasvir perdeye yapışır (keskinleşir, CSS), çenesi sesin gücüyle açılır, kolu hece başlarında jest yapar,
// gövdesi çubuğun ucundaki gibi hafifçe kalkıp eğilir. Tasarlanan ses: konuşurken boya aşağıdan yukarı işler
// (kaydın ilerleyişi kadar). Hareket azaltma: çene sabit aralık açık, tasarlanan ses tam boyalı; hareket yok.
// Hareket React'e yazılmaz: SVG öznitelikleri kare kare doğrudan değişir (React bu özniteliklere hiç değer
// vermez, yeniden çizimde ezilmez).

// kok = .y1 öğesi. Döndürdüğü fonksiyon SesMotoru'nun onKare'sine bağlanır.
export function perdeKare(kok) {
  const parca = {};
  const boyaPerde = kok.querySelector('.boya-perde');
  kok.querySelectorAll('.tasvir').forEach((b) => {
    const q = (s) => {
      const el = b.querySelector(s);
      return el ? { el, p: el.getAttribute('data-pivot') } : null;
    };
    const kolEl = b.querySelector('.t-kol');
    // Kol sınırı (derece): çizim dönerken kendi kutusundan taşmasın (data-sinir="alt üst").
    const sinir = ((kolEl && kolEl.getAttribute('data-sinir')) || '-9 4').split(' ').map(Number);
    parca[b.dataset.avatar] = { govde: q('.t-govde'), cene: q('.t-cene'), kol: q('.t-kol'), kolA: 0, kolH: 0, sinir };
  });
  let sonId = null;

  const dondur = (o, a, ek = '') => {
    if (!o) return;
    o.el.setAttribute('transform', `${ek}rotate(${a.toFixed(2)} ${o.p})`);
  };
  const sifirla = (p) => {
    p.kolA = 0;
    p.kolH = 0;
    dondur(p.govde, 0);
    dondur(p.cene, 0);
    dondur(p.kol, 0);
  };
  const boya = (oran) => {
    if (boyaPerde) boyaPerde.setAttribute('y', (300 - 300 * oran).toFixed(1));
  };

  return (f) => {
    const id = f && parca[f.id] ? f.id : null;
    if (id !== sonId) {
      if (sonId) sifirla(parca[sonId]);
      if (sonId === 'tasarim') boya(0);
      sonId = id;
    }
    if (!id) return;
    const p = parca[id];
    if (id === 'tasarim') boya(f.sakin ? 1 : Math.min(1, 0.12 + f.progress * 1.05));
    if (f.sakin) {
      sifirla(p);
      dondur(p.cene, 12);
      return;
    }
    // Çene: sesin seviyesi (0-24 derece). Kol: hece başında itki alan yaylı salınım.
    dondur(p.cene, 24 * Math.min(1, f.level));
    if (f.beat) p.kolH -= 4.5;
    p.kolH += -p.kolA * 0.12;
    p.kolH *= 0.82;
    p.kolA += p.kolH;
    dondur(p.kol, Math.max(p.sinir[0], Math.min(p.sinir[1], p.kolA)));
    // Gövde: çubuk ucunda hafif kalkış ve eğilme (kutudan taşmayacak kadar küçük).
    const y = -3 * f.level;
    dondur(p.govde, 0.7 * f.level * Math.sin(f.time * 5.3), `translate(0 ${y.toFixed(2)}) `);
  };
}

// #nasil: söylenen kelime perdeye yapışır (keskinleşir); sıradakiler uzak gölge. Dinlenmede metin düz okunur.
// levha = [data-levha], spans = cümlenin kelime span'leri. Ses kimliği 'ornek-' ile başlayınca çalışır.
export function nasilKare(levha, spans) {
  let sonKelime = -2;
  return (f) => {
    const aktif = Boolean(f && f.id && f.id.indexOf('ornek-') === 0);
    levha.dataset.okuyor = aktif && !f.sakin ? '1' : '';
    if (!aktif || f.sakin) {
      if (sonKelime !== -2) spans.forEach((s) => { s.className = ''; });
      sonKelime = -2;
      return;
    }
    if (f.kelime === sonKelime) return;
    sonKelime = f.kelime;
    spans.forEach((s, i) => {
      s.className = i < f.kelime ? 'soylendi' : i === f.kelime ? 'simdi' : '';
    });
  };
}

// #klon: konuşan büstün çenesi sesin gücüyle açılır (hareket azaltmada sabit aralık açık).
export function klonKare(kok) {
  const bustler = {};
  kok.querySelectorAll('.bust').forEach((b) => {
    const c = b.querySelector('.t-cene');
    bustler[b.dataset.avatar] = { el: c, p: c.getAttribute('data-pivot') };
  });
  return (f) => {
    Object.keys(bustler).forEach((id) => {
      const o = bustler[id];
      const a = f && f.id === id ? (f.sakin ? 12 : 26 * Math.min(1, f.level)) : 0;
      o.el.setAttribute('transform', `rotate(${a.toFixed(2)} ${o.p})`);
    });
  };
}
