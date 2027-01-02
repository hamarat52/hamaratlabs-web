// Yeni yıl yazılarını (zam, aylık gider tablosu, iPhone) tek veri dosyasından üretir.
//
//   node scripts/ivd-yeniyil.mjs             üç sayfayı ve blog dizinindeki kartları yazar
//   node scripts/ivd-yeniyil.mjs --kontrol   dosyalar veriyle aynı mı (fark varsa çıkış 1)
//
// Veri: scripts/ivd-yeniyil/veri.json (TÜFE, fiyatlar, örnekler) + scripts/ivd-asgari/veri.json (asgari ücret).
// Sayfadaki araçların ilk sonucu burada hesaplanıp HTML'e yazılır; public/income-vs-desires/araclar.js aynı
// hesabı tarayıcıda tekrarlar. İkisi aynı metni vermeli.
// Süre biçimi eklentiyle aynı: 1 gün = 8 saatlik mesai, 1 ay = 22 gün = 176 saat, 10'un altında tek ondalık.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { diziniSirala } from './ivd-blog-sira.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const oku = (...p) => readFileSync(path.join(ROOT, ...p), 'utf8');
const V = JSON.parse(oku('scripts', 'ivd-yeniyil', 'veri.json'));
const A = JSON.parse(oku('scripts', 'ivd-asgari', 'veri.json')).asgari;
const BLOG = path.join(ROOT, 'public', 'income-vs-desires', 'blog');
const SITE = 'https://hamaratlabs.com';
// Script adresindeki sürüm eki: dosyanın sha256 ilk 8 hanesi. JS canlıda 4 saat tarayıcı önbelleğinde kalır;
// calc.js ya da araclar.js değişince ek de değişir, yeni HTML eski kopyayı kullanmaz (--kontrol farkı yakalar).
const surum = (dosya) => createHash('sha256').update(readFileSync(path.join(BLOG, '..', dosya))).digest('hex').slice(0, 8);
const CALC_V = surum('calc.js');
const ARACLAR_V = surum('araclar.js');

const SAAT_GUN = 8;
const GUN_AY = 22;
const AY_MESAI = SAAT_GUN * GUN_AY;

// --- Denetim: elle girilen alanlar --------------------------------------------
const httpsMi = (alan, deger) => {
  if (!String(deger).startsWith('https://') || !URL.canParse(deger)) throw new Error(`${alan}: https:// adresi olmalı (${deger})`);
};
const tarihMi = (alan, deger) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(deger) || Number.isNaN(Date.parse(`${deger}T00:00:00Z`))) throw new Error(`${alan}: YYYY-AA-GG olmalı (${deger})`);
};
httpsMi('magaza', V.magaza);
httpsMi('tufeKaynak', V.tufeKaynak);
httpsMi('tufeResmi.bulten', V.tufeResmi.bulten);
httpsMi('kural503020Kaynak', V.kural503020Kaynak);
httpsMi('iphone.magaza', V.iphone.magaza);
tarihMi('iphone.fiyatTarihi', V.iphone.fiyatTarihi);
for (const [ad, y] of Object.entries(V.yazilar)) {
  if (!/^[a-z0-9-]+$/.test(y.slug) || !/^[a-z0-9-]+$/.test(y.kampanya)) throw new Error(`yazilar.${ad}: slug ve kampanya a-z, 0-9, tire`);
  tarihMi(`yazilar.${ad}.yayin`, y.yayin);
  if (y.guncelleme) tarihMi(`yazilar.${ad}.guncelleme`, y.guncelleme);
}
V.tufe.forEach(([ay, oran], i) => {
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(ay) || !Number.isFinite(oran)) throw new Error(`tufe[${i}] bozuk`);
  if (i) {
    const [y, m] = V.tufe[i - 1][0].split('-').map(Number);
    const beklenen = m === 12 ? `${y + 1}-01` : `${y}-${String(m + 1).padStart(2, '0')}`;
    if (ay !== beklenen) throw new Error(`tufe: ${V.tufe[i - 1][0]} sonrası ${beklenen} olmalı, ${ay} var`);
  }
});

// --- Biçim --------------------------------------------------------------------
const nf = (min, max) => new Intl.NumberFormat('tr-TR', { minimumFractionDigits: min, maximumFractionDigits: max });
const bir = (x) => nf(0, 1).format(Math.round(x * 10) / 10); // araclar.js bir()
const tl = (x) => `${nf(0, 0).format(Math.round(x))} TL`; // araclar.js tl()
const tlKurus = (x) => `${nf(x % 1 === 0 ? 0 : 2, 2).format(x)} TL`;
const sade = (x) => nf(0, 1).format(x < 10 ? Math.round(x * 10) / 10 : Math.round(x)); // calc.js number()
const alan = (x) => nf(x % 1 === 0 ? 0 : 2, 2).format(x); // para alanının ilk değeri
const tarih = (iso) =>
  new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${iso}T00:00:00Z`));
const ayAdi = (ay) => new Intl.DateTimeFormat('tr-TR', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${ay}-01T00:00:00Z`));
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// calc.js duration()
function sure(saat, aylik = AY_MESAI) {
  if (saat < 1) return `${Math.round(saat * 60)} dk`;
  if (saat < SAAT_GUN) return `${sade(saat)} saat`;
  if (saat < aylik) return `${sade(saat / SAAT_GUN)} gün`;
  if (saat < aylik * 12) return `${sade(saat / aylik)} ay`;
  return `${sade(saat / (aylik * 12))} yıl`;
}

