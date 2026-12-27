// Rota başına JSON-LD (schema.org). prerender-routes.mjs çağırır; yalnız Node'da çalışır.
//
// Kural: veri uydurulmaz. Alanlar src/data.js, src/ogretici/posts.js ve routeMeta çıktısından gelir; puan
// (aggregateRating) hiç yazılmaz (Google: sahte/kendi verdiğin puan yasak). Fiyat yalnız ücretsiz olduğu bir
// kaynakta yazan ürünlerde (FREE). Kategori seçimi Google'ın SoftwareApplication listesinden (aşağıda gerekçeli).
// Kaynaklar: developers.google.com/search/docs/appearance/structured-data/software-app,
// .../breadcrumb, .../article, .../organization, .../site-names (erişim 2026-12-07).
import { execFileSync } from 'node:child_process';

const PERSON = { '@type': 'Person', name: 'Yusuf Hamarat' };

// Ürünün kendi sitesi (landing) varsa uygulamanın kimliği oradadır; mağaza detay sayfası da aynı @id'yi kullanır,
// böylece iki sayfa iki ayrı uygulama gibi görünmez.
const appId = (site, app, data) => {
  const v = app.visitUrl;
  if (v && v.startsWith('/')) return `${site}${v}#app`;
  if (v && v.startsWith(site) && !v.includes('/oyunlar/')) return `${v}#app`;
  return `${site}/uretiyorum/${data.slugOf(app.name)}#app`;
};

// Google'ın kabul ettiği applicationCategory değerleri. Seçim ürünün data.js tanımına göre (PM'ler düzeltebilir).
const CATEGORY = {
  SesVer: 'MultimediaApplication', // metni sese çeviren masaüstü uygulaması
  WingWire: 'CommunicationApplication', // ajanla sohbet, onay, arama
  'Income vs Desires': 'BrowserApplication', // tarayıcı eklentisi (kendi sitesindeki JSON-LD ile aynı)
  tiTimer: 'UtilitiesApplication', // odak ve mola sayacı
  Kitabe: 'TravelApplication', // şehri okuyarak gezdiren rehber
  'Focus Bistro': 'GameApplication', // odaklandıkça işleyen restoran oyunu
  'Düşen Top': 'GameApplication' // tarayıcı oyunu
};

// Ücretsiz olduğu bir kaynakta yazanlar: SesVer (data.js lead: "Ücretsiz"), Kitabe (data.js notu: Play sayfası
// 2026-12-06 "ücretsiz"), Income vs Desires (kendi sitesinin JSON-LD'si: price 0).
const FREE = new Set(['SesVer', 'Kitabe', 'Income vs Desires']);

// data.js platform alanı ("macOS · WINDOWS") -> operatingSystem ("macOS, Windows").
const OS = { MACOS: 'macOS', WINDOWS: 'Windows', ANDROID: 'Android', IOS: 'iOS', CHROME: 'Chrome', SAFARI: 'Safari', TARAYICI: 'Web' };
const osOf = platform =>
  String(platform || '')
    .split('·')
    .map(s => OS[s.trim().toUpperCase()])
    .filter(Boolean)
    .join(', ');

function gitDate(root, file, first = false) {
  try {
    const shallow = execFileSync('git', ['rev-parse', '--is-shallow-repository'], { cwd: root }).toString().trim();
    if (shallow === 'true') return null; // CI'da sığ klon: tarih yanlış olur, hiç yazma
    const args = first ? ['log', '--diff-filter=A', '--format=%cI', '--', file] : ['log', '-1', '--format=%cI', '--', file];
    const out = execFileSync('git', args, { cwd: root }).toString().trim().split('\n').filter(Boolean);
    return (first ? out[out.length - 1] : out[0]) || null;
  } catch {
    return null;
  }
}

