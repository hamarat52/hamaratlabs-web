"""olcum/tur3-*.json -> Markdown özet (RAPOR.md Tur 3 bölümüne girer)."""
import json
import os

KOK = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'olcum')
SESLER = ['belgesel', 'heyecanli', 'masalci', 'tasarim']


def oku(ad):
    with open(os.path.join(KOK, f'tur3-{ad}.json')) as f:
        return json.load(f)


def js(r, i):
    return r['js'][i]['sonuc']


def mp3_adlari(r):
    return ' → '.join(m['url'].rsplit('/', 1)[-1].replace('.mp3', '') for m in r['mp3']) or '-'


def main():
    print('### Perde ilk ekranı (dinlenme)\n')
    print('| genişlik | görünen kelime | başlık | indirme düğmesi | tasvir kutuları (g×y px) | çizim kutusunda | çakışma | scrollWidth/innerWidth | açılışta mp3 | dış istek | konsol |')
    print('|---|---|---|---|---|---|---|---|---|---|---|')
    for w in (390, 1440):
        r = oku(f'hero-{w}')
        d = r['olcumler']['dinlenme']
        k = js(r, 1)
        kutular = ', '.join(f"{t['kutuG']}×{t['kutuY']}" for t in k['tasvirler'])
        icinde = 'hepsi' if all(t['icinde'] for t in k['tasvirler']) else 'HAYIR: ' + ','.join(t['id'] for t in k['tasvirler'] if not t['icinde'])
        print(f"| {w} | {d['kelime']} | {'görünür' if d['h1_gorunur'] else 'YOK'} | {d['cta']['metin']} ({'görünür' if d['cta']['gorunur'] else 'GÖRÜNMEZ'}) | {kutular} | {icinde} | {len(k['cakisma']) or 'yok'} | {d['scrollWidth']}/{d['innerWidth']} | {js(r, 0)} | {len(r['dis_istek'])} | {len(r['konsol'])} |")
    print(f"\nGörünen kelimeler (390): {oku('hero-390')['olcumler']['dinlenme']['kelimeler']}\n")
    print('Tasvir kutusu ve çizim sınırı (390, dinlenme; px, sayfa koordinatı):\n')
    print('| tasvir | kutu x..sağ | çizim x..sağ | kutu y..alt | çizim y..alt |')
    print('|---|---|---|---|---|')
    for t in js(oku('hero-390'), 1)['tasvirler']:
        print(f"| {t['id']} | {t['kutu']['x']}..{t['kutu']['sag']} | {t['cizim']['x']}..{t['cizim']['sag']} | {t['kutu']['y']}..{t['kutu']['alt']} | {t['cizim']['y']}..{t['cizim']['alt']} |")
    print('\n### Konuşma kareleri (konuşurken 3 sn, her karede tasvir sınırı izlendi)\n')
    print('| kare | çalan | inen mp3 | izlenen kare | en kötü taşma (px, dört tasvir) | çakışan kare | scrollWidth | konsol |')
    print('|---|---|---|---|---|---|---|---|')
    for ad in [f'konusma-390-{s}' for s in SESLER] + ['konusma-1440']:
        r = oku(ad)
        k, d = js(r, 0), js(r, 1)
        tasma = ', '.join(f'{a} {v}' for a, v in k['enKotuTasmaPx'].items())
        print(f"| {ad} | {d['calan']} | {mp3_adlari(r)} | {k['kare']} | {tasma} | {k['cakismaKaresi']} | {r['olcumler']['konusma']['scrollWidth']} | {len(r['konsol'])} |")
    print('\n### Ses akışı, ilk ekran (aynı oturumda sırayla)\n')
    print('| genişlik | açılışta mp3 | 1 sunucuya bas | 2 belgesele bas | 3 belgesele yine bas | 4 tasarlanan Enter | 5 tasarlanan Boşluk | 6 masalcıya bas | inen mp3 (sıra) | konsol |')
    print('|---|---|---|---|---|---|---|---|---|---|')
    for w in (390, 1440):
        r = oku(f'akis-{w}')
        adim = ' | '.join(f"basılı={x['basili']} çalan={x['calan']}" for x in (js(r, i) for i in range(1, 7)))
        print(f"| {w} | {js(r, 0)} | {adim} | {mp3_adlari(r)} | {len(r['konsol'])} |")
    print('\n### Hareket azaltma (ilk ekran, tasarlanan ses konuşurken)\n')
    print('| kip | genişlik | 0,9 sn arayla hareket izi aynı | çalan | konsol |')
    print('|---|---|---|---|---|')
    for w in (390, 1440):
        r = oku(f'azalt-{w}')
        print(f"| reduce | {w} | {'evet' if js(r, 1) else 'HAYIR'} | {js(r, 2)['calan']} | {len(r['konsol'])} |")
    r = oku('hareketli-390')
    print(f"| hareketli (sınamanın ayırt ettiği) | 390 | {'evet' if js(r, 1) else 'hayır (hareket var)'} | - | {len(r['konsol'])} |")
    print('\n### Bütün sayfa (1/sayfa/)\n')
    print('| genişlik | ilk ekran kelime | sayfa kelime | sayfa boyu (px) | ekran | açılışta aktarılan | kaydırınca aktarılan | açılışta mp3 | sonda mp3 | scrollWidth/innerWidth | dış istek | konsol |')
    print('|---|---|---|---|---|---|---|---|---|---|---|---|')
    for w in (390, 1440):
        r = oku(f'sayfa-{w}')
        d = r['olcumler']['dinlenme']
        a, b = js(r, 1), js(r, 3)
        print(f"| {w} | {d['kelime']} | {b['kelime']} | {b['scrollHeight']} | {b['ekran']} | {a['aktarilan_kb']} KB | {b['aktarilan_kb']} KB | {js(r, 0)} | {js(r, 4)} | {b['scrollWidth']}/{b['innerWidth']} | {len(r['dis_istek'])} | {len(r['konsol'])} |")
    b = js(oku('sayfa-390'), 3)
    print(f"\nBölüm başına kelime (390): {', '.join(f'{k} {v}' for k, v in b['bolum'].items())}\n")
    print(f"İnen dosyalar (390, kaydırınca, KB): {'; '.join(b['dosyalar'])}\n")
    print('### Sayfada ses akışı (tek motor)\n')
    print('| genişlik | açılışta mp3 | ilk ekran belgesel | #nasil masalcı | #klon klon | #klon kaynak Enter | kaynak Boşluk | inen mp3 (sıra) | konsol |')
    print('|---|---|---|---|---|---|---|---|---|')
    for w in (390, 1440):
        r = oku(f'sayfa-akis-{w}')
        sonuc = [x['sonuc'] for x in r['js'] if isinstance(x['sonuc'], dict)]
        adim = ' | '.join(f"basılı={x['basili']} çalan={x['calan']}" for x in sonuc)
        print(f"| {w} | {js(r, 0)} | {adim} | {mp3_adlari(r)} | {len(r['konsol'])} |")


if __name__ == '__main__':
    main()
