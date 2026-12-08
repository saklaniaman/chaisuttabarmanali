#!/usr/bin/env python3
"""Generates placeholder cinematic plates for the Manali journey into public/manali/.
Each panel has a `-back` plate (and some a `-front` plate for foreground parallax), all 16:9.
Swap any file for a real photograph/illustration with the same name (update src/app/data/manali.data.ts)."""
import importlib.util, math, pathlib, random
here = pathlib.Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location('hero', here / 'gen-hero-assets.py'); hero = importlib.util.module_from_spec(spec); spec.loader.exec_module(hero)
OUT = here.parent / 'public' / 'manali'; OUT.mkdir(parents=True, exist_ok=True)
W, H = 1600, 900
poly, make_ridge, pine, forest_row = hero.poly, hero.make_ridge, hero.pine, hero.forest_row

def svg(body, defs=''): return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" preserveAspectRatio="xMidYMid slice"><defs>{defs}</defs>{body}</svg>'
def lg(i, stops, x2=0, y2=1): return f'<linearGradient id="{i}" x1="0" y1="0" x2="{x2}" y2="{y2}">' + ''.join(f'<stop offset="{s[0]}" stop-color="{s[1]}" stop-opacity="{s[2] if len(s) > 2 else 1}"/>' for s in stops) + '</linearGradient>'
def rg(i, stops): return f'<radialGradient id="{i}" cx=".5" cy=".5" r=".5">' + ''.join(f'<stop offset="{s[0]}" stop-color="{s[1]}" stop-opacity="{s[2] if len(s) > 2 else 1}"/>' for s in stops) + '</radialGradient>'
X = list(range(-10, W + 11, 6))
def band(f, fill, snow=None, snow_col='#eef4f6', facet='#14212a', fop=.22):
    pts = [(x, f(x)) for x in X]; out = f'<path d="{poly(pts + [(W + 10, H), (-10, H)])}" fill="{fill}"/>'
    if snow:
        low = [(x, y + max(0, snow - y) * (.5 + .3 * abs(math.sin(x * .045)))) for x, y in pts]
        out += f'<path d="{poly(pts + low[::-1])}" fill="{snow_col}" opacity=".92"/>'
        fac = ''
        for i in range(6, len(X) - 6):
            if pts[i][1] < snow - 20 and pts[i][1] == min(p[1] for p in pts[i - 6:i + 7]):
                px, py = pts[i]; L = 700 - py
                fac += f'<path d="M{px:.0f} {py + 14:.0f} Q{px + L * .12:.0f} {py + L * .5:.0f} {px + L * .3:.0f} {py + L:.0f} Q{px + L * .1 + 30:.0f} {py + L * .5:.0f} {px + 24:.0f} {py + 30:.0f}Z"/>'
        out += f'<g fill="{facet}" opacity="{fop}">{fac}</g>'
    return out
def bez(p, t): a, b, c, d = p; u = 1 - t; return (u**3*a[0]+3*u*u*t*b[0]+3*u*t*t*c[0]+t**3*d[0], u**3*a[1]+3*u*u*t*b[1]+3*u*t*t*c[1]+t**3*d[1])
def ribbon(cps, w0, w1, n=70):
    pts = [bez(cps, i / n) for i in range(n + 1)]; L = []; R = []
    for i, (x, y) in enumerate(pts):
        a = pts[max(0, i - 1)]; b = pts[min(n, i + 1)]; dx, dy = b[0] - a[0], b[1] - a[1]; m = math.hypot(dx, dy) or 1
        w = w0 + (w1 - w0) * (i / n) ** .7; L.append((x - dy / m * w, y + dx / m * w)); R.append((x + dy / m * w, y - dx / m * w))
    return poly(L + R[::-1]), pts
def trees(spec_, rnd, fill, tiers=8): return f'<g fill="{fill}">' + ''.join(f'<path d="{pine(x, b, h, w, rnd, tiers)}"/>' for x, b, h, w in spec_) + '</g>'

