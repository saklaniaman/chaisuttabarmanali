import { ChangeDetectionStrategy, Component, ElementRef, afterNextRender, inject, input, viewChild } from '@angular/core';
import { MotionService } from '../../../core/services/motion.service';
import { revealWords } from '../../../utils/animations';

/** Reusable heading with a word-by-word mask reveal. `text` must be static. */
@Component({
  selector: 'app-section-heading',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './section-heading.component.scss',
  template: `
    <div #heading class="heading" role="heading" [attr.aria-level]="level()" [class]="'heading t-' + size()">{{ text() }}</div>
  `,
})
export class SectionHeadingComponent {
  readonly text = input.required<string>();
  readonly level = input<1 | 2 | 3>(2);
  readonly size = input<'display-xl' | 'display-l' | 'h1' | 'h2'>('h1');

  private readonly heading = viewChild.required<ElementRef<HTMLElement>>('heading');
  private readonly scope = inject(MotionService).createScope(inject<ElementRef<HTMLElement>>(ElementRef).nativeElement);

  constructor() {
    afterNextRender(() => revealWords(this.scope, this.heading().nativeElement));
  }
}
