/**
 * The site's motion language: ONE set of values every section draws from.
 * Rule of thumb: things that ENTER use `out` (fast start, long soft landing); things that OPEN/WIPE (clip, curtain)
 * use `inOut`; things that LEAVE use `in` and are quicker than they entered; scrubbed motion is always linear ('none').
 */
export const EASE = {
  out: 'expo.out',       // reveals: text, fades, rises
  inOut: 'expo.inOut',   // clip-path windows, curtains, line draws
  soft: 'power2.out',    // small UI settles
  in: 'power2.in',       // exits (shorter than entrances)
  drift: 'sine.inOut',   // ambient loops
  scrub: 'none',         // anything tied to scroll position
} as const;

/** Seconds. */
export const DUR = {
  micro: 0.3,     // hover / press / small UI
  base: 0.6,      // exits, crossfades between UI states
  reveal: 1.1,    // fades + rises
  text: 1.2,      // word/mask reveals
  display: 1.5,   // the two cinematic headlines (hero, closing CTA)
  clip: 1.6,      // clip-path windows
  zoom: 2.2,      // image settle (scale 1.3 -> 1)
} as const;

/** Pixels travelled by an entering element. Smaller than you think: distance is the cheapest way to look cheap. */
export const DIST = { sm: 16, md: 28, lg: 48 } as const;

/** Seconds between siblings. */
export const STAGGER = { words: 0.06, display: 0.1, list: 0.09, cards: 0.12 } as const;

/** Where a trigger fires, as 'element-top viewport-percent'. */
export const START = {
  enter: 'top 85%',    // individual elements
  title: 'top 80%',    // headlines (slightly later so they are seen arriving)
  section: 'top 65%',  // a whole section's opening sequence
} as const;

/** ScrollTrigger scrub: `true` = locked to the scrollbar (crisp, for subtle parallax); numbers add smoothing. */
export const SCRUB = {
  crisp: true,
  smooth: 0.8,   // cinematic timelines (hero, journey, CTA)
  driver: 0.4,   // a scrub that DRIVES something that smooths again downstream (the WebGL cup eases to it)
} as const;
