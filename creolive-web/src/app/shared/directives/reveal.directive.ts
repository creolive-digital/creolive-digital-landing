import {
  Directive, ElementRef, Input, OnInit, OnDestroy, PLATFORM_ID, inject,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

export type RevealVariant =
  | 'fadeInUp' | 'fadeInDown'
  | 'fadeInLeft' | 'fadeInRight'
  | 'scaleIn' | 'scaleUp'
  | 'staggerChildren';

@Directive({
  selector: '[appReveal]',
  standalone: true,
})
export class RevealDirective implements OnInit, OnDestroy {
  /** Animation variant — also accepted as `appReveal` binding value */
  @Input('appReveal') variant: RevealVariant | '' = 'fadeInUp';
  @Input() revealThreshold = 0.12;
  /** Extra root margin to trigger reveal slightly before element enters viewport */
  @Input() revealMargin = '0px 0px -60px 0px';
  /** ms delay applied to this element before revealing */
  @Input() revealDelay = 0;
  /** ms delay between stagger children */
  @Input() staggerDelay = 90;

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

    el.classList.add(`reveal-${variant}`);

    if (this.revealDelay > 0) {
      el.style.transitionDelay = `${this.revealDelay}ms`;
    }

    if (variant === 'staggerChildren') {
      Array.from(el.children).forEach((child, i) => {
        (child as HTMLElement).style.transitionDelay = `${i * this.staggerDelay}ms`;
        (child as HTMLElement).classList.add('stagger-child');
      });
    }

    this.observer = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting) {
        el.classList.add('revealed');
        this.observer?.disconnect();
      }
    }, {
      threshold: this.revealThreshold,
      rootMargin: this.revealMargin,
    });

    this.observer.observe(el);
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }
}
