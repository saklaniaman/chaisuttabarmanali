import { NgZone } from '@angular/core';
import { gsap } from 'gsap';

/**
 * One gsap.context per component/directive. Everything created through `run()` (tweens,
 * timelines, ScrollTriggers) is reverted by `revert()`, which MotionService wires to DestroyRef.
 * Work runs outside Angular's zone so scroll/animation frames never trigger change detection.
 */
export class GsapScope {
  private ctx?: gsap.Context;

  constructor(
    private readonly zone: NgZone,
    private readonly root: Element,
    private readonly isReduced: () => boolean,
    private readonly enabled: boolean,
  ) {}

  get reduced(): boolean { return this.isReduced(); }

  run(fn: () => void): void {
    if (!this.enabled) return;
    this.zone.runOutsideAngular(() => {
      this.ctx ??= gsap.context(() => {}, this.root);
      this.ctx.add(fn);
    });
  }

  revert(): void {
    this.ctx?.revert();
    this.ctx = undefined;
  }
}
