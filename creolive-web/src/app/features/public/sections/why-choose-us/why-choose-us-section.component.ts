import { Component, inject } from '@angular/core';
import { NgFor } from '@angular/common';
import { LucideAngularModule, CheckCircle } from 'lucide-angular';
import { SiteSettingsService } from '../../../../core/services/site-settings.service';
import { CounterDirective } from '../../../../shared/directives/counter.directive';
import { RevealDirective } from '../../../../shared/directives/reveal.directive';

interface ValueProp {
  title: string;
  desc: string;
}

const VALUE_PROPS: ValueProp[] = [
  { title: 'AI-Powered Solutions',      desc: 'We leverage the latest AI tools to build smarter, faster, and more effective digital products.' },
  { title: 'Results-Driven Approach',   desc: 'Every decision is backed by data. We measure what matters and optimize for growth.' },
  { title: 'End-to-End Partnership',    desc: 'From strategy to deployment — and beyond — we\'re with you at every step.' },
  { title: 'Transparent Communication', desc: 'No jargon, no black boxes. Clear updates and open collaboration throughout the project.' },
  { title: 'On-Time Delivery',          desc: 'We respect your timeline. Our agile process ensures milestones are hit consistently.' },
];

@Component({
  selector: 'app-why-choose-us-section',
  standalone: true,
  imports: [NgFor, LucideAngularModule, CounterDirective, RevealDirective],
  template: `
    <section class="why" aria-labelledby="why-title">
      <div class="why__inner">

        <!-- Left: stats -->
        <div class="why__stats" appReveal="fadeInLeft">
          <h2 id="why-title" class="why__title">Numbers Don't Lie</h2>

          <div class="why__stat-grid">
            <div class="why__stat">
              <div class="why__stat-value">
                <span [appCounter]="settings.settings()?.projectsCount ?? 120"></span>
                <span class="why__stat-plus">+</span>
              </div>
              <p class="why__stat-label">Projects Delivered</p>
            </div>

            <div class="why__stat">
              <div class="why__stat-value">
                <span [appCounter]="settings.settings()?.clientsCount ?? 85"></span>
                <span class="why__stat-plus">+</span>
              </div>
              <p class="why__stat-label">Happy Clients</p>
            </div>

            <div class="why__stat">
              <div class="why__stat-value">
                <span [appCounter]="settings.settings()?.yearsExperience ?? 8"></span>
                <span class="why__stat-plus">+</span>
              </div>
              <p class="why__stat-label">Years Experience</p>
            </div>

            <div class="why__stat">
              <div class="why__stat-value">
                <span [appCounter]="settings.settings()?.satisfactionRate ?? 98"></span>
                <span class="why__stat-plus">%</span>
              </div>
              <p class="why__stat-label">Client Satisfaction</p>
            </div>
          </div>
        </div>

        <!-- Right: value props -->
        <div class="why__props" appReveal="fadeInRight">
          <h3 class="why__props-title">Why CREOLIVE DIGITAL?</h3>
          <ul class="why__prop-list" role="list">
            <li
              *ngFor="let prop of valueProps; let i = index"
              class="why__prop"
              [style.animation-delay]="(i * 0.15) + 's'"
            >
              <div class="why__prop-icon">
                <lucide-icon [img]="checkIcon" size="18" aria-hidden="true" />
              </div>
              <div>
                <p class="why__prop-title">{{ prop.title }}</p>
                <p class="why__prop-desc">{{ prop.desc }}</p>
              </div>
            </li>
          </ul>
        </div>

      </div>
    </section>
  `,
  styleUrl: './why-choose-us-section.component.scss',
})
export class WhyChooseUsSectionComponent {
  readonly settings = inject(SiteSettingsService);
  readonly checkIcon = CheckCircle;
  readonly valueProps = VALUE_PROPS;
}
