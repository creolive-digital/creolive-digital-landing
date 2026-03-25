# EPIC-08 — SEO & Performance

**Status:** Ready for Development
**Priority:** P1 — Should Have
**Effort:** S (Small)
**Phase:** 1
**Depends On:** EPIC-03, EPIC-06

---

## Goal

Ensure the CREOLIVE DIGITAL website ranks well on search engines and loads fast — meeting a Lighthouse score of 90+ across Performance, SEO, and Accessibility — so that organic traffic grows from day one after launch.

---

## Why This Matters

A beautiful website that nobody finds is a missed opportunity. SEO is the difference between paying for every visitor and earning them. For a company selling digital services, ranking on Google for "AI web development" or "UI/UX design company" is a competitive business advantage.

---

## User Stories

### US-08-01 — Meta Tags & Open Graph
**As a** search engine or social media platform,
**I want** to read correct meta tags on every page,
**So that** the site appears with accurate titles, descriptions, and preview images in search results and social shares.

**Acceptance Criteria:**
- [ ] Angular `Meta` and `Title` services used to set per-route head tags
- [ ] Landing page:
  - `<title>CREOLIVE DIGITAL — Where Imagination Becomes Real</title>`
  - `<meta name="description" content="AI-powered web app design & development and UI/UX design for web and mobile. Let's build something remarkable.">` (≤ 160 chars)
  - `<meta name="keywords" content="AI web development, UI/UX design, web application, mobile app design">`
- [ ] Blog landing page: `<title>Blog | CREOLIVE DIGITAL</title>`
- [ ] Blog post page: `<title>{post.title} | CREOLIVE DIGITAL</title>`, `<meta name="description" content="{post.excerpt}">`
- [ ] Open Graph tags on all pages:
  - `og:title`, `og:description`, `og:url`, `og:type`, `og:image` (site logo or post thumbnail), `og:site_name`
- [ ] Twitter Card tags: `twitter:card`, `twitter:title`, `twitter:description`, `twitter:image`
- [ ] Canonical URL tag: `<link rel="canonical" href="https://creolive.digital{currentPath}">`
- [ ] Robots meta: `<meta name="robots" content="index, follow">` on all public pages
- [ ] Admin routes: `<meta name="robots" content="noindex, nofollow">`

---

### US-08-02 — Structured Data (JSON-LD)
**As a** search engine,
**I want** structured data on key pages,
**So that** rich results (like article cards, business info) can appear in search results.

**Acceptance Criteria:**
- [ ] Landing page: `Organization` schema
  ```json
  {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": "CREOLIVE DIGITAL",
    "url": "https://creolive.digital",
    "logo": "https://creolive.digital/assets/images/full.png",
    "sameAs": ["facebook_url", "linkedin_url", "youtube_url"]
  }
  ```
- [ ] Blog post page: `Article` schema (headline, datePublished, dateModified, author, image)
- [ ] Contact section: `LocalBusiness` schema (name, email, telephone, address if provided)
- [ ] JSON-LD injected via Angular `Meta` service or custom `JsonLdService`

---

### US-08-03 — Sitemap & Robots.txt
**As a** search engine crawler,
**I want** a sitemap and robots.txt available,
**So that** all important pages are discovered and indexed efficiently.

**Acceptance Criteria:**
- [ ] `GET /sitemap.xml` — served by ASP.NET Core API, dynamically generated
  - Includes: `/` (landing page), `/blog`, `/blog/{slug}` for each published post
  - Excludes: `/admin/*`
  - Format: standard `<urlset>` XML with `<loc>`, `<lastmod>`, `<changefreq>`, `<priority>`
  - Landing page: `priority=1.0`, `changefreq=weekly`
  - Blog listing: `priority=0.8`, `changefreq=daily`
  - Blog posts: `priority=0.7`, `changefreq=monthly`
- [ ] `GET /robots.txt` — served by Nginx static file or API
  ```
  User-agent: *
  Allow: /
  Disallow: /admin/
  Disallow: /api/
  Sitemap: https://creolive.digital/sitemap.xml
  ```
- [ ] Sitemap regenerates automatically when a blog post is published/unpublished

---

### US-08-04 — Image Optimization
**As a** website visitor,
**I want** images to load quickly without sacrificing quality,
**So that** the page loads fast even on slower connections.

**Acceptance Criteria:**
- [ ] All uploaded images converted to WebP on server-side during upload (EPIC-05 US-05-09 file service)
- [ ] Original format kept as fallback (JPEG/PNG)
- [ ] Thumbnail variants generated on upload: 400px wide (card thumbnail) + original (detail view)
- [ ] All `<img>` tags include `width` and `height` attributes (prevents layout shift)
- [ ] Hero section: background image (if used) served as `srcset` (mobile 768px, desktop 1920px)
- [ ] Angular `NgOptimizedImage` directive used for all content images (built-in lazy loading, LCP optimization)
- [ ] Portfolio gallery images: lazy loaded (only load when near viewport)
- [ ] Blog post thumbnails: lazy loaded below the fold
- [ ] No images above the fold are lazy loaded (hero, logo)
- [ ] `loading="lazy"` on all below-fold images as fallback

