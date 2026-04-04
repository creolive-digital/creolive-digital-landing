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
          <a routerLink="/admin/dashboard" class="sidebar__logo-link">
            <img src="images/main-full-logo.png" alt="CREOLIVE DIGITAL" class="sidebar__logo-full" />
          </a>
        } @else {
          <a routerLink="/admin/dashboard" class="sidebar__logo-link sidebar__logo-link--mini">
            <img src="images/main-mini-logo.png" alt="CD" class="sidebar__logo-mini" />
          </a>
        }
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
      >
        <lucide-icon
          [img]="layout.sidebarCollapsed() ? ChevronRightIcon : ChevronLeftIcon"
          size="16"
          aria-hidden="true"
        />
        @if (!layout.sidebarCollapsed()) {
          <span class="sidebar__collapse-label">Collapse</span>
        }
      </button>
    </aside>
  `,
  styles: [`
    /* ── Backdrop ───────────────────────────────────────────────────────── */
    .sidebar-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(0,0,0,.6);
      backdrop-filter: blur(4px);
      z-index: 199;
      display: none;
    }
    @media (max-width: 767px) {
      .sidebar-backdrop { display: block; }
    }

    /* ── Sidebar shell ──────────────────────────────────────────────────── */
    .sidebar {
      position: fixed;
      top: 0; left: 0;
      height: 100vh;
      width: 240px;
      background: #020c18;
      border-right: 1px solid rgba(0,212,255,0.08);
      display: flex;
      flex-direction: column;
      transition: width .25s cubic-bezier(0.16,1,0.3,1), transform .25s cubic-bezier(0.16,1,0.3,1);
      z-index: 200;
      overflow: hidden;
    }

    .sidebar--collapsed { width: 64px; }

    @media (max-width: 767px) {
      .sidebar { transform: translateX(-100%); box-shadow: 8px 0 40px rgba(0,0,0,.6); width: 260px; }
      .sidebar--open { transform: translateX(0); }
      .sidebar__collapse-btn { display: none; }
    }
    @media (min-width: 768px) and (max-width: 1023px) {
      .sidebar { width: 64px; }
      .sidebar__mobile-close { display: none; }
    }
    @media (min-width: 1024px) {
      .sidebar__mobile-close { display: none; }
    }

    /* ── Logo area ──────────────────────────────────────────────────────── */
    .sidebar__logo {
      height: 64px;
      padding: 0 1rem;
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-bottom: 1px solid rgba(0,212,255,0.08);
      flex-shrink: 0;
    }

    .sidebar__logo-link {
      display: flex;
      align-items: center;
      text-decoration: none;
      flex: 1;
      min-width: 0;
    }
    .sidebar__logo-link--mini { justify-content: center; }

    .sidebar__logo-full {
      height: 32px;
      width: auto;
      object-fit: contain;
      max-width: 160px;
    }
    .sidebar__logo-mini {
      height: 34px;
      width: 34px;
      object-fit: contain;
      border-radius: 6px;
    }

    .sidebar__mobile-close {
      background: transparent;
      border: none;
      color: rgba(255,255,255,.5);
      cursor: pointer;
      padding: 6px;
      display: flex;
      align-items: center;
      border-radius: 6px;
      flex-shrink: 0;
      transition: color .15s, background .15s;
    }
    .sidebar__mobile-close:hover { color: #fff; background: rgba(255,255,255,.08); }

    /* ── Nav ────────────────────────────────────────────────────────────── */
    .sidebar__nav {
      flex: 1;
      padding: 0.625rem 0.5rem;
      overflow-y: auto;
      overflow-x: hidden;
      scrollbar-width: none;
    }
    .sidebar__nav::-webkit-scrollbar { display: none; }
    .sidebar__nav ul {
      list-style: none;
      margin: 0; padding: 0;
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .sidebar__link {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding: 0.6rem 0.75rem;
      color: rgba(255,255,255,.55);
      text-decoration: none;
      font-size: 0.84rem;
      font-weight: 500;
      font-family: 'Oxanium', sans-serif;
      border-radius: 8px;
      border: 1px solid transparent;
      transition: background .15s, color .15s, border-color .15s;
      white-space: nowrap;
    }
    .sidebar__link:hover { background: rgba(255,255,255,.07); color: #fff; }
    .sidebar__link--active {
      background: linear-gradient(135deg, rgba(0,212,255,0.15) 0%, rgba(74,222,128,0.08) 100%) !important;
      color: #00d4ff !important;
      border-color: rgba(0,212,255,0.2) !important;
    }
    .sidebar__link--active .sidebar__icon {
      color: #00d4ff;
      filter: drop-shadow(0 0 6px rgba(0,212,255,0.5));
    }
    .sidebar__icon { flex-shrink: 0; }

    .sidebar--collapsed .sidebar__link { padding: 0.65rem; justify-content: center; gap: 0; }

    /* ── Collapse button ────────────────────────────────────────────────── */
    .sidebar__collapse-btn {
      height: 44px;
      padding: 0 0.75rem;
      display: flex;
      align-items: center;
      gap: 0.5rem;
      background: transparent;
      border: none;
      border-top: 1px solid rgba(0,212,255,0.08);
      color: rgba(255,255,255,.35);
      cursor: pointer;
      flex-shrink: 0;
      font-family: 'Oxanium', sans-serif;
      font-size: 0.75rem;
      font-weight: 500;
      transition: color .15s, background .15s;
      white-space: nowrap;
      overflow: hidden;
    }
    .sidebar__collapse-btn:hover { background: rgba(255,255,255,.04); color: rgba(255,255,255,.7); }
  `],
})
export class AdminSidebarComponent {
  readonly layout = inject(LayoutService);

  protected readonly XIcon = X;
  protected readonly ChevronLeftIcon = ChevronLeft;
  protected readonly ChevronRightIcon = ChevronRight;

  readonly navItems: NavItem[] = [
    { label: 'Dashboard',    icon: LayoutDashboard,   route: '/admin/dashboard' },
    { label: 'Navigation',   icon: Navigation,         route: '/admin/navigation' },
    { label: 'Services',     icon: Briefcase,          route: '/admin/services' },
    { label: 'Portfolio',    icon: Image,              route: '/admin/portfolio' },
    { label: 'Testimonials', icon: MessageSquareQuote, route: '/admin/testimonials' },
    { label: 'Social Media', icon: Share2,             route: '/admin/social-media' },
    { label: 'Site Settings',icon: Settings,           route: '/admin/settings' },
    { label: 'Blog',         icon: BookOpen,           route: '/admin/blog' },
    { label: 'Leads',        icon: Inbox,              route: '/admin/leads' },
  ];

  @HostListener('document:keydown.escape')
  onEscape(): void { this.layout.closeMobileDrawer(); }
}
