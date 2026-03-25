import { Injectable, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { DOCUMENT } from '@angular/common';

export interface SeoConfig {
  title:       string;
  description: string;
  image?:      string;
  type?:       string;  // 'website' | 'article'
  noindex?:    boolean;
}

const SITE_NAME   = 'CREOLIVE DIGITAL';
const BASE_URL    = 'https://creolive.digital';
const DEFAULT_IMG = `${BASE_URL}/assets/images/og-default.jpg`;

@Injectable({ providedIn: 'root' })
export class SeoService {
  private meta   = inject(Meta);
  private titleSvc = inject(Title);
  private router = inject(Router);
  private doc    = inject(DOCUMENT);

  set(config: SeoConfig): void {
    const fullTitle = config.title.includes(SITE_NAME)
      ? config.title
      : `${config.title} | ${SITE_NAME}`;
    const url   = `${BASE_URL}${this.router.url}`;
    const image = config.image || DEFAULT_IMG;
    const type  = config.type  || 'website';

    this.titleSvc.setTitle(fullTitle);

    // Basic meta
    this.meta.updateTag({ name: 'description', content: config.description });
    this.meta.updateTag({ name: 'robots', content: config.noindex ? 'noindex, nofollow' : 'index, follow' });

    // Open Graph
    this.meta.updateTag({ property: 'og:title',       content: fullTitle });
    this.meta.updateTag({ property: 'og:description',  content: config.description });
    this.meta.updateTag({ property: 'og:url',          content: url });
    this.meta.updateTag({ property: 'og:type',         content: type });
    this.meta.updateTag({ property: 'og:image',        content: image });
    this.meta.updateTag({ property: 'og:site_name',    content: SITE_NAME });

    // Twitter Card
    this.meta.updateTag({ name: 'twitter:card',        content: 'summary_large_image' });
    this.meta.updateTag({ name: 'twitter:title',       content: fullTitle });
    this.meta.updateTag({ name: 'twitter:description', content: config.description });
    this.meta.updateTag({ name: 'twitter:image',       content: image });

    // Canonical
    this.setCanonical(url);
  }

  setNoindex(): void {
    this.meta.updateTag({ name: 'robots', content: 'noindex, nofollow' });
  }

  private setCanonical(url: string): void {
    let link = this.doc.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) {
      link = this.doc.createElement('link');
      link.setAttribute('rel', 'canonical');
      this.doc.head.appendChild(link);
    }
    link.setAttribute('href', url);
  }
}
