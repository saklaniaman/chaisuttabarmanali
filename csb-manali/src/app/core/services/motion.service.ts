import { isPlatformBrowser } from '@angular/common';
import { DestroyRef, Injectable, NgZone, PLATFORM_ID, inject, signal } from '@angular/core';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { GsapScope } from '../motion/gsap-scope';

@Injectable({ providedIn: 'root' })
export class MotionService {
  private readonly zone = inject(NgZone);
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private ready = false;
  private readyQueue: Array<() => void> = [];
  private resolveAssets!: () => void;

  /** Resolves when the hero's critical images are decoded (the loader waits for this, with a cap). */
  readonly assetsReady = new Promise<void>((res) => (this.resolveAssets = res));

  /** Live prefers-reduced-motion value. */
  readonly reduced = signal(false);

  constructor() {
    if (!this.browser) return;
    gsap.registerPlugin(ScrollTrigger);

    const mq = matchMedia('(prefers-reduced-motion: reduce)');
    this.reduced.set(mq.matches);
    mq.addEventListener('change', (e) => this.reduced.set(e.matches));

    this.zone.runOutsideAngular(() => {
      ScrollTrigger.config({ ignoreMobileResize: true });
      // Web fonts change layout; re-measure once they land.
      document.fonts?.ready.then(() => ScrollTrigger.refresh());
    });
  }

  /**
   * Create a cleanup-safe animation scope. MUST be called in an injection context
   * (field initializer or constructor) so it can register with DestroyRef.
   */
  createScope(root: Element): GsapScope {
    const scope = new GsapScope(this.zone, root, () => this.reduced(), this.browser);
    inject(DestroyRef).onDestroy(() => scope.revert());
    return scope;
  }

  /** Run `cb` once the loading screen has lifted (immediately if it already has). */
  onReady(cb: () => void): void {
    if (this.ready) cb();
    else this.readyQueue.push(cb);
  }

  markAssetsReady(): void { this.resolveAssets(); }

  markReady(): void {
    if (this.ready) return;
    this.ready = true;
    this.zone.runOutsideAngular(() => this.readyQueue.splice(0).forEach((cb) => cb()));
  }

  /** Debounced ScrollTrigger.refresh, for after lazy/deferred content changes layout. */
  refresh(): void {
    if (!this.browser) return;
    this.zone.runOutsideAngular(() => gsap.delayedCall(0.15, () => ScrollTrigger.refresh()));
  }
}
