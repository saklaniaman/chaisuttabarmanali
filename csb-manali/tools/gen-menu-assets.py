#!/usr/bin/env python3
"""Generates illustrated placeholder 'product shots' for the menu into public/menu/ (one per menu group).
Swap any file for a real photograph (same name or update src/app/data/menu.data.ts). Shapes: tall 4:5, square 1:1, wide 4:3."""
import math, pathlib, random
OUT = pathlib.Path(__file__).resolve().parent.parent / 'public' / 'menu'; OUT.mkdir(parents=True, exist_ok=True)
SIZES = {'tall': (800, 1000), 'square': (900, 900), 'wide': (1000, 750)}
_n = [0]
def uid(): _n[0] += 1; return f'u{_n[0]}'
STEAM_P = 'M58 300 C18 262 98 226 58 184 C18 142 96 104 60 58 C46 36 64 16 66 4 C74 22 62 40 76 62 C108 104 36 146 78 186 C112 226 38 262 74 300 Z'
DEFS = ('<linearGradient id="clay" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e2825a"/><stop offset=".3" stop-color="#c0653d"/><stop offset=".72" stop-color="#8d4a2b"/><stop offset="1" stop-color="#4f2b1b"/></linearGradient>'
 '<linearGradient id="steamg" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#fff3de" stop-opacity="0"/><stop offset=".2" stop-color="#fff3de" stop-opacity=".7"/><stop offset="1" stop-color="#fff3de" stop-opacity="0"/></linearGradient>'
 '<linearGradient id="gloss" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".0"/><stop offset=".25" stop-color="#fff" stop-opacity=".35"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/></linearGradient>'
 '<linearGradient id="crust" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9b873"/><stop offset="1" stop-color="#b9782f"/></linearGradient>'
 '<linearGradient id="wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a3c28"/><stop offset="1" stop-color="#2a1a10"/></linearGradient>'
 '<filter id="bl"><feGaussianBlur stdDeviation="9"/></filter><filter id="bl2"><feGaussianBlur stdDeviation="22"/></filter>'
 f'<path id="sw" d="{STEAM_P}"/>')
def plate(shape, body, glow='#e2a04f', tone='#2a1a12'):
    w, h = SIZES[shape]
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" preserveAspectRatio="xMidYMid slice"><defs>{DEFS}'
            f'<radialGradient id="bg" cx=".5" cy=".6" r=".75"><stop offset="0" stop-color="{tone}"/><stop offset="1" stop-color="#120c09"/></radialGradient>'
            f'<radialGradient id="gl" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="{glow}" stop-opacity=".5"/><stop offset="1" stop-color="{glow}" stop-opacity="0"/></radialGradient></defs>'
            f'<rect width="{w}" height="{h}" fill="url(#bg)"/><circle cx="{w/2}" cy="{h*.56}" r="{w*.52}" fill="url(#gl)"/>{body}</svg>')
def steam(cx, y, s, n=3, spread=.16, w=None):
    out = ''
    for i in range(n):
        off = (i - (n - 1) / 2) * spread * s * 120
        out += f'<use href="#sw" fill="url(#steamg)" transform="translate({cx + off - 60 * s:.0f},{y - 300 * s:.0f}) scale({s})" filter="url(#bl)" opacity="{.8 - .15 * i:.2f}"/>'
    return out
