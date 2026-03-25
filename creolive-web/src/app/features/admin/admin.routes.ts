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
        loadComponent: () =>
          import('./dashboard/dashboard.component').then(m => m.DashboardComponent),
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
