// Build sonrası: dist/data/kod-aktivite.json'u /aktivite için hazırlar. Kaynak dosyaya (public/data) dokunmaz; onu cron büyütür.
//   1. Bize ait olmayan ve tekrarlanan kayıtları çıkarır (sayfa "projelerim" diyor, sayı şişmesin).
//   2. Düğümlerin yerini burada hesaplar; yoksa her ziyaretçinin cihazı binlerce düğümlük fiziği baştan çalıştırıyordu.
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildGraph } from '../src/aktiviteDuzen.js';
import { kurSim } from '../src/aktiviteFizik.js';

const file = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'dist', 'data', 'kod-aktivite.json');

// Klonlanan açık kaynak projeler. Veride yazar adı yok; git log ile bakıldı (2026-12-31): screenarc'ta bizim commit'imiz yok,
// letmepost-selfhost'ta bizimkiler tam olarak +03:00 saat dilimindekiler (16 kayıt).
const YABANCI = {
  screenarc: () => false,
  'letmepost-selfhost': c => String(c.date).endsWith('+03:00')
};

const raw = JSON.parse(readFileSync(file, 'utf8'));
const own = raw.filter(c => c && typeof c.repo === 'string' && (YABANCI[c.repo]?.(c) ?? true));
// Aynı commit birkaç kez kayıtlı olabilir (repo kopyaları: kitabe ve kitabe-wt-magaza). En kısa adlı repo kalır.
const tekil = new Map();
own.forEach((c, i) => {
  const key = c.hash || `yok-${i}`;
  const old = tekil.get(key);
  if (!old || c.repo.length < old.repo.length) tekil.set(key, c);
});
const rows = [...tekil.values()];

const graph = buildGraph(rows);
const t0 = Date.now();
const sim = kurSim(graph);
sim.tick(Math.ceil(Math.log(sim.alphaMin()) / Math.log(1 - sim.alphaDecay())));

const round = v => Math.round(v * 10) / 10;
const out = graph.nodes.map(n => {
  const { repo, hash, date, subject, ozet, score, is_merge: merge, lines } = rows[n.i];
  return {
    repo, hash, date, score, lines,
    ...(subject ? { subject } : {}),
    ...(ozet ? { ozet } : {}),
    ...(merge ? { is_merge: true } : {}),
    x: round(n.x),
    y: round(n.y)
  };
});
if (!out.length || !out.every(n => Number.isFinite(n.x) && Number.isFinite(n.y))) throw new Error('aktivite-duzen: yerleşim hesaplanamadı');
writeFileSync(file, JSON.stringify(out));
console.log(
  `aktivite-duzen: ${raw.length} kayıt, ${raw.length - own.length} yabancı ve ${own.length - rows.length} tekrar çıkarıldı, ` +
    `${out.length} düğüm yerleşti (${((Date.now() - t0) / 1000).toFixed(1)} sn).`
);