def shadow(cx, y, rx): return f'<ellipse cx="{cx}" cy="{y}" rx="{rx}" ry="{rx * .12}" fill="#000" opacity=".55" filter="url(#bl)"/>'
def kulhad(cx, base, h, l1='#e9b26a', l2='#7a3f1a'):
    tw, bw = h * .8, h * .5; ty = base - h; a, b = cx - tw / 2, cx + tw / 2; c, d = cx - bw / 2, cx + bw / 2; k = uid()
    body = f'M{a:.0f} {ty:.0f} C{a + h*.02:.0f} {ty + h*.42:.0f} {c - h*.1:.0f} {base - h*.22:.0f} {c:.0f} {base:.0f} L{d:.0f} {base:.0f} C{d + h*.1:.0f} {base - h*.22:.0f} {b - h*.02:.0f} {ty + h*.42:.0f} {b:.0f} {ty:.0f}Z'
    rings = ''.join(f'<path d="M{a + (y-ty)*.12:.0f} {y:.0f} Q{cx} {y + h*.05:.0f} {b - (y-ty)*.12:.0f} {y:.0f}" fill="none" stroke="#5a2b16" stroke-opacity=".22" stroke-width="3"/>' for y in [ty + h * f for f in (.22, .4, .58, .76)])
    ry = tw * .1
    return (f'<clipPath id="{k}"><path d="{body}"/></clipPath>{shadow(cx + 12, base + 6, tw * .7)}<path d="{body}" fill="url(#clay)"/><g clip-path="url(#{k})">{rings}'
            f'<rect x="{a:.0f}" y="{ty:.0f}" width="{tw:.0f}" height="{h:.0f}" fill="url(#gloss)"/><path d="M{a + 14:.0f} {ty + 20:.0f} C{a + 24:.0f} {ty + h*.5:.0f} {c + 14:.0f} {base - h*.2:.0f} {c + 18:.0f} {base - 10:.0f}" stroke="#ffd0a8" stroke-opacity=".4" stroke-width="8" fill="none" stroke-linecap="round"/></g>'
            f'<ellipse cx="{cx}" cy="{base}" rx="{bw/2:.0f}" ry="{bw*.08:.0f}" fill="#5a2f1b"/><ellipse cx="{cx}" cy="{ty:.0f}" rx="{tw/2:.0f}" ry="{ry:.0f}" fill="#c9693f"/>'
            f'<ellipse cx="{cx}" cy="{ty + 4:.0f}" rx="{tw/2*.93:.0f}" ry="{ry*.85:.0f}" fill="#2a150b"/><ellipse cx="{cx}" cy="{ty + 8:.0f}" rx="{tw/2*.88:.0f}" ry="{ry*.72:.0f}" fill="{l1}"/>'
            f'<ellipse cx="{cx - tw*.1:.0f}" cy="{ty + 6:.0f}" rx="{tw*.22:.0f}" ry="{ry*.22:.0f}" fill="#fff3da" opacity=".3"/>')
def glass(cx, base, h, tw, bw, layers, straw='#e2a04f', ice=6, extra='', seed=1):
    rnd = random.Random(seed); ty = base - h; k = uid(); a, b, c, d = cx - tw / 2, cx + tw / 2, cx - bw / 2, cx + bw / 2
    path = f'M{a:.0f} {ty:.0f} L{b:.0f} {ty:.0f} L{d:.0f} {base:.0f} Q{cx} {base + 14:.0f} {c:.0f} {base:.0f}Z'
    liq = ''.join(f'<rect x="{a - 5:.0f}" y="{ty + h * y0:.0f}" width="{tw + 10:.0f}" height="{h * (y1 - y0) + 2:.0f}" fill="{col}"/>' for y0, y1, col in layers)
    cubes = ''.join(f'<rect x="{cx + rnd.uniform(-bw*.4, tw*.28):.0f}" y="{ty + h*rnd.uniform(.12, .7):.0f}" width="{rnd.uniform(46, 70):.0f}" height="{rnd.uniform(46, 70):.0f}" rx="9" fill="#fff" opacity=".2" transform="rotate({rnd.uniform(-25, 25):.0f} {cx} {ty + h*.4:.0f})"/>' for _ in range(ice))
    sx1, sy1, sx2, sy2 = cx + tw * .18, ty - h * .16, cx - bw * .12, base - h * .16
    return (shadow(cx + 14, base + 14, tw * .7) + f'<clipPath id="{k}"><path d="{path}"/></clipPath><g clip-path="url(#{k})">{liq}{cubes}<rect x="{a:.0f}" y="{ty:.0f}" width="{tw:.0f}" height="{h:.0f}" fill="url(#gloss)"/></g>'
            f'<line x1="{sx1:.0f}" y1="{sy1:.0f}" x2="{sx2:.0f}" y2="{sy2:.0f}" stroke="{straw}" stroke-width="16" stroke-linecap="round"/>'
            f'<path d="{path}" fill="#fff" fill-opacity=".05" stroke="#fff" stroke-opacity=".4" stroke-width="4"/>{extra}')