export function softwareApp(site, app, data, meta) {
  // Rafa kalkan ürün: işletim sistemi yazılmaz (indirilebilir gibi görünmesin), durum açıkça belirtilir.
  const shelved = app.stage === 'shelved';
  const os = shelved ? '' : osOf(app.platform);
  const shots = (app.screenshots || []).map(s => (s.src.startsWith('http') ? s.src : `${site}${s.src}`));
  const node = {
    '@type': CATEGORY[app.name] === 'GameApplication' ? ['VideoGame', 'SoftwareApplication'] : 'SoftwareApplication',
    '@id': appId(site, app, data),
    name: app.name,
    description: shelved ? meta.description : app.lead || meta.description,
    ...(shelved ? { creativeWorkStatus: data.STAGE_LABELS.shelved } : {}),
    url: appId(site, app, data).replace(/#app$/, ''),
    applicationCategory: CATEGORY[app.name],
    ...(os ? { operatingSystem: os } : {}),
    ...(app.download ? { downloadUrl: app.download } : {}),
    ...(shots.length ? { screenshot: shots } : {}),
    ...(FREE.has(app.name) ? { offers: { '@type': 'Offer', price: '0', priceCurrency: 'TRY' } } : {}),
    author: PERSON,
    publisher: { '@id': `${site}/#organization` }
  };
  if (!node.applicationCategory) delete node.applicationCategory;
  return node;
}

function breadcrumb(site, items) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: `${site}${path}` }))
  };
}

const SECTION_NAMES = {
  '/uretiyorum': 'Üretiyorum',
  '/paylasiyorum': 'Paylaşıyorum',
  '/anlatiyorum': 'Anlatıyorum',
  '/oneriyorum': 'Öneriyorum',
  '/okul-projeleri': 'Okul Projeleri',
  '/skills': 'Skills & Araçlar',
  '/aktivite': 'Aktivite Haritası',
  '/ogretici': 'Öğretici'
};
const HOME = ['Ana sayfa', '/'];

/** Rota için JSON-LD düğümleri (boş dizi = ek yok). Organization her sayfada index.html şablonundan gelir. */
export function jsonLdFor(route, meta, data, { site, root }) {
  const all = [...data.FEATURED, ...data.APPS];
  if (route === '/') {
    return [
      {
        '@type': 'WebSite',
        '@id': `${site}/#website`,
        name: 'hamaratlabs',
        alternateName: ['HamaratLabs', 'hamaratlabs.com'],
        description: meta.description,
        url: `${site}/`,
        inLanguage: 'tr',
        publisher: { '@id': `${site}/#organization` }
      }
    ];
  }
  if (SECTION_NAMES[route]) return [breadcrumb(site, [HOME, [SECTION_NAMES[route], route]])];

  if (route.startsWith('/uretiyorum/')) {
    const app = all.find(a => `/uretiyorum/${data.slugOf(a.name)}` === route);
    if (!app) return [];
    return [softwareApp(site, app, data, meta), breadcrumb(site, [HOME, ['Üretiyorum', '/uretiyorum'], [app.name, route]])];
  }
  // Ürünün kendi sitesi (/sesver, /wingwire, /titimer): aynı @id ile uygulama.
  const own = all.find(a => a.visitUrl === route);
  if (own) return [softwareApp(site, own, data, meta)];

  if (route.startsWith('/ogretici/')) {
    const post = data.POSTS.find(p => `/ogretici/${p.slug}` === route);
    if (!post) return [];
    const file = `src/ogretici/yazilar/${post.slug}.md`;
    const published = gitDate(root, file, true);
    const modified = gitDate(root, file);
    return [
      {
        '@type': 'BlogPosting',
        headline: post.title,
        description: meta.description,
        url: `${site}${route}`,
        mainEntityOfPage: `${site}${route}`,
        inLanguage: 'tr',
        ...(post.cover ? { image: `${site}${post.cover}` } : {}),
        ...(published ? { datePublished: published } : {}),
        ...(modified ? { dateModified: modified } : {}),
        author: { ...PERSON, url: `${site}/` },
        publisher: { '@id': `${site}/#organization` }
      },
      breadcrumb(site, [HOME, ['Öğretici', '/ogretici'], [post.title, route]])
    ];
  }
  return [];
}

export const ldScript = nodes =>
  nodes.length
    ? `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': nodes }).replace(/</g, '\\u003c')}</script>`
    : '';
