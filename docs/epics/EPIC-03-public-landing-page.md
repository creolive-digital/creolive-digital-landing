# EPIC-03 — Public Landing Page

**Status:** Ready for Development
**Priority:** P0 — Must Have
**Effort:** L (Large)
**Phase:** 1
**Depends On:** EPIC-01, EPIC-02

---

## Goal

Build the full public-facing landing page with all 8 sections — all content fetched dynamically from the API, fully responsive across desktop/tablet/mobile, with smooth scroll navigation and scroll-triggered animations.

---

## Why This Matters

This is the face of CREOLIVE DIGITAL. Every potential client lands here first. It must communicate what the company does, why they should trust us, and what to do next — all within the first 5 seconds of the visit. This epic is the primary revenue-generating deliverable of Phase 1.

---

## User Stories

### US-03-01 — Hero Section
**As a** website visitor,
**I want** to immediately understand who CREOLIVE DIGITAL is and what they offer,
**So that** I can decide in seconds whether to explore further.

**Acceptance Criteria:**
- [ ] Full viewport height hero section (100vh minimum)
- [ ] Background: `--gradient-hero` (deep blue gradient) with animated floating geometric shapes (CSS only)
- [ ] Eyebrow tag: "AI-Powered Digital Agency" — badge style, green accent
- [ ] Headline: fetched from `SiteSettings.Tagline` — renders as Display 2XL, white, Syne font
- [ ] Sub-headline: fetched from `SiteSettings.SubHeadline` — Text XL, rgba-white-0.8
- [ ] CTA row: Primary "Let's Build Together" pill button (smooth scrolls to Contact) + Ghost "View Our Work" button (scrolls to Portfolio)
- [ ] Stats bar: floating card at bottom of hero — displays 3 stats (Projects Done, Happy Clients, Years Experience) from `SiteSettings`
- [ ] Stats animate from 0 to final value when hero enters viewport (`CounterDirective`)
- [ ] Scroll indicator: animated bouncing chevron-down icon
- [ ] Staggered entrance animation: eyebrow → headline → sub → CTAs → stats (each 100ms delay)
- [ ] Fully responsive: single centered column on mobile, stats bar stacks on mobile
- [ ] Logo displayed in hero background: `mini.png` watermark at 5% opacity (decorative)

---

### US-03-02 — Navigation (Dynamic Menu)
**As a** website visitor,
**I want** the navigation menu items to load from the database,
**So that** the menu always reflects what the admin has configured.

**Acceptance Criteria:**
- [ ] `GET /api/v1/navigation` called on app init (cached in `NavService`)
- [ ] Only `IsVisible = true` items rendered
- [ ] Items rendered in `SortOrder` sequence
- [ ] `NavbarComponent` from EPIC-02 used
- [ ] Active section highlighted as user scrolls via `IntersectionObserver`
- [ ] Smooth scroll to section on click (offset adjusted for sticky navbar height 72px)
- [ ] On API error: fallback to hardcoded default nav items (About, Services, Portfolio, Blog, Contact)

---

### US-03-03 — About Section
**As a** website visitor,
**I want** to learn about CREOLIVE DIGITAL's story, mission, and vision,
**So that** I feel confident this is a trustworthy company to work with.

