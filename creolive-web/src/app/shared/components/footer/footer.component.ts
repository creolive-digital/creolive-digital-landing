import { Component, inject, OnInit, signal } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { ApiService } from '../../../core/services/api.service';
import { NavService } from '../../../core/services/nav.service';
import { SiteSettingsService } from '../../../core/services/site-settings.service';
import { Service } from '../../../core/models/service.model';
import { SocialMedia } from '../../../core/models/social-media.model';
import { ThemeService } from '../../../core/services/theme.service';

// Social brand colors
const BRAND_COLORS: Record<string, string> = {
  facebook:  '#1877F2',
  youtube:   '#FF0000',
  linkedin:  '#0A66C2',
  tiktok:    '#010101',
  x:         '#000000',
  twitter:   '#000000',
  instagram: '#E4405F',
};

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [NgFor, NgIf],
  template: `
    <footer class="footer" role="contentinfo">
      <div class="footer__inner">

        <!-- Col 1: Brand -->
        <div class="footer__col footer__col--brand">
          <a href="#" class="footer__logo-link" (click)="scrollTop($event)" aria-label="CREOLIVE DIGITAL — home">
            <img
              [src]="siteSettings.settings()?.logoLightUrl || 'images/main-full-logo.png'"
              [alt]="siteSettings.settings()?.siteTitle || 'CREOLIVE DIGITAL'"
              class="footer__logo"
              width="140"
              height="36"
            />
          </a>
          <p class="footer__tagline">
            {{ siteSettings.settings()?.tagline || 'AI-Powered Digital Experiences That Drive Growth.' }}
          </p>
          <p class="footer__desc">
            We build intelligent, high-converting digital solutions for forward-thinking businesses worldwide.
          </p>
          <!-- Social icons -->
          <div *ngIf="socialLinks().length" class="footer__social">
            <a
              *ngFor="let link of socialLinks()"
              [href]="link.url"
              target="_blank"
              rel="noopener noreferrer"
              class="footer__social-link"
              [style.--brand-color]="brandColor(link.platform)"
              [attr.aria-label]="link.platform"
            >{{ link.platform.charAt(0).toUpperCase() }}</a>
          </div>
        </div>

        <!-- Col 2: Services -->
        <div class="footer__col">
          <h3 class="footer__col-title">Services</h3>
          <ul class="footer__list" role="list">
            <li *ngFor="let svc of services().slice(0, 6)" class="footer__list-item">
              <a href="#services" class="footer__link" (click)="smoothScroll($event, 'services')">
                {{ svc.title }}
              </a>
            </li>
          </ul>
        </div>

        <!-- Col 3: Navigation -->
        <div class="footer__col">
          <h3 class="footer__col-title">Navigation</h3>
          <ul class="footer__list" role="list">
            <li *ngFor="let item of navService.navItems()" class="footer__list-item">
              <a [href]="'#' + item.anchor" class="footer__link" (click)="smoothScroll($event, item.anchor)">
                {{ item.label }}
              </a>
            </li>
          </ul>
        </div>

        <!-- Col 4: Contact -->
        <div class="footer__col">
          <h3 class="footer__col-title">Contact</h3>
          <ul class="footer__list" role="list">
            <li class="footer__list-item">
              <a [href]="'mailto:' + (siteSettings.settings()?.contactEmail || 'hello@creolivedigital.com')" class="footer__link">
                {{ siteSettings.settings()?.contactEmail || 'hello&#64;creolivedigital.com' }}
              </a>
            </li>
            <li class="footer__list-item">
              <a [href]="'tel:' + (siteSettings.settings()?.contactPhone || '')" class="footer__link">
                {{ siteSettings.settings()?.contactPhone || '+1 (234) 567-8900' }}
              </a>
            </li>
            <li class="footer__list-item">
              <span class="footer__link">{{ siteSettings.settings()?.address || 'Remote-First · Global' }}</span>
            </li>
          </ul>
        </div>

      </div>

      <!-- Bottom bar -->
      <div class="footer__bottom">
        <p class="footer__copyright">
          © {{ year }} {{ siteSettings.settings()?.siteTitle || 'CREOLIVE DIGITAL' }}. All rights reserved.
        </p>
        <p class="footer__credit">
          Built with ♥ by CREOLIVE DIGITAL
        </p>
      </div>
    </footer>
  `,
  styleUrl: './footer.component.scss',
})
export class FooterComponent implements OnInit {
  private readonly api = inject(ApiService);
  readonly navService = inject(NavService);
  readonly siteSettings = inject(SiteSettingsService);

  readonly services = signal<Service[]>([]);
  readonly socialLinks = signal<SocialMedia[]>([]);
  readonly year = new Date().getFullYear();

  ngOnInit(): void {
    this.api.get<Service[]>('/services').subscribe({
      next: data => this.services.set(data.filter(s => s.isActive).sort((a, b) => a.sortOrder - b.sortOrder)),
      error: () => {},
    });
    this.api.get<SocialMedia[]>('/social-media').subscribe({
      next: data => this.socialLinks.set(data.filter(s => s.isActive)),
      error: () => {},
    });
  }

  brandColor(platform: string): string {
    return BRAND_COLORS[platform.toLowerCase()] ?? '#888';
  }

  scrollTop(event: Event): void {
    event.preventDefault();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  smoothScroll(event: Event, anchor: string): void {
    event.preventDefault();
    const el = document.getElementById(anchor);
    if (el) {
      const top = el.getBoundingClientRect().top + window.scrollY - 72;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  }
}
