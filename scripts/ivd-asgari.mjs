// "Asgari ücretle bir ürün kaç saat?" yazısını tek veri dosyasından üretir.
//
//   node scripts/ivd-asgari.mjs                      sayfayı, blog dizinindeki kartı ve saatlik ücret yazısındaki asgari ücret bölümünü yazar
//   node scripts/ivd-asgari.mjs --kontrol            dosyalar veriyle aynı mı (fark varsa çıkış 1)
//   node scripts/ivd-asgari.mjs --sosyal <yol.md>    aynı tablonun düz metin hali (sosyal medya; --kanal x --bicim y UTM'si)
//   node scripts/ivd-asgari.mjs --veri <json> --cikti <klasör>   deneme: başka veriyle, başka yere yaz
//
// Veri: scripts/ivd-asgari/veri.json. Karar günü yalnız asgari["2027"] ve yazi.guncelleme doldurulur;
// tablo, başlık, açıklama, kısa cevap, JSON-LD ve blog dizini kartı yeniden hesaplanır.
// Hesap eklentiyle aynı (income-vs-desires src/lib/money.js): saatlik = net / (günlük saat × aylık gün),
// süre yazımı formatDuration (1 gün = bir mesai, 1 ay = bir aylık mesai, 10'un altında tek ondalık).
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { diziniSirala } from './ivd-blog-sira.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const arg = (ad) => {
  const i = process.argv.indexOf(ad);
  return i === -1 ? null : process.argv[i + 1];
};
const veriYolu = arg('--veri') || path.join(ROOT, 'scripts', 'ivd-asgari', 'veri.json');
const V = JSON.parse(readFileSync(veriYolu, 'utf8'));
const blogDir = arg('--cikti') || path.join(ROOT, 'public', 'income-vs-desires', 'blog');
const SITE = 'https://hamaratlabs.com';
const slug = V.yazi.slug;
const sayfaUrl = `${SITE}/income-vs-desires/blog/${slug}`;

// --- Biçim -------------------------------------------------------------------
const nf = (min, max) => new Intl.NumberFormat('tr-TR', { minimumFractionDigits: min, maximumFractionDigits: max });
const tl = (x) => `${nf(x % 1 === 0 ? 0 : 2, 2).format(x)} TL`; // 3.749 TL · 3.599,99 TL
const tl2 = (x) => `${nf(2, 2).format(x)} TL`; // 159,52 TL
const yuzde = (x) => nf(0, 1).format(x);
const tarih = (iso) =>
  new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${iso}T00:00:00Z`));
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const { saatGun, gunAy } = V.calisma;
const ayMesai = saatGun * gunAy;

// money.js formatDuration + roundValue, Türkçe metinler (_locales/tr: "dk", "saat", "gün", "ay", "yıl").
function sure(saat) {
  const yuvarla = (v) => (v < 10 ? Math.round(v * 10) / 10 : Math.round(v));
  const birim = (v, ad) => `${nf(0, 1).format(yuvarla(v))} ${ad}`;
  if (saat * 60 < 1) return '<1 dk';
  if (saat < 1) return `${Math.round(saat * 60)} dk`;
  if (saat < saatGun) return birim(saat, 'saat');
  if (saat < ayMesai) return birim(saat / saatGun, 'gün');
  if (saat < ayMesai * 12) return birim(saat / ayMesai, 'ay');
  return birim(saat / (ayMesai * 12), 'yıl');
}
// Tablodaki ikinci satır: kısa sürede saat + dakika, uzunda toplam saat.
function sureAyrinti(saat) {
  if (saat < 1) return '';
  if (saat < saatGun) {
    let s = Math.floor(saat);
    let d = Math.round((saat - s) * 60);
    if (d === 60) [s, d] = [s + 1, 0];
    return d ? `${s} saat ${d} dk` : `${s} saat`;
  }
  return `${nf(0, saat < 100 ? 1 : 0).format(saat)} saat`;
}

// --- Hesap -------------------------------------------------------------------
const y26 = V.asgari['2026'];
const y27 = V.asgari['2027'];
const acik = Number.isFinite(y27.net) && y27.net > 0;
if (acik && (!y27.brut || !y27.aciklanma || !y27.kaynak || !y27.hesapTablosu || !V.yazi.guncelleme)) {
  throw new Error('2027 net girildi ama asgari["2027"].brut / aciklanma / kaynak / hesapTablosu ya da yazi.guncelleme boş.');
}

// Elle girilen alanlar için sigorta (siberguvenlik Ö1, 2026-12-17): bağlantılar yalnız https,
// tarihler YYYY-AA-GG, adres parçası küçük harf-rakam-tire. Yanlış yapıştırma sayfaya girmeden durur.
function httpsMi(alan, deger) {
  let u;
  try {
    u = new URL(deger);
  } catch {
    throw new Error(`${alan}: geçerli bir adres değil (${deger})`);
  }
  if (u.protocol !== 'https:' || !String(deger).startsWith('https://')) throw new Error(`${alan}: https:// ile başlamalı (${deger})`);
}
const tarihMi = (alan, deger) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(deger) || Number.isNaN(Date.parse(`${deger}T00:00:00Z`))) throw new Error(`${alan}: YYYY-AA-GG olmalı (${deger})`);
};
if (!/^[a-z0-9-]+$/.test(slug)) throw new Error(`yazi.slug: yalnız a-z, 0-9 ve tire (${slug})`);
httpsMi('magaza', V.magaza);
httpsMi('asgari["2026"].kaynak', y26.kaynak);
httpsMi('asgari["2026"].hesapTablosu', y26.hesapTablosu);
if (y27.kaynak != null) httpsMi('asgari["2027"].kaynak', y27.kaynak);
if (y27.hesapTablosu != null) httpsMi('asgari["2027"].hesapTablosu', y27.hesapTablosu);
V.urunler.forEach((u, i) => httpsMi(`urunler[${i}].url`, u.url));
tarihMi('yazi.yayin', V.yazi.yayin);
tarihMi('fiyatTarihi', V.fiyatTarihi);
if (V.yazi.guncelleme != null) tarihMi('yazi.guncelleme', V.yazi.guncelleme);
if (y27.aciklanma != null) tarihMi('asgari["2027"].aciklanma', y27.aciklanma);
const saatlik = (net) => net / ayMesai;
const s26 = saatlik(y26.net);
const s27 = acik ? saatlik(y27.net) : null;

