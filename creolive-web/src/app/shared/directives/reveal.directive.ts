import {
  Directive, ElementRef, Input, OnInit, OnDestroy, PLATFORM_ID, inject,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

export type RevealVariant = 'fadeInUp' | 'fadeInLeft' | 'fadeInRight' | 'scaleIn' | 'staggerChildren';

@Directive({
  selector: '[appReveal]',
  standalone: true,
})
export class RevealDirective implements OnInit, OnDestroy {
  /** Animation variant — also accepted as `appReveal` binding value */
  @Input('appReveal') variant: RevealVariant | '' = 'fadeInUp';
  @Input() revealThreshold = 0.15;
  /** ms delay between stagger children */
  @Input() staggerDelay = 100;

  private readonly el = inject(ElementRef<HTMLElement>);
  private readonly platformId = inject(PLATFORM_ID);
  private observer: IntersectionObserver | null = null;

  ngOnInit(): void {
    const el = this.el.nativeElement;
    const variant = this.variant || 'fadeInUp';

    if (!isPlatformBrowser(this.platformId)) {
      el.classList.add('revealed');
      return;
    }

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      el.classList.add('revealed', `reveal-${variant}`);
      return;
    }

    // Apply initial hidden state
    el.classList.add(`reveal-${variant}`);

    if (variant === 'staggerChildren') {
      Array.from(el.children).forEach((child, i) => {
        (child as HTMLElement).style.animationDelay = `${i * this.staggerDelay}ms`;
        (child as HTMLElement).classList.add('stagger-child');
      });
    }

    this.observer = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting) {
        el.classList.add('revealed');
        this.observer?.disconnect();
      }
    }, { threshold: this.revealThreshold });

    this.observer.observe(el);
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }
}
