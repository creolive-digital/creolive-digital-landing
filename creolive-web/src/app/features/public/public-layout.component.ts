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
import { SeoService } from '../../core/services/seo.service';
import { JsonLdService } from '../../core/services/json-ld.service';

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
  private seo    = inject(SeoService);
  private jsonLd = inject(JsonLdService);

  ngOnInit(): void {
    this.navService.load();
    this.seo.set({
      title:       'CREOLIVE DIGITAL — Where Imagination Becomes Real',
      description: 'CREOLIVE DIGITAL is a full-service digital agency specialising in web design, branding, and digital marketing. We turn ideas into impactful digital experiences.',
      type:        'website',
    });
    this.jsonLd.setSchema(this.jsonLd.organizationSchema({
      name:   'CREOLIVE DIGITAL',
      url:    'https://creolive.digital',
      logo:   'https://creolive.digital/assets/images/logo-light.webp',
      sameAs: [],
    }));
  }
}