const urunler = [...V.urunler]
  .map((u) => ({ ...u, h26: u.fiyat / s26, h27: acik ? u.fiyat / s27 : null }))
  .sort((a, b) => a.fiyat - b.fiyat);
if (urunler.length !== 10) throw new Error(`Tabloda 10 ürün olmalı, ${urunler.length} var.`);
const bul = (onek) => {
  const u = urunler.find((x) => x.ad.startsWith(onek));
  if (!u) throw new Error(`Ürün bulunamadı: ${onek}`);
  return u;
};
const mont = bul('Şişme mont');
const tel = bul('Telefon');
const zam = acik ? (y27.net / y26.net - 1) * 100 : null;
const kisalma = acik ? (1 - y26.net / y27.net) * 100 : null;

// --- Metin -------------------------------------------------------------------
const yil = acik ? '2027' : '2026';
const net = acik ? y27.net : y26.net;
const sAktif = acik ? s27 : s26;
const hAktif = (u) => (acik ? u.h27 : u.h26);

const title = acik
  ? '2027 asgari ücretiyle bir ürün kaç saat? 10 ürünlük tablo'
  : 'Asgari ücretle bir ürün kaç saat? 10 ürünlük tablo (2026)';
const h1 = acik ? 'Yeni asgari ücretle bir mont kaç saat?' : 'Asgari ücretle bir mont kaç saat?';
const aciklama = `${yil} net asgari ücreti ${tl(net)}; çalışılan saat başına ${tl2(sAktif)}. Mont, ayakkabı, telefon, market ve abonelik: 10 ürünün fiyatını çalışma saatine çevirdik.`;
const kartOzet = acik
  ? `${tl(y27.net)} net asgari ücretle 10 gündelik ürün kaç saat tutuyor? 2026 rakamıyla yan yana.`
  : `${tl(y26.net)} net asgari ücretle 10 gündelik ürün kaç saat tutuyor? 2027 rakamı açıklanınca güncellenir.`;