// --- Ortak sayfa iskeleti -------------------------------------------------------
const magaza = (y) => `${V.magaza}?utm_source=site&amp;utm_medium=blog&amp;utm_campaign=${y.kampanya}`;
const ORTAK_CSS = `
      .arac { border: 1px solid var(--rule); background: var(--surface); padding: 20px 20px 22px; margin: 28px 0; }
      .arac .field-row { flex-wrap: wrap; align-items: flex-end; }
      .arac .field-row .field { flex: 1 1 150px; }
      .arac .result-label { margin-top: 6px; }
      .arac .satir { font-family: var(--mono); font-size: 14px; color: var(--ink-2); margin: 14px 0 0; max-width: none; }
      .arac .field.urun { margin: 22px 0 0; max-width: 220px; }
      .article .sayilar tbody th { font-size: 14px; letter-spacing: 0; text-transform: none; color: var(--ink); border-bottom-color: var(--rule-soft); }
      .article .sayilar small { display: block; margin-top: 2px; font-size: 12px; font-weight: 400; letter-spacing: 0; text-transform: none; color: var(--muted); }
      .sayilar td { white-space: nowrap; }
      .not { font-size: 14px; color: var(--muted); }
      @media (max-width: 480px) {
        .arac { padding: 16px 14px 18px; }
        .article .sayilar { font-size: 13px; }
        .article .sayilar th, .article .sayilar td { padding: 10px 5px; }
        .article .sayilar th:first-child { padding-left: 0; }
      }`;

function sayfa(y, { title, h1, aciklama, lede, css, govde, cagri, devam }) {
  const url = `${SITE}/income-vs-desires/blog/${y.slug}`;
  const og = `${SITE}/og/income-vs-desires-${y.slug}.png`;
  const icerik = `      <header>
        <p class="meta">
          <time datetime="${y.yayin}">${tarih(y.yayin)}</time> · __DAKIKA__ dakika${
            y.guncelleme ? ` · Güncellendi: <time datetime="${y.guncelleme}">${tarih(y.guncelleme)}</time>` : ''
          }
        </p>
        <h1 style="font-size: clamp(28px, 4.5vw, 44px)">${h1}</h1>
        <p class="lede">
          ${lede}
        </p>
      </header>

${govde}

      <div class="callout">
        <p>
          ${cagri}
        </p>
        <p>
          <a class="btn" href="${magaza(y)}">Chrome'a ücretsiz ekle</a>
        </p>
        <p class="not">
          Telefonda eklenti kurulmuyor; <a href="../saatlik-ucret-hesaplama">saatlik ücret hesaplama</a> sayfası orada da çalışır.
        </p>
      </div>

      <hr style="border: 0; border-top: 1px solid var(--rule); margin: 48px 0 24px" />

      <p class="meta">Devamı</p>
      <ul>
${devam.map(([yol, ad]) => `        <li><a href="../blog/${yol}">${esc(ad)}</a></li>`).join('\n')}
      </ul>`;
  const kelime = icerik.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
  const dakika = Math.max(2, Math.ceil(kelime / 200));
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: title,
    description: aciklama,
    datePublished: y.yayin,
    dateModified: y.guncelleme || y.yayin,
    inLanguage: 'tr',
    image: og,
    author: {
      '@type': 'Person',
      name: 'Muhammed Yusuf Hamarat',
      alternateName: 'Yusuf Hamarat',
      url: `${SITE}/`,
      sameAs: ['https://www.instagram.com/m.yusuf_hamarat/'],
    },
    publisher: { '@type': 'Organization', '@id': `${SITE}/#organization`, name: 'hamaratlabs', url: `${SITE}/` },
    mainEntityOfPage: url,
  };
  const html = `<!DOCTYPE html>
<html lang="tr">
  <!-- Bu dosya üretilir: scripts/ivd-yeniyil.mjs (veri: scripts/ivd-yeniyil/veri.json). Elle düzenleme; node scripts/ivd-yeniyil.mjs -->
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />

    <title>${esc(title)}</title>
    <meta name="description" content="${esc(aciklama)}" />
    <link rel="canonical" href="${url}" />

    <meta property="og:type" content="article" />
    <meta property="og:locale" content="tr_TR" />
    <meta property="og:url" content="${url}" />
    <meta property="og:title" content="${esc(title)}" />
    <meta property="og:description" content="${esc(aciklama)}" />
    <meta property="og:site_name" content="Income vs Desires" />
    <meta property="og:image" content="${og}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="Income vs Desires yazısı: ${esc(h1)}" />
    <meta name="twitter:card" content="summary_large_image" />

    <link rel="stylesheet" href="../style.css" />
    <style>${ORTAK_CSS}${css}
    </style>
    <link
      rel="icon"
      href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>⏳</text></svg>"
    />

    <script type="application/ld+json">
${JSON.stringify(ld, null, 2).replace(/</g, '\\u003c').replace(/^/gm, '      ')}
    </script>
    <script src="../theme.js"></script>
  </head>

  <body>
    <a class="skip" href="#main">İçeriğe geç</a>

    <header class="wrap topbar">
      <a class="brand" href="../">income<span>vs</span>desires</a>
      <nav class="topnav">
        <a href="../blog/">Yazılar</a>
        <a href="../saatlik-ucret-hesaplama">Hesapla</a>
        <a href="../#kur" style="color: var(--stamp)">Kur →</a>
        <button type="button" class="theme-toggle" aria-label="Karanlık görünüme geç" aria-pressed="false">☾</button>
      </nav>
    </header>

    <main id="main" class="wrap article">
${icerik.replace('__DAKIKA__', String(dakika))}
    </main>

    <footer class="section foot">
      <div class="wrap foot-grid">
        <div>
          <strong>Income vs Desires</strong>
          Fiyatları mesaine çevirir.
        </div>
        <div>
          <strong>Site</strong>
          <a href="../">Ana sayfa</a>
          <a href="../blog/">Yazılar</a>
          <a href="../gizlilik">Gizlilik</a>
        </div>
        <div>
          <strong>hamaratlabs</strong>
          <a href="/">hamaratlabs.com</a>
        </div>
      </div>
    </footer>

    <script src="../calc.js?v=${CALC_V}"></script>
    <script src="../araclar.js?v=${ARACLAR_V}"></script>
  </body>
</html>
`;
  return { y, h1, html, dakika };
}

