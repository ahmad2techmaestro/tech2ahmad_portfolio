#!/usr/bin/env python3
"""Generate a clean typographic project cover (1600x900 webp) when you have no screenshot yet.
   python3 scripts/make-cover.py "Name" "Tagline" "#4de1ff" "React,Node.js,MongoDB" client/public/covers/slug.webp
Replace it later with a real screenshot composite — the portfolio only needs the file path in portfolio.json."""
import sys, math
from PIL import Image, ImageDraw, ImageFont, ImageFilter
name, tag, accent, stack, out = sys.argv[1:6]
W, H = 1600, 900
FB = '/usr/share/fonts/opentype/inter/Inter-Bold.otf'; FR = '/usr/share/fonts/opentype/inter/Inter-Regular.otf'; FM = '/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf'
def font(p, s):
    try: return ImageFont.truetype(p, s)
    except Exception: return ImageFont.load_default()
h = accent.lstrip('#'); ac = tuple(int(h[i:i+2], 16) for i in (0, 2, 4))
img = Image.new('RGB', (W, H), (10, 13, 18)); d = ImageDraw.Draw(img)
for y in range(H):  # vertical gradient
    t = y / H; d.line([(0, y), (W, y)], fill=(int(10 + 8 * t), int(13 + 10 * t), int(18 + 16 * t)))
glow = Image.new('RGB', (W, H), (0, 0, 0)); g = ImageDraw.Draw(glow)
g.ellipse([W - 900, -300, W + 200, 700], fill=tuple(int(c * .26) for c in ac)); g.ellipse([-300, H - 500, 700, H + 300], fill=tuple(int(c * .12) for c in ac))
glow = glow.filter(ImageFilter.GaussianBlur(150)); img = Image.blend(img, Image.composite(glow, img, Image.new('L', (W, H), 255)), .0)
from PIL import ImageChops
img = ImageChops.add(img, glow)
d = ImageDraw.Draw(img, 'RGBA')
for x in range(0, W, 80): d.line([(x, 0), (x, H)], fill=(255, 255, 255, 9))
for y in range(0, H, 80): d.line([(0, y), (W, y)], fill=(255, 255, 255, 9))
# abstract window on the right
wx, wy, ww, wh = 880, 150, 640, 600
d.rounded_rectangle([wx, wy, wx + ww, wy + wh], 28, fill=(18, 23, 31, 235), outline=ac + (150,), width=2)
d.rounded_rectangle([wx, wy, wx + ww, wy + 56], 28, fill=(28, 34, 44, 255))
for i, c in enumerate([(255, 95, 86), (255, 189, 46), (39, 201, 63)]): d.ellipse([wx + 24 + i * 26, wy + 20, wx + 38 + i * 26, wy + 34], fill=c)
for r in range(5):
    y = wy + 90 + r * 62; d.rounded_rectangle([wx + 28, y, wx + 28 + (260 + (r * 83) % 300), y + 22], 10, fill=ac + (200 if r == 0 else 70,)); d.rounded_rectangle([wx + 28, y + 30, wx + 28 + (180 + (r * 61) % 250), y + 40], 5, fill=(255, 255, 255, 40))
pts = [(wx + 40 + i * 52, wy + wh - 90 - int(40 * math.sin(i * .7) + 22 * math.sin(i * 1.9))) for i in range(11)]
d.line(pts, fill=ac + (255,), width=5, joint='curve')
# text
d.text((90, 240), name, font=font(FB, 118 if len(name) < 14 else 92), fill=(255, 255, 255))
tf = font(FR, 32); words, line, ty = tag.split(), '', 400
for w_ in words:
    if d.textlength((line + ' ' + w_).strip(), font=tf) > 740: d.text((94, ty), line, font=tf, fill=(190, 200, 214)); line, ty = w_, ty + 44
    else: line = (line + ' ' + w_).strip()
d.text((94, ty), line, font=tf, fill=(190, 200, 214))
x, y = 94, ty + 90
for s in [c.strip() for c in stack.split(',') if c.strip()][:7]:
    f = font(FM, 22); w = d.textlength(s, font=f) + 36
    if x + w > 840: x, y = 94, y + 56
    d.rounded_rectangle([x, y, x + w, y + 42], 21, fill=(255, 255, 255, 18), outline=ac + (120,), width=1); d.text((x + 18, y + 8), s, font=f, fill=(230, 236, 245)); x += w + 12
d.rounded_rectangle([94, 140, 94 + 8, 148], 4, fill=ac + (255,)); d.text((112, 128), 'PROJECT', font=font(FM, 22), fill=ac + (255,))
img.convert('RGB').save(out, 'WEBP', quality=88); print('wrote', out)
