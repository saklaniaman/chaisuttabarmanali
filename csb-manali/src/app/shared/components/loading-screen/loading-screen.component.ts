import { ChangeDetectionStrategy, Component, ElementRef, NgZone, afterNextRender, inject, signal, viewChild } from '@angular/core';
import { gsap } from 'gsap';
import { MotionService } from '../../../core/services/motion.service';

const MIN_MS = 900;   // long enough to read, short enough not to annoy
const MAX_MS = 3000;  // never hold the page hostage on a slow mountain connection

/**
 * "Taking the scenic route…" A steaming kulhad icon, a quiet altitude counter, then the curtain lifts.
 * Lifts as soon as: min time elapsed AND fonts + hero images are ready (or the cap is hit).
 */
@Component({
  selector: 'app-loading-screen',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './loading-screen.component.scss',
  template: `
    @if (visible()) {
      <div #root class="loader" role="status" aria-live="polite">
        <svg class="loader__cup" viewBox="0 0 80 90" aria-hidden="true" focusable="false">
          <path class="loader__steam s1" d="M30 30 C22 22 38 18 30 8" />
          <path class="loader__steam s2" d="M40 30 C32 20 48 16 40 4" />
          <path class="loader__steam s3" d="M50 30 C42 22 58 18 50 10" />
          <path d="M14 38h52l-6 40q-.8 6-6 6H26q-5.2 0-6-6z" fill="#B65F3A" />
          <ellipse cx="40" cy="38" rx="26" ry="5" fill="#E2A04F" />
        </svg>
        <p class="loader__line">Taking the scenic route…</p>
        <p class="loader__alt t-label"><span #counter>1,950</span> m</p>
      </div>
    }
  `,
})
export class LoadingScreenComponent {
  private readonly motion = inject(MotionService);
  private readonly zone = inject(NgZone);
  protected readonly visible = signal(true);
  private readonly root = viewChild<ElementRef<HTMLElement>>('root');
  private readonly counter = viewChild<ElementRef<HTMLElement>>('counter');

  constructor() {
    afterNextRender(() => {
      const root = this.root()?.nativeElement;
      const counter = this.counter()?.nativeElement;
      if (!root || !counter || this.motion.reduced()) { this.finish(); return; }

      document.documentElement.classList.add('is-loading');
      this.zone.runOutsideAngular(() => {
        const start = performance.now();
        const state = { v: 1950 };
        gsap.to(state, {
          v: 2050, duration: MIN_MS / 1000 + 0.4, ease: 'power2.out',
          onUpdate: () => { counter.textContent = Math.round(state.v).toLocaleString('en-IN'); },
        });

        const fonts = document.fonts?.ready ?? Promise.resolve();
        const ready = Promise.all([fonts, this.motion.assetsReady]);
        const cap = new Promise<void>((r) => setTimeout(r, MAX_MS));
        const minWait = new Promise<void>((r) => setTimeout(r, Math.max(0, MIN_MS - (performance.now() - start))));

        Promise.all([minWait, Promise.race([ready, cap])]).then(() => {
          this.motion.markReady(); // hero + navbar entrances start as the curtain rises
          gsap.to(root.children, { autoAlpha: 0, y: -12, duration: 0.45, stagger: 0.05, ease: 'power2.in' });
          gsap.to(root, {
            yPercent: -100, duration: 1.1, delay: 0.3, ease: 'expo.inOut',
            onComplete: () => this.zone.run(() => this.finish()),
          });
        });
      });
    });
  }

  private finish(): void {
    document.documentElement.classList.remove('is-loading');
    this.motion.markReady();
    this.visible.set(false);
  }
}
