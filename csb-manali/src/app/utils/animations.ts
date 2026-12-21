import { gsap } from 'gsap';
import type { GsapScope } from '../core/motion/gsap-scope';
import { DIST, DUR, EASE, SCRUB, START, STAGGER } from '../core/motion/motion.tokens';

/** Shared easing names (CSS equivalents live in _tokens.scss). */
export { EASE };

export interface RevealOptions { y?: number; duration?: number; delay?: number; start?: string; }

/** Fade + rise one element when it enters the viewport. Skipped under reduced motion. */
export function reveal(scope: GsapScope, el: Element, opts: RevealOptions = {}): void {
  scope.run(() => {
    if (scope.reduced) return;
    gsap.from(el, {
      autoAlpha: 0,
      y: opts.y ?? DIST.md,
      duration: opts.duration ?? DUR.reveal,
      delay: opts.delay ?? 0,
      ease: EASE.out,
      scrollTrigger: { trigger: el, start: opts.start ?? START.enter, once: true },
    });
  });
}

export interface StaggerOptions { y?: number; stagger?: number; duration?: number; start?: string; }

/** Staggered reveal for a list of siblings, triggered by their container. */
export function staggerIn(scope: GsapScope, items: Element[], trigger: Element, opts: StaggerOptions = {}): void {
  scope.run(() => {
    if (scope.reduced || !items.length) return;
    gsap.from(items, {
      autoAlpha: 0,
      y: opts.y ?? DIST.sm,
      duration: opts.duration ?? DUR.reveal,
      stagger: opts.stagger ?? STAGGER.list,
      ease: EASE.out,
      scrollTrigger: { trigger, start: opts.start ?? START.enter, once: true },
    });
  });
}

export interface ParallaxOptions { distance?: number; trigger?: Element; start?: string; end?: string; }

/** Scroll-scrubbed vertical drift. `distance` is a yPercent (positive = moves down while scrolling). */
export function parallax(scope: GsapScope, el: Element, opts: ParallaxOptions = {}): void {
  scope.run(() => {
    if (scope.reduced) return;
    gsap.fromTo(
      el,
      { yPercent: 0 },
      {
        yPercent: opts.distance ?? 10,
        ease: 'none',
        scrollTrigger: {
          trigger: opts.trigger ?? el,
          start: opts.start ?? 'top bottom',
          end: opts.end ?? 'bottom top',
          scrub: true,
        },
      },
    );
  });
}

/**
 * Wraps each word in a mask so it can slide up. Keeps the original text for assistive tech
 * via a visually-hidden copy. Use on STATIC text only (not text that changes after load).
 */
export function splitWords(el: HTMLElement): HTMLElement[] {
  const text = (el.textContent ?? '').trim();
  el.textContent = '';
  const sr = document.createElement('span');
  sr.className = 'sr-only';
  sr.textContent = text;
  el.appendChild(sr);

  const words = text.split(/\s+/);
  return words.map((word, i) => {
    const mask = document.createElement('span');
    mask.className = 'split-mask';
    mask.setAttribute('aria-hidden', 'true');
    const inner = document.createElement('span');
    inner.className = 'split-word';
    inner.textContent = word;
    mask.appendChild(inner);
    el.appendChild(mask);
    if (i < words.length - 1) el.appendChild(document.createTextNode(' '));
    return inner;
  });
}

/** Headline words rise out of their masks when scrolled into view. */
export function revealWords(scope: GsapScope, el: HTMLElement, opts: { delay?: number; start?: string } = {}): void {
  scope.run(() => {
    if (scope.reduced) return;
    const words = splitWords(el);
    gsap.from(words, {
      yPercent: 115,
      duration: DUR.text,
      delay: opts.delay ?? 0,
      stagger: STAGGER.words,
      ease: EASE.out,
      scrollTrigger: { trigger: el, start: opts.start ?? START.title, once: true },
    });
  });
}

/** Scroll-linked typography: words light up one by one as the reader moves through the paragraph. */
export function scrubWords(scope: GsapScope, el: HTMLElement): void {
  scope.run(() => {
    if (scope.reduced) return;
    const words = splitWords(el);
    gsap.fromTo(
      words,
      { opacity: 0.18 },
      {
        opacity: 1,
        ease: 'none',
        stagger: 0.12,
        scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 45%', scrub: SCRUB.crisp },
      },
    );
  });
}

/* ------------------------------------------------------------------ *
 * Phase 4 helpers: editorial storytelling
 * ------------------------------------------------------------------ */

