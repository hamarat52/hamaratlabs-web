// Build sonrası: sitemap'teki her React (SPA) rotası için ön-render edilmiş HTML üretir.
//
// Neden: Cloudflare Pages SPA kipinde bilinmeyen her yola dist/index.html'i döner. Ham HTML'i okuyan
// tarayıcılar (Google'ın ilk taraması, paylaşım önizlemeleri) bu yüzden /wingwire, /uretiyorum/titimer gibi
// her sayfayı ana sayfanın birebir kopyası (aynı title, description ve canonical = /) olarak görüyordu.
//
// Ne yapar: dist/index.html şablonundan her rota için dist/<rota>.html yazar (ör. dist/uretiyorum/titimer.html).
// İçinde rotaya özgü <title>, meta description, canonical (kendi adresi), og:* etiketleri ve #root içinde bir <h1>
// ile kısa gerçek içerik olur. Metinler src/seo/routeMeta.js'ten gelir (uydurma yok; kaynakları orada yazılı).
// SPA davranışı değişmez: aynı JS/CSS yüklenir, React createRoot().render ile #root'un üzerine yazar
// (hydrate değil), site içi gezinme aynen sürer. /privacy'deki yöntemin genellenmiş hâli.
//
// Dosya adı neden <rota>.html: Cloudflare Pages /uretiyorum isteğine dist/uretiyorum.html'i doğrudan 200 ile
// sunar; dist/uretiyorum/index.html olsaydı /uretiyorum/ adresine 308 yönlendirirdi ve canonical/sitemap
// (eğik çizgisiz) ile çelişirdi.
//
// Ana sayfa (/) içeriği dist/index.html'e yazılır (bu dosya bilinmeyen yolların da SPA yedeğidir; bkz. JS_GUARD).
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { ROOT, loadSiteData, siteUrls } from './site-urls.mjs';
import { jsonLdFor, ldScript } from './structured-data.mjs';

const distDir = path.join(ROOT, 'dist');
const indexPath = path.join(distDir, 'index.html');

// Öznitelik değerleri çift tırnak içinde: & < > " kaçırılır; kesme işareti (Hamarat'ın) olduğu gibi kalır.
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// Metin düğümleri: tırnak kaçırmaya gerek yok.
const escText = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// Tek bir etiketi değiştirir; şablonda tam olarak bir kez bulunmazsa build'i durdurur (sessiz bozulma olmasın).
function swap(html, re, replacement, what) {
  const hits = html.match(new RegExp(re.source, 'g')) || [];
  if (hits.length !== 1) throw new Error(`prerender-routes: şablonda "${what}" ${hits.length} kez bulundu (1 bekleniyordu).`);
  // Fonksiyon biçimi: değiştirilecek metinde $&, $`, $', $$ geçerse String.replace onları desen saymasın.
  return html.replace(re, () => replacement);
}

function applyHead(template, meta) {
  let html = template;
  const t = esc(meta.title);
  const d = esc(meta.description);
  html = swap(html, /<title>[\s\S]*?<\/title>/, `<title>${escText(meta.title)}</title>`, 'title');
  html = swap(html, /<meta name="description" content="[^"]*" \/>/, `<meta name="description" content="${d}" />`, 'description');
  html = swap(html, /<link rel="canonical" href="[^"]*" \/>/, `<link rel="canonical" href="${esc(meta.canonical)}" />`, 'canonical');
  html = swap(html, /<meta property="og:title" content="[^"]*" \/>/, `<meta property="og:title" content="${t}" />`, 'og:title');
  html = swap(html, /<meta property="og:description" content="[^"]*" \/>/, `<meta property="og:description" content="${d}" />`, 'og:description');
  html = swap(html, /<meta property="og:url" content="[^"]*" \/>/, `<meta property="og:url" content="${esc(meta.canonical)}" />`, 'og:url');
  if (meta.ogType) html = swap(html, /<meta property="og:type" content="[^"]*" \/>/, `<meta property="og:type" content="${meta.ogType}" />`, 'og:type');
  const img = meta.ogImage;
  html = swap(html, /<meta property="og:image" content="[^"]*" \/>/, `<meta property="og:image" content="${esc(img.url)}" />`, 'og:image');
  html = swap(html, /<meta name="twitter:image" content="[^"]*" \/>/, `<meta name="twitter:image" content="${esc(img.url)}" />`, 'twitter:image');
  const size = img.width && img.height;
  html = swap(
    html,
    /<meta property="og:image:width" content="[^"]*" \/>/,
    size ? `<meta property="og:image:width" content="${img.width}" />` : '',
    'og:image:width'
  );
  html = swap(
    html,
    /<meta property="og:image:height" content="[^"]*" \/>/,
    size ? `<meta property="og:image:height" content="${img.height}" />` : '',
    'og:image:height'
  );
  return html;
}

