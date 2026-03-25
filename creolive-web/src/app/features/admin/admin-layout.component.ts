import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { LogoutButtonComponent } from './shared/logout-button/logout-button.component';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [RouterOutlet, LogoutButtonComponent],
  template: `
    <div class="admin-shell">
      <!-- Minimal top bar — full admin shell coming in US-05-01 -->
      <header class="admin-topbar">
        <span class="admin-topbar__brand">CreOlive Admin</span>
        <app-logout-button />
      </header>

      <main class="admin-shell__main">
        <router-outlet />
      </main>
    </div>
  `,
  styles: [`
    .admin-shell {
      display: flex;
      flex-direction: column;
      min-height: 100vh;
      background: var(--bg-page, #0f1623);
    }

    .admin-topbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 1.5rem;
      height: 56px;
      background: var(--bg-surface, #1a2332);
      border-bottom: 1px solid rgba(255,255,255,.08);
      flex-shrink: 0;
    }

    .admin-topbar__brand {
      font-size: 0.9rem;
      font-weight: 700;
      color: var(--text-primary, #f1f5f9);
      letter-spacing: 0.02em;
    }

    .admin-shell__main {
      flex: 1;
    }
  `],
})
export class AdminLayoutComponent {}
