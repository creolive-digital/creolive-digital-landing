import { Component, Input } from '@angular/core';
import { NgIf } from '@angular/common';
import { LucideAngularModule, ExternalLink } from 'lucide-angular';

export interface PortfolioCardData {
  title: string;
  categoryName: string;
  thumbnailUrl: string;
  projectUrl?: string;
}

@Component({
  selector: 'app-portfolio-card',
  standalone: true,
  imports: [NgIf, LucideAngularModule],
  template: `
    <article class="portfolio-card" [class.portfolio-card--skeleton]="skeleton">
      <ng-container *ngIf="!skeleton; else skeletonTpl">
        <div class="portfolio-card__image-wrap">
          <img
            [src]="data?.thumbnailUrl || PLACEHOLDER"
            [alt]="data?.title"
            class="portfolio-card__image"
            loading="lazy"
            (error)="onImgError($event)"
          />
          <div class="portfolio-card__overlay-glow" aria-hidden="true"></div>
          <div class="portfolio-card__overlay" aria-hidden="true">
            <span class="portfolio-card__badge">{{ data?.categoryName }}</span>
            <h3 class="portfolio-card__title">{{ data?.title }}</h3>
            <a
              *ngIf="data?.projectUrl"
              [href]="data!.projectUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="portfolio-card__view-btn"
              [attr.aria-label]="'View project: ' + data?.title"
            >
              <lucide-icon [img]="externalLinkIcon" size="20" aria-hidden="true" />
            </a>
          </div>
        </div>
      </ng-container>
      <ng-template #skeletonTpl>
        <div class="skeleton-img"></div>
      </ng-template>
    </article>
  `,
  styleUrl: './portfolio-card.component.scss',
})
export class PortfolioCardComponent {
  @Input() data: PortfolioCardData | null = null;
  @Input() skeleton = false;

  readonly externalLinkIcon = ExternalLink;
  readonly PLACEHOLDER = '/images/img-placeholder.svg';

  onImgError(event: Event): void {
    (event.target as HTMLImageElement).src = this.PLACEHOLDER;
  }
}
