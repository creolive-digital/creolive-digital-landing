import { Component, inject, OnInit } from '@angular/core';
import { HeroSectionComponent } from './sections/hero/hero-section.component';
import { AboutSectionComponent } from './sections/about/about-section.component';
import { ServicesSectionComponent } from './sections/services/services-section.component';
import { PortfolioSectionComponent } from './sections/portfolio/portfolio-section.component';
import { WhyChooseUsSectionComponent } from './sections/why-choose-us/why-choose-us-section.component';
import { TestimonialsSectionComponent } from './sections/testimonials/testimonials-section.component';
import { BlogPreviewSectionComponent } from './sections/blog-preview/blog-preview-section.component';
import { ContactSectionComponent } from './sections/contact/contact-section.component';
import { FooterComponent } from '../../shared/components/footer/footer.component';
import { MobileStickyCTAComponent } from '../../shared/components/mobile-sticky-cta/mobile-sticky-cta.component';
import { NavbarComponent } from '../../shared/components/navbar/navbar.component';
import { NavService } from '../../core/services/nav.service';

@Component({
  selector: 'app-public-layout',
  standalone: true,
  imports: [NavbarComponent, HeroSectionComponent, AboutSectionComponent, ServicesSectionComponent, PortfolioSectionComponent, WhyChooseUsSectionComponent, TestimonialsSectionComponent, BlogPreviewSectionComponent, ContactSectionComponent, FooterComponent, MobileStickyCTAComponent],
  template: `
    <app-navbar [navItems]="navService.navItems()" />
    <main>
      <app-hero-section />
      <app-about-section />
      <app-services-section />
      <app-portfolio-section />
      <app-why-choose-us-section />
      <app-testimonials-section />
      <app-blog-preview-section />
      <app-contact-section />
    </main>
    <app-footer />
    <app-mobile-sticky-cta />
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
