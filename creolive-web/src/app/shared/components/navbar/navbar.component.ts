import {
  Component, Input, inject, signal,
  HostListener, OnInit, OnDestroy, PLATFORM_ID,
} from '@angular/core';
import { isPlatformBrowser, NgFor } from '@angular/common';
import { Router } from '@angular/router';
import { LucideAngularModule, Menu, X } from 'lucide-angular';
import { ThemeToggleComponent } from '../theme-toggle/theme-toggle.component';
import { ButtonComponent } from '../button/button.component';
import { SiteSettingsService } from '../../../core/services/site-settings.service';

export interface NavItem {
  label: string;
  anchor: string; // e.g. 'about', 'services'
}

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [NgFor, LucideAngularModule, ThemeToggleComponent, ButtonComponent],
  template: `
    <header
      class="navbar"
      [class.navbar--scrolled]="scrolled()"
      role="banner"
    >
      <div class="navbar__inner">
        <!-- Logo -->
        <a href="#" class="navbar__logo" aria-label="Creolive Digital — home" (click)="scrollTop($event)">
          <img
            [src]="siteSettings.settings()?.logoLightUrl || 'images/main-full-logo.png'"
            [alt]="siteSettings.settings()?.siteTitle || 'Creolive Digital'"
            class="navbar__logo-img"
            width="140"
            height="36"
          />
        </a>

        <!-- Desktop nav -->
        <nav class="navbar__nav" aria-label="Main navigation">
          <ul class="navbar__list" role="list">
            <li *ngFor="let item of navItems" class="navbar__item">
              <a
                class="navbar__link"
                [class.navbar__link--active]="activeSection() === item.anchor"
                [href]="item.anchor.startsWith('/') ? item.anchor : '#' + item.anchor"
                (click)="navigate($event, item.anchor)"
              >{{ item.label }}</a>
            </li>
          </ul>
        </nav>

        <!-- Desktop actions -->
        <div class="navbar__actions">
          <app-theme-toggle />
          <app-button
            class="navbar__cta"
            variant="primary"
            size="sm"
            (click)="scrollTo($event, 'contact')"
          >{{ siteSettings.settings()?.ctaText || "Let's Build Together" }}</app-button>
        </div>

        <!-- Hamburger -->
        <div class="navbar__mobile-actions">
          <app-theme-toggle />
          <button
            class="navbar__hamburger"
            type="button"
            [attr.aria-expanded]="drawerOpen()"
            aria-controls="mobile-drawer"
            [attr.aria-label]="drawerOpen() ? 'Close menu' : 'Open menu'"
            (click)="toggleDrawer()"
          >
            <lucide-icon [img]="drawerOpen() ? closeIcon : menuIcon" size="24" aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>

    <!-- Mobile drawer backdrop -->
    <div
      class="drawer-backdrop"
      [class.drawer-backdrop--visible]="drawerOpen()"
      aria-hidden="true"
      (click)="closeDrawer()"
    ></div>

    <!-- Mobile drawer -->
    <nav
      id="mobile-drawer"
      class="drawer"
      [class.drawer--open]="drawerOpen()"
      aria-label="Mobile navigation"
      [attr.aria-hidden]="!drawerOpen()"
    >
      <div class="drawer__header">
        <img
          [src]="siteSettings.settings()?.logoLightUrl || 'images/main-full-logo.png'"
          [alt]="siteSettings.settings()?.siteTitle || 'Creolive Digital'"
          class="drawer__logo"
          width="120"
          height="30"
        />
        <button
          class="drawer__close"
          type="button"
          aria-label="Close menu"
          (click)="closeDrawer()"
        >
          <lucide-icon [img]="closeIcon" size="22" aria-hidden="true" />
        </button>
      </div>

      <ul class="drawer__list" role="list">
        <li *ngFor="let item of navItems" class="drawer__item">
          <a
            class="drawer__link"
            [class.drawer__link--active]="activeSection() === item.anchor"
            [href]="item.anchor.startsWith('/') ? item.anchor : '#' + item.anchor"
            (click)="navigate($event, item.anchor)"
          >{{ item.label }}</a>
        </li>
      </ul>

      <div class="drawer__footer">
        <app-button variant="primary" size="md" [fullWidth]="true" (click)="scrollTo($event, 'contact')">
          {{ siteSettings.settings()?.ctaText || "Let's Build Together" }}
        </app-button>
      </div>
    </nav>
  `,
  styleUrl: './navbar.component.scss',
})
export class NavbarComponent implements OnInit, OnDestroy {
  @Input() navItems: NavItem[] = [];

  private readonly platformId = inject(PLATFORM_ID);
  private readonly router = inject(Router);
  readonly siteSettings = inject(SiteSettingsService);

  readonly scrolled = signal(false);
  readonly drawerOpen = signal(false);
  readonly activeSection = signal('');

  readonly menuIcon = Menu;
  readonly closeIcon = X;

  private observers: IntersectionObserver[] = [];
  private rafId: number | null = null;

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.initScrollSpy();
    }
  }

  ngOnDestroy(): void {
    this.observers.forEach(o => o.disconnect());
    if (this.rafId !== null) cancelAnimationFrame(this.rafId);
  }

  @HostListener('window:scroll')
  onWindowScroll(): void {
    if (this.rafId !== null) return;
    this.rafId = requestAnimationFrame(() => {
      this.scrolled.set(window.scrollY > 80);
      this.rafId = null;
    });
  }

  @HostListener('window:keydown.escape')
  onEscape(): void {
    this.closeDrawer();
  }

  toggleDrawer(): void {
    this.drawerOpen.update(v => !v);
    document.body.style.overflow = this.drawerOpen() ? 'hidden' : '';
  }

  closeDrawer(): void {
    this.drawerOpen.set(false);
    document.body.style.overflow = '';
  }

  navigate(event: Event, anchor: string): void {
    event.preventDefault();
    this.closeDrawer();
    if (anchor.startsWith('/')) {
      this.router.navigate([anchor]);
    } else {
      const el = document.getElementById(anchor);
      if (el) {
        const offset = 72;
        const top = el.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top, behavior: 'smooth' });
      } else {
        // Element not on current page — navigate to home then scroll
        this.router.navigate(['/']).then(() => {
          setTimeout(() => {
            const target = document.getElementById(anchor);
            if (target) {
              const offset = 72;
              const top = target.getBoundingClientRect().top + window.scrollY - offset;
              window.scrollTo({ top, behavior: 'smooth' });
            }
          }, 100);
        });
      }
    }
  }

  scrollTo(event: Event, anchor: string): void {
    this.navigate(event, anchor);
  }

  scrollTop(event: Event): void {
    event.preventDefault();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  private initScrollSpy(): void {
    const options: IntersectionObserverInit = {
      rootMargin: '-40% 0px -60% 0px',
      threshold: 0,
    };

    this.navItems.forEach(item => {
      const el = document.getElementById(item.anchor);
      if (!el) return;
      const obs = new IntersectionObserver(entries => {
        entries.forEach(e => {
          if (e.isIntersecting) this.activeSection.set(item.anchor);
        });
      }, options);
      obs.observe(el);
      this.observers.push(obs);
    });
  }
}
