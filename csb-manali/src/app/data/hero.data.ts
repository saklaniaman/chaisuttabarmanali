/**
 * Hero art lives in /public/hero. Each layer is a full-width plate with the SAME aspect (16:9),
 * anchored to the bottom. To use real photography: export transparent AVIF/WebP/PNG plates
 * with matching names, and change the extensions here. No other code needs to change.
 * (Regenerate the placeholder art with: python3 tools/gen-hero-assets.py)
 */
export const HERO_ASSETS = {
  far: 'hero/mountains-far.svg',
  ridge: 'hero/ridge-mid.svg',
  forestMid: 'hero/forest-mid.svg',
  forestNear: 'hero/forest-near.svg',
  kulhad: 'hero/kulhad.svg',
} as const;

export const HERO_COPY = {
  label: 'Mall Road · Manali · 2,050 m',
  lines: ['Chai', 'in the', 'hills.'],
  sub: 'Thand mein chai, pahadon mein adda. Kulhad chai, maska bun and Maggi at the top of the road.',
} as const;
