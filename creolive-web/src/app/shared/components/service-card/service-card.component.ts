import { Component, Input } from '@angular/core';
import { NgIf, DecimalPipe } from '@angular/common';
import { LucideAngularModule, type LucideIconData, ArrowRight } from 'lucide-angular';

export interface ServiceCardData {
  title: string;
  description: string;
  iconClass?: string;
  icon?: LucideIconData;
}

@Component({
  selector: 'app-service-card',
  standalone: true,
  imports: [NgIf, DecimalPipe, LucideAngularModule],
  template: `
    <article class="service-card" [class.service-card--skeleton]="skeleton">
      <ng-container *ngIf="!skeleton; else skeletonTpl">
        <span class="service-card__number">{{ index | number:'2.0-0' }}</span>
        <div class="service-card__icon" *ngIf="data?.icon">
          <lucide-icon [img]="data!.icon!" size="48" aria-hidden="true" />
        </div>
        <h3 class="service-card__title">{{ data?.title }}</h3>
        <p class="service-card__description">{{ data?.description }}</p>
        <a class="service-card__link" href="#contact" aria-label="Learn more about {{ data?.title }}">
          Learn More
          <lucide-icon [img]="arrowRight" size="16" aria-hidden="true" />
        </a>
      </ng-container>
      <ng-template #skeletonTpl>
        <div class="skeleton-block skeleton-block--icon"></div>
        <div class="skeleton-block skeleton-block--title"></div>
        <div class="skeleton-block skeleton-block--text"></div>
        <div class="skeleton-block skeleton-block--text skeleton-block--text-short"></div>
      </ng-template>
    </article>
  `,
  styleUrl: './service-card.component.scss',
})
export class ServiceCardComponent {
  @Input() data: ServiceCardData | null = null;
  @Input() index = 1;
  @Input() skeleton = false;

  readonly arrowRight = ArrowRight;
}
