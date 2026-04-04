import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Title, Meta, DomSanitizer } from '@angular/platform-browser';
import { SecurityContext } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { BlogCardComponent, BlogCardData } from '../../../shared/components/blog-card/blog-card.component';
import { NavbarComponent } from '../../../shared/components/navbar/navbar.component';
import { NavService } from '../../../core/services/nav.service';
import { SeoService } from '../../../core/services/seo.service';
import { JsonLdService } from '../../../core/services/json-ld.service';
import { environment } from '../../../../environments/environment';

interface BlogPostDetailDto {
  id: number;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  thumbnailUrl: string | null;
  publishedAt: string | null;
  createdAt: string;
  readTimeMin: number;
  tags: string[];
  relatedPosts: Array<{ title: string; slug: string; excerpt: string; thumbnailUrl: string | null; publishedAt: string | null; readTimeMin: number; tags: string[]; }>;
}

@Component({
  selector: 'app-blog-post',
  standalone: true,
  imports: [RouterLink, DatePipe, BlogCardComponent, NavbarComponent],
  template: `
    <app-navbar [navItems]="navService.navItems()" />
    <main class="post-page">
      @if (loading()) {
        <div class="post-skeleton">
          <div class="sk sk--hero"></div>
          <div class="post-content-wrap">
            <div class="sk sk--tag"></div>
            <div class="sk sk--title"></div>
            <div class="sk sk--meta"></div>
            @for (i of [1,2,3,4,5]; track i) { <div class="sk sk--text"></div> }
          </div>
        </div>
      } @else if (notFound()) {
        <div class="post-notfound">
          <h1>404 — Article not found</h1>
          <a routerLink="/blog" class="back-link">← Back to Blog</a>
        </div>
      } @else if (post()) {
        <!-- Hero image -->
        @if (post()!.thumbnailUrl) {
          <div class="post-hero">
            <img
              [src]="post()!.thumbnailUrl || '/images/img-placeholder.svg'"
              [alt]="post()!.title"
              class="post-hero__img"
              onerror="this.src='/images/img-placeholder.svg'"
            />
          </div>
        } @else {
          <div class="post-hero post-hero--placeholder" aria-hidden="true"></div>
        }

        <div class="post-content-wrap">
          <!-- Tags -->
          @if (post()!.tags.length) {
            <div class="post-tags">
              @for (tag of post()!.tags; track tag) {
                <span class="post-tag">{{ tag }}</span>
              }
            </div>
          }

          <h1 class="post-title">{{ post()!.title }}</h1>

          <div class="post-meta">
            <span>{{ post()!.publishedAt | date:'MMMM d, yyyy' }}</span>
            @if (post()!.readTimeMin) {
              <span class="post-meta-sep">·</span>
              <span>{{ post()!.readTimeMin }} min read</span>
            }
          </div>

          <!-- Content -->
          <div class="post-body" [innerHTML]="sanitizedContent()"></div>

          <a routerLink="/blog" class="back-link">← Back to Blog</a>
        </div>

        <!-- Related posts -->
        @if (post()!.relatedPosts.length) {
          <section class="related-section">
            <div class="related-inner">
              <h2 class="related-title">Related Articles</h2>
              <div class="related-grid">
                @for (rp of post()!.relatedPosts; track rp.slug) {
                  <app-blog-card [data]="toCardData(rp)" />
                }
              </div>
            </div>
          </section>
        }
      }
    </main>
  `,
  styles: [`
    .post-page { padding-top: 72px; }
    .post-hero { width: 100%; max-height: 480px; overflow: hidden; }
    .post-hero__img { width: 100%; height: 480px; object-fit: cover; display: block; }
    .post-hero--placeholder { height: 240px; background: linear-gradient(135deg, #001829 0%, #003c52 60%, #005a7a 100%); }

    .post-content-wrap { max-width: 760px; margin: 0 auto; padding: 2.5rem 1.5rem; }

    .post-tags { display: flex; gap: 0.5rem; flex-wrap: wrap; margin-bottom: 1rem; }
    .post-tag { padding: 0.25rem 0.75rem; background: #e8f4f8; color: #003c52; border-radius: 999px; font-size: 0.75rem; font-weight: 700; }

    .post-title { font-size: clamp(1.75rem, 4vw, 2.75rem); font-weight: 800; color: #0f172a; line-height: 1.2; margin: 0 0 1rem; }

    .post-meta { display: flex; align-items: center; gap: 0.5rem; font-size: 0.875rem; color: #6b7280; margin-bottom: 2rem; padding-bottom: 1.5rem; border-bottom: 1px solid #e5e7eb; }
    .post-meta-sep { opacity: 0.5; }

    .post-body { font-size: 1.0625rem; line-height: 1.8; color: #1e293b; }
    .post-body :global(h2) { font-size: 1.5rem; font-weight: 700; margin: 2rem 0 1rem; }
    .post-body :global(h3) { font-size: 1.25rem; font-weight: 700; margin: 1.75rem 0 0.75rem; }
    .post-body :global(p)  { margin: 0 0 1.25rem; }
    .post-body :global(ul), .post-body :global(ol) { margin: 0 0 1.25rem 1.5rem; }
    .post-body :global(li) { margin-bottom: 0.375rem; }
    .post-body :global(pre) { background: #1e293b; color: #e2e8f0; padding: 1.25rem; border-radius: 8px; overflow-x: auto; margin: 1.5rem 0; }
    .post-body :global(code) { font-family: 'Consolas', monospace; font-size: 0.9em; }
    .post-body :global(blockquote) { border-left: 4px solid #003c52; margin: 1.5rem 0; padding: 0.75rem 1.25rem; background: #f0f7fa; color: #374151; font-style: italic; }
    .post-body :global(img) { max-width: 100%; border-radius: 8px; margin: 1.5rem 0; }

    .back-link { display: inline-block; margin-top: 2rem; color: #003c52; font-weight: 600; font-size: 0.9rem; text-decoration: none; }
    .back-link:hover { text-decoration: underline; }

    .related-section { background: #f9fafb; padding: 3rem 1.5rem; border-top: 1px solid #e5e7eb; }
    .related-inner { max-width: 1200px; margin: 0 auto; }
    .related-title { font-size: 1.5rem; font-weight: 700; margin: 0 0 1.5rem; }
    .related-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.5rem; }
    @media (max-width: 768px) { .related-grid { grid-template-columns: 1fr; } }

    /* Skeleton */
    .post-skeleton { animation: shimmer 1.5s infinite; }
    @keyframes shimmer { 0%,100%{opacity:1} 50%{opacity:.5} }
    .sk { background: #e5e7eb; border-radius: 6px; margin-bottom: 1rem; }
    .sk--hero { height: 300px; border-radius: 0; }
    .sk--tag { height: 24px; width: 80px; border-radius: 999px; }
    .sk--title { height: 48px; width: 85%; }
    .sk--meta { height: 20px; width: 200px; }
    .sk--text { height: 18px; width: 100%; }

    .post-notfound { text-align: center; padding: 4rem 1.5rem; }
  `],
})
export class BlogPostComponent implements OnInit {
  private http      = inject(HttpClient);
  private route     = inject(ActivatedRoute);
  private title     = inject(Title);
  private meta      = inject(Meta);
  private seo       = inject(SeoService);
  private jsonLd    = inject(JsonLdService);
  private sanitizer = inject(DomSanitizer);
  private api       = environment.apiUrl;
  readonly navService = inject(NavService);

