#!/usr/bin/env python3
"""Generates the placeholder hero art (layered SVG) into public/hero/.
Swap any file for a real photograph/illustration with the same name+aspect (AVIF/WebP/PNG, update src/app/data/hero.data.ts)."""
import math, random, pathlib
OUT = pathlib.Path(__file__).resolve().parent.parent / 'public' / 'hero'
OUT.mkdir(parents=True, exist_ok=True)
W, H = 1600, 900

def make_ridge(seed, base, amp, freq=2.4, octaves=4):
    rnd = random.Random(seed)
    tables = [[rnd.random() for _ in range(256)] for _ in range(octaves)]
    def vn(t, x):
        i = math.floor(x); f = x - i; f = f * f * (3 - 2 * f)
        return t[i % 256] + (t[(i + 1) % 256] - t[i % 256]) * f
    def f(x):
        s = tot = 0; a = 1
        for o in range(octaves):
            n = vn(tables[o], x / W * freq * (2 ** o)); s += (1 - abs(2 * n - 1)) * a; tot += a; a *= .52
        return base - amp * (s / tot) ** 1.7
    return f

def xs(step=5): return [i for i in range(-10, W + 11, step)]
def poly(pts): return 'M' + ' L'.join(f'{x:.1f} {y:.1f}' for x, y in pts) + ' Z'

def range_svg(f, base, snowline, fill_id, shade_op, snow_op, seed):
    X = xs(); Y = [f(x) for x in X]
    mount = poly([(x, y) for x, y in zip(X, Y)] + [(W + 10, H), (-10, H)])
    rnd = random.Random(seed)
    # snow: thickness grows with height above the snow line, ragged lower edge
    top = [(x, y) for x, y in zip(X, Y)]
    low = []
    for x, y in zip(X, Y):
        d = max(0, (snowline - y)) * (.5 + .35 * abs(math.sin(x * .045 + seed)) + .15 * abs(math.sin(x * .17)))
        low.append((x, y + d))
    snow = poly(top + low[::-1])
    # narrow tapered couloir shadows running down the right of each peak
    facets = []
    for i in range(6, len(X) - 6):
        if Y[i] < snowline - 20 and Y[i] == min(Y[i - 6:i + 7]):
            px, py = X[i], Y[i]
            for k, (dx, wd) in enumerate([(.10, 26), (.28, 40), (.50, 30)]):
                L = (base - py) * (1.0 - .12 * k); ex = px + L * (.20 + .22 * k)
                facets.append(f"M{px + dx * 20:.1f} {py + 16 + 28 * k:.1f} Q{(px + ex) / 2 + 12:.1f} {py + L * .55:.1f} {ex:.1f} {py + L:.1f} Q{(px + ex) / 2 + wd:.1f} {py + L * .5:.1f} {px + wd * .5:.1f} {py + 30 + 28 * k:.1f} Z")
    return mount, snow, ''.join(f'<path d="{p}"/>' for p in facets), snow_op, shade_op

def far_svg():
    parts = []
    for idx, (seed, base, amp, snowline, c1, c2, shade, snowop, haze) in enumerate([
        (11, 560, 520, 400, '#a9bcc6', '#566a74', .22, .96, .34),
        (23, 690, 330, 540, '#6c8089', '#2b3b42', .30, .88, .22)]):
        f = make_ridge(seed, base, amp)
        mount, snow, facets, so, sh = range_svg(f, base, snowline, f'g{idx}', shade, snowop, seed)
        parts.append(f'''<clipPath id="c{idx}"><path d="{mount}"/></clipPath>
<linearGradient id="g{idx}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{c1}"/><stop offset="1" stop-color="{c2}"/></linearGradient>
<linearGradient id="h{idx}" x1="0" y1="0" x2="0" y2="1"><stop offset=".45" stop-color="#b9c7cd" stop-opacity="0"/><stop offset="1" stop-color="#b9c7cd" stop-opacity="{haze}"/></linearGradient>
<g><path d="{mount}" fill="url(#g{idx})"/><g clip-path="url(#c{idx})"><path d="{snow}" fill="#eef4f6" opacity="{so}"/><g fill="#14212a" opacity="{sh}">{facets}</g><rect width="{W}" height="{H}" fill="url(#h{idx})"/></g></g>''')
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" preserveAspectRatio="xMidYMax slice"><defs></defs>{"".join(parts)}</svg>'

