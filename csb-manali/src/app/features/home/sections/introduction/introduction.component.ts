import { ChangeDetectionStrategy, Component, ElementRef, afterNextRender, inject } from '@angular/core';
import { gsap } from 'gsap';
import { MotionService } from '../../../../core/services/motion.service';
import { SectionLabelComponent } from '../../../../shared/components/section-label/section-label.component';
import { drawPath, scrubTo, staggerIn } from '../../../../utils/animations';
import { DIST, DUR, SCRUB, START, STAGGER } from '../../../../core/motion/motion.tokens';

/**
 * 01 · The arrival. Cream, paper-textured editorial spread.
 * Motion: mask-reveal headline, hand-drawn ring, scrubbed mountain line, opposing scroll-linked
 * headline drift, drifting numeral + stamp. All static (fully visible) under reduced motion.
 */
@Component({
  selector: 'app-introduction',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SectionLabelComponent],
  styleUrl: './introduction.component.scss',
  template: `
    <section class="intro theme-cream paper" aria-labelledby="intro-title">
      <div class="intro__num" aria-hidden="true">01</div>

      <svg class="intro__range" viewBox="0 0 1440 220" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
        <path class="draw draw--far" d="M0 196 L96 150 L170 172 L270 96 L350 150 L430 120 L540 184 L640 90 L730 150 L820 112 L940 182 L1040 120 L1140 170 L1240 104 L1340 150 L1440 128" />
        <path class="draw draw--near" d="M0 214 L120 168 L210 192 L330 120 L420 176 L520 140 L650 208 L770 132 L880 190 L1010 146 L1120 206 L1260 150 L1360 190 L1440 170" />
      </svg>

      <div class="container intro__grid">
        <div class="intro__meta">
          <app-section-label>01 · The arrival</app-section-label>
          <p class="intro__coords t-label">32.24° N · 77.19° E · 2,050 m</p>
        </div>

        <h2 id="intro-title" class="intro__title">
          <span class="intro__l intro__l1"><span class="intro__rule" aria-hidden="true"></span><span class="mask"><span class="w">There’s something</span></span></span>
          <span class="intro__l intro__l2">
            <span class="mask"><span class="w">about</span></span>
            <span class="intro__ringwrap">
              <span class="mask"><span class="w">chai</span></span>
              <svg class="intro__ring" viewBox="0 0 520 230" preserveAspectRatio="none" aria-hidden="true" focusable="false">
                <path class="draw" d="M44 124 C18 44 210 12 332 30 C482 52 512 152 384 192 C252 228 44 204 32 112 C28 80 72 52 122 40" />
              </svg>
            </span>
          </span>
          <span class="intro__l intro__l3"><span class="mask"><span class="w w--sm">in the</span></span> <span class="mask"><span class="w w--xl">mountains.</span></span></span>
        </h2>

        <div class="intro__aside">
          <svg class="intro__cup" viewBox="0 0 120 140" aria-hidden="true" focusable="false">
            <path class="draw" d="M44 38 C36 28 52 22 44 10" />
            <path class="draw" d="M60 36 C52 24 68 18 60 4" />
            <path class="draw" d="M76 38 C68 28 84 22 76 12" />
            <ellipse cx="60" cy="50" rx="44" ry="9" />
            <path d="M16 50 C20 86 30 112 38 128 L82 128 C90 112 100 86 104 50" />
          </svg>
          <p class="intro__body">
            Maybe it’s the altitude. Maybe it’s the cold that makes everything slower, warmer, more honest. Either way, a clay cup held in both hands changes the mountain.
          </p>
        </div>

        <div class="intro__stamp" aria-hidden="true">
          <svg viewBox="0 0 140 140" focusable="false">
            <circle cx="70" cy="70" r="66" fill="none" stroke="currentColor" stroke-width="1" />
            <circle cx="70" cy="70" r="40" fill="none" stroke="currentColor" stroke-width="1" stroke-dasharray="2 4" />
            <g class="intro__stamp-spin">
              <path id="stamp-ring" d="M70 70 m-52 0 a52 52 0 1 1 104 0 a52 52 0 1 1 -104 0" fill="none" />
              <text><textPath href="#stamp-ring" startOffset="0" textLength="322" lengthAdjust="spacing">CUDDLE THE KULHAD · MITTI KI KHUSHBOO · </textPath></text>
            </g>
          </svg>
        </div>
      </div>
    </section>
  `,
})
export class IntroductionComponent {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly motion = inject(MotionService);
  private readonly scope = this.motion.createScope(this.host);

  private q<T extends Element = HTMLElement>(s: string): T { return this.host.querySelector<T>(s)!; }
  private qa<T extends Element = HTMLElement>(s: string): T[] { return Array.from(this.host.querySelectorAll<T>(s)); }

  constructor() {
    this.motion.watchPlayback(this.host); // pauses ambient CSS loops while off-screen
    afterNextRender(() => {
      const section = this.q('.intro');
      const title = this.q('.intro__title');

      // Headline: words rise out of their masks, then the ring is "drawn" around CHAI.
      this.scope.run(() => {
        if (this.scope.reduced) return;
        gsap.from(this.qa('.intro__title .w'), {
          yPercent: 112, duration: DUR.text, stagger: STAGGER.words, ease: 'expo.out',
          scrollTrigger: { trigger: title, start: START.title, once: true },
        });
        gsap.from(this.q('.intro__rule'), {
          scaleX: 0, duration: 1.2, delay: 0.3, ease: 'expo.inOut',
          scrollTrigger: { trigger: title, start: START.title, once: true },
        });
        gsap.from([this.q('.intro__meta'), this.q('.intro__stamp')], {
          autoAlpha: 0, y: DIST.sm, duration: DUR.reveal, stagger: 0.15, ease: 'expo.out',
          scrollTrigger: { trigger: section, start: START.section, once: true },
        });
      });
      drawPath(this.scope, this.q<SVGGeometryElement>('.intro__ring path'), { trigger: title, start: START.section, duration: 1.6, delay: 0.9 });

      // Mountain lines are scrubbed with the scroll: drawn as you arrive.
      drawPath(this.scope, this.q<SVGGeometryElement>('.draw--far'), { trigger: section, start: START.section, end: 'center 35%', scrub: SCRUB.smooth });
      drawPath(this.scope, this.q<SVGGeometryElement>('.draw--near'), { trigger: section, start: 'top 45%', end: 'bottom 85%', scrub: SCRUB.smooth });

      // Scroll-linked typography: the headline lines slide against each other.
      scrubTo(this.scope, this.q('.intro__l1'), { xPercent: 12 }, { xPercent: -6 }, section);
      scrubTo(this.scope, this.q('.intro__l2'), { xPercent: -8 }, { xPercent: 4 }, section);
      scrubTo(this.scope, this.q('.intro__l3'), { xPercent: 6 }, { xPercent: -5 }, section);

      // Decorative movement.
      scrubTo(this.scope, this.q('.intro__num'), { yPercent: 18 }, { yPercent: -22 }, section);
      scrubTo(this.scope, this.q('.intro__stamp'), { yPercent: 25, rotate: -40 }, { yPercent: -25, rotate: 40 }, section);

      // Body + steam drawing.
      staggerIn(this.scope, this.qa('.intro__body, .intro__cup'), this.q('.intro__aside'), { y: 28, stagger: 0.15 });
      this.qa<SVGGeometryElement>('.intro__cup .draw').forEach((p, i) =>
        drawPath(this.scope, p, { trigger: this.q('.intro__aside'), start: START.title, duration: 1.8, delay: 0.4 + i * 0.25 }));

      this.motion.refresh();
    });
  }
}
