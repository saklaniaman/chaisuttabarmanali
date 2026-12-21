import { ChangeDetectionStrategy, Component, ElementRef, afterNextRender, computed, inject, input } from '@angular/core';
import { gsap } from 'gsap';
import { MotionService } from '../../../../../../core/services/motion.service';

interface Wisp { path: 0 | 1 | 2; x: number; w: number; dur: number; delay: number; blur: number; drift: string; flip: boolean; }

/**
 * Organic steam: tapered ribbon shapes (SVG), each in its own blurred, compositor-friendly layer.
 * CSS keyframes handle rise / fade / expand; GSAP adds independent sine sway so no two wisps sync.
 * Place inside a positioned parent; it rises upward from its bottom edge.
 */
@Component({
  selector: 'app-steam',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './steam.component.scss',
  template: `
    <svg class="defs" width="0" height="0" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="steam-g" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stop-color="#fff3de" stop-opacity="0" />
          <stop offset="0.18" stop-color="#fff3de" stop-opacity="0.85" />
          <stop offset="0.6" stop-color="#f6e6cf" stop-opacity="0.45" />
          <stop offset="1" stop-color="#f6e6cf" stop-opacity="0" />
        </linearGradient>
      </defs>
    </svg>
    @for (w of shown(); track $index) {
      <div class="wisp" [style.left.%]="w.x" [style.width.%]="w.w">
        <svg class="wisp__svg" viewBox="0 0 120 300" aria-hidden="true" focusable="false"
             [style.--dur]="w.dur + 's'" [style.--delay]="w.delay + 's'" [style.--blur]="w.blur + 'px'" [style.--drift]="w.drift"
             [style.scale]="w.flip ? '-1 1' : '1 1'">
          <path [attr.d]="paths[w.path]" fill="url(#steam-g)" />
        </svg>
      </div>
    }
  `,
})
export class SteamComponent {
  protected readonly paths = [
    'M58 300 C18 262 98 226 58 184 C18 142 96 104 60 58 C46 36 64 16 66 4 C74 22 62 40 76 62 C108 104 36 146 78 186 C112 226 38 262 74 300 Z',
    'M50 300 C90 258 14 222 54 178 C90 138 22 98 58 54 C72 34 56 18 52 4 C46 22 60 38 46 58 C8 98 84 140 70 182 C44 224 104 260 68 300 Z',
    'M62 300 C30 270 86 236 56 196 C28 158 82 126 62 84 C54 64 66 40 60 8 C72 44 64 66 74 86 C98 126 40 160 76 198 C100 236 44 272 76 300 Z',
  ];
  /** How many wisps to draw (each is a blurred layer). Hero: 5. Secondary scenes: 3. */
  readonly count = input(5);
  protected readonly shown = computed(() => this.wisps.slice(0, this.count()));
  protected readonly wisps: Wisp[] = [
    { path: 0, x: 6, w: 34, dur: 9, delay: 0, blur: 6, drift: '-14%', flip: false },
    { path: 1, x: 32, w: 40, dur: 11, delay: 2.2, blur: 8, drift: '10%', flip: true },
    { path: 2, x: 58, w: 30, dur: 8, delay: 4.1, blur: 5, drift: '16%', flip: false },
    { path: 0, x: 20, w: 26, dur: 12, delay: 6.3, blur: 9, drift: '-8%', flip: true },
    { path: 1, x: 46, w: 32, dur: 10, delay: 7.6, blur: 7, drift: '-12%', flip: false },
  ];

  constructor() {
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const scope = inject(MotionService).createScope(host);
    afterNextRender(() =>
      scope.run(() => {
        if (scope.reduced) return;
        host.querySelectorAll<HTMLElement>('.wisp').forEach((el) => {
          gsap.to(el, {
            x: gsap.utils.random(-16, 16), rotation: gsap.utils.random(-5, 5),
            duration: gsap.utils.random(3, 5), delay: gsap.utils.random(0, 2),
            yoyo: true, repeat: -1, ease: 'sine.inOut',
          });
        });
      }),
    );
  }
}
