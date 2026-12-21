import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, NgZone, afterNextRender, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { gsap } from 'gsap';
import { DeviceService } from '../../../core/services/device.service';
import { MotionService } from '../../../core/services/motion.service';

/**
 * <app-button fragment="intro">  -> in-page anchor via the router
 * <app-button href="https://..."> -> external link (new tab)
 * <app-button>                    -> <button>
 */
@Component({
  selector: 'app-button',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, NgTemplateOutlet],
  styleUrl: './button.component.scss',
  template: `
    <ng-template #label>
      <span class="btn__label"><ng-content /></span>
      @if (arrow()) {
        <svg class="btn__icon" viewBox="0 0 20 12" width="20" height="12" aria-hidden="true" focusable="false"><path d="M0 6h17M12 1l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" /></svg>
      }
    </ng-template>
    @if (fragment(); as f) {
      <a class="btn" [class.btn--ghost]="variant() === 'ghost'" [class.btn--link]="variant() === 'link'" [class.btn--sm]="size() === 'sm'" [class.btn--lg]="size() === 'lg'" [routerLink]="['/']" [fragment]="f" [attr.data-cursor]="cursorLabel() || null">
        <ng-container [ngTemplateOutlet]="label" />
      </a>
    } @else if (href(); as h) {
      <a class="btn" [class.btn--ghost]="variant() === 'ghost'" [class.btn--link]="variant() === 'link'" [class.btn--sm]="size() === 'sm'" [class.btn--lg]="size() === 'lg'" [href]="h" target="_blank" rel="noopener" [attr.data-cursor]="cursorLabel() || null">
        <ng-container [ngTemplateOutlet]="label" />
      </a>
    } @else {
      <button class="btn" [class.btn--ghost]="variant() === 'ghost'" [class.btn--link]="variant() === 'link'" [class.btn--sm]="size() === 'sm'" [class.btn--lg]="size() === 'lg'" type="button" [attr.data-cursor]="cursorLabel() || null">
        <ng-container [ngTemplateOutlet]="label" />
      </button>
    }
  `,
})
export class ButtonComponent {
  readonly variant = input<'primary' | 'ghost' | 'link'>('primary');
  readonly size = input<'md' | 'sm' | 'lg'>('md');
  readonly arrow = input(false);
  readonly href = input<string>('');
  readonly fragment = input<string>('');
  readonly magnetic = input(false);
  readonly cursorLabel = input('');

  constructor() {
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const device = inject(DeviceService);
    const motion = inject(MotionService);
    const destroyRef = inject(DestroyRef);
    const zone = inject(NgZone);

    afterNextRender(() => zone.runOutsideAngular(() => {
      if (!this.magnetic() || !device.finePointer || motion.reduced()) return;
      const xTo = gsap.quickTo(host, 'x', { duration: 0.5, ease: 'power3' });
      const yTo = gsap.quickTo(host, 'y', { duration: 0.5, ease: 'power3' });
      const move = (e: PointerEvent) => {
        const r = host.getBoundingClientRect();
        xTo((e.clientX - (r.left + r.width / 2)) * 0.3);
        yTo((e.clientY - (r.top + r.height / 2)) * 0.3);
      };
      const leave = () => { xTo(0); yTo(0); };
      host.addEventListener('pointermove', move);
      host.addEventListener('pointerleave', leave);
      destroyRef.onDestroy(() => {
        host.removeEventListener('pointermove', move);
        host.removeEventListener('pointerleave', leave);
        gsap.killTweensOf(host);
      });
    }));
  }
}
