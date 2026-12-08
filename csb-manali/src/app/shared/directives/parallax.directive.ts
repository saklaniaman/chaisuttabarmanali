import { Directive, ElementRef, afterNextRender, inject, input } from '@angular/core';
import { MotionService } from '../../core/services/motion.service';
import { parallax } from '../../utils/animations';

/**
 * <div appParallax [parallaxDistance]="20" parallaxStart="top top">
 * The scroll trigger is the closest ancestor with [data-parallax-root], else the element itself.
 */
@Directive({ selector: '[appParallax]' })
export class ParallaxDirective {
  readonly parallaxDistance = input(10);
  readonly parallaxStart = input('top bottom');

  constructor() {
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const scope = inject(MotionService).createScope(host);
    afterNextRender(() =>
      parallax(scope, host, {
        distance: this.parallaxDistance(),
        start: this.parallaxStart(),
        trigger: host.closest('[data-parallax-root]') ?? host,
      }),
    );
  }
}
