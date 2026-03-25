import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [RouterOutlet],
  template: `
    <div class="admin-shell">
      <!-- Admin sidebar and header will be added in US-05-01 -->
      <main class="admin-shell__main">
        <router-outlet />
      </main>
    </div>
  `,
  styles: [`
    .admin-shell { display: flex; min-height: 100vh; background: var(--bg-page); }
    .admin-shell__main { flex: 1; }
  `],
})
export class AdminLayoutComponent {}
