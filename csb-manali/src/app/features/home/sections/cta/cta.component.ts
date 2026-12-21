import { ChangeDetectionStrategy, Component, ElementRef, afterNextRender, inject } from '@angular/core';
import { gsap } from 'gsap';
import { SITE } from '../../../../data/site.data';
import { MotionService } from '../../../../core/services/motion.service';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { SectionLabelComponent } from '../../../../shared/components/section-label/section-label.component';
import { splitWordsDeep } from '../../../../utils/animations';
import { DIST, DUR, EASE, SCRUB, START, STAGGER } from '../../../../core/motion/motion.tokens';

/**
 * 09 · The closing scene. A tall section with a CSS-sticky stage: the café at dusk opens like a window (clip-path),
 * then the camera slowly pushes toward the lit windows (background scale) while pines, ridge and fog drift at different
 * speeds and the warm glow swells. The headline rises word by word; "Come find us." arrives last, magnetic, with a moving arrow.
 * Reduced motion: a single static, fully visible composition.
 */
@Component({
  selector: 'app-cta',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ButtonComponent, SectionLabelComponent],
  styleUrl: './cta.component.scss',
  template: `
    <section class="cta grain-dark" aria-labelledby="cta-title">
      <div class="cta__sticky">
        <div class="cta__frame" aria-hidden="true">
          <img class="cta__plate" src="manali/cafe-back.svg" alt="" width="1600" height="900" decoding="async" fetchpriority="low" />
          <div class="cta__glow"></div>
          <div class="cta__fog cta__fog--a"></div>
          <div class="cta__fog cta__fog--b"></div>
          <img class="cta__ridge" src="hero/ridge-mid.svg" alt="" width="1600" height="900" decoding="async" fetchpriority="low" />
          <img class="cta__pines" src="hero/forest-near.svg" alt="" width="1600" height="900" decoding="async" fetchpriority="low" />
          <div class="cta__sparks"><i></i><i></i><i></i><i></i><i></i><i></i></div>
          <div class="cta__shade"></div>
        </div>

        <app-section-label class="cta__label">09 · See you soon</app-section-label>

        <h2 id="cta-title" class="cta__title">
          <span class="cta__line cta__l1">Your next</span>
          <span class="cta__line cta__l2">Mountain memory</span>
          <span class="cta__line cta__l3">Starts with chai.</span>
        </h2>

        <div class="cta__act">
          <app-button size="lg" [href]="site.directionsUrl" [arrow]="true" [magnetic]="true" cursorLabel="Go">Come find us.</app-button>
          <p class="cta__sub">{{ site.area }}. Cold hands welcome.</p>
        </div>
      </div>
    </section>
  `,
})
export class CtaComponent {
  protected readonly site = SITE;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly motion = inject(MotionService);
  private readonly scope = this.motion.createScope(this.host);
  private q<T extends Element = HTMLElement>(s: string): T { return this.host.querySelector<T>(s)!; }

  constructor() {
    this.motion.watchPlayback(this.host); // pauses ambient CSS loops while off-screen
    afterNextRender(() => {
      this.scope.run(() => {
        if (this.scope.reduced) return;
        const section = this.q('.cta');

        // 1) the café opens like a window as the section arrives (clip-path, scrubbed)
        gsap.fromTo(this.q('.cta__frame'), { clipPath: 'inset(16% 10% 16% 10%)' }, {
          clipPath: 'inset(0% 0% 0% 0%)', ease: 'none',
          scrollTrigger: { trigger: section, start: 'top bottom', end: 'top top', scrub: SCRUB.crisp },
        });

        // 2) headline: words rise out of masks once the section is in view
        const words = splitWordsDeep(this.q('.cta__title'));
        gsap.from(words, { yPercent: 115, duration: DUR.display, stagger: STAGGER.display, ease: EASE.out, scrollTrigger: { trigger: section, start: START.section, once: true } });
        gsap.from(this.q('.cta__label'), { autoAlpha: 0, y: DIST.sm, duration: DUR.reveal, scrollTrigger: { trigger: section, start: START.section, once: true } });

        // 3) scroll-linked push-in + parallax, across the whole sticky stretch
        const mm = this.scope.matchMedia();
        mm.add({ desktop: '(min-width: 900px)', mobile: '(max-width: 899px)' }, (ctx) => {
          const d = (ctx.conditions as { desktop: boolean }).desktop, k = d ? 1 : 0.6;
          gsap.set(this.q('.cta__act'), { autoAlpha: 0, y: 28 });
          gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: section, start: 'top top', end: 'bottom bottom', scrub: SCRUB.smooth } })
            .fromTo(this.q('.cta__plate'), { scale: 1 }, { scale: 1 + 0.2 * k }, 0)          // background scale: the camera moves toward the windows
            .fromTo(this.q('.cta__ridge'), { scale: 1, yPercent: 0 }, { scale: 1 + 0.1 * k, yPercent: 6 * k }, 0)
            .fromTo(this.q('.cta__pines'), { scale: 1 }, { scale: 1 + 0.22 * k }, 0)          // foreground pines grow fastest: depth
            .fromTo(this.q('.cta__fog--a'), { xPercent: 0 }, { xPercent: -14 * k }, 0)
            .fromTo(this.q('.cta__fog--b'), { xPercent: 0 }, { xPercent: 12 * k }, 0)
            .fromTo(this.q('.cta__glow'), { opacity: 0.55 }, { opacity: 1 }, 0)                // warm light swells (opacity only)
            .fromTo(this.q('.cta__l1'), { xPercent: 0 }, { xPercent: 5 * k }, 0)               // scroll-linked typography
            .fromTo(this.q('.cta__l2'), { xPercent: 0 }, { xPercent: -3 * k }, 0)
            .fromTo(this.q('.cta__l3'), { xPercent: 0 }, { xPercent: 6 * k }, 0)
            .to(this.q('.cta__act'), { autoAlpha: 1, y: 0, duration: 0.18, ease: 'power2.out' }, 0.42);
        });
      });
      this.motion.refresh();
    });
  }
}