  loading  = signal(true);
  notFound = signal(false);
  post     = signal<BlogPostDetailDto | null>(null);

  sanitizedContent = computed(() => {
    const content = this.post()?.content ?? '';
    return this.sanitizer.sanitize(SecurityContext.HTML, content) ?? '';
  });

  ngOnInit(): void {
    this.navService.load();
    const slug = this.route.snapshot.paramMap.get('slug') ?? '';
    this.http.get<{ data: BlogPostDetailDto }>(`${this.api}/blog/${slug}`)
      .subscribe({
        next: res => {
          this.post.set(res.data);
          this.seo.set({
            title:       `${res.data.title} | CREOLIVE DIGITAL`,
            description: res.data.excerpt || '',
            image:       res.data.thumbnailUrl || undefined,
            type:        'article',
          });
          this.jsonLd.setSchema(this.jsonLd.articleSchema({
            headline:      res.data.title,
            datePublished: res.data.publishedAt ?? res.data.createdAt,
            dateModified:  res.data.publishedAt ?? res.data.createdAt,
            image:         res.data.thumbnailUrl ?? '',
          }));
          this.loading.set(false);
        },
        error: () => { this.notFound.set(true); this.loading.set(false); },
      });
  }

  toCardData(post: BlogPostDetailDto['relatedPosts'][number]): BlogCardData {
    return { title: post.title, slug: post.slug, excerpt: post.excerpt, thumbnailUrl: post.thumbnailUrl, publishedAt: post.publishedAt, tags: post.tags ?? [], readTimeMinutes: post.readTimeMin };
  }
}
