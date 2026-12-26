"""Draws the house, ghosts, props and people for Nothing There. Run: python3 tools/art.py"""
import json, math, random
from pathlib import Path
from PIL import Image, ImageDraw, ImageChops

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'src/assets'
random.seed(9)

def rgb(h): return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
def mix(a, b, t): return tuple(round(a[i] + (b[i] - a[i]) * t) for i in range(3))
def lit(c, t): return mix(c, (176, 200, 255), t)
def dim(c, t): return mix(c, (8, 9, 26), t)
INK = rgb('#0b0c20')

# ---------------------------------------------------------------- the house
W, H = 640, 400
FLOOR = [150, 246, 342]
img = Image.new('RGB', (W, H))
d = ImageDraw.Draw(img)

def R(x, y, w, h, c): d.rectangle([x, y, x + w - 1, y + h - 1], fill=c)
def box(x, y, w, h, c, edge=True):
    """A solid lump of furniture with moonlight on top."""
    if edge: R(x - 1, y - 1, w + 2, h + 2, INK)
    R(x, y, w, h, c); R(x, y, w, 2, lit(c, .28)); R(x, y + 2, 1, h - 2, lit(c, .1)); R(x + w - 2, y + 2, 2, h - 2, dim(c, .3)); R(x, y + h - 2, w, 2, dim(c, .4))
def legs(x, y, w, h, c):
    for lx in (x + 2, x + w - 5): R(lx - 1, y, 5, h, INK); R(lx, y, 3, h, dim(c, .3))

for y in range(H):  # sky
    c = mix(rgb('#0a0b24'), rgb('#26306a'), min(1, y / 330))
    d.line([0, y, W, y], fill=c)
for _ in range(90):
    x, y = random.randrange(W), random.randrange(190); d.point((x, y), fill=random.choice([rgb('#7f8fd0'), rgb('#c8d4ff'), rgb('#5a68aa')]))
d.ellipse([566, 22, 602, 58], fill=rgb('#dfe6ff')); d.ellipse([574, 18, 608, 52], fill=mix(rgb('#0a0b24'), rgb('#26306a'), .11))
for x, w, h in ((-10, 26, 90), (622, 40, 74)): R(x, 350 - h, w, h, rgb('#161a40'))
R(0, 350, W, 50, rgb('#10132e')); R(0, 350, W, 2, rgb('#2a3568'))
for x in range(0, W, 5): R(x, 350 - random.randrange(4), 1, 4, rgb('#1d2750'))

# roof and attic
A = (320, 22)
d.polygon([(-8, 158), A, (648, 158)], fill=INK); d.polygon([(0, 154), (320, 28), (640, 154)], fill=rgb('#39305e'))
for k in range(7):
    t = k / 7; y = 28 + 126 * t
    d.line([(320 - 320 * t, y), (320, y - 126 * t)], fill=rgb('#2b244c')) if False else None
d.polygon([(26, 150), (320, 40), (614, 150)], fill=INK); d.polygon([(32, 150), (320, 43), (608, 150)], fill=rgb('#231f3d'))
for x in range(48, 600, 16):
    top = 43 + 107 * abs(x - 320) / 288; d.line([(x, top + 2), (x, 149)], fill=rgb('#1c1933'))
for x in (150, 320, 490):
    top = 43 + 107 * abs(x - 320) / 288; R(x - 3, int(top), 6, int(150 - top), rgb('#17142c')); R(x - 3, int(top), 1, int(150 - top), rgb('#322c55'))
d.line([(32, 150), (320, 43), (608, 150)], fill=rgb('#4a4076'))
d.ellipse([302, 62, 338, 98], fill=INK); d.ellipse([304, 64, 336, 96], fill=rgb('#4a5fae')); d.ellipse([308, 66, 332, 90], fill=rgb('#7089d6'))
R(319, 64, 2, 32, INK); R(304, 79, 32, 2, INK)
d.polygon([(316, 98), (334, 98), (382, 149), (320, 149)], fill=rgb('#2f2b55'))

