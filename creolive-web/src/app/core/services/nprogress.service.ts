import { Injectable, inject, signal, effect, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Router, NavigationStart, NavigationEnd, NavigationCancel, NavigationError } from '@angular/router';
import { filter } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class NProgressService {
  readonly active = signal(false);
  private readonly platformId = inject(PLATFORM_ID);
  private bar: HTMLElement | null = null;

  constructor() {
    const router = inject(Router);

    if (!isPlatformBrowser(this.platformId)) return;

    this.createBar();

    router.events.pipe(filter(e =>
      e instanceof NavigationStart ||
      e instanceof NavigationEnd ||
      e instanceof NavigationCancel ||
      e instanceof NavigationError
    )).subscribe(event => {
      if (event instanceof NavigationStart) this.start();
      else this.done();
    });

    effect(() => {
      if (!this.bar) return;
      this.bar.style.opacity = this.active() ? '1' : '0';
      this.bar.style.width = this.active() ? '85%' : '100%';
    });
  }

  start(): void { this.active.set(true); }
  done(): void {
    if (!this.bar) return;
    this.bar.style.width = '100%';
    setTimeout(() => this.active.set(false), 200);
  }

  private createBar(): void {
    this.bar = document.createElement('div');
    this.bar.id = 'nprogress-bar';
    Object.assign(this.bar.style, {
      position: 'fixed',
      top: '0',
      left: '0',
      height: '3px',
      width: '0%',
      background: 'var(--color-primary)',
      zIndex: '9999',
      opacity: '0',
      transition: 'width 0.4s ease, opacity 0.3s ease',
      borderRadius: '0 2px 2px 0',
      boxShadow: '0 0 8px var(--color-primary)',
      pointerEvents: 'none',
    });
    document.body.appendChild(this.bar);
  }
}