function linkTag(l) {
  const ext = l.external || /^https?:/.test(l.href);
  return `<a href="${esc(l.href)}"${ext ? ' target="_blank" rel="noopener noreferrer"' : ''}>${escText(l.label)}</a>`;
}

function renderBody(meta) {
  const th = meta.theme;
  const style = th ? ` style="background:${th.bg};color:${th.fg};--ink:${th.fg};min-height:100vh"` : '';
  const out = [`<div class="prerender" data-prerender${style}>`];
  out.push('<section class="pagehead"><div class="wrap">');
  if (meta.back) out.push(`<a href="${esc(meta.back.href)}" class="mono muted pagehead__back">${escText(meta.back.label)}</a>`);
  out.push(`<h1>${escText(meta.h1)}</h1>`);
  if (meta.lead) out.push(`<p class="lead">${escText(meta.lead)}</p>`);
  out.push('</div></section>');
  const rest = [];
  for (const p of meta.paragraphs) rest.push(`<p>${escText(p)}</p>`);
  if (meta.points.length) rest.push(`<ul>${meta.points.map(p => `<li>${escText(p)}</li>`).join('')}</ul>`);
  if (meta.links.length) {
    rest.push(`<ul>${meta.links.map(l => `<li>${linkTag(l)}${l.text ? `: ${escText(l.text)}` : ''}</li>`).join('')}</ul>`);
  }
  if (rest.length) out.push(`<section class="wrap section privacy__body">${rest.join('')}</section>`);
  out.push('</div>');
  return out.join('');
}

// ---- Tam gövde ön-render (SSR) ----
// Neden: yalnız h1 + kısa metin ham HTML'de ~100-900 karakter kalıyordu; JS çalıştırmayan okuyucular (yapay zekâ
// arama tarayıcılarının çoğu, Bing'in ilk taraması, paylaşım botları) sayfanın asıl metnini görmüyordu. Google da
// JS sayfalarında sunucu/derleme zamanı render'ı önerir (developers.google.com/search/docs/crawling-indexing/javascript).
// Ne yapar: dist-ssr/entry-prerender.js (vite build --ssr) ile App'i her rota için react-dom/static prerender ile
// çizer; çıktı #root içindeki gizli ön-render bloğuna girer. Tarayıcıda davranış değişmez: blok JS_GUARD ile gizli,
// React createRoot ile #root'u baştan çizer (hydrate yok, uyumsuzluk riski yok). Bir rota Node'da çizilemezse o rota
// eski kısa içerikle (renderBody) yazılır, build durmaz.
const SSR_ENTRY = path.join(ROOT, 'dist-ssr', 'entry-prerender.js');
// src/App.jsx Breath: Lanyard image={asset('/brand/yusuf-kart-kesilmis.webp')} (BASE_PATH vite.config.js ile aynı).
const HOME_LCP_IMAGE = `${(process.env.BASE_PATH || '/').replace(/\/$/, '')}/brand/yusuf-kart-kesilmis.webp`;

