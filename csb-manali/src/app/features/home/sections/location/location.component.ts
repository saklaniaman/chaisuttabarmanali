import { ChangeDetectionStrategy, Component, ElementRef, afterNextRender, inject } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { gsap } from 'gsap';
import { LOCATION_MAP } from '../../../../data/location-map.data';
import { SITE } from '../../../../data/site.data';
import { MotionService } from '../../../../core/services/motion.service';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { SectionLabelComponent } from '../../../../shared/components/section-label/section-label.component';
import { clipReveal, imageParallax, revealWordsDeep, staggerIn } from '../../../../utils/animations';
import { SCRUB, START } from '../../../../core/motion/motion.tokens';

/**
 * 08 · Find us. Travel-journal layout: an illustrated mountain map (contours, river, road, a route that draws itself
 * to a pulsing marker), a café photo overlapping it, and a real, working Google map below.
 * Business facts come from SITE (site.data.ts). Anything unknown (hours, phone) is shown as "to be confirmed",
 * never invented.
 */
@Component({
  selector: 'app-location',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ButtonComponent, SectionLabelComponent],
  styleUrl: './location.component.scss',
  template: `
    <section class="loc theme-espresso grain-dark" aria-labelledby="loc-title">
      <div class="loc__bg" aria-hidden="true">FIND US</div>

      <div class="container loc__grid">
        <div class="loc__head">
          <app-section-label>08 · Find us</app-section-label>
          <h2 id="loc-title" class="loc__title">Find the <em>warmth.</em></h2>
        </div>

        <div class="loc__info">
          <dl class="info">
            <div class="info__row"><dt class="t-label">Where</dt><dd>{{ site.area }}</dd></div>
            <div class="info__row"><dt class="t-label">Hours</dt><dd>{{ site.hours }} <span class="tbc t-label">To be confirmed</span></dd></div>
            <div class="info__row">
              <dt class="t-label">Contact</dt>
              <dd>
                @if (site.phone) { <a class="info__link" [href]="'tel:' + site.phone">{{ site.phone }}</a> }
                @else { Phone number <span class="tbc t-label">To be added</span> }
                <br /><span class="info__order">Order online:
                  <a class="info__link" [href]="site.order.zomato" target="_blank" rel="noopener">Zomato</a> ·
                  <a class="info__link" [href]="site.order.swiggy" target="_blank" rel="noopener">Swiggy</a></span>
              </dd>
            </div>
          </dl>
          <div class="loc__cta">
            <app-button [href]="site.directionsUrl" [arrow]="true" [magnetic]="true" cursorLabel="Go">Get directions</app-button>
            <app-button variant="link" [href]="site.mapsUrl" [arrow]="true">Open in Google Maps</app-button>
          </div>
        </div>

        <div class="loc__mapwrap">
          <figure class="loc__map" role="img" aria-label="Illustrated mountain map: a route winds up to the café on Mall Road. Not to scale.">
            <svg viewBox="0 0 700 600" focusable="false" aria-hidden="true">
              <rect class="m__paper" width="700" height="600" />
              <g class="m__grid">@for (g of grid; track g) { <path [attr.d]="'M' + g + ' 0V600M0 ' + g + 'H700'" /> }</g>
              <g class="m__contours">@for (d of map.contours; track $index) { <path class="contour" [attr.d]="d" /> }</g>
              <path class="m__river" [attr.d]="map.river" />
              <path class="m__road" [attr.d]="map.road" />
              <g class="m__peaks">
                @for (p of map.peaks; track $index) {
                  <g [attr.transform]="'translate(' + p[0] + ' ' + p[1] + ') scale(' + p[2] + ')'">
                    <path d="M-34 24 L0 -34 L34 24Z" class="peak" /><path d="M-12 -4 L0 -34 L12 -4 L4 2 L0 -4 L-5 2Z" class="peak__snow" />
                  </g>
                }
              </g>
              <path class="m__route" [attr.d]="map.route" />
              <g class="m__start" [attr.transform]="'translate(' + map.start.x + ' ' + map.start.y + ')'"><circle r="6" /><text x="14" y="5" class="m__lbl">Arriving</text></g>
              <g class="m__marker" [attr.transform]="'translate(' + map.marker.x + ' ' + map.marker.y + ')'">
                <circle class="pulse pulse--1" r="10" /><circle class="pulse pulse--2" r="10" />
                <circle class="m__pin" r="9" /><circle class="m__pin-core" r="3.2" />
                <text x="-18" y="-8" text-anchor="end" class="m__name">Chai Sutta Bar</text>
                <text x="-18" y="10" text-anchor="end" class="m__lbl">Mall Road · Rambagh Chowk</text>
              </g>
              <g class="m__compass" transform="translate(640 60)"><circle r="22" /><path d="M0 -17 L6 4 L0 0 L-6 4Z" /><text y="-28" text-anchor="middle" class="m__lbl">N</text></g>
              <text x="24" y="586" class="m__note">Illustrative map · not to scale</text>
            </svg>
          </figure>

          <figure class="loc__photo">
            <span class="loc__photo-frame"><img class="loc__photo-img" src="manali/cafe-back.svg" alt="The café at dusk, glowing windows and snow on the roof" width="1600" height="900" loading="lazy" decoding="async" /></span>
            <figcaption class="t-label">The café, at dusk</figcaption>
          </figure>
        </div>

        <div class="loc__live">
          <div class="live__frame">
            <iframe title="Live map: Chai Sutta Bar, Mall Road, Manali" [src]="embed" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe>
          </div>
          <p class="live__note t-caption">Live map. If it does not show the exact outlet, use “Get directions” above.</p>
        </div>
      </div>
    </section>
  `,
})
export class LocationComponent {
  protected readonly site = SITE;
  protected readonly map = LOCATION_MAP;
  protected readonly grid = [100, 200, 300, 400, 500, 600];
  protected readonly embed: SafeResourceUrl = inject(DomSanitizer).bypassSecurityTrustResourceUrl(SITE.mapEmbedUrl); // fixed, trusted URL from site data

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly motion = inject(MotionService);
  private readonly scope = this.motion.createScope(this.host);
  private q<T extends Element = HTMLElement>(s: string): T { return this.host.querySelector<T>(s)!; }
  private qa<T extends Element = HTMLElement>(s: string): T[] { return Array.from(this.host.querySelectorAll<T>(s)); }

