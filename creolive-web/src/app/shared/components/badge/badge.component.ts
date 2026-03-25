import { Component, Input } from '@angular/core';
import { NgClass } from '@angular/common';

export type BadgeVariant = 'category' | 'tag' | 'status';
export type BadgeStatus = 'published' | 'draft' | 'archived';

@Component({
  selector: 'app-badge',
  standalone: true,
  imports: [NgClass],
  template: `
    <span
      class="badge"
      [ngClass]="[
        'badge--' + variant,
        variant === 'status' ? 'badge--status-' + status : ''
      ]"
    >{{ label }}</span>
  `,
  styleUrl: './badge.component.scss',
})
export class BadgeComponent {
  @Input() label = '';
  @Input() variant: BadgeVariant = 'tag';
  @Input() status: BadgeStatus = 'published';
}