def lemon(x, y, r): return f'<circle cx="{x}" cy="{y}" r="{r}" fill="#f1d24a"/><circle cx="{x}" cy="{y}" r="{r*.86}" fill="#f9ec9a"/>' + ''.join(f'<line x1="{x}" y1="{y}" x2="{x + r*.82*math.cos(i*math.pi/4):.0f}" y2="{y + r*.82*math.sin(i*math.pi/4):.0f}" stroke="#f1d24a" stroke-width="3"/>' for i in range(8))
def mint(x, y, s=1): return ''.join(f'<ellipse cx="{x + dx*s}" cy="{y + dy*s}" rx="{26*s}" ry="{14*s}" fill="#3f9a5a" transform="rotate({rot} {x + dx*s} {y + dy*s})"/>' for dx, dy, rot in [(-24, 0, -30), (20, -8, 25), (0, -26, 80)])
def bowl(cx, cy, r, color='#241a15'):
    return shadow(cx + 10, cy + r * .42, r * .95) + f'<path d="M{cx - r} {cy} Q{cx - r*.9} {cy + r*.62} {cx} {cy + r*.66} Q{cx + r*.9} {cy + r*.62} {cx + r} {cy}Z" fill="{color}"/><ellipse cx="{cx}" cy="{cy}" rx="{r}" ry="{r*.28}" fill="#3a2a22"/>'

P = {}
# --- chai & milk (kulhad) ---
P['chai'] = ('tall', kulhad(400, 800, 520) + steam(400, 300, 1.15), '#e2a04f', '#3a2218')
P['milk'] = ('square', kulhad(450, 760, 430, '#f4e6cf', '#d8c3a0') + steam(450, 330, .9), '#f0d9b0', '#2f2018')
# --- coffee ---
cup = lambda cx, base, h: (shadow(cx + 12, base + 8, h * .4) + f'<path d="M{cx - h*.34} {base - h} L{cx + h*.34} {base - h} L{cx + h*.24} {base} L{cx - h*.24} {base}Z" fill="#ecd9bd"/><path d="M{cx - h*.31} {base - h*.68} L{cx + h*.31} {base - h*.68} L{cx + h*.26} {base - h*.3} L{cx - h*.26} {base - h*.3}Z" fill="#b65f3a"/>'
    f'<rect x="{cx - h*.38}" y="{base - h*1.12}" width="{h*.76}" height="{h*.14}" rx="{h*.05}" fill="#241a15"/><rect x="{cx - h*.34}" y="{base - h*1.19}" width="{h*.68}" height="{h*.1}" rx="{h*.05}" fill="#3a2a22"/><rect x="{cx - h*.34}" y="{base - h}" width="{h*.2}" height="{h}" fill="url(#gloss)"/>')
