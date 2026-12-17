#!/usr/bin/env python3
# Ön-render karşılaştırma: her HTML'in görünür metni, title, canonical, description aynı mı (önce vs sonra dist).
import re, sys, pathlib
a, b = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2])
def parts(p):
    h = p.read_text()
    vis = re.sub(r'<(script|style|svg)\b[\s\S]*?</\1>', ' ', h)
    vis = re.sub(r'<[^>]+>', ' ', vis)
    vis = re.sub(r'\s+', ' ', vis).strip()
    g = lambda r: (re.search(r, h) or [None, None])[1]
    return {'metin': vis, 'title': g(r'<title>([\s\S]*?)</title>'), 'canonical': g(r'<link rel="canonical" href="([^"]*)"'),
            'desc': g(r'<meta name="description" content="([^"]*)"')}
fark = 0; n = 0
for f in sorted(a.rglob('*.html')):
    r = f.relative_to(a); g = b / r; n += 1
    if not g.exists():
        print('YOK', r); fark += 1; continue
    x, y = parts(f), parts(g)
    for k in x:
        if x[k] != y[k]:
            fark += 1; print('FARK', r, k)
print(f'{n} html, {fark} metin/title/canonical/description farkı')
