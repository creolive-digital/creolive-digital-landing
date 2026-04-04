import { Component, inject, OnInit, signal } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import {
  Globe, Code2, Smartphone, TrendingUp, BrainCircuit, PenTool,
  type LucideIconData,
} from 'lucide-angular';
import { ApiService } from '../../../../core/services/api.service';
import { Service } from '../../../../core/models/service.model';
import { ServiceCardComponent, ServiceCardData } from '../../../../shared/components/service-card/service-card.component';
import { RevealDirective } from '../../../../shared/directives/reveal.directive';

const ICON_MAP: Record<string, LucideIconData> = {
  Globe, Code2, Smartphone, TrendingUp, BrainCircuit, PenTool,
};

const SKELETON_RANGE = [1, 2, 3, 4, 5, 6];

@Component({
  selector: 'app-services-section',
  standalone: true,
  imports: [NgFor, NgIf, ServiceCardComponent, RevealDirective],
  template: `
    <section class="services" id="services" aria-labelledby="services-title">
      <div class="services__inner">

        <!-- Section header -->
        <div class="services__header" appReveal="fadeInUp">
          <span class="services__eyebrow">What We Do</span>
          <h2 id="services-title" class="services__title">Services Tailored for Growth</h2>
          <p class="services__subtitle">
            From concept to launch, we deliver end-to-end digital solutions that move the needle.
          </p>
        </div>

        <!-- Skeleton cards -->
        <div *ngIf="loading()" class="services__grid">
          <app-service-card
            *ngFor="let n of skeletonRange"
            [skeleton]="true"
            [index]="n"
          />
        </div>

        <!-- Live cards — stagger each card via revealDelay -->
        <div *ngIf="!loading()" class="services__grid">
          <div
            *ngFor="let svc of services(); let i = index"
            class="services__card-wrap"
            appReveal="scaleIn"
            [revealDelay]="i * 80"
          >
            <app-service-card [data]="svc" [index]="i + 1" />
          </div>
        </div>

      </div>
    </section>
  `,
  styleUrl: './services-section.component.scss',
})
export class ServicesSectionComponent implements OnInit {
  private readonly api = inject(ApiService);

  readonly services = signal<ServiceCardData[]>([]);
  readonly loading = signal(true);
  readonly skeletonRange = SKELETON_RANGE;

  ngOnInit(): void {
    this.api.get<Service[]>('/services').subscribe({
      next: data => {
        const sorted = data
          .filter(s => s.isActive)
          .sort((a, b) => a.sortOrder - b.sortOrder);
        this.services.set(sorted.map(s => ({
          title: s.title,
          description: s.description,
          icon: ICON_MAP[s.iconName] ?? Globe,
        })));
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }
}
