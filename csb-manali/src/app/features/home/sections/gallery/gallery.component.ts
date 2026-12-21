import { ChangeDetectionStrategy, Component, ElementRef, afterNextRender, inject, viewChild } from '@angular/core';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { GALLERY_ITEMS } from '../../../../data/gallery.data';
import { MotionService } from '../../../../core/services/motion.service';
import { SectionLabelComponent } from '../../../../shared/components/section-label/section-label.component';
import { revealWordsDeep } from '../../../../utils/animations';
import { LightboxComponent } from './lightbox/lightbox.component';
import { DIST, DUR, SCRUB, START } from '../../../../core/motion/motion.tokens';

const CLIP = { top: 'inset(0% 0% 100% 0%)', right: 'inset(0% 0% 0% 100%)', bottom: 'inset(100% 0% 0% 0%)', left: 'inset(0% 100% 0% 0%)' } as const;

/**
 * 06 · The journal. A curated, asymmetrical spread (12-column CSS grid with square cells, so every
 * image keeps a deliberate ratio and neighbours overlap). Mobile falls back to a calm 2-column flow.
 * Motion: clip-path + zoom reveals, staggered by batch; image + figure parallax at different speeds;
 * caption masks; hover zoom/veil/caption via CSS; lightbox opens from the clicked thumbnail.
 */
@Component({
  selector: 'app-gallery',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SectionLabelComponent, LightboxComponent],
  styleUrl: './gallery.component.scss',
  template: `
    <section class="gallery theme-cream paper" aria-labelledby="gallery-title">
      <div class="gallery__bg" aria-hidden="true">JOURNAL</div>

      <div class="container gallery__head">
        <app-section-label>06 · The journal</app-section-label>
        <h2 id="gallery-title" class="gallery__title">Pages from <em>the road.</em></h2>
        <p class="gallery__sub">A few moments, kept. Tap any page to see it properly.</p>
      </div>

      <div class="container">
        <div class="gallery__grid">
          @for (it of items; track it.id; let i = $index) {
            <figure class="g" [class]="'g g--' + it.slot + ' g--' + it.cap" [class.g--tape]="it.tape" [attr.data-index]="i" [attr.data-reveal]="it.reveal" [attr.data-par]="it.par" [style.--focus]="it.focus ?? '50% 50%'">
              <button type="button" class="g__btn" data-cursor="View" [attr.aria-label]="'Open photo: ' + it.caption" (click)="open(i, $event)">
                <span class="g__frame">
                  <span class="g__zoom"><img class="g__img" [src]="it.src" [alt]="it.alt" [attr.width]="it.width" [attr.height]="it.height" loading="lazy" decoding="async" /></span>
                  <span class="g__veil"></span>
                </span>
              </button>
              <figcaption class="g__cap">
                <span class="g__no t-label">{{ (i + 1).toString().padStart(2, '0') }}</span>
                <span class="g__label t-label">{{ it.label }}</span>
                <span class="g__text">{{ it.caption }}</span>
              </figcaption>
            </figure>
          }
        </div>
      </div>
    </section>

    <app-lightbox [items]="items" [originFor]="originFor" />
  `,
})
export class GalleryComponent {
  protected readonly items = GALLERY_ITEMS;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly motion = inject(MotionService);
  private readonly scope = this.motion.createScope(this.host);
  private readonly lightbox = viewChild.required(LightboxComponent);

  protected readonly originFor = (i: number): HTMLElement | null => this.host.querySelector<HTMLElement>(`.g[data-index="${i}"] .g__btn`);
  protected open(i: number, e: Event): void { this.lightbox().open(i, e.currentTarget as HTMLElement); }

  private q<T extends Element = HTMLElement>(s: string, root: ParentNode = this.host): T { return root.querySelector<T>(s)!; }
  private qa<T extends Element = HTMLElement>(s: string, root: ParentNode = this.host): T[] { return Array.from(root.querySelectorAll<T>(s)); }

  constructor() {
    afterNextRender(() => {
      this.scope.run(() => {
        if (this.scope.reduced) return;
        const figs = this.qa('.g');
        revealWordsDeep(this.scope, this.q('.gallery__title'), { stagger: 0.07 });
        gsap.from([this.q('.gallery__sub'), this.q('.gallery__head app-section-label')], { autoAlpha: 0, y: DIST.sm, duration: DUR.reveal, stagger: 0.1, scrollTrigger: { trigger: this.q('.gallery__head'), start: START.enter, once: true } });

        // initial (hidden) states: each frame is clipped from its own direction and its image is zoomed in
        figs.forEach((f) => {
          gsap.set(this.q('.g__frame', f), { clipPath: CLIP[(f.dataset['reveal'] as keyof typeof CLIP) ?? 'bottom'] });
          gsap.set(this.q('.g__zoom', f), { scale: 1.35 });
          if (f.matches('.g--below')) gsap.set(this.qa('.g__cap > *', f), { autoAlpha: 0, y: 10 }); // "over" captions are hover-driven (CSS)
        });

        // staggered reveal: figures entering the viewport together are offset by 0.14s each
        ScrollTrigger.batch(figs, {
          start: START.enter, once: true,
          onEnter: (batch) => (batch as HTMLElement[]).forEach((f, i) => {
            gsap.timeline({ delay: i * 0.14 })
              .to(this.q('.g__frame', f), { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.6, ease: 'expo.inOut', clearProps: 'clipPath' }, 0)
              .to(this.q('.g__zoom', f), { scale: 1, duration: 2.2, ease: 'expo.out' }, 0)
              .to(f.matches('.g--below') ? this.qa('.g__cap > *', f) : [], { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.08, ease: 'expo.out' }, 0.9);
          }),
        });

        // parallax: inner image drifts everywhere; the figures themselves drift at different speeds on desktop (overlaps shift = depth)
        const mm = this.scope.matchMedia();
        mm.add({ desktop: '(min-width: 900px)', mobile: '(max-width: 899px)' }, (ctx) => {
          const desktop = (ctx.conditions as { desktop: boolean }).desktop;
          figs.forEach((f) => {
            const st = { trigger: f, start: 'top bottom', end: 'bottom top', scrub: SCRUB.crisp };
            gsap.fromTo(this.q('.g__img', f), { yPercent: desktop ? -7 : -4, scale: 1.16 }, { yPercent: desktop ? 7 : 4, scale: 1.16, ease: 'none', scrollTrigger: st });
            if (desktop) { const p = Number(f.dataset['par'] ?? 0); gsap.fromTo(f, { yPercent: -p }, { yPercent: p, ease: 'none', scrollTrigger: st }); }
          });
          gsap.fromTo(this.q('.gallery__bg'), { xPercent: 6 }, { xPercent: -10, ease: 'none', scrollTrigger: { trigger: this.host, start: 'top bottom', end: 'bottom top', scrub: SCRUB.crisp } });
        });
        this.motion.refresh();
      });
    });
  }
}
