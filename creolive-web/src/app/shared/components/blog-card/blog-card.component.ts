import { Component, Input } from '@angular/core';
import { NgIf, NgFor, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { LucideAngularModule, Clock, Calendar } from 'lucide-angular';

export interface BlogCardData {
  title: string;
  slug: string;
  excerpt: string;
  thumbnailUrl: string | null;
  publishedAt: string | null;
  tags: string[];
  readTimeMinutes?: number;
}

@Component({
  selector: 'app-blog-card',
  standalone: true,
  imports: [NgIf, NgFor, DatePipe, RouterLink, LucideAngularModule],
  template: `
    <article class="blog-card" [class.blog-card--skeleton]="skeleton">
      <ng-container *ngIf="!skeleton; else skeletonTpl">
        <a [routerLink]="['/blog', data?.slug]" class="blog-card__image-link" tabindex="-1" aria-hidden="true">
          <div class="blog-card__image-wrap">
            <img
              [src]="data?.thumbnailUrl || PLACEHOLDER"
              [alt]="data?.title"
              class="blog-card__image"
              loading="lazy"
              (error)="onImgError($event)"
            />
          </div>
        </a>
        <div class="blog-card__body">
          <div class="blog-card__tags" *ngIf="data?.tags?.length">
            <span class="blog-card__tag" *ngFor="let tag of data!.tags.slice(0, 3)">{{ tag }}</span>
          </div>
          <h3 class="blog-card__title clamp-2">
            <a [routerLink]="['/blog', data?.slug]">{{ data?.title }}</a>
          </h3>
          <p class="blog-card__excerpt clamp-3">{{ data?.excerpt }}</p>
          <div class="blog-card__meta">
            <span class="blog-card__meta-item">
              <lucide-icon [img]="calendarIcon" size="14" aria-hidden="true" />
              <time [dateTime]="data?.publishedAt">{{ data?.publishedAt | date:'MMM d, yyyy' }}</time>
            </span>
            <span class="blog-card__meta-item" *ngIf="data?.readTimeMinutes">
              <lucide-icon [img]="clockIcon" size="14" aria-hidden="true" />
              {{ data?.readTimeMinutes }} min read
            </span>
          </div>
        </div>
      </ng-container>
      <ng-template #skeletonTpl>
        <div class="skeleton-img"></div>
        <div class="skeleton-body">
          <div class="skeleton-block skeleton-block--tag"></div>
          <div class="skeleton-block skeleton-block--title"></div>
          <div class="skeleton-block skeleton-block--text"></div>
          <div class="skeleton-block skeleton-block--text-short"></div>
          <div class="skeleton-block skeleton-block--meta"></div>
        </div>
      </ng-template>
    </article>
  `,
  styleUrl: './blog-card.component.scss',
})
export class BlogCardComponent {
  @Input() data: BlogCardData | null = null;
  @Input() skeleton = false;

  readonly calendarIcon = Calendar;
  readonly clockIcon = Clock;
  readonly PLACEHOLDER = '/images/img-placeholder.svg';

  onImgError(event: Event): void {
    (event.target as HTMLImageElement).src = this.PLACEHOLDER;
  }
}
