import { ChangeDetectionStrategy, Component, ElementRef, afterNextRender, computed, inject, signal } from '@angular/core';
import { gsap } from 'gsap';
import { TESTIMONIALS } from '../../../../data/testimonials.data';
import { MotionService } from '../../../../core/services/motion.service';
import { SectionLabelComponent } from '../../../../shared/components/section-label/section-label.component';
import { splitWordsDeep } from '../../../../utils/animations';
import { DIST, DUR, SCRUB, START, STAGGER } from '../../../../core/motion/motion.tokens';

/**
 * 07 · Kind words. One oversized quote at a time on a quiet, image-tinted backdrop.
 * Manual navigation only (buttons, arrow keys, swipe). NO autoplay.
 * Transition: background plates crossfade, the quote's words slide up out and back in (masked), the big quote mark
 * turns, the byline slides. All content here is placeholder until real reviews are supplied (see testimonials.data.ts).
 */
@Component({
  selector: 'app-testimonials',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SectionLabelComponent],
  styleUrl: './testimonials.component.scss',
  template: `
    <section class="quotes theme-pine grain-dark" aria-roledescription="carousel" aria-label="What guests say (placeholder reviews)">
      <div class="quotes__bgs" aria-hidden="true">
        @for (t of items; track t.id; let i = $index) {
          <img class="quotes__bg" [class.is-on]="i === active()" [src]="t.image" alt="" width="1600" height="900" decoding="async" fetchpriority="low" />
        }
        <div class="quotes__scrim"></div>
      </div>
      <div class="quotes__mark" aria-hidden="true">“</div>

      <div class="container quotes__inner">
        <app-section-label>07 · Kind words</app-section-label>

        <div class="quotes__viewport" tabindex="0" aria-live="polite" aria-label="Reviews. Use the left and right arrow keys to change." (keydown)="onKey($event)" (pointerdown)="swipeStart($event)" (pointerup)="swipeEnd($event)">
          @for (t of items; track t.id; let i = $index) {
            <figure class="slide" [class.is-active]="i === active()" role="group" aria-roledescription="slide" [attr.aria-label]="i + 1 + ' of ' + items.length" [attr.aria-hidden]="i !== active()">
              <blockquote class="slide__quote"><p>{{ t.quote }}</p></blockquote>
              <figcaption class="slide__by">
                <span class="by__name t-label">{{ t.author }}</span>
                @if (t.context) { <span class="by__ctx">{{ t.context }}</span> }
                @if (t.rating) {
                  <span class="by__stars" role="img" [attr.aria-label]="t.rating + ' out of 5'">
                    @for (s of stars; track s) { <svg viewBox="0 0 20 20" width="14" height="14" aria-hidden="true" [class.is-off]="s > t.rating"><path d="M10 1.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9L10 14.9 4.8 17.7l1-5.9L1.5 7.7l5.9-.8z" fill="currentColor" /></svg> }
                  </span>
                }
                @if (t.isPlaceholder) { <span class="by__tag t-label">Placeholder review · replace before launch</span> }
              </figcaption>
            </figure>
          }
        </div>

        <div class="quotes__ctrl">
          <span class="ctrl__count t-label" aria-hidden="true"><b>{{ counter() }}</b> / {{ total() }}</span>
          <span class="ctrl__bar" aria-hidden="true"><i class="ctrl__fill" [style.transform]="'scaleX(' + progress() + ')'"></i></span>
          <button type="button" class="ctrl__btn" aria-label="Previous review" (click)="step(-1)"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path d="M20 12H5M11 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" /></svg></button>
          <button type="button" class="ctrl__btn" aria-label="Next review" (click)="step(1)"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path d="M4 12h15M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" /></svg></button>
        </div>
      </div>
    </section>
  `,
})
export class TestimonialsComponent {
  protected readonly items = TESTIMONIALS;
  protected readonly stars = [1, 2, 3, 4, 5];
  protected readonly active = signal(0);
  protected readonly total = computed(() => String(this.items.length).padStart(2, '0'));
  protected readonly counter = computed(() => String(this.active() + 1).padStart(2, '0'));
  protected readonly progress = computed(() => ((this.active() + 1) / this.items.length).toFixed(3));

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly motion = inject(MotionService);
  private readonly scope = this.motion.createScope(this.host);
  private words: HTMLElement[][] = [];
  private busy = false; private swipeX = 0;

