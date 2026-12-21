import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, afterNextRender, computed, inject, signal } from '@angular/core';
import { gsap } from 'gsap';
import { Flip } from 'gsap/Flip';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MENU_CATEGORIES, MENU_GROUPS, MENU_ITEMS } from '../../../../data/menu.data';
import { MenuCategoryId, MenuItem } from '../../../../models/menu-item.model';
import { DeviceService } from '../../../../core/services/device.service';
import { MotionService } from '../../../../core/services/motion.service';
import { SectionLabelComponent } from '../../../../shared/components/section-label/section-label.component';
import { revealWordsDeep } from '../../../../utils/animations';
import { DIST, DUR, SCRUB, START } from '../../../../core/motion/motion.tokens';

type Filter = 'all' | MenuCategoryId;

/** A board section prepared for display. Everything is derived from MENU_GROUPS / MENU_ITEMS. */
interface GroupView {
  id: string; title: string; category: MenuCategoryId; categoryLabel: string; image: string; alt: string;
  shape: string; featured: boolean; focusY: number; note?: string;
  items: MenuItem[]; from: number; hasSizes: boolean;
}

const label = Object.fromEntries(MENU_CATEGORIES.map((c) => [c.id, c.label])) as Record<MenuCategoryId, string>;
const lowest = (i: MenuItem) => i.price ?? Math.min(...(i.sizes ?? []).map((s) => s.price));

const GROUPS: GroupView[] = MENU_GROUPS.map((g) => {
  const items = MENU_ITEMS.filter((i) => i.group === g.id && !i.addOn);
  return {
    id: g.id, title: g.title, category: g.category, categoryLabel: label[g.category], image: g.image, alt: g.alt, shape: g.shape,
    featured: !!g.featured, focusY: g.focusY ?? 50, note: g.note, items, from: Math.min(...items.map(lowest)), hasSizes: items.some((i) => !!i.sizes),
  };
});
const ADD_ONS = MENU_ITEMS.filter((i) => i.addOn);

/**
 * 04 · The menu. An editorial, image-led grid (JS-driven masonry on a CSS grid) of board sections.
 * Filters use GSAP Flip; cards tilt in 3D on mouse devices only; prices live in an overlay
 * that opens on hover/focus (mouse, keyboard) or via the + button (touch).
 */
