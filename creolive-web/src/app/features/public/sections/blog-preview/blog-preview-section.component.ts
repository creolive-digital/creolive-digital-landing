import { Component, inject, OnInit, signal, computed } from '@angular/core';
import { NgFor, NgIf, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { LucideAngularModule, ArrowRight, Calendar, Clock } from 'lucide-angular';
import { ApiService } from '../../../../core/services/api.service';
import { BlogPost } from '../../../../core/models/blog.model';
import { BlogCardComponent, BlogCardData } from '../../../../shared/components/blog-card/blog-card.component';
import { ButtonComponent } from '../../../../shared/components/button/button.component';

@Component({
  selector: 'app-blog-preview-section',
  standalone: true,
  imports: [NgFor, NgIf, DatePipe, RouterLink, LucideAngularModule, BlogCardComponent, ButtonComponent],
  template: `
    <section *ngIf="posts().length > 0 || loading()" class="blog-preview" id="blog" aria-labelledby="blog-preview-title">
      <div class="blog-preview__inner">

        <!-- Header -->
        <div class="blog-preview__header">
          <span class="blog-preview__eyebrow">Insights</span>
          <h2 id="blog-preview-title" class="blog-preview__title">Latest from Our Blog</h2>
          <p class="blog-preview__subtitle">
            Thought leadership, industry trends, and tips for growing your digital presence.
          </p>
        </div>

        <!-- Skeleton -->
        <div *ngIf="loading()" class="blog-preview__layout">
          <div class="blog-preview__featured-skeleton"></div>
          <div class="blog-preview__secondary-skeleton">
            <div class="blog-preview__secondary-skeleton-card"></div>
            <div class="blog-preview__secondary-skeleton-card"></div>
          </div>
        </div>

        <!-- Live layout -->
        <div *ngIf="!loading() && posts().length > 0" class="blog-preview__layout">

          <!-- Featured post -->
          <article class="blog-preview__featured" *ngIf="featuredPost()">
            <a [routerLink]="['/blog', featuredPost()!.slug]" class="blog-preview__featured-img-link">
              <div class="blog-preview__featured-img-wrap">
                <img
                  [src]="featuredPost()!.coverImageUrl || ''"
                  [alt]="featuredPost()!.title"
                  class="blog-preview__featured-img"
                  loading="lazy"
                  onerror="this.src='https://placehold.co/700x394/003c7a/ffffff?text=CREOLIVE+DIGITAL'"
                />
              </div>
            </a>
            <div class="blog-preview__featured-body">
              <div *ngIf="featuredPost()!.tags?.length" class="blog-preview__tags">
                <span *ngFor="let tag of featuredPost()!.tags.slice(0,3)" class="blog-preview__tag">{{ tag.name }}</span>
              </div>
              <h3 class="blog-preview__featured-title">
                <a [routerLink]="['/blog', featuredPost()!.slug]">{{ featuredPost()!.title }}</a>
              </h3>
              <p class="blog-preview__featured-excerpt">{{ featuredPost()!.excerpt }}</p>
              <div class="blog-preview__meta">
                <span class="blog-preview__meta-item">
                  <lucide-icon [img]="calendarIcon" size="14" aria-hidden="true" />
                  <time [dateTime]="featuredPost()!.publishedAt ?? ''">{{ featuredPost()!.publishedAt | date:'MMM d, yyyy' }}</time>
                </span>
                <span *ngIf="featuredPost()!.readTimeMinutes" class="blog-preview__meta-item">
                  <lucide-icon [img]="clockIcon" size="14" aria-hidden="true" />
                  {{ featuredPost()!.readTimeMinutes }} min read
                </span>
              </div>
              <a [routerLink]="['/blog', featuredPost()!.slug]" class="blog-preview__read-link">
                Read Article
                <lucide-icon [img]="arrowRight" size="16" aria-hidden="true" />
              </a>
            </div>
          </article>

          <!-- Secondary posts -->
          <div *ngIf="secondaryPosts().length" class="blog-preview__secondary">
            <app-blog-card
              *ngFor="let post of secondaryPosts()"
              [data]="toCardData(post)"
            />
          </div>

        </div>

        <!-- View all -->
        <div class="blog-preview__cta">
          <app-button variant="ghost" size="md" [routerLink]="['/blog']">
            View All Posts
            <lucide-icon [img]="arrowRight" size="16" aria-hidden="true" />
          </app-button>
        </div>

      </div>
    </section>
  `,
  styleUrl: './blog-preview-section.component.scss',
})
export class BlogPreviewSectionComponent implements OnInit {
  private readonly api = inject(ApiService);

  readonly posts = signal<BlogPost[]>([]);
  readonly loading = signal(true);

  readonly featuredPost = computed(() => this.posts()[0] ?? null);
  readonly secondaryPosts = computed(() => this.posts().slice(1));

  readonly arrowRight = ArrowRight;
  readonly calendarIcon = Calendar;
  readonly clockIcon = Clock;

  ngOnInit(): void {
    this.api.get<BlogPost[]>('/blog?limit=3&published=true').subscribe({
      next: data => { this.posts.set(data); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }

  toCardData(post: BlogPost): BlogCardData {
    return {
      title: post.title,
      slug: post.slug,
      excerpt: post.excerpt,
      thumbnailUrl: post.coverImageUrl ?? '',
      publishedAt: post.publishedAt ?? '',
      tags: post.tags.map(t => t.name),
      readTimeMinutes: post.readTimeMinutes,
    };
  }
}