  private q<T extends Element = HTMLElement>(s: string): T { return this.host.querySelector<T>(s)!; }
  private qa<T extends Element = HTMLElement>(s: string): T[] { return Array.from(this.host.querySelectorAll<T>(s)); }

  constructor() {
    afterNextRender(() => {
      this.scope.run(() => {
        if (this.scope.reduced) return;
        // mask-split every quote once; only the active slide is shown, the others sit hidden
        this.words = this.qa('.slide__quote p').map((p) => splitWordsDeep(p));
        const section = this.q('.quotes');
        gsap.from(this.words[0], { yPercent: 115, duration: DUR.text, stagger: STAGGER.words, ease: 'expo.out', scrollTrigger: { trigger: section, start: START.section, once: true } });
        gsap.from([this.q('.quotes__mark'), ...this.qa('.is-active .slide__by > *'), this.q('.quotes__ctrl')], { autoAlpha: 0, y: DIST.sm, duration: DUR.reveal, stagger: 0.1, ease: 'expo.out', scrollTrigger: { trigger: section, start: START.section, once: true } });
        gsap.fromTo(this.q('.quotes__mark'), { yPercent: 8 }, { yPercent: -8, ease: 'none', scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom top', scrub: SCRUB.crisp } });
      });
      this.motion.refresh();
    });
  }

  step(dir: 1 | -1): void { this.goTo((this.active() + dir + this.items.length) % this.items.length, dir); }

  private goTo(next: number, dir: 1 | -1): void {
    const from = this.active();
    if (this.busy || next === from) return;
    const slides = this.qa('.slide'), bgs = this.qa('.quotes__bg');
    if (this.scope.reduced || !this.words.length) { this.swap(slides, bgs, from, next); return; }
    this.busy = true;
    this.scope.run(() => {
      const mark = this.q('.quotes__mark');
      gsap.timeline({ onComplete: () => { this.busy = false; } })
        // out: words lift away (masked), byline slides off, plate fades
        .to(this.words[from], { yPercent: -110, xPercent: -dir * 4, duration: 0.55, stagger: 0.012, ease: 'power3.in' }, 0)
        .to(slides[from].querySelector('.slide__by'), { autoAlpha: 0, x: -dir * 24, duration: 0.4, ease: 'power2.in' }, 0)
        .to(bgs[from], { opacity: 0, duration: 1.2, ease: 'power1.inOut' }, 0)
        .to(mark, { rotation: dir * 8, scale: 0.92, duration: 0.5, ease: 'power2.in' }, 0)
        // swap which slide is active (a11y + layout), then bring the next one in
        .add(() => this.swap(slides, bgs, from, next), 0.5)
        .fromTo(this.words[next], { yPercent: 110, xPercent: dir * 4 }, { yPercent: 0, xPercent: 0, duration: 1.1, stagger: 0.025, ease: 'expo.out' }, 0.52)
        .fromTo(slides[next].querySelector('.slide__by'), { autoAlpha: 0, x: dir * 24 }, { autoAlpha: 1, x: 0, duration: 0.8, ease: 'expo.out' }, 0.8)
        .to(bgs[next], { opacity: 0.34, duration: 1.4, ease: 'power1.inOut' }, 0.3)
        .to(mark, { rotation: 0, scale: 1, duration: 1.2, ease: 'expo.out' }, 0.55);
    });
  }

  private swap(slides: HTMLElement[], bgs: HTMLElement[], from: number, next: number): void {
    slides[from].classList.remove('is-active'); slides[next].classList.add('is-active');
    bgs[from].classList.remove('is-on'); bgs[next].classList.add('is-on');
    this.active.set(next);
  }

  protected onKey(e: KeyboardEvent): void {
    if (e.key === 'ArrowRight') { e.preventDefault(); this.step(1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); this.step(-1); }
  }
  protected swipeStart(e: PointerEvent): void { this.swipeX = e.clientX; }
  protected swipeEnd(e: PointerEvent): void {
    const dx = e.clientX - this.swipeX;
    if (e.pointerType !== 'mouse' && Math.abs(dx) > 60) this.step(dx < 0 ? 1 : -1);
  }
}
