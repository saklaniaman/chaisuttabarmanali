/**
 * Pure data + maths for the kulhad (no three.js import, so it can be unit-tested and imported
 * by the component without pulling the 3D chunk into the main bundle).
 */
export interface KulhadState {
  rotY: number; rotX: number; scale: number; x: number; y: number;
  camAz: number; camY: number; camZ: number; steam: number; glow: number;
}
export const STATE_KEYS = ['rotY', 'rotX', 'scale', 'x', 'y', 'camAz', 'camY', 'camZ', 'steam', 'glow'] as const;

/** World units. The cup stands on y = 0. */
export const KULHAD = { rimY: 1.62, liquidY: 1.27, lookY: 0.95, baseR: 0.42, wall: 0.058, baseY: 0.02, topY: 1.6, innerFloorY: 0.14 };

export const outerR = (t: number): number => KULHAD.baseR + 0.25 * Math.pow(t, 0.9);
export const innerR = (t: number): number => outerR(t) - KULHAD.wall;

/**
 * Lathe profile as [radius, y] pairs, ordered so face normals point out of the clay:
 * base -> outer wall (up) -> rounded lip -> inner wall (down) -> inner floor.
 */
export function kulhadProfile(steps: number): Array<[number, number]> {
  const { baseY, topY, innerFloorY } = KULHAD;
  const pts: Array<[number, number]> = [[0, 0], [0.36, 0], [0.405, 0.006], [outerR(0), baseY]];
  for (let i = 1; i <= steps; i++) { const t = i / steps; pts.push([outerR(t), baseY + (topY - baseY) * t]); }
  const ro = outerR(1), ri = innerR(1);
  pts.push([ro - 0.004, topY + 0.012], [ro - 0.02, topY + 0.028], [(ro + ri) / 2, topY + 0.034], [ri + 0.02, topY + 0.028], [ri + 0.004, topY + 0.012], [ri, topY]);
  for (let i = steps - 1; i >= 0; i--) { const t = i / steps; pts.push([innerR(t), innerFloorY + (topY - innerFloorY) * t]); }
  pts.push([0.1, 0.1], [0, 0.098]);
  return pts;
}

/** Hand-made imperfection: low-frequency, periodic in theta (so the lathe seam stays closed). */
export function wobble(theta: number, y: number): { k: number; dy: number } {
  const h = Math.min(1, Math.max(0, y / 1.6));
  const k = 1 + h * (0.02 * Math.sin(2 * theta + 0.7) + 0.012 * Math.sin(3 * theta + 2.1 + y * 1.7) + 0.008 * Math.sin(5 * theta + y * 3.0));
  const s = Math.min(1, Math.max(0, (y - 1.45) / 0.15));
  return { k, dy: s * s * 0.014 * Math.sin(2 * theta + 1.3) };
}