---

### US-08-05 — Angular Build Optimization
**As a** developer,
**I want** the Angular production build optimized for size and speed,
**So that** the initial page load is under 3 seconds on broadband.

**Acceptance Criteria:**
- [ ] Production build uses `--configuration=production` (AOT, tree-shaking, minification)
- [ ] Admin module: lazy loaded — not included in initial bundle
- [ ] Initial JS bundle: ≤ 200KB gzipped (main chunk, excluding lazy modules)
- [ ] CSS purging configured (remove unused styles from global SCSS)
- [ ] Route-level code splitting confirmed (Angular router lazy loading)
- [ ] Browser caching: `angular.json` output hashing enabled (`"outputHashing": "all"`)
- [ ] `preconnect` hints added in `index.html` for Google Fonts and API domain
  ```html
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  ```
- [ ] Critical CSS inlined for above-the-fold content (or deferred non-critical CSS)

---

### US-08-06 — Server & Nginx Performance
**As a** website visitor on any device or connection,
**I want** the server to deliver assets as fast as possible,
**So that** the page is interactive before I lose patience.

**Acceptance Criteria:**
- [ ] Nginx Gzip compression enabled for: `text/html`, `text/css`, `application/javascript`, `application/json`, `image/svg+xml`
- [ ] Nginx Brotli compression enabled (higher compression than Gzip) — if Nginx version supports it
- [ ] HTTP/2 enabled on Nginx (multiplexed connections)
- [ ] Static assets cache headers: `Cache-Control: public, max-age=31536000, immutable` (Angular fingerprinted files)
- [ ] HTML cache: `Cache-Control: no-cache` (must revalidate for SPA index.html)
- [ ] API responses: `Cache-Control: no-store` (dynamic content)
- [ ] Public API responses (services, navigation) optionally cached: `Cache-Control: public, max-age=300` (5 min)
- [ ] Nginx `keepalive_timeout 65;` and `keepalive_requests 100;` configured
- [ ] ASP.NET Core response compression middleware enabled (Brotli + Gzip) for API responses

---

### US-08-07 — Lighthouse Audit & Fixes
**As a** product owner,
**I want** to verify the site meets performance and SEO targets before launch,
**So that** we go live with confidence that the site performs as designed.

**Acceptance Criteria:**
- [ ] Lighthouse audit run on production URL (or staging) in Incognito mode
- [ ] Performance score: ≥ 90
- [ ] Accessibility score: ≥ 95
- [ ] Best Practices score: ≥ 95
- [ ] SEO score: ≥ 95
- [ ] Core Web Vitals (CWV) targets met:
  - LCP (Largest Contentful Paint): ≤ 2.5 seconds
  - CLS (Cumulative Layout Shift): ≤ 0.1
  - FID/INP (Interaction to Next Paint): ≤ 200ms
- [ ] All Lighthouse audit failures addressed before launch sign-off
- [ ] Lighthouse report saved as artifact in project docs (`docs/lighthouse-report.html`)

---

## SEO Checklist Summary

```mermaid
graph TD
    SEO[SEO & Performance] --> TECH[Technical SEO]
    SEO --> CONTENT[Content SEO]
    SEO --> PERF[Performance]

    TECH --> META[Meta tags per page]
    TECH --> OG[Open Graph tags]
    TECH --> SITEMAP[sitemap.xml]
    TECH --> ROBOTS[robots.txt]
    TECH --> CANONICAL[Canonical URLs]
    TECH --> SCHEMA[JSON-LD Structured Data]
    TECH --> HTTPS[HTTPS enforced]
    TECH --> MOBILE[Mobile-friendly]

    CONTENT --> HEADINGS[H1→H6 hierarchy]
    CONTENT --> ALT[Alt text on all images]
    CONTENT --> SLUG[SEO-friendly URL slugs]
    CONTENT --> BLOG[Blog content strategy]

    PERF --> LCP[LCP ≤ 2.5s]
    PERF --> CLS[CLS ≤ 0.1]
    PERF --> BUNDLE[Bundle ≤ 200KB gz]
    PERF --> IMAGES[WebP + lazy load]
    PERF --> GZIP[Gzip/Brotli compression]
    PERF --> CACHE[Correct cache headers]
```

---

## Dependencies

| Dependency | Type |
|------------|------|
| EPIC-03 complete (public pages exist) | Prerequisite |
| EPIC-06 complete (blog pages exist) | Prerequisite |
| Production domain configured | Infrastructure |
| SSL certificate active | Infrastructure |

---

## Definition of Done

- [ ] All meta tags verified with `curl -I` and browser DevTools
- [ ] OG tags verified with Facebook Sharing Debugger and LinkedIn Post Inspector
- [ ] `sitemap.xml` accessible and valid (tested with Google Search Console)
- [ ] `robots.txt` correct (tested with Google robots.txt tester)
- [ ] Lighthouse scores all ≥ 90 on production/staging
- [ ] Core Web Vitals all green
- [ ] No console errors in production build
- [ ] No render-blocking resources flagged by Lighthouse
- [ ] Code reviewed and merged to `develop`
