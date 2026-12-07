// Build sonu SEO bekçisi: sitemap'teki her adresin dist'teki dosyasında tek ve doğru canonical,
// lang ve geçerli JSON-LD var mı? Eksikse build durur (2026-12: Fibi kopyası yenilenince canonical
// sessizce kaybolmuştu, 30fdadf). CI'da sonradan eklenen sayfalar (RICAMBIO) dosya yoksa atlanır.
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(ROOT, 'dist');
const SITE = 'https://hamaratlabs.com';
const CI_ONLY = new Set(['/okul-projeleri/ricambio/']);

function fileFor(p) {
  if (p === '/') return 'index.html';
  if (p.endsWith('/')) return `${p.slice(1)}index.html`;
  return `${p.slice(1)}.html`;
}

const xml = readFileSync(path.join(dist, 'sitemap.xml'), 'utf8');
const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
const errors = [];
let checked = 0;
for (const loc of locs) {
  const p = loc.slice(SITE.length) || '/';
  const f = path.join(dist, fileFor(p));
  if (!existsSync(f)) {
    if (!CI_ONLY.has(p)) errors.push(`${p}: dist dosyası yok (${path.relative(ROOT, f)})`);
    continue;
  }
  const html = readFileSync(f, 'utf8');
  const head = html.slice(0, html.indexOf('</head>'));
  const canon = [...head.matchAll(/<link rel="canonical" href="([^"]+)"/g)].map(m => m[1]);
  if (canon.length !== 1) errors.push(`${p}: canonical ${canon.length} adet (1 olmalı)`);
  else if (canon[0] !== loc) errors.push(`${p}: canonical ${canon[0]} (sitemap: ${loc})`);
  if (!/<html[^>]* lang="[a-z]{2}/.test(html)) errors.push(`${p}: <html lang> yok`);
  if (/<meta name="robots" content="[^"]*noindex/.test(head)) errors.push(`${p}: noindex ama sitemap'te`);
  for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try {
      JSON.parse(m[1]);
    } catch (e) {
      errors.push(`${p}: JSON-LD ayrıştırılamadı (${e.message})`);
    }
  }
  checked++;
}
if (errors.length) {
  console.error(`seo-kontrol: ${errors.length} sorun\n  ${errors.join('\n  ')}`);
  process.exit(1);
}
console.log(`seo-kontrol: ${checked} sayfa tamam (canonical, lang, JSON-LD).`);