// Fiyat cümlesi "bugün" demez, fiyatın tarihini yazar: sayfa geç yayınlansa da doğru kalır.
const lede =
  `${tl(mont.fiyat)}'lik bir şişme mont ${yil} net asgari ücretiyle <strong>${sure(hAktif(mont))}</strong>, bir iPhone 17 <strong>${sure(hAktif(tel))}</strong> çalışma. ` +
  `10 gündelik ürünün ${tarih(V.fiyatTarihi)} tarihli fiyatını saate çevirdik` +
  (acik ? '; yanına 2026 rakamıyla süresini de koyduk.' : '. 2027 rakamı açıklandığında tablo yeni rakamla güncellenir.');

// Tek başına alıntılanınca da anlaşılan cevap: iki yaygın hesap da adıyla yazılır. Bordro hesabı
// (225 saat) arama sonuçlarındaki yaygın cevap; yazıdaki süreler fiilen çalışılan saate dayanır.
const { bordroSaatAy } = V.calisma;
const soru = `${yil} asgari ücreti saatlik ne kadar?`;
const cevap =
  `${yil} asgari ücretinin saatlik karşılığı bordro hesabıyla (ayda ${bordroSaatAy} saat) net <strong>${tl2(net / bordroSaatAy)}</strong>, brüt ${tl2((acik ? y27 : y26).brut / bordroSaatAy)}. ` +
  `Fiilen çalışılan süreyle, yani günde ${saatGun} saat ve ayda ${gunAy} günle, bir saat net <strong>${tl2(sAktif)}</strong> eder.`;

const yillar = acik ? [['2027', y27], ['2026', y26]] : [['2026', y26]];
const ozetSatir = (ad, ayrinti, deger) =>
  `            <tr><th scope="row">${ad}${ayrinti ? `<small>${ayrinti}</small>` : ''}</th>${yillar.map(([, y]) => `<td>${tl2(deger(y))}</td>`).join('')}</tr>`;
const ozetTablo = `      <div class="scroll-x">
        <table class="asg asg-ozet">
          <caption>
            Kaynak: ${esc(y26.kaynakAdi)}, net ve brüt hesabı ${yillar.map(([ad, y]) => `<a href="${esc(y.hesapTablosu)}">${ad}</a>`).join(', ')} (PDF). Saatlik ve günlük tutarlar bu rakamlardan hesaplandı.
          </caption>
          <thead>
            <tr><th scope="col">Asgari ücret</th>${yillar.map(([ad]) => `<th scope="col">${ad}<small>1 Ocak - 31 Aralık</small></th>`).join('')}</tr>
          </thead>
          <tbody>
${[
  ozetSatir('Aylık net', '', (y) => y.net),
  ozetSatir('Aylık brüt', '', (y) => y.brut),
  ozetSatir('Saatlik net, bordro', `${bordroSaatAy} saat`, (y) => y.net / bordroSaatAy),
  ozetSatir('Saatlik brüt, bordro', `${bordroSaatAy} saat`, (y) => y.brut / bordroSaatAy),
  ozetSatir('Saatlik net, çalışılan', `${gunAy} gün × ${saatGun} saat`, (y) => saatlik(y.net)),
  ozetSatir('Bir iş günü, net', `${saatGun} saat`, (y) => y.net / gunAy),
].join('\n')}
          </tbody>
        </table>
      </div>`;

const kolon = (y, n) => `<th scope="col">${y} ile<small>${tl(n)} net</small></th>`;
const hucre = (h) => `<td>${sure(h)}${sureAyrinti(h) ? `<small>${sureAyrinti(h)}</small>` : ''}</td>`;
const satirlar = urunler
  .map(
    (u) =>
      `            <tr><th scope="row">${esc(u.ad)}<small><a href="${esc(u.url)}" title="${esc(u.model)}">${esc(u.magaza)}</a>${u.not ? ` · ${esc(u.not)}` : ''}</small></th>` +
      `<td>${tl(u.fiyat)}</td>${acik ? hucre(u.h27) : ''}${hucre(u.h26)}</tr>`
  )
  .join('\n');

