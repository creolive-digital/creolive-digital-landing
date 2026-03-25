import { Injectable, inject, signal } from '@angular/core';
import { ApiService } from './api.service';
import { SiteSettings } from '../models/site-settings.model';

@Injectable({ providedIn: 'root' })
export class SiteSettingsService {
  private readonly api = inject(ApiService);

  readonly settings = signal<SiteSettings | null>(null);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  load(): void {
    if (this.settings() || this.loading()) return;
    this.loading.set(true);
    this.api.get<SiteSettings>('/settings').subscribe({
      next: data => { this.settings.set(data); this.loading.set(false); },
      error: () => { this.error.set('Failed to load settings'); this.loading.set(false); },
    });
  }
}
