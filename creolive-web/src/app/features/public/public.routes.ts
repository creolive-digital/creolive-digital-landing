import { Routes } from '@angular/router';
import { PublicLayoutComponent } from './public-layout.component';

export const PUBLIC_ROUTES: Routes = [
  {
    path: '',
    component: PublicLayoutComponent,
  },
  {
    path: 'blog',
    loadComponent: () =>
      import('./blog/blog.component').then(m => m.BlogComponent),
    data: { title: 'Blog' },
  },
  {
    path: 'blog/:slug',
    loadComponent: () =>
      import('./blog/blog-post.component').then(m => m.BlogPostComponent),
  },
];
