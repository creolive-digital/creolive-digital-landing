import { Component, Input } from '@angular/core';

export type SkeletonVariant = 'text' | 'rect' | 'circle';

@Component({
  selector: 'app-skeleton',
  standalone: true,
  template: `<span class="skeleton" [style]="hostStyle" aria-hidden="true"></span>`,
  styles: [`
    .skeleton {
      display: block;
      background: var(--bg-overlay);
      position: relative;
      overflow: hidden;
      border-radius: var(--radius-sm);

      &::after {
        content: '';
        position: absolute;
        inset: 0;
        background: linear-gradient(
          90deg,
          transparent 25%,
          rgba(255, 255, 255, 0.12) 50%,
          transparent 75%
        );
        background-size: 200% 100%;
        animation: shimmer 1.5s infinite linear;
      }

      [data-theme='dark'] &::after {
        background: linear-gradient(
          90deg,
          transparent 25%,
          rgba(255, 255, 255, 0.06) 50%,
          transparent 75%
        );
        background-size: 200% 100%;
      }
    }

    @keyframes shimmer {
      from { background-position: 200% 0; }
      to   { background-position: -200% 0; }
    }

    @media (prefers-reduced-motion: reduce) {
      .skeleton::after { animation: none; }
    }
  `],
})
export class SkeletonComponent {
  @Input() width = '100%';
  @Input() height = '16px';
  @Input() borderRadius = '';
  @Input() variant: SkeletonVariant = 'rect';

  get hostStyle(): Record<string, string> {
    const radius = this.borderRadius ||
      (this.variant === 'circle' ? '50%' :
       this.variant === 'text'   ? 'var(--radius-sm)' : 'var(--radius-md)');
    return {
      width: this.width,
      height: this.height,
      borderRadius: radius,
    };
  }
}