# storeys
WALL = {(1, 0): '#2e2650', (1, 1): '#28295a', (1, 2): '#1f3a56', (2, 0): '#1f2f58', (2, 1): '#2a2752', (2, 2): '#233a4e'}
for f in (1, 2):
    fy = FLOOR[f]; R(10, fy - 90, 620, 100, INK)
    for r in range(3):
        c = rgb(WALL[f, r]); x0 = 20 + 200 * r
        for y in range(88): d.line([x0, fy - 88 + y, x0 + 199, fy - 88 + y], fill=mix(dim(c, .22), c, min(1, y / 50)))
        if (f, r) in ((1, 0), (2, 0)):
            for x in range(x0 + 6, x0 + 200, 12): d.line([x, fy - 86, x, fy - 10], fill=lit(c, .05))
        if (f, r) == (1, 1) or (f, r) == (2, 1):
            R(x0, fy - 34, 200, 34, dim(c, .25)); R(x0, fy - 35, 200, 2, lit(c, .18))
            for x in range(x0 + 10, x0 + 200, 22): d.rectangle([x, fy - 29, x + 15, fy - 9], outline=dim(c, .42))
        if r == 2:
            top = 50 if f == 1 else 60
            for y in range(fy - top, fy, 8): d.line([x0, y, x0 + 199, y], fill=dim(c, .22))
            for i, y in enumerate(range(fy - top, fy, 8)):
                for x in range(x0 + (i % 2) * 6, x0 + 200, 12): d.line([x, y, x, min(y + 7, fy - 1)], fill=dim(c, .22))
        R(x0, fy - 5, 200, 5, dim(c, .45)); R(x0, fy - 6, 200, 1, lit(c, .16))
for fy in FLOOR:  # floorboards
    x0, x1 = (20, 620) if fy != 150 else (22, 618)
    R(x0, fy, x1 - x0, 8, rgb('#3b2f4d')); R(x0, fy, x1 - x0, 1, rgb('#8079b4')); R(x0, fy + 1, x1 - x0, 1, rgb('#574a75')); R(x0, fy + 7, x1 - x0, 1, INK)
    for x in range(x0 + 14, x1, 27): R(x, fy + 2, 1, 5, rgb('#2a2140'))
for f in (1, 2):  # party walls with doorways
    fy = FLOOR[f]
    for x in (220, 420): R(x - 5, fy - 88, 10, 44, INK); R(x - 4, fy - 88, 8, 42, rgb('#3a355f')); R(x - 4, fy - 88, 1, 42, rgb('#5a5490')); R(x - 6, fy - 46, 12, 3, rgb('#574a75'))
for x in (11, 620): R(x, 158, 9, 192, rgb('#3d3158')); [R(x, y, 9, 1, rgb('#241c3a')) for y in range(158, 350, 6)]
R(6, 350, 628, 6, rgb('#241f40'))

