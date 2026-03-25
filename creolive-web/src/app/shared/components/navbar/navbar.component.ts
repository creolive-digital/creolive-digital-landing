import {
  Component, Input, inject, signal, computed,
  HostListener, OnInit, OnDestroy, PLATFORM_ID,
} from '@angular/core';
import { isPlatformBrowser, NgFor, NgClass } from '@angular/common';
import { LucideAngularModule, Menu, X } from 'lucide-angular';
import { ThemeService } from '../../../core/services/theme.service';
import { ThemeToggleComponent } from '../theme-toggle/theme-toggle.component';
import { ButtonComponent } from '../button/button.component';

export interface NavItem {
  label: string;
  anchor: string; // e.g. 'about', 'services'
}

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [NgFor, NgClass, LucideAngularModule, ThemeToggleComponent, ButtonComponent],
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
            [src]="isDark() ? 'images/logo-full.png' : 'images/logo-full-l.png'"
            alt="Creolive Digital"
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
                href="{{ '#' + item.anchor }}"
                (click)="scrollTo($event, item.anchor)"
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
          >Let's Build Together</app-button>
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
          [src]="isDark() ? 'images/logo-full.png' : 'images/logo-full-l.png'"
          alt="Creolive Digital"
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
            href="{{ '#' + item.anchor }}"
            (click)="scrollTo($event, item.anchor)"
          >{{ item.label }}</a>
        </li>
      </ul>

      <div class="drawer__footer">
        <app-button variant="primary" size="md" [fullWidth]="true" (click)="scrollTo($event, 'contact')">
          Let's Build Together
        </app-button>
      </div>
    </nav>
  `,
  styleUrl: './navbar.component.scss',
})
export class NavbarComponent implements OnInit, OnDestroy {
  @Input() navItems: NavItem[] = [];

  private readonly themeService = inject(ThemeService);
  private readonly platformId = inject(PLATFORM_ID);

  readonly scrolled = signal(false);
  readonly drawerOpen = signal(false);
  readonly activeSection = signal('');

  readonly isDark = computed(() => this.themeService.theme() === 'dark');

  readonly menuIcon = Menu;
  readonly closeIcon = X;

  private observers: IntersectionObserver[] = [];

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.initScrollSpy();
    }
  }

  ngOnDestroy(): void {
    this.observers.forEach(o => o.disconnect());
  }

  @HostListener('window:scroll')
  onWindowScroll(): void {
    this.scrolled.set(window.scrollY > 80);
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

  scrollTo(event: Event, anchor: string): void {
    event.preventDefault();
    this.closeDrawer();
    const el = document.getElementById(anchor);
    if (el) {
      const offset = 72; // navbar height
      const top = el.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    }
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
