// /aktivite haritasının verisi ve yerleşimi. Hem tarayıcı (AktiviteHaritasi.jsx) hem derleme (scripts/aktivite-duzen.mjs)
// kullanır; bu yüzden React, tarayıcı API'si ve uzantısız import içermez.

// Zoom basamakları: `at` = sığdırılmış görünüme göre göreli yakınlık, `min` = görünür olmak için gereken puan.
export const LEVELS = [
  { at: 1, min: 80 },
  { at: 1.7, min: 60 },
  { at: 2.8, min: 40 },
  { at: 4.2, min: 0 }
];

// Renkler: ürünlerin data.js'teki visitAccent renkleri + diğer repolar için ayrışan bir palet.
const REPO_COLORS = {
  'wingwire-android': '#5A86FF',
  'wingwire-ios': '#22D3EE',
  'wingwire-web': '#A78BFA',
  sesver: '#ff5c86',
  'sesver-elevenlabs': '#ff8f1f',
  'sesver-docs': '#FACC15',
  'sesver-logo-wt': '#E879F9',
  'income-vs-desires': '#C2451F',
  'hamaratlabs-web': '#d0ff63',
  'hamaratlabs-logo-lab': '#34D399',
  titimer: '#F2EFE6',
  kitabe: '#B08968'
};
// Cron yeni bir repo eklerse: adından türetilen, her yüklemede aynı kalan bir renk.
export const colorOf = repo => {
  if (REPO_COLORS[repo]) return REPO_COLORS[repo];
  let h = 0;
  for (const ch of repo) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return `hsl(${(h * 137.508) % 360}, 72%, 64%)`;
};

export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const radiusOf = score => 1.6 + Math.pow(score / 100, 2.2) * 13;
// Düzen her yüklemede aynı çıksın diye tohumlu rastgelelik.
const seeded = seed => () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);

export function buildGraph(raw) {
  const rows = (Array.isArray(raw) ? raw : []).filter(c => c && typeof c.repo === 'string' && Number.isFinite(Number(c.score)));
  const nodes = rows.map((c, i) => {
    const score = clamp(Number(c.score), 0, 100);
    return {
      i,
      repo: c.repo,
      hash: String(c.hash || ''),
      subject: String(c.subject || ''), // özel projelerde boş gelir, yerine sabit ozet yazısı gösterilir
      ozet: String(c.ozet || ''),
      t: Date.parse(c.date) || 0,
      score,
      merge: Boolean(c.is_merge),
      lines: Number.isFinite(Number(c.lines)) ? Number(c.lines) : null,
      r: radiusOf(score),
      color: colorOf(c.repo),
      x: c.x,
      y: c.y
    };
  });
  const placed = nodes.length > 0 && nodes.every(n => Number.isFinite(n.x) && Number.isFinite(n.y));

  const byRepo = new Map();
  for (const n of nodes) {
    if (!byRepo.has(n.repo)) byRepo.set(n.repo, []);
    byRepo.get(n.repo).push(n);
  }
  const repos = [...byRepo.entries()]
    .map(([name, list]) => ({ name, color: colorOf(name), nodes: list.sort((a, b) => a.t - b.t) }))
    .sort((a, b) => b.nodes.length - a.nodes.length || a.name.localeCompare(b.name));

  // Repo çapaları: büyük repolar ortada ayçiçeği (phyllotaxis) düzeninde, 1-2 commit'lik
  // "tek seferlik" repolar Obsidian'daki gibi dış halkada.
  const big = repos.filter(r => r.nodes.length > 2);
  const lone = repos.filter(r => r.nodes.length <= 2);
  const step = 40 + 3 * Math.sqrt(nodes.length);
  big.forEach((rp, i) => {
    const a = i * 2.39996;
    const d = Math.sqrt(i) * step;
    rp.ax = Math.cos(a) * d;
    rp.ay = Math.sin(a) * d;
  });
  const outer = (Math.sqrt(Math.max(big.length, 1)) + 1.1) * step;
  lone.forEach((rp, i) => {
    const a = (i / Math.max(lone.length, 1)) * Math.PI * 2 + 0.4;
    rp.ax = Math.cos(a) * outer;
    rp.ay = Math.sin(a) * outer;
  });

  const rand = seeded(nodes.length * 7919 + repos.length);
  const links = [];
  for (const rp of repos) {
    rp.nodes.forEach((n, j) => {
      const a = j * 0.9 + rand() * 0.5;
      const d = 3 * Math.sqrt(j + 1) * 3;
      n.ax = rp.ax;
      n.ay = rp.ay;
      // Derlemede hesaplanmış yer varsa o kullanılır (rand yine çağrılır: tohum sırası değişmesin).
      if (!placed) {
        n.x = rp.ax + Math.cos(a) * d;
        n.y = rp.ay + Math.sin(a) * d;
      }
      if (j > 0) links.push({ source: rp.nodes[j - 1], target: n });
    });
  }
  // Her zoom basamağı için ayrı "hat": aynı repoda, o basamakta görünen ART ARDA commit'leri bağlar.
  const levelLinks = LEVELS.map(L => {
    const out = [];
    for (const rp of repos) {
      let prev = null;
      for (const n of rp.nodes) {
        if (n.score < L.min) continue;
        if (prev) out.push([prev, n]);
        prev = n;
      }
    }
    return out;
  });
  const visibleCounts = LEVELS.map(L => nodes.filter(n => n.score >= L.min).length);
  const asc = [...nodes].sort((a, b) => a.score - b.score);
  const desc = [...asc].reverse();
  const times = nodes.map(n => n.t).filter(t => t > 0);
  return {
    placed,
    nodes,
    repos,
    links,
    levelLinks,
    visibleCounts,
    asc,
    desc,
    from: times.length ? Math.min(...times) : 0,
    to: times.length ? Math.max(...times) : 0,
    seed: rand
  };
}
