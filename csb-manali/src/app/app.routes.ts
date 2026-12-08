import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    title: 'Chai Sutta Bar · Manali',
    // Lazy: the home feature (and its GSAP-driven sections) is its own chunk.
    loadComponent: () => import('./features/home/home.component').then((m) => m.HomeComponent),
  },
  { path: '**', redirectTo: '' },
];
