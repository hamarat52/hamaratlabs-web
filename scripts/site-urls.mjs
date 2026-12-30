// Sitenin adres listesi: generate-sitemap.mjs ve prerender-routes.mjs ikisi de buradan okur, böylece
// sitemap'teki her SPA rotasının ön-render edilmiş bir HTML'i olur ve canonical ile sitemap aynı biçimde kalır.
//
// Biçim kuralı (Cloudflare Pages ile uyumlu):
//  - React rotaları sondaki eğik çizgi OLMADAN yazılır (/uretiyorum). Ön-render dosyası dist/uretiyorum.html olur;
//    Cloudflare Pages bunu /uretiyorum adresinde doğrudan 200 ile sunar. (dist/uretiyorum/index.html olsaydı
//    /uretiyorum → /uretiyorum/ 308 yönlendirmesi yapardı; /privacy bugün böyle.)
//  - Klasör olarak duran statik alt siteler eğik çizgiyle biter (/okul-projeleri/fibi/).
//  - Income vs Desires'ın düz HTML sayfaları .html'siz yazılır (Cloudflare Pages destek.html → /income-vs-desires/destek).
//
// src/data.js ve src/ogretici/posts.js birbirini uzantısız import ettiği için düz Node ile yüklenemez; Vite'in
// kendi modül yükleyicisiyle (ssrLoadModule) gerçek değerleri okunur. Regex ile ayıklama tırnak biçimine
// takılıyordu (Kitabe'nin çift tırnaklı short alanı yüzünden sitemap'e hiç girmemişti).
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { createServer } from 'vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const ROOT = path.join(__dirname, '..');

export async function loadSiteData() {
  const vite = await createServer({
    root: ROOT,
    configFile: false,
    logLevel: 'error',
    appType: 'custom',
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true, include: [] }
  });
  try {
    const data = await vite.ssrLoadModule('/src/data.js');
    const { POSTS } = await vite.ssrLoadModule('/src/ogretici/posts.js');
    const seo = await vite.ssrLoadModule('/src/seo/routeMeta.js');
    return { data: { ...data, POSTS }, seo };
  } finally {
    await vite.close();
  }
}

// Okul Projeleri'nde kartı olup arama motorlarına kapalı statik klasörler (noindex: sayfa meta + public/_headers).
// siirde-hakikat: yazı + sunum + analizler; şiirlerin tam metni ve modellerin doğrulanmamış iddiaları var (2026-12-17, yazı 2026-12-18).
const SCHOOL_NOINDEX = new Set(['siirde-hakikat']);

// { spa: React rotaları (ön-render edilir), files: public/ veya CI'dan gelen statik sayfalar }
export function siteUrls({ data, seo }) {
  const products = seo.listedProducts(data).map(a => `/uretiyorum/${data.slugOf(a.name)}`);
  // Kendi sitesi olan ürünlerin mağaza detayı ön-render edilir ama sitemap'e girmez (canonical ürün sitesinde).
  const productsCanonElsewhere = seo
    .listedProducts(data)
    .filter(a => seo.ownSiteUrl?.(a))
    .map(a => `/uretiyorum/${data.slugOf(a.name)}`);
  const standalone = [...data.FEATURED, ...data.APPS].map(a => a.visitUrl).filter(u => u && u.startsWith('/'));
  // Listede olmayan ürün detayları (iç araç: WingWire Web; fikir aşamasındaki kartlar): mağazadan bağlantı verildiği
  // için doğrudan açılınca da 200 dönsün diye ön-render edilir, ama sitemap'e girmez ve noindex taşır
  // (Yusuf kararı 2026-12-16; 2026-12-07'deki gerçek 404 düzeltmesinden beri bu adresler yenilenince 404 veriyordu).
  const listed = new Set(seo.listedProducts(data));
  const unlisted = [...data.FEATURED, ...data.APPS].filter(a => !listed.has(a)).map(a => `/uretiyorum/${data.slugOf(a.name)}`);

  // /skills kataloğu yalnız veri dosyası varsa.
  const skillsPath = path.join(ROOT, 'src', 'data', 'skills.json');
  const hasSkills = existsSync(skillsPath);

  const spa = [
    '/',
    '/uretiyorum',
    '/paylasiyorum',
    '/anlatiyorum',
    '/oneriyorum',
    '/okul-projeleri',
    ...(hasSkills ? ['/skills'] : []),
    ...products,
    ...standalone,
    // /aktivite: her sayfanın footer'ında linkli kod aktivite haritası (veri çalışırken çekilir).
    '/aktivite',
    '/ogretici',
    ...data.POSTS.map(p => `/ogretici/${p.slug}`)
  ];

  const files = [];
  // Okul Projeleri altındaki statik tanıtım sayfaları (public/okul-projeleri/<ad>/index.html).
  const schoolDir = path.join(ROOT, 'public', 'okul-projeleri');
  if (existsSync(schoolDir)) {
    for (const d of readdirSync(schoolDir, { withFileTypes: true })) {
      if (SCHOOL_NOINDEX.has(d.name)) continue;
      if (d.isDirectory() && existsSync(path.join(schoolDir, d.name, 'index.html'))) files.push(`/okul-projeleri/${d.name}/`);
    }
  }
  // Income vs Desires'ın düz HTML sitesi (public/income-vs-desires/, IVD reposundan kopya).
  const ivdDir = path.join(ROOT, 'public', 'income-vs-desires');
  const ivdPages = (dir, rel = '') =>
    readdirSync(dir, { withFileTypes: true }).flatMap(d =>
      d.isDirectory()
        ? ivdPages(path.join(dir, d.name), `${rel}${d.name}/`)
        : d.name.endsWith('.html')
          ? [`/income-vs-desires/${rel}${d.name.replace(/(^|\/)?index\.html$/, '').replace(/\.html$/, '')}`]
          : []
    );
  if (existsSync(ivdDir)) files.push(...ivdPages(ivdDir).sort());
  // Focus Bistro'nun düz HTML tanıtım sayfası (public/focus-bistro/).
  files.push('/focus-bistro/');
  // RICAMBIO (/okul-projeleri/ricambio/, CI'da dış repodan derlenir) bilerek sitemap'te YOK: arama motorlarına
  // kapalı (Yusuf kararı 2026-12-16; public/_headers X-Robots-Tag + scripts/seo-ricambio.mjs robots meta).
  // Okul Projeleri sayfasındaki kartı ve bağlantıları durur.

  // lastmod: /skills için katalog verisinin oluşturulma tarihi (skills.json → meta.olusturma), diğerleri bugün.
  const lastmod = {};
  if (hasSkills) {
    const m = /"olusturma"\s*:\s*"(\d{4}-\d{2}-\d{2})"/.exec(readFileSync(skillsPath, 'utf8').slice(0, 2000));
    if (m) lastmod['/skills'] = m[1];
  }

  // spa: sitemap'e giren React rotaları; prerender: ön-render edilecek bütün React rotaları (spa + canonical'ı başka yerde olanlar).
  const allSpa = [...new Set(spa)];
  return {
    spa: allSpa.filter(u => !productsCanonElsewhere.includes(u)),
    prerender: [...new Set([...allSpa, ...unlisted])],
    noindex: unlisted.filter(u => !allSpa.includes(u)),
    files: [...new Set(files)],
    lastmod
  };
}
