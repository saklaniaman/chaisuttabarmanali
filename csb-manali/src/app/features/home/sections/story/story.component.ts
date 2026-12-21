import { ChangeDetectionStrategy, Component, ElementRef, afterNextRender, inject } from '@angular/core';
import { gsap } from 'gsap';
import { STORY_ASSETS } from '../../../../data/story.data';
import { MotionService } from '../../../../core/services/motion.service';
import { SectionLabelComponent } from '../../../../shared/components/section-label/section-label.component';
import { clipReveal, drawPath, imageParallax, revealWordsDeep, scrubTo, scrubWords } from '../../../../utils/animations';
import { DIST, DUR, SCRUB, START } from '../../../../core/motion/motion.tokens';

/**
 * 02 · Field notes. A travel-journal spread on espresso: overlapping plates, a paper note,
 * a road line that crosses in from the cream intro, and an erasing mountain line at the close.
 * The copy is conceptual storytelling, not factual brand history.
 */
@Component({
  selector: 'app-story',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SectionLabelComponent],
  styleUrl: './story.component.scss',
  template: `
    <section class="story theme-espresso grain-dark" aria-labelledby="story-title">
      <!-- continuity: ridge rises out of the cream intro, a gold road runs across the seam -->
      <svg class="story__ridge" viewBox="0 0 1440 200" preserveAspectRatio="none" aria-hidden="true" focusable="false">
        <path d="M0 200 V110 L70 70 L130 96 L230 30 L320 92 L400 60 L520 120 L640 40 L740 100 L860 54 L960 110 L1080 36 L1180 92 L1290 56 L1440 104 V200 Z" fill="#7a6556" opacity=".5" />
        <path d="M0 200 V150 L110 112 L190 138 L300 84 L410 140 L520 104 L650 160 L770 96 L880 146 L1010 100 L1130 150 L1260 108 L1360 140 L1440 120 V200 Z" fill="var(--c-espresso)" />
      </svg>
      <svg class="story__road" viewBox="0 0 1440 720" aria-hidden="true" focusable="false">
        <path class="road" d="M1190 0 C1180 150 1020 190 760 250 C520 306 360 330 330 470 C305 590 430 660 560 700" />
        <circle cx="1190" cy="0" r="7" fill="var(--c-bonfire)" />
      </svg>

      <div class="story__bgword" aria-hidden="true">SLOW</div>

      <div class="container story__grid">
        <app-section-label class="story__label">02 · Field notes</app-section-label>

        <h2 id="story-title" class="story__lead">
          <span class="story__l story__l1">Some places are made for <span class="strike">rushing.</span></span>
          <span class="story__l story__l2">And some are made for <em>slowing down.</em></span>
        </h2>

        <figure class="plate plate--big">
          <div class="plate__frame"><img class="plate__img" [src]="assets.road" alt="A mountain road winding into misty pines at dawn" width="1600" height="2000" loading="lazy" decoding="async" /></div>
          <figcaption class="plate__cap t-label">Mall Road · 6:40 a.m.</figcaption>
        </figure>

        <figure class="plate plate--small">
          <div class="plate__frame"><img class="plate__img" [src]="assets.cup" alt="A clay kulhad of chai, close up" width="1600" height="1600" loading="lazy" decoding="async" /></div>
          <figcaption class="plate__cap t-label">The first sip · 8:40 a.m.</figcaption>
          <svg class="doodle" viewBox="0 0 140 90" aria-hidden="true" focusable="false"><path d="M6 80 C24 22 84 6 124 34" /><path d="M110 18 L126 35 L104 42" /></svg>
        </figure>

        <aside class="note">
          <p class="note__no t-label">Field note · No. 07</p>
          <p class="note__text">Cold hands, warm cup. Forgot to check the time.</p>
          <p class="note__sig t-caption">— Mall Road, Manali</p>
        </aside>
      </div>

      <ol class="container story__fors">
        <li class="for"><span class="for__num" aria-hidden="true">01</span><span class="for__rule" aria-hidden="true"></span><p class="for__text">For cold hands.</p></li>
        <li class="for"><span class="for__num" aria-hidden="true">02</span><span class="for__rule" aria-hidden="true"></span><p class="for__text">For warm chai.</p></li>
        <li class="for"><span class="for__num" aria-hidden="true">03</span><span class="for__rule" aria-hidden="true"></span><p class="for__text">For conversations that last longer than planned.</p></li>
      </ol>

      <div class="story__close">
        <div class="container"><p class="story__closing">For the kind of moments that stay long after the mountains disappear.</p></div>
        <svg class="story__fade" viewBox="0 0 1440 240" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
          <path class="fade fade--far" d="M0 190 L110 130 L190 160 L310 70 L400 140 L500 100 L620 176 L740 52 L840 130 L950 90 L1070 170 L1190 80 L1290 140 L1440 110" />
          <path class="fade fade--near" d="M0 224 L130 168 L230 198 L360 118 L460 184 L580 140 L710 214 L840 120 L960 190 L1090 140 L1220 206 L1330 160 L1440 190" />
        </svg>
      </div>
    </section>
  `,
})
export class StoryComponent {
  protected readonly assets = STORY_ASSETS;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly motion = inject(MotionService);
  private readonly scope = this.motion.createScope(this.host);