# ---------- 1 · road ----------
def road_back():
    rnd = random.Random(2); d, pts = ribbon([(800, 1000), (810, 850), (700, 750), (800, 632)], 150, 4)
    return svg(f'''<rect width="{W}" height="{H}" fill="url(#sky)"/><circle cx="930" cy="520" r="470" fill="url(#sun)"/>
{band(make_ridge(3, 590, 400), 'url(#m1)', 430)}<rect y="380" width="{W}" height="300" fill="url(#fog)"/>{band(make_ridge(9, 700, 170, 2.6), 'url(#m2)')}
<path d="M1010 560 L1200 604 L1070 640 L1230 690" stroke="#e3c7a8" stroke-opacity=".5" stroke-width="3" fill="none"/>
{forest_row(5, 665, 60, 110, 22, .24, '#1d332e')}<path d="M0 650 C400 610 1200 620 1600 660 V900 H0Z" fill="url(#ground)"/>
<path d="{d}" fill="url(#road)"/><path d="{poly([(x, y) for x, y in pts])[:-1]}" stroke="#f3e4c9" stroke-opacity=".45" stroke-width="4" fill="none" stroke-dasharray="26 30"/>
<rect y="700" width="{W}" height="200" fill="url(#fog2)"/>''',
        lg('sky', [(0, '#17242c'), (.45, '#566b77'), (.65, '#dba67c'), (1, '#e8c39a')]) + rg('sun', [(0, '#ffd9a0', .9), (1, '#ffd9a0', 0)]) + lg('m1', [(0, '#a9bcc6'), (1, '#4c6070')]) + lg('m2', [(0, '#3d5560'), (1, '#1d2c33')])
        + lg('fog', [(0, '#e8d9c6', 0), (.5, '#e8d9c6', .5), (1, '#e8d9c6', 0)]) + lg('ground', [(0, '#31402f'), (1, '#121912')]) + lg('road', [(0, '#c0a083'), (1, '#2d2622')]) + lg('fog2', [(0, '#0d1210', 0), (1, '#0d1210', .6)]))
def road_front():
    rnd = random.Random(6); flags = ''; cols = ['#2f6fb0', '#f1efe6', '#c0392b', '#3a8a4d', '#e3b341']
    for i in range(34):
        t = i / 33; x, y = bez([(-30, 40), (500, 190), (1100, 190), (1630, 20)], t)
        flags += f'<path d="M{x:.0f} {y:.0f} h30 v34 l-15 -8 l-15 8z" fill="{cols[i % 5]}" opacity=".92" transform="rotate({(t - .5) * 14:.1f} {x:.0f} {y:.0f})"/>'
    t1 = trees([(90, 960, 980, 260), (300, 940, 620, 170), (1500, 960, 900, 240), (1330, 940, 560, 160)], rnd, '#070a09', 9)
    return svg(f'<path d="M-30 40 C500 190 1100 190 1630 20" stroke="#2a2320" stroke-width="3" fill="none"/>{flags}{t1}<path d="M0 900 L0 840 L180 820 L300 860 L420 900Z M1200 900 L1320 850 L1500 836 L1600 860 V900Z" fill="#0a0d0c"/>')

# ---------- 2 · forest ----------
def forest_back():
    rnd = random.Random(14); rays = ''.join(f'<path d="M{a} -20 L{a + 140} -20 L{b + 240} 900 L{b - 80} 900Z" fill="url(#ray)"/>' for a, b in [(900, 520), (1060, 800), (760, 300), (1240, 1000)])
    return svg(f'''<rect width="{W}" height="{H}" fill="url(#bg)"/>{rays}
{forest_row(21, 640, 230, 420, 44, .22, '#2f5246')}<rect y="450" width="{W}" height="300" fill="url(#mist)"/>{forest_row(22, 730, 320, 560, 52, .23, '#1e3a31')}
{forest_row(23, 830, 420, 700, 62, .24, '#11271f')}<rect y="620" width="{W}" height="280" fill="url(#floor)"/>''',
        lg('bg', [(0, '#0e1c19'), (.5, '#223f36'), (1, '#355a4a')]) + lg('ray', [(0, '#ffd9a0', .28), (1, '#ffd9a0', 0)]) + lg('mist', [(0, '#a9c2b8', 0), (.5, '#a9c2b8', .3), (1, '#a9c2b8', 0)]) + lg('floor', [(0, '#0a1411', 0), (1, '#0a1411', .85)]))
