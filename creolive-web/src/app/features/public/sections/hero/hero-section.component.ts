import { Component, inject, OnInit, computed, signal } from '@angular/core';
import { NgIf, NgFor } from '@angular/common';
import { LucideAngularModule, ChevronDown, Zap, Globe, BrainCircuit } from 'lucide-angular';
import { SiteSettingsService } from '../../../../core/services/site-settings.service';
import { SkeletonComponent } from '../../../../shared/components/skeleton/skeleton.component';
import { CounterDirective } from '../../../../shared/directives/counter.directive';
import { ParticlesBgComponent } from '../../../../shared/components/particles-bg/particles-bg.component';

@Component({
  selector: 'app-hero-section',
  standalone: true,
  imports: [NgIf, NgFor, LucideAngularModule, SkeletonComponent, CounterDirective, ParticlesBgComponent],
  template: `
    <section class="hero" id="hero" aria-label="Hero">

      <!-- ── Video background ─────────────────────────────────────── -->
      <div class="hero__video-wrap" aria-hidden="true">
        <video
          class="hero__video"
          autoplay [muted]="true" loop playsinline
          poster="images/hero-poster.webp"
        >
          <source src="videos/hero-bg.mp4" type="video/mp4" />
        </video>
        <!-- Dark overlay so text stays readable -->
        <div class="hero__video-overlay"></div>
      </div>

      <!-- ── Particle canvas (above video) ─────────────────────────── -->
      <app-particles-bg />

      <!-- ── Animated gradient blobs ────────────────────────────────── -->
      <div class="hero__blobs" aria-hidden="true">
        <div class="hero__blob hero__blob--1"></div>
        <div class="hero__blob hero__blob--2"></div>
        <div class="hero__blob hero__blob--3"></div>
      </div>

      <!-- ── Grid + scanlines ───────────────────────────────────────── -->
      <div class="hero__grid"      aria-hidden="true"></div>
      <div class="hero__scanlines" aria-hidden="true"></div>

      <!-- ── Content ────────────────────────────────────────────────── -->
      <div class="hero__inner">
        <div class="hero__content">

          <!-- Logo mark -->
          <div class="hero__logo-wrap" aria-hidden="true">
            <img
              src="images/main-mini-logo.png"
              alt="CREOLIVE DIGITAL"
              class="hero__logo"
            />
          </div>

          <!-- Eyebrow -->
          <div class="hero__eyebrow">
            <span class="hero__eyebrow-dot"></span>
            <span class="hero__eyebrow-text">{{ settings.settings()?.tagline || 'AI-Powered Digital Agency' }}</span>
          </div>

          <!-- Headline -->
          <div *ngIf="settings.loading(); else headline" class="hero__skeleton-headline">
            <app-skeleton width="90%" height="68px" variant="text" />
            <app-skeleton width="65%" height="68px" variant="text" />
          </div>
          <ng-template #headline>
            <h1 class="hero__headline">
              <span
                *ngFor="let part of headlineParts()"
                [class]="part.glow ? 'hero__headline-line hero__headline-line--glow' : 'hero__headline-line'"
              >{{ part.text }}</span>
            </h1>
          </ng-template>

          <!-- Subheadline -->
          <p *ngIf="!settings.loading()" class="hero__sub">
            {{ settings.settings()?.heroSubheadline || 'From AI-powered web apps to conversion-optimised designs — CREOLIVE DIGITAL turns your vision into a digital powerhouse.' }}
          </p>

          <!-- CTAs -->
          <div class="hero__ctas">
            <button class="hero__cta-primary" (click)="scrollTo('contact')" type="button">
              <span class="hero__cta-shine"></span>
              <lucide-icon [img]="zapIcon" size="18" aria-hidden="true" />
              Let's Build Together
            </button>
            <button class="hero__cta-ghost" (click)="scrollTo('portfolio')" type="button">
              <span>View Our Work</span>
              <span class="hero__cta-arrow">→</span>
            </button>
          </div>

          <!-- Floating tech chips -->
          <div class="hero__chips" aria-hidden="true">
            <span class="hero__chip">
              <lucide-icon [img]="brainIcon" size="14" /> AI-Powered
            </span>
            <span class="hero__chip hero__chip--2">
              <lucide-icon [img]="globeIcon" size="14" /> Global Reach
            </span>
            <span class="hero__chip hero__chip--3">
              <lucide-icon [img]="zapIcon" size="14" /> Fast Delivery
            </span>
          </div>
        </div>

        <!-- Stats bar -->
        <div class="hero__stats" *ngIf="!settings.loading()">
          <div class="hero__stat">
            <div class="hero__stat-value-wrap">
              <span class="hero__stat-value" [appCounter]="settings.settings()?.projectsCount ?? 120"></span>
              <span class="hero__stat-suffix">+</span>
            </div>
            <span class="hero__stat-label">Projects Done</span>
          </div>
          <div class="hero__stat-divider"></div>
          <div class="hero__stat">
            <div class="hero__stat-value-wrap">
              <span class="hero__stat-value" [appCounter]="settings.settings()?.clientsCount ?? 85"></span>
              <span class="hero__stat-suffix">+</span>
            </div>
            <span class="hero__stat-label">Happy Clients</span>
          </div>
          <div class="hero__stat-divider"></div>
          <div class="hero__stat">
            <div class="hero__stat-value-wrap">
              <span class="hero__stat-value" [appCounter]="settings.settings()?.yearsExperience ?? 8"></span>
              <span class="hero__stat-suffix">+</span>
            </div>
            <span class="hero__stat-label">Years Experience</span>
          </div>
          <div class="hero__stat-divider"></div>
          <div class="hero__stat">
            <div class="hero__stat-value-wrap">
              <span class="hero__stat-value" [appCounter]="settings.settings()?.satisfactionRate ?? 98"></span>
              <span class="hero__stat-suffix">%</span>
            </div>
            <span class="hero__stat-label">Satisfaction Rate</span>
          </div>
        </div>
        <div class="hero__stats-skeleton" *ngIf="settings.loading()">
          <app-skeleton width="100%" height="90px" variant="rect" />
        </div>
      </div>

      <!-- Scroll indicator -->
      <div class="hero__scroll" aria-hidden="true">
        <div class="hero__scroll-line"></div>
        <lucide-icon [img]="chevronDown" size="20" />
      </div>
    </section>
  `,
  styleUrl: './hero-section.component.scss',
})
export class HeroSectionComponent implements OnInit {
  readonly settings = inject(SiteSettingsService);

  readonly headlineParts = computed(() => {
    const raw = this.settings.settings()?.heroHeadline
      || 'We Build Digital **Experiences** That Drive Growth';
    // Split on **glow** markers — produces alternating normal/glow segments
    const parts: { text: string; glow: boolean }[] = [];
    const regex = /\*\*(.+?)\*\*/g;
    let last = 0;
    let match: RegExpExecArray | null;
    while ((match = regex.exec(raw)) !== null) {
      if (match.index > last) parts.push({ text: raw.slice(last, match.index).trim(), glow: false });
      parts.push({ text: match[1], glow: true });
      last = match.index + match[0].length;
    }
    if (last < raw.length) parts.push({ text: raw.slice(last).trim(), glow: false });
    return parts.filter(p => p.text);
  });

  readonly chevronDown = ChevronDown;
  readonly zapIcon = Zap;
  readonly globeIcon = Globe;
  readonly brainIcon = BrainCircuit;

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