const BASLIK = {
  zam: 'Maaş zammı hesaplama: zammın kaç saat ediyor?',
  gider: 'Ayın kaç günü giderlerine çalışıyorsun?',
  iphone: 'iPhone almak için kaç gün çalışmak gerekir?',
  asgari: 'Yeni asgari ücretle bir mont kaç saat?',
  kira: 'Kira maaşın yüzde kaçı olmalı? Yüzdeyi bırak, güne bak',
  durtusel: 'Dürtüsel alışverişi bırakmanın en sıkıcı ama en işe yarayan yolu',
};
const YOL = {
  zam: V.yazilar.zam.slug,
  gider: V.yazilar.gider.slug,
  iphone: V.yazilar.iphone.slug,
  asgari: 'asgari-ucretle-kac-saat',
  kira: 'kira-maasin-yuzde-kaci-olmali',
  durtusel: 'durtusel-alisveristen-kurtulmak',
};
const devam = (...adlar) => adlar.map((ad) => [YOL[ad], BASLIK[ad]]);

// --- 1. Zam -------------------------------------------------------------------
const sonAy = V.tufe.at(-1)[0];
if (V.tufeResmi.ay !== sonAy) throw new Error(`tufeResmi.ay (${V.tufeResmi.ay}) tufe listesinin son ayı (${sonAy}) değil`);
const oncekiAy = (ay) => {
  const [y, m] = ay.split('-').map(Number);
  return m === 1 ? `${y - 1}-12` : `${y}-${String(m - 1).padStart(2, '0')}`;
};
const artisten = (ay) => {
  const i = V.tufe.findIndex(([a]) => a === ay);
  if (i === -1) throw new Error(`tufe: ${ay} yok`);
  return V.tufe.slice(i).reduce((c, [, o]) => c * (1 + o / 100), 1);
};
// Aylık oranlar iki ondalığa yuvarlı yayımlanıyor; zincir, resmî birikimli orandan en çok 0,1 puan sapabilir.
const sonYilOcak = `${sonAy.slice(0, 4)}-01`;
const resmiyle = (ad, hesap, resmi) => {
  if (Math.abs((hesap - 1) * 100 - resmi) > 0.1) throw new Error(`TÜFE ${ad}: zincir ${((hesap - 1) * 100).toFixed(2)}, resmî ${resmi}`);
};
resmiyle('aralık ayına göre', artisten(sonYilOcak), V.tufeResmi.aralikaGore);
resmiyle('yıllık', V.tufe.slice(-12).reduce((c, [, o]) => c * (1 + o / 100), 1), V.tufeResmi.yillik);

const Z = V.zamOrnek;
const zArtis = artisten(Z.ay);
const aylikFark = (artis, zam) => AY_MESAI * (artis / (1 + zam) - 1);
const farkYaz = (f) => `${bir(Math.abs(f))} saat ${f > 0 ? 'fazla' : 'az'}`;
const zFark = aylikFark(zArtis, Z.yeni / Z.eski - 1);
const zGereken = AY_MESAI + zFark;
const zEnUzun = Math.max(AY_MESAI, zGereken);
const y1Artis = artisten(sonYilOcak);
const esik = bir((y1Artis - 1) * 100);
const aralikBekleniyor = sonAy === '2026-11';
const asgariZam = A['2027'].net / A['2026'].net - 1;
const asgariFark = aylikFark(y1Artis, asgariZam);
const f25 = aylikFark(y1Artis, 0.25);
if (sonAy > '2026-12') throw new Error('Zam yazısı 2026 sonuna göre yazıldı; yeni yılın ayları eklenince metni gözden geçir.');
if (!(f25 > 0 && asgariFark < 0) && aralikBekleniyor) throw new Error('Zam yazısındaki "fazla/az" cümleleri veriyle uyuşmuyor.');

