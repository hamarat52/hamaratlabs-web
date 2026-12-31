// Build sonrası: dist/sitemap.xml ve robots.txt'teki sitemap referansını üretir.
// Adres listesi scripts/site-urls.mjs'ten gelir (ön-render betiği prerender-routes.mjs ile aynı kaynak):
// ürünler src/data.js'ten, öğretici yazıları src/ogretici/posts.js'ten, statik sayfalar public/ altından
// kendiliğinden okunur; yeni ürün ya da sayfa eklendikçe sitemap kendiliğinden büyür.
import { execFileSync } from 'node:child_process';
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { ROOT, loadSiteData, siteUrls } from './site-urls.mjs';

const distDir = path.join(ROOT, 'dist');
const site = await loadSiteData();
const SITE = site.seo.SITE;
const { spa, files, lastmod } = siteUrls(site);
const urls = [...new Set([...spa, ...files])];

// lastmod: Google yalnız "tutarlı ve doğrulanabilir biçimde doğru" ise kullanır
// (developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap). Eskiden her adres derleme günüydü;
// şimdi sayfanın kaynak dosyalarının git'teki son commit tarihi. Git yoksa ya da klon sığsa (CI'da fetch-depth: 1)
// lastmod hiç yazılmaz: yanlış tarih yazmaktansa yazmamak.
const git = (...args) => execFileSync('git', args, { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
let gitOk = false;
try {
  gitOk = git('rev-parse', '--is-shallow-repository') === 'false';
} catch {
  gitOk = false;
}
const gitDate = paths => {
  if (!gitOk) return null;
  try {
    return git('log', '-1', '--format=%cs', '--', ...paths) || null;
  } catch {
    return null;
  }
};
// Rotanın içeriğini belirleyen kaynaklar (bileşen + veri). Bilinmeyen rota: ortak sayfa kaynakları.
const COMMON = ['src/data.js', 'src/App.jsx'];
function sourcesFor(u) {
  if (u === '/sesver') return ['src/sesver-site'];
  if (u === '/wingwire') return ['src/wingwire-site'];
  if (u === '/titimer') return ['src/titimer-site'];
  if (u === '/aktivite') return ['src/AktiviteHaritasi.jsx', 'src/aktiviteDuzen.js'];
  if (u === '/ogretici') return ['src/ogretici'];
  if (u.startsWith('/ogretici/')) return [`src/ogretici/yazilar/${u.slice('/ogretici/'.length)}.md`, 'src/ogretici/posts.js'];
  if (u.startsWith('/uretiyorum/')) return [...COMMON, 'src/AppPage.jsx', 'src/DevStagePage.jsx'];
  if (u.startsWith('/okul-projeleri/') || u.startsWith('/income-vs-desires/') || u === '/focus-bistro/') {
    const rel = u.endsWith('/') ? `public${u}index.html` : `public${u}.html`;
    return existsSync(path.join(ROOT, rel)) ? [rel] : [];
  }
  return COMMON;
}
for (const u of urls) {
  if (lastmod[u]) continue;
  const src = sourcesFor(u);
  const d = src.length ? gitDate(src) : null;
  if (d) lastmod[u] = d;
}
if (!gitOk) console.warn('generate-sitemap: git geçmişi yok ya da sığ klon; lastmod yalnız bilinen tarihlerde yazılıyor.');

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(u => `  <url>\n    <loc>${SITE}${u}</loc>${lastmod[u] ? `\n    <lastmod>${lastmod[u]}</lastmod>` : ''}\n  </url>`).join('\n')}
</urlset>
`;

mkdirSync(distDir, { recursive: true });
writeFileSync(path.join(distDir, 'sitemap.xml'), xml);

// robots.txt'e sitemap referansı ekle (yoksa).
const robotsPath = path.join(distDir, 'robots.txt');
if (existsSync(robotsPath)) {
  const current = readFileSync(robotsPath, 'utf8');
  if (!current.includes('Sitemap:')) {
    appendFileSync(robotsPath, `\nSitemap: ${SITE}/sitemap.xml\n`);
  }
}

console.log(`dist/sitemap.xml oluşturuldu (${urls.length} url).`);
