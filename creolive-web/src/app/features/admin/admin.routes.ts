import { Routes } from '@angular/router';
import { AdminLayoutComponent } from './admin-layout.component';
import { authGuard } from '../../core/guards/auth.guard';
import { noAuthGuard } from '../../core/guards/no-auth.guard';

export const ADMIN_ROUTES: Routes = [
  {
    path: '',
    component: AdminLayoutComponent,
    canActivate: [authGuard],
    children: [
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full',
      },
      {
        path: 'dashboard',
        data: { title: 'Dashboard' },
        loadComponent: () =>
          import('./dashboard/dashboard.component').then(m => m.DashboardComponent),
      },
      {
        path: 'navigation',
        data: { title: 'Navigation Manager' },
        loadComponent: () =>
          import('./navigation/navigation.component').then(m => m.NavigationComponent),
      },
      {
        path: 'services',
        data: { title: 'Services' },
        loadComponent: () =>
          import('./services/services.component').then(m => m.ServicesComponent),
      },
      {
        path: 'portfolio',
        data: { title: 'Portfolio' },
        loadComponent: () =>
          import('./portfolio/portfolio.component').then(m => m.PortfolioAdminComponent),
      },
      {
        path: 'testimonials',
        data: { title: 'Testimonials' },
        loadComponent: () =>
          import('./testimonials/testimonials.component').then(m => m.TestimonialsAdminComponent),
      },
      {
        path: 'social-media',
        data: { title: 'Social Media' },
        loadComponent: () =>
          import('./social-media/social-media.component').then(m => m.SocialMediaComponent),
      },
      {
        path: 'settings',
        data: { title: 'Site Settings' },
        loadComponent: () =>
          import('./settings/settings.component').then(m => m.SiteSettingsComponent),
      },
      {
        path: 'blog',
        data: { title: 'Blog Posts' },
        loadComponent: () =>
          import('./blog/blog-list.component').then(m => m.BlogListAdminComponent),
      },
      {
        path: 'blog/new',
        data: { title: 'New Post' },
        loadComponent: () =>
          import('./blog/blog-edit.component').then(m => m.BlogEditAdminComponent),
      },
      {
        path: 'blog/:id/edit',
        data: { title: 'Edit Post' },
        loadComponent: () =>
          import('./blog/blog-edit.component').then(m => m.BlogEditAdminComponent),
      },
      {
        path: 'leads',
        data: { title: 'Leads' },
        loadComponent: () =>
          import('./leads/leads.component').then(m => m.LeadsComponent),
      },
    ],
  },
  {
    path: 'login',
    canActivate: [noAuthGuard],
    loadComponent: () =>
      import('./login/login.component').then(m => m.LoginComponent),
  },
];
