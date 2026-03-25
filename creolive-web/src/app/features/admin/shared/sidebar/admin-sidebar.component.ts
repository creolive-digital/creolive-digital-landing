import { Component, inject, HostListener } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { LucideAngularModule, LucideIconData,
  LayoutDashboard, Navigation, Briefcase, Image, MessageSquareQuote,
  Share2, Settings, Inbox, ChevronLeft, ChevronRight, X, BookOpen } from 'lucide-angular';
import { LayoutService } from '../layout.service';

interface NavItem {
  label: string;
  icon: LucideIconData;
  route: string;
}

@Component({
  selector: 'app-admin-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, LucideAngularModule],
  template: `
    <!-- Mobile drawer backdrop -->
    @if (layout.mobileDrawerOpen()) {
      <div class="sidebar-backdrop" (click)="layout.closeMobileDrawer()"></div>
    }

    <aside
      class="sidebar"
      [class.sidebar--collapsed]="layout.sidebarCollapsed()"
      [class.sidebar--open]="layout.mobileDrawerOpen()"
      aria-label="Admin navigation"
    >
      <!-- Logo area -->
      <div class="sidebar__logo">
        @if (!layout.sidebarCollapsed()) {
          <span class="sidebar__brand">CREOLIVE<br><em>DIGITAL</em></span>
        } @else {
          <span class="sidebar__brand-icon">CD</span>
        }
        <!-- Mobile close button -->
        <button
          class="sidebar__mobile-close"
          (click)="layout.closeMobileDrawer()"
          aria-label="Close menu"
        >
          <lucide-icon [img]="XIcon" size="18" aria-hidden="true" />
        </button>
      </div>

      <!-- Nav items -->
      <nav class="sidebar__nav" role="navigation">
        <ul role="list">
          @for (item of navItems; track item.route) {
            <li>
              <a
                class="sidebar__link"
                [routerLink]="item.route"
                routerLinkActive="sidebar__link--active"
                [attr.title]="layout.sidebarCollapsed() ? item.label : null"
                (click)="layout.closeMobileDrawer()"
              >
                <lucide-icon [img]="item.icon" size="18" aria-hidden="true" class="sidebar__icon" />
                @if (!layout.sidebarCollapsed()) {
                  <span class="sidebar__label">{{ item.label }}</span>
                }
              </a>
            </li>
          }
        </ul>
      </nav>

      <!-- Collapse toggle (desktop only) -->
      <button
        class="sidebar__collapse-btn"
        (click)="layout.toggleSidebar()"
        [attr.aria-label]="layout.sidebarCollapsed() ? 'Expand sidebar' : 'Collapse sidebar'"
        [attr.title]="layout.sidebarCollapsed() ? 'Expand' : 'Collapse'"
      >
        <lucide-icon
          [img]="layout.sidebarCollapsed() ? ChevronRightIcon : ChevronLeftIcon"
          size="16"
          aria-hidden="true"
        />
      </button>
    </aside>
  `,
  styles: [`
    /* ── Backdrop ───────────────────────────────────────────────────────── */
    .sidebar-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(0,0,0,.55);
      z-index: 199;
      display: none;
    }
    @media (max-width: 767px) {
      .sidebar-backdrop { display: block; }
    }

    /* ── Sidebar shell ──────────────────────────────────────────────────── */
    .sidebar {
      position: fixed;
      top: 0;
      left: 0;
      height: 100vh;
      width: 240px;
      background: #001429;
      color: #fff;
      display: flex;
      flex-direction: column;
      transition: width .25s ease, transform .25s ease;
      z-index: 200;
      overflow: hidden;
    }

    /* Collapsed (icon-only, 64px) */
    .sidebar--collapsed { width: 64px; }
    .sidebar--collapsed .sidebar__label { display: none; }

    /* Mobile: hide off-screen by default, slide in when open */
    @media (max-width: 767px) {
      .sidebar {
        transform: translateX(-100%);
        box-shadow: 4px 0 20px rgba(0,0,0,.4);
      }
      .sidebar--open { transform: translateX(0); }
      .sidebar__collapse-btn { display: none; }
    }
    @media (min-width: 768px) and (max-width: 1023px) {
      .sidebar { width: 64px; }
      .sidebar__label { display: none !important; }
      .sidebar__mobile-close { display: none; }
    }
    @media (min-width: 1024px) {
      .sidebar__mobile-close { display: none; }
    }

    /* ── Logo area ──────────────────────────────────────────────────────── */
    .sidebar__logo {
      height: 64px;
      padding: 0 1.25rem;
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-bottom: 1px solid rgba(255,255,255,.08);
      flex-shrink: 0;
    }

    .sidebar__brand {
      font-size: 0.78rem;
      font-weight: 800;
      letter-spacing: 0.08em;
      color: #fff;
      line-height: 1.3;
    }
    .sidebar__brand em {
      font-style: normal;
      color: var(--color-primary, #00b4d8);
    }

    .sidebar__brand-icon {
      font-size: 0.85rem;
      font-weight: 800;
      color: var(--color-primary, #00b4d8);
      letter-spacing: 0.05em;
    }

    .sidebar__mobile-close {
      background: transparent;
      border: none;
      color: rgba(255,255,255,.6);
      cursor: pointer;
      padding: 4px;
      display: flex;
      align-items: center;
      border-radius: 6px;
    }
    .sidebar__mobile-close:hover { color: #fff; }

    /* ── Nav ────────────────────────────────────────────────────────────── */
    .sidebar__nav {
      flex: 1;
      padding: 0.75rem 0;
      overflow-y: auto;
      overflow-x: hidden;
    }
    .sidebar__nav ul {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .sidebar__link {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding: 0.6rem 1.25rem;
      color: rgba(255,255,255,.65);
      text-decoration: none;
      font-size: 0.84rem;
      font-weight: 500;
      border-radius: 0;
      transition: background .15s, color .15s;
      white-space: nowrap;
      position: relative;
    }
    .sidebar__link:hover {
      background: rgba(255,255,255,.07);
      color: #fff;
    }
    .sidebar__link--active {
      background: var(--color-primary, #00b4d8) !important;
      color: #fff !important;
    }
    .sidebar__link--active::before {
      content: '';
      position: absolute;
      left: 0;
      top: 0;
      bottom: 0;
      width: 3px;
      background: rgba(255,255,255,.5);
      border-radius: 0 2px 2px 0;
    }

    .sidebar__icon { flex-shrink: 0; }

    /* Collapsed: center icons */
    .sidebar--collapsed .sidebar__link {
      padding: 0.6rem;
      justify-content: center;
    }
    .sidebar--collapsed .sidebar__link::before { display: none; }

    /* ── Collapse button ────────────────────────────────────────────────── */
    .sidebar__collapse-btn {
      height: 44px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: transparent;
      border: none;
      border-top: 1px solid rgba(255,255,255,.08);
      color: rgba(255,255,255,.4);
      cursor: pointer;
      flex-shrink: 0;
      transition: color .15s, background .15s;
    }
    .sidebar__collapse-btn:hover {
      background: rgba(255,255,255,.05);
      color: #fff;
    }
  `],
})
export class AdminSidebarComponent {
  readonly layout = inject(LayoutService);

  protected readonly XIcon = X;
  protected readonly ChevronLeftIcon = ChevronLeft;
  protected readonly ChevronRightIcon = ChevronRight;

  readonly navItems: NavItem[] = [
    { label: 'Dashboard',    icon: LayoutDashboard,      route: '/admin/dashboard' },
    { label: 'Navigation',   icon: Navigation,            route: '/admin/navigation' },
    { label: 'Services',     icon: Briefcase,             route: '/admin/services' },
    { label: 'Portfolio',    icon: Image,                 route: '/admin/portfolio' },
    { label: 'Testimonials', icon: MessageSquareQuote,    route: '/admin/testimonials' },
    { label: 'Social Media', icon: Share2,                route: '/admin/social-media' },
    { label: 'Site Settings',icon: Settings,              route: '/admin/settings' },
    { label: 'Blog',         icon: BookOpen,              route: '/admin/blog' },
    { label: 'Leads',        icon: Inbox,                 route: '/admin/leads' },
  ];

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.layout.closeMobileDrawer();
  }
}