@Component({
  selector: 'app-menu',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SectionLabelComponent],
  styleUrl: './menu.component.scss',
  template: `
    <section class="menu theme-night grain-dark" aria-labelledby="menu-title">
      <div class="menu__bg" aria-hidden="true">MENU</div>

      <div class="container menu__head">
        <app-section-label>04 · The menu</app-section-label>
        <h2 id="menu-title" class="menu__title">What are you <em>cold from?</em></h2>
        <p class="menu__sub">Everything on the board, in rupees. M · L means medium · large.</p>
      </div>

      <div class="container">
        <div class="menu__filters" role="group" aria-label="Filter the menu">
          <button type="button" class="chip" [attr.aria-pressed]="active() === 'all'" (click)="setFilter('all')">All<sup>{{ total }}</sup></button>
          @for (c of categories; track c.id) {
            <button type="button" class="chip" [attr.aria-pressed]="active() === c.id" (click)="setFilter(c.id)">{{ c.label }}<sup>{{ countOf(c.id) }}</sup></button>
          }
        </div>
        <p class="sr-only" aria-live="polite">{{ status() }}</p>
      </div>

      <div class="container">
        <div class="menu__grid">
          @for (g of groups; track g.id; let i = $index) {
            <article class="card" [class.card--feature]="g.featured" [class.is-open]="isOpen(g.id)" [attr.data-cat]="g.category" [attr.data-shape]="g.shape">
              <div class="card__inner">
                <div class="card__media" [style.--oy]="g.focusY + '%'">
                  <img class="card__img" [src]="g.image" [alt]="g.alt" width="800" height="1000" fetchpriority="low" decoding="async" />
                  <div class="card__shade"></div>
                  <div class="card__veil"></div>
                  <div class="card__glare"></div>
                  <div class="card__overlay">
                    <p class="card__kicker t-label">{{ g.categoryLabel }}</p>
                    <h3 class="card__title">{{ g.title }}</h3>
                    <p class="card__meta t-label"><span>from ₹{{ g.from }}</span><span>{{ g.items.length }} items</span></p>
                    <div class="card__list-wrap">
                      <ul class="card__list" [class.card__list--two]="g.items.length > 5">
                        @for (it of g.items; track it.id) {
                          <li><span class="n">{{ it.name }}</span><i class="l"></i><span class="p">{{ priceText(it) }}</span></li>
                        }
                      </ul>
                      @if (g.hasSizes) { <p class="card__legend t-label">Medium · Large</p> }
                      @if (g.note) { <p class="card__note">{{ g.note }}</p> }
                    </div>
                  </div>
                  <button type="button" class="card__toggle" [attr.aria-expanded]="isOpen(g.id)" (click)="toggleCard(g.id)">
                    <span class="sr-only">Show prices for {{ g.title }}</span>
                    <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true" focusable="false"><path d="M10 3v14M3 10h14" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" /></svg>
                  </button>
                </div>
              </div>
            </article>

            @if (i === 0) {
              <article class="card card--plain card--quote" data-cat="none" aria-hidden="true">
                <div class="card__inner">
                  <p class="quote__big">Cuddle<br />the<br />kulhad</p>
                  <p class="quote__small">Mitti ki khushboo.</p>
                </div>
              </article>
            }
            @if (i === 3) {
              <article class="card card--plain card--extras" data-cat="chai food">
                <div class="card__inner">
                  <p class="extras__label t-label">Extras</p>
                  <ul class="extras__list">
                    @for (a of addOns; track a.id) { <li><span>{{ a.name }}</span><i class="l"></i><b>{{ priceText(a) }}</b></li> }
                  </ul>
                </div>
              </article>
            }
          }
        </div>
      </div>

      <p class="container menu__foot t-caption">Prices as printed on the outlet's menu board and subject to change. Please confirm with the outlet.</p>
    </section>
  `,
})
export class MenuComponent {
  protected readonly categories = MENU_CATEGORIES;
  protected readonly groups = GROUPS;
  protected readonly addOns = ADD_ONS;
  protected readonly total = GROUPS.length;
  protected readonly active = signal<Filter>('all');
  protected readonly shown = signal(GROUPS.length);
  private readonly openIds = signal<ReadonlySet<string>>(new Set());
  protected readonly status = computed(() => `Showing ${this.shown()} of ${this.total} sections${this.active() === 'all' ? '' : ' in ' + label[this.active() as MenuCategoryId]}.`);

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly motion = inject(MotionService);
  private readonly device = inject(DeviceService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly scope = this.motion.createScope(this.host);
  private layoutRaf = 0;

  protected countOf(c: MenuCategoryId): number { return GROUPS.filter((g) => g.category === c).length; }
  protected isOpen(id: string): boolean { return this.openIds().has(id); }
  protected toggleCard(id: string): void {
    const next = new Set(this.openIds());
    next.has(id) ? next.delete(id) : next.add(id);
    this.openIds.set(next);
  }
  protected priceText(i: MenuItem): string {
    return i.sizes ? i.sizes.map((s) => '₹' + s.price).join(' · ') : '₹' + i.price;
  }

  private q<T extends Element = HTMLElement>(s: string): T { return this.host.querySelector<T>(s)!; }
  private qa<T extends Element = HTMLElement>(s: string): T[] { return Array.from(this.host.querySelectorAll<T>(s)); }

  constructor() {
    afterNextRender(() => {
      gsap.registerPlugin(Flip);
      const grid = this.q('.menu__grid');

      this.layout();
      const ro = new ResizeObserver(() => this.queueLayout());
      ro.observe(grid);
      this.destroyRef.onDestroy(() => { ro.disconnect(); cancelAnimationFrame(this.layoutRaf); });
      document.fonts?.ready.then(() => this.layout());

      this.scope.run(() => {
        if (this.scope.reduced) return;
        revealWordsDeep(this.scope, this.q('.menu__title'), { stagger: 0.07 });
        gsap.from(this.qa('.chip'), { autoAlpha: 0, y: DIST.sm, duration: DUR.reveal, stagger: 0.06, ease: 'expo.out', scrollTrigger: { trigger: this.q('.menu__filters'), start: START.enter, once: true } });

        // Staggered card entrance (batched, so cards in the same row rise together).
        const inners = this.qa('.card__inner');
        gsap.set(inners, { autoAlpha: 0, y: 50, scale: 0.96 });
        ScrollTrigger.batch(inners, {
          start: START.enter, once: true,
          onEnter: (batch) => gsap.to(batch, { autoAlpha: 1, y: 0, scale: 1, duration: 1.1, stagger: 0.09, ease: 'expo.out', overwrite: true }),
        });
        gsap.fromTo(this.q('.menu__bg'), { xPercent: 8 }, { xPercent: -12, ease: 'none', scrollTrigger: { trigger: this.host, start: 'top bottom', end: 'bottom top', scrub: SCRUB.crisp } });
        this.initTilt(grid);
      });
      this.motion.refresh();
    });
  }

  /* ---------------- masonry: one 8px row unit, span = ceil((height + gap) / unit) ---------------- */
  private queueLayout(): void {
    cancelAnimationFrame(this.layoutRaf);
    this.layoutRaf = requestAnimationFrame(() => this.layout());
  }
  private layout(): void {
    const grid = this.q('.menu__grid');
    const gap = parseFloat(getComputedStyle(grid).columnGap) || 24;
    const unit = 8;
    this.qa('.card').forEach((c) => {
      if (c.classList.contains('is-hidden')) return;
      c.style.gridRowEnd = 'span ' + Math.ceil((c.offsetHeight + gap) / unit);
    });
  }

  /* ---------------- filtering with FLIP ---------------- */
  protected setFilter(cat: Filter): void {
    if (cat === this.active()) return;
    this.active.set(cat);
    const cards = this.qa('.card');
    const match = (c: HTMLElement) => cat === 'all' || (c.dataset['cat'] ?? '').split(' ').includes(cat);
    const animate = !this.scope.reduced;
    const state = animate ? Flip.getState(cards) : null;

    cards.forEach((c) => c.classList.toggle('is-hidden', !match(c)));
    this.shown.set(cards.filter((c) => !c.classList.contains('card--plain') && match(c)).length);
    this.layout();

    if (!state) { this.motion.refresh(); return; }
    this.scope.run(() => {
      Flip.from(state, {
        duration: 0.9, ease: 'expo.inOut', absolute: true, stagger: 0.03,
        onEnter: (els) => {
          gsap.set(els.map((e) => e.querySelector('.card__inner')), { autoAlpha: 1, y: 0, scale: 1 }); // never leave a card hidden
          return gsap.fromTo(els, { autoAlpha: 0, scale: 0.92 }, { autoAlpha: 1, scale: 1, duration: 0.7, delay: 0.25, ease: 'expo.out' });
        },
        onLeave: (els) => gsap.to(els, { autoAlpha: 0, scale: 0.92, duration: 0.35, ease: 'power2.in' }),
        onComplete: () => this.motion.refresh(),
      });
    });
  }

  /* ---------------- 3D tilt (mouse only; off on touch and reduced motion) ---------------- */
  private initTilt(grid: HTMLElement): void {
    if (!this.device.finePointer) return;
    const cache = new WeakMap<HTMLElement, { rx: (v: number) => void; ry: (v: number) => void }>();
    const tiltFor = (inner: HTMLElement) => {
      let t = cache.get(inner);
      if (!t) {
        gsap.set(inner, { transformPerspective: 900 });
        t = { rx: gsap.quickTo(inner, 'rotationX', { duration: 0.6, ease: 'power3' }), ry: gsap.quickTo(inner, 'rotationY', { duration: 0.6, ease: 'power3' }) };
        cache.set(inner, t);
      }
      return t;
    };
    const cardOf = (e: Event) => (e.target as Element | null)?.closest<HTMLElement>('.card:not(.card--plain)') ?? null;

    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const card = cardOf(e); if (!card) return;
      const inner = card.querySelector<HTMLElement>('.card__inner')!;
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      const t = tiltFor(inner);
      t.ry((px - 0.5) * 12); t.rx(-(py - 0.5) * 10);
      inner.style.setProperty('--mx', px * 100 + '%'); inner.style.setProperty('--my', py * 100 + '%');
    };
    const out = (e: PointerEvent) => {
      const card = cardOf(e); if (!card) return;
      const to = (e.relatedTarget as Element | null)?.closest('.card');
      if (to === card) return;
      const t = tiltFor(card.querySelector<HTMLElement>('.card__inner')!); t.rx(0); t.ry(0);
    };
    grid.addEventListener('pointermove', move, { passive: true });
    grid.addEventListener('pointerout', out, { passive: true });
    this.destroyRef.onDestroy(() => { grid.removeEventListener('pointermove', move); grid.removeEventListener('pointerout', out); });
  }
}
