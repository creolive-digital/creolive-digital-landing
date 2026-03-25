import { Component } from '@angular/core';
import { SkeletonComponent } from './skeleton.component';

@Component({
  selector: 'app-skeleton-blog-card',
  standalone: true,
  imports: [SkeletonComponent],
  template: `
    <div class="sk-blog-card" aria-hidden="true">
      <app-skeleton width="100%" height="200px" variant="rect" borderRadius="var(--radius-lg) var(--radius-lg) 0 0" />
      <div class="sk-blog-card__body">
        <app-skeleton width="80px" height="22px" variant="text" borderRadius="var(--radius-full)" />
        <app-skeleton width="95%" height="20px" variant="text" />
        <app-skeleton width="75%" height="20px" variant="text" />
        <div class="sk-blog-card__meta">
          <app-skeleton width="60px" height="14px" variant="text" />
          <app-skeleton width="60px" height="14px" variant="text" />
        </div>
      </div>
    </div>
  `,
  styles: [`
    .sk-blog-card {
      background: var(--bg-surface);
      border-radius: var(--radius-lg);
      border: 1px solid var(--border-default);
      overflow: hidden;
    }
    .sk-blog-card__body {
      display: flex;
      flex-direction: column;
      gap: 12px;
      padding: var(--space-5);
    }
    .sk-blog-card__meta {
      display: flex;
      gap: 16px;
      padding-top: 4px;
    }
  `],
})
export class SkeletonBlogCardComponent {}
