"""Portades de l'app a partir de les imatges realistes (PIL). Ús: python3 tools/covers.py"""
from PIL import Image, ImageDraw, ImageFilter
A = 'assets/img/'
def cover(src, out, box=None):
    im = Image.open(A + src).convert('RGB')
    if box: im = im.crop(box)
    im = im.resize((1600, int(1600 * im.height / im.width)))
    top = max(0, (im.height - 800) // 2)
    im.crop((0, top, 1600, top + 800)).save(A + out + '.webp', quality=82)
cover('escena-laia.webp', 'portada-farmacia')
cover('farmacia-buida.webp', 'portada-granrepas')
# Expedició: quatre medallons sobre fons indigo amb camí daurat
W, H = 1600, 800
bg = Image.new('RGB', (W, H), (34, 25, 77)); d = ImageDraw.Draw(bg)
for x in range(0, W, 34):
    for y in range(0, H, 34): d.ellipse((x, y, x + 3, y + 3), fill=(52, 44, 100))
pts = [(190, 560), (520, 250), (850, 560), (1180, 250), (1450, 540)]
for a, b in zip(pts, pts[1:]): d.line([a, b], fill=(255, 216, 107), width=10)
def medal(src, c, col, r=150, crop=None):
    im = Image.open(A + src).convert('RGB')
    if crop: im = im.crop(crop)
    s = min(im.size); im = im.crop(((im.width - s) // 2, (im.height - s) // 2, (im.width + s) // 2, (im.height + s) // 2)).resize((2 * r, 2 * r))
    m = Image.new('L', (2 * r, 2 * r), 0); ImageDraw.Draw(m).ellipse((0, 0, 2 * r, 2 * r), fill=255)
    d.ellipse((c[0] - r - 12, c[1] - r - 12, c[0] + r + 12, c[1] + r + 12), fill=col)
    bg.paste(im, (c[0] - r, c[1] - r), m)
medal('cellula.webp', pts[0], (42, 92, 170), crop=(250, 100, 950, 800))
medal('cos-anterior.webp', pts[1], (107, 63, 160), crop=(190, 0, 580, 390))
medal('abdomen.webp', pts[2], (156, 61, 16), crop=(0, 60, 580, 640))
medal('../laminas/ull.webp', pts[3], (11, 122, 131), crop=(300, 80, 1300, 1080))
d.ellipse((pts[4][0] - 110, pts[4][1] - 110, pts[4][0] + 110, pts[4][1] + 110), fill=(31, 138, 76))
x, y = pts[4]; d.rectangle((x - 22, y - 70, x + 22, y + 70), fill='white'); d.rectangle((x - 70, y - 22, x + 70, y + 22), fill='white')
bg.save(A + 'portada-expedicio.webp', quality=84)
print('ok')
