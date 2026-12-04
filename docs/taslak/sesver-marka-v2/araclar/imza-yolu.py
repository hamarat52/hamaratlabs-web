"""Yön 2 işareti: "s" (ağırlık 300) + "v" (ağırlık 700) Host Grotesk'ten SVG yoluna çevrilir.
Kullanım: python3 araclar/imza-yolu.py  -> 2/isaret.svg (64x64 kutu, siyah zemin) ve yol verisini yazar.
Kaynak: fontlar/dosyalar/host-grotesk/host-grotesk.woff2 (OFL; yol türetmek lisansa uygun).
"""
import os

from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FONT = os.path.join(KOK, 'fontlar', 'dosyalar', 'host-grotesk', 'host-grotesk.woff2')


def glif(agirlik, harf):
    f = instancer.instantiateVariableFont(TTFont(FONT), {'wght': agirlik})
    gs = f.getGlyphSet()
    ad = f.getBestCmap()[ord(harf)]
    return gs, ad, gs[ad].width, f['head'].unitsPerEm


def main():
    gs1, s, w1, upm = glif(300, 's')
    gs2, v, w2, _ = glif(700, 'v')
    olcek = 40 / upm  # 40 px yazı boyu
    toplam = (w1 + w2) * olcek
    x0 = (64 - toplam) / 2
    taban = 42
    yollar = []
    for gs, ad, x in ((gs1, s, x0), (gs2, v, x0 + w1 * olcek)):
        pen = SVGPathPen(gs)
        gs[ad].draw(TransformPen(pen, (olcek, 0, 0, -olcek, x, taban)))
        yollar.append(pen.getCommands())
    svg = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">'
           '<rect width="64" height="64" rx="12" fill="#111"/>'
           f'<path d="{yollar[0]}" fill="#fff"/><path d="{yollar[1]}" fill="#fff"/>'
           '<rect x="12" y="49" width="40" height="3.6" fill="#f25c3b"/></svg>')
    with open(os.path.join(KOK, '2', 'isaret.svg'), 'w') as fp:
        fp.write(svg)
    print(svg)


if __name__ == '__main__':
    main()