const zamBolumu = acik
  ? `      <h2>Zam süreyi ne kadar kısalttı?</h2>

      <p>
        Net asgari ücret ${tl(y26.net)}'den ${tl(y27.net)}'ye çıktı; artış yüzde ${yuzde(zam)}.
        Fiyatlar yerinde dursa her ürün yüzde ${yuzde(kisalma)} daha az çalışma saati tutar:
        ${tl(mont.fiyat)}'lik mont ${sureAyrinti(mont.h26)} yerine ${sureAyrinti(mont.h27)}.
      </p>

      <p>
        Fiyatlar ise yerinde durmuyor. Tablodaki fiyatlar ${tarih(V.fiyatTarihi)} tarihli; aynı ürünlere
        birkaç ay sonra yeniden bakmak, zammın ne kadarının fiyatlara gittiğini saat olarak gösterir.
      </p>`
  : `      <h2>2027 ne zaman belli olacak?</h2>

      <p>
        ${esc(V.yazi.kararBeklenen)} Rakam açıklandığı gün bu tabloya "2027 ile" sütunu eklenir.
      </p>

      <p>
        Hesabın mantığı şimdiden belli: fiyatlar yerinde dururken zam yüzde 25 olursa her ürünün süresi
        yüzde 20 kısalır, zam yüzde 30 olursa yüzde 23. Genel kural: kısalma = zam ÷ (100 + zam).
        Fiyatlar da artarsa kısalma o kadar azalır.
      </p>`;

const duyuru = acik
  ? `2027 rakamı: <a href="${esc(y27.kaynak)}">Bakanlık duyurusu</a>, ${tarih(y27.aciklanma)}.`
  : `2026 rakamı: <a href="${esc(y26.kaynak)}">Bakanlık duyurusu</a>.`;

const govde = `      <header>
        <p class="meta">
          <time datetime="${V.yazi.yayin}">${tarih(V.yazi.yayin)}</time> · __DAKIKA__ dakika${
            V.yazi.guncelleme ? ` · Güncellendi: <time datetime="${V.yazi.guncelleme}">${tarih(V.yazi.guncelleme)}</time>` : ''
          }
        </p>
        <h1 style="font-size: clamp(28px, 4.5vw, 44px)">${h1}</h1>
        <p class="lede">
          ${lede}
        </p>
      </header>

      <h2>${soru}</h2>

      <div class="callout">
        <p>
          ${cevap}
        </p>
      </div>

${ozetTablo}

      <h2>10 ürün, kaç saat?</h2>

      <div class="scroll-x">
        <table class="asg">
          <thead>
            <tr><th scope="col">Ürün</th><th scope="col">Fiyat</th>${acik ? kolon('2027', y27.net) : ''}${kolon('2026', y26.net)}</tr>
          </thead>
          <tbody>
${satirlar}
          </tbody>
        </table>
      </div>

      <p class="asg-not">
        Fiyatlar ${tarih(V.fiyatTarihi)} tarihinde ürün sayfalarından alındı. ${esc(V.fiyatKurali)}
        "Gün" bir iş günü (${saatGun} saat), "ay" bir aylık mesai (${ayMesai} saat) demek; eklenti de süreyi böyle yazar.
      </p>

${zamBolumu}

      <h2>Nasıl hesapladık?</h2>

      <p>
        Income vs Desires eklentisinin kullandığı formülün aynısı:
      </p>

      <blockquote>Saatlik ücret = net maaş ÷ (günlük saat × aylık iş günü)</blockquote>

      <p>
        ${nf(2, 2).format(net)} ÷ (${saatGun} × ${gunAy}) = <strong>${tl2(sAktif)}</strong>. Bir ürünün süresi de
        fiyatının bu saatlik ücrete bölümü. Örnek: ${tl(mont.fiyat)} ÷ ${nf(2, 2).format(sAktif)} = ${nf(1, 1).format(hAktif(mont))} saat,
        yani ${sure(hAktif(mont))}.
      </p>

      <p>
        Bordrodaki saatlik ücret ise ayı 225 saat sayar (30 gün × 7,5 saat), çünkü hafta tatilini de
        içerir. "Bu ürün kaç saatime mal oluyor?" sorusu için fiilen çalışılan ${ayMesai} saat daha doğru
        ölçü; farkı <a href="../blog/saatlik-ucret-nasil-hesaplanir">saatlik ücret nasıl hesaplanır</a>
        yazısında anlattık.
      </p>

      <p>
        Net asgari ücret, brüt ücretten SGK ve işsizlik sigortası primi düşülmüş tutardır. ${duyuru}
      </p>

      <h2>Kendi maaşınla bak</h2>

      <p>
        Asgari ücret herkesin maaşı değil. Kendi net maaşını <a href="../#hesapla">ana sayfadaki hesaplayıcıya</a>
        yaz; bu yazıdaki gibi ayı ${ayMesai} saat sayar. <a href="../saatlik-ucret-hesaplama">Saatlik ücret hesaplama</a>
        sayfası ise haftalık saatten gider, ayı 173 saat sayar; sonuç biraz yüksek çıkar.
      </p>

      <p>
        Bilgisayarda alışveriş yapıyorsan <a href="${esc(V.magaza)}">Income vs Desires</a> Chrome
        eklentisi bunu her fiyat için kendisi yapar: maaşını bir kez girersin, sonra alışveriş sitelerinde
        ${tl(mont.fiyat)} yerine kaç gün olduğunu görürsün. Rakama tıklayınca fiyat geri gelir. Kayıt yok,
        maaşın bize gelmez.
      </p>

      <p>
        Fiyatı saatle görünce bazı şeyler yine alınır, bazıları sepette kalır. İkisi de senin kararın;
        fark, neye karşılık geldiğini bilerek vermek.
      </p>

      <p style="margin-top: 36px">
        <a class="btn" href="${esc(V.magaza)}">Chrome'a ücretsiz ekle</a>
        <a class="btn ghost" href="../#hesapla">Maaşınla hesapla</a>
      </p>

      <hr style="border: 0; border-top: 1px solid var(--rule); margin: 48px 0 24px" />

      <p class="meta">Devamı</p>
      <ul>
        <li><a href="../blog/maas-zammi-hesaplama">Maaş zammı hesaplama: zammın kaç saat ediyor?</a></li>
        <li><a href="../blog/iphone-almak-icin-kac-gun-calismak-gerekir">iPhone almak için kaç gün çalışmak gerekir?</a></li>
        <li><a href="../blog/saatlik-ucret-nasil-hesaplanir">Saatlik ücret nasıl hesaplanır? 225 saat mi, 176 saat mi?</a></li>
        <li><a href="../blog/kira-maasin-yuzde-kaci-olmali">Kira maaşın yüzde kaçı olmalı? Yüzdeyi bırak, güne bak</a></li>
      </ul>`;

