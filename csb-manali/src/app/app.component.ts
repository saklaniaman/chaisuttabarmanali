import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NavbarComponent } from './shared/components/navbar/navbar.component';
import { FooterComponent } from './shared/components/footer/footer.component';
import { CustomCursorComponent } from './shared/components/custom-cursor/custom-cursor.component';
import { LoadingScreenComponent } from './shared/components/loading-screen/loading-screen.component';

@Component({
  selector: 'app-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, NavbarComponent, FooterComponent, CustomCursorComponent, LoadingScreenComponent],
  template: `
    <a class="skip-link" href="#main">Skip to content</a>
    <app-loading-screen />
    <app-custom-cursor />
    <app-navbar />
    <main id="main"><router-outlet /></main>
    <app-footer />
  `,
})
export class AppComponent {}