const CLIP_FROM = {
  bottom: 'inset(100% 0% 0% 0%)', top: 'inset(0% 0% 100% 0%)',
  left: 'inset(0% 100% 0% 0%)', right: 'inset(0% 0% 0% 100%)',
} as const;

/** Clip-path "curtain" reveal for an element (photo frames, plates). */
export function clipReveal(scope: GsapScope, el: Element, from: keyof typeof CLIP_FROM = 'bottom', opts: { start?: string; duration?: number; delay?: number } = {}): void {
  scope.run(() => {
    if (scope.reduced) return;
    gsap.from(el, {
      clipPath: CLIP_FROM[from], duration: opts.duration ?? DUR.clip, delay: opts.delay ?? 0, ease: EASE.inOut,
      scrollTrigger: { trigger: el, start: opts.start ?? START.enter, once: true },
    });
  });
}

/** Image drifts inside its frame while the frame scrolls (needs overflow:hidden on the frame). */
export function imageParallax(scope: GsapScope, img: Element, frame: Element, amount = 12): void {
  scope.run(() => {
    if (scope.reduced) return;
    gsap.fromTo(img, { yPercent: -amount, scale: 1.22 }, {
      yPercent: amount, scale: 1.22, ease: 'none',
      scrollTrigger: { trigger: frame, start: 'top bottom', end: 'bottom top', scrub: true },
    });
  });
}

export interface DrawOptions { trigger?: Element; start?: string; end?: string; scrub?: boolean | number; duration?: number; delay?: number; }

/** SVG stroke drawing. Uses pathLength=1, so no length measuring. Static (fully drawn) when reduced motion. */
export function drawPath(scope: GsapScope, path: SVGGeometryElement, o: DrawOptions = {}): void {
  scope.run(() => {
    if (scope.reduced) return;
    path.setAttribute('pathLength', '1');
    gsap.set(path, { strokeDasharray: 1 });
    gsap.fromTo(path, { strokeDashoffset: 1 }, {
      strokeDashoffset: 0, ease: o.scrub ? EASE.scrub : EASE.inOut, duration: o.duration ?? DUR.clip, delay: o.delay ?? 0,
      scrollTrigger: { trigger: o.trigger ?? path, start: o.start ?? START.enter, end: o.end ?? 'bottom 40%', scrub: o.scrub ?? false, once: !o.scrub },
    });
  });
}

/** Generic scroll-scrubbed tween (scroll-linked typography, decorative drift). */
export function scrubTo(scope: GsapScope, el: Element | Element[], from: gsap.TweenVars, to: gsap.TweenVars, trigger: Element, start = 'top bottom', end = 'bottom top'): void {
  scope.run(() => {
    if (scope.reduced) return;
    gsap.fromTo(el, from, { ...to, ease: 'none', scrollTrigger: { trigger, start, end, scrub: true } });
  });
}

/**
 * Like splitWords, but keeps inline elements (<em>, <s>, ...) intact: walks the tree and wraps each
 * word of each text node in a mask. Text stays readable by assistive tech. Use on static text only.
 */
export function splitWordsDeep(root: HTMLElement): HTMLElement[] {
  const inners: HTMLElement[] = [];
  const walk = (node: Node) => {
    Array.from(node.childNodes).forEach((child) => {
      if (child.nodeType === Node.TEXT_NODE) {
        const text = child.textContent ?? '';
        if (!text.trim()) return;
        const frag = document.createDocumentFragment();
        text.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
          const mask = document.createElement('span'); mask.className = 'split-mask';
          const inner = document.createElement('span'); inner.className = 'split-word'; inner.textContent = part;
          mask.appendChild(inner); frag.appendChild(mask); inners.push(inner);
        });
        child.replaceWith(frag);
      } else if (child.nodeType === Node.ELEMENT_NODE) walk(child);
    });
  };
  walk(root);
  return inners;
}

/** Words rise out of masks (deep version: preserves inline markup). */
export function revealWordsDeep(scope: GsapScope, el: HTMLElement, opts: { delay?: number; start?: string; stagger?: number } = {}): HTMLElement[] {
  let words: HTMLElement[] = [];
  scope.run(() => {
    if (scope.reduced) return;
    words = splitWordsDeep(el);
    gsap.from(words, {
      yPercent: 115, duration: DUR.text, delay: opts.delay ?? 0, stagger: opts.stagger ?? STAGGER.words, ease: EASE.out,
      scrollTrigger: { trigger: el, start: opts.start ?? START.title, once: true },
    });
  });
  return words;
}
