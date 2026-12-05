"""olcum/tur4-*.json -> Markdown özet (RAPOR.md "Tur 4: React" bölümüne girer)."""
import json
import os

KOK = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'olcum')
SESLER = ['belgesel', 'heyecanli', 'masalci', 'tasarim']


def oku(ad):
    with open(os.path.join(KOK, f'tur4-{ad}.json')) as f:
        return json.load(f)


def js(r, i):
    return r['js'][i]['sonuc']


def mp3(r):
    return ' → '.join(m['url'].rsplit('/', 1)[-1].replace('.mp3', '') for m in r['mp3']) or '-'


def durumlar(r):
    return [x['sonuc'] for x in r['js'] if isinstance(x['sonuc'], dict) and 'calan' in x['sonuc']]


def main():
    print('### İlk ekran (dinlenme): taslak | React\n')
    print('| taraf | genişlik | görünen kelime | indirme düğmesi | tasvir kutuları | çizim kutusunda | scrollWidth/innerWidth | açılışta mp3 | dış istek | konsol |')
    print('|---|---|---|---|---|---|---|---|---|---|')
    for taraf in ('taslak', 'react'):
        for w in (390, 1440):
            r = oku(f'{taraf}-hero-{w}')
            d = r['olcumler']['dinlenme']
            k = js(r, 1)
            kutu = ', '.join(sorted({f"{t['kutuG']}×{t['kutuY']}" for t in k['tasvirler']}))
            icinde = 'hepsi' if all(t['icinde'] for t in k['tasvirler']) else 'HAYIR'
            print(f"| {taraf} | {w} | {d['kelime']} | {d['cta']['metin']} | {kutu} | {icinde} | {d['scrollWidth']}/{d['innerWidth']} | {js(r, 0)} | {len(r['dis_istek'])} | {len(r['konsol'])} |")
    print(f"\nReact görünen kelimeler (390): {oku('react-hero-390')['olcumler']['dinlenme']['kelimeler']}\n")
    print('### Konuşurken (3 sn her karede tasvir sınırı): taslak | React\n')
    print('| kare | taraf | çalan | inen mp3 | izlenen kare | en kötü taşma px | çakışan kare | scrollWidth | konsol |')
    print('|---|---|---|---|---|---|---|---|---|')
    for n in [f'konusma-390-{s}' for s in SESLER] + ['konusma-1440']:
        for taraf in ('taslak', 'react'):
            r = oku(f'{taraf}-{n}')
            k, d = js(r, 0), js(r, 1)
            print(f"| {n} | {taraf} | {d['calan']} | {mp3(r)} | {k['kare']} | {max(k['enKotuTasmaPx'].values())} | {k['cakismaKaresi']} | {r['olcumler']['konusma']['scrollWidth']} | {len(r['konsol'])} |")
    print('\n### Bütün sayfa: taslak | React\n')
    print('| taraf | genişlik | ilk ekran kelime | sayfa kelime | sayfa boyu px | ekran | açılışta aktarılan | kaydırınca aktarılan | açılışta mp3 | sonda mp3 | scrollWidth | dış istek | konsol |')
    print('|---|---|---|---|---|---|---|---|---|---|---|---|---|')
    for taraf in ('taslak', 'react'):
        for w in (390, 1440):
            r = oku(f'{taraf}-sayfa-{w}')
            a, b = js(r, 1), js(r, 3)
            print(f"| {taraf} | {w} | {r['olcumler']['dinlenme']['kelime']} | {b['kelime']} | {b['scrollHeight']} | {b['ekran']} | {a['aktarilan_kb']} KB | {b['aktarilan_kb']} KB | {js(r, 0)} | {js(r, 4)} | {b['scrollWidth']}/{b['innerWidth']} | {len(r['dis_istek'])} | {len(r['konsol'])} |")
    for taraf in ('taslak', 'react'):
        b = js(oku(f'{taraf}-sayfa-390'), 3)
        print(f"\nBölüm başına kelime, {taraf} 390: {', '.join(f'{k} {v}' for k, v in b['bolum'].items())}")
    b = js(oku('react-sayfa-390'), 3)
    print(f"\nReact 390 inen dosyalar (KB): {'; '.join(b['dosyalar'])}\n")
    print('### Ses akışı, ilk ekran (React)\n')
    print('| genişlik | açılışta mp3 | 1 sunucu | 2 belgesel | 3 belgesel yine | 4 tasarlanan Enter | 5 tasarlanan Boşluk | 6 masalcı | inen mp3 | konsol |')
    print('|---|---|---|---|---|---|---|---|---|---|')
    for w in (390, 1440):
        r = oku(f'react-akis-{w}')
        adim = ' | '.join(f"basılı={x['basili']} çalan={x['calan']}" for x in durumlar(r))
        print(f"| {w} | {js(r, 0)} | {adim} | {mp3(r)} | {len(r['konsol'])} |")
    print('\n### Sayfada akış ve video (React)\n')
    print('| genişlik | adımlar (basılı / çalan / video) | inen mp3 | konsol |')
    print('|---|---|---|---|')
    etiket = ['ilk ekran belgesel', '#nasil masalcı', '#klon klon', '#klon kaynak Enter', 'kaynak Boşluk',
              '#nasil belgesel', 'video oynat düğmesi', '#nasil sunucu (video oynarken)', 'video yeniden oynat (ses çalarken)']
    for w in (390, 1440):
        r = oku(f'react-sayfa-akis-{w}')
        video = [x['sonuc'] for x in r['js'] if x['sonuc'] in ('durdu', 'oynuyor', 'yok')]
        d = durumlar(r)
        satir = []
        for i, x in enumerate(d):
            v = ''
            if i >= 6:
                v = f" video={video[i - 6]}" if i - 6 < len(video) else ''
            satir.append(f"{etiket[i] if i < len(etiket) else i}: {x['basili']}/{x['calan']}{v}")
        print(f"| {w} | {'; '.join(satir)} | {mp3(r)} | {len(r['konsol'])} |")
    print('\n### Hareket azaltma (React, tasarlanan ses konuşurken)\n')
    print('| kip | genişlik | 0,9 sn arayla hareket izi aynı | çalan | konsol |')
    print('|---|---|---|---|---|')
    for w in (390, 1440):
        r = oku(f'react-azalt-{w}')
        print(f"| reduce | {w} | {'evet' if js(r, 1) else 'HAYIR'} | {js(r, 2)['calan']} | {len(r['konsol'])} |")
    r = oku('react-hareketli-390')
    print(f"| hareketli (sınamanın ayırt ettiği) | 390 | {'evet' if js(r, 1) else 'hayır (hareket var)'} | - | {len(r['konsol'])} |")
    print('\n### Diller (React, 390)\n')
    print('| dil | ilk ekran kelime | html lang/dir | h1 | scrollWidth/innerWidth | konuşurken çalan | sayfa kelime | sayfa boyu | konsol |')
    print('|---|---|---|---|---|---|---|---|---|')
    for d in ('en', 'ar'):
        r = oku(f'react-dil-{d}-390')
        o = r['olcumler']['dinlenme']
        dl = js(r, 0)
        st = durumlar(r)[0]
        s = [x['sonuc'] for x in r['js'] if isinstance(x['sonuc'], dict) and 'bolum' in x['sonuc']][0]
        print(f"| {d} | {o['kelime']} | {dl['lang']}/{dl['dir']} | {dl['h1']} | {dl['sw']}/{dl['iw']} | {st['calan']} | {s['kelime']} | {s['scrollHeight']} | {len(r['konsol'])} |")
    r = oku('react-dil-secici')
    adim = [x['sonuc'] for x in r['js'] if isinstance(x['sonuc'], dict)]
    print('\nDil seçici (tr → de → tr): ' + ' → '.join(f"{a['lang']} ({a['url'] or 'parametresiz'}, h1 \"{a['h1']}\", sw {a['sw']}/{a['iw']})" for a in adim) + f"; konsol {len(r['konsol'])}\n")
    print('### Ağırlık ve kelime: bugünkü canlı | React (yerel derleme)\n')
    print('| sayfa | genişlik | açılışta aktarılan (ses/video hariç) | kaydırınca aktarılan | dosya sayısı | sayfa kelime (sonuna kadar) | dış istek |')
    print('|---|---|---|---|---|---|---|')
    for ad, etk, w in (('canli-390', 'canlı (tr)', 390), ('react-sayfa-390', 'React (tr)', 390),
                       ('canli-1440', 'canlı (tr)', 1440), ('react-sayfa-1440', 'React (tr)', 1440),
                       ('canli-en-390', 'canlı (en)', 390), ('react-dil-en-390', 'React (en)', 390)):
        r = oku(ad)
        s = [x['sonuc'] for x in r['js'] if isinstance(x['sonuc'], dict) and 'aktarilan_kb' in x['sonuc']]
        a, b = s[0], s[-1]
        dis = ', '.join(sorted({u.split('/')[2] for u in r['dis_istek']})) or '0'
        print(f"| {etk} | {w} | {a['aktarilan_kb']} KB | {b['aktarilan_kb']} KB | {len(b['dosyalar'])} | {b['kelime']} | {dis} |")
    print()
    print('### Ad satırı ile tasvir hizası (React, 390; konuşan tasvir ve kehribar adın yazısının yatay merkezi)\n')
    print('| dil | konuşan | tasvir merkezi px | vurgulanan ad | ad yazısının merkezi px | fark px | aynı sütun |')
    print('|---|---|---|---|---|---|---|')
    for d in ('ar', 'en', 'tr'):
        for s in SESLER:
            h = js(oku(f'react-hiza-{d}-{s}'), 0)
            v = h['vurgu']
            satir = next(x for x in h['satir'] if x['id'] == v.get('vurguId'))
            print(f"| {d} ({h['dir']}) | {s} | {v['basiliX']} | {v['vurguId']} ({satir['metin']}) | {v['vurguMetinX']} | {round(v['vurguMetinX'] - v['basiliX'], 1)} | {'evet' if v['ayniSutun'] else 'HAYIR'} |")
    h = js(oku('react-hiza-ar-belgesel'), 0)
    print('\nAR dört adın yazı merkezi (soldan): ' + ', '.join(f"{x['id']} {x['metinX']} px ({x['metin']})" for x in h['satir']) + '\n')
    print('### Alt bilgi (React, 390)\n')
    for d in ('tr', 'en'):
        a = js(oku(f'react-altbilgi-{d}'), 1)
        print(f"- {d}: " + ', '.join(f"{b['metin']} → {b['href']}" for b in a['baglar']) + f"; görünür {a['gorunur']}, sw {a['sw']}/{a['iw']}")
    print()
    print('### Diğer sayfalar: eski derleme | yeni derleme\n')
    print('| sayfa | genişlik | eski konsol | yeni konsol | eski sw/iw | yeni sw/iw | eski boy | yeni boy |')
    print('|---|---|---|---|---|---|---|---|')
    for ad in ('ana', 'uretiyorum', 'wingwire', 'titimer'):
        for w in (390, 1440):
            e, y = oku(f'diger-{ad}-eski-{w}'), oku(f'diger-{ad}-yeni-{w}')
            je, jy = js(e, 0), js(y, 0)
            print(f"| /{'' if ad == 'ana' else ad} | {w} | {len(e['konsol'])} | {len(y['konsol'])} | {je['sw']}/{je['iw']} | {jy['sw']}/{jy['iw']} | {je['sh']} | {jy['sh']} |")


if __name__ == '__main__':
    main()
