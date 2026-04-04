import { Component, OnInit, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Title, Meta } from '@angular/platform-browser';
import { BlogCardComponent, BlogCardData } from '../../../shared/components/blog-card/blog-card.component';
import { NavbarComponent } from '../../../shared/components/navbar/navbar.component';
import { NavService } from '../../../core/services/nav.service';
import { BlogPostSummaryDto } from '../../../core/models/blog.model';
import { environment } from '../../../../environments/environment';

interface TagDto { id: number; name: string; slug: string; postCount: number; }
interface ApiPage<T> { data: T[]; pagination: { totalItems: number; page: number; pageSize: number; }; }

@Component({
  selector: 'app-blog',
  standalone: true,
  imports: [BlogCardComponent, NavbarComponent],
  template: `
    <app-navbar [navItems]="navService.navItems()" />
    <main class="blog-page">
      <!-- Hero banner -->
      <section class="blog-hero">
        <div class="blog-hero__inner">
          <h1 class="blog-hero__title">Insights & Articles</h1>
          <p class="blog-hero__sub">Strategies, tutorials, and deep dives from the CREOLIVE DIGITAL team.</p>
        </div>
      </section>

      <!-- Tag filter -->
      <section class="blog-filter">
        <div class="blog-filter__inner">
          <div class="tag-bar" role="list">
            <button
              class="tag-pill"
              [class.tag-pill--active]="activeTag() === ''"
              (click)="filterByTag('')"
              role="listitem"
            >All</button>
            @for (tag of tags(); track tag.id) {
              <button
                class="tag-pill"
                [class.tag-pill--active]="activeTag() === tag.slug"
                (click)="filterByTag(tag.slug)"
                role="listitem"
              >{{ tag.name }} <span class="tag-count">{{ tag.postCount }}</span></button>
            }
          </div>
        </div>
      </section>

      <!-- Posts grid -->
      <section class="blog-grid-section">
        <div class="blog-grid-inner">
          @if (loading()) {
            <div class="blog-grid">
              @for (i of skeletons; track i) {
                <app-blog-card [skeleton]="true" />
              }
            </div>
          } @else if (posts().length === 0) {
            <div class="blog-empty">
              <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.5" class="blog-empty__icon">
                <rect x="8" y="4" width="32" height="40" rx="3"/>
                <path d="M16 16h16M16 24h16M16 32h10"/>
              </svg>
              <p class="blog-empty__title">No articles yet.</p>
              <p class="blog-empty__sub">Check back soon!</p>
            </div>
          } @else {
            <div class="blog-grid">
              @for (post of posts(); track post.slug) {
                <app-blog-card [data]="toCardData(post)" />
              }
            </div>
            @if (canLoadMore()) {
              <div class="blog-more">
                <button class="btn-load-more" (click)="loadMore()" [disabled]="loadingMore()">
                  @if (loadingMore()) { Loading… } @else { Load More Articles }
                </button>
              </div>
            }
          }
        </div>
      </section>
    </main>
  `,
  styles: [`
    .blog-page { padding-top: 72px; }
    .blog-hero {
      background: linear-gradient(135deg, #001829 0%, #003c52 60%, #005a7a 100%);
      padding: 4rem 1.5rem 3rem;
      text-align: center;
      color: #fff;
    }
    .blog-hero__inner { max-width: 700px; margin: 0 auto; }
    .blog-hero__title { font-size: clamp(2rem, 5vw, 3rem); font-weight: 800; margin: 0 0 0.75rem; }
    .blog-hero__sub { font-size: 1.1rem; color: rgba(255,255,255,.75); margin: 0; }

    .blog-filter { background: #fff; border-bottom: 1px solid #e5e7eb; position: sticky; top: 0; z-index: 10; }
    .blog-filter__inner { max-width: 1200px; margin: 0 auto; padding: 0.875rem 1.5rem; }
    .tag-bar { display: flex; gap: 0.5rem; overflow-x: auto; scrollbar-width: none; }
    .tag-bar::-webkit-scrollbar { display: none; }
    .tag-pill {
      flex-shrink: 0;
      padding: 0.375rem 0.875rem;
      border: 1.5px solid #e5e7eb;
      border-radius: 999px;
      background: #fff;
      font-size: 0.8rem; font-weight: 600;
      color: #6b7280; cursor: pointer;
      transition: all 0.15s;
      display: flex; align-items: center; gap: 0.375rem;
    }
    .tag-pill:hover { border-color: #003c52; color: #003c52; }
    .tag-pill--active { background: #003c52; border-color: #003c52; color: #fff; }
    .tag-count { font-size: 0.7rem; opacity: 0.7; }

    .blog-grid-section { padding: 3rem 1.5rem; background: #f9fafb; min-height: 400px; }
    .blog-grid-inner { max-width: 1200px; margin: 0 auto; }
    .blog-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.5rem; }
    @media (max-width: 1024px) { .blog-grid { grid-template-columns: repeat(2, 1fr); } }
    @media (max-width: 600px)  { .blog-grid { grid-template-columns: 1fr; } }

    .blog-empty { text-align: center; padding: 4rem 1rem; }
    .blog-empty__icon { width: 56px; height: 56px; color: #d1d5db; margin: 0 auto 1rem; display: block; }
    .blog-empty__title { font-size: 1.25rem; font-weight: 700; color: #374151; margin: 0 0 0.25rem; }
    .blog-empty__sub { color: #9ca3af; margin: 0; }

    .blog-more { text-align: center; margin-top: 2.5rem; }
    .btn-load-more {
      padding: 0.75rem 2.5rem;
      border: 2px solid #003c52;
      border-radius: 8px;
      background: transparent;
      color: #003c52;
      font-weight: 700; font-size: 0.9rem;
      cursor: pointer; transition: all 0.15s;
    }
    .btn-load-more:hover { background: #003c52; color: #fff; }
    .btn-load-more:disabled { opacity: 0.5; cursor: not-allowed; }
  `],
})
export class BlogComponent implements OnInit {
  private http  = inject(HttpClient);
  private title = inject(Title);
  private meta  = inject(Meta);
  private api   = environment.apiUrl;
  readonly navService = inject(NavService);

