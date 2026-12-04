"""Kareleri yan yana tek görsele dizer: python3 pafta.py cikti.png yukseklik kare1.png kare2.png ..."""
import sys

from PIL import Image, ImageDraw

out, h = sys.argv[1], int(sys.argv[2])
ims = []
for p in sys.argv[3:]:
    im = Image.open(p).convert('RGB')
    ims.append((p.rsplit('/', 1)[-1], im.resize((round(im.width * h / im.height), h))))
W = sum(i.width for _, i in ims) + 12 * (len(ims) + 1)
sheet = Image.new('RGB', (W, h + 40), '#d9d2c7')
x = 12
d = ImageDraw.Draw(sheet)
for name, im in ims:
    sheet.paste(im, (x, 30))
    d.text((x, 8), name, fill='#231a14')
    x += im.width + 12
sheet.save(out)
print(out, sheet.size)