beans = ''.join(f'<ellipse cx="{x}" cy="{y}" rx="22" ry="14" fill="#2b1a10" transform="rotate({r} {x} {y})"/><path d="M{x-18} {y} Q{x} {y-6} {x+18} {y}" stroke="#7a5233" stroke-width="3" fill="none" transform="rotate({r} {x} {y})"/>' for x, y, r in [(120, 840, 20), (200, 880, -30), (700, 860, 40), (610, 900, -15)])
P['hot-coffee'] = ('tall', cup(400, 820, 600) + steam(400, 190, 1.0) + beans, '#e2a04f', '#33211a')
P['cold-coffee'] = ('tall', glass(400, 840, 640, 330, 250, [(0.0, 0.22, '#f5ead6'), (0.22, 0.55, '#a9714a'), (0.55, 1.0, '#4a2a1a')], '#e8d9c0', 7, '<ellipse cx="400" cy="205" rx="120" ry="50" fill="#fffaf0"/><ellipse cx="400" cy="170" rx="80" ry="40" fill="#fffaf0"/><path d="M330 190 Q400 130 470 190" stroke="#c78a52" stroke-width="10" fill="none" opacity=".7"/>', 2), '#c78a52', '#33211a')
# --- coolers ---
P['milk-shake'] = ('tall', glass(400, 840, 640, 340, 250, [(0, .16, '#fff4f1'), (.16, 1, '#e9a3a9')], '#fff', 5, '<ellipse cx="400" cy="205" rx="130" ry="56" fill="#fff6f2"/><circle cx="400" cy="150" r="30" fill="#c0392b"/><circle cx="335" cy="205" r="9" fill="#5a3322"/><circle cx="470" cy="210" r="8" fill="#5a3322"/><circle cx="410" cy="226" r="9" fill="#5a3322"/>', 3), '#f0a0a8', '#37222a')
P['ice-crusher'] = ('square', glass(450, 800, 600, 340, 230, [(0, .12, '#ffd6e4'), (.12, .55, '#c0398b'), (.55, 1, '#6d2a9a')], '#ffffff', 9, '<ellipse cx="450" cy="215" rx="150" ry="50" fill="#f6c6dc"/>', 4), '#c0398b', '#2a1632')
P['ice-tea'] = ('tall', glass(400, 840, 640, 330, 250, [(0, 1, '#c9772c')], '#e8d9c0', 8, lemon(560, 200, 62) + mint(330, 180, 1.2), 5), '#e08a3c', '#33200f')
P['lemonade'] = ('tall', glass(400, 840, 640, 330, 250, [(0, 1, '#f3df72')], '#fff', 8, lemon(540, 200, 66) + mint(320, 175, 1.2) + lemon(300, 520, 48), 6), '#f1d24a', '#33300f')
P['coolers'] = ('square', glass(450, 800, 600, 330, 240, [(0, .5, '#7dd3c0'), (.5, 1, '#2f7fd0')], '#fff', 8, mint(350, 205, 1.3) + '<circle cx="540" cy="205" r="48" fill="#8bd04a"/><circle cx="540" cy="205" r="38" fill="#c8ec8a"/>', 7), '#2f9fd0', '#112733')
# --- snacks ---
bun = lambda cx, cy, r: (f'<ellipse cx="{cx}" cy="{cy}" rx="{r}" ry="{r*.78}" fill="url(#crust)"/><path d="M{cx - r*.7} {cy - r*.08} Q{cx} {cy - r*.3} {cx + r*.7} {cy - r*.08}" stroke="#7a4a1a" stroke-width="6" fill="none"/>'
    f'<rect x="{cx - r*.5}" y="{cy - r*.2}" width="{r}" height="{r*.22}" rx="10" fill="#f4dc7a"/><ellipse cx="{cx - r*.3}" cy="{cy - r*.35}" rx="{r*.3}" ry="{r*.12}" fill="#fff" opacity=".25"/>')
