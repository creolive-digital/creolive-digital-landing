import { Component, OnInit, OnDestroy, signal, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { LucideAngularModule, ArrowRight } from 'lucide-angular';
import { SiteSettingsService } from '../../../core/services/site-settings.service';

@Component({
  selector: 'app-mobile-sticky-cta',
  standalone: true,
  imports: [LucideAngularModule],
  template: `
    <div
      class="sticky-cta"
      [class.sticky-cta--visible]="visible()"
      aria-hidden="true"
    >
      <button
        type="button"
        class="sticky-cta__btn"
        (click)="scrollToContact()"
        aria-label="Let's Build Together — scroll to contact form"
      >
        {{ siteSettings.settings()?.ctaText || "Let's Build Together" }}
        <lucide-icon [img]="arrowRight" size="18" aria-hidden="true" />
      </button>
    </div>
  `,
  styles: [`
    .sticky-cta {
      display: none;
      position: fixed;
      bottom: 0;
      left: 0;
      right: 0;
      z-index: var(--z-sticky, 100);
      padding: 8px var(--space-4) calc(8px + env(safe-area-inset-bottom));
      background: var(--gradient-cta, linear-gradient(135deg, #0052a5 0%, #00a86b 100%));
      transform: translateY(100%);
      transition: transform 0.3s ease-out;
      box-shadow: 0 -4px 16px rgba(0,0,0,0.15);

      @media (max-width: 767px) {
        display: block;
      }

      &--visible {
        transform: translateY(0);
      }
    }

    .sticky-cta__btn {
      width: 100%;
      height: 48px;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      color: #fff;
      font-size: 0.9375rem;
      font-weight: 700;
      background: none;
      border: none;
      cursor: pointer;
      letter-spacing: 0.01em;
    }

    @media (prefers-reduced-motion: reduce) {
      .sticky-cta { transition: none !important; }
    }
  `],
})
export class MobileStickyCTAComponent implements OnInit, OnDestroy {
  private readonly platformId = inject(PLATFORM_ID);
  readonly siteSettings = inject(SiteSettingsService);
  readonly visible = signal(false);
  readonly arrowRight = ArrowRight;

  private heroObserver: IntersectionObserver | null = null;
  private contactObserver: IntersectionObserver | null = null;
  private heroVisible = true;
  private contactVisible = false;

  ngOnInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;

    this.heroObserver = new IntersectionObserver(entries => {
      this.heroVisible = entries[0].isIntersecting;
      this.updateVisibility();
    }, { threshold: 0 });

    this.contactObserver = new IntersectionObserver(entries => {
      this.contactVisible = entries[0].isIntersecting;
      this.updateVisibility();
    }, { threshold: 0 });

    const hero = document.getElementById('hero');
    const contact = document.getElementById('contact');
    if (hero) this.heroObserver.observe(hero);
    if (contact) this.contactObserver.observe(contact);
  }

  ngOnDestroy(): void {
    this.heroObserver?.disconnect();
    this.contactObserver?.disconnect();
  }

  scrollToContact(): void {
    const el = document.getElementById('contact');
    if (el) {
      const top = el.getBoundingClientRect().top + window.scrollY - 72;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  }

  private updateVisibility(): void {
    this.visible.set(!this.heroVisible && !this.contactVisible);
  }
}
