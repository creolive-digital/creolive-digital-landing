import { Injectable, inject, signal } from '@angular/core';
import { ApiService } from './api.service';
import { NavItem } from '../../shared/components/navbar/navbar.component';

interface ApiNavItem {
  id: number;
  label: string;
  href: string;
  sortOrder: number;
  isVisible: boolean;
}

const FALLBACK_NAV: NavItem[] = [
  { label: 'About',     anchor: 'about' },
  { label: 'Services',  anchor: 'services' },
  { label: 'Portfolio', anchor: 'portfolio' },
  { label: 'Blog',      anchor: 'blog' },
  { label: 'Contact',   anchor: 'contact' },
];

@Injectable({ providedIn: 'root' })
export class NavService {
  private readonly api = inject(ApiService);

  readonly navItems = signal<NavItem[]>(FALLBACK_NAV);
  private loaded = false;

  load(): void {
    if (this.loaded) return;
    this.loaded = true;
    this.api.get<ApiNavItem[]>('/navigation').subscribe({
      next: items => {
        const visible = items
          .filter(i => i.isVisible)
          .sort((a, b) => a.sortOrder - b.sortOrder)
          .map(i => ({ label: i.label, anchor: i.href.replace(/^#/, '') }));
        if (visible.length > 0) this.navItems.set(visible);
      },
      error: () => {
        // Keep fallback — already set
      },
    });
  }
}