P['bites'] = ('wide', '<rect x="60" y="560" width="880" height="190" rx="14" fill="url(#wood)"/>' + shadow(330, 640, 230) + bun(330, 470, 230) + bun(680, 520, 170) + '<circle cx="520" cy="650" r="14" fill="#7d9b3a"/><circle cx="600" cy="670" r="12" fill="#e2a04f"/>', '#e2a04f', '#3a2412')
def fry(x, y, hh, rot): return f'<rect x="{x}" y="{y}" width="26" height="{hh}" rx="6" fill="#e8b24a" transform="rotate({rot} {x + 13} {y + hh})"/><rect x="{x + 4}" y="{y}" width="8" height="{hh}" rx="4" fill="#fbd98a" opacity=".6" transform="rotate({rot} {x + 13} {y + hh})"/>'
rnd = random.Random(8); fries = ''.join(fry(300 + i * 22, 250 + rnd.randint(0, 90), rnd.randint(300, 400), rnd.randint(-22, 22)) for i in range(11))
P['fries'] = ('square', shadow(450, 800, 250) + fries + '<path d="M290 520 L610 520 L575 800 L325 800Z" fill="#d9bf92"/><path d="M300 600 L600 600 L592 650 L308 650Z" fill="#b65f3a"/><path d="M290 520 L610 520 L606 548 L294 548Z" fill="#e6d0a6"/>' + ''.join(f'<circle cx="{rnd.randint(330, 580)}" cy="{rnd.randint(300, 500)}" r="5" fill="#c0392b"/>' for _ in range(16)), '#e2a04f', '#3a2412')
# --- food ---
def slab(cx, cy, w, rot): return (f'<g transform="rotate({rot} {cx} {cy})"><rect x="{cx - w/2}" y="{cy - 110}" width="{w}" height="40" rx="14" fill="#d79a52"/><rect x="{cx - w/2 + 6}" y="{cy - 70}" width="{w - 12}" height="22" fill="#f1d24a"/><rect x="{cx - w/2 + 4}" y="{cy - 48}" width="{w - 8}" height="20" rx="8" fill="#3f9a5a"/><rect x="{cx - w/2 + 8}" y="{cy - 28}" width="{w - 16}" height="22" rx="8" fill="#c0392b"/><rect x="{cx - w/2}" y="{cy - 6}" width="{w}" height="40" rx="14" fill="#d79a52"/></g>')
P['sandwich'] = ('wide', '<rect x="80" y="560" width="840" height="170" rx="14" fill="url(#wood)"/>' + shadow(500, 640, 360) + '<polygon points="180,540 520,230 820,540" fill="url(#crust)"/>' + ''.join(f'<line x1="{300 + i*70}" y1="{440 + i*18}" x2="{420 + i*70}" y2="{540}" stroke="#7a4a1a" stroke-width="10" opacity=".55"/>' for i in range(4)) + slab(340, 640, 300, -3) + slab(660, 650, 270, 4), '#e2a04f', '#3a2412')
swirl = ''.join(f'<path d="M{500 + 150*math.cos(t/9 + i):.0f} {430 + 70*math.sin(t/9 + i):.0f}" />' for i in range(0) for t in range(0))
sw = ''.join(f'<ellipse cx="500" cy="{470 - i*16}" rx="{210 - i*34}" ry="{70 - i*9}" fill="none" stroke="{"#c43d2f" if i % 2 == 0 else "#f0d8a0"}" stroke-width="26" opacity=".95"/>' for i in range(5))
P['pasta'] = ('wide', bowl(500, 450, 330) + sw + '<ellipse cx="500" cy="395" rx="60" ry="20" fill="#c43d2f"/>' + mint(500, 380, 1.4) + ''.join(f'<circle cx="{random.Random(i).randint(420, 600)}" cy="{random.Random(i + 5).randint(350, 420)}" r="5" fill="#f4e6cf"/>' for i in range(14)), '#c43d2f', '#35170f')
wrap = lambda cx, cy, rot: (f'<g transform="rotate({rot} {cx} {cy})"><rect x="{cx - 250}" y="{cy - 90}" width="500" height="180" rx="80" fill="#e8d1a3"/><rect x="{cx - 250}" y="{cy - 90}" width="500" height="180" rx="80" fill="url(#gloss)"/>'
    + ''.join(f'<line x1="{cx - 190 + i*80}" y1="{cy - 80}" x2="{cx - 150 + i*80}" y2="{cy + 80}" stroke="#7a4a1a" stroke-width="9" opacity=".4"/>' for i in range(5))
    + f'<ellipse cx="{cx + 250}" cy="{cy}" rx="46" ry="90" fill="#6f9b3a"/><ellipse cx="{cx + 250}" cy="{cy}" rx="30" ry="62" fill="#f1d24a"/><circle cx="{cx + 252}" cy="{cy - 12}" r="16" fill="#c0392b"/><circle cx="{cx + 248}" cy="{cy + 24}" r="12" fill="#f4e6cf"/></g>')
P['wraps'] = ('wide', '<rect x="60" y="590" width="880" height="160" rx="14" fill="url(#wood)"/>' + shadow(500, 690, 380) + wrap(430, 420, -6) + wrap(520, 580, 4), '#e2a04f', '#3a2412')
nd = ''.join(f'<path d="M{330 + i*12} {400 - (i%3)*14} q40 -70 80 0 t80 0 t80 0 t80 0" fill="none" stroke="#e8c25a" stroke-width="14" stroke-linecap="round" opacity=".95" transform="translate({(i%2)*20 - 10} {i*10})"/>' for i in range(9))
P['maggi'] = ('wide', bowl(500, 440, 330) + nd + ''.join(f'<ellipse cx="{random.Random(i).randint(360, 640)}" cy="{random.Random(i + 9).randint(380, 470)}" rx="9" ry="5" fill="#6f9b3a"/>' for i in range(14)) + steam(500, 300, 1.1) , '#e8c25a', '#352a0f')

if __name__ == '__main__':
    for name, (shape, body, glow, tone) in P.items():
        s = plate(shape, body, glow, tone); (OUT / f'{name}.svg').write_text(s); print(name, shape, len(s) // 1024, 'KB')