def forest_front():
    rnd = random.Random(31); out = ''
    for x, w in [(120, 130), (760, 70), (1390, 150)]:
        out += f'<rect x="{x - w / 2}" y="-20" width="{w}" height="940" fill="url(#bark)"/>'
        for k in range(26):
            bx = x + rnd.uniform(-w * .45, w * .45); out += f'<path d="M{bx:.0f} -20 C{bx + rnd.uniform(-12, 12):.0f} 300 {bx + rnd.uniform(-12, 12):.0f} 600 {bx + rnd.uniform(-6, 6):.0f} 920" stroke="#000" stroke-opacity="{rnd.uniform(.15, .4):.2f}" stroke-width="{rnd.uniform(1, 3):.1f}" fill="none"/>'
    return svg(out, lg('bark', [(0, '#050807'), (.5, '#0d1512'), (1, '#050807')], 1, 0))

# ---------- 3 · mist ----------
def mist_back():
    rnd = random.Random(40); body = f'<rect width="{W}" height="{H}" fill="url(#bg)"/>'
    cols = ['#cdd3d1', '#b2bcba', '#97a5a2', '#7a8c89', '#5a6f6b']
    for i, c in enumerate(cols): body += band(make_ridge(50 + i, 420 + i * 95, 170 - i * 14, 2 + i * .3), c) + f'<rect y="{330 + i * 90}" width="{W}" height="220" fill="url(#m)" />'
    body += trees([(260, 960, 700, 190), (1340, 960, 620, 170)], rnd, '#2f403c', 9)
    return svg(body, lg('bg', [(0, '#aab4b5'), (1, '#e4e6e2')]) + lg('m', [(0, '#e4e6e2', 0), (.5, '#e4e6e2', .65), (1, '#e4e6e2', 0)]))

# ---------- 4 · snow ----------
def snow_back():
    body = f'<rect width="{W}" height="{H}" fill="url(#bg)"/>' + band(make_ridge(61, 600, 500), 'url(#p1)', 480, '#ffffff', '#4a6a85', .28) + f'<rect y="360" width="{W}" height="260" fill="url(#m)"/>' + band(make_ridge(66, 760, 230, 2.8), 'url(#p2)', 640, '#f6fafc', '#4a6a85', .25)
    return svg(body, lg('bg', [(0, '#6f93ad'), (.55, '#c6d9e5'), (1, '#eef4f7')]) + lg('p1', [(0, '#dfe9f0'), (1, '#8ea8bb')]) + lg('p2', [(0, '#b7c9d6'), (1, '#6c869a')]) + lg('m', [(0, '#eef4f7', 0), (.5, '#eef4f7', .55), (1, '#eef4f7', 0)]))
def snow_front():
    rnd = random.Random(70); out = ''
    for x, b, h, w in [(110, 960, 900, 250), (330, 940, 560, 160), (1480, 960, 860, 240), (1280, 940, 520, 150), (760, 930, 260, 80)]:
        p = pine(x, b, h, w, rnd, 8); out += f'<path d="{p}" fill="#183029"/><clipPath id="c{x}"><rect x="{x - w}" y="{b - h}" width="{2 * w}" height="{h * .62}"/></clipPath><path d="{p}" fill="#f6fafc" opacity=".88" clip-path="url(#c{x})"/>'
    out += f'<path d="M0 900 V820 C300 780 500 850 800 810 C1100 770 1300 850 1600 800 V900Z" fill="#f2f7fa"/><path d="M0 900 V860 C400 830 900 880 1600 850 V900Z" fill="#cfdde7"/>'
    return svg(out)