const zam = sayfa(V.yazilar.zam, {
  title: 'Maaş zammı hesaplama 2027: zammın enflasyonu karşılıyor mu?',
  h1: BASLIK.zam,
  aciklama: `Eski ve yeni maaşını yaz: zam oranın, TÜFE ve aynı sepet için ayda kaç saat fazla ya da az çalıştığın. Ocak 2026'dan ${ayAdi(sonAy)} sonuna fiyatlar yüzde ${esik} arttı.`,
  lede: `Zammının enflasyonu karşılaması için, maaşın en son değiştiğinden beri fiyatların arttığı oranı geçmesi gerekir. Ocak 2026'dan beri aynı maaşı alıyorsan bu oran ${ayAdi(sonAy)} verisiyle <strong>yüzde ${esik}</strong>. Yüzde 25 zamla aynı sepet için ayda <strong>${bir(f25)} saat</strong> fazla çalışırsın.`,
  css: `
      .cubuklar { margin-top: 18px; font-family: var(--mono); font-size: 13px; }
      .cubuklar div { display: flex; justify-content: space-between; gap: 12px; color: var(--ink-2); }
      .cubuklar i { display: block; height: 14px; margin: 4px 0 12px; background: var(--ink); }
      .cubuklar i.yeni { background: var(--stamp); margin-bottom: 0; }`,
  govde: `      <form id="zamForm" class="arac" novalidate aria-label="Zam hesabı">
        <div class="field-row">
          <label class="field">
            <span>Eski net maaş (TL)</span>
            <input type="text" id="zamEski" data-para inputmode="decimal" autocomplete="off" value="${alan(Z.eski)}" />
          </label>
          <label class="field">
            <span>Yeni net maaş (TL)</span>
            <input type="text" id="zamYeni" data-para inputmode="decimal" autocomplete="off" value="${alan(Z.yeni)}" />
          </label>
          <label class="field">
            <span>Eski maaş ne zaman başladı</span>
            <select id="zamAy" autocomplete="off">
${[...V.tufe].reverse().map(([ay]) => `              <option value="${ay}"${ay === Z.ay ? ' selected' : ''}>${ayAdi(ay)}</option>`).join('\n')}
            </select>
          </label>
        </div>
        <div class="result" aria-live="polite">
          <div class="result-figure" id="zamSonuc">${farkYaz(zFark)}</div>
          <div class="result-label" id="zamEtiket">aynı sepet için her ay çalıştığın süre</div>
          <div class="cubuklar" id="zamCubuk">
            <div><span>eski maaş başlarken</span><span>${AY_MESAI} saat</span></div>
            <i id="zamCubukEski" style="width: ${(AY_MESAI / zEnUzun) * 100}%"></i>
            <div><span>yeni maaşla bugün</span><span id="zamSaatYeni">${bir(zGereken)} saat</span></div>
            <i class="yeni" id="zamCubukYeni" style="width: ${(zGereken / zEnUzun) * 100}%"></i>
          </div>
          <p class="satir" id="zamOran">maaşın %${bir((Z.yeni / Z.eski - 1) * 100)} · fiyatlar %${bir((zArtis - 1) * 100)} · başa baş maaş ${tl(Z.eski * zArtis)}</p>
        </div>
        <label class="field urun">
          <span>Almak istediğinin fiyatı (TL)</span>
          <input type="text" id="zamFiyat" data-para inputmode="decimal" autocomplete="off" value="${alan(Z.fiyat)}" />
        </label>
        <p class="satir" id="zamUrun" aria-live="polite">eski maaşla ${sure((Z.fiyat * AY_MESAI) / Z.eski)}, yeni maaşla ${sure((Z.fiyat * AY_MESAI) / Z.yeni)}</p>
        <script type="application/json" id="tufeVeri">${JSON.stringify(V.tufe)}</script>
      </form>
      <p class="not">Açılıştaki rakamlar örnek. Hesap tarayıcında yapılır, maaşın bir yere gönderilmez.</p>

${
        aralikBekleniyor
          ? `      <p>
        TÜİK aralık enflasyonunu <strong>${tarih(V.tufeResmi.sonrakiTarih)}</strong> günü açıklıyor. 2026'nın tamamı için eşik o gün belli olur;
        buradaki hesap ${ayAdi(sonAy)} sonuna kadar.
      </p>`
          : ''
      }

      <h2>Zam oranın kaç saat ediyor?</h2>

      <div class="scroll-x">
        <table class="sayilar">
          <thead>
            <tr><th scope="col">Zam</th><th scope="col">Aynı sepet, ayda</th><th scope="col">Yılda</th></tr>
          </thead>
          <tbody>
${V.zamOranlari
  .map((o) => {
    const f = aylikFark(y1Artis, o / 100);
    return `            <tr><th scope="row">%${o}</th><td>${farkYaz(f)}</td><td>${bir((Math.abs(f) * 12) / SAAT_GUN)} iş günü ${f > 0 ? 'fazla' : 'az'}</td></tr>`;
  })
  .join('\n')}
          </tbody>
        </table>
      </div>

      <p class="not">
        Eski maaş Ocak 2026'da başladı, fiyatlar ${ayAdi(sonAy)} sonuna kadar yüzde ${esik} arttı. Ayda ${GUN_AY} gün, günde ${SAAT_GUN} saat.
      </p>

      <h2>Asgari ücret zammı kaç saat?</h2>

      <p>
        Net asgari ücret ${tlKurus(A['2026'].net)}'den ${tlKurus(A['2027'].net)}'ye çıktı, yüzde ${bir(asgariZam * 100)}.
        ${ayAdi(sonAy)} verisiyle aynı sepet ayda <strong>${farkYaz(asgariFark)}</strong> çalışma demek.${
          aralikBekleniyor
            ? ` Aralık
        enflasyonu yüzde ${bir(((1 + asgariZam) / y1Artis - 1) * 100)} çıkarsa fark sıfırlanır, üstüne çıkarsa tersine döner.`
            : ''
        }
        Tek tek ürünler: <a href="../blog/${YOL.asgari}">yeni asgari ücretle bir mont kaç saat</a>.
      </p>

      <h2>Nasıl hesapladık?</h2>

      <blockquote>Gereken saat = ${AY_MESAI} × (1 + enflasyon) ÷ (1 + zam)</blockquote>

      <p>
        ${AY_MESAI} saat, eski maaşının bir aylık mesaisi. Fiyatlar artınca aynı sepet daha çok saat ister, zam bunu geri çeker.
        Enflasyon, eski maaşın başladığı aydan ${ayAdi(sonAy)} sonuna kadarki aylık TÜFE oranlarının birikimi:
        <a href="${esc(V.tufeKaynak)}">TCMB tablosu</a>, <a href="${esc(V.tufeResmi.bulten)}">TÜİK bülteni</a>.
        Aylık oranlar yuvarlanmış yayımlandığı için birikim, resmî orandan 0,1 puana kadar sapabilir.
      </p>

      <ul>
        <li><strong>Neti netle karşılaştır.</strong> Net maaş yıl içinde vergi dilimiyle değişebilir; ocak maaşını ocak maaşıyla yan yana koy.</li>
        <li><strong>TÜFE ortalama bir sepet.</strong> Kiran ya da yol masrafın ortalamadan hızlı arttıysa senin eşiğin daha yüksek olur.</li>
      </ul>`,
  cagri: `Zam yattığında fiyatlar ekranda hâlâ TL yazar. <strong>Income vs Desires</strong> eklentisine yeni maaşını yaz;
          alışveriş sitelerindeki her fiyat kaç saatine denk geliyorsa onu göstersin. Maaşın bize gelmez.`,
  devam: devam('asgari', 'gider'),
});

