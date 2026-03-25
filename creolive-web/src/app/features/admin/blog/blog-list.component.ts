import { Component, OnInit, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { environment } from '../../../../environments/environment';

interface BlogPost {
  id: number; title: string; slug: string; excerpt: string;
  thumbnailUrl: string; isPublished: boolean; publishedAt: string | null;
  createdAt: string; readTimeMin: number; tags: string[];
}

@Component({
  selector: 'app-blog-list-admin',
  standalone: true,
  imports: [RouterLink, DatePipe],
  template: `
    <div class="page-shell">
      <div class="page-header">
        <div>
          <h1 class="page-title">Blog Posts</h1>
          <p class="page-subtitle">Manage and publish your articles.</p>
        </div>
        <div class="header-actions">
          <div class="filter-tabs">
            @for (f of filters; track f.value) {
              <button class="filter-tab" [class.filter-tab--active]="statusFilter() === f.value" (click)="setFilter(f.value)">{{ f.label }}</button>
            }
          </div>
          <a routerLink="/admin/blog/new" class="btn btn--primary">+ New Post</a>
        </div>
      </div>

      @if (loading()) {
        <div class="table-card">
          @for (i of [1,2,3,4,5]; track i) {
            <div class="skeleton-row"></div>
          }
        </div>
      } @else if (posts().length === 0) {
        <div class="empty-state">
          <p>No posts yet. <a routerLink="/admin/blog/new">Create your first post →</a></p>
        </div>
      } @else {
        <div class="table-card">
          <table class="data-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Status</th>
                <th>Tags</th>
                <th>Published</th>
                <th class="actions-col">Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (post of posts(); track post.id) {
                <tr>
                  <td>
                    <div class="post-title-cell">
                      @if (post.thumbnailUrl) {
                        <img [src]="post.thumbnailUrl" alt="" class="post-thumb" />
                      }
                      <div>
                        <div class="post-title">{{ post.title }}</div>
                        <div class="post-slug">{{ post.slug }}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <button
                      class="status-badge"
                      [class.status-badge--published]="post.isPublished"
                      [class.status-badge--draft]="!post.isPublished"
                      (click)="togglePublish(post)"
                      [title]="post.isPublished ? 'Click to unpublish' : 'Click to publish'"
                    >{{ post.isPublished ? 'Published' : 'Draft' }}</button>
                  </td>
                  <td>
                    <div class="tags-cell">
                      @for (tag of post.tags.slice(0,3); track tag) {
                        <span class="tag-chip">{{ tag }}</span>
                      }
                    </div>
                  </td>
                  <td class="date-cell">
                    {{ post.publishedAt ? (post.publishedAt | date:'MMM d, yyyy') : '—' }}
                  </td>
                  <td class="actions-cell">
                    <a [routerLink]="['/admin/blog', post.id, 'edit']" class="action-btn" title="Edit">
                      <svg viewBox="0 0 20 20" fill="currentColor" width="16"><path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z"/></svg>
                    </a>
                    <a [href]="'/blog/' + post.slug" target="_blank" class="action-btn" title="Preview">
                      <svg viewBox="0 0 20 20" fill="currentColor" width="16"><path d="M11 3a1 1 0 100 2h2.586l-6.293 6.293a1 1 0 101.414 1.414L15 6.414V9a1 1 0 102 0V4a1 1 0 00-1-1h-5z"/><path d="M5 5a2 2 0 00-2 2v8a2 2 0 002 2h8a2 2 0 002-2v-3a1 1 0 10-2 0v3H5V7h3a1 1 0 000-2H5z"/></svg>
                    </a>
                    <button class="action-btn action-btn--danger" (click)="delete(post)" title="Delete">
                      <svg viewBox="0 0 20 20" fill="currentColor" width="16"><path fill-rule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clip-rule="evenodd"/></svg>
                    </button>
                  </td>
                </tr>
              }
            </tbody>
          </table>

          <!-- Pagination -->
          @if (totalPages() > 1) {
            <div class="pagination">
              <button class="page-btn" [disabled]="page() === 1" (click)="changePage(page() - 1)">‹ Prev</button>
              <span class="page-info">Page {{ page() }} of {{ totalPages() }}</span>
              <button class="page-btn" [disabled]="page() === totalPages()" (click)="changePage(page() + 1)">Next ›</button>
            </div>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .page-shell { padding: 1.5rem 2rem; }
    .page-header { display: flex; align-items: flex-start; justify-content: space-between; flex-wrap: wrap; gap: 1rem; margin-bottom: 1.5rem; }
    .page-title { font-size: 1.5rem; font-weight: 700; color: var(--text-primary, #111); margin: 0 0 0.25rem; }
    .page-subtitle { font-size: 0.875rem; color: var(--text-secondary, #6b7280); margin: 0; }
    .header-actions { display: flex; align-items: center; gap: 0.75rem; flex-wrap: wrap; }

    .filter-tabs { display: flex; border: 1px solid #e5e7eb; border-radius: 8px; overflow: hidden; }
    .filter-tab { padding: 0.4rem 0.875rem; font-size: 0.8rem; font-weight: 600; color: #6b7280; background: #fff; border: none; cursor: pointer; transition: all 0.15s; }
    .filter-tab:hover { background: #f9fafb; color: #111; }
    .filter-tab--active { background: #003c52; color: #fff; }

    .btn { padding: 0.5rem 1.25rem; border-radius: 6px; font-size: 0.875rem; font-weight: 600; cursor: pointer; border: none; text-decoration: none; display: inline-flex; align-items: center; }
    .btn--primary { background: #003c52; color: #fff; }

    .skeleton-row { height: 52px; background: #e5e7eb; border-radius: 4px; margin: 4px 0; animation: shimmer 1.5s infinite; }
    @keyframes shimmer { 0%,100%{opacity:1} 50%{opacity:.5} }

    .table-card { background: #fff; border: 1px solid #e5e7eb; border-radius: 12px; overflow: hidden; }
    .data-table { width: 100%; border-collapse: collapse; }
    .data-table th { padding: 0.75rem 1rem; text-align: left; font-size: 0.75rem; font-weight: 700; color: #6b7280; text-transform: uppercase; letter-spacing: 0.05em; background: #f9fafb; border-bottom: 1px solid #e5e7eb; }
    .data-table td { padding: 0.75rem 1rem; border-bottom: 1px solid #f3f4f6; vertical-align: middle; font-size: 0.875rem; }
    .data-table tbody tr:last-child td { border-bottom: none; }
    .data-table tbody tr:hover { background: #fafbff; }

    .post-title-cell { display: flex; align-items: center; gap: 0.75rem; }
    .post-thumb { width: 48px; height: 36px; object-fit: cover; border-radius: 4px; flex-shrink: 0; }
    .post-title { font-weight: 600; color: #111; }
    .post-slug { font-size: 0.75rem; color: #9ca3af; font-family: monospace; }

    .status-badge { padding: 0.25rem 0.625rem; border-radius: 999px; font-size: 0.7rem; font-weight: 700; border: none; cursor: pointer; }
    .status-badge--published { background: #dcfce7; color: #15803d; }
    .status-badge--draft { background: #f3f4f6; color: #6b7280; }

    .tags-cell { display: flex; flex-wrap: wrap; gap: 0.25rem; }
    .tag-chip { padding: 0.125rem 0.5rem; background: #f0f7fa; color: #003c52; border-radius: 999px; font-size: 0.7rem; font-weight: 600; }

    .date-cell { color: #6b7280; white-space: nowrap; }
    .actions-col { width: 100px; }
    .actions-cell { display: flex; align-items: center; gap: 0.25rem; }
    .action-btn { width: 30px; height: 30px; display: flex; align-items: center; justify-content: center; border-radius: 6px; border: 1px solid #e5e7eb; background: #fff; color: #374151; cursor: pointer; text-decoration: none; transition: all 0.15s; }
    .action-btn:hover { background: #f3f4f6; }
    .action-btn--danger:hover { background: #fef2f2; border-color: #fca5a5; color: #dc2626; }

    .empty-state { padding: 3rem; text-align: center; background: #fff; border: 1px solid #e5e7eb; border-radius: 12px; color: #6b7280; }
    .empty-state a { color: #003c52; font-weight: 600; }

    .pagination { display: flex; align-items: center; justify-content: center; gap: 1rem; padding: 1rem; border-top: 1px solid #f3f4f6; }
    .page-btn { padding: 0.375rem 0.875rem; border: 1px solid #e5e7eb; border-radius: 6px; background: #fff; font-size: 0.8rem; cursor: pointer; }
    .page-btn:disabled { opacity: 0.4; cursor: not-allowed; }
    .page-info { font-size: 0.8rem; color: #6b7280; }
  `],
})
export class BlogListAdminComponent implements OnInit {
  private http = inject(HttpClient);
  private api  = environment.apiUrl;

