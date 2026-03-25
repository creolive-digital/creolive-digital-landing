import { Component, inject, OnInit, computed } from '@angular/core';
import { NgIf, NgStyle } from '@angular/common';
import { LucideAngularModule, ChevronDown } from 'lucide-angular';
import { SiteSettingsService } from '../../../../core/services/site-settings.service';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { SkeletonComponent } from '../../../../shared/components/skeleton/skeleton.component';
import { CounterDirective } from '../../../../shared/directives/counter.directive';

@Component({
  selector: 'app-hero-section',
  standalone: true,
  imports: [NgIf, NgStyle, LucideAngularModule, ButtonComponent, SkeletonComponent, CounterDirective],
  template: `
    <section class="hero" id="home" aria-label="Hero" [ngStyle]="heroBg()">
      <!-- Geometric background shapes -->
      <div class="hero__shapes" aria-hidden="true">
        <div class="hero__shape hero__shape--1"></div>
        <div class="hero__shape hero__shape--2"></div>
        <div class="hero__shape hero__shape--3"></div>
        <div class="hero__shape hero__shape--4"></div>
      </div>

      <!-- Logo watermark -->
      <img
        src="images/logo-mini.png"
        alt=""
        class="hero__watermark"
        aria-hidden="true"
      />

      <div class="hero__content">
        <!-- Eyebrow -->
        <div class="hero__eyebrow">
          <span class="hero__eyebrow-badge">AI-Powered Digital Agency</span>
        </div>

        <!-- Headline -->
        <div *ngIf="settings.loading(); else headline" class="hero__skeleton-headline">
          <app-skeleton width="80%" height="64px" variant="text" />
          <app-skeleton width="55%" height="64px" variant="text" />
        </div>
        <ng-template #headline>
          <h1 class="hero__headline">
            {{ settings.settings()?.heroHeadline || 'We Build Digital Experiences That Drive Growth' }}
          </h1>
        </ng-template>

        <!-- Sub-headline -->
        <p *ngIf="!settings.loading()" class="hero__sub">
          {{ settings.settings()?.heroSubheadline || 'From AI-powered web apps to conversion-optimised designs — CREOLIVE DIGITAL turns your vision into a digital powerhouse.' }}
        </p>

        <!-- CTAs -->
        <div class="hero__ctas">
          <app-button
            variant="primary"
            size="lg"
            [ctaPill]="true"
            (click)="scrollTo('contact')"
          >Let's Build Together</app-button>
          <app-button
            variant="ghost"
            size="lg"
            (click)="scrollTo('portfolio')"
          >View Our Work</app-button>
        </div>

        <!-- Stats bar -->
        <div class="hero__stats" *ngIf="!settings.loading()">
          <div class="hero__stat">
            <span
              class="hero__stat-value"
              [appCounter]="settings.settings()?.projectsCount ?? 120"
            ></span>
            <span class="hero__stat-suffix">+</span>
            <span class="hero__stat-label">Projects Done</span>
          </div>
          <div class="hero__stat-divider" aria-hidden="true"></div>
          <div class="hero__stat">
            <span
              class="hero__stat-value"
              [appCounter]="settings.settings()?.clientsCount ?? 85"
            ></span>
            <span class="hero__stat-suffix">+</span>
            <span class="hero__stat-label">Happy Clients</span>
          </div>
          <div class="hero__stat-divider" aria-hidden="true"></div>
          <div class="hero__stat">
            <span
              class="hero__stat-value"
              [appCounter]="settings.settings()?.yearsExperience ?? 8"
            ></span>
            <span class="hero__stat-suffix">+</span>
            <span class="hero__stat-label">Years Experience</span>
          </div>
        </div>
        <div class="hero__stats-skeleton" *ngIf="settings.loading()">
          <app-skeleton width="100%" height="80px" variant="rect" />
        </div>
      </div>

      <!-- Scroll indicator -->
      <div class="hero__scroll-indicator" aria-hidden="true">
        <lucide-icon [img]="chevronDown" size="24" />
      </div>
    </section>
  `,
  styleUrl: './hero-section.component.scss',
})
export class HeroSectionComponent implements OnInit {
  readonly settings = inject(SiteSettingsService);
  readonly chevronDown = ChevronDown;

  readonly heroBg = computed(() => {
    const s = this.settings.settings();
    if (s?.heroBgStyle === 'image' && s.heroBgImageUrl) {
      return {
        'background-image': `url('${s.heroBgImageUrl}')`,
        'background-size': 'cover',
        'background-position': 'center',
      };
    }
    return {};
  });

  ngOnInit(): void {
    this.settings.load();
  }

  scrollTo(anchor: string): void {
    const el = document.getElementById(anchor);
    if (el) {
      const top = el.getBoundingClientRect().top + window.scrollY - 72;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  }
}