// --- 2. Aylık gider tablosu ----------------------------------------------------
const G = V.giderOrnek;
const gGunluk = G.maas / GUN_AY;
const gKalem = G.kalemler.map((k) => ({ ...k, aylik: k.yillik ? k.tutar / 12 : k.tutar }));
const gToplam = gKalem.reduce((t, k) => t + k.aylik, 0);
const gKalan = G.maas - gToplam;
if (gKalan <= 0) throw new Error('Gider örneğinde kalan artı olmalı.');
const gGun = gToplam / gGunluk;
const kiraGun = gKalem[0].aylik / gGunluk;
const yer = (x, i) => `${Math.round(Math.min(Math.max(x - i, 0), 1) * 100)}%`;
const pay = (o) => `<td>${bir(GUN_AY * o)} gün</td><td>${tl(G.maas * o)}</td><td>${tl(A['2027'].net * o)}</td>`;

const gider = sayfa(V.yazilar.gider, {
  title: 'Aylık gider tablosu: ayın kaç günü giderlerine gidiyor? (Excel)',
  h1: BASLIK.gider,
  aciklama: 'Doldurulabilir aylık gider tablosu: kira, fatura, market ve abonelikler ayın kaç iş gününe denk geliyor, sana kaç gün kalıyor? Excel için indir, ücretsiz.',
  lede: `Aylık gider tablosuna üç sütun yeter: gider, tutar, kaç iş günü. Tutarı günlük net kazancına böl: ${tl(G.maas)} maaş ve ayda ${GUN_AY} iş gününde ${tl(gKalem[0].aylik)} kira <strong>${bir(kiraGun)} iş günü</strong> eder. Aşağıdakini kendi rakamlarınla doldur.`,
  css: `
      .article .gider { margin: 8px 0 0; }
      .gider input { padding: 8px 10px; text-align: right; font-size: 16px; }
      .gider td:nth-child(2) { width: 38%; }
      .gider td:last-child, .gider th:last-child { text-align: right; }
      .gider tfoot th, .gider tfoot td { border-bottom: 0; border-top: 2px solid var(--ink); color: var(--ink); font-size: 14px; font-weight: 700; letter-spacing: 0; text-transform: none; }
      .gider tfoot td:nth-child(2) { text-align: right; padding-right: 11px; }
      .takvim { display: grid; grid-template-columns: repeat(11, 1fr); gap: 4px; margin-top: 18px; }
      .takvim span {
        aspect-ratio: 1; display: grid; place-items: center; border: 1px solid var(--rule);
        font-family: var(--mono); font-size: 12px; color: var(--ink);
        background: linear-gradient(to right, var(--kira) var(--k), var(--diger) var(--k) var(--g), transparent var(--g));
      }
      .arac { --kira: color-mix(in srgb, var(--stamp) 55%, var(--surface)); --diger: color-mix(in srgb, var(--stamp) 22%, var(--surface)); }
      .lejant { display: flex; flex-wrap: wrap; gap: 6px 18px; margin: 12px 0 0; font-family: var(--mono); font-size: 12px; color: var(--ink-2); }
      .lejant i { display: inline-block; width: 11px; height: 11px; margin-right: 6px; border: 1px solid var(--rule); vertical-align: -1px; }
      #giderIndir { margin-top: 20px; background: transparent; cursor: pointer; }`,
  govde: `      <form id="giderForm" class="arac" novalidate aria-label="Aylık gider tablosu">
        <div class="field-row">
          <label class="field">
            <span>Aylık net maaş (TL)</span>
            <input type="text" id="giderMaas" data-para inputmode="decimal" autocomplete="off" value="${alan(G.maas)}" />
          </label>
          <label class="field">
            <span>Ayda kaç gün çalışıyorsun</span>
            <input type="number" id="giderGun" min="1" max="31" step="any" inputmode="decimal" autocomplete="off" value="${GUN_AY}" />
          </label>
        </div>
        <div class="result" aria-live="polite">
          <div class="result-figure" id="giderSonuc">${bir(gGun)} gün</div>
          <div class="result-label" id="giderEtiket">giderlerine · ${bir(gKalan / gGunluk)} gün sana (${tl(gKalan)})</div>
        </div>
        <div class="takvim" id="giderTakvim" aria-hidden="true">${Array.from({ length: GUN_AY }, (_, i) => `<span style="--k: ${yer(kiraGun, i)}; --g: ${yer(gGun, i)}">${i + 1}</span>`).join('')}</div>
        <p class="lejant" aria-hidden="true"><span><i style="background: var(--kira)"></i>kira</span><span><i style="background: var(--diger)"></i>öteki giderler</span><span><i></i>sana kalan</span></p>
        <table class="sayilar gider">
          <thead>
            <tr><th scope="col">Gider</th><th scope="col">Aylık (TL)</th><th scope="col">İş günü</th></tr>
          </thead>
          <tbody>
${gKalem
  .map(
    (k) =>
      `            <tr data-kalem="${esc(k.ad)}"${k.yillik ? ' data-yillik' : ''}><th scope="row">${esc(k.ad)}${k.not ? `<small>${esc(k.not)}</small>` : ''}</th>` +
      `<td><input type="text" data-para inputmode="decimal" autocomplete="off" aria-label="${esc(k.ad)}, ${k.yillik ? 'yıllık toplam' : 'aylık'} TL" value="${alan(k.tutar)}" /></td><td><output>${bir(k.aylik / gGunluk)}</output></td></tr>`
  )
  .join('\n')}
          </tbody>
          <tfoot>
            <tr><th scope="row">Toplam, aylık</th><td id="giderToplam">${tl(gToplam)}</td><td id="giderToplamGun">${bir(gGun)}</td></tr>
          </tfoot>
        </table>
        <label class="field urun">
          <span>Almak istediğinin fiyatı (TL)</span>
          <input type="text" id="giderFiyat" data-para inputmode="decimal" autocomplete="off" value="${alan(G.fiyat)}" />
        </label>
        <p class="satir" id="giderUrun" aria-live="polite">maaşına göre ${sure((G.fiyat * AY_MESAI) / G.maas)}, giderlerden sonra ${sure((G.fiyat * AY_MESAI) / gKalan)}</p>
        <button type="button" class="btn ghost" id="giderIndir" hidden>Excel için indir (CSV)</button>
      </form>
      <p class="not">
        Açılıştaki rakamlar örnek, ortalama değil. Hesap tarayıcında yapılır ve kaydedilmez; saklamak için indir.
        Dosyada boş bir "Gerçekleşen" sütunu da var.
      </p>

      <h2>Aynı ayakkabı neden ${sure((G.fiyat * AY_MESAI) / gKalan)}?</h2>

      <p>
        Örnekteki kişi ${tl(G.fiyat)}'lik ayakkabıyı maaşına bölerse ${sure((G.fiyat * AY_MESAI) / G.maas)} çıkar. Ama maaşın ${tl(gToplam)}'si zaten yola çıkmış.
        Kalan ${tl(gKalan)} bütün ayın emeği; ayakkabı o paranın <strong>${sure((G.fiyat * AY_MESAI) / gKalan)}lük</strong> kısmı.
        İki sayı da doğru, ikincisi cebindekini anlatıyor.
      </p>

      <h2>50/30/20 kuralı kaç gün?</h2>

      <p>
        <a href="${esc(V.kural503020Kaynak)}">Yaygın bütçe kuralı</a> net gelirin yarısını ihtiyaca, yüzde 30'unu isteklere,
        yüzde 20'sini birikim ve borca ayırır. Takvimde karşılığı:
      </p>

      <div class="scroll-x">
        <table class="sayilar">
          <thead>
            <tr><th scope="col">Pay</th><th scope="col">Ayda</th><th scope="col">${tl(G.maas)} maaş</th><th scope="col">2027 asgari ücret</th></tr>
          </thead>
          <tbody>
            <tr><th scope="row">İhtiyaç<small>%50</small></th>${pay(0.5)}</tr>
            <tr><th scope="row">İstek<small>%30</small></th>${pay(0.3)}</tr>
            <tr><th scope="row">Birikim, borç<small>%20</small></th>${pay(0.2)}</tr>
          </tbody>
        </table>
      </div>

      <p>
        Kiran tek başına 11 günü geçiyorsa bu bölüşüm tutmaz.
        <a href="../blog/${YOL.kira}">Kirayı ayın kaç günü diye ölçmek</a> daha çok işe yarar.
      </p>

      <h2>2027 için üç satır</h2>

      <ul>
        <li><strong>Maaş:</strong> zamlı tutarı, hesabına yattığında yaz. <a href="../blog/${YOL.zam}">Zammın kaç saat ettiğine</a> ayrıca bak.</li>
        <li><strong>Abonelikler:</strong> kart ekstrende her ay tekrar eden satırları topla. Yılda kaç gün ettiğini görmek için çıkan günü 12 ile çarp.</li>
        <li><strong>Yıllık ödemeler:</strong> sigorta, vergi, okul. Tablo toplamı 12'ye böler; ödeme ayı sürpriz olmaz.</li>
      </ul>

      <p>
        Kenara ayırdığın para da emek: bu örnekte her 1.000 TL ${sure((1000 * AY_MESAI) / G.maas)}lik çalışma.
        Onu nerede tutacağın bu sayfanın konusu değil; burada yatırım tavsiyesi yok.
      </p>

      <p class="not">2027 net asgari ücret ${tlKurus(A['2027'].net)}: <a href="${esc(A['2027'].hesapTablosu)}">Çalışma ve Sosyal Güvenlik Bakanlığı</a> (PDF).</p>`,
  cagri: `Tabloyu ayda bir açarsın, fiyatları her gün görürsün. <strong>Income vs Desires</strong> eklentisine giderlerini bir kez yaz;
          alışveriş sitelerindeki fiyatları istersen giderlerden sonra kalan parana göre çevirir. Rakamların bize gelmez.`,
  devam: devam('kira', 'zam'),
});

