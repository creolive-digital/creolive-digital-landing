import { Component, inject, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AdminSidebarComponent } from './shared/sidebar/admin-sidebar.component';
import { AdminTopbarComponent } from './shared/topbar/admin-topbar.component';
import { LayoutService } from './shared/layout.service';
import { SeoService } from '../../core/services/seo.service';
import { ThemeService } from '../../core/services/theme.service';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [RouterOutlet, AdminSidebarComponent, AdminTopbarComponent],
  template: `
    <div class="admin-shell" [class.admin-shell--collapsed]="layout.sidebarCollapsed()">
      <app-admin-sidebar />

      <div class="admin-shell__body">
        <app-admin-topbar />

        <main class="admin-shell__content" id="main-content">
          <router-outlet />
        </main>
      </div>
    </div>
  `,
  styles: [`
    .admin-shell {
      display: flex;
      min-height: 100vh;
      background: var(--bg-base);
      transition: background var(--duration-moderate) var(--ease-default);
    }

    /* Offset body for the fixed 240px sidebar */
    .admin-shell__body {
      margin-left: 240px;
      flex: 1;
      display: flex;
      flex-direction: column;
      min-width: 0;
      transition: margin-left .25s ease;
    }

    /* Collapsed: 64px sidebar */
    .admin-shell--collapsed .admin-shell__body {
      margin-left: 64px;
    }

    /* Tablet (768–1023): always 64px */
    @media (min-width: 768px) and (max-width: 1023px) {
      .admin-shell__body { margin-left: 64px; }
    }

    /* Mobile: no sidebar offset (sidebar is a drawer) */
    @media (max-width: 767px) {
      .admin-shell__body { margin-left: 0; }
    }

    .admin-shell__content {
      flex: 1;
      padding: var(--space-8, 2rem);
      overflow-y: auto;
    }
  `],
})
export class AdminLayoutComponent implements OnInit {
  readonly layout = inject(LayoutService);
  private seo = inject(SeoService);
  private theme = inject(ThemeService);

  ngOnInit(): void {
    this.seo.setNoindex();
    this.theme.setTheme('light');
  }
}
