import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, afterNextRender, inject } from '@angular/core';
import { gsap } from 'gsap';
import { MANALI_ASSETS } from '../../../../data/manali.data';
import { MotionService } from '../../../../core/services/motion.service';
import { splitWordsDeep } from '../../../../utils/animations';
import { ParticleFieldComponent } from '../hero/parts/particle-field/particle-field.component';
import { SteamComponent } from '../hero/parts/steam/steam.component';
import { DIST, DUR, SCRUB, START, STAGGER } from '../../../../core/motion/motion.tokens';

/**
 * 03 · The journey: road, forest, mist, snow, café, chai, conversation.
 *
 * Desktop: ONE pinned viewport; vertical scroll is mapped (scrubbed, never snapped) to a horizontal
 * track. Each panel's parallax/text is driven by the track via ScrollTrigger `containerAnimation`.
 * Mobile / reduced motion: a plain vertical story (no pin, no horizontal travel).
 */
@Component({
  selector: 'app-manali-experience',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ParticleFieldComponent, SteamComponent],
  styleUrl: './manali-experience.component.scss',
  template: `
    <section class="manali theme-night grain-dark" aria-labelledby="manali-title">
      <a class="manali__skip" href="#manali-end">Skip the journey</a>
      <h2 id="manali-title" class="sr-only">A journey through Manali: the road, the forest, the mist, the snow, the café, the chai and the conversation</h2>

      <div class="manali__viewport">
        <div class="manali__track">

          <article class="panel panel--road" data-name="The road" data-tint="#d9a57c">
            <div class="panel__art" aria-hidden="true">
              <img class="art art--back" [src]="a.roadBack" alt="" width="1600" height="900" fetchpriority="low" decoding="async" />
              <div class="fog fog--low"></div>
              <img class="art art--front" [src]="a.roadFront" alt="" width="1600" height="900" fetchpriority="low" decoding="async" />
            </div>
            <div class="panel__big" aria-hidden="true">ROAD</div>
            <div class="panel__copy">
              <p class="panel__label t-label">01 · The road</p>
              <h3 class="panel__title">Up we go, <em>slowly.</em></h3>
              <p class="panel__caption">The road climbs and the world gets quieter. Slow down for the bends.</p>
            </div>
          </article>

          <article class="panel panel--forest" data-name="The forest" data-tint="#3f6a57">
            <div class="panel__art" aria-hidden="true">
              <img class="art art--back" [src]="a.forestBack" alt="" width="1600" height="900" fetchpriority="low" decoding="async" />
              <div class="rays"></div>
              <div class="fog fog--low"></div>
              <img class="art art--front" [src]="a.forestFront" alt="" width="1600" height="900" fetchpriority="low" decoding="async" />
            </div>
            <div class="panel__big" aria-hidden="true">DEODAR</div>
            <div class="panel__copy">
              <p class="panel__label t-label">02 · The forest</p>
              <h3 class="panel__title">Pine, deodar <em>&amp; silence.</em></h3>
              <p class="panel__caption">Light arrives in slices. So do the thoughts you were too busy to have.</p>
            </div>
          </article>

          <article class="panel panel--mist" data-name="The mist" data-tint="#b9c3c4">
            <div class="panel__art" aria-hidden="true">
              <img class="art art--back" [src]="a.mistBack" alt="" width="1600" height="900" fetchpriority="low" decoding="async" />
              <div class="fog fog--thick"></div>
              <div class="fog fog--low"></div>
            </div>
            <div class="panel__big" aria-hidden="true">Mist</div>
            <div class="panel__copy">
              <p class="panel__label t-label">03 · The mist</p>
              <h3 class="panel__title">Where the road <em>disappears.</em></h3>
              <p class="panel__caption">Visibility: a few steps. Patience: required.</p>
            </div>
          </article>

          <article class="panel panel--snow" data-name="The snow" data-tint="#9ec2da">
            <div class="panel__art" aria-hidden="true">
              <img class="art art--back" [src]="a.snowBack" alt="" width="1600" height="900" fetchpriority="low" decoding="async" />
              <div class="fog fog--low"></div>
              <img class="art art--front" [src]="a.snowFront" alt="" width="1600" height="900" fetchpriority="low" decoding="async" />
              <app-particle-field class="panel__snowfall" />
            </div>
            <div class="panel__big" aria-hidden="true">SNOW</div>
            <div class="panel__copy">
              <p class="panel__label t-label">04 · The snow</p>
              <h3 class="panel__title">Everything <em>goes quiet.</em></h3>
              <p class="panel__caption">Snow takes the sound out of the world. Chai puts it back.</p>
            </div>
          </article>

          <article class="panel panel--cafe" data-name="The café" data-tint="#e08a5c">
            <div class="panel__art" aria-hidden="true">
              <img class="art art--back" [src]="a.cafeBack" alt="" width="1600" height="900" fetchpriority="low" decoding="async" />
              <div class="fog fog--low"></div>
              <img class="art art--front" [src]="a.cafeFront" alt="" width="1600" height="900" fetchpriority="low" decoding="async" />
            </div>
            <svg class="panel__lights deco" viewBox="0 0 1600 200" preserveAspectRatio="none" aria-hidden="true" focusable="false">
              <path d="M-20 30 Q400 170 820 50 Q1240 170 1640 60" /><circle class="bulb" cx="120" cy="78" r="7" /><circle class="bulb" cx="260" cy="103" r="7" /><circle class="bulb" cx="400" cy="114" r="7" /><circle class="bulb" cx="540" cy="110" r="7" /><circle class="bulb" cx="680" cy="92" r="7" /><circle class="bulb" cx="820" cy="59" r="7" /><circle class="bulb" cx="959" cy="93" r="7" /><circle class="bulb" cx="1098" cy="113" r="7" /><circle class="bulb" cx="1235" cy="122" r="7" /><circle class="bulb" cx="1371" cy="117" r="7" /><circle class="bulb" cx="1506" cy="99" r="7" />
            </svg>
            <div class="panel__copy">
              <p class="panel__label t-label">05 · The café</p>
              <h3 class="panel__title">A light in <em>the window.</em></h3>
              <p class="panel__caption">Wood smoke, string lights, a bench with your name on it.</p>
            </div>
          </article>

          <article class="panel panel--chai" data-name="The chai" data-tint="#b65f3a">
            <div class="panel__art" aria-hidden="true">
              <img class="art art--back" [src]="a.chaiBack" alt="" width="1600" height="900" fetchpriority="low" decoding="async" />
            </div>
            <div class="panel__big" aria-hidden="true">CHAI</div>
            <div class="panel__cup" aria-hidden="true">
              <img class="panel__cup-img" [src]="a.kulhad" alt="" width="700" height="800" fetchpriority="low" decoding="async" />
              <app-steam class="steam" [count]="3" />
            </div>
            <div class="panel__copy">
              <p class="panel__label t-label">06 · The chai</p>
              <h3 class="panel__title">Both hands. <em>Clay. Steam.</em></h3>
              <p class="panel__caption">Ginger, cardamom, a little too much sugar. Exactly right.</p>
            </div>
          </article>

          <article class="panel panel--talk" data-name="The adda" data-tint="#1a1f2a">
            <div class="panel__art" aria-hidden="true">
              <img class="art art--back" [src]="a.talkBack" alt="" width="1600" height="900" fetchpriority="low" decoding="async" />
              <img class="art art--front" [src]="a.talkFront" alt="" width="1600" height="900" fetchpriority="low" decoding="async" />
              <div class="sparks"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
            </div>
            <p class="bubble bubble--1 deco" aria-hidden="true">Wait, then what?</p>
            <p class="bubble bubble--2 deco" aria-hidden="true">One more round.</p>
            <p class="bubble bubble--3 deco" aria-hidden="true">We should stay.</p>
            <div class="panel__copy">
              <p class="panel__label t-label">07 · The adda</p>
              <h3 class="panel__title">Five more <em>minutes.</em></h3>
              <p class="panel__caption">Strangers become the people you tell the story to later.</p>
            </div>
          </article>

        </div>

        <div class="manali__atmos" aria-hidden="true">
          <div class="manali__tint"></div>
          <div class="manali__fog manali__fog--1"></div>
          <div class="manali__fog manali__fog--2"></div>
          <div class="manali__vignette"></div>
        </div>

        <div class="hud" aria-hidden="true">
          <span class="hud__count t-label"><b>01</b> / 07</span>
          <span class="hud__bar"><i class="hud__fill"></i></span>
          <span class="hud__name t-label">The road</span>
        </div>
      </div>
    </section>
    <span id="manali-end" tabindex="-1"></span>
  `,
})
export class ManaliExperienceComponent {
  protected readonly a = MANALI_ASSETS;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly motion = inject(MotionService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly scope = this.motion.createScope(this.host);

  private q<T extends Element = HTMLElement>(s: string, root: ParentNode = this.host): T { return root.querySelector<T>(s)!; }
  private qa<T extends Element = HTMLElement>(s: string, root: ParentNode = this.host): T[] { return Array.from(root.querySelectorAll<T>(s)); }

  private hudIdx = -1;

  constructor() {
    this.motion.watchPlayback(this.host); // pauses ambient CSS loops while off-screen
    afterNextRender(() => {
      // Split once (never inside matchMedia callbacks, which can re-run on resize).
      const titleWords = new Map<HTMLElement, HTMLElement[]>();
      this.scope.run(() => {
        if (this.scope.reduced) return;
        this.qa('.panel').forEach((p) => titleWords.set(p, splitWordsDeep(this.q('.panel__title', p))));
      });
      this.scope.run(() => this.build(titleWords));
      this.motion.refresh();
    });
  }

  private build(titleWords: Map<HTMLElement, HTMLElement[]>): void {
    const root = this.q('.manali');
    const track = this.q('.manali__track');
    const viewport = this.q('.manali__viewport');
    const panels = this.qa('.panel');
    const mm = this.scope.matchMedia(); // reverted with the scope

    /* ------------------------- desktop: pinned horizontal journey ------------------------- */
    mm.add('(min-width: 900px) and (prefers-reduced-motion: no-preference)', () => {
      root.classList.add('is-horizontal');
      const dist = () => Math.max(0, track.offsetWidth - viewport.clientWidth); // offsetWidth, not scrollWidth: plate overhang must not extend the journey
      const len = () => dist() * 0.85; // vertical px for the whole journey: calm, not endless

      const h = gsap.to(track, {
        x: () => -dist(), ease: 'none',
        scrollTrigger: {
          trigger: root, start: 'top top', end: () => '+=' + len(), pin: true, scrub: SCRUB.smooth,
          anticipatePin: 1, invalidateOnRefresh: true, onUpdate: (self) => this.hud(self.progress, panels),
        },
      });

      panels.forEach((p, i) => {
        const st = (extra: object = {}) => ({ trigger: p, containerAnimation: h, start: 'left right', end: 'right left', scrub: SCRUB.crisp, ...extra });
        const back = this.q('.art--back', p); const front = this.q('.art--front', p); const big = this.q('.panel__big', p);

        // Depth: back plate lags, front plate leads, and the frame settles from a slow push-in.
        gsap.fromTo(back, { xPercent: 5 }, { xPercent: -5, ease: 'none', scrollTrigger: st() });
        if (front) gsap.fromTo(front, { xPercent: -9 }, { xPercent: 9, ease: 'none', scrollTrigger: st() });
        gsap.fromTo(front ? [back, front] : back, { scale: 1.16 }, { scale: 1, ease: 'none', scrollTrigger: st({ end: 'center center' }) }); // images, not the masked wrapper
        // Scroll-linked typography: the oversized word slides against the camera.
        if (big) gsap.fromTo(big, { xPercent: 28 }, { xPercent: -28, ease: 'none', scrollTrigger: st() });

        // Copy: words rise out of masks, then label/caption/decorations stagger in; replays on the way back.
        const play = { trigger: p, containerAnimation: h, start: 'left 72%', toggleActions: 'play none none reverse' };
        const words = titleWords.get(p);
        if (words?.length) gsap.from(words, { yPercent: 115, duration: DUR.text, stagger: STAGGER.words, ease: 'expo.out', scrollTrigger: play });
        gsap.from(this.qa('.panel__label, .panel__caption, .deco, .panel__cup', p), {
          autoAlpha: 0, y: DIST.sm, duration: DUR.reveal, stagger: STAGGER.list, ease: 'expo.out', delay: 0.15,
          scrollTrigger: { ...play, start: 'left 62%' },
        });
        void i;
      });

      // Background transition + atmosphere, scrubbed across the whole journey.
      const tints = panels.map((p) => p.dataset['tint'] ?? '#000');
      const tintEl = this.q('.manali__tint');
      gsap.set(tintEl, { backgroundColor: tints[0] });
      const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: root, start: 'top top', end: () => '+=' + len(), scrub: SCRUB.crisp, invalidateOnRefresh: true } });
      tints.slice(1).forEach((c, i) => tl.to(tintEl, { backgroundColor: c, duration: 1 }, i));
      tl.to(this.q('.manali__fog--1'), { xPercent: -30, duration: tints.length - 1 }, 0)
        .to(this.q('.manali__fog--2'), { xPercent: 22, duration: tints.length - 1 }, 0);

      return () => root.classList.remove('is-horizontal');
    });

    /* ------------------- mobile / reduced motion: calm vertical story ------------------- */
    mm.add('(max-width: 899px), (prefers-reduced-motion: reduce)', () => {
      if (this.scope.reduced) return; // fully static
      panels.forEach((p) => {
        const scrub = { trigger: p, start: 'top bottom', end: 'bottom top', scrub: SCRUB.crisp };
        gsap.fromTo(this.q('.art--back', p), { yPercent: -4 }, { yPercent: 4, ease: 'none', scrollTrigger: scrub });
        gsap.from(this.q('.panel__art', p), { clipPath: 'inset(8% 0% 0% 0%)', duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: p, start: START.title, once: true } });
        const words = titleWords.get(p);
        if (words?.length) gsap.from(words, { yPercent: 115, duration: DUR.text, stagger: STAGGER.words, ease: 'expo.out', scrollTrigger: { trigger: p, start: START.section, once: true } });
        gsap.from(this.qa('.panel__label, .panel__caption, .panel__cup', p), { autoAlpha: 0, y: DIST.sm, duration: DUR.reveal, stagger: STAGGER.list, ease: 'expo.out', scrollTrigger: { trigger: p, start: START.section, once: true } });
      });
    });
  }

  /** Chapter counter + progress bar (DOM only; no change detection per frame). */
  private hud(progress: number, panels: HTMLElement[]): void {
    const idx = Math.min(panels.length - 1, Math.floor(progress * panels.length));
    this.q('.hud__fill').style.transform = `scaleX(${progress.toFixed(4)})`;
    if (idx === this.hudIdx) return;
    this.hudIdx = idx;
    this.q('.hud__count b').textContent = String(idx + 1).padStart(2, '0');
    this.q('.hud__name').textContent = panels[idx].dataset['name'] ?? '';
  }
}
