import { Component, OnInit, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { ReactiveFormsModule, FormBuilder, FormArray, FormGroup, Validators } from '@angular/forms';
import { environment } from '../../../../environments/environment';

interface SocialMediaItem {
  id: number;
  platform: string;
  url: string;
  iconClass: string;
  isActive: boolean;
  sortOrder: number;
}

const PLATFORM_ICONS: Record<string, string> = {
  facebook:  `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>`,
  youtube:   `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>`,
  linkedin:  `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>`,
  tiktok:    `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z"/></svg>`,
  x:         `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.744l7.73-8.835L1.254 2.25H8.08l4.259 5.626L18.244 2.25zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77z"/></svg>`,
};

@Component({
  selector: 'app-social-media',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <div class="page-shell">
      <div class="page-header">
        <div>
          <h1 class="page-title">Social Media</h1>
          <p class="page-subtitle">Update the social profile links shown in your site footer.</p>
        </div>
      </div>

      @if (loading()) {
        <div class="skeleton-wrap">
          @for (i of [1,2,3,4,5]; track i) {
            <div class="skeleton-row"></div>
          }
        </div>
      } @else {
        <form [formGroup]="form" (ngSubmit)="save()" class="social-card">
          <div class="social-list" formArrayName="items">
            @for (item of itemsArray.controls; track $index) {
              <div class="social-row" [formGroupName]="$index">
                <div class="social-platform">
                  <span class="social-icon" [innerHTML]="getPlatformIcon($index)"></span>
                  <span class="social-name">{{ getPlatformName($index) }}</span>
                </div>
                <div class="social-url-wrap">
                  <input
                    type="url"
                    class="form-input"
                    [class.form-input--error]="item.get('url')?.invalid && item.get('url')?.touched"
                    formControlName="url"
                    placeholder="https://"
                  />
                  @if (item.get('url')?.hasError('pattern') && item.get('url')?.touched) {
                    <span class="field-error">URL must start with https://</span>
                  }
                </div>
                <label class="toggle-wrap" [title]="item.get('isActive')?.value ? 'Visible' : 'Hidden'">
                  <input type="checkbox" class="toggle-input" formControlName="isActive" />
                  <span class="toggle-track">
                    <span class="toggle-thumb"></span>
                  </span>
                  <span class="toggle-label">{{ item.get('isActive')?.value ? 'Visible' : 'Hidden' }}</span>
                </label>
              </div>
            }
          </div>

          <div class="social-actions">
            <button type="submit" class="btn btn--primary" [disabled]="saving() || form.invalid">
              @if (saving()) { Saving… } @else { Save Changes }
            </button>
            @if (saved()) {
              <span class="save-success">
                <svg viewBox="0 0 20 20" fill="currentColor" width="16" height="16"><path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"/></svg>
                Social media links updated successfully
              </span>
            }
          </div>
        </form>
      }
    </div>
  `,
  styles: [`
    .page-shell { padding: 1.5rem 2rem; max-width: 800px; }
    .page-header { margin-bottom: 1.5rem; }
    .page-title { font-size: 1.5rem; font-weight: 700; color: var(--text-primary, #111); margin: 0 0 0.25rem; }
    .page-subtitle { font-size: 0.875rem; color: var(--text-secondary, #6b7280); margin: 0; }

    .skeleton-wrap { display: flex; flex-direction: column; gap: 0.75rem; }
    .skeleton-row { height: 56px; background: #e5e7eb; border-radius: 8px; animation: shimmer 1.5s infinite; }
    @keyframes shimmer { 0%,100%{opacity:1} 50%{opacity:.5} }

    .social-card { background: #fff; border: 1px solid #e5e7eb; border-radius: 12px; overflow: hidden; }
    .social-list { display: flex; flex-direction: column; }
    .social-row {
      display: grid;
      grid-template-columns: 180px 1fr 140px;
      align-items: center;
      gap: 1rem;
      padding: 0.875rem 1.25rem;
      border-bottom: 1px solid #f3f4f6;
    }
    .social-row:last-child { border-bottom: none; }

    .social-platform { display: flex; align-items: center; gap: 0.625rem; }
    .social-icon { width: 22px; height: 22px; color: #374151; display: flex; align-items: center; }
    .social-icon svg { width: 22px; height: 22px; }
    .social-name { font-size: 0.9rem; font-weight: 600; color: #111; }

    .social-url-wrap { display: flex; flex-direction: column; gap: 0.25rem; }
    .form-input {
      width: 100%;
      padding: 0.5rem 0.75rem;
      border: 1px solid #d1d5db;
      border-radius: 6px;
      font-size: 0.875rem;
      color: #111;
      background: #fff;
      outline: none;
      transition: border-color 0.15s;
    }
    .form-input:focus { border-color: #003c52; box-shadow: 0 0 0 3px rgba(0,60,82,.08); }
    .form-input--error { border-color: #dc2626; }
    .field-error { font-size: 0.75rem; color: #dc2626; }

    .toggle-wrap { display: flex; align-items: center; gap: 0.5rem; cursor: pointer; user-select: none; }
    .toggle-input { position: absolute; opacity: 0; width: 0; height: 0; }
    .toggle-track {
      position: relative;
      width: 40px; height: 22px;
      background: #d1d5db;
      border-radius: 999px;
      transition: background 0.2s;
      flex-shrink: 0;
    }
    .toggle-input:checked + .toggle-track { background: #003c52; }
    .toggle-thumb {
      position: absolute;
      top: 3px; left: 3px;
      width: 16px; height: 16px;
      background: #fff;
      border-radius: 50%;
      transition: transform 0.2s;
      box-shadow: 0 1px 3px rgba(0,0,0,.2);
    }
    .toggle-input:checked + .toggle-track .toggle-thumb { transform: translateX(18px); }
    .toggle-label { font-size: 0.8rem; color: #6b7280; white-space: nowrap; }

    .social-actions {
      display: flex;
      align-items: center;
      gap: 1rem;
      padding: 1rem 1.25rem;
      background: #f9fafb;
      border-top: 1px solid #e5e7eb;
    }
    .btn { padding: 0.5rem 1.25rem; border-radius: 6px; font-size: 0.875rem; font-weight: 600; cursor: pointer; border: none; transition: opacity 0.15s; }
    .btn--primary { background: #003c52; color: #fff; }
    .btn--primary:disabled { opacity: 0.5; cursor: not-allowed; }
    .save-success { display: flex; align-items: center; gap: 0.375rem; font-size: 0.875rem; color: #15803d; font-weight: 500; }

    @media (max-width: 640px) {
      .page-shell { padding: 1rem; }
      .social-row { grid-template-columns: 1fr; gap: 0.5rem; }
    }
  `],
})
export class SocialMediaComponent implements OnInit {
  private http = inject(HttpClient);
  private fb   = inject(FormBuilder);
  private api  = environment.apiUrl;

  loading = signal(true);
  saving  = signal(false);
  saved   = signal(false);

  form = this.fb.group({ items: this.fb.array([]) });
  private platforms: SocialMediaItem[] = [];

  get itemsArray(): FormArray { return this.form.get('items') as FormArray; }

  ngOnInit(): void {
    this.http.get<{ data: SocialMediaItem[] }>(`${this.api}/admin/social-media`)
      .subscribe({
        next: res => {
          this.platforms = res.data;
          res.data.forEach(item => {
            this.itemsArray.push(this.fb.group({
              id:       [item.id],
              url:      [item.url, Validators.pattern(/^(https?:\/\/.+)?$/)],
              isActive: [item.isActive],
            }));
          });
          this.loading.set(false);
        },
        error: () => this.loading.set(false),
      });
  }

  getPlatformName(index: number): string {
    const names: Record<string, string> = { facebook: 'Facebook', youtube: 'YouTube', linkedin: 'LinkedIn', tiktok: 'TikTok', x: 'X (Twitter)' };
    const key = (this.platforms[index]?.iconClass || this.platforms[index]?.platform || '').toLowerCase();
    return names[key] ?? this.platforms[index]?.platform ?? '';
  }

  getPlatformIcon(index: number): string {
    const key = (this.platforms[index]?.iconClass || this.platforms[index]?.platform || '').toLowerCase();
    return PLATFORM_ICONS[key] ?? '';
  }

  save(): void {
    if (this.form.invalid || this.saving()) return;
    this.saving.set(true);
    this.saved.set(false);
    const items = this.itemsArray.value as { id: number; url: string; isActive: boolean }[];
    this.http.put(`${this.api}/admin/social-media/bulk`, { items })
      .subscribe({
        next: () => {
          this.saving.set(false);
          this.saved.set(true);
          setTimeout(() => this.saved.set(false), 3000);
        },
        error: () => this.saving.set(false),
      });
  }
}
