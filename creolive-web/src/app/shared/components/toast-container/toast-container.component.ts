import { Component, inject } from '@angular/core';
import { NgFor, NgIf, NgClass } from '@angular/common';
import {
  LucideAngularModule,
  CheckCircle, XCircle, Info, AlertTriangle, X,
} from 'lucide-angular';
import { ToastService, Toast, ToastType } from '../../../core/services/toast.service';

@Component({
  selector: 'app-toast-container',
  standalone: true,
  imports: [NgFor, NgIf, NgClass, LucideAngularModule],
  template: `
    <div class="toast-container" aria-live="polite" aria-atomic="false">
      <div
        *ngFor="let toast of toastService.toasts(); trackBy: trackById"
        class="toast"
        [ngClass]="'toast--' + toast.type"
        role="alert"
      >
        <lucide-icon
          [img]="iconFor(toast.type)"
          size="18"
          class="toast__icon"
          aria-hidden="true"
        />
        <div class="toast__body">
          <p class="toast__title">{{ toast.title }}</p>
          <p *ngIf="toast.message" class="toast__message">{{ toast.message }}</p>
        </div>
        <button
          type="button"
          class="toast__close"
          aria-label="Dismiss notification"
          (click)="toastService.dismiss(toast.id)"
        >
          <lucide-icon [img]="closeIcon" size="16" aria-hidden="true" />
        </button>
      </div>
    </div>
  `,
  styleUrl: './toast-container.component.scss',
})
export class ToastContainerComponent {
  readonly toastService = inject(ToastService);

  readonly closeIcon = X;
  readonly icons = {
    success: CheckCircle,
    error: XCircle,
    info: Info,
    warning: AlertTriangle,
  };

  iconFor(type: ToastType) {
    return this.icons[type];
  }

  trackById(_index: number, toast: Toast): number {
    return toast.id;
  }
}
