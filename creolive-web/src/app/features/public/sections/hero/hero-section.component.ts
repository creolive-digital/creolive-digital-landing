import { Component, inject, OnInit } from '@angular/core';
import { NgIf } from '@angular/common';
import { LucideAngularModule, ChevronDown } from 'lucide-angular';
import { SiteSettingsService } from '../../../../core/services/site-settings.service';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { SkeletonComponent } from '../../../../shared/components/skeleton/skeleton.component';
import { CounterDirective } from '../../../../shared/directives/counter.directive';

@Component({
  selector: 'app-hero-section',
  standalone: true,
  imports: [NgIf, LucideAngularModule, ButtonComponent, SkeletonComponent, CounterDirective],
  template: `
    <section class="hero" id="home" aria-label="Hero">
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
        <div class="hero__eyebrow reveal">
          <span class="hero__eyebrow-badge">AI-Powered Digital Agency</span>
        </div>

        <!-- Headline -->
        <div *ngIf="settings.loading(); else headline" class="hero__skeleton-headline">
          <app-skeleton width="80%" height="64px" variant="text" />
          <app-skeleton width="55%" height="64px" variant="text" />
        </div>
        <ng-template #headline>
          <h1 class="hero__headline reveal stagger-1">
            {{ settings.settings()?.tagline || 'We Build Digital Experiences That Drive Growth' }}
          </h1>
        </ng-template>

        <!-- Sub-headline -->
        <p *ngIf="!settings.loading()" class="hero__sub reveal stagger-2">
          {{ settings.settings()?.subHeadline || 'From AI-powered web apps to conversion-optimised designs — CREOLIVE DIGITAL turns your vision into a digital powerhouse.' }}
        </p>

        <!-- CTAs -->
        <div class="hero__ctas reveal stagger-3">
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
        <div class="hero__stats reveal stagger-4" *ngIf="!settings.loading()">
          <div class="hero__stat">
            <span
              class="hero__stat-value"
              [appCounter]="settings.settings()?.statProjectsDone ?? 120"
            ></span>
            <span class="hero__stat-suffix">+</span>
            <span class="hero__stat-label">Projects Done</span>
          </div>
          <div class="hero__stat-divider" aria-hidden="true"></div>
          <div class="hero__stat">
            <span
              class="hero__stat-value"
              [appCounter]="settings.settings()?.statHappyClients ?? 85"
            ></span>
            <span class="hero__stat-suffix">+</span>
            <span class="hero__stat-label">Happy Clients</span>
          </div>
          <div class="hero__stat-divider" aria-hidden="true"></div>
          <div class="hero__stat">
            <span
              class="hero__stat-value"
              [appCounter]="settings.settings()?.statYearsExperience ?? 8"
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
