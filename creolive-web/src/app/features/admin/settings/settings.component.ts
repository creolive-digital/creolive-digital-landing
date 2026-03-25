import { Component, OnInit, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { environment } from '../../../../environments/environment';

interface SiteSettings {
  siteTitle: string; tagline: string; logoLightUrl: string; logoDarkUrl: string;
  faviconUrl: string; ctaText: string; heroHeadline: string; heroSubheadline: string;
  heroBgStyle: string; heroBgImageUrl: string; contactEmail: string; contactPhone: string;
  address: string; mapEmbedUrl: string; projectsCount: number; clientsCount: number;
  yearsExperience: number; satisfactionRate: number;
}

type Tab = 'general' | 'hero' | 'contact' | 'stats';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <div class="page-shell">
      <div class="page-header">
        <h1 class="page-title">Site Settings</h1>
        <p class="page-subtitle">Manage global site content, branding, and contact information.</p>
      </div>

      @if (loading()) {
        <div class="skeleton-card"></div>
      } @else {
        <div class="settings-card">
          <!-- Tab bar -->
          <div class="tab-bar" role="tablist">
            @for (t of tabs; track t.key) {
              <button
                class="tab-btn"
                [class.tab-btn--active]="activeTab() === t.key"
                (click)="setTab(t.key)"
                role="tab"
                [attr.aria-selected]="activeTab() === t.key"
              >{{ t.label }}</button>
            }
          </div>

          <!-- General tab -->
          @if (activeTab() === 'general') {
            <form [formGroup]="generalForm" (ngSubmit)="save('general')" class="tab-body">
              <div class="form-row">
                <div class="field">
                  <label class="field__label">Site Title</label>
                  <input type="text" class="form-input" formControlName="siteTitle" placeholder="Creolive Digital" />
                </div>
                <div class="field">
                  <label class="field__label">CTA Button Text</label>
                  <input type="text" class="form-input" formControlName="ctaText" placeholder="Get Started" />
                </div>
              </div>
              <div class="field">
                <label class="field__label">Tagline</label>
                <input type="text" class="form-input" formControlName="tagline" placeholder="We build digital experiences" />
              </div>
              <div class="form-row">
                <div class="field">
                  <label class="field__label">Logo (Light)</label>
                  <input type="url" class="form-input" formControlName="logoLightUrl" placeholder="https://..." />
                  @if (generalForm.get('logoLightUrl')?.value) {
                    <img [src]="generalForm.get('logoLightUrl')?.value" alt="Logo light preview" class="logo-preview logo-preview--light" />
                  }
                </div>
                <div class="field">
                  <label class="field__label">Logo (Dark)</label>
                  <input type="url" class="form-input" formControlName="logoDarkUrl" placeholder="https://..." />
                  @if (generalForm.get('logoDarkUrl')?.value) {
                    <img [src]="generalForm.get('logoDarkUrl')?.value" alt="Logo dark preview" class="logo-preview" />
                  }
                </div>
              </div>
              <div class="field field--half">
                <label class="field__label">Favicon URL</label>
                <input type="url" class="form-input" formControlName="faviconUrl" placeholder="https://..." />
                @if (generalForm.get('faviconUrl')?.value) {
                  <img [src]="generalForm.get('faviconUrl')?.value" alt="Favicon" class="favicon-preview" />
                }
              </div>
              <div class="form-actions">
                <button type="submit" class="btn btn--primary" [disabled]="saving() === 'general'">
                  @if (saving() === 'general') { Saving… } @else { Save General }
                </button>
                @if (saved() === 'general') { <span class="save-ok">Saved!</span> }
              </div>
            </form>
          }

          <!-- Hero tab -->
          @if (activeTab() === 'hero') {
            <form [formGroup]="heroForm" (ngSubmit)="save('hero')" class="tab-body">
              <div class="field">
                <label class="field__label">Hero Headline</label>
                <input type="text" class="form-input" formControlName="heroHeadline" placeholder="We Design. We Build. We Deliver." />
              </div>
              <div class="field">
                <label class="field__label">Hero Sub-headline</label>
                <textarea class="form-input form-textarea" formControlName="heroSubheadline" rows="3" placeholder="A short description..."></textarea>
              </div>
              <div class="field">
                <label class="field__label">Background Style</label>
                <div class="radio-group">
                  <label class="radio-label">
                    <input type="radio" formControlName="heroBgStyle" value="gradient" class="radio-input" />
                    <span>Gradient</span>
                  </label>
                  <label class="radio-label">
                    <input type="radio" formControlName="heroBgStyle" value="image" class="radio-input" />
                    <span>Image</span>
                  </label>
                </div>
              </div>
              @if (heroForm.get('heroBgStyle')?.value === 'image') {
                <div class="field">
                  <label class="field__label">Background Image URL</label>
                  <input type="url" class="form-input" formControlName="heroBgImageUrl" placeholder="https://..." />
                  @if (heroForm.get('heroBgImageUrl')?.value) {
                    <img [src]="heroForm.get('heroBgImageUrl')?.value" alt="Hero bg preview" class="bg-preview" />
                  }
                </div>
              }
              <div class="form-actions">
                <button type="submit" class="btn btn--primary" [disabled]="saving() === 'hero'">
                  @if (saving() === 'hero') { Saving… } @else { Save Hero }
                </button>
                @if (saved() === 'hero') { <span class="save-ok">Saved!</span> }
              </div>
            </form>
          }

          <!-- Contact tab -->
          @if (activeTab() === 'contact') {
            <form [formGroup]="contactForm" (ngSubmit)="save('contact')" class="tab-body">
              <div class="form-row">
                <div class="field">
                  <label class="field__label">Email</label>
                  <input type="email" class="form-input" formControlName="contactEmail" placeholder="hello@example.com" />
                </div>
                <div class="field">
                  <label class="field__label">Phone</label>
                  <input type="tel" class="form-input" formControlName="contactPhone" placeholder="+1 555 000 0000" />
                </div>
              </div>
              <div class="field">
                <label class="field__label">Address</label>
                <input type="text" class="form-input" formControlName="address" placeholder="123 Main St, City, Country" />
              </div>
              <div class="field">
                <label class="field__label">Google Maps Embed URL
                  <span class="field__hint">Paste the <em>src</em> URL from Google Maps embed code</span>
                </label>
                <input type="url" class="form-input" formControlName="mapEmbedUrl" placeholder="https://www.google.com/maps/embed?pb=..." />
              </div>
              <div class="form-actions">
                <button type="submit" class="btn btn--primary" [disabled]="saving() === 'contact'">
                  @if (saving() === 'contact') { Saving… } @else { Save Contact }
                </button>
                @if (saved() === 'contact') { <span class="save-ok">Saved!</span> }
              </div>
            </form>
          }

          <!-- Stats tab -->
          @if (activeTab() === 'stats') {
            <form [formGroup]="statsForm" (ngSubmit)="save('stats')" class="tab-body">
              <div class="form-row form-row--4">
                <div class="field">
                  <label class="field__label">Projects Completed</label>
                  <input type="number" class="form-input" formControlName="projectsCount" min="0" max="9999" />
                </div>
                <div class="field">
                  <label class="field__label">Happy Clients</label>
                  <input type="number" class="form-input" formControlName="clientsCount" min="0" max="9999" />
                </div>
                <div class="field">
                  <label class="field__label">Years Experience</label>
                  <input type="number" class="form-input" formControlName="yearsExperience" min="0" max="100" />
                </div>
                <div class="field">
                  <label class="field__label">Satisfaction Rate</label>
                  <div class="input-suffix-wrap">
                    <input type="number" class="form-input form-input--suffix" formControlName="satisfactionRate" min="0" max="100" />
                    <span class="input-suffix">%</span>
                  </div>
                  @if (statsForm.get('satisfactionRate')?.hasError('max')) {
                    <span class="field-error">Max 100%</span>
                  }
                </div>
              </div>
              <div class="form-actions">
                <button type="submit" class="btn btn--primary" [disabled]="saving() === 'stats' || statsForm.invalid">
                  @if (saving() === 'stats') { Saving… } @else { Save Stats }
                </button>
                @if (saved() === 'stats') { <span class="save-ok">Saved!</span> }
              </div>
            </form>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .page-shell { padding: 1.5rem 2rem; max-width: 860px; }
    .page-header { margin-bottom: 1.5rem; }
    .page-title { font-size: 1.5rem; font-weight: 700; color: var(--text-primary, #111); margin: 0 0 0.25rem; }
    .page-subtitle { font-size: 0.875rem; color: var(--text-secondary, #6b7280); margin: 0; }

    .skeleton-card { height: 400px; background: #e5e7eb; border-radius: 12px; animation: shimmer 1.5s infinite; }
    @keyframes shimmer { 0%,100%{opacity:1} 50%{opacity:.5} }

    .settings-card { background: #fff; border: 1px solid #e5e7eb; border-radius: 12px; overflow: hidden; }

    .tab-bar { display: flex; border-bottom: 1px solid #e5e7eb; background: #f9fafb; }
    .tab-btn {
      padding: 0.75rem 1.25rem;
      font-size: 0.875rem; font-weight: 600;
      color: #6b7280;
      border: none; background: none; cursor: pointer;
      border-bottom: 2px solid transparent;
      margin-bottom: -1px;
      transition: color 0.15s, border-color 0.15s;
    }
    .tab-btn:hover { color: #003c52; }
    .tab-btn--active { color: #003c52; border-bottom-color: #003c52; }

    .tab-body { padding: 1.5rem; display: flex; flex-direction: column; gap: 1rem; }
    .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
    .form-row--4 { grid-template-columns: repeat(4, 1fr); }
    .field { display: flex; flex-direction: column; gap: 0.375rem; }
    .field--half { max-width: 50%; }
    .field__label { font-size: 0.8rem; font-weight: 600; color: #374151; }
    .field__hint { font-size: 0.75rem; font-weight: 400; color: #9ca3af; margin-left: 0.5rem; }
    .form-input {
      padding: 0.5rem 0.75rem;
      border: 1px solid #d1d5db; border-radius: 6px;
      font-size: 0.875rem; color: #111; background: #fff;
      outline: none; transition: border-color 0.15s;
    }
    .form-input:focus { border-color: #003c52; box-shadow: 0 0 0 3px rgba(0,60,82,.08); }
    .form-textarea { resize: vertical; min-height: 80px; }
    .input-suffix-wrap { position: relative; display: flex; align-items: center; }
    .form-input--suffix { padding-right: 2rem; flex: 1; }
    .input-suffix { position: absolute; right: 0.75rem; color: #6b7280; font-size: 0.875rem; pointer-events: none; }
    .field-error { font-size: 0.75rem; color: #dc2626; }

    .radio-group { display: flex; gap: 1.5rem; }
    .radio-label { display: flex; align-items: center; gap: 0.5rem; font-size: 0.875rem; cursor: pointer; }
    .radio-input { accent-color: #003c52; }

    .logo-preview { max-height: 40px; max-width: 160px; margin-top: 0.25rem; border-radius: 4px; border: 1px solid #e5e7eb; padding: 0.25rem; object-fit: contain; }
    .logo-preview--light { background: #1e293b; }
    .favicon-preview { width: 32px; height: 32px; margin-top: 0.25rem; border-radius: 4px; border: 1px solid #e5e7eb; object-fit: contain; }
    .bg-preview { max-height: 120px; width: 100%; object-fit: cover; border-radius: 6px; margin-top: 0.25rem; border: 1px solid #e5e7eb; }

    .form-actions { display: flex; align-items: center; gap: 1rem; padding-top: 0.5rem; border-top: 1px solid #f3f4f6; margin-top: 0.5rem; }
    .btn { padding: 0.5rem 1.25rem; border-radius: 6px; font-size: 0.875rem; font-weight: 600; cursor: pointer; border: none; }
    .btn--primary { background: #003c52; color: #fff; }
    .btn--primary:disabled { opacity: 0.5; cursor: not-allowed; }
    .save-ok { font-size: 0.875rem; color: #15803d; font-weight: 500; }

    @media (max-width: 640px) {
      .page-shell { padding: 1rem; }
      .form-row, .form-row--4 { grid-template-columns: 1fr; }
      .field--half { max-width: 100%; }
    }
  `],
})
export class SiteSettingsComponent implements OnInit {
  private http = inject(HttpClient);
  private fb   = inject(FormBuilder);
  private api  = environment.apiUrl;

  loading = signal(true);
  saving  = signal<string | null>(null);
  saved   = signal<string | null>(null);
  activeTab = signal<Tab>('general');

  tabs = [
    { key: 'general' as Tab, label: 'General' },
    { key: 'hero'    as Tab, label: 'Hero' },
    { key: 'contact' as Tab, label: 'Contact Info' },
    { key: 'stats'   as Tab, label: 'Stats' },
  ];

  generalForm = this.fb.group({
    siteTitle:    [''],
    tagline:      [''],
    logoLightUrl: [''],
    logoDarkUrl:  [''],
    faviconUrl:   [''],
    ctaText:      [''],
  });

  heroForm = this.fb.group({
    heroHeadline:    [''],
    heroSubheadline: [''],
    heroBgStyle:     ['gradient'],
    heroBgImageUrl:  [''],
  });

  contactForm = this.fb.group({
    contactEmail: [''],
    contactPhone: [''],
    address:      [''],
    mapEmbedUrl:  [''],
  });

  statsForm = this.fb.group({
    projectsCount:    [0],
    clientsCount:     [0],
    yearsExperience:  [0],
    satisfactionRate: [100, [Validators.min(0), Validators.max(100)]],
  });

  ngOnInit(): void {
    this.http.get<{ data: SiteSettings }>(`${this.api}/admin/settings`)
      .subscribe({
        next: res => {
          const d = res.data;
          this.generalForm.patchValue({ siteTitle: d.siteTitle, tagline: d.tagline, logoLightUrl: d.logoLightUrl, logoDarkUrl: d.logoDarkUrl, faviconUrl: d.faviconUrl, ctaText: d.ctaText });
          this.heroForm.patchValue({ heroHeadline: d.heroHeadline, heroSubheadline: d.heroSubheadline, heroBgStyle: d.heroBgStyle, heroBgImageUrl: d.heroBgImageUrl });
          this.contactForm.patchValue({ contactEmail: d.contactEmail, contactPhone: d.contactPhone, address: d.address, mapEmbedUrl: d.mapEmbedUrl });
          this.statsForm.patchValue({ projectsCount: d.projectsCount, clientsCount: d.clientsCount, yearsExperience: d.yearsExperience, satisfactionRate: d.satisfactionRate });
          this.loading.set(false);
        },
        error: () => this.loading.set(false),
      });
  }

  setTab(tab: Tab): void { this.activeTab.set(tab); }

  save(tab: Tab): void {
    this.saving.set(tab);
    this.saved.set(null);
    const endpoints: Record<Tab, { endpoint: string; body: unknown }> = {
      general: { endpoint: 'general', body: this.generalForm.value },
      hero:    { endpoint: 'hero',    body: this.heroForm.value },
      contact: { endpoint: 'contact', body: this.contactForm.value },
      stats:   { endpoint: 'stats',   body: this.statsForm.value },
    };
    const { endpoint, body } = endpoints[tab];
    this.http.patch(`${this.api}/admin/settings/${endpoint}`, body)
      .subscribe({
        next: () => {
          this.saving.set(null);
          this.saved.set(tab);
          setTimeout(() => this.saved.set(null), 3000);
        },
        error: () => this.saving.set(null),
      });
  }
}
