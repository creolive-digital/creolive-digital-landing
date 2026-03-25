import { Component } from '@angular/core';
import { SkeletonComponent } from './skeleton.component';

@Component({
  selector: 'app-skeleton-portfolio-card',
  standalone: true,
  imports: [SkeletonComponent],
  template: `
    <div class="sk-portfolio-card" aria-hidden="true">
      <app-skeleton width="100%" height="100%" variant="rect" borderRadius="var(--radius-lg)" />
    </div>
  `,
  styles: [`
    .sk-portfolio-card {
      aspect-ratio: 4/3;
      border-radius: var(--radius-lg);
      overflow: hidden;
    }
  `],
})
export class SkeletonPortfolioCardComponent {}