// --- 3. iPhone ------------------------------------------------------------------
const I = V.iphone;
const net27 = A['2027'].net;
const net26 = A['2026'].net;
const isGunu = (fiyat, net) => fiyat / (net / GUN_AY);
const modeller = [...I.modeller].sort((a, b) => a.fiyat - b.fiyat);
const mod = (ad) => {
  const m = modeller.find((x) => x.ad === ad);
  if (!m) throw new Error(`iPhone modeli yok: ${ad}`);
  return m;
};
const ip17 = mod('iPhone 17');
const enUcuz = modeller[0];
const proMax = mod('iPhone 18 Pro Max');
const ornekModel = mod(I.ornek.model);
const enUzunGun = isGunu(modeller.at(-1).fiyat, net27);

const iphone = sayfa(V.yazilar.iphone, {
  title: 'iPhone almak için kaç gün çalışmak gerekir? (2027 asgari ücret)',
  h1: BASLIK.iphone,
  aciklama: `2027 asgari ücretiyle iPhone 17 ${sade(isGunu(ip17.fiyat, net27))}, iPhone 18 Pro Max ${sade(isGunu(proMax.fiyat, net27))} iş günü. ${modeller.length} modelin tablosu ve kendi maaşınla hesap: kaç gün, ayda ne ayırırsan kaç ay?`,
  lede: `2027 net asgari ücretiyle (${tlKurus(net27)}) ${tl(ip17.fiyat)}'lik iPhone 17 için <strong>${sade(isGunu(ip17.fiyat, net27))} iş günü</strong> çalışmak gerekir: ${sade(ip17.fiyat / net27)} aylık maaşın tamamı. ${esc(enUcuz.ad)} ${sade(isGunu(enUcuz.fiyat, net27))}, iPhone 18 Pro Max ${sade(isGunu(proMax.fiyat, net27))} iş günü.`,
  css: `
      .gunler td:nth-child(2) { width: 42%; }
      .gunler i { display: block; height: 10px; margin-top: 6px; background: var(--stamp); }
      @media (max-width: 480px) { .gunler td:nth-child(2) { width: 36%; } }`,
  govde: `      <form id="iphoneForm" class="arac" novalidate aria-label="iPhone kaç gün hesabı">
        <div class="field-row">
          <label class="field">
            <span>Model</span>
            <select id="iphoneModel" autocomplete="off">
${modeller.map((m) => `              <option value="${m.fiyat}"${m === ornekModel ? ' selected' : ''}>${esc(m.ad)}</option>`).join('\n')}
              <option value="">Başka telefon</option>
            </select>
          </label>
          <label class="field">
            <span>Fiyat (TL)</span>
            <input type="text" id="iphoneFiyat" data-para inputmode="decimal" autocomplete="off" value="${alan(ornekModel.fiyat)}" />
          </label>
        </div>
        <div class="field-row">
          <label class="field">
            <span>Aylık net maaş (TL)</span>
            <input type="text" id="iphoneMaas" data-para inputmode="decimal" autocomplete="off" value="${alan(I.ornek.maas)}" />
          </label>
          <label class="field">
            <span>Ayda ayırabildiğin (TL)</span>
            <input type="text" id="iphoneAyda" data-para inputmode="decimal" autocomplete="off" value="${alan(I.ornek.ayda)}" />
          </label>
        </div>
        <div class="result" aria-live="polite">
          <div class="result-figure" id="iphoneSonuc">${sade(isGunu(ornekModel.fiyat, I.ornek.maas))} iş günü</div>
          <div class="result-label" id="iphoneEtiket">hiç harcamadan ${sade(ornekModel.fiyat / I.ornek.maas)} aylık maaşın</div>
          <p class="satir" id="iphoneBirikim">ayda ${tl(I.ornek.ayda)} ayırırsan ${Math.ceil(ornekModel.fiyat / I.ornek.ayda)} ay</p>
        </div>
      </form>
      <p class="not">Maaş ve ayırdığın tutar örnek; kendininkini yaz. Hesap tarayıcında yapılır, bir yere gönderilmez.</p>

      <h2>Asgari ücretle kaç gün?</h2>

      <div class="scroll-x">
        <table class="sayilar gunler">
          <thead>
            <tr><th scope="col">Model</th><th scope="col">2027, iş günü</th><th scope="col">Maaş</th><th scope="col">2026</th></tr>
          </thead>
          <tbody>
${modeller
  .map((m) => {
    const g = isGunu(m.fiyat, net27);
    return (
      `            <tr><th scope="row">${esc(m.ad)}<small>${m.gb} GB · ${tl(m.fiyat).replace(' ', '&nbsp;')}</small></th>` +
      `<td>${sade(g)} gün<i style="width: ${Math.round((g / enUzunGun) * 100)}%"></i></td><td>${bir(m.fiyat / net27)}</td><td>${sade(isGunu(m.fiyat, net26))} gün</td></tr>`
    );
  })
  .join('\n')}
          </tbody>
        </table>
      </div>

      <p class="not">
        En düşük depolama seçeneğinin fiyatı, <a href="${esc(I.magaza)}">Apple Türkiye mağazası</a>, ${tarih(I.fiyatTarihi)}.
        Net asgari ücret: <a href="${esc(A['2027'].hesapTablosu)}">2027'de ${tlKurus(net27)}</a>, <a href="${esc(A['2026'].hesapTablosu)}">2026'da ${tlKurus(net26)}</a> (Bakanlık, PDF).
        Ayda ${GUN_AY} iş günü.
      </p>

      <h2>iPhone 17 Pro Max nerede?</h2>

      <p>
        Apple Türkiye'nin mağazasında iPhone 17 Pro ve 17 Pro Max artık yok (${tarih(I.fiyatTarihi)}). Başka bir satıcıda
        bulduğun fiyatı yukarıdaki kutuya yaz, sonuç aynı hesapla çıkar.
      </p>

      <h2>Neden bazı sitelerde daha çok gün yazıyor?</h2>

      <p>
        Maaşı 30 takvim gününe bölen hesapta iPhone 17 ${sade(ip17.fiyat / (net27 / 30))} gün çıkar. Biz çalıştığın günleri sayıyoruz: ayda ${GUN_AY}.
        Kaç maaş ettiği iki hesapta da aynı, ${sade(ip17.fiyat / net27)}.
      </p>

      <h2>Yılbaşından sonra zam gelirse?</h2>

      <p>
        Gelip gelmeyeceğini bilmiyoruz. Bildiğimiz şu: iPhone 17, 2026 asgari ücretiyle ${sade(isGunu(ip17.fiyat, net26))} iş günüydü, 2027'de ${sade(isGunu(ip17.fiyat, net27))}.
        Yeniden ${sade(isGunu(ip17.fiyat, net26))} güne çıkması için fiyatın yüzde ${bir((net27 / net26 - 1) * 100)} artıp ${tl((ip17.fiyat * net27) / net26)} olması gerekir.
        Kendi zammın için de kural aynı: fiyat zammından az artarsa telefon sana daha az güne mal olur.
        <a href="../blog/${YOL.zam}">Zammını saate çevir</a>.
      </p>

      <p>
        Bu günlerin kirası, yemeği, yolu yok; maaşın tamamı telefona gidiyor sayılıyor. Gerçek bekleme süren,
        ayda ayırabildiğin tutarla çıkan ay sayısı. O tutarı <a href="../blog/${YOL.gider}">aylık gider tablosu</a> gösterir.
      </p>`,
  cagri: `Aynı soruyu telefon dışında her şey için sorabilirsin. <strong>Income vs Desires</strong> eklentisi alışveriş sitelerindeki
          fiyatları senin maaşına göre kaç gün ettiğiyle gösterir. Rakama tıklayınca fiyat geri gelir, maaşın bize gelmez.`,
  devam: devam('asgari', 'durtusel'),
});