  private q<T extends Element = HTMLElement>(s: string, root: ParentNode = this.host): T { return root.querySelector<T>(s)!; }
  private qa<T extends Element = HTMLElement>(s: string): T[] { return Array.from(this.host.querySelectorAll<T>(s)); }

  constructor() {
    afterNextRender(() => {
      const section = this.q('.story');
      this.seam(section);
      this.plates();
      this.lead(section);
      this.fors();
      this.closing();
      this.motion.refresh();
    });
  }

  /** Ridge settles upward; the gold road is drawn across the cream/espresso seam. */
  private seam(section: HTMLElement): void {
    scrubTo(this.scope, this.q('.story__ridge'), { yPercent: 22 }, { yPercent: 0 }, section, 'top bottom', 'top 35%');
    drawPath(this.scope, this.q<SVGGeometryElement>('.road'), { trigger: this.q('.story__road'), start: START.title, end: 'bottom 30%', scrub: SCRUB.smooth });
    scrubTo(this.scope, this.q('.story__bgword'), { yPercent: 14 }, { yPercent: -18 }, section);
  }

  private plates(): void {
    const big = this.q('.plate--big'); const small = this.q('.plate--small'); const note = this.q('.note');
    clipReveal(this.scope, this.q('.plate__frame', big), 'bottom');
    imageParallax(this.scope, this.q('.plate__img', big), this.q('.plate__frame', big), 12);
    clipReveal(this.scope, this.q('.plate__frame', small), 'right', { start: START.enter });
    imageParallax(this.scope, this.q('.plate__img', small), this.q('.plate__frame', small), 8);
    drawPath(this.scope, this.q<SVGGeometryElement>('.doodle path', small), { trigger: small, start: START.title, duration: 1.2, delay: 0.8 });
    this.qa<SVGGeometryElement>('.doodle path').slice(1).forEach((p) => drawPath(this.scope, p, { trigger: small, start: START.title, duration: 0.6, delay: 1.9 }));

    this.scope.run(() => {
      if (this.scope.reduced) return;
      gsap.from(small, { rotate: 10, y: 60, autoAlpha: 0, duration: 1.5, ease: 'expo.out', scrollTrigger: { trigger: small, start: START.enter, once: true } });
      gsap.from(note, { rotate: 7, y: 80, autoAlpha: 0, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: note, start: START.enter, once: true } });
      gsap.from(this.qa('.plate__cap'), { autoAlpha: 0, y: DIST.sm, duration: DUR.reveal, delay: 0.8, stagger: 0.2, scrollTrigger: { trigger: big, start: START.section, once: true } });
    });
  }

  private lead(section: HTMLElement): void {
    const lead = this.q('.story__lead');
    revealWordsDeep(this.scope, lead, { stagger: 0.06, start: START.title });
    this.scope.run(() => {
      if (this.scope.reduced) return;
      // "rushing." gets struck through, then slowing down settles in.
      gsap.fromTo(this.q('.strike'), { '--strike': 0 }, { '--strike': 1, duration: 1.1, delay: 1.3, ease: 'power2.inOut', scrollTrigger: { trigger: lead, start: START.title, once: true } });
    });
    scrubTo(this.scope, this.q('.story__l2'), { xPercent: 5 }, { xPercent: -4 }, lead);
    scrubTo(this.scope, this.q('.story__l1'), { xPercent: -3 }, { xPercent: 3 }, lead);
    void section;
  }

  private fors(): void {
    this.qa('.for').forEach((li, i) => {
      revealWordsDeep(this.scope, this.q('.for__text', li), { start: START.enter });
      this.scope.run(() => {
        if (this.scope.reduced) return;
        gsap.from(this.q('.for__rule', li), { scaleX: 0, duration: 1.5, ease: 'expo.inOut', scrollTrigger: { trigger: li, start: START.enter, once: true } });
      });
      scrubTo(this.scope, this.q('.for__num', li), { yPercent: 35 }, { yPercent: -35 }, li);
      scrubTo(this.scope, li, { xPercent: i % 2 ? 3 : -3 }, { xPercent: i % 2 ? -2 : 2 }, li);
    });
  }

  /** Words light up as you read; the mountain line is drawn, then slowly erased. */
  private closing(): void {
    const close = this.q('.story__close');
    scrubWords(this.scope, this.q('.story__closing'));
    this.scope.run(() => {
      if (this.scope.reduced) return;
      const paths = this.qa<SVGGeometryElement>('.fade');
      paths.forEach((p) => { p.setAttribute('pathLength', '1'); });
      gsap.set(paths, { strokeDasharray: 1 });
      const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: close, start: START.title, end: 'bottom top', scrub: SCRUB.smooth } });
      tl.fromTo(paths, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.45, stagger: 0.08 })
        .to(paths, { strokeDashoffset: -1, duration: 0.45, stagger: 0.08 }, '+=0.2');
    });
  }
}
