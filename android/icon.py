"""Draws the launcher icon (4x supersampled) into res/mipmap-*."""
import math, random, os
from PIL import Image, ImageDraw, ImageFilter
random.seed(4)
N = 432; K = 4; S = N * K
def mix(a, b, t): return tuple(int(x + (y - x) * t) for x, y in zip(a, b))
im = Image.new('RGB', (S, S)); d = ImageDraw.Draw(im)
sky = [(0, (92, 78, 128)), (.38, (232, 120, 84)), (.62, (255, 196, 96)), (1, (255, 214, 120))]
for y in range(S):
    t = y / S
    for (a, c), (b, e) in zip(sky, sky[1:]):
        if a <= t <= b: d.line([(0, y), (S, y)], fill=mix(c, e, (t - a) / (b - a)))
P = lambda *v: [x * K for x in v]
glow = Image.new('L', (S, S)); ImageDraw.Draw(glow).ellipse(P(112, 146, 292, 326), fill=150)
im.paste((255, 236, 170), mask=glow.filter(ImageFilter.GaussianBlur(26 * K))); d = ImageDraw.Draw(im)
d.ellipse(P(146, 182, 252, 288), fill=(255, 244, 206))
d.polygon(P(0, 292, 110, 280, 260, 288, 432, 278, 432, 432, 0, 432), fill=(108, 132, 58))
d.polygon(P(0, 310, 200, 298, 432, 306, 432, 432, 0, 432), fill=(150, 98, 58))
# banyan
bark = (74, 44, 30)
d.polygon(P(226, 316, 246, 296, 250, 236, 214, 186, 230, 178, 262, 212, 270, 150, 290, 150, 288, 214, 326, 176, 340, 186, 302, 238, 304, 296, 326, 316, 296, 310, 276, 318, 254, 309), fill=bark)
for r, col, dy in ((40, (30, 74, 44), 8), (35, (46, 104, 52), 0), (22, (92, 146, 60), -12)):
    for i in range(20):
        a = i / 20 * 2 * math.pi
        for q in (.95, .5, .15):
            x = 272 + math.cos(a) * 88 * q; y = 134 + math.sin(a) * 46 * q + dy
            if col[0] == 92 and (y > 132 or random.random() < .45): continue
            k = r * (.75 + .35 * random.random()); d.ellipse(P(x - k, y - k * .8, x + k, y + k * .8), fill=col)
for x, l in ((206, 40), (222, 26), (338, 34), (352, 22)): d.line(P(x, 176, x, 180 + l), fill=bark, width=2 * K)
# mud house
d.polygon(P(92, 326, 97, 246, 207, 246, 213, 326), fill=(196, 128, 74))
d.polygon(P(168, 326, 168, 246, 207, 246, 213, 326), fill=(166, 100, 58))
d.rounded_rectangle(P(86, 236, 216, 252), 6 * K, fill=(126, 74, 44))
for x in range(100, 210, 18): d.ellipse(P(x, 254, x + 6, 260), fill=(92, 52, 32))
d.rounded_rectangle(P(118, 272, 148, 326), 4 * K, fill=(38, 92, 104)); d.line(P(133, 274, 133, 326), fill=(24, 60, 70), width=2 * K)
d.rectangle(P(180, 276, 198, 294), fill=(62, 34, 24))
# mustard
for i in range(900):
    y = 330 + (i / 900) * 102; x = random.uniform(-6, 438); k = 3.5 + (y - 330) * .055
    c = random.choice([(250, 204, 46), (240, 180, 30), (255, 222, 86), (104, 134, 44)])
    d.ellipse(P(x - k, y - k, x + k, y + k), fill=c)
# kite
d.line(P(136, 118, 120, 170, 128, 236), fill=(250, 236, 214), width=int(1.6 * K), joint='curve')
d.polygon(P(142, 78, 172, 112, 134, 142, 106, 106), fill=(214, 34, 48)); d.polygon(P(142, 78, 172, 112, 134, 142), fill=(172, 22, 40))
d.polygon(P(134, 142, 126, 162, 144, 158), fill=(246, 196, 48))
here = os.path.dirname(os.path.abspath(__file__))
for name, s in (('mdpi', 108), ('hdpi', 162), ('xhdpi', 216), ('xxhdpi', 324), ('xxxhdpi', 432)):
    p = f'{here}/res/mipmap-{name}'; os.makedirs(p, exist_ok=True); im.resize((s, s), Image.LANCZOS).save(p + '/ic_bg.png')
    # older launchers: the middle of the art with rounded corners
    z = s * 48 // 108; q = im.crop((S * 1 // 6, S * 1 // 6, S * 5 // 6, S * 5 // 6)).resize((z, z), Image.LANCZOS)
    m = Image.new('L', (z * 4, z * 4)); ImageDraw.Draw(m).rounded_rectangle((0, 0, z * 4 - 1, z * 4 - 1), z * .8, fill=255)
    q.putalpha(m.resize((z, z), Image.LANCZOS)); q.save(p + '/ic.png')
im.crop((S // 6, S // 6, S * 5 // 6, S * 5 // 6)).resize((512, 512), Image.LANCZOS).save('/tmp/icon.png')
