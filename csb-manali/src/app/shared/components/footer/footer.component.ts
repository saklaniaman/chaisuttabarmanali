import { ChangeDetectionStrategy, Component, ElementRef, afterNextRender, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { gsap } from 'gsap';
import { NAV_LINKS, SITE } from '../../../data/site.data';
import { MotionService } from '../../../core/services/motion.service';
import { staggerIn } from '../../../utils/animations';
import { DIST, DUR, START } from '../../../core/motion/motion.tokens';

/**
 * The closing footer: calm, rustic and quiet. Logo (with a small steam interaction), navigation with animated underlines,
 * social icons, where/hours/contact (unknown facts are marked "to be confirmed", never invented), copyright, back-to-top,
 * and an oversized decorative wordmark. Entrance is a subtle stagger; reduced motion shows everything at once.
 */
@Component({
  selector: 'app-footer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  styleUrl: './footer.component.scss',
  template: `
    <footer class="footer grain-dark" aria-label="Site footer">
      <div class="container footer__inner">
        <p class="footer__sign" aria-hidden="true">Cuddle the <em>kulhad.</em></p>

        <div class="footer__brand">
          <a class="logo" href="/" aria-label="Chai Sutta Bar Manali, back to the top" (click)="toTop($event)">
            <span class="logo__mark">
              <svg class="logo__steam" viewBox="0 0 40 20" aria-hidden="true" focusable="false"><path d="M12 18 C8 12 16 9 12 2" /><path d="M20 18 C16 11 24 8 20 1" /><path d="M28 18 C24 12 32 9 28 3" /></svg>
              <svg class="logo__cup" viewBox="0 0 40 40" aria-hidden="true" focusable="false"><path d="M8 13h24l-3 19q-.4 3-3 3H14q-2.6 0-3-3z" fill="currentColor" /><ellipse cx="20" cy="13" rx="12" ry="2.8" fill="#E2A04F" /></svg>
            </span>
            <span class="logo__name">{{ site.name }}</span>
            <span class="logo__ed">{{ site.edition }}</span>
          </a>
          <p class="footer__tag">{{ site.tagline }}</p>
          <ul class="social" aria-label="Social links">
            @for (s of social; track s.id) {
              <li>
                <a class="social__a" [href]="s.url" target="_blank" rel="noopener" [attr.aria-label]="s.label" [title]="s.label">
                  @switch (s.id) {
                    @case ('instagram') { <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><rect x="3.5" y="3.5" width="17" height="17" rx="5" fill="none" stroke="currentColor" stroke-width="1.6" /><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="1.6" /><circle cx="17.2" cy="6.8" r="1.1" fill="currentColor" /></svg> }
                    @case ('facebook') { <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path d="M14 8h3V4h-3a4 4 0 0 0-4 4v2H7v4h3v6h4v-6h3l1-4h-4V8z" fill="currentColor" /></svg> }
                    @case ('youtube') { <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><rect x="3" y="6" width="18" height="12" rx="4" fill="none" stroke="currentColor" stroke-width="1.6" /><path d="M10 9.5v5l4.5-2.5z" fill="currentColor" /></svg> }
                    @default { <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z" fill="none" stroke="currentColor" stroke-width="1.6" /><circle cx="12" cy="10" r="2.3" fill="currentColor" /></svg> }
                  }
                </a>
              </li>
            }
          </ul>
        </div>

        <nav class="footer__nav" aria-label="Footer">
          <p class="footer__h t-label">Explore</p>
          <ul>
            @for (l of links; track l.fragment) {
              <li><a class="ul" [routerLink]="['/']" [fragment]="l.fragment">{{ l.label }}</a></li>
            }
          </ul>
        </nav>

        <div class="footer__info">
          <p class="footer__h t-label">Visit</p>
          <dl>
            <div><dt>Where</dt><dd>{{ site.area }}<br /><a class="ul" [href]="site.directionsUrl" target="_blank" rel="noopener">Get directions</a></dd></div>
            <div><dt>Hours</dt><dd>{{ site.hours }} <span class="tbc t-label">To be confirmed</span></dd></div>
            <div>
              <dt>Contact</dt>
              <dd>
                @if (site.phone) { <a class="ul" [href]="'tel:' + site.phone">{{ site.phone }}</a> } @else { Phone <span class="tbc t-label">To be added</span> }
                <br /><a class="ul" [href]="site.order.zomato" target="_blank" rel="noopener">Zomato</a> · <a class="ul" [href]="site.order.swiggy" target="_blank" rel="noopener">Swiggy</a>
              </dd>
            </div>
          </dl>
        </div>

        <div class="footer__base">
          <p class="footer__copy t-caption">© {{ year }} {{ site.name }}, {{ site.edition }} edition. Concept website design; brand names and marks belong to Chai Sutta Bar.</p>
          <button type="button" class="totop" (click)="toTop($event)" data-cursor="Top">
            <span class="totop__label t-label">Back to the start</span>
            <span class="totop__icon" aria-hidden="true"><svg viewBox="0 0 20 20" width="18" height="18" focusable="false"><path d="M10 17V3M4 9l6-6 6 6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" /></svg></span>
          </button>
        </div>
      </div>

      <p class="footer__mark" aria-hidden="true"><span class="footer__mark-i">Chai Sutta Bar</span></p>
    </footer>
  `,
})
export class FooterComponent {
  protected readonly site = SITE;
  protected readonly links = NAV_LINKS.filter((l) => l.built);
  protected readonly social = SITE.social.filter((s) => !!s.url);
  protected readonly year = new Date().getFullYear();

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly motion = inject(MotionService);
  private readonly scope = this.motion.createScope(this.host);

  protected toTop(e: Event): void {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: this.scope.reduced ? 'auto' : 'smooth' });
  }

  constructor() {
    afterNextRender(() => {
      const q = (s: string) => this.host.querySelector<HTMLElement>(s)!;
      this.scope.run(() => {
        if (this.scope.reduced) return;
        // subtle entrance: columns rise in turn, the sign-off fades, the giant wordmark slides up out of its mask
        staggerIn(this.scope, [q('.footer__brand'), q('.footer__nav'), q('.footer__info'), q('.footer__base')], q('.footer__inner'), { y: 24, stagger: 0.12, start: START.enter });
        gsap.from(q('.footer__sign'), { autoAlpha: 0, y: DIST.sm, duration: DUR.reveal, ease: 'expo.out', scrollTrigger: { trigger: q('.footer__inner'), start: START.enter, once: true } });
        gsap.from(q('.footer__mark-i'), { yPercent: 100, duration: 1.6, ease: 'expo.out', scrollTrigger: { trigger: q('.footer__mark'), start: 'top 100%', once: true } });
      });
    });
  }
}
