// IndexNow: yayından sonra değişen sitemap adreslerini IndexNow'a bildirir (Bing, Yandex, Seznam, Naver...;
// api.indexnow.org bildirimi katılımcı bütün motorlarla paylaşır). Google IndexNow kullanmaz.
// Protokol: https://www.indexnow.org/documentation (anahtar 8-128 karakter, kökte <anahtar>.txt, POST en çok 10.000 adres).
//
// Kullanım:
//   node scripts/indexnow.mjs --eski <eski-sitemap> --yeni dist/sitemap.xml   (CI: yalnız değişenler)
//   node scripts/indexnow.mjs --hepsi --yeni https://hamaratlabs.com/sitemap.xml  (bir kerelik: bütün adresler)
//   node scripts/indexnow.mjs --url https://hamaratlabs.com/sesver [--url ...]  (elle tek tek)
//   --dene: hiçbir şey göndermez, listeyi ve isteği yazar.
// --eski/--yeni dosya yolu ya da https adresi olabilir.
//
// "Değişen" = yeni sitemap'te olup eskide olmayan, lastmod'u değişen ya da sitemap'ten çıkan adres
// (IndexNow silinen adreslerin de bildirilmesini ister). lastmod sayfa kaynaklarının git tarihidir
// (generate-sitemap.mjs); aynı gün içinde ikinci kez değişen sayfa lastmod'u değişmediği için yakalanmaz.
// Anahtar: public/ altında adı <32 hex>.txt olan ve içeriği adıyla aynı tek dosya. Sır değildir, herkese açık durur.
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://hamaratlabs.com';
const HOST = new URL(SITE).host;
const ENDPOINT = 'https://api.indexnow.org/indexnow';
const MAX = 10000;

const args = process.argv.slice(2);
const opt = name => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
};
const has = name => args.includes(name);
const DENE = has('--dene');
const sleep = ms => new Promise(r => setTimeout(r, ms));

function anahtarBul() {
  const pub = path.join(ROOT, 'public');
  const adaylar = readdirSync(pub).filter(f => /^[0-9a-f]{32}\.txt$/.test(f));
  const gecerli = adaylar.filter(f => readFileSync(path.join(pub, f), 'utf8').trim() === f.slice(0, -4));
  if (gecerli.length !== 1) throw new Error(`public/ altında tek geçerli IndexNow anahtar dosyası olmalı, ${gecerli.length} bulundu`);
  return gecerli[0].slice(0, -4);
}

async function oku(kaynak) {
  if (!kaynak) return null;
  if (/^https?:\/\//.test(kaynak)) {
    const r = await fetch(kaynak, { headers: { 'cache-control': 'no-cache' } });
    if (!r.ok) throw new Error(`${kaynak}: HTTP ${r.status}`);
    return r.text();
  }
  return existsSync(kaynak) ? readFileSync(kaynak, 'utf8') : null;
}

// loc -> lastmod ('' = lastmod yok)
function sitemapCoz(xml) {
  const m = new Map();
  for (const blok of xml.matchAll(/<url>([\s\S]*?)<\/url>/g)) {
    const loc = /<loc>\s*([^<\s]+)\s*<\/loc>/.exec(blok[1])?.[1];
    if (!loc) continue;
    m.set(loc, /<lastmod>\s*([^<\s]+)\s*<\/lastmod>/.exec(blok[1])?.[1] ?? '');
  }
  return m;
}

async function anahtarYayindaMi(key) {
  const url = `${SITE}/${key}.txt`;
  for (let deneme = 1; deneme <= 6; deneme++) {
    try {
      const r = await fetch(url, { headers: { 'cache-control': 'no-cache' } });
      if (r.ok && (await r.text()).trim() === key) return true;
      console.log(`indexnow: anahtar dosyası henüz yayında değil (${url}, HTTP ${r.status}), deneme ${deneme}/6`);
    } catch (e) {
      console.log(`indexnow: anahtar dosyası okunamadı (${e.message}), deneme ${deneme}/6`);
    }
    await sleep(10000);
  }
  return false;
}

async function main() {
  const key = anahtarBul();
  let liste = [];

  if (has('--url')) {
    args.forEach((a, i) => a === '--url' && args[i + 1] && liste.push(args[i + 1]));
  } else {
    const yeniXml = await oku(opt('--yeni') ?? path.join(ROOT, 'dist', 'sitemap.xml'));
    if (!yeniXml) throw new Error('yeni sitemap okunamadı (--yeni)');
    const yeni = sitemapCoz(yeniXml);
    if (has('--hepsi')) {
      liste = [...yeni.keys()];
    } else {
      let eskiXml = null;
      try {
        eskiXml = await oku(opt('--eski'));
      } catch (e) {
        console.warn(`indexnow: eski sitemap okunamadı (${e.message})`);
      }
      const eski = eskiXml ? sitemapCoz(eskiXml) : new Map();
      if (!eski.size) {
        // Karşılaştıracak bir şey yoksa her şeyi göndermek yerine dur: bir kerelik toplu gönderim --hepsi ile bilerek yapılır.
        console.warn('indexnow: eski sitemap yok ya da boş; değişen adres hesaplanamadı, gönderim yapılmadı.');
        return;
      }
      for (const [loc, lm] of yeni) if (!eski.has(loc) || eski.get(loc) !== lm) liste.push(loc);
      for (const loc of eski.keys()) if (!yeni.has(loc)) liste.push(loc); // sitemap'ten çıkan (silinen/taşınan)
    }
  }

  liste = [...new Set(liste)].filter(u => {
    try {
      return new URL(u).host === HOST;
    } catch {
      return false;
    }
  });
  if (!liste.length) {
    console.log('indexnow: değişen adres yok, gönderim yapılmadı.');
    return;
  }
  if (liste.length > MAX) liste = liste.slice(0, MAX);

  const govde = { host: HOST, key, keyLocation: `${SITE}/${key}.txt`, urlList: liste };
  console.log(`indexnow: ${liste.length} adres\n  ${liste.join('\n  ')}`);
  if (DENE) {
    console.log(`indexnow: --dene, gönderilmedi. İstek: POST ${ENDPOINT}\n${JSON.stringify(govde, null, 2)}`);
    return;
  }
  if (!(await anahtarYayindaMi(key))) throw new Error(`anahtar dosyası yayında doğrulanamadı: ${SITE}/${key}.txt`);

  const r = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'content-type': 'application/json; charset=utf-8' },
    body: JSON.stringify(govde),
  });
  const metin = (await r.text()).slice(0, 300);
  // 200: alındı, 202: alındı, anahtar doğrulaması sürüyor. 403 anahtar geçersiz, 422 adres/anahtar uyumsuz, 429 çok sık.
  if (r.status === 200 || r.status === 202) {
    console.log(`indexnow: HTTP ${r.status}, ${liste.length} adres bildirildi.`);
  } else {
    throw new Error(`HTTP ${r.status} ${metin}`);
  }
}

main().catch(e => {
  console.error(`indexnow: hata: ${e.message}`);
  process.exit(1);
});
