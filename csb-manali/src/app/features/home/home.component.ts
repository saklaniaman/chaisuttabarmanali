import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HeroComponent } from './sections/hero/hero.component';
import { IntroductionComponent } from './sections/introduction/introduction.component';
import { StoryComponent } from './sections/story/story.component';
import { ManaliExperienceComponent } from './sections/manali-experience/manali-experience.component';
import { MenuComponent } from './sections/menu/menu.component';
import { KulhadComponent } from './sections/kulhad/kulhad.component';
import { GalleryComponent } from './sections/gallery/gallery.component';
import { TestimonialsComponent } from './sections/testimonials/testimonials.component';
import { LocationComponent } from './sections/location/location.component';
import { CtaComponent } from './sections/cta/cta.component';

/**
 * Home composes the journey. Above-the-fold = eager. Everything below = @defer so its JS,
 * GSAP setup and images load as the visitor approaches. Anchor wrappers (#id) always exist,
 * so menu links work even before a deferred section has rendered.
 *
 * Next phases add:
 * testimonials, location, cta. Add each as a section component and a @defer block here.
 */
@Component({
  selector: 'app-home',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HeroComponent, IntroductionComponent, StoryComponent, ManaliExperienceComponent, MenuComponent, KulhadComponent, GalleryComponent, TestimonialsComponent, LocationComponent, CtaComponent],
  template: `
    <app-hero />
    <div id="intro">
      @defer (on viewport; prefetch on idle) {
        <app-introduction />
      } @placeholder {
        <div style="min-height: 100vh"></div>
      }
    </div>
    <div id="story">
      @defer (on viewport; prefetch on idle) {
        <app-story />
      } @placeholder {
        <div style="min-height: 100vh"></div>
      }
    </div>
    <div id="manali">
      @defer (on viewport; prefetch on idle) {
        <app-manali-experience />
      } @placeholder {
        <div style="min-height: 100vh"></div>
      }
    </div>
    <div id="menu">
      @defer (on viewport; prefetch on idle) {
        <app-menu />
      } @placeholder {
        <div style="min-height: 100vh"></div>
      }
    </div>
    <div id="kulhad">
      @defer (on viewport; prefetch on idle) {
        <app-kulhad />
      } @placeholder {
        <div style="min-height: 100vh"></div>
      }
    </div>
    <div id="gallery">
      @defer (on viewport; prefetch on idle) {
        <app-gallery />
      } @placeholder {
        <div style="min-height: 100vh"></div>
      }
    </div>
    <div id="testimonials">
      @defer (on viewport; prefetch on idle) {
        <app-testimonials />
      } @placeholder {
        <div style="min-height: 80vh"></div>
      }
    </div>
    <div id="location">
      @defer (on viewport; prefetch on idle) {
        <app-location />
      } @placeholder {
        <div style="min-height: 100vh"></div>
      }
    </div>
    <div id="cta">
      @defer (on viewport; prefetch on idle) {
        <app-cta />
      } @placeholder {
        <div style="min-height: 100vh"></div>
      }
    </div>
  `,
})
export class HomeComponent {}
