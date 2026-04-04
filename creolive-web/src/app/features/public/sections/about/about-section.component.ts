import { Component, inject } from '@angular/core';
import { NgIf } from '@angular/common';
import { LucideAngularModule, Target, Eye } from 'lucide-angular';
import { SiteSettingsService } from '../../../../core/services/site-settings.service';
import { RevealDirective } from '../../../../shared/directives/reveal.directive';
import { SkeletonComponent } from '../../../../shared/components/skeleton/skeleton.component';

@Component({
  selector: 'app-about-section',
  standalone: true,
  imports: [NgIf, LucideAngularModule, RevealDirective, SkeletonComponent],
  template: `
    <section class="about" id="about" aria-labelledby="about-title">
      <div class="about__inner">

        <!-- Text column -->
        <div class="about__text" appReveal="fadeInLeft">
          <div *ngIf="settings.loading(); else textContent">
            <app-skeleton width="60%" height="40px" variant="text" />
            <div class="about__skeleton-body">
              <app-skeleton width="100%" height="14px" variant="text" />
              <app-skeleton width="93%"  height="14px" variant="text" />
              <app-skeleton width="80%"  height="14px" variant="text" />
              <app-skeleton width="88%"  height="14px" variant="text" />
            </div>
          </div>

          <ng-template #textContent>
            <span class="about__eyebrow">Who We Are</span>
            <h2 id="about-title" class="about__title">
              {{ settings.settings()?.aboutTitle || 'Crafting Digital Experiences With Purpose' }}
            </h2>
            <p class="about__body">
              {{ settings.settings()?.aboutBody || 'CREOLIVE DIGITAL is an AI-powered digital agency helping businesses grow through innovative web development, strategic design, and data-driven marketing. We combine cutting-edge technology with creative excellence to deliver results that matter.' }}
            </p>

            <!-- Mission & Vision cards -->
            <div class="about__cards">
              <div class="about__card">
                <div class="about__card-icon">
                  <lucide-icon [img]="targetIcon" size="22" aria-hidden="true" />
                </div>
                <div>
                  <h3 class="about__card-title">Our Mission</h3>
                  <p class="about__card-desc">
                    {{ settings.settings()?.missionStatement || 'To empower businesses with intelligent digital solutions that create lasting competitive advantages.' }}
                  </p>
                </div>
              </div>

              <div class="about__card">
                <div class="about__card-icon about__card-icon--vision">
                  <lucide-icon [img]="eyeIcon" size="22" aria-hidden="true" />
                </div>
                <div>
                  <h3 class="about__card-title">Our Vision</h3>
                  <p class="about__card-desc">
                    {{ settings.settings()?.visionStatement || 'To be the premier digital partner for forward-thinking businesses across the globe.' }}
                  </p>
                </div>
              </div>
            </div>
          </ng-template>
        </div>

        <!-- Visual column -->
        <div class="about__visual" appReveal="fadeInRight" [revealThreshold]="0.1">
          <div class="about__image-frame">
            <img
              src="images/about-illustration.svg"
              alt="CREOLIVE DIGITAL team collaboration"
              class="about__image"
              loading="lazy"
              onerror="this.src='https://placehold.co/480x540/003c7a/ffffff?text=CREOLIVE+DIGITAL'"
            />
            <div class="about__image-accent" aria-hidden="true"></div>
          </div>
        </div>

      </div>
    </section>
  `,
  styleUrl: './about-section.component.scss',
})
export class AboutSectionComponent {
  readonly settings = inject(SiteSettingsService);
  readonly targetIcon = Target;
  readonly eyeIcon = Eye;
}
