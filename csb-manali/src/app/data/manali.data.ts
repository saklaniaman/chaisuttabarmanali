/**
 * Plates for the Manali journey live in /public/manali (16:9, each panel has a -back plate and,
 * for some, a -front plate that moves faster for depth). Replace with real photographs/illustration
 * of the same ratio and update the paths here. Regenerate placeholders: python3 tools/gen-manali-assets.py
 * Copy is conceptual storytelling, not factual brand history.
 */
export const MANALI_ASSETS = {
  roadBack: 'manali/road-back.svg', roadFront: 'manali/road-front.svg',
  forestBack: 'manali/forest-back.svg', forestFront: 'manali/forest-front.svg',
  mistBack: 'manali/mist-back.svg',
  snowBack: 'manali/snow-back.svg', snowFront: 'manali/snow-front.svg',
  cafeBack: 'manali/cafe-back.svg', cafeFront: 'manali/cafe-front.svg',
  chaiBack: 'manali/chai-back.svg', kulhad: 'hero/kulhad.svg',
  talkBack: 'manali/talk-back.svg', talkFront: 'manali/talk-front.svg',
} as const;
