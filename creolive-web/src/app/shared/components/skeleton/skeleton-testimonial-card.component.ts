import { Component } from '@angular/core';
import { SkeletonComponent } from './skeleton.component';

@Component({
  selector: 'app-skeleton-testimonial-card',
  standalone: true,
  imports: [SkeletonComponent],
  template: `
    <div class="sk-testimonial-card" aria-hidden="true">
      <div class="sk-testimonial-card__lines">
        <app-skeleton width="100%" height="14px" variant="text" />
        <app-skeleton width="90%"  height="14px" variant="text" />
        <app-skeleton width="75%"  height="14px" variant="text" />
      </div>
      <div class="sk-testimonial-card__author">
        <app-skeleton width="48px" height="48px" variant="circle" />
        <div class="sk-testimonial-card__author-info">
          <app-skeleton width="120px" height="16px" variant="text" />
          <app-skeleton width="90px"  height="13px" variant="text" />
        </div>
      </div>
    </div>
  `,
  styles: [`
    .sk-testimonial-card {
      display: flex;
      flex-direction: column;
      gap: 20px;
      padding: var(--space-6);
      background: var(--bg-surface);
      border-radius: var(--radius-xl);
      border: 1px solid var(--border-default);
      border-left: 4px solid var(--bg-overlay);
    }
    .sk-testimonial-card__lines {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .sk-testimonial-card__author {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .sk-testimonial-card__author-info {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
  `],
})
export class SkeletonTestimonialCardComponent {}
