import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, NgZone, afterNextRender, inject, signal, viewChild } from '@angular/core';
import { gsap } from 'gsap';
import { DeviceService } from '../../../../core/services/device.service';
import { MotionService } from '../../../../core/services/motion.service';
import { SectionLabelComponent } from '../../../../shared/components/section-label/section-label.component';
import { splitWordsDeep } from '../../../../utils/animations';
import { SteamComponent } from '../hero/parts/steam/steam.component';
import type { KulhadState } from './kulhad-profile';
import type { KulhadScene } from './kulhad-scene';
import { DIST, DUR, SCRUB, START, STAGGER } from '../../../../core/motion/motion.tokens';

type Mode = 'pending' | 'webgl' | 'fallback';
const FOV_HALF_TAN = Math.tan((30 / 2) * (Math.PI / 180));

/**
 * 05 · The kulhad. A tall section with a CSS-sticky stage. ONE GSAP ScrollTrigger timeline (scrubbed)
 * drives a plain `state` object (cup rotation, scale, position, camera, steam, glow) plus the typography.
 * The three.js scene is lazy-loaded when the section nears the viewport and just eases toward `state`.
 * If WebGL is unavailable (or Save-Data is on, or the context is lost) a static kulhad + SVG steam takes over,
 * driven by the same timeline. Reduced motion: no scrubbing, one calm still frame.
 */