// Okuma süresi: görünen gövde metni, dakikada 200 kelime.
const kelime = govde.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
const dakika = Math.max(2, Math.ceil(kelime / 200));
const govdeSon = govde.replace('__DAKIKA__', String(dakika));

const ld = {
  '@context': 'https://schema.org',
  '@type': 'Article',
  headline: title,
  description: aciklama,
  datePublished: V.yazi.yayin,
  dateModified: V.yazi.guncelleme || V.yazi.yayin,
  inLanguage: 'tr',
  image: `${SITE}/og/income-vs-desires-${slug}.png`,
  author: {
    '@type': 'Person',
    name: 'Muhammed Yusuf Hamarat',
    alternateName: 'Yusuf Hamarat',
    url: `${SITE}/`,
    sameAs: ['https://www.instagram.com/m.yusuf_hamarat/'],
  },
  publisher: { '@type': 'Organization', '@id': `${SITE}/#organization`, name: 'hamaratlabs', url: `${SITE}/` },
  mainEntityOfPage: sayfaUrl,
};

const sayfa = `<!DOCTYPE html>
<html lang="tr">
  <!-- Bu dosya üretilir: scripts/ivd-asgari.mjs (veri: scripts/ivd-asgari/veri.json). Elle düzenleme; npm run ivd:asgari -->
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />

    <title>${esc(title)}</title>
    <meta name="description" content="${esc(aciklama)}" />
    <link rel="canonical" href="${sayfaUrl}" />

    <meta property="og:type" content="article" />
    <meta property="og:locale" content="tr_TR" />
    <meta property="og:title" content="${esc(title)}" />
    <meta property="og:description" content="${esc(aciklama)}" />
    <meta property="og:site_name" content="Income vs Desires" />
    <meta property="og:image" content="${SITE}/og/income-vs-desires-${slug}.png" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="Income vs Desires yazısı: ${esc(h1)}" />
    <meta name="twitter:card" content="summary_large_image" />

    <link rel="stylesheet" href="../style.css" />
    <style>
      .asg tbody th { font-size: 14px; letter-spacing: 0; text-transform: none; color: var(--ink); border-bottom-color: var(--rule-soft); }
      .asg small { display: block; margin-top: 2px; font-size: 12px; color: var(--muted); letter-spacing: 0; text-transform: none; }
      .asg small a { color: var(--muted); }
      .asg td { white-space: nowrap; vertical-align: top; }
      .asg-not { font-size: 14px; color: var(--muted); }
      .asg-ozet caption { caption-side: bottom; padding-top: 12px; text-align: left; font-size: 12px; color: var(--muted); }
      @media (max-width: 480px) {
        .article .asg { font-size: 13px; }
        .asg th, .asg td { padding: 10px 5px; }
        .asg th:first-child { padding-left: 0; }
        .asg td small { display: none; }
      }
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
${govdeSon}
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
  </body>
</html>
`;

