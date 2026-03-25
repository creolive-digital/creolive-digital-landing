import { Injectable, signal } from '@angular/core';

export type ToastType = 'success' | 'error' | 'info' | 'warning';

export interface Toast {
  id: number;
  type: ToastType;
  title: string;
  message?: string;
  timerId?: ReturnType<typeof setTimeout>;
}

let nextId = 0;
const MAX_TOASTS = 3;
const AUTO_DISMISS_MS = 4000;

@Injectable({ providedIn: 'root' })
export class ToastService {
  readonly toasts = signal<Toast[]>([]);

  success(title: string, message?: string): void { this.add('success', title, message); }
  error(title: string, message?: string): void { this.add('error', title, message); }
  info(title: string, message?: string): void { this.add('info', title, message); }
  warning(title: string, message?: string): void { this.add('warning', title, message); }

  dismiss(id: number): void {
    this.toasts.update(list => {
      const toast = list.find(t => t.id === id);
      if (toast?.timerId) clearTimeout(toast.timerId);
      return list.filter(t => t.id !== id);
    });
  }

  private add(type: ToastType, title: string, message?: string): void {
    const id = nextId++;
    const toast: Toast = { id, type, title, message };

    this.toasts.update(list => {
      const trimmed = list.length >= MAX_TOASTS ? list.slice(1) : list;
      return [...trimmed, toast];
    });

    const timerId = setTimeout(() => this.dismiss(id), AUTO_DISMISS_MS);
    this.toasts.update(list =>
      list.map(t => (t.id === id ? { ...t, timerId } : t))
    );
  }
}
