import { Component, inject, OnInit, signal, computed } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { ApiService } from '../../../../core/services/api.service';
import { PortfolioCategory, PortfolioItem } from '../../../../core/models/portfolio.model';
import { PortfolioCardComponent, PortfolioCardData } from '../../../../shared/components/portfolio-card/portfolio-card.component';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { PortfolioModalComponent } from './portfolio-modal.component';
import { RevealDirective } from '../../../../shared/directives/reveal.directive';

const PAGE_SIZE = 6;
const SKELETON_RANGE = [1, 2, 3, 4, 5, 6];

@Component({
  selector: 'app-portfolio-section',
  standalone: true,
  imports: [NgFor, NgIf, PortfolioCardComponent, ButtonComponent, PortfolioModalComponent, RevealDirective],
  template: `
    <section class="portfolio" id="portfolio" aria-labelledby="portfolio-title">
      <div class="portfolio__inner">

        <!-- Header -->
        <div class="portfolio__header" appReveal="fadeInUp">
          <span class="portfolio__eyebrow">Our Work</span>
          <h2 id="portfolio-title" class="portfolio__title">Work That Speaks for Itself</h2>
          <p class="portfolio__subtitle">
            Explore our portfolio of web apps, brand identities, and digital experiences.
          </p>
        </div>

        <!-- Filter tabs -->
        <div *ngIf="!loading()" class="portfolio__filters" role="tablist" aria-label="Filter portfolio by category">
          <button
            role="tab"
            class="portfolio__filter"
            [class.portfolio__filter--active]="activeFilter() === 'all'"
            [attr.aria-selected]="activeFilter() === 'all'"
            (click)="setFilter('all')"
          >All</button>
          <button
            *ngFor="let cat of categories()"
            role="tab"
            class="portfolio__filter"
            [class.portfolio__filter--active]="activeFilter() === cat.slug"
            [attr.aria-selected]="activeFilter() === cat.slug"
            (click)="setFilter(cat.slug)"
          >{{ cat.name }}</button>
        </div>

        <!-- Grid skeleton -->
        <div *ngIf="loading()" class="portfolio__grid">
          <app-portfolio-card *ngFor="let n of skeletonRange" [skeleton]="true" />
        </div>

        <!-- Live grid -->
        <div *ngIf="!loading()" class="portfolio__grid">
          <button
            *ngFor="let item of visibleItems(); trackBy: trackById"
            type="button"
            class="portfolio__item"
            [attr.aria-label]="'View project: ' + item.title"
            (click)="openModal(item)"
          >
            <app-portfolio-card [data]="toCardData(item)" />
          </button>
        </div>

        <!-- Load More -->
        <div *ngIf="hasMore()" class="portfolio__load-more">
          <app-button variant="secondary" size="md" (click)="loadMore()">
            Load More Projects
          </app-button>
        </div>

      </div>
    </section>

    <!-- Modal -->
    <app-portfolio-modal
      *ngIf="selectedItem()"
      [item]="selectedItem()"
      (close)="closeModal()"
    />
  `,
  styleUrl: './portfolio-section.component.scss',
})
export class PortfolioSectionComponent implements OnInit {
  private readonly api = inject(ApiService);

  readonly allItems = signal<PortfolioItem[]>([]);
  readonly categories = signal<PortfolioCategory[]>([]);
  readonly loading = signal(true);
  readonly activeFilter = signal('all');
  readonly page = signal(1);
  readonly selectedItem = signal<PortfolioItem | null>(null);
  readonly skeletonRange = SKELETON_RANGE;

  readonly filteredItems = computed(() => {
    const f = this.activeFilter();
    return f === 'all'
      ? this.allItems()
      : this.allItems().filter(i => i.category?.slug === f);
  });

  readonly visibleItems = computed(() =>
    this.filteredItems().slice(0, this.page() * PAGE_SIZE)
  );

  readonly hasMore = computed(() =>
    this.visibleItems().length < this.filteredItems().length
  );

  ngOnInit(): void {
    this.api.get<PortfolioCategory[]>('/portfolio/categories').subscribe({
      next: cats => this.categories.set(cats),
      error: () => {},
    });
    this.api.get<PortfolioItem[]>('/portfolio').subscribe({
      next: items => {
        this.allItems.set(
          items.filter(i => i.isActive).sort((a, b) => a.sortOrder - b.sortOrder)
        );
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  setFilter(slug: string): void {
    this.activeFilter.set(slug);
    this.page.set(1);
  }

  loadMore(): void { this.page.update(p => p + 1); }

  openModal(item: PortfolioItem): void { this.selectedItem.set(item); }
  closeModal(): void { this.selectedItem.set(null); }

  toCardData(item: PortfolioItem): PortfolioCardData {
    return {
      title: item.title,
      categoryName: item.category?.name ?? '',
      thumbnailUrl: item.coverImageUrl,
      projectUrl: item.projectUrl ?? undefined,
    };
  }

  trackById(_i: number, item: PortfolioItem): number { return item.id; }
}
