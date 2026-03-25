import { Component, OnInit, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-blog-edit-admin',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <div class="page-shell">
      <div class="page-header">
        <div>
          <a routerLink="/admin/blog" class="back-link">← Back to Blog</a>
          <h1 class="page-title">{{ isEdit() ? 'Edit Post' : 'New Post' }}</h1>
        </div>
        <div class="header-actions">
          <button class="btn btn--ghost" (click)="saveDraft()" [disabled]="saving()">
            Save Draft
          </button>
          <button class="btn btn--primary" (click)="publish()" [disabled]="saving() || form.invalid">
            @if (saving()) { Saving… } @else { {{ isPublished() ? 'Update & Publish' : 'Publish' }} }
          </button>
        </div>
      </div>

      @if (loading()) {
        <div class="loading-placeholder"></div>
      } @else {
        <form [formGroup]="form" class="edit-layout">
          <!-- Main column -->
          <div class="edit-main">
            <div class="field">
              <input
                type="text"
                class="title-input"
                formControlName="title"
                placeholder="Post title…"
                (blur)="autoSlug()"
              />
            </div>

            <div class="field">
              <label class="field__label">Excerpt</label>
              <textarea class="form-input form-textarea" formControlName="excerpt" rows="3" placeholder="Brief summary shown on the blog index…"></textarea>
              <span class="char-count">{{ form.get('excerpt')?.value?.length || 0 }}/400</span>
            </div>

            <div class="field">
              <label class="field__label">Content <span class="field__hint">(HTML supported)</span></label>
              <textarea
                class="form-input form-textarea content-editor"
                formControlName="content"
                rows="20"
                placeholder="<p>Start writing your post...</p>"
              ></textarea>
            </div>
          </div>

          <!-- Sidebar column -->
          <div class="edit-sidebar">
            <div class="sidebar-card">
              <h3 class="sidebar-card__title">Status</h3>
              <div class="status-info">
                <span class="status-dot" [class.status-dot--published]="isPublished()"></span>
                <span>{{ isPublished() ? 'Published' : 'Draft' }}</span>
              </div>
            </div>

            <div class="sidebar-card">
              <h3 class="sidebar-card__title">Slug</h3>
              <input type="text" class="form-input form-input--sm" formControlName="slug" placeholder="url-friendly-slug" />
              @if (form.get('slug')?.hasError('pattern') && form.get('slug')?.touched) {
                <span class="field-error">Only lowercase letters, numbers, hyphens allowed.</span>
              }
            </div>

            <div class="sidebar-card">
              <h3 class="sidebar-card__title">Thumbnail URL</h3>
              <input type="url" class="form-input form-input--sm" formControlName="thumbnailUrl" placeholder="https://..." />
              @if (form.get('thumbnailUrl')?.value) {
                <img [src]="form.get('thumbnailUrl')?.value" alt="Thumbnail preview" class="thumb-preview" />
              }
            </div>

            <div class="sidebar-card">
              <h3 class="sidebar-card__title">Tags</h3>
              <p class="sidebar-card__hint">Comma-separated list</p>
              <input type="text" class="form-input form-input--sm" formControlName="tagsInput" placeholder="design, branding, web" />
            </div>
          </div>
        </form>

        @if (errorMsg()) {
          <div class="error-banner">{{ errorMsg() }}</div>
        }
      }
    </div>
  `,
  styles: [`
    .page-shell { padding: 1.5rem 2rem; }
    .page-header { display: flex; align-items: flex-start; justify-content: space-between; flex-wrap: wrap; gap: 1rem; margin-bottom: 1.5rem; }
    .back-link { font-size: 0.8rem; color: #6b7280; text-decoration: none; display: block; margin-bottom: 0.25rem; }
    .back-link:hover { color: #003c52; }
    .page-title { font-size: 1.5rem; font-weight: 700; color: #111; margin: 0; }
    .header-actions { display: flex; gap: 0.75rem; }

    .btn { padding: 0.5rem 1.25rem; border-radius: 6px; font-size: 0.875rem; font-weight: 600; cursor: pointer; border: none; }
    .btn--primary { background: #003c52; color: #fff; }
    .btn--ghost { background: #fff; border: 1px solid #e5e7eb; color: #374151; }
    .btn:disabled { opacity: 0.5; cursor: not-allowed; }

    .loading-placeholder { height: 400px; background: #e5e7eb; border-radius: 12px; animation: shimmer 1.5s infinite; }
    @keyframes shimmer { 0%,100%{opacity:1} 50%{opacity:.5} }

    .edit-layout { display: grid; grid-template-columns: 1fr 280px; gap: 1.5rem; align-items: start; }
    @media (max-width: 900px) { .edit-layout { grid-template-columns: 1fr; } .edit-sidebar { order: -1; } }

    .edit-main { display: flex; flex-direction: column; gap: 1rem; }
    .field { display: flex; flex-direction: column; gap: 0.375rem; }
    .field__label { font-size: 0.8rem; font-weight: 600; color: #374151; }
    .field__hint { font-size: 0.75rem; font-weight: 400; color: #9ca3af; margin-left: 0.5rem; }

    .title-input {
      width: 100%;
      font-size: 1.75rem; font-weight: 700;
      color: #0f172a;
      border: none; border-bottom: 2px solid #e5e7eb;
      padding: 0.5rem 0; outline: none; background: transparent;
    }
    .title-input:focus { border-bottom-color: #003c52; }

    .form-input {
      width: 100%;
      padding: 0.5rem 0.75rem;
      border: 1px solid #d1d5db; border-radius: 6px;
      font-size: 0.875rem; color: #111; background: #fff; outline: none;
    }
    .form-input:focus { border-color: #003c52; box-shadow: 0 0 0 3px rgba(0,60,82,.08); }
    .form-input--sm { font-size: 0.8rem; }
    .form-textarea { resize: vertical; min-height: 80px; }
    .content-editor { font-family: 'Consolas', monospace; font-size: 0.875rem; line-height: 1.7; }
    .char-count { font-size: 0.72rem; color: #9ca3af; text-align: right; }
    .field-error { font-size: 0.75rem; color: #dc2626; }

    .edit-sidebar { display: flex; flex-direction: column; gap: 1rem; }
    .sidebar-card { background: #fff; border: 1px solid #e5e7eb; border-radius: 10px; padding: 1rem; }
    .sidebar-card__title { font-size: 0.8rem; font-weight: 700; color: #374151; text-transform: uppercase; letter-spacing: 0.05em; margin: 0 0 0.75rem; }
    .sidebar-card__hint { font-size: 0.75rem; color: #9ca3af; margin: 0 0 0.5rem; }

    .status-info { display: flex; align-items: center; gap: 0.5rem; font-size: 0.875rem; color: #374151; }
    .status-dot { width: 8px; height: 8px; border-radius: 50%; background: #d1d5db; flex-shrink: 0; }
    .status-dot--published { background: #22c55e; }

    .thumb-preview { width: 100%; height: 100px; object-fit: cover; border-radius: 6px; margin-top: 0.5rem; border: 1px solid #e5e7eb; }

    .error-banner { margin-top: 1rem; padding: 0.75rem 1rem; background: #fef2f2; border: 1px solid #fca5a5; border-radius: 8px; color: #dc2626; font-size: 0.875rem; }
  `],
})
export class BlogEditAdminComponent implements OnInit {
  private http   = inject(HttpClient);
  private fb     = inject(FormBuilder);
  private router = inject(Router);
  private route  = inject(ActivatedRoute);
  private api    = environment.apiUrl;

  isEdit   = signal(false);
  loading  = signal(false);
  saving   = signal(false);
  errorMsg = signal('');
  isPublished = signal(false);

  private postId: number | null = null;

  form = this.fb.group({
    title:        ['', Validators.required],
    slug:         ['', Validators.pattern(/^[a-z0-9-]+$/)],
    excerpt:      [''],
    content:      ['', Validators.required],
    thumbnailUrl: [''],
    tagsInput:    [''],
  });

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.postId = +id;
      this.isEdit.set(true);
      this.loading.set(true);
      this.http.get<{ data: any }>(`${this.api}/admin/blog/${this.postId}`)
        .subscribe({
          next: res => {
            const d = res.data;
            this.form.patchValue({
              title:        d.title,
              slug:         d.slug,
              excerpt:      d.excerpt,
              content:      d.content,
              thumbnailUrl: d.thumbnailUrl,
              tagsInput:    (d.tags ?? []).join(', '),
            });
            this.isPublished.set(d.isPublished);
            this.loading.set(false);
          },
          error: () => this.loading.set(false),
        });
    }
  }

  autoSlug(): void {
    if (!this.isEdit() && !this.form.get('slug')?.value) {
      const slug = (this.form.get('title')?.value ?? '')
        .toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      this.form.get('slug')?.setValue(slug);
    }
  }

  saveDraft(): void { this.submit(false); }
  publish():   void { this.submit(true);  }

  private submit(publish: boolean): void {
    if (this.form.invalid || this.saving()) return;
    this.saving.set(true);
    this.errorMsg.set('');

    const val = this.form.value;
    const tags = (val.tagsInput ?? '').split(',').map((t: string) => t.trim()).filter(Boolean);
    const body = {
      title:        val.title,
      slug:         val.slug,
      excerpt:      val.excerpt,
      content:      val.content,
      thumbnailUrl: val.thumbnailUrl,
      isPublished:  publish,
      tags,
    };

    const req$ = this.postId
      ? this.http.put<any>(`${this.api}/admin/blog/${this.postId}`, body)
      : this.http.post<any>(`${this.api}/admin/blog`, body);

    req$.subscribe({
      next: () => { this.saving.set(false); void this.router.navigate(['/admin/blog']); },
      error: (err) => {
        this.saving.set(false);
        this.errorMsg.set(err?.error?.message || 'Failed to save post.');
      },
    });
  }
}
