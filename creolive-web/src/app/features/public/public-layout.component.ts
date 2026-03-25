import { Component, inject, OnInit } from '@angular/core';
import { HeroSectionComponent } from './sections/hero/hero-section.component';
import { AboutSectionComponent } from './sections/about/about-section.component';
import { ServicesSectionComponent } from './sections/services/services-section.component';
import { PortfolioSectionComponent } from './sections/portfolio/portfolio-section.component';
import { WhyChooseUsSectionComponent } from './sections/why-choose-us/why-choose-us-section.component';
import { TestimonialsSectionComponent } from './sections/testimonials/testimonials-section.component';
import { NavbarComponent } from '../../shared/components/navbar/navbar.component';
import { NavService } from '../../core/services/nav.service';

@Component({
  selector: 'app-public-layout',
  standalone: true,
  imports: [NavbarComponent, HeroSectionComponent, AboutSectionComponent, ServicesSectionComponent, PortfolioSectionComponent, WhyChooseUsSectionComponent, TestimonialsSectionComponent],
  template: `
    <app-navbar [navItems]="navService.navItems()" />
    <main>
      <app-hero-section />
      <app-about-section />
      <app-services-section />
      <app-portfolio-section />
      <app-why-choose-us-section />
      <app-testimonials-section />
      <!-- Additional sections will be added in subsequent stories -->
    </main>
  `,
  styles: [`
    main { padding-top: 72px; }
  `],
})
export class PublicLayoutComponent implements OnInit {
  readonly navService = inject(NavService);

  ngOnInit(): void {
    this.navService.load();
  }
}