  tags       = signal<TagDto[]>([]);
  posts      = signal<BlogPostSummaryDto[]>([]);
  loading    = signal(true);
  loadingMore= signal(false);
  activeTag  = signal('');
  skeletons  = [1, 2, 3, 4, 5, 6];
  private page = 1;
  private totalItems = 0;
  private pageSize = 6;

  canLoadMore = signal(false);

  ngOnInit(): void {
    this.navService.load();
    this.title.setTitle('Blog | CREOLIVE DIGITAL');
    this.meta.updateTag({ name: 'description', content: 'Insights, tutorials, and digital strategy articles from CREOLIVE DIGITAL.' });

    this.http.get<{ data: TagDto[] }>(`${this.api}/blog/tags`)
      .subscribe(res => this.tags.set(res.data));

    this.loadPosts();
  }

  filterByTag(tag: string): void {
    this.activeTag.set(tag);
    this.page = 1;
    this.posts.set([]);
    this.loading.set(true);
    this.loadPosts();
  }

  loadMore(): void {
    this.page++;
    this.loadingMore.set(true);
    this.loadPosts(true);
  }

  private loadPosts(append = false): void {
    const tag = this.activeTag();
    const params: Record<string, string> = {
      page: String(this.page),
      pageSize: String(this.pageSize),
    };
    if (tag) params['tag'] = tag;

    const qs = new URLSearchParams(params).toString();
    this.http.get<ApiPage<BlogPostSummaryDto>>(`${this.api}/blog?${qs}`)
      .subscribe({
        next: res => {
          this.totalItems = res.pagination.totalItems;
          const next = append ? [...this.posts(), ...res.data] : res.data;
          this.posts.set(next);
          this.canLoadMore.set(next.length < this.totalItems);
          this.loading.set(false);
          this.loadingMore.set(false);
        },
        error: () => { this.loading.set(false); this.loadingMore.set(false); },
      });
  }

  toCardData(post: BlogPostSummaryDto): BlogCardData {
    return {
      title:            post.title,
      slug:             post.slug,
      excerpt:          post.excerpt,
      thumbnailUrl:     post.thumbnailUrl,
      publishedAt:      post.publishedAt,
      tags:             post.tags ?? [],
      readTimeMinutes:  post.readTimeMin,
    };
  }
}