// Blog dizinindeki kart: işaretler arasını yeniden yazar (ilk çalıştırmada listenin başına ekler),
// sonra diziniSirala listeyi tarihe göre dizer.
const BAS = '<!-- asgari:bas (scripts/ivd-asgari.mjs) -->';
const SON = '<!-- asgari:son -->';
const kart = `${BAS}
        <li>
          <a href="../blog/${slug}">
            <time datetime="${V.yazi.guncelleme || V.yazi.yayin}">${tarih(V.yazi.guncelleme || V.yazi.yayin)} · ${dakika} dakika</time>
            <div>
              <h3>${esc(h1)}</h3>
              <p>${esc(kartOzet)}</p>
            </div>
          </a>
        </li>
        ${SON}`;
function dizinYaz(html) {
  if (html.includes(BAS)) return html.replace(new RegExp(`${BAS.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}[\\s\\S]*?${SON}`), kart);
  const liste = '<ul class="post-list">';
  if (!html.includes(liste)) throw new Error('Blog dizininde <ul class="post-list"> yok.');
  return html.replace(liste, `${liste}\n        ${kart}`);
}

// "Saatlik ücret nasıl hesaplanır" yazısındaki asgari ücret bölümü: rakamlar aynı veriden gelsin diye
// işaretler arası buradan yazılır; yazının geri kalanı elle tutulur. 2027 girilmemişse bölüme dokunulmaz.
const SAAT_BAS = '<!-- asgari-saatlik:bas (scripts/ivd-asgari.mjs) -->';
const SAAT_SON = '<!-- asgari-saatlik:son -->';
function saatlikYaz(html) {
  if (!acik) return html;
  const [i, j] = [html.indexOf(SAAT_BAS), html.indexOf(SAAT_SON)];
  if (i === -1 || j < i) throw new Error('saatlik-ucret-nasil-hesaplanir.html içinde asgari-saatlik işaretleri yok.');
  const dk = Math.round((V.sinemaBileti / s27) * 60);
  if (dk < 80 || dk > 130) throw new Error(`Sinema bileti ${dk} dk tutuyor; "neredeyse bir film süresi" cümlesini gözden geçir.`);
  const bolum = `${SAAT_BAS}
      <h2>Peki asgari ücretle ne oluyor?</h2>

      <p>
        Brüt asgari ücret 31 Aralık 2026'ya kadar ${tl(y26.brut)}, 1 Ocak 2027'den itibaren
        ${tl(y27.brut)}. Yasal ${bordroSaatAy} saate bölününce 2027'nin saatlik brütü ${tl2(y27.brut / bordroSaatAy)},
        kesintiler sonrası neti ${tl2(y27.net / bordroSaatAy)} ediyor. 2026'da bu rakamlar ${tl2(y26.brut / bordroSaatAy)}
        ve ${tl2(y26.net / bordroSaatAy)}.
      </p>

      <p>
        Fiilen çalışılan ${ayMesai} saate bölününce 2027'de bir saat net ${tl2(s27)}. Asgari ücretle
        çalışan biri için ${tl(V.sinemaBileti)}'lik bir sinema bileti yaklaşık
        <strong>${Math.floor(dk / 60)} saat ${dk % 60} dakikalık</strong> çalışma demek; neredeyse bir film süresi.
        Mont, telefon ve market için:
        <a href="../blog/${slug}">${esc(h1.replace(/\?$/, ''))}</a>.
      </p>
      `;
  return html.slice(0, i) + bolum + html.slice(j);
}

