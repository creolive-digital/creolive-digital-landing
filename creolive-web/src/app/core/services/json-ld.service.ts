import { Injectable, inject } from '@angular/core';
import { DOCUMENT } from '@angular/common';

@Injectable({ providedIn: 'root' })
export class JsonLdService {
  private doc = inject(DOCUMENT);
  private readonly SCRIPT_ID = 'json-ld-schema';

  setSchema(schema: object): void {
    let script = this.doc.getElementById(this.SCRIPT_ID) as HTMLScriptElement | null;
    if (!script) {
      script = this.doc.createElement('script');
      script.id   = this.SCRIPT_ID;
      script.type = 'application/ld+json';
      this.doc.head.appendChild(script);
    }
    script.textContent = JSON.stringify(schema);
  }

  removeSchema(): void {
    this.doc.getElementById(this.SCRIPT_ID)?.remove();
  }

  organizationSchema(opts: {
    name: string; url: string; logo: string; sameAs: string[];
  }): object {
    return { '@context': 'https://schema.org', '@type': 'Organization', ...opts };
  }

  articleSchema(opts: {
    headline: string; datePublished: string; dateModified: string; image: string;
  }): object {
    return {
      '@context':    'https://schema.org',
      '@type':       'Article',
      headline:      opts.headline,
      datePublished: opts.datePublished,
      dateModified:  opts.dateModified,
      image:         opts.image,
      author: { '@type': 'Organization', name: 'CREOLIVE DIGITAL' },
      publisher: { '@type': 'Organization', name: 'CREOLIVE DIGITAL' },
    };
  }

  localBusinessSchema(opts: {
    name: string; email: string; telephone: string; address: string; url: string;
  }): object {
    return {
      '@context':   'https://schema.org',
      '@type':      'LocalBusiness',
      name:         opts.name,
      email:        opts.email,
      telephone:    opts.telephone,
      url:          opts.url,
      address: { '@type': 'PostalAddress', streetAddress: opts.address },
    };
  }
}