// Node'da tarayıcı nesneleri yok; App'in render sırasında okuduğu kadarını taklit et. document BİLEREK yok:
// efektler prerender'da çalışmaz, typeof document kontrolü yapan kod tarayıcı yoluna girmesin.
const shimLocation = { pathname: '/', search: '', hash: '', href: 'https://hamaratlabs.com/', origin: 'https://hamaratlabs.com' };
function installShim() {
  const mq = media => ({ matches: false, media, onchange: null, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  const store = new Map();
  const storage = { getItem: k => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: k => store.delete(k), clear: () => store.clear() };
  const nav = { userAgent: 'Mozilla/5.0 (compatible; hamaratlabs-prerender)', platform: '', language: 'tr-TR', languages: ['tr-TR', 'tr'], maxTouchPoints: 0, onLine: true };
  globalThis.window = {
    location: shimLocation, navigator: nav, localStorage: storage, sessionStorage: storage, matchMedia: mq,
    addEventListener() {}, removeEventListener() {}, dispatchEvent() { return true; }, scrollTo() {}, history: { pushState() {}, replaceState() {}, state: null },
    innerWidth: 1440, innerHeight: 900, scrollY: 0, devicePixelRatio: 1, requestAnimationFrame: () => 0, cancelAnimationFrame() {}
  };
  Object.defineProperty(globalThis, 'navigator', { value: nav, configurable: true, writable: true });
  globalThis.localStorage = storage;
  globalThis.matchMedia = mq;
}
function setRoute(route) {
  shimLocation.pathname = route;
  shimLocation.href = `https://hamaratlabs.com${route}`;
}

// Gizli bloktaki öğeler tarayıcıda gereksiz indirme yapmasın: img lazy (önyükleme tarayıcısı lazy görselleri
// istemez; display:none içindeki lazy görsel hiç yüklenmez), video/audio otomatik oynatma ve önyükleme kapalı,
// iframe çıkarılır (Chrome gizli iframe'leri lazy olsa da yükler). Betikler ve React'in yukarı taşıdığı
// <title>/<meta>/<link> etiketleri atılır (head zaten prerender'dan geliyor).
function tidySsr(html) {
  return html
    .replace(/<script\b[\s\S]*?<\/script>/gi, '')
    .replace(/<title\b[\s\S]*?<\/title>/gi, '')
    .replace(/<(?:meta|link)\b[^>]*>/gi, '')
    .replace(/<iframe\b[\s\S]*?<\/iframe>/gi, '')
    .replace(/<img\b([^>]*?)\/?>/gi, (m, attrs) => `<img${attrs.replace(/\s(?:loading|fetchPriority|fetchpriority)="[^"]*"/g, '')} loading="lazy"/>`)
    .replace(/<(video|audio)\b([^>]*)>/gi, (m, tag, attrs) => `<${tag}${attrs.replace(/\s(?:autoPlay|autoplay|preload)(?:="[^"]*")?/g, '')} preload="none">`);
}

async function ssrBody(render, route) {
  setRoute(route);
  await render(); // ısınma turu: lazy() bileşenlerin modülleri yüklenir, ikinci turda Suspense beklemeden satır içi çizilir
  setRoute(route);
  const html = await render();
  if (/<template id="B:/.test(html)) throw new Error('Suspense sınırı tamamlanmadı');
  return tidySsr(html);
}

const visibleText = html => html.replace(/<(script|style|svg)\b[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

// Görünüm: JS çalışan tarayıcıda ön-render bloğu gizlenir; ekran bugünkü gibi React mount olana kadar boş kalır,
// sonra React kendi tasarımını çizer (ilk karede farklı bir düzen belirip kaybolmaz, kayma olmaz). JS çalıştırmayan
// okuyucular (ham HTML ayrıştıran tarayıcılar, önizleme botları) blok metnini okur. Ana sayfanın dist/index.html'i
// bilinmeyen yolların (404) SPA yedeği olduğu için bu, 404 sayfasında ana sayfa metninin görünmesini de önler.
const JS_GUARD =
  "<script>document.documentElement.setAttribute('data-js','')</script>" +
  '<style>[data-js] [data-prerender]{display:none}</style>';

const template = readFileSync(indexPath, 'utf8');
if (template.includes('data-prerender')) {
  throw new Error('prerender-routes: dist/index.html zaten ön-render edilmiş. Önce `vite build` çalıştır.');
}
if (!template.includes('<div id="root"></div>')) throw new Error('prerender-routes: şablonda boş <div id="root"></div> yok.');

const site = await loadSiteData();
const { seo, data } = site;
const { prerender: spa, noindex } = siteUrls(site);

// Gerçek 404 (soft 404'ü kapatır): Cloudflare Pages kökte 404.html görmezse SPA kipine geçip bilinmeyen HER yola
// index.html'i 200 ile döner (canlıda /llms.txt, /bu-sayfa-yok, /uretiyorum/olmayan hep 200 + ana sayfa idi; Google
// bunları soft 404 sayar). Artık sitemap'teki her rota kendi dosyasıyla sunulduğu için SPA kipine gerek yok: 404.html
// boş SPA kabuğudur, Pages onu 404 koduyla verir, tarayıcıda React yine açılır (bilinmeyen yolda NotFoundPage,
// listelenmemiş ürün sayfasında o sayfa). Canonical ve og:url yok (bulunamayan sayfa kendini kanonik göstermez).
{
  const nf = seo.NOT_FOUND_META;
  const shell = template
    .replace(/<title>[\s\S]*?<\/title>/, () => `<title>${escText(nf.title)}</title>`)
    .replace(/<meta name="description" content="[^"]*" \/>/, () => `<meta name="description" content="${esc(nf.description)}" />`)
    .replace(/\s*<link rel="canonical" href="[^"]*" \/>/, '')
    .replace(/\s*<meta property="og:url" content="[^"]*" \/>/, '');
  if (/rel="canonical"/.test(shell)) throw new Error('prerender-routes: 404.html şablonunda canonical kaldı.');
  writeFileSync(path.join(distDir, '404.html'), shell);
}

// index.html'deki ana sayfa değerleri routeMeta.HOME_META ile aynı mı (dev sunucusu index.html'i kullanır).
const tplTitle = /<title>([\s\S]*?)<\/title>/.exec(template)?.[1];
const tplDesc = /<meta name="description" content="([^"]*)" \/>/.exec(template)?.[1];
if (tplTitle !== seo.HOME_META.title || tplDesc !== seo.HOME_META.description) {
  console.warn('prerender-routes: UYARI index.html title/description ile src/seo/routeMeta.js HOME_META farklı.');
}

let ssrRender = null;
if (existsSync(SSR_ENTRY)) {
  installShim();
  try {
    ({ render: ssrRender } = await import(pathToFileURL(SSR_ENTRY).href));
  } catch (e) {
    console.warn(`prerender-routes: UYARI SSR girişi yüklenemedi, kısa içeriğe dönülüyor: ${e.message}`);
  }
} else {
  console.warn('prerender-routes: UYARI dist-ssr/entry-prerender.js yok (vite build --ssr çalışmadı); kısa içerik yazılıyor.');
}

const written = [];
const ssrReport = [];
for (const route of spa) {
  const meta = seo.metaForPath(route, data);
  if (!meta) throw new Error(`prerender-routes: ${route} için src/seo/routeMeta.js bilgi döndürmedi.`);
  if (meta.title.length > 65) throw new Error(`prerender-routes: ${route} title ${meta.title.length} karakter (en çok 65).`);
  if (meta.description.length > 160) throw new Error(`prerender-routes: ${route} description ${meta.description.length} karakter (en çok 160).`);
  if (route.startsWith('/ogretici/')) meta.ogType = 'article';

  let body = renderBody(meta);
  if (ssrRender) {
    try {
      const ssr = await ssrBody(ssrRender, route);
      const th = meta.theme;
      const style = th ? ` style="background:${th.bg};color:${th.fg};--ink:${th.fg}"` : '';
      body = `<div class="prerender" data-prerender${style}>${ssr}</div>`;
      ssrReport.push(`${route} ${visibleText(ssr).length}`);
    } catch (e) {
      console.warn(`prerender-routes: UYARI ${route} Node'da çizilemedi, kısa içerik: ${String(e?.message || e).slice(0, 160)}`);
      ssrReport.push(`${route} KISA`);
    }
  }
  let html = applyHead(template, meta)
    .replace('<div id="root"></div>', () => `<div id="root">${body}</div>`)
    .replace('</head>', () => `    ${ldScript(jsonLdFor(route, meta, data, { site: seo.SITE, root: ROOT }))}${JS_GUARD}\n  </head>`);
  // Ana sayfanın LCP öğesi açılış kartındaki fotoğraf; React çizene kadar belgede görünmediği için tarayıcı onu
  // geç keşfediyordu (Lighthouse lcp-discovery). Yalnız / için erken ve öncelikli indirilsin.
  if (route === '/') html = html.replace('</head>', () => `    <link rel="preload" as="image" href="${esc(HOME_LCP_IMAGE)}" fetchpriority="high" />\n  </head>`);
  // Listede olmayan ürün detayı: sayfa açılır ama arama sonuçlarına girmez (sitemap'te de yok, bkz. site-urls.mjs).
  if (noindex.includes(route)) html = html.replace('</head>', () => '    <meta name="robots" content="noindex" />\n  </head>');
  let file;
  if (route === '/') {
    file = indexPath;
  } else {
    file = path.join(distDir, `${route.slice(1)}.html`);
    if (existsSync(file)) throw new Error(`prerender-routes: ${path.relative(ROOT, file)} zaten var (public/ ile çakışma).`);
    mkdirSync(path.dirname(file), { recursive: true });
  }
  writeFileSync(file, html);
  written.push(path.relative(distDir, file));
}

console.log(`prerender-routes: ${written.length} sayfa yazıldı (${written.join(', ')}).`);
if (ssrReport.length) console.log(`prerender-routes: tam gövde (görünür karakter): ${ssrReport.join(", ")}`);
