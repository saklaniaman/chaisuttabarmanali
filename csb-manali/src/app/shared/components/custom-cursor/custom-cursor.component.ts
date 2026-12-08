import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, NgZone, afterNextRender, computed, inject, viewChild } from '@angular/core';
import { gsap } from 'gsap';
import { DeviceService } from '../../../core/services/device.service';
import { MotionService } from '../../../core/services/motion.service';

/**
 * A soft ring that trails the pointer and shows a label over any element with [data-cursor="Label"].
 * Fine-pointer devices only; the system cursor is never hidden. Purely decorative.
 */
@Component({
  selector: 'app-custom-cursor',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './custom-cursor.component.scss',
  template: `
    @if (enabled()) {
      <div #cursor class="cursor" aria-hidden="true"><span class="cursor__label"></span></div>
    }
  `,
})
export class CustomCursorComponent {
  private readonly device = inject(DeviceService);
  private readonly motion = inject(MotionService);
  private readonly zone = inject(NgZone);
  private readonly destroyRef = inject(DestroyRef);
  private readonly cursor = viewChild<ElementRef<HTMLElement>>('cursor');

  protected readonly enabled = computed(() => this.device.finePointer && !this.motion.reduced());

  constructor() {
    afterNextRender(() => {
      const el = this.cursor()?.nativeElement;
      if (!el) return;
      const label = el.querySelector<HTMLElement>('.cursor__label')!;

      this.zone.runOutsideAngular(() => {
        gsap.set(el, { xPercent: -50, yPercent: -50 });
        const xTo = gsap.quickTo(el, 'x', { duration: 0.45, ease: 'power3' });
        const yTo = gsap.quickTo(el, 'y', { duration: 0.45, ease: 'power3' });

        const move = (e: PointerEvent) => {
          el.classList.add('is-visible');
          xTo(e.clientX);
          yTo(e.clientY);
        };
        const over = (e: PointerEvent) => {
          const target = (e.target as Element | null)?.closest<HTMLElement>('[data-cursor]');
          el.classList.toggle('is-active', !!target);
          label.textContent = target?.dataset['cursor'] ?? '';
        };

        window.addEventListener('pointermove', move, { passive: true });
        window.addEventListener('pointerover', over, { passive: true });
        this.destroyRef.onDestroy(() => {
          window.removeEventListener('pointermove', move);
          window.removeEventListener('pointerover', over);
          gsap.killTweensOf(el);
        });
      });
    });
  }
}
