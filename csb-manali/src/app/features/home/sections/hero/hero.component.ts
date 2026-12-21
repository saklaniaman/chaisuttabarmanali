import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, afterNextRender, inject } from '@angular/core';
import { gsap } from 'gsap';
import { HERO_ASSETS, HERO_COPY } from '../../../../data/hero.data';
import { SITE } from '../../../../data/site.data';
import { DeviceService } from '../../../../core/services/device.service';
import { MotionService } from '../../../../core/services/motion.service';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { SteamComponent } from './parts/steam/steam.component';
import { ParticleFieldComponent } from './parts/particle-field/particle-field.component';
import { DIST, DUR, SCRUB, STAGGER } from '../../../../core/motion/motion.tokens';

const MASK_OUT = 'inset(100% 0% 0% 0%)';

@Component({
  selector: 'app-hero',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ButtonComponent, SteamComponent, ParticleFieldComponent],
  styleUrl: './hero.component.scss',
  template: `
    <section class="hero theme-night" aria-labelledby="hero-title">
      <div class="hero__stage" aria-hidden="true">
        <div class="hero__sky"></div>
        <div class="hero__sun"></div>
        <img class="layer layer--far" [src]="a.far" alt="" width="1600" height="900" fetchpriority="high" decoding="async" />
        <div class="hero__fog hero__fog--back"></div>
        <img class="layer layer--ridge" [src]="a.ridge" alt="" width="1600" height="900" decoding="async" />
        <img class="layer layer--forest-mid" [src]="a.forestMid" alt="" width="1600" height="900" decoding="async" />
        <div class="hero__fog hero__fog--mid"></div>
        <img class="layer layer--forest-near" [src]="a.forestNear" alt="" width="1600" height="900" decoding="async" />
        <div class="hero__scrim"></div>
        <div class="hero__ground-mist"></div>
      </div>

      <app-particle-field class="hero__particles" />

      <div class="hero__cup" aria-hidden="true">
        <div class="hero__cup-inner">
          <img class="hero__cup-img" [src]="a.kulhad" alt="" width="700" height="800" fetchpriority="high" decoding="async" />
          <app-steam class="steam" />
        </div>
      </div>

      <div class="hero__copy">
        <p class="hero__label t-label">{{ c.label }}</p>
        <h1 id="hero-title" class="hero__title">
          <span class="hero__line"><span class="hero__mask"><span class="hero__word">{{ c.lines[0] }}</span></span></span>
          <span class="hero__line hero__line--in"><span class="hero__rule" aria-hidden="true"></span><span class="hero__mask"><span class="hero__word">{{ c.lines[1] }}</span></span></span>
          <span class="hero__line"><span class="hero__mask"><span class="hero__word">{{ c.lines[2] }}</span></span></span>
        </h1>
        <p class="hero__sub">{{ c.sub }}</p>
        <div class="hero__cta">
          <app-button fragment="intro" [magnetic]="true" [arrow]="true" cursorLabel="Go">Start the climb</app-button>
          <app-button variant="link" [href]="site.mapsUrl" [arrow]="true">Find us on Mall Road</app-button>
        </div>
      </div>

      <div class="hero__scroll" aria-hidden="true">
        <span class="hero__scroll-label t-label">Scroll</span>
        <span class="hero__scroll-line"><i class="hero__scroll-dot"></i></span>
      </div>

      <div class="hero__veil" aria-hidden="true"></div>
    </section>
  `,
})
export class HeroComponent {
  protected readonly a = HERO_ASSETS;
  protected readonly c = HERO_COPY;
  protected readonly site = SITE;

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly motion = inject(MotionService);
  private readonly device = inject(DeviceService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly scope = this.motion.createScope(this.host);

  private q<T extends Element = HTMLElement>(sel: string): T { return this.host.querySelector<T>(sel)!; }
  private qa(sel: string): NodeListOf<HTMLElement> { return this.host.querySelectorAll<HTMLElement>(sel); }

  constructor() {
    this.motion.watchPlayback(this.host); // pauses ambient CSS loops while off-screen
    afterNextRender(() => {
      this.signalAssetsReady();
      this.scope.run(() => {
        if (this.scope.reduced) return;
        this.buildEntrance();
        this.buildScroll();
        this.buildPointer();
      });
    });
  }

  /** Tells the loading screen the hero's critical images are decoded, so it can lift. */
  private signalAssetsReady(): void {
    const imgs = [this.q<HTMLImageElement>('.layer--far'), this.q<HTMLImageElement>('.hero__cup-img')];
    Promise.all(imgs.map((i) => i.decode?.().catch(() => undefined))).finally(() => this.motion.markAssetsReady());
  }

  /** One paused timeline; plays when the loading curtain starts to lift. */
  private buildEntrance(): void {
    const q = (s: string) => this.q(s);
    const tl = gsap.timeline({ paused: true, defaults: { ease: 'expo.out' } });
    tl.fromTo(q('.hero__stage'), { scale: 1.2 }, { scale: 1, duration: 3.4, ease: 'power3.out' }, 0)
      .from(q('.hero__sky'), { opacity: 0, duration: 1.4, ease: 'power1.out' }, 0)
      .from(q('.hero__sun'), { opacity: 0, scale: 0.6, duration: 2.6 }, 0.1)
      .from(q('.layer--far'), { clipPath: MASK_OUT, duration: 2.2, ease: 'power3.inOut' }, 0.15)
      .from(q('.layer--ridge'), { clipPath: MASK_OUT, duration: 2, ease: 'power3.inOut' }, 0.35)
      .from(q('.layer--forest-mid'), { clipPath: MASK_OUT, duration: 1.9, ease: 'power3.inOut' }, 0.55)
      .from(q('.layer--forest-near'), { clipPath: MASK_OUT, duration: 1.8, ease: 'power3.inOut' }, 0.75)
      .from(this.qa('.hero__fog, .hero__ground-mist, .hero__scrim'), { opacity: 0, duration: 2.4, stagger: 0.3, ease: 'power1.out' }, 0.6)
      .from(q('.hero__label'), { autoAlpha: 0, y: DIST.sm, duration: DUR.reveal }, 0.9)
      .from(this.qa('.hero__word'), { yPercent: 115, duration: DUR.display, stagger: STAGGER.display }, 1.0)
      .from(q('.hero__rule'), { scaleX: 0, duration: 1.2, ease: 'expo.inOut' }, 1.5)
      .from(q('.hero__sub'), { autoAlpha: 0, y: DIST.sm, duration: DUR.reveal }, 1.6)
      .from(q('.hero__cta').children, { autoAlpha: 0, y: DIST.sm, duration: DUR.reveal, stagger: 0.1 }, 1.75)
      .from(q('.hero__cup-inner'), { yPercent: 18, autoAlpha: 0, duration: DUR.zoom }, 0.9)
      .from(q('.steam'), { autoAlpha: 0, duration: 2 }, 2.0)
      .from(q('.hero__scroll'), { autoAlpha: 0, duration: 1 }, 2.3)
      .from(q('.hero__scroll-line'), { scaleY: 0, duration: 1.2, ease: 'expo.inOut' }, 2.3);
    this.motion.onReady(() => tl.play());
  }

  /** Layered scroll parallax, scrubbed. Heavier on desktop, calmer on phones. */
  private buildScroll(): void {
    const mm = this.scope.matchMedia(); // reverted with the scope
    mm.add({ desktop: '(min-width: 900px)', mobile: '(max-width: 899px)' }, (ctx) => {
      const k = (ctx.conditions as { desktop: boolean }).desktop ? 1 : 0.45;
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: { trigger: this.host, start: 'top top', end: 'bottom top', scrub: k === 1 ? SCRUB.smooth : SCRUB.crisp },
      });
      tl.to(this.q('.layer--far'), { yPercent: 6 * k }, 0)
        .to(this.q('.layer--ridge'), { yPercent: 12 * k }, 0)
        .to(this.q('.layer--forest-mid'), { yPercent: 18 * k }, 0)
        .to(this.q('.layer--forest-near'), { yPercent: 26 * k }, 0)
        .to(this.qa('.hero__fog'), { xPercent: 10 * k }, 0)
        .to(this.q('.hero__sun'), { yPercent: -10 * k }, 0)
        .to(this.q('.hero__copy'), { yPercent: 14 * k, opacity: 0, ease: 'power1.in' }, 0)   // type sinks and fades
        .to(this.q('.hero__cup'), { yPercent: -14 * k }, 0)                                    // foreground moves fastest
        .to(this.q('.hero__particles'), { opacity: 0 }, 0.4)
        .to(this.q('.hero__scroll'), { opacity: 0, duration: 0.15 }, 0)
        .to(this.q('.hero__veil'), { opacity: 1, ease: 'power1.in' }, 0.55);                   // fog thickens into the next section
    });
  }

  /** Desktop only: layers drift a few pixels with the pointer. */
  private buildPointer(): void {
    if (!this.device.finePointer) return;
    const targets: Array<[string, number]> = [['.layer--far', 0.6], ['.layer--ridge', 1.1], ['.layer--forest-mid', 1.6], ['.layer--forest-near', 2.4], ['.hero__cup-inner', -1.4]];
    const setters = targets.map(([s, k]) => ({ k, x: gsap.quickTo(this.q(s), 'xPercent', { duration: 1.4, ease: 'power3' }) }));
    const move = (e: PointerEvent) => { const nx = (e.clientX / window.innerWidth) * 2 - 1; setters.forEach((s) => s.x(nx * s.k)); };
    window.addEventListener('pointermove', move, { passive: true });
    this.destroyRef.onDestroy(() => window.removeEventListener('pointermove', move));
  }
}
