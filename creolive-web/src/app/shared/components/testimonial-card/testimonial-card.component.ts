import { Component, Input } from '@angular/core';
import { NgIf, NgFor } from '@angular/common';
import { LucideAngularModule, Quote } from 'lucide-angular';

export interface TestimonialCardData {
  clientName: string;
  company: string;
  message: string;
  rating: number;
  imageUrl?: string;
}

@Component({
  selector: 'app-testimonial-card',
  standalone: true,
  imports: [NgIf, NgFor, LucideAngularModule],
  template: `
    <article class="testimonial-card" [class.testimonial-card--skeleton]="skeleton">
      <ng-container *ngIf="!skeleton; else skeletonTpl">
        <div class="testimonial-card__quote-icon" aria-hidden="true">
          <lucide-icon [img]="quoteIcon" size="32" />
        </div>
        <p class="testimonial-card__message">{{ data?.message }}</p>
        <hr class="testimonial-card__divider" />
        <div class="testimonial-card__footer">
          <img
            *ngIf="data?.imageUrl && !imgError"
            [src]="data!.imageUrl"
            [alt]="data?.clientName"
            class="testimonial-card__avatar"
            loading="lazy"
            (error)="imgError = true"
          />
          <div class="testimonial-card__avatar-placeholder" *ngIf="!data?.imageUrl || imgError" aria-hidden="true">
            {{ data?.clientName?.charAt(0) }}
          </div>
          <div class="testimonial-card__info">
            <span class="testimonial-card__name">{{ data?.clientName }}</span>
            <span class="testimonial-card__company">{{ data?.company }}</span>
          </div>
          <div class="testimonial-card__stars" [attr.aria-label]="data?.rating + ' stars out of 5'">
            <span
              *ngFor="let star of starsArray"
              class="testimonial-card__star"
              aria-hidden="true"
            >★</span>
          </div>
        </div>
      </ng-container>
      <ng-template #skeletonTpl>
        <div class="skeleton-block skeleton-block--icon"></div>
        <div class="skeleton-block skeleton-block--text"></div>
        <div class="skeleton-block skeleton-block--text"></div>
        <div class="skeleton-block skeleton-block--text-short"></div>
        <hr class="testimonial-card__divider" />
        <div class="skeleton-footer">
          <div class="skeleton-block skeleton-block--avatar"></div>
          <div>
            <div class="skeleton-block skeleton-block--name"></div>
            <div class="skeleton-block skeleton-block--company"></div>
          </div>
        </div>
      </ng-template>
    </article>
  `,
  styleUrl: './testimonial-card.component.scss',
})
export class TestimonialCardComponent {
  @Input() data: TestimonialCardData | null = null;
  @Input() skeleton = false;
  imgError = false;

  readonly quoteIcon = Quote;

  get starsArray(): number[] {
    return Array(this.data?.rating ?? 5).fill(0);
  }
}