// --- Blog dizini: işaretler arası, tarihe göre yerinde (diziniSirala) ---------------
const BAS = '<!-- yeniyil:bas (scripts/ivd-yeniyil.mjs) -->';
const SON = '<!-- yeniyil:son -->';
const OZET = {
  zam: `Eski ve yeni maaşını yaz: aynı sepet için ayda kaç saat fazla ya da az çalışıyorsun?`,
  gider: 'Doldurulabilir tablo: her giderin yanında kaç iş günün olduğu yazar. Excel için indirilir.',
  iphone: `${modeller.length} model, 2027 asgari ücreti ve kendi maaşın. iPhone 17 asgari ücretle ${sade(isGunu(ip17.fiyat, net27))} iş günü.`,
};
const kart = (ad, { y, h1, dakika }) => `        <li>
          <a href="../blog/${y.slug}">
            <time datetime="${y.guncelleme || y.yayin}">${tarih(y.guncelleme || y.yayin)} · ${dakika} dakika</time>
            <div>
              <h3>${esc(h1)}</h3>
              <p>${esc(OZET[ad])}</p>
            </div>
          </a>
        </li>`;
const blok = `${BAS}\n${kart('zam', zam)}\n${kart('gider', gider)}\n${kart('iphone', iphone)}\n        ${SON}`;
const dizinYolu = path.join(BLOG, 'index.html');
const dizinEski = readFileSync(dizinYolu, 'utf8');
function dizinYaz(html) {
  const [i, j] = [html.indexOf(BAS), html.indexOf(SON)];
  if (i !== -1 && j > i) return html.slice(0, i) + blok + html.slice(j + SON.length);
  const liste = '<ul class="post-list">';
  if (!html.includes(liste)) throw new Error('Blog dizininde <ul class="post-list"> yok.');
  return html.replace(liste, () => `${liste}\n        ${blok}`);
}