  constructor() {
    this.motion.watchPlayback(this.host); // pauses ambient CSS loops while off-screen
    afterNextRender(() => {
      this.scope.run(() => {
        if (this.scope.reduced) return;
        const section = this.q('.loc');
        revealWordsDeep(this.scope, this.q('.loc__title'), { stagger: 0.07 });
        staggerIn(this.scope, this.qa('.info__row, .loc__cta'), this.q('.loc__info'), { y: 22, stagger: 0.1 });

        /* --- map: the sheet opens (clip-path), contours/river/road are inked in, the route is drawn to the marker, the marker pops and pulses --- */
        const map = this.q('.loc__map');
        const strokes = this.qa<SVGGeometryElement>('.contour, .m__river, .m__road');
        const route = this.q<SVGGeometryElement>('.m__route');
        [...strokes, route].forEach((p) => { p.setAttribute('pathLength', '1'); });
        gsap.set(strokes, { strokeDasharray: 1, strokeDashoffset: 1 });
        gsap.set(route, { strokeDasharray: '0.012 0.012', strokeDashoffset: 0, opacity: 0 }); // dashed look is restored after the draw
        gsap.set([this.q('.m__marker'), this.q('.m__start'), this.qa('.m__peaks > g')], { autoAlpha: 0 });
        gsap.set(map, { clipPath: 'inset(100% 0% 0% 0%)' });
        // gsap.set(this.q('svg', map), { scale: 1.14 });
        gsap.set(map.querySelector('svg'), { scale: 1.14 });

        const tl = gsap.timeline({ scrollTrigger: { trigger: map, start: START.title, once: true } });
        tl.to(map, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.5, ease: 'expo.inOut', clearProps: 'clipPath' }, 0)
          // .to(this.q('svg', map), { scale: 1, duration: 2.4, ease: 'expo.out' }, 0)
          .to(map.querySelector('svg'), { scale: 1, duration: 2.4, ease: 'expo.out' }, 0)
          .to(strokes, { strokeDashoffset: 0, duration: 2.2, stagger: 0.06, ease: 'power2.inOut' }, 0.5)
          .to(this.qa('.m__peaks > g'), { autoAlpha: 1, duration: 0.9, stagger: 0.12, ease: 'power2.out' }, 1.1)
          .to(this.q('.m__start'), { autoAlpha: 1, duration: 0.6 }, 1.8)
          // the route "draws" itself: a long dash revealed with stroke-dashoffset, then it settles into dashes
          .set(route, { opacity: 1, strokeDasharray: '1 1', strokeDashoffset: 1 }, 2.0)
          .to(route, { strokeDashoffset: 0, duration: 2.6, ease: 'power2.inOut' }, 2.0)
          .set(route, { strokeDasharray: '0.014 0.01' }, 4.6)
          .fromTo(this.q('.m__marker'), { autoAlpha: 0, scale: 0.2, svgOrigin: `${this.map.marker.x} ${this.map.marker.y}` }, { autoAlpha: 1, scale: 1, duration: 0.9, ease: 'back.out(2.2)' }, 4.5);

        /* --- parallax: peaks drift against the sheet; the café photo and the live map move at their own speeds --- */
        const st = (trigger: Element, extra: object = {}) => ({ trigger, start: 'top bottom', end: 'bottom top', scrub: SCRUB.crisp, ...extra });
        gsap.fromTo(this.q('.m__peaks'), { y: 14 }, { y: -14, ease: 'none', scrollTrigger: st(map) });
        gsap.fromTo(this.q('.loc__photo'), { yPercent: 10 }, { yPercent: -10, ease: 'none', scrollTrigger: st(this.q('.loc__mapwrap')) });
        gsap.fromTo(this.q('.loc__bg'), { xPercent: 6 }, { xPercent: -10, ease: 'none', scrollTrigger: st(section) });
      });

      // café photo + live map reveal (helpers set up their own scoped triggers)
      clipReveal(this.scope, this.q('.loc__photo-frame'), 'left', { start: START.enter });
      imageParallax(this.scope, this.q('.loc__photo-img'), this.q('.loc__photo-frame'), 10);
      clipReveal(this.scope, this.q('.live__frame'), 'right', { start: START.enter });
      this.motion.refresh();
    });
  }
}
