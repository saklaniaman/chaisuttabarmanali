/**
 * Procedural, seamlessly tiling clay maps drawn on 2D canvases (no image downloads):
 * colour (terracotta, smoke-fired patches, pits), normal (throwing rings + grit) and roughness.
 * 512px on desktop, 256px for the lite quality tier.
 */
function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/** Periodic value noise, 0..1, `cells` lattice cells across the tile (wraps on both axes). */
function tileNoise(size: number, cells: number, seed: number): Float32Array {
  const r = rng(seed); const lat = new Float32Array(cells * cells); for (let i = 0; i < lat.length; i++) lat[i] = r();
  const out = new Float32Array(size * size); const sm = (t: number) => t * t * (3 - 2 * t);
  for (let y = 0; y < size; y++) {
    const fy = (y / size) * cells, iy = Math.floor(fy), ty = sm(fy - iy), y0 = (iy % cells) * cells, y1 = ((iy + 1) % cells) * cells;
    for (let x = 0; x < size; x++) {
      const fx = (x / size) * cells, ix = Math.floor(fx), tx = sm(fx - ix), x0 = ix % cells, x1 = (ix + 1) % cells;
      const a = lat[y0 + x0], b = lat[y0 + x1], c = lat[y1 + x0], d = lat[y1 + x1];
      out[y * size + x] = a + (b - a) * tx + (c - a) * ty + (a - b - c + d) * tx * ty;
    }
  }
  return out;
}
function fbm(size: number, seed: number, base: number, octaves: number): Float32Array {
  const out = new Float32Array(size * size); let amp = 0.5, tot = 0;
  for (let o = 0; o < octaves; o++) { const n = tileNoise(size, base * 2 ** o, seed + o * 17); for (let i = 0; i < out.length; i++) out[i] += n[i] * amp; tot += amp; amp *= 0.5; }
  for (let i = 0; i < out.length; i++) out[i] /= tot;
  return out;
}
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

export interface ClayCanvases { color: HTMLCanvasElement; normal: HTMLCanvasElement; rough: HTMLCanvasElement; }

export function makeClayCanvases(size: number): ClayCanvases {
  const broad = fbm(size, 11, 3, 4), fine = fbm(size, 29, 24, 2), grit = tileNoise(size, size / 2, 53), patches = fbm(size, 71, 2, 3);
  const n = size * size, height = new Float32Array(n), TAU = Math.PI * 2;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = y * size + x;
      const rings = 0.5 + 0.5 * Math.sin((y / size) * TAU * 16 + broad[i] * 5); // potter's throwing lines
      height[i] = 0.4 * broad[i] + 0.22 * fine[i] + 0.2 * rings + 0.18 * grit[i];
    }
  }
  const mk = () => { const c = document.createElement('canvas'); c.width = c.height = size; const ctx = c.getContext('2d')!; return { c, ctx, img: ctx.createImageData(size, size) }; };
  const col = mk(), nor = mk(), rou = mk(), strength = size / 90;
  const H = (x: number, y: number) => height[((y + size) % size) * size + ((x + size) % size)];
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = y * size + x, p = i * 4, h = height[i];
      // normal map
      const dx = (H(x + 1, y) - H(x - 1, y)) * strength, dy = (H(x, y + 1) - H(x, y - 1)) * strength, inv = 1 / Math.hypot(dx, dy, 1);
      nor.img.data[p] = (-dx * inv * 0.5 + 0.5) * 255; nor.img.data[p + 1] = (dy * inv * 0.5 + 0.5) * 255; nor.img.data[p + 2] = (inv * 0.5 + 0.5) * 255; nor.img.data[p + 3] = 255;
      // colour: terracotta lit by height, smoke-fired dark patches, pits and chalky flecks
      const t = clamp01((h - 0.3) * 2.2), smoke = clamp01((patches[i] - 0.55) * 3);
      let r = mix(112, 184, t), g = mix(54, 98, t), b = mix(32, 64, t);
      r = mix(r, 92, smoke * 0.55); g = mix(g, 46, smoke * 0.55); b = mix(b, 32, smoke * 0.55);
      const gr = grit[i]; if (gr > 0.93) { r *= 0.55; g *= 0.55; b *= 0.55; } else if (gr < 0.04) { r = mix(r, 226, 0.5); g = mix(g, 190, 0.5); b = mix(b, 160, 0.5); }
      col.img.data[p] = r; col.img.data[p + 1] = g; col.img.data[p + 2] = b; col.img.data[p + 3] = 255;
      // roughness: matte everywhere, a touch smoother on high points (burnished)
      const rv = clamp01(0.9 + 0.08 * (1 - t) - 0.04 * smoke) * 255;
      rou.img.data[p] = rou.img.data[p + 1] = rou.img.data[p + 2] = rv; rou.img.data[p + 3] = 255;
    }
  }
  col.ctx.putImageData(col.img, 0, 0); nor.ctx.putImageData(nor.img, 0, 0); rou.ctx.putImageData(rou.img, 0, 0);
  return { color: col.c, normal: nor.c, rough: rou.c };
}

/** Dark wooden coaster top: long grain lines over a warm-brown base. */
export function makeWoodCanvas(size: number): HTMLCanvasElement {
  const c = document.createElement('canvas'); c.width = c.height = size; const ctx = c.getContext('2d')!; const r = rng(5);
  const g = ctx.createLinearGradient(0, 0, 0, size); g.addColorStop(0, '#3a2719'); g.addColorStop(1, '#2a1b11'); ctx.fillStyle = g; ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 260; i++) {
    const y = r() * size, a = 0.04 + r() * 0.16; ctx.strokeStyle = r() > 0.5 ? `rgba(0,0,0,${a})` : `rgba(190,130,80,${a * 0.6})`; ctx.lineWidth = 0.6 + r() * 2.4;
    ctx.beginPath(); ctx.moveTo(0, y); ctx.bezierCurveTo(size * 0.3, y + (r() - 0.5) * 14, size * 0.7, y + (r() - 0.5) * 14, size, y + (r() - 0.5) * 6); ctx.stroke();
  }
  return c;
}
