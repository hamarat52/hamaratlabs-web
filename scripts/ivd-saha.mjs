// "10 alışveriş sitesinde fiyatları saate çevirdik" yazısını saha testinin ham verisinden üretir.
//
//   node scripts/ivd-saha.mjs                       sayfayı ve blog dizinindeki kartı yazar
//   node scripts/ivd-saha.mjs --kontrol             dosyalar veriyle aynı mı (fark varsa çıkış 1)
//   node scripts/ivd-saha.mjs --eslesme <yol.md>    yazıdaki her sayının JSON alanını tablo olarak yazar
//   node scripts/ivd-saha.mjs --cikti <klasör>      deneme: repoya dokunmadan başka yere yaz
//
// Veri: scripts/ivd-saha/saha-testi-2026-10-28.json. income-vs-desires reposundaki
// docs/qa/saha-testi-2026-10-28.json'un bayt bayt kopyası (sha1 aşağıda denetlenir). Yazıdaki her sayı
// bu dosyadan okunur ve `alan()` ile kaydedilir; veride beklenmeyen bir değişiklik olursa (örneğin
// başlıktaki "10 site" artık doğru değilse) betik hata verir, sayfa sessizce yanlış yazılmaz.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { diziniSirala } from './ivd-blog-sira.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const arg = (ad) => {
  const i = process.argv.indexOf(ad);
  return i === -1 ? null : process.argv[i + 1];
};
const VERI = path.join(ROOT, 'scripts', 'ivd-saha', 'saha-testi-2026-10-28.json');
const VERI_SHA1 = '5f3b7846c2260800f5d58521dcd0186a49777683';
const ham = readFileSync(VERI);
if (createHash('sha1').update(ham).digest('hex') !== VERI_SHA1) {
  throw new Error('saha-testi JSON değişmiş: IvD reposundaki dosyayla karşılaştır, yazıyı gözden geçir, VERI_SHA1\'i güncelle.');
}
const D = JSON.parse(ham.toString('utf8'));

// İkinci kaynak: aynı gün ABD mağazalarında ayrı deneme (IvD store/raw/probe-en-2026-10-28.jsonl kopyası).
// Yöntemi tablodan farklı (başsız Chrome, geçici profil, yalnız çip sayısı; süre yok: IvD store/raw/README.md
// "Nasıl çekildi" ve "Saha notu"); yazıda ayrı paragrafta durur, tabloya ve özete girmez.
const PROBE = path.join(ROOT, 'scripts', 'ivd-saha', 'probe-en-2026-10-28.jsonl');
const PROBE_SHA1 = '01378de2857cbd225ecd0fff5181f8a371c3310b';
const probeHam = readFileSync(PROBE);
if (createHash('sha1').update(probeHam).digest('hex') !== PROBE_SHA1) {
  throw new Error('probe-en JSONL değişmiş: IvD reposundaki dosyayla karşılaştır, PROBE_SHA1\'i güncelle.');
}
const P = probeHam.toString('utf8').split('\n').filter(Boolean).map((s, i) => ({ ...JSON.parse(s), i }));

const blogDir = arg('--cikti') || path.join(ROOT, 'public', 'income-vs-desires', 'blog');
const SITE = 'https://hamaratlabs.com';
const YAZI = {
  slug: 'alisveris-sitelerinde-fiyatlari-saate-cevirdik',
  yayin: '2026-12-17', // yayın günü değişirse yalnız bunu güncelle
  guncelleme: null,
};
const sayfaUrl = `${SITE}/income-vs-desires/blog/${YAZI.slug}`;
const MAGAZA = 'https://chromewebstore.google.com/detail/aepcofkmmhpdcdcgbhcacpjngoppdblf?utm_source=site&utm_medium=blog&utm_campaign=saha-testi';
const GH = 'https://github.com/hamarat52/income-vs-desires';
const GH_VERI = `${GH}/blob/main/docs/qa/saha-testi-2026-10-28.json`;
const GH_PROBE = `${GH}/blob/main/store/raw/probe-en-2026-10-28.jsonl`;
const GH_PROBE_NOT = `${GH}/blob/main/store/raw/README.md`;
const MDN_UZUN = 'https://developer.mozilla.org/en-US/docs/Web/API/PerformanceLongTaskTiming';
const ESIK_MS = 50; // tarayıcının "uzun görev" eşiği (MDN); ölçüm değil, karşılaştırma çizgisi

