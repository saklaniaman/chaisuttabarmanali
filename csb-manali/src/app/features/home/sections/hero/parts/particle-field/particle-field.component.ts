import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, NgZone, afterNextRender, inject, viewChild } from '@angular/core';
import { DeviceService } from '../../../../../../core/services/device.service';
import { MotionService } from '../../../../../../core/services/motion.service';
import { ParticleField } from '../../../../../../utils/particle-field';

/** Decorative atmosphere. Fewer particles on phones/low-end devices; none under reduced motion or Save-Data. */
@Component({
  selector: 'app-particle-field',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: [':host{position:absolute;inset:0;pointer-events:none;display:block} canvas{width:100%;height:100%}'],
  template: `<canvas #canvas aria-hidden="true"></canvas>`,
})
export class ParticleFieldComponent {
  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');

  constructor() {
    const motion = inject(MotionService);
    const device = inject(DeviceService);
    const zone = inject(NgZone);
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      if (motion.reduced() || device.saveData) return;
      const small = matchMedia('(max-width: 899px)').matches;
      const count = small ? 22 : device.lowEnd ? 36 : 64;
      zone.runOutsideAngular(() => {
        const field = new ParticleField(this.canvas().nativeElement, count, small ? 1.25 : 1.5);
        field.mount();
        destroyRef.onDestroy(() => field.destroy());
      });
    });
  }
}