def ridge_svg():
    f = make_ridge(31, 760, 190, 3.2)
    mount, snow, facets, so, sh = range_svg(f, 760, 650, 'r', .30, .45, 31)
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" preserveAspectRatio="xMidYMax slice"><defs>
<clipPath id="c"><path d="{mount}"/></clipPath>
<linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a4040"/><stop offset="1" stop-color="#101c1d"/></linearGradient></defs>
<path d="{mount}" fill="url(#g)"/><g clip-path="url(#c)"><path d="{snow}" fill="#dbe7ea" opacity="{so}"/><g fill="#050a0c" opacity="{sh}">{facets}</g></g></svg>'''

def pine(x, base, h, w, rnd, tiers=7):
    top = base - h; right = [(x, top)]
    for k in range(tiers):
        y = top + (k + 1) * h * .93 / tiers; hw = w * (.22 + .78 * (k + 1) / tiers) * rnd.uniform(.92, 1.08)
        right += [(x + hw, y), (x + hw * .45, y - h * .05)]
    tw = max(2, w * .07); right += [(x + tw, base), ]
    left = [(2 * x - px + rnd.uniform(-w * .04, w * .04), py) for px, py in right[::-1]]
    return poly(right + [(x - tw, base)] + left[:-1] if False else right + left)

def forest_row(seed, base, hmin, hmax, step, wr, color):
    rnd = random.Random(seed); d = []; x = -20
    while x < W + 20:
        h = rnd.uniform(hmin, hmax); d.append(pine(x, base + 6, h, h * wr, rnd)); x += rnd.uniform(step * .6, step * 1.3)
    return f'<g fill="{color}">' + ''.join(f'<path d="{p}"/>' for p in d) + '</g>'

def forest_mid_svg():
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" preserveAspectRatio="xMidYMax slice"><defs>
<linearGradient id="f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bcd0cc" stop-opacity=".22"/><stop offset=".5" stop-color="#bcd0cc" stop-opacity="0"/></linearGradient></defs>
{forest_row(5, 790, 90, 170, 26, .24, '#1b302b')}{forest_row(9, 820, 120, 230, 34, .25, '#112420')}
<rect y="810" width="{W}" height="90" fill="#0e1d1a"/><rect y="560" width="{W}" height="300" fill="url(#f)"/></svg>'''

