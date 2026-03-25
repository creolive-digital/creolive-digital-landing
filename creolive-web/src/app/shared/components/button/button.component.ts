import { Component, Input, HostBinding } from '@angular/core';
import { NgIf, NgClass } from '@angular/common';
import { LucideAngularModule, Loader2, ArrowRight, type LucideIconData } from 'lucide-angular';

export type ButtonVariant = 'primary' | 'secondary' | 'accent' | 'ghost' | 'danger' | 'link';
export type ButtonSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

@Component({
  selector: 'app-button',
  standalone: true,
  imports: [NgIf, NgClass, LucideAngularModule],
  template: `
    <button
      [type]="type"
      [disabled]="disabled || loading"
      [attr.aria-disabled]="disabled || loading"
      [attr.aria-busy]="loading"
      [ngClass]="buttonClasses"
      class="btn"
    >
      <lucide-icon
        *ngIf="loading"
        [img]="loaderIcon"
        [size]="iconSize"
        class="btn__spinner"
        aria-hidden="true"
      />
      <lucide-icon
        *ngIf="iconLeft && !loading"
        [img]="iconLeft"
        [size]="iconSize"
        class="btn__icon btn__icon--left"
        aria-hidden="true"
      />
      <span *ngIf="!loading" class="btn__label"><ng-content /></span>
      <lucide-icon
        *ngIf="iconRight && !loading"
        [img]="iconRight"
        [size]="iconSize"
        class="btn__icon btn__icon--right"
        aria-hidden="true"
      />
    </button>
  `,
  styleUrl: './button.component.scss',
})
export class ButtonComponent {
  @Input() variant: ButtonVariant = 'primary';
  @Input() size: ButtonSize = 'md';
  @Input() disabled = false;
  @Input() loading = false;
  @Input() fullWidth = false;
  @Input() ctaPill = false;
  @Input() type: 'button' | 'submit' | 'reset' = 'button';
  @Input() iconLeft: LucideIconData | null = null;
  @Input() iconRight: LucideIconData | null = null;

  readonly loaderIcon = Loader2;
  readonly arrowRightIcon = ArrowRight;

  get buttonClasses(): Record<string, boolean> {
    return {
      [`btn--${this.variant}`]: true,
      [`btn--${this.size}`]: true,
      'btn--full-width': this.fullWidth,
      'btn--cta-pill': this.ctaPill,
      'btn--loading': this.loading,
      'btn--disabled': this.disabled,
    };
  }

  get iconSize(): number {
    const sizes: Record<ButtonSize, number> = {
      xs: 14, sm: 16, md: 18, lg: 20, xl: 22,
    };
    return sizes[this.size];
  }
}
