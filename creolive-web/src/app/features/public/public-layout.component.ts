import { Component } from '@angular/core';
import { HeroSectionComponent } from './sections/hero/hero-section.component';
import { NavbarComponent, NavItem } from '../../shared/components/navbar/navbar.component';

@Component({
  selector: 'app-public-layout',
  standalone: true,
  imports: [NavbarComponent, HeroSectionComponent],
  template: `
    <app-navbar [navItems]="navItems" />
    <main>
      <app-hero-section />
      <!-- Additional sections will be added in subsequent stories -->
    </main>
  `,
  styles: [`
    main { padding-top: 72px; }
  `],
})
export class PublicLayoutComponent {
  readonly navItems: NavItem[] = [
    { label: 'About',       anchor: 'about' },
    { label: 'Services',    anchor: 'services' },
    { label: 'Portfolio',   anchor: 'portfolio' },
    { label: 'Blog',        anchor: 'blog' },
    { label: 'Contact',     anchor: 'contact' },
  ];
}
