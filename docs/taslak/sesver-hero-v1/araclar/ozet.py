"""olcum/*.json -> rapor tabloları (markdown). Kullanım: python3 ozet.py ../olcum"""
import glob
import json
import os
import sys

d = sys.argv[1]


def yukle(p):
    with open(p) as f:
        return json.load(f)


print('### İlk ekran (dinlenme)\n')
print('| yön | genişlik | kelime (hero) | kelime (nav dahil) | başlık görünür | indirme düğmesi | avatar kutuları (g×y px) | scrollWidth/innerWidth | açılışta mp3 | dış istek | konsol |')
print('|---|---|---|---|---|---|---|---|---|---|---|')
for y in 'abc':
    for w in (390, 1440):
        r = yukle(os.path.join(d, f'yon-{y}-{w}.json'))
        o = r['olcumler']['1_ilk']
        t_bas = min(e['t'] for e in r['olaylar'])
        on = [m for m in r['mp3'] if m['t'] < t_bas]
        av = ', '.join(f"{a['kutu']['w']}×{a['kutu']['h']}{'' if a['gorunur'] else ' (DIŞARIDA)'}" for a in o['avatarlar'])
        cta = o['cta']
        print(f"| {y} | {w} | {o['kelime_hero']} | {o['kelime']} | {'evet' if o['h1_gorunur'] else 'HAYIR'} | {cta['metin']} ({'görünür' if cta['gorunur'] else 'GÖRÜNMEZ'}) | {av} | {o['scrollWidth']}/{o['innerWidth']} | {len(on)} | {len(r['dis_istek'])} | {len(r['konsol'])} |")

print('\n### Ses akışı (aynı oturumda sırayla)\n')
print('| yön | genişlik | 1 sunucuya bas | 2 belgesele bas | 3 belgesele yine bas | 4 masalcı Enter | 5 masalcı Boşluk | inen mp3 (sıra) |')
print('|---|---|---|---|---|---|---|---|')
for y in 'abc':
    for w in (390, 1440):
        r = yukle(os.path.join(d, f'yon-{y}-{w}.json'))
        o = r['olcumler']

        def durum(k):
            x = o[k]
            p = [a['id'] for a in x['avatarlar'] if a['basili'] == 'true']
            return f"basılı={','.join(p) or '-'} çalan={x['konusan'] or '-'}"
        mp3 = ' → '.join(m['url'].rsplit('/', 1)[-1].replace('demo-', '').replace('.mp3', '') for m in r['mp3'])
        print(f"| {y} | {w} | {durum('2_konusma')} | {durum('3_ikinci_avatar')} | {durum('4_ayni_avatar_susar')} | {durum('5_klavye_enter')} | {durum('6_klavye_bosluk_susar')} | {mp3} |")

print('\n### Hareket azaltma (390)\n')
for y in 'abc':
    r = yukle(os.path.join(d, f'reduce-{y}-390.json'))
    o = r['olcumler']['reduce_konusma']
    p = [a['id'] for a in o['avatarlar'] if a['basili'] == 'true']
    print(f"- {y} (ayar açılışta açık): basılı={','.join(p)} çalan={o['konusan'] or '-'}; satır içi stil: `{r['js'][0]['sonuc']}`; konsol {len(r['konsol'])}")
    r = yukle(os.path.join(d, f'reduce-canli-{y}-390.json'))
    o = r['olcumler']['reduce_konusma']
    print(f"- {y} (ayar konuşurken açıldı): önce `{r['js'][0]['sonuc']}` → sonra `{r['js'][1]['sonuc']}`, çalan={o['konusan'] or '-'}; konsol {len(r['konsol'])}")

print('\n### Diller (390, ilk avatar)\n')
for p in sorted(glob.glob(os.path.join(d, 'dil-*.json'))):
    r = yukle(p)
    o = r['olcumler']
    a = o['konusma']
    print(f"- {os.path.basename(p)[:-5]}: h1 `{o['ilk']['h1']}`, düğme `{o['ilk']['cta']['metin']}`, kelime(hero) {o['ilk']['kelime_hero']}, scrollWidth {a['scrollWidth']}/{a['innerWidth']}, çalan {a['konusan'] or '-'}, konsol {len(r['konsol'])}")

print('\n### Parametresiz /sesver eşitliği\n')
for w in (390, 1440):
    for k in ('fark', 'kontrol'):
        with open(os.path.join(d, 'esitlik', f'{k}-{w}.txt')) as f:
            print(f'- {k} {w}: `{f.read().strip()}`')
    for t in ('eski', 'yeni'):
        r = yukle(os.path.join(d, 'esitlik', f'{t}-{w}.json'))
        o = r['olcumler']['ilk']
        print(f"  - {t}: kelime(hero) {o['kelime_hero']}, scrollHeight {o['scrollHeight']}, Hero parçası {r['js'][1]['sonuc']}, mp3 {len(r['mp3'])}, konsol {len(r['konsol'])}")