**Acceptance Criteria:**
- [ ] Content fetched from `SiteSettings` (about title, about body, mission, vision)
- [ ] Layout: text content left (7/12 cols), visual right (5/12 cols) — desktop
- [ ] Single column — mobile
- [ ] Visual: brand illustration or placeholder image with decorative frame (green accent border)
- [ ] Section title: Display LG with green underline accent
- [ ] Mission / Vision: two highlighted cards with icon, title, description
- [ ] Scroll-triggered `fadeInLeft` on text, `fadeInRight` on visual
- [ ] Background: `--bg-surface` (alternates from hero's dark background)

---

### US-03-04 — Services Section
**As a** website visitor,
**I want** to see all services CREOLIVE DIGITAL offers with clear descriptions,
**So that** I can identify which service fits my needs.

**Acceptance Criteria:**
- [ ] Services fetched from `GET /api/v1/services` (only `IsActive = true`, sorted by `SortOrder`)
- [ ] `ServiceCardComponent` from EPIC-02 used for each service
- [ ] Grid layout: 3 columns desktop, 2 columns tablet, 1 column mobile
- [ ] Section header: centered eyebrow tag + Display LG title + subtitle
- [ ] Staggered card entrance animation (100ms delay between each card)
- [ ] Empty state: placeholder cards shown while loading (skeleton)
- [ ] Hover: card lifts, top gradient accent border appears
- [ ] "See all services" link if more than 6 services (expansion or dedicated page — Phase 2)

---

### US-03-05 — Portfolio / Work Showcase Section
**As a** website visitor,
**I want** to browse CREOLIVE DIGITAL's past work filtered by category,
**So that** I can evaluate the quality and relevance of their work to my project type.

**Acceptance Criteria:**
- [ ] Categories fetched from `GET /api/v1/portfolio/categories`
- [ ] Portfolio items fetched from `GET /api/v1/portfolio` (only `IsActive = true`, sorted by `SortOrder`)
- [ ] "All" filter tab shown by default (all active items)
- [ ] Category filter tabs rendered dynamically from API
- [ ] Active filter tab: primary bg, white text; inactive: ghost style
- [ ] Filter transition: Angular Animations (fade out old items, fade in filtered items)
- [ ] Grid: 3 columns desktop, 2 tablet, 1 mobile
- [ ] `PortfolioCardComponent` from EPIC-02 used
- [ ] Hover: image scales 1.02, overlay with title + category + view icon appears
- [ ] Click on card: opens detail modal (title, full description, image gallery, project URL)
- [ ] Image gallery in modal: thumbnail strip + large preview, keyboard navigable
- [ ] Skeleton placeholders during loading (6 placeholder cards)
- [ ] "Load More" button if more than 6 items (loads next 6 via API pagination)

---

### US-03-06 — Why Choose Us Section
**As a** website visitor,
**I want** to quickly understand CREOLIVE DIGITAL's key differentiators,
**So that** I feel confident choosing them over competitors.

**Acceptance Criteria:**
- [ ] Content fetched from `SiteSettings` (stats: projects count, clients count, years experience, satisfaction rate)
- [ ] Value proposition list fetched from dedicated endpoint or embedded in SiteSettings JSON
- [ ] Layout: left — 3 animated stat counters; right — value props list
- [ ] Stat numbers: Display 2XL, gradient text (primary → green), animate on viewport entry
- [ ] Value props: green CheckCircle icon + bold title + short description per item
- [ ] Staggered `fadeInUp` on value props (150ms delay each)
- [ ] Background: dark section (`--color-primary-800`) for visual contrast break
- [ ] Text on dark bg uses white/muted-white tokens

---

### US-03-07 — Testimonials Section
**As a** website visitor,
**I want** to read what past clients say about CREOLIVE DIGITAL,
**So that** I feel social proof and trust before making contact.

**Acceptance Criteria:**
- [ ] Testimonials fetched from `GET /api/v1/testimonials` (only `IsActive = true`, sorted by `SortOrder`)
- [ ] `TestimonialCardComponent` from EPIC-02 used
- [ ] Desktop: 3-column grid; Tablet: 2 columns; Mobile: single carousel
- [ ] Mobile carousel: touch swipe gesture supported, snap scrolling
- [ ] Dot pagination on mobile carousel
- [ ] Auto-play every 5 seconds on mobile, pause on touch
- [ ] Skeleton: 3 placeholder cards during loading
- [ ] Empty state: section hidden entirely if 0 testimonials exist

---

### US-03-08 — Blog Preview Section
**As a** website visitor,
**I want** to see the latest blog posts on the landing page,
**So that** I can gauge the company's expertise and thought leadership.

**Acceptance Criteria:**
- [ ] Latest 3 published blog posts fetched from `GET /api/v1/blog?limit=3&published=true`
- [ ] Desktop layout: featured post (wide left, 7 cols) + 2 stacked posts (right, 5 cols)
- [ ] Tablet: 2-column grid; Mobile: single column
- [ ] `BlogCardComponent` from EPIC-02 used for right column cards
- [ ] Featured post: larger thumbnail (16:9), Display MD title, excerpt, tags, meta, "Read Article →"
- [ ] "View All Posts →" ghost button below grid — links to `/blog` (Phase 2 full blog page)
- [ ] Skeleton: matching layout placeholders during load
- [ ] Section hidden if 0 published posts exist

---

### US-03-09 — Contact Section
**As a** potential client,
**I want** to submit my project enquiry directly from the landing page,
**So that** CREOLIVE DIGITAL can contact me to discuss my project.

**Acceptance Criteria:**
- [ ] Layout: left column — contact info block; right column — contact form card
- [ ] Contact info block: email, phone, address fetched from `SiteSettings`; social media icons from `GET /api/v1/social-media`
- [ ] Contact form uses components from EPIC-02
- [ ] Form fields: Full Name, Email, Phone, Service Interested In (dropdown from API), Budget Range (dropdown), Project Description (textarea), Preferred Contact Method (radio)
- [ ] Angular Reactive Form with validators: required on all, email format, phone min 10 chars
- [ ] Client-side validation: inline error messages shown on blur
- [ ] On submit: loading state on button, `POST /api/v1/contact`
- [ ] On success: success toast + form reset + thank-you inline message
- [ ] On server error: error toast + field-level errors if validation fails (422 response)
- [ ] Rate limit friendly: disable submit button for 30s after successful submission
- [ ] Background: subtle gradient or brand blue section

---

### US-03-10 — Footer
**As a** website visitor,
**I want** to find company information and social links in the footer,
**So that** I can connect with CREOLIVE DIGITAL through my preferred channel.

**Acceptance Criteria:**
- [ ] Footer background: `--color-primary-800` (#001429) — always dark regardless of theme
- [ ] Column 1: `full.png` logo + tagline + short description + social icons
- [ ] Column 2: "Services" — links fetched from `GET /api/v1/services` (title + anchor link)
- [ ] Column 3: "Navigation" — links fetched from `GET /api/v1/navigation` (IsVisible items)
- [ ] Column 4: "Contact" — email, phone, address from `SiteSettings`
- [ ] Social icons: Facebook, YouTube, LinkedIn, TikTok, X — links from `GET /api/v1/social-media`
- [ ] Social icon hover: brand color per platform (Facebook blue, YouTube red, etc.)
- [ ] Bottom bar: "© 2026 CREOLIVE DIGITAL. All rights reserved." left; "Built with ♥ by CREOLIVE DIGITAL" right
- [ ] All links: smooth scroll for anchor links, external links open in new tab with `rel="noopener noreferrer"`
- [ ] Grid: 4 cols desktop, 2 cols tablet, 1 col mobile

---

### US-03-11 — Mobile Sticky CTA
**As a** mobile visitor,
**I want** a persistent CTA button at the bottom of my screen,
**So that** I can always reach the contact form without scrolling back to the top.

**Acceptance Criteria:**
- [ ] Visible only on mobile (< 768px)
- [ ] Fixed bottom, full width, 56px height
- [ ] "Let's Build Together" text + arrow icon
- [ ] Background: `--gradient-cta`
- [ ] Hidden when contact section is in viewport (no duplicate CTA)
- [ ] Smooth slide-up appearance after hero section passes viewport top
- [ ] Safe area padding applied for notch/home indicator (iOS)

---

### US-03-12 — Scroll Animations
**As a** website visitor,
**I want** sections to animate smoothly as I scroll down the page,
**So that** the browsing experience feels polished and modern.

**Acceptance Criteria:**
- [ ] `RevealDirective` created — uses `IntersectionObserver` to add `.revealed` class when element enters viewport
- [ ] Animation variants: `fadeInUp`, `fadeInLeft`, `fadeInRight`, `scaleIn`, `staggerChildren`
- [ ] Default trigger: element 20% visible in viewport
- [ ] All section headings: `fadeInUp`
- [ ] Service cards: `staggerChildren` (100ms between each)
- [ ] Portfolio cards: `staggerChildren` (80ms between each)
- [ ] Stats counters: `scaleIn` + counter animation
- [ ] Value props list: `staggerChildren` (150ms between each)
- [ ] `prefers-reduced-motion`: all animations disabled, elements appear immediately

---

## API Endpoints Consumed

| Endpoint | Section |
|----------|---------|
| `GET /api/v1/settings` | Hero, About, Why Choose Us, Contact, Footer |
| `GET /api/v1/navigation` | Navbar, Footer |
| `GET /api/v1/services` | Services section, Contact form dropdown, Footer |
| `GET /api/v1/portfolio` | Portfolio section |
| `GET /api/v1/portfolio/categories` | Portfolio filter tabs |
| `GET /api/v1/testimonials` | Testimonials section |
| `GET /api/v1/blog?limit=3` | Blog preview section |
| `GET /api/v1/social-media` | Contact section, Footer |
| `POST /api/v1/contact` | Contact form submission |

---

## Dependencies

| Dependency | Type |
|------------|------|
| EPIC-01 complete | Prerequisite |
| EPIC-02 complete | Prerequisite |
| All public API endpoints (EPIC-05 backend) | API |

---

## Definition of Done

- [ ] All 9 sections render with live data from API
- [ ] Placeholder/skeleton states shown during loading
- [ ] Page is fully responsive (tested at 375px, 768px, 1024px, 1440px)
- [ ] Lighthouse Performance ≥ 90
- [ ] Lighthouse Accessibility ≥ 95
- [ ] Lighthouse SEO ≥ 95
- [ ] Smooth scroll to all sections works
- [ ] Contact form submits successfully and shows toast
- [ ] All animations respect `prefers-reduced-motion`
- [ ] Theme toggle works across all sections
- [ ] Tested on Chrome, Firefox, Safari, Edge
- [ ] Tested on real mobile device (iOS + Android)