// Sosyal medya: aynı tablo düz metin. UTM yalnız kendi linklerimizde (hamaratlabs.com, CWS; pm-ind 2026-12-17);
// kanal ve biçim paylaşılacak yere göre: --kanal instagram --bicim reel (şema: buyume/PLAN.md).
function sosyalUtm(url) {
  const kanal = arg('--kanal') || 'social';
  const bicim = arg('--bicim') || 'post';
  if (!/^[a-z0-9-]+$/.test(kanal) || !/^[a-z0-9-]+$/.test(bicim)) throw new Error('--kanal / --bicim: yalnız a-z, 0-9 ve tire');
  const kampanya = new URL(V.magaza).searchParams.get('utm_campaign') || 'asgari-2027';
  return `${url}?utm_source=${kanal}&utm_medium=${bicim}&utm_campaign=${kampanya}`;
}
function sosyal() {
  const ust = acik
    ? `Yeni asgari ücretle (${tl(y27.net)} net) 10 ürün kaç saat?`
    : `Asgari ücretle (${tl(y26.net)} net) 10 ürün kaç saat?`;
  const satir = (u) => `${u.ad} · ${tl(u.fiyat)} · 2026: ${sure(u.h26)} · 2027: ${acik ? sure(u.h27) : 'karar bekleniyor'}`;
  return [
    ust,
    '',
    'Ürün · Fiyat · 2026 süre · 2027 süre',
    ...urunler.map(satir),
    '',
    `Saatlik ücret = net asgari ücret ÷ (${saatGun} saat × ${gunAy} gün). 2026: ${tl2(s26)}${acik ? `, 2027: ${tl2(s27)}` : ''}.`,
    `Gün = ${saatGun} saatlik iş günü, ay = ${ayMesai} saatlik mesai. Fiyatlar ${tarih(V.fiyatTarihi)}, ürün sayfalarından.`,
    `Kendi maaşınla: ${sosyalUtm(`${SITE}/income-vs-desires/saatlik-ucret-hesaplama`)}`,
    `Chrome eklentisi: ${sosyalUtm(V.magaza.split('?')[0])}`,
    `Yazı ve kaynaklar: ${sosyalUtm(sayfaUrl)}`,
    '',
  ].join('\n');
}

// --- Yaz / kontrol -------------------------------------------------------------
const sayfaYolu = path.join(blogDir, `${slug}.html`);
const dizinYolu = path.join(blogDir, 'index.html');
const dizinKaynak = arg('--cikti') ? path.join(ROOT, 'public', 'income-vs-desires', 'blog', 'index.html') : dizinYolu;
const dizin = diziniSirala(dizinYaz(readFileSync(dizinKaynak, 'utf8')));
const SAATLIK = 'saatlik-ucret-nasil-hesaplanir.html';
const saatlikYolu = path.join(blogDir, SAATLIK);
const saatlikSayfa = saatlikYaz(readFileSync(path.join(path.dirname(dizinKaynak), SAATLIK), 'utf8'));

if (process.argv.includes('--kontrol')) {
  const farklar = [];
  if (readFileSync(sayfaYolu, 'utf8') !== sayfa) farklar.push(path.relative(ROOT, sayfaYolu));
  if (readFileSync(dizinYolu, 'utf8') !== dizin) farklar.push(path.relative(ROOT, dizinYolu));
  if (readFileSync(saatlikYolu, 'utf8') !== saatlikSayfa) farklar.push(path.relative(ROOT, saatlikYolu));
  if (farklar.length) {
    console.error(`ivd-asgari: veriyle uyuşmuyor, npm run ivd:asgari çalıştır: ${farklar.join(', ')}`);
    process.exit(1);
  }
  console.log('ivd-asgari: sayfa, blog dizini ve saatlik ücret yazısındaki bölüm veriyle aynı.');
} else {
  mkdirSync(blogDir, { recursive: true });
  writeFileSync(sayfaYolu, sayfa);
  writeFileSync(dizinYolu, dizin);
  writeFileSync(saatlikYolu, saatlikSayfa);
  console.log(`ivd-asgari: ${sayfaYolu.startsWith(ROOT) ? path.relative(ROOT, sayfaYolu) : sayfaYolu} yazıldı (${acik ? '2027 açıklandı' : '2027 bekleniyor'}, ${dakika} dk, saatlik ${tl2(sAktif)}).`);
}
const sosyalYolu = arg('--sosyal');
if (sosyalYolu) {
  writeFileSync(sosyalYolu, sosyal());
  console.log(`ivd-asgari: sosyal metin ${sosyalYolu}`);
}
