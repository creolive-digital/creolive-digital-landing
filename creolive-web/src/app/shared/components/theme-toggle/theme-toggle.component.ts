import { Component, inject } from '@angular/core';
import { NgIf } from '@angular/common';
import { LucideAngularModule, Sun, Moon } from 'lucide-angular';
import { ThemeService } from '../../../core/services/theme.service';

@Component({
  selector: 'app-theme-toggle',
  standalone: true,
  imports: [NgIf, LucideAngularModule],
  template: `
    <button
      class="theme-toggle"
      [class.dark-active]="isDark()"
      (click)="themeService.toggle()"
      [attr.aria-label]="isDark() ? 'Switch to light mode' : 'Switch to dark mode'"
      type="button"
    >
      <lucide-icon
        *ngIf="isDark()"
        [img]="sunIcon"
        size="20"
        aria-hidden="true"
      />
      <lucide-icon
        *ngIf="!isDark()"
        [img]="moonIcon"
        size="20"
        aria-hidden="true"
      />
    </button>
  `,
  styles: [`
    .theme-toggle {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 40px;
      height: 40px;
      border-radius: var(--radius-full);
      color: var(--text-secondary);
      transition:
        color var(--duration-normal) var(--ease-default),
        background-color var(--duration-normal) var(--ease-default),
        transform var(--duration-normal) var(--ease-spring);

      &:hover {
        background-color: var(--bg-overlay);
        color: var(--text-primary);
      }

      &:active {
        transform: scale(0.9) rotate(15deg);
      }

      lucide-icon {
        transition: transform var(--duration-moderate) var(--ease-spring);
      }

      &.dark-active lucide-icon {
        transform: rotate(180deg);
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .theme-toggle,
      .theme-toggle lucide-icon {
        transition: none !important;
        transform: none !important;
      }
    }
  `],
})
export class ThemeToggleComponent {
  readonly themeService = inject(ThemeService);
  readonly sunIcon = Sun;
  readonly moonIcon = Moon;

  isDark(): boolean {
    return this.themeService.theme() === 'dark';
  }
}
