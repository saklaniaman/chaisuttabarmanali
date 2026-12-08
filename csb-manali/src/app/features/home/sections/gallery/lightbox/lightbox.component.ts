import { ChangeDetectionStrategy, Component, ElementRef, Injector, afterNextRender, computed, inject, input, output, signal, viewChild } from '@angular/core';
import { gsap } from 'gsap';
import { GalleryItem } from '../../../../../models/gallery-item.model';
import { MotionService } from '../../../../../core/services/motion.service';

const FULL = 'inset(0px 0px 0px 0px round 0px)';

/**
 * Accessible lightbox built on a native modal <dialog>: the browser provides the focus trap, inert background and
 * top-layer stacking; we add the animated open/close from the thumbnail, keyboard (Esc, arrows, Home/End), swipe,
 * focus restoration and neighbour preloading.
 */
@Component({
  selector: 'app-lightbox',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './lightbox.component.scss',
  template: `
    <dialog #dlg class="lb" aria-label="Photo viewer" (cancel)="onCancel($event)" (keydown)="onKey($event)">
      <div class="lb__bg" #bg></div>
      <div class="lb__clip" #clip (click)="onBackdrop($event)" (pointerdown)="swipeStart($event)" (pointerup)="swipeEnd($event)">
        <figure class="lb__fig">
          <img #img class="lb__img" [src]="current().src" [alt]="current().alt" [attr.width]="current().width" [attr.height]="current().height" decoding="async" />
          <figcaption class="lb__cap" #cap>
            <span class="lb__label t-label">{{ current().label }}</span>
            <span class="lb__title">{{ current().caption }}</span>
            <span class="lb__count t-label" aria-live="polite">{{ counter() }}</span>
          </figcaption>
        </figure>
      </div>
      <button type="button" class="lb__btn lb__close" autofocus aria-label="Close photo viewer" (click)="close()">
        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><path d="M5 5l14 14M19 5L5 19" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" /></svg>
      </button>
      <button type="button" class="lb__btn lb__prev" aria-label="Previous photo" (click)="step(-1)">
        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><path d="M20 12H5M11 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" /></svg>
      </button>
      <button type="button" class="lb__btn lb__next" aria-label="Next photo" (click)="step(1)">
        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><path d="M4 12h15M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" /></svg>
      </button>
    </dialog>
  `,
})
export class LightboxComponent {
  readonly items = input.required<GalleryItem[]>();
  /** Resolves the thumbnail button for an index, so we can open/close from it and return focus to it. */
  readonly originFor = input<(i: number) => HTMLElement | null>(() => null);
  readonly closed = output<void>();

  protected readonly index = signal(0);
  protected readonly current = computed(() => this.items()[this.index()]);
  protected readonly counter = computed(() => `${String(this.index() + 1).padStart(2, '0')} / ${String(this.items().length).padStart(2, '0')}`);

  private readonly dlg = viewChild.required<ElementRef<HTMLDialogElement>>('dlg');
  private readonly bg = viewChild.required<ElementRef<HTMLElement>>('bg');
  private readonly clip = viewChild.required<ElementRef<HTMLElement>>('clip');
  private readonly img = viewChild.required<ElementRef<HTMLImageElement>>('img');
  private readonly cap = viewChild.required<ElementRef<HTMLElement>>('cap');

  private readonly injector = inject(Injector);
  private readonly motion = inject(MotionService);
  private readonly scope = this.motion.createScope(inject<ElementRef<HTMLElement>>(ElementRef).nativeElement);
  private opened = false; private busy = false; private closing = false;
  private lastFocus: HTMLElement | null = null;
  private swipeX = 0; private swipeY = 0;

  /* ------------------------------ open ------------------------------ */
  open(i: number, origin?: HTMLElement | null): void {
    if (this.opened) return;
    this.opened = true;
    this.lastFocus = (document.activeElement as HTMLElement | null) ?? origin ?? null;
    this.index.set(i);
    this.dlg().nativeElement.showModal();
    document.documentElement.classList.add('is-loading'); // scroll lock (same helper the menu uses)
    this.preload(i);
    afterNextRender(() => this.animateIn(origin ?? this.originFor()(i)), { injector: this.injector });
  }

  private animateIn(origin: HTMLElement | null): void {
    if (this.scope.reduced) return;
    this.scope.run(() => {
      const clip = this.clip().nativeElement, rect = origin?.getBoundingClientRect();
      gsap.fromTo(this.bg().nativeElement, { opacity: 0 }, { opacity: 1, duration: 0.5, ease: 'power2.out' });
      if (rect && this.visible(rect)) {
        gsap.fromTo(clip, { clipPath: this.insetOf(rect) }, { clipPath: FULL, duration: 0.95, ease: 'expo.inOut', clearProps: 'clipPath' });
      } else {
        gsap.fromTo(clip, { autoAlpha: 0, scale: 0.97 }, { autoAlpha: 1, scale: 1, duration: 0.6, ease: 'expo.out', clearProps: 'scale' });
      }
      gsap.fromTo(this.img().nativeElement, { scale: 1.12 }, { scale: 1, duration: 1.4, ease: 'expo.out', clearProps: 'scale' });
      gsap.fromTo([this.cap().nativeElement, ...this.dlg().nativeElement.querySelectorAll('.lb__btn')], { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.06, delay: 0.45, ease: 'expo.out', clearProps: 'transform' });
    });
  }