def window(x, y, w, h, nine=False):
    R(x - 3, y - 3, w + 6, h + 6, INK); R(x - 2, y - 2, w + 4, h + 4, rgb('#6a679c')); R(x, y, w, h, rgb('#3d55a8'))
    for k in range(h): d.line([x, y + k, x + w - 1, y + k], fill=mix(rgb('#33479a'), rgb('#7d97e2'), k / h))
    if nine:
        d.polygon([(x + 8, y + h - 14), (x + 19, y + h - 25), (x + 30, y + h - 14)], fill=rgb('#141735')); R(x + 10, y + h - 14, 19, 14, rgb('#141735')); R(x + 17, y + h - 10, 4, 5, rgb('#262c5a'))
    R(x + w // 2 - 1, y, 2, h, rgb('#54528a')); R(x, y + h // 2 - 1, w, 2, rgb('#54528a')); R(x - 5, y + h + 2, w + 10, 3, rgb('#7d79b4'))
def moonbeam(x, y, w, fy, lean=34):
    m = Image.new('L', (W, H)); ImageDraw.Draw(m).polygon([(x, y), (x + w, y), (x + w + lean, fy), (x + lean, fy)], fill=46)
    img.paste(Image.new('RGB', (W, H), rgb('#9db6ff')), (0, 0), m)
def picture(x, y, w, h, c):
    R(x - 2, y - 2, w + 4, h + 4, INK); R(x - 1, y - 1, w + 2, h + 2, rgb('#6b5f8f')); R(x, y, w, h, c)

# living room
window(34, 276, 40, 34, True); moonbeam(38, 312, 34, 342)
for x in (26, 76): R(x, 270, 7, 60, rgb('#4c3370')); R(x + 1, 270, 1, 60, rgb('#7a5aa4')); R(x + 4, 270, 1, 60, rgb('#382454'))
R(22, 268, 66, 3, rgb('#7d79b4'))
box(92, 311, 62, 20, rgb('#51407e')); box(88, 318, 8, 22, rgb('#5c4a8e')); box(150, 318, 8, 22, rgb('#5c4a8e')); box(97, 325, 52, 13, rgb('#634f99')); R(122, 326, 1, 11, rgb('#44356c')); R(98, 340, 50, 2, INK)
picture(108, 280, 20, 14, rgb('#38508e')); d.polygon([(108, 293), (114, 285), (119, 290), (123, 286), (127, 293)], fill=rgb('#5f7ec6'))
R(164, 328, 36, 4, rgb('#4d3b5e')); R(163, 327, 38, 1, rgb('#9187bd')); legs(165, 332, 34, 10, rgb('#4d3b5e'))
box(203, 288, 11, 54, rgb('#3f3157'))
for y in (298, 311, 324): R(204, y, 9, 1, INK); [R(204 + i * 2, y - 7, 2, 7, rgb(random.choice(['#5b4f92', '#47679e', '#7b4c86', '#3f7a8c']))) for i in range(4)]

# hall and stairs
for i in range(12):
    x, y = 250 + i * 8, 342 - (i + 1) * 8; R(x, y, 8, 342 - y, dim(rgb('#473a66'), .1 + .02 * i)); R(x - 1, y, 10, 2, rgb('#8d83c0')); R(x, y + 2, 1, 6, INK)
for i in range(0, 12, 2):
    x, y = 252 + i * 8, 342 - (i + 1) * 8; R(x, y - 16, 2, 16, rgb('#6a5f98'))
d.line([(250, 318), (338, 230)], fill=rgb('#a197d4'), width=2)
R(376, 288, 27, 54, INK); R(378, 290, 23, 52, rgb('#5a2f4e')); R(381, 294, 17, 18, rgb('#46243d')); R(381, 317, 17, 20, rgb('#46243d')); R(384, 296, 11, 9, rgb('#5d78c8')); R(397, 317, 2, 2, rgb('#c9b06a'))
picture(352, 270, 14, 11, rgb('#3c5c8e'))
box(354, 318, 17, 3, rgb('#5a4570')); legs(355, 321, 15, 21, rgb('#5a4570'))
R(374, 341, 32, 1, rgb('#7a6a4a'))

# kitchen
window(488, 268, 34, 26); moonbeam(492, 296, 30, 310, 12)
box(536, 266, 54, 24, rgb('#3d5470')); R(562, 267, 1, 22, INK); R(558, 278, 2, 4, rgb('#9fb4d8')); R(565, 278, 2, 4, rgb('#9fb4d8'))
box(470, 310, 130, 32, rgb('#3a4c6a'), True); R(467, 308, 135, 4, rgb('#8fa3cf')); R(467, 311, 135, 1, INK)
for x in (474, 506, 538, 570): d.rectangle([x, 316, x + 27, 337], outline=rgb('#263550')); R(x + 12, 319, 5, 1, rgb('#8fa3cf'))
R(447, 325, 17, 3, rgb('#7a6a96')); legs(447, 328, 17, 14, rgb('#7a6a96'))
box(604, 280, 15, 62, rgb('#5a6d92')); R(605, 302, 13, 1, INK); R(606, 294, 1, 6, rgb('#c3d2f2')); R(610, 286, 4, 4, rgb('#a65a78')); R(612, 308, 4, 5, rgb('#c9b06a'))
R(427, 262, 36, 2, rgb('#7d79b4'))
for i, x in enumerate((431, 441, 452)): R(x, 264, 1, 4, INK); d.ellipse([x - 3, 267, x + 4, 274], fill=rgb('#4a5574'))

# bedroom
window(150, 180, 30, 30); moonbeam(154, 212, 26, 246)
R(38, 208, 5, 38, INK); box(39, 209, 4, 36, rgb('#6a4a68')); box(134, 220, 4, 25, rgb('#6a4a68'))
box(43, 228, 92, 13, rgb('#8a94c4')); R(44, 218, 21, 11, INK); R(45, 219, 19, 9, rgb('#a9b4e0')); R(45, 226, 19, 2, rgb('#7a86ba'))
d.ellipse([49, 212, 60, 223], fill=INK); d.ellipse([50, 213, 59, 222], fill=rgb('#a77f8c')); d.pieslice([48, 210, 61, 224], 170, 350, fill=rgb('#4d3140'))
d.polygon([(60, 229), (66, 217), (84, 213), (100, 218), (118, 215), (133, 222), (133, 240), (60, 240)], fill=INK)
d.polygon([(61, 229), (67, 219), (84, 215), (100, 220), (118, 217), (132, 224), (132, 239), (61, 239)], fill=rgb('#4e4a86')); d.line([(67, 219), (84, 215), (100, 220), (118, 217), (132, 224)], fill=rgb('#8b88cc'))
for x in (74, 88, 104, 120): d.line([(x, 222), (x - 3, 238)], fill=rgb('#413d72'))
box(143, 227, 17, 18, rgb('#5a4570')); R(150, 235, 3, 1, rgb('#c9b06a')); box(184, 216, 28, 30, rgb('#4a3a62'))
for y in (224, 233): R(185, y, 26, 1, INK); R(196, y + 3, 4, 1, rgb('#c9b06a'))
picture(92, 176, 24, 16, rgb('#6a4574')); d.ellipse([98, 179, 109, 189], fill=rgb('#a0689a'))

# landing
for x in range(232, 262, 6): R(x, 226, 2, 20, rgb('#6a5f98'))
R(228, 224, 36, 2, rgb('#a197d4')); picture(276, 180, 16, 20, rgb('#3f3b74')); d.ellipse([280, 184, 287, 191], fill=rgb('#7d79b4')); R(279, 192, 10, 7, rgb('#5a5490'))
picture(304, 186, 22, 14, rgb('#3c5c8e')); R(352, 182, 9, 13, rgb('#574a75')); R(353, 183, 7, 11, rgb('#d8dcf4')); R(356, 184, 1, 5, INK); R(356, 188, 3, 1, INK)

# bathroom
box(434, 236, 34, 9, rgb('#4b6fa0')); R(436, 237, 30, 3, rgb('#c2b8a8'));
for _ in range(16): d.point((437 + random.randrange(28), 237 + random.randrange(3)), fill=rgb('#8a8272'))
box(482, 218, 30, 5, rgb('#b8c6e8')); R(493, 223, 8, 22, INK); R(494, 223, 6, 22, rgb('#8c9ac4')); R(487, 184, 20, 24, INK); R(488, 185, 18, 22, rgb('#6f8fd2')); d.line([(491, 203), (502, 189)], fill=rgb('#c8d8ff'))
R(524, 224, 62, 20, INK); R(525, 225, 60, 17, rgb('#aebce0')); R(523, 222, 64, 4, rgb('#dbe4fb')); R(525, 238, 60, 4, rgb('#7e8cb8')); [R(x, 243, 4, 3, rgb('#7e8cb8')) for x in (530, 576)]
R(584, 190, 2, 32, rgb('#8c9ac4')); R(578, 190, 8, 2, rgb('#8c9ac4')); R(521, 176, 68, 2, rgb('#7d79b4'))
for i, x in enumerate(range(523, 541, 6)): R(x, 178, 6, 44, rgb(['#3f7a8c', '#356a7c'][i % 2])); R(x, 178, 1, 44, rgb('#5a9cae'))
box(597, 230, 16, 6, rgb('#c2cee8')); R(601, 236, 9, 9, rgb('#8c9ac4')); box(609, 212, 10, 19, rgb('#aebce0'))

# attic clutter
def crate(x, w, h, c, label=None):
    box(x, 150 - h, w, h, rgb(c)); R(x + w // 2 - 2, 150 - h, 4, h, dim(rgb(c), .22))
    if label: R(x + 3, 150 - h + 5, 9, 5, rgb('#b8a88c'))
crate(112, 26, 17, '#6b4f58', 1); crate(140, 20, 12, '#5d4552'); crate(118, 17, 0, '#6b4f58') if False else None; crate(510, 28, 15, '#6b4f58', 1); crate(486, 20, 22, '#5d4552', 1)
box(196, 134, 40, 15, rgb('#4d3b5e')); R(196, 140, 40, 1, INK); R(213, 139, 6, 4, rgb('#c9b06a')); R(252, 112, 2, 37, rgb('#8d83c0')); d.ellipse([246, 100, 260, 125], fill=INK); d.ellipse([247, 101, 259, 124], fill=rgb('#7d6a8f')); R(245, 147, 16, 2, rgb('#8d83c0'))
d.line([(406, 78), (456, 92)], fill=rgb('#8d83c0'))
# hatch
R(374, 150, 32, 8, INK); R(376, 149, 28, 9, rgb('#28295a')); R(374, 149, 2, 9, rgb('#a197d4')); R(404, 149, 2, 9, rgb('#a197d4'))
img.save(OUT / 'house.png', optimize=True)

# ---------------------------------------------------------------- sprites
S = {}
def new(w, h): i = Image.new('RGBA', (w, h)); return i, ImageDraw.Draw(i)
def outline(im, c):
    w, h = im.size; o = Image.new('RGBA', (w + 2, h + 2)); a = im.getchannel('A').point(lambda v: 255 if v else 0); s = Image.new('RGBA', (w, h), c + (255,))
    for dx, dy in ((0, 1), (2, 1), (1, 0), (1, 2)): o.paste(s, (dx, dy), a)
    o.alpha_composite(im, (1, 1)); return o
def tint(im, m):
    r, g, b, a = im.split(); return Image.merge('RGBA', [c.point(lambda v, k=k: min(255, int(v * k))) for c, k in zip((r, g, b), m)] + [a])

NIGHT = (.80, .82, 1.06)
for n in ('s0', 's1', 's2', 'sit', 'purr', 'z0', 'z1', 'swat0', 'swat1', 'd0', 'scratch0', 'scratch1', 'happy0'):
    im = Image.open(ROOT / f'art/shwimp/shwimp_{n}.png').convert('RGBA'); S['c_' + n] = tint(im, NIGHT)
    if n in ('s0', 's1', 's2', 'sit', 'd0'):  # the same cat, staring: huge pupils, and light in them
        px = im.load(); green = [(x, y) for x in range(im.width) for y in range(im.height) if px[x, y][3] and px[x, y][1] > px[x, y][0] + 12 and px[x, y][1] > 120 and px[x, y][2] < 120]
        t = tint(im, NIGHT); q = t.load(); cols = sorted({x for x, _ in green}); mid = (cols[0] + cols[-1]) / 2
        for eye in ([p for p in green if p[0] <= mid], [p for p in green if p[0] > mid]) if n in ('sit', 'd0') else (green,):
            xs, ys = [p[0] for p in eye], [p[1] for p in eye]; x0, x1, y0, y1 = min(xs), max(xs), min(ys) - 1, max(ys)
            x1 = max(x1, x0 + 2); y1 = max(y1, y0 + 2)
            for x in range(x0 - 1, x1 + 2):
                for y in range(y0 - 1, y1 + 2):
                    if (x in (x0 - 1, x1 + 1)) and (y in (y0 - 1, y1 + 1)): continue
                    if 0 <= x < im.width and 0 <= y < im.height: q[x, y] = (232, 255, 150, 255) if (x in (x0 - 1, x1 + 1) or y in (y0 - 1, y1 + 1)) else (16, 14, 30, 255)
            q[x0, y0] = (255, 255, 255, 255)
        S['w_' + n] = t

def ghost(w, h, c, skirt=3):
    """A rounded sheet with a wavy hem, bright at the top and thinner at the bottom."""
    c = rgb(c); im, g = new(w, h); g.ellipse([0, 0, w - 1, w - 1], fill=c + (255,)); g.rectangle([0, w // 2, w - 1, h - skirt - 1], fill=c + (255,))
    for x in range(w):
        for y in range(h - skirt, h):
            if math.sin(x / (w - 1) * math.pi * 3) > (y - (h - skirt)) / skirt * 1.6 - .8: im.putpixel((x, y), c + (255,))
    p = im.load()
    for y in range(h):
        for x in range(w):
            if p[x, y][3]:
                t = y / h; k = mix(mix(c, (255, 255, 255), .5 * max(0, 1 - t * 2.4) * (1 if x < w * .62 else .4)), dim(c, .35), max(0, t - .45)); p[x, y] = k + (255 - int(70 * max(0, t - .5) * 2),)
    return im, ImageDraw.Draw(im)
EYE = (34, 16, 46, 255)
# Gary: pillbox hat, one arm out, holding a door that isn't there
for k in range(2):
    im = Image.new('RGBA', (34, 36)); b, g = ghost(20, 27, '#ffa24d'); im.paste(b, (3, 8), b); g = ImageDraw.Draw(im)
    g.rectangle([6, 3, 19, 8], fill=(214, 66, 72, 255)); g.rectangle([6, 7, 19, 8], fill=(255, 221, 120, 255)); g.rectangle([12, 1, 13, 2], fill=(255, 221, 120, 255))
    for x in (9, 16): g.rectangle([x, 16, x + 1, 18 if not k else 16], fill=EYE)
    g.rectangle([11, 21, 15, 21], fill=EYE); g.point([(10, 20), (16, 20)], fill=EYE) if k else None
    g.rectangle([22, 20, 31, 23], fill=(255, 162, 77, 255)); g.rectangle([30, 18, 32, 24], fill=(255, 205, 150, 255)); [g.rectangle([12, y, 13, y + 1], fill=(255, 235, 160, 255)) for y in (25, 29)]
    S[f'gary{k}'] = outline(im, (122, 44, 40))
im, g = new(44, 56)  # the lift
gold, deep = (255, 190, 96, 255), (190, 96, 60, 255)
g.rectangle([0, 0, 43, 55], outline=gold); g.rectangle([1, 1, 42, 54], outline=deep); g.rectangle([2, 2, 41, 53], fill=(120, 52, 48, 120)); g.rectangle([2, 8, 41, 9], fill=gold); g.rectangle([16, 2, 27, 7], fill=(60, 24, 40, 255)); g.polygon([(21, 3), (22, 3), (24, 6), (19, 6)], fill=(255, 240, 170, 255))
for x in range(6, 40, 6): g.line([x, 10, x, 53], fill=(255, 190, 96, 90))
for y in (22, 38): g.line([2, y, 41, y], fill=(255, 190, 96, 90))
g.rectangle([2, 52, 41, 53], fill=gold); S['lift'] = im
# Doris: bun, glasses, tape measure, no time for this
def doris(k):
    im = Image.new('RGBA', (30, 36)); g = ImageDraw.Draw(im); b, _ = ghost(20, 27, '#ff6fb8'); im.paste(b, (4, 5), b); g.pieslice([3, 5, 24, 21], 180, 360, fill=(240, 226, 255, 255)); g.rectangle([3, 12, 4, 17], fill=(240, 226, 255, 255)); g.rectangle([23, 12, 24, 17], fill=(240, 226, 255, 255)); g.ellipse([9, 0, 18, 7], fill=(112, 28, 84, 255)); g.ellipse([10, 0, 17, 6], fill=(205, 184, 240, 255)); g.rectangle([12, 1, 14, 2], fill=(240, 226, 255, 255)); g.rectangle([6, 12, 21, 14], fill=(255, 150, 206, 255))
    for x in (7, 15): g.rectangle([x, 13, x + 5, 18], outline=(70, 24, 72, 255)); g.rectangle([x + 1, 14, x + 4, 17], fill=(255, 240, 250, 255)); g.rectangle([x + 2, 15 if k != 2 else 16, x + 3, 16], fill=EYE)
    g.line([12, 15, 15, 15], fill=(70, 24, 72, 255)); g.line([11, 22, 16, 22], fill=EYE); g.point((10, 23 if k == 0 else 21), fill=EYE); g.point((17, 23 if k == 0 else 21), fill=EYE)
    g.line([6, 25, 10, 29], fill=(255, 232, 120, 255), width=2); g.line([20, 25, 16, 29], fill=(255, 232, 120, 255), width=2); return outline(im, (112, 28, 84))
S['doris0'], S['doris1'] = doris(0), doris(1)
im, g = new(15, 14)  # Doris in a mug: bun, glasses, and scissor handles she thinks you can't see
g.rectangle([0, 7, 14, 13], fill=(255, 111, 184, 255)); g.pieslice([0, 3, 14, 15], 180, 360, fill=(240, 226, 255, 255)); g.ellipse([3, 0, 11, 5], fill=(112, 28, 84, 255)); g.ellipse([4, 0, 10, 4], fill=(205, 184, 240, 255))
for x in (2, 8): g.rectangle([x, 8, x + 4, 11], fill=(255, 240, 250, 255)); g.rectangle([x + 1, 9, x + 2, 10], fill=EYE)
S['peek'] = outline(im, (112, 28, 84))
# The sneeze, in four sizes
for k, n in enumerate((11, 15, 20, 30)):
    im, g = new(n + 4, n + 4); c = rgb('#7dff9b'); g.ellipse([2, 2, n + 1, n + 1], fill=c + (255,)); g.ellipse([3, 3, 2 + n * 6 // 10, 2 + n // 2], fill=mix(c, (255, 255, 255), .5) + (255,)); g.ellipse([3 + n // 6, 4 + n // 6, n, n], fill=c + (255,))
    for a in range(0, 360, 45): x, y = 1.5 + n / 2 + math.cos(math.radians(a + k * 9)) * (n / 2 + .8), 1.5 + n / 2 + math.sin(math.radians(a + k * 9)) * (n / 2 + .8); g.rectangle([x, y, x + 1, y + 1], fill=c + (255,))
    m = 2 + n // 2; e = max(2, n // 5)
    for s in (-1, 1): ex = m + s * (n // 4); g.line([ex - e // 2, m - 2 - (s < 0), ex + e // 2, m - 2 - (s > 0)], fill=(18, 70, 60, 255), width=1 + (n > 18))
    r = max(1, n // 7); g.ellipse([m - r, m + n // 6, m + r, m + n // 6 + 2 * r], fill=(18, 70, 60, 255)); S[f'ah{k}'] = outline(im, (22, 104, 84))
im, g = new(11, 11); g.ellipse([1, 2, 9, 10], fill=(125, 255, 155, 255)); g.point([(3, 6), (7, 6)], fill=EYE); g.line([4, 8, 6, 8], fill=EYE); S['ahh'] = outline(im, (22, 104, 84))

# knockables
def prop(name, w, h, draw): im, g = new(w, h); draw(g); S['p_' + name] = outline(im, INK)
def mug(c):
    c = rgb(c); return lambda g: (g.rectangle([0, 0, 6, 7], fill=c + (255,)), g.rectangle([0, 0, 6, 0], fill=lit(c, .5) + (255,)), g.rectangle([0, 1, 0, 7], fill=lit(c, .25) + (255,)), g.line([8, 2, 8, 5], fill=c + (255,)), g.point([(7, 2), (7, 5)], fill=c + (255,)))
for i, c in enumerate(('#8f5a6e', '#5c7fb4', '#b0a24f', '#6f5fa8', '#4f9088', '#a8b4d8', '#a0664c')): prop(f'mug{i}', 9, 8, mug(c))
F = lambda h: rgb(h) + (255,)
prop('vase', 9, 13, lambda g: (g.ellipse([0, 4, 8, 12], fill=F('#5f86c4')), g.rectangle([3, 0, 5, 5], fill=F('#5f86c4')), g.line([2, 6, 2, 9], fill=F('#a9c6f2')), g.line([1, 8, 7, 8], fill=F('#d8e4ff'))))
prop('glass', 5, 8, lambda g: (g.rectangle([0, 0, 4, 7], fill=F('#7f9fd8')), g.rectangle([0, 0, 4, 1], fill=F('#d0e0ff')), g.line([1, 2, 1, 6], fill=F('#c0d4ff'))))
prop('lamp', 13, 17, lambda g: (g.polygon([(3, 0), (9, 0), (12, 7), (0, 7)], fill=F('#a8946c')), g.line([(3, 0), (0, 7)], fill=F('#d4c090')), g.rectangle([5, 8, 7, 14], fill=F('#7a5a80')), g.rectangle([3, 15, 9, 16], fill=F('#7a5a80'))))
prop('book', 11, 5, lambda g: (g.rectangle([0, 0, 10, 4], fill=F('#8a4f66')), g.rectangle([1, 1, 10, 3], fill=F('#c8cce8')), g.line([0, 0, 0, 4], fill=F('#8a4f66'))))
prop('brush', 6, 11, lambda g: (g.rectangle([0, 5, 5, 10], fill=F('#6fa0b0')), g.line([1, 0, 2, 5], fill=F('#d87a92')), g.line([4, 1, 3, 5], fill=F('#8fc0e8')), g.rectangle([0, 5, 5, 5], fill=F('#b8dce4'))))
prop('soap', 5, 10, lambda g: (g.rectangle([0, 3, 4, 9], fill=F('#9a76b8')), g.rectangle([1, 0, 3, 2], fill=F('#d8d0f0')), g.rectangle([1, 5, 3, 7], fill=F('#d8d0f0'))))
prop('plant', 11, 13, lambda g: (g.polygon([(2, 7), (8, 7), (7, 12), (3, 12)], fill=F('#9a6858')), g.line([5, 7, 1, 1], fill=F('#4f9a78'), width=2), g.line([5, 7, 5, 0], fill=F('#66b88c'), width=2), g.line([5, 7, 9, 2], fill=F('#4f9a78'), width=2)))
prop('remote', 9, 3, lambda g: (g.rectangle([0, 0, 8, 2], fill=F('#4a5074')), g.point([(2, 1), (5, 1)], fill=F('#d87a92'))))
prop('frame', 9, 11, lambda g: (g.rectangle([0, 0, 8, 10], fill=F('#a08a5c')), g.rectangle([1, 1, 7, 9], fill=F('#a9b4e0')), g.rectangle([3, 3, 5, 5], fill=F('#7a5a68')), g.rectangle([2, 6, 6, 9], fill=F('#6a5f98'))))
prop('globe', 11, 14, lambda g: (g.ellipse([0, 0, 10, 10], fill=F('#4f7ab8')), g.rectangle([3, 2, 5, 5], fill=F('#62a888')), g.rectangle([6, 6, 8, 7], fill=F('#62a888')), g.rectangle([5, 11, 5, 12], fill=F('#a08a5c')), g.rectangle([2, 13, 8, 13], fill=F('#a08a5c'))))
prop('keys', 11, 5, lambda g: (g.polygon([(0, 0), (10, 0), (8, 4), (2, 4)], fill=F('#7a8ab8')), g.rectangle([3, 0, 4, 1], fill=F('#e0c878'))))
for i in range(2):
    im, g = new(13, 4); [g.polygon([(x, 3), (x + 1 + (x + i) % 2, (x * 7 + i) % 3), (x + 3, 3)], fill=(255, 255, 255, 255)) for x in (0, 4, 8, 10)]; S[f'shard{i}'] = im
patch = ['#b85f7c', '#5f86c4', '#c9a65a', '#5fa08c', '#8a6cb8', '#d8cfe8']
im, g = new(42, 40)
for y in range(5):
    for x in range(6): c = rgb(patch[(x * 2 + y * 3 + x * y) % 6]); g.rectangle([x * 7, y * 8, x * 7 + 6, y * 8 + 7], fill=c + (255,)); g.rectangle([x * 7 + 2, y * 8 + 2, x * 7 + 4, y * 8 + 5], fill=lit(c, .3) + (255,)); g.line([x * 7, y * 8, x * 7 + 6, y * 8], fill=dim(c, .25) + (255,))
S['quilt'] = outline(im, INK)
im, g = new(34, 9); [g.rectangle([x * 6 + 1, 3 - (x % 2), x * 6 + 6, 8], fill=rgb(patch[x]) + (255,)) for x in range(5)]; [g.rectangle([x * 7 + 3, 0, x * 7 + 8, 4], fill=rgb(patch[(x + 3) % 6]) + (255,)) for x in range(4)]; S['quilt_heap'] = outline(im, INK)
im, g = new(13, 8); st, hd = F('#dfe8ff'), F('#ff8f5a'); g.line([0, 1, 8, 4], fill=st, width=1); g.line([0, 5, 8, 3], fill=st, width=1); g.ellipse([7, 0, 11, 3], outline=hd); g.ellipse([7, 4, 11, 7], outline=hd); S['scissors'] = outline(im, INK)
im, g = new(12, 8); g.ellipse([0, 1, 11, 6], fill=(255, 255, 255, 255)); g.ellipse([4, 2, 7, 5], fill=EYE); S['eye'] = im

# the family, before coffee
def person(name, skin, hair, top, style):
    skin, hair, top = F(skin), F(hair), F(top); im, g = new(30, 30); g.ellipse([3, 21, 26, 44], fill=top); g.rectangle([12, 18, 17, 23], fill=mix(skin[:3], (90, 40, 60), .25) + (255,))
    if style == 'mom': g.ellipse([4, 3, 25, 25], fill=hair)
    g.ellipse([7, 5, 22, 21], fill=skin); g.pieslice([6, 2, 23, 18], 180, 360, fill=hair)
    if style == 'dad': [g.line([x, 6, x + s, 0], fill=hair, width=2) for x, s in ((8, -3), (13, 1), (18, 3), (21, 5))]; g.rectangle([9, 17, 20, 19], fill=mix(skin[:3], hair[:3], .35) + (255,))
    if style == 'kid': g.ellipse([1, 5, 8, 13], fill=hair); g.ellipse([21, 5, 28, 13], fill=hair); g.rectangle([9, 8, 14, 10], fill=hair)
    if style == 'mom': g.rectangle([9, 6, 20, 9], fill=hair); g.line([6, 10, 6, 21], fill=hair, width=3); g.line([23, 10, 23, 21], fill=hair, width=3)
    for x in (11, 18): g.rectangle([x, 12, x + 1, 13 if style == 'kid' else 12], fill=EYE)
    if style != 'kid': [g.line([x, 14, x + 2, 14], fill=mix(skin[:3], (110, 60, 90), .35) + (255,)) for x in (10, 17)]
    g.line([13, 17, 16, 17], fill=(120, 50, 60, 255)); S[name] = outline(im, INK)
person('mom', '#d89a78', '#5a3040', '#5f86c4', 'mom'); person('dad', '#e4b08c', '#6a4a3a', '#c9a65a', 'dad'); person('june', '#dea082', '#5a3040', '#d86a86', 'kid')

names = sorted(S, key=lambda n: -S[n].height); x = y = rowh = 0; frames = {}; sheet = Image.new('RGBA', (512, 512))
for n in names:
    s = S[n]
    if x + s.width + 1 > 512: x, y, rowh = 0, y + rowh + 1, 0
    sheet.paste(s, (x, y)); frames[n] = [x, y, s.width, s.height]; x += s.width + 1; rowh = max(rowh, s.height)
sheet.crop((0, 0, 512, y + rowh)).save(OUT / 'sheet.png', optimize=True)
(ROOT / 'src/frames.js').write_text('// Made by tools/art.py\nexport const FRAMES = ' + json.dumps(frames, separators=(',', ':')) + ';\n')
S['june'].resize((128, 128), 0); S['c_sit'].crop((2, 0, 28, 24)).resize((104, 96), 0).save(OUT / 'icon.png')
print(len(frames), 'frames', sheet.size, y + rowh)
