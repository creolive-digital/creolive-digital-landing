# EPIC-02 — Design System & Theming Implementation

**Status:** Ready for Development
**Priority:** P0 — Must Have (Blocks EPIC-03, EPIC-05)
**Effort:** M (Medium)
**Phase:** 1
**Depends On:** EPIC-01

---

## Goal

Implement the full design system from `design-system.md` as reusable Angular standalone components, SCSS utilities, and CSS tokens — creating a living component library that every section and page consumes consistently.

---

## Why This Matters

Without a shared component library, developers build the same button 5 different ways. Every pixel inconsistency erodes trust in the brand. This epic turns the design system document into working code that is the single source of truth for all UI.

---

## User Stories

### US-02-01 — Global SCSS Utilities & Tokens
**As a** frontend developer,
**I want** all design tokens, utility classes, and mixins fully implemented in SCSS,
**So that** I never hardcode a color, spacing value, or breakpoint anywhere in the codebase.

**Acceptance Criteria:**
- [ ] All color tokens from design-system.md implemented as CSS custom properties in `_tokens.scss`
- [ ] Extended color palette (primary-100 through primary-800, green, red variants) defined
- [ ] All gradient tokens defined as SCSS variables
- [ ] All shadow tokens defined
- [ ] All spacing tokens defined (`--space-1` through `--space-32`)
- [ ] All border-radius tokens defined
- [ ] All duration and easing tokens defined
- [ ] All z-index tokens defined
- [ ] Typography utility classes: `.text-display-2xl`, `.text-display-xl`, ... `.text-xs` — all implemented
- [ ] Font imports (Syne 700/800, Inter 400/500/600/700, JetBrains Mono) added via Google Fonts
- [ ] Fluid typography using `clamp()` applied to display classes
- [ ] Container utility class with responsive max-widths
- [ ] `respond-to()` mixin available throughout all SCSS files

---

### US-02-02 — Dark / Light Theme System
**As a** website visitor,
**I want** to toggle between dark and light mode,
**So that** I can browse the site comfortably in my preferred visual environment.

**Acceptance Criteria:**
- [ ] `ThemeService` reads `localStorage` key `theme-preference` on app init
- [ ] If no saved preference, `ThemeService` reads `prefers-color-scheme` OS setting
- [ ] `ThemeService` applies `data-theme="dark"` or `data-theme="light"` on `:root`
- [ ] Light mode token values applied when `data-theme="light"`
- [ ] Dark mode token values applied when `data-theme="dark"`
- [ ] Theme change triggers smooth 300ms CSS transition on all color properties
- [ ] `prefers-reduced-motion` disables all CSS transitions
- [ ] Selected theme persists across page refresh via `localStorage`
- [ ] Theme toggle component (sun/moon icon) created as standalone Angular component
- [ ] Toggle icon animates on switch (rotate + scale, 300ms spring ease)

---

### US-02-03 — Button Component
**As a** developer,
**I want** a reusable `ButtonComponent` covering all variants and sizes,
**So that** every CTA and action button in the app is consistent.

**Acceptance Criteria:**
- [ ] `ButtonComponent` created as Angular standalone component
- [ ] Inputs: `variant` (primary | secondary | accent | ghost | danger | link), `size` (xs | sm | md | lg | xl), `disabled`, `loading`, `fullWidth`, `iconLeft`, `iconRight`
- [ ] All 6 variants implemented with correct colors, borders, backgrounds per design-system.md
- [ ] All 5 sizes implemented with correct height, padding, font-size
- [ ] Hover state: translateY(-2px) + shadow
- [ ] Focus state: 2px green outline, 2px offset
- [ ] Disabled state: reduced opacity, cursor not-allowed, pointer-events none
- [ ] Loading state: spinner icon replaces content, button disabled
- [ ] Special CTA pill variant: gradient bg, pill border-radius, ArrowRight icon
- [ ] Full width option: `width: 100%`
- [ ] ARIA attributes: `aria-disabled`, `aria-busy` on loading

---

### US-02-04 — Card Components
**As a** developer,
**I want** reusable card components for Services, Portfolio, Blog, and Testimonials,
**So that** each section renders consistent, branded card layouts.

**Acceptance Criteria:**
- [ ] `ServiceCardComponent` — icon, title, description, numbered accent, hover top border gradient
- [ ] `PortfolioCardComponent` — image, overlay on hover, category badge, title, view button
- [ ] `BlogCardComponent` — thumbnail, tags, title (2-line clamp), excerpt (3-line clamp), meta row
- [ ] `TestimonialCardComponent` — quote icon, message, divider, avatar, name, company, star rating
- [ ] All cards: hover lift animation (translateY -4px + --shadow-lg)
- [ ] All cards: correct border-radius (--radius-xl)
- [ ] All cards respond to dark/light mode via CSS custom properties
- [ ] Skeleton loading variants for each card (matching shape, animated pulse)

---