@Component({
  selector: 'app-kulhad',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SectionLabelComponent, SteamComponent],
  styleUrl: './kulhad.component.scss',
  template: `
    <section class="kulhad theme-night grain-dark" [class.is-static]="isStatic()" [attr.data-mode]="mode()" aria-labelledby="kulhad-title">
      <div class="kulhad__sticky">
        <div class="kulhad__bg" aria-hidden="true"><div class="kulhad__glow"></div><div class="kulhad__fog"></div></div>

        <app-section-label class="kulhad__label">05 · The kulhad</app-section-label>

        <p id="kulhad-title" class="kulhad__big" aria-label="Not just a cup.">
          <span class="kulhad__line kulhad__line--1" aria-hidden="true">
            <span class="kw kw--a"><span class="kw__i">Not</span></span><span class="kw kw--b"><span class="kw__i">just</span></span>
          </span>
          <span class="kulhad__line kulhad__line--2" aria-hidden="true">
            <span class="kw kw--c"><span class="kw__i">a</span></span><span class="kw kw--d"><span class="kw__i">cup.</span></span>
          </span>
        </p>

        <div class="kulhad__orbit" aria-hidden="true">
          <svg class="kulhad__ring" viewBox="0 0 400 400" focusable="false">
            <defs><path id="kulhad-ring" d="M200 200 m-165 0 a165 165 0 1 1 330 0 a165 165 0 1 1 -330 0" /></defs>
            <circle cx="200" cy="200" r="190" class="ring__line" />
            <g class="ring__spin"><text><textPath href="#kulhad-ring" textLength="1030" lengthAdjust="spacing">MADE FOR THE MOUNTAINS • MADE FOR THE MOMENT •</textPath></text></g>
          </svg>
        </div>

        <div class="kulhad__stage" aria-hidden="true">
          <div class="kulhad__fallback">
            <img class="kulhad__fallback-img" src="hero/kulhad.svg" alt="" width="700" height="800" decoding="async" />
            <app-steam class="steam" [count]="3" />
          </div>
          <canvas #canvas class="kulhad__canvas"></canvas>
        </div>

        <div class="kulhad__copy">
          <h2 class="kulhad__headline"><span class="kulhad__hl">A little warmth</span> <em class="kulhad__hl">in the mountains.</em></h2>
          <p class="kulhad__caption">Unglazed terracotta. Poured, held, returned to the earth.</p>
        </div>
      </div>
    </section>
  `,
})
export class KulhadComponent {
  protected readonly mode = signal<Mode>('pending');
  protected readonly isStatic = signal(false);

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private readonly motion = inject(MotionService);
  private readonly device = inject(DeviceService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly zone = inject(NgZone);
  private readonly scope = this.motion.createScope(this.host);

  /** Animated by GSAP; read (never written) by the 3D scene. */
  private readonly state: KulhadState = { rotY: 0.5, rotX: 0.04, scale: 0.88, x: 0, y: 0, camAz: 0, camY: 1.15, camZ: 5.7, steam: 0.6, glow: 0.6 };
  private scene?: KulhadScene;
  private destroyed = false;
  private inView = false;

  private q<T extends Element = HTMLElement>(s: string): T { return this.host.querySelector<T>(s)!; }
  private qa<T extends Element = HTMLElement>(s: string): T[] { return Array.from(this.host.querySelectorAll<T>(s)); }

  constructor() {
    this.motion.watchPlayback(this.host); // pauses ambient CSS loops while off-screen
    this.destroyRef.onDestroy(() => { this.destroyed = true; this.scene?.dispose(); this.scene = undefined; });

    afterNextRender(() => {
      const reduced = this.scope.reduced;
      this.isStatic.set(reduced);
      if (reduced) this.state.rotY = 0.6;
      if (!reduced) this.scope.run(() => this.buildTimeline()); // GSAP + ScrollTrigger live outside the zone
      this.watchVisibility();
      this.initPointer();
    });
  }

  /* ------------------------------ scroll: one timeline for cup + camera + text ------------------------------ */
  private buildTimeline(): void {
    const mm = this.scope.matchMedia(); // reverted with the scope
    const section = this.q('.kulhad'); const s = this.state;

    // split + reveal the second headline once (mask words)
    const hlWords = splitWordsDeep(this.q('.kulhad__headline'));
    this.scope.run(() => {
      gsap.from(this.qa('.kw__i'), { yPercent: 110, duration: DUR.text, stagger: STAGGER.words, ease: 'expo.out', scrollTrigger: { trigger: section, start: START.title, once: true } });
      gsap.from(this.q('.kulhad__label'), { autoAlpha: 0, y: DIST.sm, duration: DUR.reveal, scrollTrigger: { trigger: section, start: START.title, once: true } });
    });

    mm.add({ desktop: '(min-width: 900px)', mobile: '(max-width: 899px)' }, (ctx) => {
      const d = (ctx.conditions as { desktop: boolean }).desktop;
      const halfW = FOV_HALF_TAN * 5.2 * (window.innerWidth / Math.max(1, window.innerHeight));
      const shift = d ? 0.26 * halfW : 0; // move the cup ~13% of the viewport to the right while the copy reads
      const lift = d ? 0 : 0.6;            // on phones the cup rises instead, leaving the bottom for the copy
      gsap.set(this.q('.kulhad__copy'), { autoAlpha: 0 });

      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: { trigger: section, start: 'top top', end: 'bottom bottom', scrub: SCRUB.driver, onUpdate: () => this.applyFallback(halfW) },
      });
      tl
        // Phase A: "NOT JUST A CUP.": the cup turns toward us and the words drift apart (scroll-linked typography)
        .to(s, { rotY: 1.9, scale: 1.02, camZ: 5.2, steam: 1, duration: 0.28, ease: 'power1.inOut' }, 0)
        .to(this.qa('.kw--a, .kw--c'), { xPercent: -16, duration: 0.34 }, 0)
        .to(this.qa('.kw--b, .kw--d'), { xPercent: 16, duration: 0.34 }, 0)
        // transition: the big words dissolve, the cup slides aside and the camera swings a little
        .to(s, { x: shift, y: lift, rotY: 2.9, camAz: 0.16, glow: 0.95, duration: 0.16, ease: 'power2.inOut' }, 0.28)
        .to(this.q('.kulhad__big'), { autoAlpha: 0, yPercent: -6, duration: 0.1 }, 0.3)
        .to(this.q('.kulhad__orbit'), { x: d ? '13vw' : 0, duration: 0.16, ease: 'power2.inOut' }, 0.28)
        // Phase B: "A LITTLE WARMTH IN THE MOUNTAINS."
        .to(this.q('.kulhad__copy'), { autoAlpha: 1, duration: 0.05 }, 0.4)
        .from(hlWords, { yPercent: 115, stagger: 0.018, duration: 0.12, ease: 'power2.out' }, 0.4)
        .from(this.q('.kulhad__caption'), { autoAlpha: 0, y: DIST.sm, duration: 0.08 }, 0.5) // timeline fraction, not seconds
        // Phase C: a slow, controlled quarter-turn the other way
        .to(s, { rotY: 4.5, camAz: -0.14, scale: d ? 1.14 : 0.92, steam: 1.2, duration: 0.34, ease: 'power1.inOut' }, 0.5)
        .to(s, { x: shift * 0.7, duration: 0.16, ease: 'power2.inOut' }, 0.84)
        .to(this.q('.kulhad__ring'), { rotation: 140, duration: 1 }, 0)
        .fromTo(this.q('.kulhad__glow'), { opacity: 0.6 }, { opacity: 1, duration: 0.6 }, 0.2);
    });
  }

  /** Fallback visual follows the same scrubbed state (no WebGL needed). */
  private applyFallback(halfW: number): void {
    if (this.mode() === 'webgl') return;
    const el = this.q('.kulhad__fallback'); const s = this.state;
    el.style.transform = `translate3d(${((s.x / halfW) * 50).toFixed(2)}vw, ${((-s.y / (FOV_HALF_TAN * 5.2)) * 50).toFixed(2)}vh, 0) scale(${s.scale.toFixed(3)})`;
  }

  /* ------------------------------ lazy-load three.js + visibility ------------------------------ */
  private watchVisibility(): void {
    const section = this.q('.kulhad');
    let loaded = false;
    const near = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !loaded) { loaded = true; near.disconnect(); void this.loadScene(); }
    }, { rootMargin: '900px 0px' });
    const live = new IntersectionObserver(([e]) => { this.inView = e.isIntersecting; this.scene?.setActive(e.isIntersecting); }, { rootMargin: '80px 0px' });
    near.observe(section); live.observe(section);
    this.destroyRef.onDestroy(() => { near.disconnect(); live.disconnect(); });
  }

  private toFallback(reason?: unknown): void {
    if (reason) console.warn('[kulhad] falling back to the static visual:', reason);
    this.scene?.dispose(); this.scene = undefined;
    this.mode.set('fallback');
  }

  private async loadScene(): Promise<void> {
    if (this.device.saveData) { this.toFallback(); return; }
    try {
      const probe = document.createElement('canvas');
      if (!(probe.getContext('webgl2') || probe.getContext('webgl'))) { this.toFallback('WebGL unavailable'); return; }
      const { KulhadScene } = await import('./kulhad-scene'); // three.js lives in this lazy chunk
      if (this.destroyed) return;
      const small = matchMedia('(max-width: 899px)').matches || this.device.lowEnd;
      const scene = new KulhadScene(this.canvas().nativeElement, this.state, { quality: small ? 'lite' : 'full', reduced: this.scope.reduced });
      scene.onContextLost = () => this.toFallback('WebGL context lost');
      this.scene = scene;
      scene.setActive(this.inView);
      this.mode.set('webgl');
    } catch (err) {
      this.toFallback(err);
    }
  }

  /* ------------------------------ pointer: subtle tilt + camera drift (mouse only) ------------------------------ */
  private initPointer(): void {
    if (!this.device.finePointer || this.scope.reduced) return;
    const stage = this.q('.kulhad__stage');
    const move = (e: PointerEvent) => {
      if (!this.inView || e.pointerType !== 'mouse') return;
      const r = stage.getBoundingClientRect();
      this.scene?.setPointer(((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1);
    };
    this.zone.runOutsideAngular(() => window.addEventListener('pointermove', move, { passive: true }));
    this.destroyRef.onDestroy(() => window.removeEventListener('pointermove', move));
  }
}
