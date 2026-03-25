import { Component } from '@angular/core';
import { SkeletonComponent } from './skeleton.component';

@Component({
  selector: 'app-skeleton-service-card',
  standalone: true,
  imports: [SkeletonComponent],
  template: `
    <div class="sk-service-card" aria-hidden="true">
      <app-skeleton width="40px" height="40px" variant="rect" borderRadius="var(--radius-lg)" />
      <app-skeleton width="60%" height="20px" variant="text" />
      <div class="sk-service-card__lines">
        <app-skeleton width="100%" height="14px" variant="text" />
        <app-skeleton width="85%"  height="14px" variant="text" />
        <app-skeleton width="70%"  height="14px" variant="text" />
      </div>
    </div>
  `,
  styles: [`
    .sk-service-card {
      display: flex;
      flex-direction: column;
      gap: 12px;
      padding: var(--space-6);
      background: var(--bg-surface);
      border-radius: var(--radius-xl);
      border: 1px solid var(--border-default);
    }
    .sk-service-card__lines {
      display: flex;
      flex-direction: column;
      gap: 8px;
      margin-top: 4px;
    }
  `],
})
export class SkeletonServiceCardComponent {}
