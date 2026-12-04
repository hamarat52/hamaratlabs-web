"""olcum/*.json -> Markdown özet tablosu (RAPOR.md'ye girer). Kullanım: python3 araclar/ozet.py > olcum/ozet.md"""
import json
import os

KOK = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'olcum')


def oku(ad):
    with open(os.path.join(KOK, ad)) as f:
        return json.load(f)


def main():
    print('### İlk ekran (dinlenme)\n')
    print('| yön | genişlik | görünen kelime | başlık görünür | indirme düğmesi | ses öğeleri (g×y px) | scrollWidth/innerWidth | açılışta mp3 | dış istek | konsol | inen fontlar |')
    print('|---|---|---|---|---|---|---|---|---|---|---|')
    for n in (1, 2, 3):
        for w in (390, 1440):
            r = oku(f'hero-{w}-{n}.json')
            d = r['olcumler']['dinlenme']
            mp3_acilis = [m for m in r['mp3'] if m['t'] < (r.get('olaylar') or [{'t': 99}])[0]['t']]
            kutular = ', '.join(f"{a['kutu']['w']}×{a['kutu']['h']}" for a in d['avatarlar'])
            cta = d['cta']
            print(f"| {n} | {w} | {d['kelime']} | {'evet' if d['h1_gorunur'] else 'HAYIR'} | {cta['metin']} ({'görünür' if cta['gorunur'] else 'GÖRÜNMEZ'}) | {kutular} | {d['scrollWidth']}/{d['innerWidth']} | {len(mp3_acilis)} | {len(r['dis_istek'])} | {len(r['konsol'])} | {', '.join(r['font'])} |")
    print('\nGörünen kelimeler (390):\n')
    for n in (1, 2, 3):
        d = oku(f'hero-390-{n}.json')['olcumler']['dinlenme']
        print(f"- Yön {n}: {d['kelimeler']}")
    print('\n### Konuşma anı\n')
    print('| yön | genişlik | tıklanan | çalan (data-konusan) | inen mp3 | scrollWidth/innerWidth | konsol |')
    print('|---|---|---|---|---|---|---|')
    for n in (1, 2, 3):
        for w in (390, 1440):
            r = oku(f'hero-{w}-{n}.json')
            k = r['olcumler']['konusma']
            basili = [a['id'] for a in k['avatarlar'] if a['basili'] == 'true']
            print(f"| {n} | {w} | {','.join(basili)} | {k['konusan'] or '-'} | {', '.join(m['url'].rsplit('/', 1)[-1] for m in r['mp3'])} | {k['scrollWidth']}/{k['innerWidth']} | {len(r['konsol'])} |")
    print('\n### Ses akışı (aynı oturumda sırayla)\n')
    print('| yön | genişlik | açılışta mp3 (Resource Timing) | 1 sunucuya bas | 2 belgesele bas | 3 belgesele yine bas | 4 masalcı Enter | 5 masalcı Boşluk | inen mp3 (sıra) | konsol |')
    print('|---|---|---|---|---|---|---|---|---|---|')
    for n in (1, 2, 3):
        for w in (390, 1440):
            r = oku(f'akis-{w}-{n}.json')
            j = [x['sonuc'] for x in r['js']]
            adim = ' | '.join(f"basılı={x['basili']} çalan={x['calan']}" for x in j[1:])
            sira = ' → '.join(m['url'].rsplit('/', 1)[-1].replace('demo-', '').replace('.mp3', '') for m in r['mp3'])
            print(f"| {n} | {w} | {j[0]} | {adim} | {sira} | {len(r['konsol'])} |")
    print('\n### Hareket azaltma (prefers-reduced-motion: reduce, sayfa açılmadan önce)\n')
    print('| yön | genişlik | 0,9 sn arayla görsel aynı (hareket yok) | çalan | konsol |')
    print('|---|---|---|---|---|')
    for n in (1, 2, 3):
        for w in (390, 1440):
            r = oku(f'azalt-{w}-{n}.json')
            ayni, calan = r['js'][1]['sonuc']
            print(f"| {n} | {w} | {'evet' if ayni else 'HAYIR'} | {calan or '-'} | {len(r['konsol'])} |")


if __name__ == '__main__':
    main()