  loading      = signal(true);
  posts        = signal<BlogPost[]>([]);
  statusFilter = signal('');
  page         = signal(1);
  totalItems   = signal(0);
  pageSize     = 10;

  totalPages = () => Math.ceil(this.totalItems() / this.pageSize) || 1;

  filters = [
    { label: 'All', value: '' },
    { label: 'Published', value: 'published' },
    { label: 'Draft', value: 'draft' },
  ];

  ngOnInit(): void { this.load(); }

  setFilter(v: string): void {
    this.statusFilter.set(v);
    this.page.set(1);
    this.load();
  }

  changePage(p: number): void {
    this.page.set(p);
    this.load();
  }

  load(): void {
    this.loading.set(true);
    const params = new URLSearchParams({ page: String(this.page()), pageSize: String(this.pageSize) });
    if (this.statusFilter()) params.set('status', this.statusFilter());
    this.http.get<{ data: BlogPost[]; pagination: any }>(`${this.api}/admin/blog?${params}`)
      .subscribe({
        next: res => {
          this.posts.set(res.data);
          this.totalItems.set(res.pagination?.totalItems ?? res.data.length);
          this.loading.set(false);
        },
        error: () => this.loading.set(false),
      });
  }

  togglePublish(post: BlogPost): void {
    const newVal = !post.isPublished;
    // Optimistic
    this.posts.update(list => list.map(p => p.id === post.id ? { ...p, isPublished: newVal } : p));
    this.http.patch(`${this.api}/admin/blog/${post.id}/publish`, { isPublished: newVal })
      .subscribe({ error: () => this.posts.update(list => list.map(p => p.id === post.id ? { ...p, isPublished: post.isPublished } : p)) });
  }

  delete(post: BlogPost): void {
    if (!confirm(`Delete "${post.title}"? This cannot be undone.`)) return;
    this.http.delete(`${this.api}/admin/blog/${post.id}`)
      .subscribe({ next: () => this.posts.update(list => list.filter(p => p.id !== post.id)) });
  }
}