### US-02-05 — Form Components
**As a** developer,
**I want** reusable form field components (Input, Textarea, Select, Radio),
**So that** the contact form and admin forms share a consistent, accessible design.

**Acceptance Criteria:**
- [ ] `InputFieldComponent` — label, input, error message, valid state, prefix icon support
- [ ] `TextareaComponent` — label, textarea, error, row count input
- [ ] `SelectComponent` — label, custom styled select, chevron icon, error state
- [ ] `RadioGroupComponent` — label, options array, horizontal/vertical layout
- [ ] All fields: default, hover, focus, error, valid, disabled states per design-system.md
- [ ] Focus glow: `0 0 0 3px rgba(0,82,165,0.15)`
- [ ] Error message: text-xs, red, with AlertCircle icon, linked via `aria-describedby`
- [ ] Valid state: green border + CheckCircle icon
- [ ] All labels: text-sm, weight 600, correct spacing
- [ ] All components integrate with Angular Reactive Forms (`ControlValueAccessor`)

---

### US-02-06 — Navigation Component
**As a** developer,
**I want** a `NavbarComponent` that handles scroll behaviour, theme toggle, and mobile drawer,
**So that** the navigation is consistent and accessible across all viewport sizes.

**Acceptance Criteria:**
- [ ] `NavbarComponent` created as standalone component
- [ ] Logo displayed — `full-l.png` on light mode, `full.png` on dark mode
- [ ] Menu items rendered dynamically from `@Input() navItems`
- [ ] Smooth scroll to section anchor on menu item click
- [ ] Active section highlighted with green underline (scroll-spy via `IntersectionObserver`)
- [ ] On scroll > 80px: navbar gets `backdrop-filter: blur(12px)` + semi-transparent bg + border-bottom
- [ ] Theme toggle button placed right of nav items
- [ ] CTA button "Let's Build Together" in navbar (hidden on mobile, shown in drawer)
- [ ] Hamburger icon on mobile (< 768px)
- [ ] Mobile drawer: slides from right, 85vw, full height, blur backdrop overlay
- [ ] Drawer closes on: link click, Escape key, backdrop click
- [ ] ARIA: `aria-expanded` on hamburger, `aria-label="Close menu"` on close button

---

### US-02-07 — Badge & Tag Components
**As a** developer,
**I want** reusable badge and tag components,
**So that** categories, statuses, and labels are visually consistent throughout the app.

**Acceptance Criteria:**
- [ ] `BadgeComponent` — variants: category (pill, primary-100), tag (rounded-sm, muted bg), status (published/draft/archived)
- [ ] Category badge: uppercase, letter-spacing, text-xs, weight 600
- [ ] Status badges: correct semantic colors (green/yellow/gray)
- [ ] All badges adapt to dark/light mode

---

### US-02-08 — Toast Notification Service
**As a** developer,
**I want** a `ToastService` and `ToastContainerComponent`,
**So that** success, error, and info messages are shown consistently after any user action.

**Acceptance Criteria:**
- [ ] `ToastService` injectable service with methods: `success()`, `error()`, `info()`, `warning()`
- [ ] `ToastContainerComponent` positioned top-right (16px margin), z-index toast
- [ ] Toast variants: success (green), error (red), info (blue), warning (amber)
- [ ] Each toast: left 4px border, variant icon, title, optional message, close button
- [ ] Slide-in from right animation on enter (300ms ease-out)
- [ ] Slide-out to right on dismiss (200ms ease-in)
- [ ] Auto-dismiss after 4000ms
- [ ] Maximum 3 toasts visible simultaneously (queue older ones)

---

### US-02-09 — Loading & Skeleton States
**As a** website visitor,
**I want** to see smooth loading placeholders while content is being fetched,
**So that** the page feels fast and polished rather than showing blank spaces.

**Acceptance Criteria:**
- [ ] `SkeletonComponent` — configurable width, height, border-radius, variant (text/rect/circle)
- [ ] Skeleton pulse animation: shimmer gradient sweep, 1.5s loop
- [ ] Skeleton variants for: ServiceCard, PortfolioCard, BlogCard, TestimonialCard
- [ ] Top-of-page progress bar (`NProgressService`) for route-level loading
- [ ] Progress bar: 3px height, primary color, smooth animation

---

## Dependencies

| Dependency | Type |
|------------|------|
| EPIC-01 complete | Prerequisite |
| Design System v1.0 document | Reference |
| Lucide Icons (`lucide-angular`) installed | Package |
| Simple Icons (`simple-icons`) installed | Package |
| Google Fonts loaded | External |

---

## Definition of Done

- [ ] All components render correctly in both light and dark mode
- [ ] Theme toggle persists across page refresh
- [ ] All components pass keyboard navigation (Tab, Enter, Escape)
- [ ] No hardcoded color or spacing values anywhere in component SCSS
- [ ] All components have correct ARIA attributes
- [ ] Lighthouse Accessibility score ≥ 95 on component demo page
- [ ] All components reviewed and merged to `develop`