# ---------- 5 · cafe ----------
def cafe_back():
    rnd = random.Random(80); wins = ''.join(f'<rect x="{x}" y="590" width="92" height="84" fill="url(#win)"/><path d="M{x + 46} 590 V674 M{x} 632 H{x + 92}" stroke="#2a1a10" stroke-width="5"/><circle cx="{x + 46}" cy="632" r="110" fill="url(#halo)"/>' for x in (618, 754, 890))
    planks = ''.join(f'<path d="M560 {y} H1040" stroke="#000" stroke-opacity=".3" stroke-width="2"/>' for y in range(540, 770, 22))
    return svg(f'''<rect width="{W}" height="{H}" fill="url(#sky)"/>{band(make_ridge(7, 560, 280), '#27304a', 470, '#5f6e96', '#0b1020', .3)}<rect y="470" width="{W}" height="260" fill="url(#hz)"/>
{trees([(160, 800, 520, 150), (330, 790, 360, 100), (1450, 800, 560, 160), (1280, 790, 380, 105)], rnd, '#0c1320')}
<path d="M0 780 C300 740 600 770 800 760 C1000 750 1300 735 1600 780 V900H0Z" fill="url(#snowg)"/>
<rect x="560" y="520" width="480" height="250" fill="#2a1d16"/>{planks}<rect x="940" y="400" width="44" height="130" fill="#1d130e"/><path d="M930 400 h64 v-14 h-64z" fill="#e6eef3"/>
<path d="M518 530 L800 396 L1082 530 L1082 552 L800 424 L518 552Z" fill="#150e0a"/><path d="M510 526 L800 386 L1090 526 L1090 504 L800 366 L510 504Z" fill="#e6eef3"/>
{wins}<rect x="768" y="670" width="64" height="100" fill="url(#win)"/><circle cx="800" cy="720" r="130" fill="url(#halo)"/>
<g fill="#cbbfb0" opacity=".22" filter="url(#bl)"><circle cx="962" cy="360" r="22"/><circle cx="990" cy="310" r="32"/><circle cx="1030" cy="250" r="44"/><circle cx="1090" cy="190" r="58"/></g>''',
        lg('sky', [(0, '#10182a'), (.4, '#2c3050'), (.62, '#85586a'), (.8, '#e08a5c'), (1, '#f0a76c')]) + lg('hz', [(0, '#e08a5c', 0), (1, '#e08a5c', .35)]) + lg('snowg', [(0, '#cfdbe8'), (1, '#6f7f9b')])
        + rg('win', [(0, '#ffe3a8'), (1, '#e2a04f')]) + rg('halo', [(0, '#ffcf80', .5), (1, '#ffcf80', 0)]) + '<filter id="bl"><feGaussianBlur stdDeviation="14"/></filter>')
def cafe_front():
    rnd = random.Random(88); posts = ''.join(f'<rect x="{x}" y="770" width="16" height="130" fill="#0b0e14"/>' for x in range(-20, 1700, 150)) + '<rect x="-20" y="800" width="1660" height="14" fill="#0b0e14"/><rect x="-20" y="842" width="1660" height="12" fill="#0b0e14"/>'
    bench = '<path d="M1040 840 h300 v16 h-300z M1060 856 v44 M1320 856 v44 M1040 800 h300 v14 h-300z M1052 800 v40 M1328 800 v40" stroke="#0b0e14" stroke-width="12" fill="#0b0e14"/>'
    return svg(trees([(70, 960, 1000, 270), (1540, 960, 1000, 260)], rnd, '#05070b', 9) + f'<path d="M0 900 V860 C400 840 900 880 1600 850 V900Z" fill="#9fb0c6"/>' + posts + bench)

# ---------- 6 · chai ----------
def chai_back():
    rnd = random.Random(90); c = ''
    for i in range(46):
        r = rnd.uniform(18, 120); c += f'<circle cx="{rnd.uniform(0, W):.0f}" cy="{rnd.uniform(0, H):.0f}" r="{r:.0f}" fill="{rnd.choice(["#e2a04f", "#e08a5c", "#b65f3a", "#ffd9a0"])}" opacity="{rnd.uniform(.05, .24):.2f}" filter="url(#bl)"/>'
    return svg(f'<rect width="{W}" height="{H}" fill="url(#bg)"/><circle cx="800" cy="520" r="620" fill="url(#glow)"/>{c}', lg('bg', [(0, '#1a1210'), (1, '#3b2418')]) + rg('glow', [(0, '#e2a04f', .35), (1, '#e2a04f', 0)]) + '<filter id="bl"><feGaussianBlur stdDeviation="12"/></filter>')

