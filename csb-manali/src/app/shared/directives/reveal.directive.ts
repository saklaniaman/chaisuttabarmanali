import { Directive, ElementRef, afterNextRender, inject, input } from '@angular/core';
import { MotionService } from '../../core/services/motion.service';
import { reveal } from '../../utils/animations';

/** <p appReveal [revealY]="40" [revealDelay]="0.1"> */
@Directive({ selector: '[appReveal]' })
export class RevealDirective {
  readonly revealY = input(32);
  readonly revealDelay = input(0);

  constructor() {
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const scope = inject(MotionService).createScope(host);
    afterNextRender(() => reveal(scope, host, { y: this.revealY(), delay: this.revealDelay() }));
  }
}
