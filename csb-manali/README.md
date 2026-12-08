# Chai Sutta Bar · Manali Edition (Angular foundation)

Phase 2: architecture, design system and animation infrastructure. Sections beyond a minimal hero and intro come in later phases.

## Run it
Requires Node 20.19+ (or 22.12+) and npm.

```bash
npm install
npm start        # http://localhost:4200
npm run build    # production build in dist/
```
Fonts load from Google Fonts (needs internet). Self-host them before launch.

## Structure
```
src/
  styles/               tokens, breakpoints (SCSS mixins), base, typography, texture
  app/
    core/               motion/gsap-scope.ts, services (motion, device)
    shared/
      components/       navbar, footer, button, custom-cursor, loading-screen, section-label, section-heading
      directives/       appReveal, appParallax
    features/home/      home.component.ts + sections/ (hero, introduction)
    data/  models/  utils/   site data, types, animation helpers + breakpoints
public/                 static assets (favicon, images/)
```

## Rules of the road
- **Tokens first.** Colors, type, spacing, z-index and motion live in `src/styles/_tokens.scss` as CSS variables. Never hard-code hex values in components.
- **Themes.** Wrap a section in `.theme-night | .theme-cream | .theme-snow | .theme-pine | .theme-espresso`.
- **Breakpoints.** `@use 'styles/breakpoints' as bp;` then `@include bp.up(md) { ... }`. Base styles are mobile. sm 600 (tablet), md 900, lg 1200 (desktop), xl 1600 (large).
- **Animations.** In a component: `scope = inject(MotionService).createScope(hostEl)`, then call helpers from `utils/animations.ts` inside `afterNextRender`. Everything is reverted automatically on destroy and runs outside Angular's zone.
- **Reduced motion.** Helpers skip animations when the user prefers reduced motion; global CSS also shortens transitions.
- **New section.** Create `features/home/sections/<name>/`, then add a `@defer (on viewport)` block with an `id` wrapper in `home.component.ts`, and flip `built: true` in `data/site.data.ts`.
- **Images.** Put originals in `public/images/`; ship AVIF/WebP with `srcset`; use `NgOptimizedImage` with explicit width/height; `loading="lazy"` below the fold.
- **Three.js (Phase 5).** `npm i three`, load with a dynamic `import('three')` inside the Kulhad section only.