# ---------- 7 · conversations ----------
def person(x, y, s, flip, rnd):
    f = -1 if flip else 1; sx = lambda dx: x + f * dx * s
    body = f'<path d="M{sx(-34)} {y} C{sx(-40)} {y - 70 * s} {sx(-26)} {y - 120 * s} {sx(0)} {y - 124 * s} C{sx(26)} {y - 120 * s} {sx(40)} {y - 70 * s} {sx(34)} {y}Z"/>'
    head = f'<circle cx="{sx(0)}" cy="{y - 150 * s}" r="{24 * s}"/><path d="M{sx(-26)} {y - 156 * s} C{sx(-26)} {y - 188 * s} {sx(26)} {y - 188 * s} {sx(26)} {y - 156 * s}Z"/><circle cx="{sx(0)}" cy="{y - 190 * s}" r="{7 * s}"/>'
    arm = f'<path d="M{sx(20)} {y - 100 * s} C{sx(48)} {y - 90 * s} {sx(62)} {y - 112 * s} {sx(70)} {y - 130 * s}" stroke="#120d0b" stroke-width="{16 * s}" fill="none" stroke-linecap="round"/><path d="M{sx(60)} {y - 140 * s} h{f * 22 * s} l{-f * 4 * s} {26 * s} h{-f * 14 * s}z" fill="#8d4a2b"/>'
    return f'<g transform="translate(0,0)"><g fill="#e08a5c" opacity=".45" transform="translate({-f * 3},0)">{body}{head}</g><g fill="#120d0b">{body}{head}</g>{arm}</g>'
def talk_back():
    rnd = random.Random(99); stars = ''.join(f'<circle cx="{rnd.uniform(0, W):.0f}" cy="{rnd.uniform(0, 420):.0f}" r="{rnd.uniform(.6, 1.8):.1f}" fill="#fff" opacity="{rnd.uniform(.3, .9):.2f}"/>' for _ in range(110))
    flame = '<path d="M800 700 C730 660 760 600 790 560 C780 610 830 620 820 560 C870 610 880 660 800 700Z" fill="#e2a04f"/><path d="M800 700 C760 672 780 636 800 610 C800 640 830 640 830 612 C850 650 850 676 800 700Z" fill="#ffd9a0"/><path d="M800 702 C780 686 790 664 800 652 C812 664 818 686 800 702Z" fill="#fff4dd"/>'
    ppl = ''.join(person(x, y, s, fl, rnd) for x, y, s, fl in [(450, 730, 1.15, False), (620, 760, 1.25, False), (990, 760, 1.25, True), (1160, 730, 1.15, True), (1310, 700, 1.0, True)])
    return svg(f'''<rect width="{W}" height="{H}" fill="url(#sky)"/>{stars}{band(make_ridge(5, 560, 240), '#0f141b')}<path d="M0 700 C400 680 1200 680 1600 706 V900H0Z" fill="#0c0f12"/>
<circle cx="800" cy="650" r="620" fill="url(#fire)"/><ellipse cx="800" cy="718" rx="230" ry="34" fill="#e2a04f" opacity=".25" filter="url(#bl)"/>
{ppl}<path d="M740 716 h120 v16 h-120z" fill="#1d130e"/>{flame}''',
        lg('sky', [(0, '#070a10'), (1, '#1a1f2a')]) + rg('fire', [(0, '#e2a04f', .55), (.5, '#b65f3a', .18), (1, '#b65f3a', 0)]) + '<filter id="bl"><feGaussianBlur stdDeviation="16"/></filter>')
def talk_front():
    return svg('<path d="M0 900 V820 L220 800 L380 840 L520 900Z M1100 900 L1260 836 L1440 810 L1600 840 V900Z" fill="#050607"/><rect x="560" y="858" width="260" height="30" rx="14" fill="#0b0908"/><rect x="900" y="866" width="200" height="26" rx="12" fill="#0b0908"/>')

PLATES = {'road-back': road_back, 'road-front': road_front, 'forest-back': forest_back, 'forest-front': forest_front, 'mist-back': mist_back, 'snow-back': snow_back, 'snow-front': snow_front, 'cafe-back': cafe_back, 'cafe-front': cafe_front, 'chai-back': chai_back, 'talk-back': talk_back, 'talk-front': talk_front}
if __name__ == '__main__':
    for k, fn in PLATES.items(): s = fn(); (OUT / f'{k}.svg').write_text(s); print(k, len(s) // 1024, 'KB')
