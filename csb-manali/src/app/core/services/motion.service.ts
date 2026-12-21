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
    // GSAP's ticker and ScrollTrigger's scroll listeners must live OUTSIDE Angular's zone, or every frame / scroll event
    // would trigger change detection.
    this.zone.runOutsideAngular(() => gsap.registerPlugin(ScrollTrigger));

    const mq = matchMedia('(prefers-reduced-motion: reduce)');
    this.reduced.set(mq.matches);
    // Switching to "reduce" mid-session: the cleanest correct response is a reload (every hidden start-state is rebuilt as static).
    mq.addEventListener('change', (e) => { this.reduced.set(e.matches); if (e.matches) location.reload(); });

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

  private refreshCall?: gsap.core.Tween;

  /** Debounced ScrollTrigger.refresh: ten sections can ask within a few frames; only ONE refresh runs. */
  refresh(): void {
    if (!this.browser) return;
    this.zone.runOutsideAngular(() => {
      this.refreshCall?.kill();
      this.refreshCall = gsap.delayedCall(0.2, () => ScrollTrigger.refresh());
    });
  }

  /**
   * Pauses every CSS animation inside `el` while it is off-screen (class `is-paused`, see _base.scss).
   * Ambient loops (fog, steam, sparks, rings) cost nothing when nobody can see them.
   * Call from an injection context (constructor / field initializer).
   */
  watchPlayback(el: Element): void {
    if (!this.browser || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([e]) => el.classList.toggle('is-paused', !e.isIntersecting), { rootMargin: '120px 0px' });
    io.observe(el);
    inject(DestroyRef).onDestroy(() => io.disconnect());
  }
}
