import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, HostListener, NgZone, afterNextRender, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { gsap } from 'gsap';
import { NAV_LINKS, SITE } from '../../../data/site.data';
import { MotionService } from '../../../core/services/motion.service';
import { ButtonComponent } from '../button/button.component';

@Component({
  selector: 'app-navbar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, ButtonComponent],
  styleUrl: './navbar.component.scss',
  template: `
    <header class="nav" [class.is-open]="open()">
      <div class="nav__bar">
        <a class="nav__brand" routerLink="/" (click)="close(false)" aria-label="Chai Sutta Bar Manali, home">
          <svg class="nav__mark" viewBox="0 0 40 40" aria-hidden="true" focusable="false">
            <path d="M8 13h24l-3 19q-.4 3-3 3H14q-2.6 0-3-3z" fill="currentColor" />
            <ellipse cx="20" cy="13" rx="12" ry="2.8" fill="#E2A04F" />
          </svg>
          <span class="nav__name">{{ site.name }}</span>
          <span class="nav__edition">{{ site.edition }}</span>
        </a>

        <nav class="nav__links" aria-label="Primary">
          <ul>
            @for (link of links; track link.fragment) {
              <li><a class="nav__link" [routerLink]="['/']" [fragment]="link.fragment">{{ link.label }}</a></li>
            }
          </ul>
        </nav>

        <app-button class="nav__cta" variant="ghost" size="sm" [href]="site.mapsUrl">Directions</app-button>

        <button class="nav__burger" type="button" aria-controls="site-menu" [attr.aria-expanded]="open()" (click)="toggle()">
          <span class="nav__burger-line"></span><span class="nav__burger-line"></span>
          <span class="sr-only">{{ open() ? 'Close menu' : 'Open menu' }}</span>
        </button>
      </div>
    </header>

    <div id="site-menu" class="panel" [class.is-open]="open()" [attr.inert]="open() ? null : ''" role="dialog" aria-label="Site menu">
      <nav aria-label="Mobile">
        <ul>
          @for (link of links; track link.fragment; let i = $index) {
            <li [style.--i]="i"><a class="panel__link" [routerLink]="['/']" [fragment]="link.fragment" (click)="close(false)">{{ link.label }}</a></li>
          }
        </ul>
      </nav>
      <div class="panel__foot">
        <p class="t-caption">{{ site.area }}</p>
        <app-button variant="ghost" size="sm" [href]="site.mapsUrl" [arrow]="true">Directions</app-button>
      </div>
    </div>
  `,
})
export class NavbarComponent {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly motion = inject(MotionService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly zone = inject(NgZone);
  private readonly scope = this.motion.createScope(this.host);

  protected readonly site = SITE;
  protected readonly links = NAV_LINKS;
  protected readonly open = signal(false);

  constructor() {
    afterNextRender(() => {
      const header = this.host.querySelector<HTMLElement>('.nav')!;

      // Scrolled state is a class toggle (no change detection per scroll event).
      const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 48);
      onScroll();
      this.zone.runOutsideAngular(() => window.addEventListener('scroll', onScroll, { passive: true })); // no change detection per scroll event

      // Leaving the mobile layout closes the panel.
      const mq = matchMedia('(min-width: 900px)');
      const onMq = () => mq.matches && this.close(false);
      mq.addEventListener('change', onMq);

      this.destroyRef.onDestroy(() => {
        window.removeEventListener('scroll', onScroll);
        mq.removeEventListener('change', onMq);
      });

      // Entrance, in step with the hero.
      this.scope.run(() => {
        if (this.scope.reduced) return;
        const items = this.host.querySelectorAll('.nav__brand, .nav__link, .nav__cta, .nav__burger');
        const tl = gsap.timeline({ paused: true });
        tl.from(items, { autoAlpha: 0, y: -22, duration: 1.1, stagger: 0.07, ease: 'expo.out' }, 0.4);
        this.motion.onReady(() => tl.play());
      });
    });
  }

  toggle(): void { this.open() ? this.close(true) : this.openMenu(); }

  private openMenu(): void {
    this.open.set(true);
    document.documentElement.classList.add('is-loading'); // scroll lock
    setTimeout(() => this.host.querySelector<HTMLElement>('.panel__link')?.focus(), 60);
  }

  @HostListener('document:keydown.escape')
  onEscape(): void { if (this.open()) this.close(true); }

  close(returnFocus: boolean): void {
    if (!this.open()) return;
    this.open.set(false);
    document.documentElement.classList.remove('is-loading');
    if (returnFocus) this.host.querySelector<HTMLElement>('.nav__burger')?.focus();
  }
}
