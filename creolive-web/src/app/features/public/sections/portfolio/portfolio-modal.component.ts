import { Component, Input, Output, EventEmitter, HostListener, signal } from '@angular/core';
import { NgIf, NgFor } from '@angular/common';
import { LucideAngularModule, X, ChevronLeft, ChevronRight, ExternalLink } from 'lucide-angular';
import { PortfolioItem } from '../../../../core/models/portfolio.model';

@Component({
  selector: 'app-portfolio-modal',
  standalone: true,
  imports: [NgIf, NgFor, LucideAngularModule],
  template: `
    <div
      class="modal-backdrop"
      role="presentation"
      (click)="close.emit()"
    >
      <div
        class="modal"
        role="dialog"
        aria-modal="true"
        [attr.aria-label]="item?.title"
        (click)="$event.stopPropagation()"
      >
        <button class="modal__close" type="button" aria-label="Close modal" (click)="close.emit()">
          <lucide-icon [img]="xIcon" size="20" aria-hidden="true" />
        </button>

        <!-- Gallery -->
        <div class="modal__gallery">
          <div
            class="modal__main-image-wrap"
            (touchstart)="onTouchStart($event)"
            (touchend)="onTouchEnd($event)"
          >
            <button *ngIf="allImages().length > 1" class="modal__nav modal__nav--prev" aria-label="Previous image" (click)="prev()">
              <lucide-icon [img]="chevLeft" size="22" aria-hidden="true" />
            </button>
            <img
              [src]="currentImage()"
              [alt]="item?.title"
              class="modal__main-image"
              loading="eager"
            />
            <button *ngIf="allImages().length > 1" class="modal__nav modal__nav--next" aria-label="Next image" (click)="next()">
              <lucide-icon [img]="chevRight" size="22" aria-hidden="true" />
            </button>
          </div>

          <!-- Thumbnails -->
          <div *ngIf="allImages().length > 1" class="modal__thumbs">
            <button
              *ngFor="let img of allImages(); let i = index"
              type="button"
              class="modal__thumb"
              [class.modal__thumb--active]="activeIndex() === i"
              [attr.aria-label]="'View image ' + (i + 1)"
              (click)="setIndex(i)"
            >
              <img [src]="img" [alt]="'Image ' + (i + 1)" loading="lazy" />
            </button>
          </div>
        </div>

        <!-- Content -->
        <div class="modal__content">
          <span class="modal__category">{{ item?.category?.name }}</span>
          <h2 class="modal__title">{{ item?.title }}</h2>
          <p class="modal__desc">{{ item?.description }}</p>
          <a
            *ngIf="item?.projectUrl"
            [href]="item!.projectUrl!"
            target="_blank"
            rel="noopener noreferrer"
            class="modal__link"
          >
            <lucide-icon [img]="externalIcon" size="16" aria-hidden="true" />
            View Live Project
          </a>
        </div>
      </div>
    </div>
  `,
  styleUrl: './portfolio-modal.component.scss',
})
export class PortfolioModalComponent {
  @Input() item: PortfolioItem | null = null;
  @Output() close = new EventEmitter<void>();

  readonly xIcon = X;
  readonly chevLeft = ChevronLeft;
  readonly chevRight = ChevronRight;
  readonly externalIcon = ExternalLink;

  readonly activeIndex = signal(0);

  allImages(): string[] {
    if (!this.item) return [];
    const extras = (this.item.images ?? [])
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map(i => i.imageUrl);
    return this.item.coverImageUrl
      ? [this.item.coverImageUrl, ...extras]
      : extras;
  }

  currentImage(): string {
    return this.allImages()[this.activeIndex()] ?? '';
  }

  setIndex(i: number): void { this.activeIndex.set(i); }
  prev(): void { this.activeIndex.update(i => (i - 1 + this.allImages().length) % this.allImages().length); }
  next(): void { this.activeIndex.update(i => (i + 1) % this.allImages().length); }

  @HostListener('window:keydown', ['$event'])
  onKeydown(e: KeyboardEvent): void {
    if (e.key === 'Escape') this.close.emit();
    if (e.key === 'ArrowLeft') this.prev();
    if (e.key === 'ArrowRight') this.next();
  }

  private touchStartX = 0;

  onTouchStart(e: TouchEvent): void {
    this.touchStartX = e.changedTouches[0].clientX;
  }

  onTouchEnd(e: TouchEvent): void {
    const dx = e.changedTouches[0].clientX - this.touchStartX;
    if (Math.abs(dx) > 50) {
      dx < 0 ? this.next() : this.prev();
    }
  }
}
