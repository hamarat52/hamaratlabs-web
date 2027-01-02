// IvD blog dizini (public/income-vs-desires/blog/index.html) kart sırası: en yeni en üstte.
// ivd-asgari, ivd-saha ve ivd-yeniyil kendi kartlarını işaretler arasına yazar; bu işlev
// yazdıktan sonra listeyi tarihe göre dizer, --kontrol da sırayı denetlemiş olur.
// Birim: işaretli blok (<!-- ad:bas ... --> ... <!-- ad:son -->) ya da tek <li>.
// Anahtar: birimdeki en yeni <time datetime>. Aynı tarihte mevcut sıra korunur (kararlı sıralama).

const LISTE = '<ul class="post-list">';
const GIRINTI = '\n        ';
const BIRIM = /<!-- ([\w-]+):bas\b[^>]*-->[\s\S]*?<!-- \1:son -->|<li>[\s\S]*?<\/li>/g;

export function diziniSirala(html) {
  const bas = html.indexOf(LISTE);
  if (bas === -1) throw new Error('Blog dizininde <ul class="post-list"> yok.');
  const ic = bas + LISTE.length;
  const son = html.indexOf('</ul>', ic);
  if (son === -1) throw new Error('Blog dizininde </ul> yok.');
  const govde = html.slice(ic, son);

  const birimler = [...govde.matchAll(BIRIM)].map((m, sira) => {
    const tarihler = [...m[0].matchAll(/<time datetime="(\d{4}-\d{2}-\d{2})"/g)].map((t) => t[1]);
    if (!tarihler.length) throw new Error(`Blog dizininde tarihsiz kart: ${m[0].slice(0, 80)}`);
    return { metin: m[0], tarih: tarihler.sort().at(-1), sira };
  });
  const artik = govde.replace(BIRIM, '').trim();
  if (artik) throw new Error(`Blog dizininde kart dışı içerik var: ${artik.slice(0, 80)}`);

  birimler.sort((a, b) => (a.tarih === b.tarih ? a.sira - b.sira : a.tarih < b.tarih ? 1 : -1));
  return html.slice(0, ic) + GIRINTI + birimler.map((b) => b.metin).join(GIRINTI) + '\n      ' + html.slice(son);
}
