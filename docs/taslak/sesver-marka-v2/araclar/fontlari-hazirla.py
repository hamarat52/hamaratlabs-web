"""Font hazırlığı: Türkçe sınaması + alt küme + woff2.

Kullanım:
  python3 fontlari-hazirla.py <kaynak-klasor>

<kaynak-klasor>/<anahtar>/ altında asıl TTF ve lisans dosyası bulunur (indirme adresleri
RAPOR.md font tablosunda). Çıktı: ../fontlar/dosyalar/<anahtar>/<ad>.woff2 + LICENSE.txt,
ölçüm: ../fontlar/fontlar.json (boyut, eksen, Türkçe glif denetimi).
Alt küme: U+0020-017F (Latin, Latin-1, Latin Genişletilmiş-A: Türkçenin tamamı) + tipografik
noktalama (U+2010-2027, U+2030-203A) + ₺ (U+20BA). Değişken eksenler korunur.
"""
import json
import os
import shutil
import sys

from fontTools import subset
from fontTools.ttLib import TTFont

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CIKTI = os.path.join(KOK, 'fontlar', 'dosyalar')

# anahtar: (kaynak ttf, lisans dosyası, görünen ad, dökümhane/tasarımcı, kaynak adres)
FONTLAR = {
    'host-grotesk': ('hostgrotesk/HostGrotesk[wght].ttf', 'hostgrotesk/OFL.txt', 'Host Grotesk',
                     'Element Type (İstanbul)', 'https://github.com/google/fonts/tree/main/ofl/hostgrotesk'),
    'haskoy': ('haskoy/Haskoy[wght].ttf', 'haskoy/OFL.txt', 'Hasköy',
               'Ertekin Erdin / zerobytes (İstanbul)', 'https://github.com/ertekinno/haskoy'),
    'karrik': ('karrik/Karrik-Regular.ttf', 'karrik/LICENCE.txt', 'Karrik',
               'Phantom Foundry + Bretagne Type, Velvetyne', 'https://gitlab.com/phantomfoundry/karrik_fonts'),
    'anybody': ('anybody/Anybody[wdth,wght].ttf', 'anybody/OFL.txt', 'Anybody',
                'Etcetera Type Co', 'https://github.com/google/fonts/tree/main/ofl/anybody'),
    'gloock': ('gloock/Gloock-Regular.ttf', 'gloock/OFL.txt', 'Gloock',
               'Duarte Pinto', 'https://github.com/google/fonts/tree/main/ofl/gloock'),
    'young-serif': ('youngserif/YoungSerif-Regular.ttf', 'youngserif/OFL.txt', 'Young Serif',
                    'Bastien Sozeau / noirblancrouge', 'https://github.com/google/fonts/tree/main/ofl/youngserif'),
    'newsreader': ('newsreader/Newsreader[opsz,wght].ttf', 'newsreader/OFL.txt', 'Newsreader',
                   'Production Type', 'https://github.com/google/fonts/tree/main/ofl/newsreader'),
    'familjen-grotesk': ('familjengrotesk/FamiljenGrotesk[wght].ttf', 'familjengrotesk/OFL.txt', 'Familjen Grotesk',
                         'Familjen STHLM', 'https://github.com/google/fonts/tree/main/ofl/familjengrotesk'),
    'big-shoulders': ('bigshouldersdisplay/BigShouldersDisplay[wght].ttf', 'bigshouldersdisplay/OFL.txt',
                      'Big Shoulders Display', 'Patric King', 'https://github.com/google/fonts/tree/main/ofl/bigshouldersdisplay'),
    'martian-mono': ('martianmono/MartianMono[wdth,wght].ttf', 'martianmono/OFL.txt', 'Martian Mono',
                     'Evil Martians', 'https://github.com/google/fonts/tree/main/ofl/martianmono'),
}

TURKCE = 'ĞğŞşİıÖöÜüÇç'
UNICODES = list(range(0x20, 0x180)) + list(range(0x2010, 0x2028)) + list(range(0x2030, 0x203B)) + [0x20BA]

# Yönlerde kullanılan daraltılmış örnekler: anahtar -> (çıktı adı, eksen sınırları).
# Newsreader tam hâli 158 KB; Yön 1 başlığı yalnız optik boy 72 ve tek ağırlık (380) kullanır.
TUREVLER = {
    'newsreader': ('newsreader-baslik', {'opsz': 72, 'wght': 380}),
}


def turev(kaynak, anahtar, rapor):
    from fontTools.varLib import instancer
    ttf = FONTLAR[anahtar][0]
    ad, eksen = TUREVLER[anahtar]
    f = TTFont(os.path.join(kaynak, ttf))
    opt = subset.Options()
    opt.layout_features = ['*']
    opt.name_IDs = ['*']
    opt.notdef_outline = True
    s = subset.Subsetter(options=opt)
    s.populate(unicodes=UNICODES)
    s.subset(f)
    f = instancer.instantiateVariableFont(f, eksen)
    f.flavor = 'woff2'
    hedef = os.path.join(CIKTI, anahtar, ad + '.woff2')
    f.save(hedef)
    rapor[anahtar]['turev'] = {'dosya': f'dosyalar/{anahtar}/{ad}.woff2', 'kb': round(os.path.getsize(hedef) / 1024, 1),
                               'eksen': {k: list(v) if isinstance(v, tuple) else v for k, v in eksen.items()}}
    print(f"  türev {ad}: {rapor[anahtar]['turev']['kb']} KB {eksen}")


def main():
    kaynak = sys.argv[1]
    rapor = {}
    for anahtar, (ttf, lis, ad, dokum, url) in FONTLAR.items():
        yol = os.path.join(kaynak, ttf)
        f = TTFont(yol)
        cmap = f.getBestCmap()
        eksik = [c for c in TURKCE if ord(c) not in cmap]
        eksenler = {a.axisTag: [a.minValue, a.maxValue] for a in f['fvar'].axes} if 'fvar' in f else {}
        os.makedirs(os.path.join(CIKTI, anahtar), exist_ok=True)
        hedef = os.path.join(CIKTI, anahtar, anahtar + '.woff2')
        opt = subset.Options()
        opt.flavor = 'woff2'
        opt.layout_features = ['*']
        opt.name_IDs = ['*']
        opt.notdef_outline = True
        s = subset.Subsetter(options=opt)
        s.populate(unicodes=UNICODES)
        s.subset(f)
        f.flavor = 'woff2'
        f.save(hedef)
        shutil.copyfile(os.path.join(kaynak, lis), os.path.join(CIKTI, anahtar, 'LICENSE.txt'))
        rapor[anahtar] = {
            'ad': ad, 'dokumhane': dokum, 'kaynak': url, 'lisans': 'SIL OFL 1.1',
            'dosya': f'dosyalar/{anahtar}/{anahtar}.woff2',
            'kb': round(os.path.getsize(hedef) / 1024, 1),
            'kaynak_ttf_kb': round(os.path.getsize(yol) / 1024, 1),
            'eksenler': eksenler, 'turkce_eksik': eksik,
        }
        print(f"{ad:24} {rapor[anahtar]['kb']:6} KB  eksen={eksenler}  türkçe eksik={eksik or 'yok'}")
        if anahtar in TUREVLER:
            turev(kaynak, anahtar, rapor)
    with open(os.path.join(KOK, 'fontlar', 'fontlar.json'), 'w') as fp:
        json.dump(rapor, fp, ensure_ascii=False, indent=1)


if __name__ == '__main__':
    main()