// --- Yaz / kontrol ----------------------------------------------------------------
const dosyalar = [zam, gider, iphone].map((s) => [path.join(BLOG, `${s.y.slug}.html`), s.html]);
dosyalar.push([dizinYolu, diziniSirala(dizinYaz(dizinEski))]);
for (const [yol, html] of dosyalar) {
  if (/NaN|undefined|Infinity|__DAKIKA__/.test(html)) throw new Error(`${path.basename(yol)}: hesaplanamayan değer var`);
}

if (process.argv.includes('--kontrol')) {
  const farklar = dosyalar.filter(([yol, html]) => readFileSync(yol, 'utf8') !== html).map(([yol]) => path.relative(ROOT, yol));
  if (farklar.length) {
    console.error(`ivd-yeniyil: veriyle uyuşmuyor, node scripts/ivd-yeniyil.mjs çalıştır: ${farklar.join(', ')}`);
    process.exit(1);
  }
  console.log('ivd-yeniyil: üç sayfa ve blog dizini veriyle aynı.');
} else {
  for (const [yol, html] of dosyalar) writeFileSync(yol, html);
  console.log(`ivd-yeniyil: ${dosyalar.map(([yol]) => path.basename(yol)).join(', ')} yazıldı (TÜFE son ay ${sonAy}).`);
}