// --- Biçim -------------------------------------------------------------------
const nf = (min, max) => new Intl.NumberFormat('tr-TR', { minimumFractionDigits: min, maximumFractionDigits: max });
const sayi = (x) => nf(0, 0).format(x); // 7.594
const ms = (x) => `${nf(1, 1).format(x)} ms`; // 34,1 ms
const tarih = (iso) =>
  new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${iso.slice(0, 10)}T00:00:00Z`));
const saat = (iso) => iso.slice(11, 16); // ölçüm saatleri +03:00 yazılı, olduğu gibi
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// --- Sayı → alan kaydı ---------------------------------------------------------
const ESLESME = [];
function alan(deger, yazim, yol) {
  ESLESME.push({ yazim, deger, yol });
  return yazim;
}
function sart(kosul, mesaj) {
  if (!kosul) throw new Error(`ivd-saha: veri beklentisi tutmadı: ${mesaj}`);
}
const not = (anahtar) => {
  const i = D.notes.findIndex((n) => n.startsWith(anahtar));
  sart(i !== -1, `notes içinde "${anahtar}" yok`);
  return { i, metin: D.notes[i] };
};
const yontem = (desen) => {
  const i = D.method.findIndex((m) => desen.test(m));
  sart(i !== -1, `method içinde ${desen} yok`);
  return { i, m: D.method[i].match(desen) };
};

// --- Veri: site başına son başarılı ölçüm ----------------------------------------
const sonOlcum = new Map();
D.sites.forEach((s, i) => {
  if (s.error === null) sonOlcum.set(s.key, { ...s, i });
});
const BILINMIYOR = new Set(['boyner']); // ürün kartları yüklenmedi (notes), özete katılmaz
const olcum = [...sonOlcum.values()].filter((s) => !BILINMIYOR.has(s.key)).sort((a, b) => b.chips_after_rescan - a.chips_after_rescan);
const boyner = sonOlcum.get('boyner');
const k = (anahtar) => sonOlcum.get(anahtar);

const KARSILASTIRMA = new Set(['google-shopping']);
const siteSay = olcum.filter((s) => !KARSILASTIRMA.has(s.key)).length;
const sayfaSay = olcum.length;
sart(siteSay === 10 && sayfaSay === 11, `başlık 10 site + 1 karşılaştırma sayfası diyor, veri ${siteSay} + ${sayfaSay - siteSay}`);
sart(olcum.every((s) => s.chips_after_rescan > 0), 'her sayfada en az bir fiyat');
sart(olcum.every((s) => s.rescan_counts.length === 5 && s.rescan_counts.every((c) => c === s.chips_after_rescan)), '5 taramanın sayımı aynı');

const enCok = olcum[0];
const toplam = olcum.reduce((t, s) => t + s.chips_after_rescan, 0);
const hizli = olcum.filter((s) => s.rescan_ms_median <= ESIK_MS);
const yavas = olcum.filter((s) => s.rescan_ms_median > ESIK_MS);
sart(yavas.length === 1 && yavas[0].key === 'amazon', 'eşiği aşan tek sayfa Amazon');
const amz = yavas[0];
const enKalabalik = [...olcum].sort((a, b) => b.elements_at_rescan - a.elements_at_rescan);
sart(enKalabalik[0].key === 'amazon', 'en kalabalık sayfa Amazon');
const ikinci = enKalabalik[1];
const enHizli = [...olcum].sort((a, b) => a.rescan_ms_median - b.rescan_ms_median)[0];
const noop = olcum.map((s) => s.noop_ms_median);
const hb = k('hepsiburada');
sart(hb.rescan_ms_median > 45 && hb.rescan_ms_median <= ESIK_MS, 'Hepsiburada eşiğe yakın');
const ix = (s) => `sites[${s.i}]`;

// Sorgu etiketi istek adresinden: ?q / ?k / ?query / ?s, yoksa yol.
function sorgu(s) {
  const u = new URL(s.requested_url);
  const q = ['q', 'k', 'query', 's'].map((p) => u.searchParams.get(p)).find(Boolean);
  return q ? `"${q}" araması` : `${u.pathname.replace(/\//g, '')} ilanları`;
}

// Ayarlar ve saatlik ücret
const A = D.settings_read_only;
sart(A.currency === 'TRY' && A.basis === 'salary' && A.dayUnit === 'shift', 'ayar: TRY, maaşa göre, gün = mesai');
const saatlik = A.salary / (A.hoursPerDay * A.daysPerMonth);
const ayMesai = A.hoursPerDay * A.daysPerMonth;

// Yöntem metninden sayılar
const pencere = yontem(/(\d{3,4})x(\d{3,4})/);
const bekleme = yontem(/sonrasi (\d+) sn beklendi/);
const aralik = yontem(/(\d+),(\d) sn arayla/);
const tekrar = yontem(/(\d+) tekrarin medyani/);
sart(Number(tekrar.m[1]) === amz.rescan_ms.length, 'tekrar sayısı rescan_ms uzunluğu');

// Notlardan sayılar
const mm = not('MediaMarkt');
const mmKaydir = mm.metin.match(/(\d+) kez (\d+) px kaydirinca (\d+) chip/);
sart(mmKaydir, 'MediaMarkt kaydırma notu');
const ty = k('trendyol');
const amzIlk = D.sites.findIndex((s) => s.key === 'amazon' && s.page_title === 'Üzgünüz');
sart(amzIlk !== -1, 'Amazon ilk deneme hata sayfası');
const amzIlkS = D.sites[amzIlk];
const filtre = not('Teknosa ve Hepsiburada');
const filtreOrnek = filtre.metin.match(/\((\d+ TL), ([\d.]+ TL)/);
sart(filtreOrnek, 'filtre aralığı örnekleri');
const boynerNot = not('Boyner');

// Ölçüm saat aralığı (tablodaki ölçümler + Boyner, aynı gün)
const saatler = [...sonOlcum.values()].map((s) => s.measured_at).sort();
sart(saatler.every((t) => t.startsWith(D.date)), 'bütün ölçümler aynı gün');

// ABD denemesi (ikinci kaynak)
const enP = P.filter((r) => r.lang === 'en');
const host = (r) => new URL(r.requested).hostname.replace(/^www\./, '');
const enAcik = enP.filter((r) => r.chips > 0);
sart(enAcik.length === 2 && enAcik.map(host).join(',') === 'ikea.com,zappos.com', 'ABD denemesinde fiyat çevrilen iki sayfa IKEA ve Zappos');
const ikea = enAcik[0];
const zappos = enAcik[1];
const target = enP.find((r) => host(r) === 'target.com');
sart(target && target.chips === 0 && target.dollarTexts === 0 && /Target/.test(target.title), 'Target açıldı, dolar metni yok');
const engel = enP.filter((r) => r.chips === 0 && r !== target);
const ENGEL = /Just a moment|Access Denied|Access to this page|Robot or human|Attention Required|Error Page|Select your Country/;
sart(engel.every((r) => ENGEL.test(r.title) || r.url.startsWith('chrome-error:')), 'diğer sıfır sayfalar engel/hata/ülke seçimi');
sart(enP.every((r) => new Date(r.at).toLocaleDateString('sv-SE', { timeZone: 'Europe/Istanbul' }) === D.date), 'ABD denemesi aynı gün (İstanbul saati)');
const ikeaQ = new URL(ikea.requested).searchParams.get('q');
sart(ikeaQ === 'desk lamp', 'IKEA sorgusu');
alan(enP.length, String(enP.length), `probe-en: lang=en satır sayısı`);
alan(ikea.chips, String(ikea.chips), `probe-en satır ${ikea.i}.chips (ikea)`);
alan(zappos.chips, String(zappos.chips), `probe-en satır ${zappos.i}.chips (zappos)`);
alan(engel.length, String(engel.length), 'probe-en: chips=0, Target hariç; başlık bot/engel/hata/ülke seçimi');
alan(enP[0].at, tarih(D.date), 'probe-en at (UTC) İstanbul saatinde date ile aynı gün');

// Örnek çeviriler (JSON sample_conversions'tan, olduğu gibi)
const ornekSec = [
  ['migros', 3],
  ['lcw', 0],
  ['trendyol', 0],
  ['n11', 0],
  ['sahibinden', 0],
];
const ornekler = ornekSec.map(([key, j]) => {
  const s = k(key);
  const [fiyat, sure] = s.sample_conversions[j].split(' -> ');
  sart(fiyat && sure, `${key} örnek ${j}`);
  alan(s.sample_conversions[j], `${fiyat} → ${sure}`, `${ix(s)}.sample_conversions[${j}]`);
  return { s, fiyat, sure };
});

// --- Metin -------------------------------------------------------------------
const title = `${siteSay} alışveriş sitesinde fiyatları saate çevirdik: saha testi`;
const h1 = `${siteSay} alışveriş sitesinde fiyatları saate çevirdik`;
const aciklama = `${tarih(D.date)} tarihinde Income vs Desires eklentisini ${sayfaSay} gerçek alışveriş sayfasında ölçtük: tek sayfada ${enCok.chips_after_rescan}'e kadar fiyat, ${sayfaSay} sayfanın ${hizli.length}'unda tarama ${ESIK_MS} ms ya da altı. Yöntem ve ham veri açık.`;
sart(enCok.chips_after_rescan === 145 && hizli.length === 10, 'açıklamadaki ek (145\'e, 10\'unda) sayıya uyuyor');
sart(D.date.startsWith('2026-'), 'girişteki "2026\'da" eki yıla uyuyor');
const kartOzet = `${tarih(D.date)} tarihinde ${sayfaSay} gerçek alışveriş sayfasında ölçtük: kaç fiyat çevrildi, tarama kaç milisaniye sürdü, nerede aksadı.`;

alan(D.date, tarih(D.date), 'date');
alan(D.extension_version, D.extension_version, 'extension_version');
alan(siteSay, String(siteSay), `sites[] son başarılı ölçüm, boyner ve google-shopping hariç (${olcum.filter((s) => !KARSILASTIRMA.has(s.key)).map((s) => s.key).join(', ')})`);
alan(sayfaSay, String(sayfaSay), 'sites[] son başarılı ölçüm, boyner hariç (google-shopping dahil)');
alan(enCok.chips_after_rescan, String(enCok.chips_after_rescan), `${ix(enCok)}.chips_after_rescan (${enCok.key}, en yüksek)`);
alan(hizli.length, String(hizli.length), `rescan_ms_median <= ${ESIK_MS} olan sayfa sayısı (${sayfaSay} sayfa içinde)`);
alan(ESIK_MS, String(ESIK_MS), 'JSON değil: karşılaştırma eşiği, MDN PerformanceLongTaskTiming "50 milliseconds or more"');
alan(toplam, sayi(toplam), `${sayfaSay} sayfanın chips_after_rescan toplamı`);
alan(amz.rescan_ms_median, ms(amz.rescan_ms_median), `${ix(amz)}.rescan_ms_median`);
alan(amz.elements_at_rescan, sayi(amz.elements_at_rescan), `${ix(amz)}.elements_at_rescan`);
alan(ikinci.elements_at_rescan, sayi(ikinci.elements_at_rescan), `${ix(ikinci)}.elements_at_rescan (${ikinci.key}, ikinci en kalabalık)`);
alan(Math.min(...amz.rescan_ms), ms(Math.min(...amz.rescan_ms)), `${ix(amz)}.rescan_ms en küçük`);
alan(Math.max(...amz.rescan_ms), ms(Math.max(...amz.rescan_ms)), `${ix(amz)}.rescan_ms en büyük`);
alan(enHizli.rescan_ms_median, ms(enHizli.rescan_ms_median), `${ix(enHizli)}.rescan_ms_median (${enHizli.key}, en kısa)`);
alan(enHizli.elements_at_rescan, sayi(enHizli.elements_at_rescan), `${ix(enHizli)}.elements_at_rescan`);
alan(hb.rescan_ms_median, ms(hb.rescan_ms_median), `${ix(hb)}.rescan_ms_median`);
alan(Math.min(...noop), nf(1, 1).format(Math.min(...noop)), `noop_ms_median en küçük (${sayfaSay} sayfa)`);
alan(Math.max(...noop), nf(1, 1).format(Math.max(...noop)), `noop_ms_median en büyük (${sayfaSay} sayfa)`);
alan(`${pencere.m[1]}x${pencere.m[2]}`, `${pencere.m[1]}×${pencere.m[2]}`, `method[${pencere.i}]`);
alan(bekleme.m[1], bekleme.m[1], `method[${bekleme.i}]`);
alan(`${aralik.m[1]},${aralik.m[2]}`, `${aralik.m[1]},${aralik.m[2]}`, `method[${aralik.i}]`);
alan(tekrar.m[1], tekrar.m[1], `method[${tekrar.i}] ve rescan_ms uzunluğu`);
alan(A.salary, sayi(A.salary), 'settings_read_only.salary');
alan(A.hoursPerDay, String(A.hoursPerDay), 'settings_read_only.hoursPerDay');
alan(A.daysPerMonth, String(A.daysPerMonth), 'settings_read_only.daysPerMonth');
alan(saatlik, nf(2, 2).format(saatlik), 'türetilmiş: salary ÷ (hoursPerDay × daysPerMonth)');
alan(ayMesai, String(ayMesai), 'türetilmiş: hoursPerDay × daysPerMonth');
alan(saatler[0], saat(saatler[0]), 'measured_at en erken (son başarılı ölçümler)');
alan(saatler.at(-1), saat(saatler.at(-1)), 'measured_at en geç (son başarılı ölçümler)');
alan(boyner.chips_after_rescan, String(boyner.chips_after_rescan), `${ix(boyner)}.chips_after_rescan + notes[${boynerNot.i}]`);
alan(mm.metin, `${k('mediamarkt').chips_after_rescan} / ${mmKaydir[1]} / ${mmKaydir[2]} / ${mmKaydir[3]}`, `${ix(k('mediamarkt'))}.chips_after_rescan; notes[${mm.i}] (kaydırma sayısı, px, chip)`);
alan(amzIlkS.elements_initial, `${amzIlkS.elements_initial} / ${amzIlkS.chips_initial}`, `sites[${amzIlk}].elements_initial / chips_initial (ilk Amazon denemesi)`);
alan(ty.chips_initial, `${ty.chips_initial} / ${ty.chips_after_rescan}`, `${ix(ty)}.chips_initial / chips_after_rescan`);
alan(filtre.metin, `${filtreOrnek[1]} / ${filtreOrnek[2]}`, `notes[${filtre.i}]`);

// Tablo
const satirlar = olcum
  .map((s) => {
    alan(s.chips_after_rescan, String(s.chips_after_rescan), `${ix(s)}.chips_after_rescan (${s.key})`);
    alan(s.rescan_ms_median, ms(s.rescan_ms_median), `${ix(s)}.rescan_ms_median (${s.key})`);
    alan(s.elements_at_rescan, sayi(s.elements_at_rescan), `${ix(s)}.elements_at_rescan (${s.key})`);
    const fiyatNot = s.key === 'mediamarkt' ? '<small>kaydırmadan</small>' : '';
    return (
      `            <tr><th scope="row">${esc(s.site)}<small>${esc(sorgu(s))}</small></th>` +
      `<td>${s.chips_after_rescan}${fiyatNot}</td>` +
      `<td${s.rescan_ms_median > ESIK_MS ? ' class="asim"' : ''}>${ms(s.rescan_ms_median)}<small>${sayi(s.elements_at_rescan)} element</small></td></tr>`
    );
  })
  .join('\n');

const ornekListe = ornekler
  .map(({ s, fiyat, sure }) => `        <li>${esc(s.site)}, ${esc(sorgu(s))}: ${esc(fiyat)} → <strong>${esc(sure)}</strong></li>`)
  .join('\n');

const govde = `      <header>
        <p class="meta">
          <time datetime="${YAZI.yayin}">${tarih(YAZI.yayin)}</time> · Ölçüm: <time datetime="${D.date}">${tarih(D.date)}</time> · __DAKIKA__ dakika
        </p>
        <h1 style="font-size: clamp(28px, 4.5vw, 44px)">${esc(h1)}</h1>
        <p class="lede">
          Income vs Desires, alışveriş sitelerindeki fiyatı maaşına göre çalışma süresine çeviren ücretsiz bir Chrome
          eklentisi. "Gerçekten çalışıyor mu, hangi sitelerde, sayfayı yavaşlatır mı?" sorusuna iddiayla değil ölçümle
          cevap vermek için ${tarih(D.date)}'da, eklentinin ${D.extension_version} sürümüyle büyük alışveriş sitelerinin arama
          sayfalarını tek tek açtık. Tablo ve yöntem aşağıda, ham veri GitHub'da.
        </p>
      </header>

      <div class="callout">
        <p>
          <strong>Kısa cevap:</strong> ${siteSay} alışveriş sitesi ve bir fiyat karşılaştırma sayfası, toplam ${sayfaSay} sayfanın
          hepsinde fiyatlar çalışma süresine çevrildi; toplam <strong>${sayi(toplam)} fiyat</strong>. Tek sayfada en çok
          <strong>${enCok.chips_after_rescan}</strong> fiyat çevrildi. Eklentinin sayfayı baştan taraması ${sayfaSay} sayfanın
          <strong>${hizli.length}'unda ${ESIK_MS} milisaniye ya da daha kısa</strong> sürdü; tek istisna testin en kalabalık sayfası
          olan ${esc(amz.site)} oldu (${ms(amz.rescan_ms_median)}).
        </p>
      </div>

      <h2>${sayfaSay} sayfa, kaç fiyat, kaç milisaniye?</h2>

      <div class="scroll-x">
        <table class="saha">
          <caption>${tarih(D.date)} · eklenti ${D.extension_version} · masaüstü Chrome, ${pencere.m[1]}×${pencere.m[2]} pencere · süre ${tekrar.m[1]} taramanın medyanı</caption>
          <thead>
            <tr><th scope="col">Site ve sayfa</th><th scope="col">Çevrilen fiyat</th><th scope="col">Tarama</th></tr>
          </thead>
          <tbody>
${satirlar}
          </tbody>
        </table>
      </div>

      <p class="saha-not">
        "Çevrilen fiyat", eklentinin o sayfada süreye çevirdiği tutar sayısı: ürün fiyatı, üstü çizili eski fiyat ve
        sayfada yazan filtre aralıkları dahil. Sayfalar kaydırılmadı; kaydırdıkça ürün yükleyen sitelerde sayı ilk
        yüklenen kartlarla sınırlı. "Tarama", eklentinin sayfayı baştan tarayıp fiyatları yeniden çevirmesinin süresi.
      </p>

      <h2>Maaş ${sayi(A.salary)} TL olsaydı</h2>

      <p>
        Test sırasında eklentide ${sayi(A.salary)} TL net maaş, günde ${A.hoursPerDay} saat ve ayda ${A.daysPerMonth} gün ayarlıydı.
        Bu ayarla bir saatlik çalışma ${nf(2, 2).format(saatlik)} TL eder. Eklentinin o gün sayfalarda yazdığı birkaç örnek:
      </p>

      <ul>
${ornekListe}
      </ul>

      <p>
        "Gün" bir iş günü (${A.hoursPerDay} saat), "ay" bir aylık mesai (${ayMesai} saat) demek; yıl da on iki aylık mesai.
        Süreye tıklayınca fiyat geri gelir. Aynı hesabı kendi maaşınla
        <a href="../saatlik-ucret-hesaplama">saatlik ücret hesaplama</a> sayfasında yapabilirsin.
      </p>

      <figure class="saha-fig">
        <p class="saha-etiket">Eklenti kapalı</p>
        <img src="../img/saha-trendyol-kapali.webp" width="960" height="416" loading="lazy" decoding="async"
          alt="Trendyol spor ayakkabı aramasında iki ürün kartı, eklenti kapalıyken: fiyatlar TL olarak yazıyor." />
        <p class="saha-etiket">Eklenti açık</p>
        <img src="../img/saha-trendyol-acik.webp" width="960" height="416" loading="lazy" decoding="async"
          alt="Aynı iki ürün kartı eklenti açıkken: fiyatların yerinde çalışma saati yazıyor, üstü çizili eski fiyat da saate çevrilmiş." />
        <figcaption>
          Ölçüm günü, aynı Trendyol araması ve aynı sayfa yüklemesi; maaş ayarı testtekiyle aynı. Kareler mağaza görselleri
          için ayrı bir tarayıcı oturumunda çekildi, tablodaki sayılar bu karelerden gelmiyor. Gri yazılı ikinci tutar
          sitenin üstü çizili eski fiyatı.
        </figcaption>
      </figure>

      <h2>Eklenti sayfayı yavaşlatır mı?</h2>

      <p>
        Ölçtüğümüz şey eklentinin kendi işi: sayfadaki çevrilmiş fiyatları geri alıp bütün sayfayı baştan taraması.
        Bu, eklenti panelindeki "Sayfayı yeniden tara" düğmesinin yaptığı iş; ilk açılıştaki taramadan farkı, önce
        geri alma adımını da içermesi. Medyan süreler ${ms(enHizli.rescan_ms_median)}
        (${esc(enHizli.site)}, ${sayi(enHizli.elements_at_rescan)} element) ile ${ms(amz.rescan_ms_median)}
        (${esc(amz.site)}, ${sayi(amz.elements_at_rescan)} element) arasında.
      </p>

      <p>
        Neden ${ESIK_MS} milisaniye? Tarayıcılar ana iş parçacığını ${ESIK_MS} milisaniye ya da daha uzun meşgul eden işi
        <a href="${MDN_UZUN}">"uzun görev"</a> sayar; uzun görevler tıklama ve kaydırmaya cevabı geciktirebilir.
        ${sayfaSay} sayfanın ${hizli.length}'u bu çizginin altında kaldı; ${esc(hb.site)} ${ms(hb.rescan_ms_median)} ile sınırdaydı.
      </p>

      <p>
        Çizgiyi geçen tek sayfa ${esc(amz.site)}. Sayfa ${sayi(amz.elements_at_rescan)} elementle testin en kalabalık sayfasıydı
        (ikincisi ${sayi(ikinci.elements_at_rescan)} elementle ${esc(ikinci.site)}) ve beş tekrarın süresi ${ms(Math.min(...amz.rescan_ms))}
        ile ${ms(Math.max(...amz.rescan_ms))} arasında oynadı. Yavaşlığın nedenini ayrıca ölçmedik; elimizdeki tek ipucu sayfanın büyüklüğü.
      </p>

      <p>
        Bu süreler eklentiye giden mesajın gidiş dönüşünü de içeriyor; boş bir mesajla ölçülen bu ek yük sayfa başına
        ${nf(1, 1).format(Math.min(...noop))} ile ${nf(1, 1).format(Math.max(...noop))} ms arasında. Sayfanın toplam açılış hızını
        (Lighthouse, Core Web Vitals) bu testte ölçmedik.
      </p>

      <h2>Nasıl ölçtük?</h2>

      <ol>
        <li><strong>Tarih ve sürüm:</strong> ${tarih(D.date)}, ölçümler ${saat(saatler[0])} ile ${saat(saatler.at(-1))} arasında. Income vs Desires ${D.extension_version}, kaynak koddan yüklü.</li>
        <li><strong>Tarayıcı:</strong> masaüstü Google Chrome, ayrı bir test profili; başsız (headless) mod değil. Pencere ${pencere.m[1]}×${pencere.m[2]} piksele sabitlendi.</li>
        <li><strong>Sayfa:</strong> her sitenin arama ya da liste sayfası (tablodaki sorgu). Sayfa yüklendikten sonra geç gelen ürün kartları için ${bekleme.m[1]} saniye beklendi, kaydırma yapılmadı.</li>
        <li><strong>Sayım ve süre:</strong> eklentiye "sayfayı yeniden tara" mesajı gönderildi, eklenti çevirdiği fiyat sayısıyla cevap verdi. Süre bu mesajın gidiş dönüşü; ${aralik.m[1]},${aralik.m[2]} saniye arayla ${tekrar.m[1]} tekrar, tabloda medyanı.</li>
        <li><strong>Element:</strong> sayfadaki bütün HTML elementlerinin sayısı, eklentinin eklediği etiketler dahil.</li>
        <li><strong>Ayar:</strong> ${sayi(A.salary)} TL net maaş, günde ${A.hoursPerDay} saat, ayda ${A.daysPerMonth} gün. Ayar yalnız fiyatın kaç saat yazacağını belirler.</li>
      </ol>

      <h2>Aksayanlar ve sınırlar</h2>

      <ul>
        <li><strong>Boyner:</strong> arama sayfası açıldı ama ürün kartları test tarayıcısında yüklenmedi, kaydırınca da gelmedi. Eklentinin bulduğu ${boyner.chips_after_rescan} tutar sayfanın sabit metinleriydi, ürün fiyatı değil. Sonuç bilinmiyor; bu yüzden tabloya ve özete katmadık.</li>
        <li><strong>MediaMarkt:</strong> ürünleri kaydırdıkça yüklüyor. Kaydırmadan ${k('mediamarkt').chips_after_rescan} fiyat vardı; ayrı bir denemede ${mmKaydir[1]} kez ${mmKaydir[2]} piksel kaydırınca ${mmKaydir[3]} fiyat çevrildi.</li>
        <li><strong>Amazon:</strong> ilk arama (spor ayakkabı) sitenin "Üzgünüz" hata sayfasına düştü: ${amzIlkS.elements_initial} element, ${amzIlkS.chips_initial} fiyat. Aynı gün kulaklık aramasıyla yeniden ölçtük; tablodaki o.</li>
        <li><strong>n11:</strong> ilk denemede bizim test aracımızın sekme açma komutu zaman aşımına uğradı; aynı adres öğleden sonra ölçüldü.</li>
        <li><strong>Trendyol:</strong> ilk yüklemede ${ty.chips_initial} fiyat çevrildi, baştan taramada ${ty.chips_after_rescan}. Fark ekranda boyutu sıfır olan, görünmeyen fiyat kopyaları; görünen sonucu değiştirmiyor. Sonuç sayfası yüklemeden yüklemeye de değişiyor.</li>
        <li><strong>Hepsiburada ve Teknosa:</strong> sayılan fiyatların bir kısmı filtre aralıkları (${filtreOrnek[1]}, ${filtreOrnek[2]} gibi); sayfada görünen fiyat metni oldukları için sayıldı.</li>
        <li><strong>Genel:</strong> tek gün, tek tarayıcı, tek pencere boyutu. Siteler tasarımlarını sık değiştiriyor; bugün aynı sayfa farklı sonuç verebilir. Test ${D.extension_version} ile yapıldı, mağazadaki sürüm daha yeni olabilir. Telefon tarayıcısı denenmedi; eklenti masaüstü Chrome için.</li>
        <li><strong>Çalışmadığı yerler:</strong> eklenti, gizlilik için bankaların internet sitelerinde ve e-posta, belge gibi bazı servislerde hiç çalışmaz.</li>
      </ul>

      <h2>ABD'de dolar fiyatlar (ayrı deneme)</h2>

      <p>
        Aynı gün İngilizce mağaza görselleri için dolar fiyatlı sayfa ararken eklentiyi ABD'deki ${enP.length} mağaza
        sayfasında da denedik. Açılan iki sayfada dolar ($) yazılı fiyatlar çalışma süresine çevrildi: IKEA ABD'de
        "${esc(ikeaQ)}" aramasında ${ikea.chips}, Zappos'un spor ayakkabı sayfasında ${zappos.chips} fiyat. Target açıldı ama
        sayfada dolar yazılı fiyat yoktu; kalan ${engel.length} sayfa bot doğrulaması, erişim engeli, hata ya da ülke seçimi
        sayfasına düştü.
      </p>

      <p class="saha-not">
        Bu deneme tablonun yöntemiyle yapılmadı: başsız (headless) Chrome, geçici bir profil; sayılan şey sayfada
        süreye çevrilen fiyat sayısı, süre ölçülmedi. Bu yüzden tabloya ve özete katmadık. Ham çıktı:
        <a href="${GH_PROBE}">probe-en-2026-10-28.jsonl</a>; yöntem notu <a href="${GH_PROBE_NOT}">store/raw/README.md</a>
        ("Saha notu").
      </p>

      <h2>Ham veri</h2>

      <p>
        Ölçümün bütün alanları (site başına beş tekrarın süreleri, ilk ve sonraki sayım, örnek çeviriler, notlar)
        açık kaynak depoda: <a href="${GH_VERI}">saha-testi-2026-10-28.json</a>. Eklentinin kodu ve yöntemin kısa hali
        <a href="${GH}">GitHub'da</a>.
      </p>

      <p>
        Net asgari ücretle örnekler için <a href="../blog/asgari-ucretle-kac-saat">asgari ücretle bir mont kaç saat?</a>
        yazısına bak.
      </p>

      <p style="margin-top: 36px">
        <a class="btn" href="${esc(MAGAZA)}">Chrome'a ücretsiz ekle</a>
        <a class="btn ghost" href="../saatlik-ucret-hesaplama">Maaşınla hesapla</a>
      </p>

      <hr style="border: 0; border-top: 1px solid var(--rule); margin: 48px 0 24px" />

      <p class="meta">Devamı</p>
      <ul>
        <li><a href="../blog/asgari-ucretle-kac-saat">Asgari ücretle bir mont kaç saat?</a></li>
        <li><a href="../blog/saatlik-ucret-nasil-hesaplanir">Saatlik ücret nasıl hesaplanır? 225 saat mi, 176 saat mi?</a></li>
      </ul>`;

sart(!/—/.test(govde), 'gövdede em dash');
// Okuma süresi: görünen gövde metni, dakikada 200 kelime.
const kelime = govde.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
const dakika = Math.max(2, Math.ceil(kelime / 200));
const govdeSon = govde.replace('__DAKIKA__', String(dakika));

const ld = {
  '@context': 'https://schema.org',
  '@type': 'Article',
  headline: title,
  description: aciklama,
  datePublished: YAZI.yayin,
  dateModified: YAZI.guncelleme || YAZI.yayin,
  inLanguage: 'tr',
  image: `${SITE}/og/income-vs-desires-${YAZI.slug}.png`,
  author: {
    '@type': 'Person',
    name: 'Muhammed Yusuf Hamarat',
    alternateName: 'Yusuf Hamarat',
    url: `${SITE}/`,
    sameAs: ['https://www.instagram.com/m.yusuf_hamarat/'],
  },
  publisher: { '@type': 'Organization', '@id': `${SITE}/#organization`, name: 'hamaratlabs', url: `${SITE}/` },
  mainEntityOfPage: sayfaUrl,
  isBasedOn: GH_VERI,
};
const ldMetin = JSON.stringify(ld, null, 2).replace(/</g, '\\u003c');

const sayfa = `<!DOCTYPE html>
<html lang="tr">
  <!-- Bu dosya üretilir: scripts/ivd-saha.mjs (veri: scripts/ivd-saha/saha-testi-2026-10-28.json). Elle düzenleme; npm run ivd:saha -->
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
    <meta property="og:image" content="${SITE}/og/income-vs-desires-${YAZI.slug}.png" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="Income vs Desires yazısı: ${esc(h1)}" />
    <meta name="twitter:card" content="summary_large_image" />

    <link rel="stylesheet" href="../style.css" />
    <style>
      .article .saha caption { caption-side: top; text-align: left; font-size: 12px; color: var(--muted); padding-bottom: 10px; }
      .saha tbody th { font-size: 14px; letter-spacing: 0; text-transform: none; color: var(--ink); border-bottom-color: var(--rule-soft); }
      .saha small { display: block; margin-top: 2px; font-size: 12px; color: var(--muted); letter-spacing: 0; text-transform: none; }
      .saha td { white-space: nowrap; vertical-align: top; text-align: right; }
      .saha thead th:nth-child(n + 2) { text-align: right; }
      .saha td.asim { color: var(--stamp); }
      .saha-not { font-size: 14px; color: var(--muted); }
      .saha-fig { margin: 32px 0; }
      .saha-fig img { display: block; width: 100%; height: auto; border: 1px solid var(--rule-soft); }
      .saha-etiket { margin: 14px 0 6px; font-family: var(--mono); font-size: 12px; letter-spacing: 0.08em; text-transform: uppercase; color: var(--muted); }
      .saha-fig figcaption { margin-top: 10px; font-size: 14px; color: var(--muted); }
      @media (max-width: 480px) {
        .article .saha { font-size: 13px; }
        .saha th, .saha td { padding: 10px 5px; }
        .saha th:first-child { padding-left: 0; }
        .saha td:last-child, .saha th:last-child { padding-right: 0; }
      }
    </style>
    <link
      rel="icon"
      href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>⏳</text></svg>"
    />

    <script type="application/ld+json">
${ldMetin.replace(/^/gm, '      ')}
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
const BAS = '<!-- saha:bas (scripts/ivd-saha.mjs) -->';
const SON = '<!-- saha:son -->';
const kart = `${BAS}
        <li>
          <a href="../blog/${YAZI.slug}">
            <time datetime="${YAZI.guncelleme || YAZI.yayin}">${tarih(YAZI.guncelleme || YAZI.yayin)} · ${dakika} dakika</time>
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

// --- Yaz / kontrol -------------------------------------------------------------
const sayfaYolu = path.join(blogDir, `${YAZI.slug}.html`);
const dizinYolu = path.join(blogDir, 'index.html');
const dizinKaynak = arg('--cikti') ? path.join(ROOT, 'public', 'income-vs-desires', 'blog', 'index.html') : dizinYolu;
const dizin = diziniSirala(dizinYaz(readFileSync(dizinKaynak, 'utf8')));

if (process.argv.includes('--kontrol')) {
  const farklar = [];
  if (readFileSync(sayfaYolu, 'utf8') !== sayfa) farklar.push(path.relative(ROOT, sayfaYolu));
  if (readFileSync(dizinYolu, 'utf8') !== dizin) farklar.push(path.relative(ROOT, dizinYolu));
  if (farklar.length) {
    console.error(`ivd-saha: veriyle uyuşmuyor, npm run ivd:saha çalıştır: ${farklar.join(', ')}`);
    process.exit(1);
  }
  console.log('ivd-saha: sayfa ve blog dizini veriyle aynı.');
} else {
  mkdirSync(blogDir, { recursive: true });
  writeFileSync(sayfaYolu, sayfa);
  writeFileSync(dizinYolu, dizin);
  console.log(`ivd-saha: ${sayfaYolu.startsWith(ROOT) ? path.relative(ROOT, sayfaYolu) : sayfaYolu} yazıldı (${dakika} dk, ${kelime} kelime).`);
}
const eslesmeYolu = arg('--eslesme');
if (eslesmeYolu) {
  const satir = (e) => `| ${String(e.yazim).replace(/\|/g, '\\|')} | ${String(e.deger).replace(/\|/g, '\\|').slice(0, 80)} | ${e.yol.replace(/\|/g, '\\|')} |`;
  writeFileSync(
    eslesmeYolu,
    [`# Sayı → JSON alanı (${path.relative(ROOT, VERI)}, sha1 ${VERI_SHA1})`, '', '| Yazıdaki yazım | Ham değer | Alan |', '|---|---|---|', ...ESLESME.map(satir), ''].join('\n')
  );
  console.log(`ivd-saha: eşleşme tablosu ${eslesmeYolu} (${ESLESME.length} satır)`);
}
