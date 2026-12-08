import { ChangeDetectionStrategy, Component } from '@angular/core';

/** Small editorial label (Bebas). Use only where it carries information, e.g. a chapter name. */
@Component({
  selector: 'app-section-label',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './section-label.component.scss',
  template: `<span class="label t-label"><ng-content /></span>`,
})
export class SectionLabelComponent {}
