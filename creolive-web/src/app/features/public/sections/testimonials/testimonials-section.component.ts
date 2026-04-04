import {
  Component, inject, OnInit, OnDestroy, signal,
  ElementRef, ViewChild, AfterViewInit, PLATFORM_ID,
} from '@angular/core';
import { isPlatformBrowser, NgFor, NgIf } from '@angular/common';
import { ApiService } from '../../../../core/services/api.service';
import { Testimonial } from '../../../../core/models/testimonial.model';
import { TestimonialCardComponent, TestimonialCardData } from '../../../../shared/components/testimonial-card/testimonial-card.component';
import { RevealDirective } from '../../../../shared/directives/reveal.directive';

const SKELETON_RANGE = [1, 2, 3];

@Component({
  selector: 'app-testimonials-section',
  standalone: true,
  imports: [NgFor, NgIf, TestimonialCardComponent, RevealDirective],
  template: `
    <section *ngIf="testimonials().length > 0 || loading()" class="testimonials" id="testimonials" aria-labelledby="testimonials-title">
      <div class="testimonials__inner">

        <!-- Header -->
        <div class="testimonials__header" appReveal="fadeInUp">
          <span class="testimonials__eyebrow">Client Stories</span>
          <h2 id="testimonials-title" class="testimonials__title">What Our Clients Say</h2>
        </div>

        <!-- Skeleton -->
        <div *ngIf="loading()" class="testimonials__grid">
          <app-testimonial-card *ngFor="let n of skeletonRange" [skeleton]="true" />
        </div>

        <!-- Desktop grid -->
        <div *ngIf="!loading()" class="testimonials__grid testimonials__grid--desktop"
          appReveal="staggerChildren" [staggerDelay]="100">
          <app-testimonial-card
            *ngFor="let t of testimonials()"
            [data]="toCardData(t)"
          />
        </div>

        <!-- Mobile carousel -->
        <div *ngIf="!loading()" class="testimonials__carousel" #carousel
          (touchstart)="onTouchStart()"
          (touchend)="onTouchEnd()"
          (scroll)="onCarouselScroll()"
        >
          <div
            *ngFor="let t of testimonials()"
            class="testimonials__slide"
          >
            <app-testimonial-card [data]="toCardData(t)" />
          </div>
        </div>

        <!-- Dots -->
        <div *ngIf="!loading() && testimonials().length > 1" class="testimonials__dots" aria-hidden="true">
          <button
            *ngFor="let t of testimonials(); let i = index"
            type="button"
            class="testimonials__dot"
            [class.testimonials__dot--active]="activeDot() === i"
            (click)="scrollToSlide(i)"
          ></button>
        </div>

      </div>
    </section>
  `,
  styleUrl: './testimonials-section.component.scss',
})
export class TestimonialsSectionComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('carousel') carouselRef?: ElementRef<HTMLElement>;

  private readonly api = inject(ApiService);
  private readonly platformId = inject(PLATFORM_ID);

  readonly testimonials = signal<Testimonial[]>([]);
  readonly loading = signal(true);
  readonly activeDot = signal(0);
  readonly skeletonRange = SKELETON_RANGE;

  private autoPlayTimer: ReturnType<typeof setInterval> | null = null;
  private touching = false;

  ngOnInit(): void {
    this.api.get<Testimonial[]>('/testimonials').subscribe({
      next: data => {
        this.testimonials.set(
          data.filter(t => t.isActive).sort((a, b) => a.sortOrder - b.sortOrder)
        );
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  ngAfterViewInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.startAutoPlay();
    }
  }

  ngOnDestroy(): void {
    if (this.autoPlayTimer) clearInterval(this.autoPlayTimer);
  }

  onTouchStart(): void {
    this.touching = true;
    if (this.autoPlayTimer) clearInterval(this.autoPlayTimer);
  }

  onTouchEnd(): void {
    this.touching = false;
    setTimeout(() => this.startAutoPlay(), 2000);
  }

  onCarouselScroll(): void {
    const el = this.carouselRef?.nativeElement;
    if (!el) return;
    const index = Math.round(el.scrollLeft / el.offsetWidth);
    this.activeDot.set(index);
  }

  scrollToSlide(index: number): void {
    const el = this.carouselRef?.nativeElement;
    if (!el) return;
    el.scrollTo({ left: index * el.offsetWidth, behavior: 'smooth' });
  }

  private startAutoPlay(): void {
    if (this.autoPlayTimer) clearInterval(this.autoPlayTimer);
    if (this.testimonials().length <= 1) return;
    this.autoPlayTimer = setInterval(() => {
      if (this.touching) return;
      const next = (this.activeDot() + 1) % this.testimonials().length;
      this.scrollToSlide(next);
    }, 5000);
  }

  toCardData(t: Testimonial): TestimonialCardData {
    return {
      clientName: t.clientName,
      company: `${t.clientTitle}${t.clientCompany ? ', ' + t.clientCompany : ''}`,
      message: t.message,
      rating: t.rating,
      imageUrl: t.avatarUrl ?? undefined,
    };
  }
}