def forest_near_svg():
    rnd = random.Random(77); d = []
    for i in range(7): d.append(pine(rnd.uniform(10, 330), 930, rnd.uniform(520, 800), rnd.uniform(120, 190), rnd, 9))
    for i in range(5): d.append(pine(rnd.uniform(1330, 1590), 930, rnd.uniform(380, 600), rnd.uniform(100, 160), rnd, 8))
    low = []; x = 330
    while x < 1330: low.append(pine(x, 930, rnd.uniform(110, 210), rnd.uniform(40, 70), rnd, 6)); x += rnd.uniform(40, 90)
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" preserveAspectRatio="xMidYMax slice"><defs>
<linearGradient id="n" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#050706"/><stop offset=".5" stop-color="#0a0d0c"/><stop offset="1" stop-color="#090c0b"/></linearGradient></defs>
<g fill="url(#n)">{''.join(f'<path d="{p}"/>' for p in d + low)}</g><rect y="850" width="{W}" height="60" fill="#050706"/></svg>'''

def kulhad_svg():
    body = 'M160 262 C168 420 205 560 238 648 L462 648 C495 560 532 420 540 262 Z'
    rings = ''.join(f'<path d="M{160 + (y - 262) * .17:.1f} {y} Q350 {y + 26} {540 - (y - 262) * .17:.1f} {y}" fill="none" stroke="#5a2b16" stroke-opacity=".22" stroke-width="2.2"/>' for y in range(310, 640, 38))
    rnd = random.Random(4)
    wood = ''.join(f'<path d="M0 {y} C200 {y + rnd.uniform(-4, 4)} 500 {y + rnd.uniform(-4, 4)} 700 {y}" stroke="#000" stroke-opacity="{rnd.uniform(.12, .3):.2f}" stroke-width="{rnd.uniform(1, 2.5):.1f}" fill="none"/>' for y in range(668, 800, 11))
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 700 800"><defs>
<linearGradient id="clay" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e2825a"/><stop offset=".28" stop-color="#c0653d"/><stop offset=".7" stop-color="#8d4a2b"/><stop offset="1" stop-color="#4f2b1b"/></linearGradient>
<linearGradient id="vshade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".18"/><stop offset=".4" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#1a0b05" stop-opacity=".45"/></linearGradient>
<linearGradient id="wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a3424"/><stop offset="1" stop-color="#1b120d"/></linearGradient>
<radialGradient id="chai" cx=".45" cy=".4" r=".7"><stop offset="0" stop-color="#e9b26a"/><stop offset=".6" stop-color="#b9732f"/><stop offset="1" stop-color="#6e3b18"/></radialGradient>
<radialGradient id="glow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#e2a04f" stop-opacity=".45"/><stop offset="1" stop-color="#e2a04f" stop-opacity="0"/></radialGradient>
<filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="3"/><feColorMatrix values="0 0 0 0 .25  0 0 0 0 .1  0 0 0 0 .05  0 0 0 1.6 -.55"/></filter>
<filter id="soft"><feGaussianBlur stdDeviation="14"/></filter>
<clipPath id="body"><path d="{body}"/></clipPath></defs>
<ellipse cx="350" cy="640" rx="330" ry="120" fill="url(#glow)"/>
<rect y="640" width="700" height="170" fill="url(#wood)"/>{wood}<rect y="640" width="700" height="3" fill="#e2a04f" opacity=".25"/>
<ellipse cx="372" cy="654" rx="200" ry="22" fill="#000" opacity=".55" filter="url(#soft)"/>
<path d="{body}" fill="url(#clay)"/><g clip-path="url(#body)">{rings}<rect x="140" y="250" width="420" height="410" filter="url(#grain)" opacity=".8"/><rect x="140" y="250" width="420" height="410" fill="url(#vshade)"/>
<path d="M170 270 C180 420 212 556 244 646" stroke="#ffd0a8" stroke-opacity=".45" stroke-width="7" fill="none" stroke-linecap="round"/></g>
<ellipse cx="350" cy="648" rx="112" ry="22" fill="#5a2f1b"/>
<ellipse cx="350" cy="262" rx="190" ry="38" fill="#c9693f"/><ellipse cx="350" cy="262" rx="190" ry="38" fill="none" stroke="#f2a67a" stroke-opacity=".55" stroke-width="3"/>
<ellipse cx="350" cy="264" rx="176" ry="31" fill="#2a150b"/><ellipse cx="350" cy="268" rx="166" ry="26" fill="url(#chai)"/>
<ellipse cx="322" cy="264" rx="70" ry="8" fill="#fff3da" opacity=".28"/><ellipse cx="400" cy="272" rx="40" ry="5" fill="#fff3da" opacity=".18"/></svg>'''

if __name__ == '__main__':
  for name, svg in [('mountains-far', far_svg()), ('ridge-mid', ridge_svg()), ('forest-mid', forest_mid_svg()), ('forest-near', forest_near_svg()), ('kulhad', kulhad_svg())]:
      (OUT / f'{name}.svg').write_text(svg); print(name, len(svg) // 1024, 'KB')
