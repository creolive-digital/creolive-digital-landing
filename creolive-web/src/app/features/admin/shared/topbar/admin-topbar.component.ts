import {
  Component, inject, signal, HostListener, OnInit,
} from '@angular/core';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs/operators';
import { LucideAngularModule, Menu, ChevronDown, User } from 'lucide-angular';
import { LayoutService } from '../layout.service';
import { LogoutButtonComponent } from '../logout-button/logout-button.component';

@Component({
  selector: 'app-admin-topbar',
  standalone: true,
  imports: [LucideAngularModule, LogoutButtonComponent],
  template: `
    <header class="topbar">
      <!-- Hamburger (mobile / tablet) -->
      <button
        class="topbar__hamburger"
        (click)="layout.openMobileDrawer()"
        aria-label="Open navigation"
      >
        <lucide-icon [img]="MenuIcon" size="20" aria-hidden="true" />
      </button>

      <!-- Page title -->
      <div class="topbar__title-area">
        <h1 class="topbar__title">{{ pageTitle() }}</h1>
      </div>

      <!-- Right side actions -->
      <div class="topbar__actions">
        <div class="user-menu" #userMenu>
          <button
            class="user-menu__trigger"
            (click)="toggleUserMenu()"
            [attr.aria-expanded]="userMenuOpen()"
            aria-haspopup="true"
            aria-label="User menu"
          >
            <div class="user-menu__avatar" aria-hidden="true">
              <lucide-icon [img]="UserIcon" size="16" />
            </div>
            <span class="user-menu__name">Admin</span>
            <lucide-icon
              [img]="ChevronDownIcon"
              size="14"
              class="user-menu__chevron"
              [class.user-menu__chevron--open]="userMenuOpen()"
              aria-hidden="true"
            />
          </button>

          @if (userMenuOpen()) {
            <div class="user-menu__dropdown" role="menu">
              <div class="user-menu__item" role="menuitem">
                <app-logout-button />
              </div>
            </div>
          }
        </div>
      </div>
    </header>
  `,
  styles: [`
    .topbar {
      height: 64px;
      background: var(--bg-elevated);
      border-bottom: 1px solid var(--border-default);
      display: flex;
      align-items: center;
      padding: 0 1.5rem;
      gap: 1rem;
      position: sticky;
      top: 0;
      z-index: 100;
      transition: background var(--duration-moderate) var(--ease-default),
                  border-color var(--duration-moderate) var(--ease-default);
    }

    .topbar__hamburger {
      background: transparent;
      border: none;
      color: var(--text-secondary);
      cursor: pointer;
      padding: 6px;
      border-radius: 8px;
      display: none;
      align-items: center;
      justify-content: center;
      transition: background .15s, color .15s;
    }
    .topbar__hamburger:hover { background: var(--bg-overlay); color: var(--text-primary); }
    @media (max-width: 1023px) { .topbar__hamburger { display: flex; } }

    .topbar__title-area { flex: 1; }
    .topbar__title {
      font-size: 1.1rem;
      font-weight: 700;
      font-family: 'Oxanium', sans-serif;
      color: var(--text-primary);
      margin: 0;
    }

    .topbar__actions {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    /* ── User menu ──────────────────────────────────────────────────────── */
    .user-menu { position: relative; }

    .user-menu__trigger {
      display: flex;
      align-items: center;
      gap: 0.4rem;
      background: transparent;
      border: 1px solid var(--border-default);
      border-radius: 8px;
      padding: 0.35rem 0.65rem;
      cursor: pointer;
      color: var(--text-secondary);
      transition: background .15s, color .15s, border-color .15s;
    }
    .user-menu__trigger:hover { background: var(--bg-overlay); color: var(--text-primary); border-color: var(--border-strong); }
    .user-menu__trigger:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }

    .user-menu__avatar {
      width: 28px; height: 28px;
      border-radius: 50%;
      background: linear-gradient(135deg, #00d4ff, #4ade80);
      color: #000;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .user-menu__name {
      font-size: 0.82rem;
      font-weight: 600;
      font-family: 'Oxanium', sans-serif;
      color: var(--text-primary);
    }
    @media (max-width: 480px) { .user-menu__name { display: none; } }

    .user-menu__chevron { transition: transform .2s; }
    .user-menu__chevron--open { transform: rotate(180deg); }

    .user-menu__dropdown {
      position: absolute;
      top: calc(100% + 6px);
      right: 0;
      background: var(--bg-elevated);
      border: 1px solid var(--border-default);
      border-radius: 10px;
      box-shadow: 0 8px 24px rgba(0,0,0,.15);
      min-width: 160px;
      overflow: hidden;
      animation: dropIn .15s ease;
      z-index: 50;
    }
    @keyframes dropIn {
      from { opacity: 0; transform: translateY(-6px); }
      to   { opacity: 1; transform: translateY(0); }
    }

    .user-menu__item { padding: 0.5rem 0.75rem; }
  `],
})
export class AdminTopbarComponent implements OnInit {
  readonly layout = inject(LayoutService);
  private readonly router = inject(Router);
  private readonly activatedRoute = inject(ActivatedRoute);

  protected readonly MenuIcon = Menu;
  protected readonly ChevronDownIcon = ChevronDown;
  protected readonly UserIcon = User;

  readonly pageTitle = signal('Dashboard');
  readonly userMenuOpen = signal(false);

  @HostListener('document:keydown.escape')
  onEscape(): void { this.userMenuOpen.set(false); }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (!(event.target as HTMLElement).closest('.user-menu')) {
      this.userMenuOpen.set(false);
    }
  }

  ngOnInit(): void {
    this.updateTitle();
    this.router.events
      .pipe(filter(e => e instanceof NavigationEnd))
      .subscribe(() => this.updateTitle());
  }

  toggleUserMenu(): void { this.userMenuOpen.update(v => !v); }

  private updateTitle(): void {
    let route = this.activatedRoute.snapshot;
    while (route.firstChild) route = route.firstChild;
    this.pageTitle.set(route.data?.['title'] ?? 'Admin');
  }
}
