#!/usr/bin/env python3
"""Generates placeholder 'photographs' for the story section into public/story/.
plate-road.svg (4:5 portrait) and plate-cup.svg (1:1). Replace with real photos of the same ratio
(AVIF/WebP/JPG) and update src/app/data/story.data.ts."""
import importlib.util, pathlib, random
here = pathlib.Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location('hero', here / 'gen-hero-assets.py'); hero = importlib.util.module_from_spec(spec); spec.loader.exec_module(hero)
OUT = here.parent / 'public' / 'story'; OUT.mkdir(parents=True, exist_ok=True)
W, H = 1600, 2000

def road():
    rnd = random.Random(12)
    far = hero.make_ridge(41, 1180, 560, 2.2); mid = hero.make_ridge(52, 1260, 300, 2.8)
    X = list(range(-10, W + 11, 6))
    def band(f, fill, snow=None):
        pts = [(x, f(x)) for x in X]; d = hero.poly(pts + [(W + 10, H), (-10, H)])
        out = f'<path d="{d}" fill="{fill}"/>'
        if snow:
            top = pts; low = [(x, y + max(0, snow - y) * .5) for x, y in pts]
            out += f'<path d="{hero.poly(top + low[::-1])}" fill="#eef4f6" opacity=".9"/>'
        return out
    # winding road (centre curve + width that grows toward the viewer)
    L = 'M560 2000 C640 1760 1000 1700 900 1500 C830 1370 880 1300 810 1210'
    R = 'L790 1210 C850 1300 800 1370 870 1500 C960 1700 560 1760 480 2000 Z'
    road_d = 'M470 2000 C540 1760 900 1700 800 1500 C730 1370 780 1300 800 1205 L820 1205 C830 1300 880 1370 960 1500 C1060 1700 700 1760 700 2000 Z'
    trees = ''
    for x, b, h, w in [(60, 2100, 1350, 300), (300, 1950, 900, 210), (470, 1620, 470, 120), (560, 1470, 300, 80), (1540, 2100, 1250, 290), (1300, 1900, 860, 200), (1130, 1640, 430, 110), (1010, 1480, 280, 70)]:
        trees += f'<path d="{hero.pine(x, b, h, w, rnd, 9)}"/>'
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" preserveAspectRatio="xMidYMid slice"><defs>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c2a33"/><stop offset=".42" stop-color="#5a6e79"/><stop offset=".6" stop-color="#d9a57c"/><stop offset="1" stop-color="#e9c096"/></linearGradient>
<linearGradient id="mt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fa4b0"/><stop offset="1" stop-color="#46596a"/></linearGradient>
<linearGradient id="mt2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3f5560"/><stop offset="1" stop-color="#1d2c33"/></linearGradient>
<linearGradient id="rd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c9a283" stop-opacity=".9"/><stop offset="1" stop-color="#2b2420"/></linearGradient>
<linearGradient id="fog" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8d9c6" stop-opacity="0"/><stop offset=".5" stop-color="#e8d9c6" stop-opacity=".55"/><stop offset="1" stop-color="#e8d9c6" stop-opacity="0"/></linearGradient>
<radialGradient id="sun" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffd9a0" stop-opacity=".9"/><stop offset="1" stop-color="#ffd9a0" stop-opacity="0"/></radialGradient></defs>
<rect width="{W}" height="{H}" fill="url(#sky)"/><circle cx="820" cy="1080" r="520" fill="url(#sun)"/>
{band(far, 'url(#mt)', 900)}<rect y="1000" width="{W}" height="400" fill="url(#fog)"/>{band(mid, 'url(#mt2)')}
<rect y="1150" width="{W}" height="360" fill="url(#fog)" opacity=".8"/>
<path d="{road_d}" fill="url(#rd)"/><path d="M810 1210 C790 1300 840 1370 880 1500 C960 1700 640 1760 600 2000" stroke="#f3e4c9" stroke-opacity=".35" stroke-width="6" fill="none" stroke-dasharray="46 40"/>
<g fill="#0b0f0e">{trees}</g><rect width="{W}" height="{H}" fill="none"/></svg>'''

def cup():
    s = (here.parent / 'public' / 'hero' / 'kulhad.svg').read_text()
    s = s.replace('viewBox="0 0 700 800"', 'viewBox="110 150 480 480" preserveAspectRatio="xMidYMid slice"')
    bg = '<defs><radialGradient id="pbg" cx=".5" cy=".45" r=".8"><stop offset="0" stop-color="#8a5a3a"/><stop offset=".6" stop-color="#3a2a22"/><stop offset="1" stop-color="#17120f"/></radialGradient></defs><rect x="0" y="0" width="700" height="800" fill="url(#pbg)"/>'
    return s.replace('<defs>', bg + '<defs>', 1) if False else s.replace('preserveAspectRatio="xMidYMid slice">', 'preserveAspectRatio="xMidYMid slice">' + bg, 1)

(OUT / 'plate-road.svg').write_text(road()); (OUT / 'plate-cup.svg').write_text(cup())
print('story plates written')