  /* ------------------------------ close ------------------------------ */
  close(): void {
    if (!this.opened || this.closing) return;
    this.closing = true;
    const origin = this.originFor()(this.index());
    const done = () => {
      this.dlg().nativeElement.close();
      document.documentElement.classList.remove('is-loading');
      gsap.set([this.clip().nativeElement, this.bg().nativeElement, this.img().nativeElement, this.cap().nativeElement], { clearProps: 'all' });
      this.opened = false; this.closing = false; this.busy = false;
      (origin ?? this.lastFocus)?.focus({ preventScroll: true }); // focus returns to the thumbnail we came from
      this.closed.emit();
    };
    if (this.scope.reduced) { done(); return; }
    this.scope.run(() => {
      const clip = this.clip().nativeElement, rect = origin?.getBoundingClientRect();
      gsap.to(this.bg().nativeElement, { opacity: 0, duration: 0.7, ease: 'power2.inOut' });
      gsap.to([this.cap().nativeElement, ...this.dlg().nativeElement.querySelectorAll('.lb__btn')], { autoAlpha: 0, duration: 0.25 });
      if (rect && this.visible(rect)) gsap.to(clip, { clipPath: this.insetOf(rect), duration: 0.8, ease: 'expo.inOut', onComplete: done });
      else gsap.to(clip, { autoAlpha: 0, scale: 0.97, duration: 0.45, ease: 'power2.in', onComplete: done });
    });
  }

  /* ------------------------------ navigate ------------------------------ */
  step(dir: 1 | -1): void { this.goTo((this.index() + dir + this.items().length) % this.items().length, dir); }

  private goTo(next: number, dir: 1 | -1): void {
    if (!this.opened || this.busy || this.closing || next === this.index()) return;
    if (this.scope.reduced) { this.index.set(next); this.preload(next); return; }
    this.busy = true;
    this.scope.run(() => {
      const targets = [this.img().nativeElement, this.cap().nativeElement];
      gsap.to(targets, {
        autoAlpha: 0, x: -dir * 48, duration: 0.3, ease: 'power2.in',
        onComplete: () => {
          this.index.set(next); this.preload(next);
          afterNextRender(async () => {
            try { await this.img().nativeElement.decode(); } catch { /* ignore decode errors */ }
            gsap.fromTo(targets, { autoAlpha: 0, x: dir * 48 }, { autoAlpha: 1, x: 0, duration: 0.7, ease: 'expo.out', clearProps: 'transform', onComplete: () => { this.busy = false; } });
          }, { injector: this.injector });
        },
      });
    });
  }

  /* ------------------------------ input ------------------------------ */
  protected onCancel(e: Event): void { e.preventDefault(); this.close(); } // Esc: run our animated close instead
  protected onKey(e: KeyboardEvent): void {
    if (e.key === 'ArrowRight') { e.preventDefault(); this.step(1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); this.step(-1); }
    else if (e.key === 'Home') { e.preventDefault(); this.goTo(0, -1); }
    else if (e.key === 'End') { e.preventDefault(); this.goTo(this.items().length - 1, 1); }
  }
  protected onBackdrop(e: MouseEvent): void {
    const t = e.target as HTMLElement; // clicks on the empty area around the photo close it
    if (t === this.clip().nativeElement || t.classList.contains('lb__fig')) this.close();
  }
  protected swipeStart(e: PointerEvent): void { this.swipeX = e.clientX; this.swipeY = e.clientY; }
  protected swipeEnd(e: PointerEvent): void {
    const dx = e.clientX - this.swipeX, dy = e.clientY - this.swipeY;
    if (e.pointerType !== 'mouse' && Math.abs(dx) > 60 && Math.abs(dy) < 90) this.step(dx < 0 ? 1 : -1);
  }

  /* ------------------------------ helpers ------------------------------ */
  private preload(i: number): void {
    const n = this.items().length;
    for (const k of [(i + 1) % n, (i - 1 + n) % n]) new Image().src = this.items()[k].src;
  }
  private visible(r: DOMRect): boolean { return r.bottom > 0 && r.right > 0 && r.top < window.innerHeight && r.left < window.innerWidth && r.width > 0; }
  private insetOf(r: DOMRect): string {
    return `inset(${Math.max(0, r.top)}px ${Math.max(0, window.innerWidth - r.right)}px ${Math.max(0, window.innerHeight - r.bottom)}px ${Math.max(0, r.left)}px round 4px)`;
  }
}
