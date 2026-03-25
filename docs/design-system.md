# Design System
## CREOLIVE DIGITAL — Where Imagination Becomes Real

**Version:** 1.0
**Date:** 2026-03-25
**Status:** Approved
**Scope:** Public Landing Page + Admin Panel

---

## Table of Contents

1. [Design Philosophy](#1-design-philosophy)
2. [Brand Identity](#2-brand-identity)
3. [Color System](#3-color-system)
4. [Typography](#4-typography)
5. [Spacing System](#5-spacing-system)
6. [Grid & Layout](#6-grid--layout)
7. [Elevation & Shadows](#7-elevation--shadows)
8. [Border Radius](#8-border-radius)
9. [Motion & Animation](#9-motion--animation)
10. [Iconography](#10-iconography)
11. [Component Library](#11-component-library)
12. [Section Design Specs](#12-section-design-specs)
13. [Dark / Light Mode System](#13-dark--light-mode-system)
14. [Responsive Breakpoints](#14-responsive-breakpoints)
15. [Accessibility Standards](#15-accessibility-standards)
16. [SCSS Implementation](#16-scss-implementation)
17. [Admin Panel Design](#17-admin-panel-design)

---

## 1. Design Philosophy

### Core Principles

| Principle | Description |
|-----------|-------------|
| **Modern & Vibrant** | Bold use of brand colors. Never flat, never dull. Energy in every section. |
| **Trust Through Clarity** | Clear hierarchy. Visitors understand the offering in under 5 seconds. |
| **Performance-First** | No design choice at the cost of load speed. CSS over JS wherever possible. |
| **Accessible by Default** | WCAG 2.1 AA minimum. Every visitor, every device, every ability. |
| **Mobile-First** | Design for smallest screen first, enhance upward. |
| **Consistent & Scalable** | Token-based system — one change cascades everywhere. |

### Design DNA

```mermaid
mindmap
  root((CREOLIVE DIGITAL))
    Personality
      Bold
      Innovative
      Professional
      Creative
    Visual Language
      Vibrant gradients
      Sharp edges with soft accents
      High contrast sections
      Purposeful whitespace
    User Feeling
      Confident
      Excited to work with us
      Trust in expertise
      Clarity of next step
    Brand Promise
      Where Imagination Becomes Real
```

---

## 2. Brand Identity

### Logo Usage

| Asset | File | Usage |
|-------|------|-------|
| Full Logo (dark bg) | `full.png` | Header on dark mode, dark sections |
| Full Logo (light bg) | `full-l.png` | Header on light mode, light sections |
| Icon Mark only | `mini.png` | Favicon, mobile header, loading spinner |

### Logo Clear Space
- Minimum clear space: **equal to the height of the "C" icon mark** on all sides
- Minimum width: **160px** for full logo, **32px** for icon mark
- Never stretch, rotate, recolor, or add effects to the logo

### Logo on Backgrounds

```mermaid
graph LR
    subgraph "Approved"
        A1[full-l.png on White bg]
        A2[full-l.png on Light Gray bg]
        A3[full.png on Dark Blue bg]
        A4[full.png on Black bg]
        A5[mini.png on any brand color]
    end
    subgraph "Not Approved"
        N1[Logo on busy photography]
        N2[Logo on low-contrast bg]
        N3[Recolored logo]
    end

    style A1 fill:#8DC63F,color:#333
    style A2 fill:#8DC63F,color:#333
    style A3 fill:#8DC63F,color:#333
    style A4 fill:#8DC63F,color:#333
    style A5 fill:#8DC63F,color:#333
    style N1 fill:#ED1C24,color:#fff
    style N2 fill:#ED1C24,color:#fff
    style N3 fill:#ED1C24,color:#fff
```

---

## 3. Color System

### Brand Palette

| Token | Name | Hex | RGB | Usage |
|-------|------|-----|-----|-------|
| `--color-primary` | Deep Blue | `#0052A5` | 0, 82, 165 | Primary actions, headers, links |
| `--color-accent-green` | Lime Green | `#8DC63F` | 141, 198, 63 | Success, highlights, CTA hover |
| `--color-accent-red` | Brand Red | `#ED1C24` | 237, 28, 36 | Badges, alerts, emphasis |
| `--color-white` | Pure White | `#FFFFFF` | 255, 255, 255 | Backgrounds, text on dark |

### Extended Palette — Derived Tokens

```mermaid
graph TD
    PRIMARY["#0052A5 — Primary Blue"] --> P100["#E6F0FA — Primary 100"]
    PRIMARY --> P200["#99C0E8 — Primary 200"]
    PRIMARY --> P300["#4D90D0 — Primary 300"]
    PRIMARY --> P400["#0066CC — Primary 400"]
    PRIMARY --> P600["#003D7A — Primary 600"]
    PRIMARY --> P700["#002952 — Primary 700"]
    PRIMARY --> P800["#001429 — Primary 800"]

    GREEN["#8DC63F — Accent Green"] --> G100["#EFF8E0 — Green 100"]
    GREEN --> G200["#C6E896 — Green 200"]
    GREEN --> G600["#6A9430 — Green 600"]
    GREEN --> G700["#476420 — Green 700"]

    RED["#ED1C24 — Accent Red"] --> R100["#FDE7E8 — Red 100"]
    RED --> R200["#F8999C — Red 200"]
    RED --> R600["#B21419 — Red 600"]

    style PRIMARY fill:#0052A5,color:#fff
    style GREEN fill:#8DC63F,color:#333
    style RED fill:#ED1C24,color:#fff
```

### Semantic Color Tokens

| Token | Light Mode | Dark Mode | Usage |
|-------|-----------|-----------|-------|
| `--bg-base` | `#FFFFFF` | `#0D1117` | Page background |
| `--bg-surface` | `#F5F7FA` | `#161B22` | Card, panel backgrounds |
| `--bg-elevated` | `#FFFFFF` | `#21262D` | Modals, dropdowns |
| `--bg-overlay` | `#EEF2F7` | `#2D333B` | Hover states, subtle sections |
| `--text-primary` | `#0D1117` | `#F0F6FC` | Body text, headings |
| `--text-secondary` | `#4A5568` | `#8B949E` | Subheadings, captions |
| `--text-muted` | `#718096` | `#6E7681` | Placeholders, disabled |
| `--text-inverse` | `#FFFFFF` | `#0D1117` | Text on colored backgrounds |
| `--border-default` | `#E2E8F0` | `#30363D` | Card borders, dividers |
| `--border-strong` | `#CBD5E0` | `#484F58` | Input borders, focus rings |

### Gradient Tokens

```scss
// Hero gradient — deep blue to brand blue
--gradient-hero: linear-gradient(135deg, #002952 0%, #0052A5 50%, #003D7A 100%);

// CTA button gradient
--gradient-cta: linear-gradient(135deg, #0052A5 0%, #0066CC 100%);

// Accent highlight gradient
--gradient-accent: linear-gradient(135deg, #8DC63F 0%, #6A9430 100%);

// Dark section gradient
--gradient-dark-section: linear-gradient(180deg, #0D1117 0%, #161B22 100%);

// Card hover glow (blue tint)
--gradient-card-hover: linear-gradient(135deg, rgba(0,82,165,0.08) 0%, rgba(141,198,63,0.05) 100%);
```

---

## 4. Typography

### Font Stack

| Role | Font | Fallback | Usage |
|------|------|---------|-------|
| **Display** | `Syne` | sans-serif | Hero headings, section titles |
| **Body** | `Inter` | sans-serif | Body text, UI elements, forms |
| **Mono** | `JetBrains Mono` | monospace | Code snippets, technical labels |

> Load via Google Fonts: `Syne` (700, 800), `Inter` (400, 500, 600, 700), `JetBrains Mono` (400)

### Type Scale — Desktop

| Token | Size | Line Height | Weight | Usage |
|-------|------|-------------|--------|-------|
| `--text-display-2xl` | 72px / 4.5rem | 1.1 | 800 | Hero headline |
| `--text-display-xl` | 56px / 3.5rem | 1.15 | 800 | Hero sub-headline |
| `--text-display-lg` | 48px / 3rem | 1.2 | 700 | Section headings |
| `--text-display-md` | 36px / 2.25rem | 1.25 | 700 | Sub-section headings |
| `--text-display-sm` | 28px / 1.75rem | 1.3 | 700 | Card headings, blog titles |
| `--text-xl` | 20px / 1.25rem | 1.5 | 500 | Lead paragraph, intro text |
| `--text-lg` | 18px / 1.125rem | 1.6 | 400 | Body text, descriptions |
| `--text-md` | 16px / 1rem | 1.6 | 400 | Default body, form labels |
| `--text-sm` | 14px / 0.875rem | 1.5 | 400 | Captions, secondary info |
| `--text-xs` | 12px / 0.75rem | 1.4 | 400 | Tags, badges, legal text |

### Type Scale — Mobile

| Token | Mobile Size | Note |
|-------|-------------|------|
| `--text-display-2xl` | 40px | Scales down 44% |
| `--text-display-xl` | 32px | Scales down 43% |
| `--text-display-lg` | 28px | Scales down 42% |
| `--text-display-md` | 24px | Scales down 33% |
| `--text-display-sm` | 22px | Scales down 21% |
| `--text-xl` | 18px | Slight reduction |
| All others | Unchanged | |

### Typography Hierarchy Visual

```mermaid
graph TD
    H1["Display 2XL — 72px Bold<br/>Hero Headline: Let's Build Something Remarkable"]
    H2["Display LG — 48px Bold<br/>Section Title: Our Services"]
    H3["Display SM — 28px Bold<br/>Card Title: AI Web Development"]
    LEAD["Text XL — 20px Medium<br/>Lead: We transform ideas into intelligent digital experiences"]
    BODY["Text LG — 18px Regular<br/>Body: Our team combines cutting-edge AI with..."]
    CAPTION["Text SM — 14px Regular<br/>Caption: Published March 2026"]
    BADGE["Text XS — 12px Medium<br/>Badge: AI · WEB · MOBILE"]

    H1 --> H2 --> H3 --> LEAD --> BODY --> CAPTION --> BADGE

    style H1 fill:#0052A5,color:#fff
    style H2 fill:#0066CC,color:#fff
    style H3 fill:#8DC63F,color:#333
    style LEAD fill:#F5F7FA,color:#333
    style BODY fill:#EEF2F7,color:#333
```

---

## 5. Spacing System

### Base Unit: 4px

All spacing is derived from a **4px base unit** for pixel-perfect consistency.

| Token | Value | Usage |
|-------|-------|-------|
| `--space-1` | 4px | Icon gaps, tight inline spacing |
| `--space-2` | 8px | Button padding (vertical), tag padding |
| `--space-3` | 12px | Input padding (vertical) |
| `--space-4` | 16px | Default component padding, card gap |
| `--space-5` | 20px | Form field spacing |
| `--space-6` | 24px | Card padding, list item spacing |
| `--space-8` | 32px | Section inner padding, large gaps |
| `--space-10` | 40px | Between components in a section |
| `--space-12` | 48px | Section padding top/bottom (mobile) |
| `--space-16` | 64px | Section padding top/bottom (tablet) |
| `--space-20` | 80px | Section padding top/bottom (desktop) |
| `--space-24` | 96px | Hero section padding |
| `--space-32` | 128px | Extra-large section gaps |

---

## 6. Grid & Layout

### Breakpoints

| Name | Width | Target Devices |
|------|-------|----------------|
| `xs` | 0–479px | Small phones |
| `sm` | 480–767px | Phones |
| `md` | 768–1023px | Tablets |
| `lg` | 1024–1279px | Small laptops |
| `xl` | 1280–1535px | Laptops / desktops |
| `2xl` | 1536px+ | Wide screens |

### Container Max Widths

| Breakpoint | Container Max Width | Padding |
|------------|--------------------|---------|
| `xs/sm` | 100% | 16px each side |
| `md` | 100% | 24px each side |
| `lg` | 960px | 32px each side |
| `xl` | 1200px | 40px each side |
| `2xl` | 1400px | 48px each side |

### Column Grid

```mermaid
graph LR
    subgraph "Mobile xs/sm — 4 columns"
        M1[col] --- M2[col] --- M3[col] --- M4[col]
    end
    subgraph "Tablet md — 8 columns"
        T1[c] --- T2[c] --- T3[c] --- T4[c] --- T5[c] --- T6[c] --- T7[c] --- T8[c]
    end
    subgraph "Desktop lg+ — 12 columns"
        D1[c]-D2[c]-D3[c]-D4[c]-D5[c]-D6[c]-D7[c]-D8[c]-D9[c]-D10[c]-D11[c]-D12[c]
    end
```

### Section Layout Patterns

| Pattern | Columns | Usage |
|---------|---------|-------|
| Full bleed | 12/12 | Hero, CTA banners |
| Two-thirds / one-third | 8/12 + 4/12 | About section |
| Half / Half | 6/12 + 6/12 | Why choose us |
| Thirds | 4/12 × 3 | Services cards |
| Quarters | 3/12 × 4 | Portfolio grid |
| Centered narrow | 8/12 centered | Blog posts, testimonials |

---

## 7. Elevation & Shadows

### Shadow Scale

```scss
--shadow-xs:   0 1px 2px rgba(0, 0, 0, 0.05);
--shadow-sm:   0 2px 4px rgba(0, 0, 0, 0.08);
--shadow-md:   0 4px 12px rgba(0, 0, 0, 0.10);
--shadow-lg:   0 8px 24px rgba(0, 0, 0, 0.12);
--shadow-xl:   0 16px 40px rgba(0, 0, 0, 0.15);
--shadow-2xl:  0 24px 64px rgba(0, 0, 0, 0.20);

// Brand-tinted shadows
--shadow-primary: 0 8px 24px rgba(0, 82, 165, 0.25);
--shadow-green:   0 8px 24px rgba(141, 198, 63, 0.30);
--shadow-red:     0 8px 24px rgba(237, 28, 36, 0.25);
```

| Level | Shadow Token | Usage |
|-------|-------------|-------|
| 0 | none | Flat elements, dividers |
| 1 | `--shadow-xs` | Tags, badges |
| 2 | `--shadow-sm` | Default cards at rest |
| 3 | `--shadow-md` | Cards on hover |
| 4 | `--shadow-lg` | Dropdowns, tooltips |
| 5 | `--shadow-xl` | Modals, drawers |
| 6 | `--shadow-2xl` | Hero floating elements |

---

## 8. Border Radius

| Token | Value | Usage |
|-------|-------|-------|
| `--radius-sm` | 4px | Tags, badges, small chips |
| `--radius-md` | 8px | Inputs, buttons, small cards |
| `--radius-lg` | 12px | Cards, panels |
| `--radius-xl` | 16px | Large cards, modals |
| `--radius-2xl` | 24px | Hero elements, feature cards |
| `--radius-3xl` | 32px | Large decorative elements |
| `--radius-full` | 9999px | Pills, avatars, circular icons |

---

## 9. Motion & Animation

### Animation Principles
- **Purposeful:** Every animation communicates state or guides attention
- **Fast:** Micro-interactions ≤ 200ms, page transitions ≤ 400ms
- **Subtle:** Enhance, never distract
- **Respect `prefers-reduced-motion`:** All animations wrapped in media query

### Duration Tokens

```scss
--duration-instant:  50ms;   // Immediate feedback (active states)
--duration-fast:     100ms;  // Hover color changes
--duration-normal:   200ms;  // Micro-interactions (buttons, toggles)
--duration-moderate: 300ms;  // Card reveals, dropdown open
--duration-slow:     400ms;  // Page-level transitions, modals
--duration-crawl:    600ms;  // Scroll-triggered section reveals
```

### Easing Tokens

```scss
--ease-default:   cubic-bezier(0.4, 0, 0.2, 1);   // Standard Material easing
--ease-in:        cubic-bezier(0.4, 0, 1, 1);      // Elements leaving screen
--ease-out:       cubic-bezier(0, 0, 0.2, 1);      // Elements entering screen
--ease-spring:    cubic-bezier(0.34, 1.56, 0.64, 1); // Playful bounce (CTAs, icons)
--ease-linear:    linear;                            // Spinners, progress bars
```

### Animation Catalog

```mermaid
graph TD
    subgraph "Scroll Triggered"
        SA1[fadeInUp — sections entering viewport]
        SA2[fadeInLeft — text blocks]
        SA3[fadeInRight — media/images]
        SA4[scaleIn — cards, stats counters]
        SA5[staggerChildren — service/portfolio cards]
    end

    subgraph "Micro-interactions"
        MI1[buttonPulse — CTA hover]
        MI2[cardLift — card hover: translateY -4px + shadow]
        MI3[iconSpin — loading states]
        MI4[themeToggle — sun/moon morph]
        MI5[navUnderline — menu item active]
        MI6[formFocus — input border glow]
    end

    subgraph "Page Level"
        PL1[heroEntrance — staggered hero elements]
        PL2[sectionReveal — IntersectionObserver trigger]
        PL3[toastSlide — notification slide-in]
        PL4[modalScale — modal scale-in from center]
        PL5[skeletonPulse — loading placeholders]
    end
```

### Key Animation Specs

```scss
// Card hover lift
.card:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow-lg);
  transition: transform var(--duration-normal) var(--ease-out),
              box-shadow var(--duration-normal) var(--ease-out);
}

// CTA Button pulse on hover
.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-primary);
  transition: all var(--duration-normal) var(--ease-spring);
}

// Scroll-triggered fade-up
@keyframes fadeInUp {
  from { opacity: 0; transform: translateY(24px); }
  to   { opacity: 1; transform: translateY(0); }
}
.reveal { animation: fadeInUp var(--duration-crawl) var(--ease-out) both; }

// Skeleton loading pulse
@keyframes skeletonPulse {
  0%, 100% { opacity: 1; }
  50%       { opacity: 0.4; }
}
```

---

## 10. Iconography

### Icon Library: Lucide Icons
- **Package:** `lucide-angular`
- **Style:** Outline (2px stroke), rounded corners
- **Grid:** 24×24px base, scales to 16px / 20px / 32px / 48px

### Icon Size Scale

| Size | Pixels | Usage |
|------|--------|-------|
| `icon-xs` | 16px | Inline with text, badges |
| `icon-sm` | 20px | Buttons, form elements |
| `icon-md` | 24px | Default UI icons, nav |
| `icon-lg` | 32px | Section feature icons |
| `icon-xl` | 48px | Service cards, empty states |
| `icon-2xl` | 64px | Hero decorative elements |

### Social Media Icons
Use **Simple Icons** (`simple-icons`) for brand-accurate platform icons:
- Facebook, YouTube, LinkedIn, TikTok, X (Twitter)

### Icon Usage in Sections

| Section | Icons Used |
|---------|-----------|
| Services | Feature icons per service (48px, brand-colored) |
| Why Choose Us | Checkmark / feature icons (32px, green accent) |
| Contact Form | Field prefix icons (20px, muted) |
| Footer | Social platform icons (24px) |
| Admin Panel | Navigation icons (20px, sidebar) |
| Blog | Calendar, tag, read-time icons (16px, muted) |

---

## 11. Component Library

### 11.1 Buttons

```mermaid
graph LR
    subgraph "Button Variants"
        BTN_PRIMARY[Primary<br/>Filled blue bg<br/>White text]
        BTN_SECONDARY[Secondary<br/>Outlined blue border<br/>Blue text]
        BTN_ACCENT[Accent<br/>Green gradient bg<br/>Dark text]
        BTN_GHOST[Ghost<br/>Transparent bg<br/>Primary text]
        BTN_DANGER[Danger<br/>Red bg<br/>White text]
        BTN_LINK[Link<br/>No bg/border<br/>Underline on hover]
    end

    subgraph "Button Sizes"
        SIZE_XS[XS — h:28px px:12px text:12px]
        SIZE_SM[SM — h:36px px:16px text:14px]
        SIZE_MD[MD — h:44px px:20px text:16px default]
        SIZE_LG[LG — h:52px px:28px text:18px]
        SIZE_XL[XL — h:60px px:36px text:20px CTA]
    end
```

#### Button Specs

| State | Primary Button |
|-------|---------------|
| Default | bg `#0052A5`, text white, radius `--radius-md` |
| Hover | bg `#0066CC`, translateY(-2px), `--shadow-primary` |
| Active / Pressed | bg `#003D7A`, translateY(0) |
| Focus | `outline: 2px solid #8DC63F`, `outline-offset: 2px` |
| Disabled | bg `#99C0E8`, cursor not-allowed, opacity 0.6 |
| Loading | Spinner icon replaces text, disabled state |

#### CTA Button (Special)
```
"Let's Build Together"
- Size: XL
- Gradient: --gradient-cta
- Padding: 16px 40px
- Border radius: --radius-full (pill shape)
- Icon: ArrowRight (lucide), animates right on hover
- Shadow: --shadow-primary
- Glow pulse animation: keyframe glow on hero
```

---

### 11.2 Cards

#### Service Card
```
Container:
  - bg: --bg-surface
  - border: 1px solid --border-default
  - radius: --radius-xl
  - padding: --space-8
  - hover: --shadow-lg, translateY(-4px), border-color primary

Content structure:
  [Icon — 48px, primary color or gradient]
  [Title — text-display-sm, --text-primary]
  [Description — text-lg, --text-secondary]
  [Learn More link — text-sm, primary color, arrow icon]

Top accent: 3px gradient bar (primary→green) on top border on hover
```

#### Portfolio Card
```
Container:
  - Aspect ratio: 4:3 image
  - radius: --radius-xl
  - overflow: hidden
  - hover: scale(1.02) on image

Content structure:
  [Image — full width, object-cover]
  [Overlay on hover — gradient dark bottom-up]
    [Category badge — top left]
    [Title — white, bold]
    [View Project icon button]
```

#### Blog Card
```
Container:
  - bg: --bg-surface
  - radius: --radius-xl
  - overflow: hidden
  - border: 1px solid --border-default

Content structure:
  [Thumbnail — 16:9 aspect ratio, top]
  [Body — padding --space-6]
    [Tags — horizontal, text-xs badges]
    [Title — text-display-sm, 2-line clamp]
    [Excerpt — text-md, 3-line clamp, --text-secondary]
    [Meta row: avatar + author name + date + read time]
```

#### Testimonial Card
```
Container:
  - bg: --bg-elevated
  - radius: --radius-xl
  - padding: --space-8
  - border-left: 4px solid --color-accent-green

Content structure:
  [Quote icon — 32px, green, top]
  [Message — text-lg italic, --text-primary]
  [Divider]
  [Avatar + Name + Company — bottom row]
  [Star rating — 5 stars, gold #F59E0B]
```

---

### 11.3 Navigation

```mermaid
graph TD
    NAV[Navigation Bar] --> LOGO[Logo — left]
    NAV --> MENU[Menu Items — center<br/>Dynamic from API<br/>Smooth scroll anchors]
    NAV --> ACTIONS[Actions — right<br/>Theme Toggle + CTA Button]

    NAV --> MOBILE_TRIGGER[Hamburger Icon — mobile only]
    MOBILE_TRIGGER --> DRAWER[Side Drawer<br/>Full height overlay<br/>Slide in from right]

    subgraph "Nav States"
        S1[Default — transparent bg over hero]
        S2[Scrolled — blur backdrop + subtle border bottom]
        S3[Active — green underline on current section]
    end
```

#### Navbar Specs
```
Height: 72px desktop / 60px mobile
Background:
  - At top of page: transparent
  - After 80px scroll: backdrop-filter: blur(12px) + bg rgba(bg-base, 0.85) + border-bottom
Position: sticky top:0, z-index: 1000
Transition: background 300ms ease, backdrop-filter 300ms ease

Active menu item:
  - Color: --color-primary
  - Underline: 2px solid --color-accent-green, animated width from 0 to 100%
```

---

### 11.4 Forms

#### Input Field Specs
```
Height: 44px
Padding: 12px 16px
Background: --bg-surface
Border: 1.5px solid --border-default
Border-radius: --radius-md
Font: text-md, --text-primary
Placeholder: --text-muted

States:
  Hover  → border-color: --color-primary (light)
  Focus  → border-color: --color-primary, box-shadow: 0 0 0 3px rgba(0,82,165,0.15)
  Error  → border-color: --color-accent-red, error message below (text-sm, red)
  Valid  → border-color: --color-accent-green, checkmark icon right
  Disabled → bg: --bg-overlay, text: --text-muted, cursor: not-allowed

Label: text-sm, font-weight: 600, --text-primary, margin-bottom: --space-2
Error message: text-xs, --color-accent-red, icon + text row
```

#### Select / Dropdown
```
Same height/padding as Input
Chevron down icon: right-aligned, 20px
On open: dropdown panel, --bg-elevated, --shadow-lg, --radius-md
Options: hover bg --bg-overlay, selected bg primary-100 + primary text
```

#### Contact Form Layout
```
Grid: 2 columns desktop, 1 column mobile
Fields:
  Row 1: [Full Name] [Email]
  Row 2: [Phone] [Service Interested In — dropdown]
  Row 3: [Budget Range — dropdown] [Preferred Contact — radio group]
  Row 4: [Project Description — textarea, 5 rows] full width
  Submit: CTA button right-aligned, full width mobile
```

---

### 11.5 Badges & Tags

```
Category badge:
  - bg: primary-100, text: primary
  - Padding: 4px 12px
  - Radius: --radius-full
  - Font: text-xs, weight 600, uppercase, letter-spacing 0.5px

Blog tag:
  - bg: --bg-overlay, text: --text-secondary
  - Padding: 4px 10px
  - Radius: --radius-sm
  - Hover: bg primary-100, text primary

Status badge (admin):
  - Published: green bg/text
  - Draft: yellow bg/text
  - Archived: gray bg/text
```

---

### 11.6 Toast Notifications

```
Position: top-right, 16px margin
Width: 320px max
Padding: --space-4 --space-5
Radius: --radius-lg
Shadow: --shadow-xl

Types:
  Success → left border 4px green + green icon
  Error   → left border 4px red + red icon
  Info    → left border 4px primary + blue icon
  Warning → left border 4px amber + amber icon

Animation:
  Enter: slideInRight 300ms ease-out
  Exit:  slideOutRight 200ms ease-in
  Auto-dismiss: 4000ms
```

---

### 11.7 Loading States

```
Skeleton loader:
  - Matches shape of content being loaded
  - Background: linear-gradient(90deg, --bg-surface, --bg-overlay, --bg-surface)
  - Animation: skeletonPulse 1.5s ease infinite

Page loader (route transitions):
  - Top progress bar, 3px height, primary color
  - NProgress-style

Button loading:
  - Spinner replaces text/icon
  - Button disabled during request
```

---

## 12. Section Design Specs

### 12.1 Hero Section

```mermaid
graph TD
    HERO[Hero Section<br/>100vh min-height] --> BG[Background<br/>--gradient-hero<br/>Animated floating shapes]
    HERO --> CONTENT[Content — vertically centered]
    CONTENT --> TAG[Category Tag<br/>"AI-Powered Digital Agency"]
    TAG --> H1[Headline<br/>Display 2XL / 800 weight<br/>White text]
    H1 --> SUB[Sub-headline<br/>Text XL / Medium<br/>rgba-white-0.8]
    SUB --> CTAROW[CTA Row]
    CTAROW --> CTA1[Primary CTA — Let's Build Together]
    CTAROW --> CTA2[Secondary — View Our Work ghost btn]
    HERO --> SCROLL[Scroll indicator — animated bounce arrow]
    HERO --> STATS[Floating stats bar<br/>Projects Done / Happy Clients / Years Exp]

    style HERO fill:#0052A5,color:#fff
    style CTA1 fill:#8DC63F,color:#333
```

**Hero Decorative Elements:**
- Abstract geometric shapes (circles, triangles) floating with subtle CSS animation
- Particle dots grid in background (CSS only, no JS library)
- Gradient mesh overlay on image if background photo used

---

### 12.2 Services Section

```
Layout: Alternating or 3-column grid (desktop)
Header: Centered — eyebrow tag + section title + subtitle

Card structure per service:
  - Numbered accent (01, 02...) — top right, large muted
  - Icon — 48px, animated on hover (rotate or pulse)
  - Title
  - Description
  - Tags/tech stack chips
  - "Learn More →" link

Section BG: --bg-surface (alternates with --bg-base)
```

---

### 12.3 Portfolio Section

```
Filter tabs: Category pills (All, Web App, Mobile, Branding...)
  - Active tab: primary bg, white text
  - Transition: smooth filter animation (Angular animations)

Grid:
  - Desktop: 3 columns masonry or fixed 4:3 ratio cards
  - Tablet: 2 columns
  - Mobile: 1 column

Load more: Ghost button below grid (no pagination, progressive load)
```

---

### 12.4 Why Choose Us

```
Layout: Left — 3 large stats. Right — list of value props with icons

Stats style:
  - Number: Display 2XL, gradient text (primary→green)
  - Label: text-sm, muted
  - Counter animation on viewport entry

Value props:
  - Green checkmark icon + bold text + subtle description
  - Staggered reveal animation
```

---

### 12.5 Testimonials Section

```
Layout: Horizontal scroll carousel or 3-column grid (desktop)
Controls: Dot pagination + prev/next arrows
Auto-play: 5s interval, pause on hover

Background: Dark section (--bg-surface in dark mode, gradient in light mode)
Card: See Testimonial Card spec above
```

---

### 12.6 Blog Section

```
Layout: Featured post (wide, left) + 2 smaller posts (right stack) — desktop
         Single column — mobile

Featured post card:
  - Thumbnail: 60% width
  - Category + Title (Display MD) + Excerpt + Meta + Read More

Standard post cards:
  - Thumbnail: Full width 16:9
  - Compact content block

"View All Posts →" CTA below grid
```

---

### 12.7 Contact Section

```
Layout: Two columns
  Left: Text block — headline, sub-text, contact details, social icons
  Right: Contact form card (elevated, --shadow-xl)

Background: Subtle gradient or full-width dark section
Form card: white/elevated bg, generous padding (--space-10)
```

---

### 12.8 Footer

```
Layout: 4 columns desktop / 2 columns tablet / 1 column mobile

Col 1: Logo + tagline + short description + social icons
Col 2: Services links (dynamic)
Col 3: Navigation links (dynamic)
Col 4: Contact info (email, phone)

Bottom bar:
  - Divider
  - Copyright left, "Built with ♥ by CREOLIVE DIGITAL" right

Background: --color-primary-800 (#001429) — always dark regardless of theme
Text: white/muted white
Social icons: 32px, white, hover → brand color per platform
```

---

## 13. Dark / Light Mode System

### Implementation Strategy

```mermaid
flowchart TD
    USER[User visits site] --> CHECK[Check localStorage<br/>theme-preference]
    CHECK -->|Key exists| APPLY[Apply saved theme]
    CHECK -->|No key| SYSTEM[Read prefers-color-scheme]
    SYSTEM -->|dark| DARK[Apply dark theme]
    SYSTEM -->|light| LIGHT[Apply light theme]
    APPLY --> RENDER[Render page]
    DARK --> RENDER
    LIGHT --> RENDER

    TOGGLE[User clicks theme toggle] --> UPDATE[Update :root data-theme attribute]
    UPDATE --> SAVE[Save to localStorage]
    UPDATE --> TRANSITION[CSS transition 300ms on bg + color]
```

### CSS Custom Properties Implementation

```scss
// _themes.scss

:root[data-theme="light"] {
  --bg-base:        #FFFFFF;
  --bg-surface:     #F5F7FA;
  --bg-elevated:    #FFFFFF;
  --bg-overlay:     #EEF2F7;
  --text-primary:   #0D1117;
  --text-secondary: #4A5568;
  --text-muted:     #718096;
  --border-default: #E2E8F0;
  --border-strong:  #CBD5E0;
}

:root[data-theme="dark"] {
  --bg-base:        #0D1117;
  --bg-surface:     #161B22;
  --bg-elevated:    #21262D;
  --bg-overlay:     #2D333B;
  --text-primary:   #F0F6FC;
  --text-secondary: #8B949E;
  --text-muted:     #6E7681;
  --border-default: #30363D;
  --border-strong:  #484F58;
}

// Smooth transition when theme changes
*, *::before, *::after {
  transition:
    background-color 300ms ease,
    border-color 300ms ease,
    color 300ms ease;
}

// Honor reduced motion
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { transition: none !important; }
}
```

### Theme Toggle Component
```
Icon: Sun (light mode) / Moon (dark mode) — Lucide icons
Animation: Rotate + scale on switch (300ms spring ease)
Size: 20px icon, 40px tap target
Position: Navigation bar, right side before CTA button
```

---

## 14. Responsive Breakpoints

### Component Behavior at Each Breakpoint

```mermaid
graph LR
    subgraph "Mobile xs/sm < 768px"
        M_NAV[Hamburger menu<br/>Side drawer]
        M_HERO[Single column<br/>Centered text<br/>Stacked CTAs]
        M_CARDS[1 column cards<br/>Full width]
        M_FORM[1 column form<br/>Full width inputs]
        M_FOOTER[Stacked columns]
    end

    subgraph "Tablet md 768–1023px"
        T_NAV[Condensed inline nav]
        T_HERO[Single column<br/>Larger text]
        T_CARDS[2 column grid]
        T_FORM[2 column form]
        T_FOOTER[2 column footer]
    end

    subgraph "Desktop lg+ ≥ 1024px"
        D_NAV[Full horizontal nav]
        D_HERO[Split layout<br/>Text left, visual right]
        D_CARDS[3–4 column grid]
        D_FORM[2 column form]
        D_FOOTER[4 column footer]
    end
```

### Mobile-Specific Patterns

| Pattern | Specification |
|---------|--------------|
| Sticky CTA | Fixed bottom bar on mobile: "Let's Build Together" pill button |
| Nav drawer | Slide from right, full height, 85vw width, blur backdrop |
| Portfolio | Horizontal scroll cards with snap scrolling |
| Testimonials | Touch-swipe carousel |
| Tap targets | Minimum 44×44px for all interactive elements |
| Font scaling | `clamp()` for fluid type from mobile to desktop |

---

## 15. Accessibility Standards

### Target: WCAG 2.1 AA Compliance

### Color Contrast Requirements

| Combination | Ratio | Passes |
|-------------|-------|--------|
| Primary Blue `#0052A5` on White | 7.2:1 | AA + AAA |
| White on Primary Blue | 7.2:1 | AA + AAA |
| Dark text `#0D1117` on White | 19:1 | AA + AAA |
| Body text `#4A5568` on White | 5.9:1 | AA |
| Lime Green `#8DC63F` on White | 2.8:1 | Decorative only |
| White on Lime Green | 2.8:1 | Large text only |
| Brand Red `#ED1C24` on White | 4.6:1 | AA Large text |

> **Note:** Never use Lime Green for small text on white. Use it for decorative accents and icons only. For green text on white, use `--color-accent-green-600` (`#6A9430`, ratio 4.7:1).

### Accessibility Checklist

```mermaid
graph TD
    A11Y[Accessibility Requirements] --> SEMANTIC[Semantic HTML<br/>h1→h6 hierarchy<br/>landmark roles: main, nav, footer]
    A11Y --> ARIA[ARIA Labels<br/>aria-label on icon buttons<br/>aria-expanded on menu<br/>aria-current on active nav]
    A11Y --> KEYBOARD[Keyboard Navigation<br/>Tab order logical<br/>Visible focus rings<br/>Escape closes modals/drawer]
    A11Y --> SCREEN[Screen Reader Support<br/>Alt text on all images<br/>Skip to content link<br/>Live regions for toast]
    A11Y --> MOTION[Reduced Motion<br/>prefers-reduced-motion respected<br/>All animations optional]
    A11Y --> FORMS[Form Accessibility<br/>Label + input association<br/>Error messages linked via aria-describedby<br/>Required fields marked]
```

---

## 16. SCSS Implementation

### File Structure

```
src/styles/
├── main.scss                  # Global imports
├── _reset.scss                # CSS reset / normalize
├── _tokens.scss               # All CSS custom properties (tokens)
├── themes/
│   ├── _light.scss            # Light mode token values
│   └── _dark.scss             # Dark mode token values
├── typography/
│   ├── _fonts.scss            # @font-face / Google Fonts import
│   └── _scale.scss            # Type scale utility classes
├── layout/
│   ├── _grid.scss             # Container + column utilities
│   ├── _spacing.scss          # Margin/padding utilities
│   └── _breakpoints.scss      # Breakpoint mixins
├── components/
│   ├── _buttons.scss
│   ├── _cards.scss
│   ├── _forms.scss
│   ├── _navigation.scss
│   ├── _badges.scss
│   ├── _toasts.scss
│   └── _skeleton.scss
└── utilities/
    ├── _animations.scss       # Keyframes + animation classes
    ├── _shadows.scss
    └── _gradients.scss
```

### Core Tokens File (`_tokens.scss`)

```scss
:root {
  // ─── Brand Colors ────────────────────────────────
  --color-primary:       #0052A5;
  --color-primary-100:   #E6F0FA;
  --color-primary-200:   #99C0E8;
  --color-primary-300:   #4D90D0;
  --color-primary-400:   #0066CC;
  --color-primary-600:   #003D7A;
  --color-primary-700:   #002952;
  --color-primary-800:   #001429;

  --color-green:         #8DC63F;
  --color-green-100:     #EFF8E0;
  --color-green-600:     #6A9430;
  --color-green-700:     #476420;

  --color-red:           #ED1C24;
  --color-red-100:       #FDE7E8;
  --color-red-600:       #B21419;

  --color-white:         #FFFFFF;

  // ─── Spacing ─────────────────────────────────────
  --space-1:  4px;   --space-2:  8px;   --space-3:  12px;
  --space-4:  16px;  --space-5:  20px;  --space-6:  24px;
  --space-8:  32px;  --space-10: 40px;  --space-12: 48px;
  --space-16: 64px;  --space-20: 80px;  --space-24: 96px;
  --space-32: 128px;

  // ─── Border Radius ────────────────────────────────
  --radius-sm:   4px;   --radius-md:   8px;
  --radius-lg:   12px;  --radius-xl:   16px;
  --radius-2xl:  24px;  --radius-3xl:  32px;
  --radius-full: 9999px;

  // ─── Shadows ─────────────────────────────────────
  --shadow-xs:  0 1px 2px rgba(0,0,0,.05);
  --shadow-sm:  0 2px 4px rgba(0,0,0,.08);
  --shadow-md:  0 4px 12px rgba(0,0,0,.10);
  --shadow-lg:  0 8px 24px rgba(0,0,0,.12);
  --shadow-xl:  0 16px 40px rgba(0,0,0,.15);
  --shadow-2xl: 0 24px 64px rgba(0,0,0,.20);
  --shadow-primary: 0 8px 24px rgba(0,82,165,.25);
  --shadow-green:   0 8px 24px rgba(141,198,63,.30);

  // ─── Typography ──────────────────────────────────
  --font-display: 'Syne', sans-serif;
  --font-body:    'Inter', sans-serif;
  --font-mono:    'JetBrains Mono', monospace;

  // ─── Duration ────────────────────────────────────
  --duration-fast:     100ms;  --duration-normal:   200ms;
  --duration-moderate: 300ms;  --duration-slow:     400ms;
  --duration-crawl:    600ms;

  // ─── Easing ──────────────────────────────────────
  --ease-default: cubic-bezier(0.4, 0, 0.2, 1);
  --ease-out:     cubic-bezier(0, 0, 0.2, 1);
  --ease-spring:  cubic-bezier(0.34, 1.56, 0.64, 1);

  // ─── Z-index ─────────────────────────────────────
  --z-base:    0;    --z-raised:  10;
  --z-dropdown:100;  --z-sticky:  200;
  --z-overlay: 300;  --z-modal:   400;
  --z-toast:   500;
}
```

### SCSS Breakpoint Mixins

```scss
// _breakpoints.scss
$breakpoints: (
  'sm':  480px,
  'md':  768px,
  'lg':  1024px,
  'xl':  1280px,
  '2xl': 1536px
);

@mixin respond-to($bp) {
  @media (min-width: map-get($breakpoints, $bp)) { @content; }
}

// Usage:
// .hero-title {
//   font-size: 2.5rem;
//   @include respond-to('lg') { font-size: 4.5rem; }
// }
```

### Fluid Typography with clamp()

```scss
// Fluid headline — scales from 40px (mobile) to 72px (desktop)
.text-display-2xl {
  font-size: clamp(2.5rem, 5vw + 1rem, 4.5rem);
  font-weight: 800;
  font-family: var(--font-display);
  line-height: 1.1;
}

// Fluid section heading — 28px to 48px
.text-display-lg {
  font-size: clamp(1.75rem, 3vw + 0.75rem, 3rem);
  font-weight: 700;
  font-family: var(--font-display);
}
```

---

## 17. Admin Panel Design

### Design Principles for Admin
- **Functional over decorative** — admin prioritizes clarity and efficiency
- Same brand colors but applied conservatively
- Dense information layout acceptable (data tables, forms)
- Dark sidebar, content area respects user theme toggle

### Admin Layout Structure

```mermaid
graph TD
    ADMIN_SHELL[Admin Shell Layout] --> SIDEBAR[Sidebar — 240px fixed<br/>Dark: #001429 always<br/>Logo + Navigation items]
    ADMIN_SHELL --> MAIN[Main Area]
    MAIN --> TOPBAR[Top Bar — 64px<br/>Page title + breadcrumb + user avatar]
    MAIN --> CONTENT[Content Area<br/>Scrollable, padded]

    SIDEBAR --> NAV_ITEMS[Dashboard<br/>Navigation Manager<br/>Services<br/>Portfolio<br/>Testimonials<br/>Blog Posts<br/>Contact Leads<br/>Social Media<br/>Site Settings]

    CONTENT --> TABLE[Data Tables<br/>Sortable, filterable]
    CONTENT --> FORMS[CRUD Forms<br/>Slide-over panels or full page]
    CONTENT --> STATS[Dashboard Stats Cards]
```

### Admin Color Usage

| Element | Color |
|---------|-------|
| Sidebar background | `#001429` (always dark) |
| Sidebar active item | `#0052A5` bg + white text |
| Sidebar hover | `rgba(255,255,255,0.05)` |
| Top bar | `--bg-elevated` (theme-aware) |
| Content area | `--bg-base` (theme-aware) |
| Primary action button | `--color-primary` |
| Delete/danger button | `--color-red` |
| Unread badge | `--color-accent-red` |
| Published status | `--color-green-100` + `--color-green-600` text |

### Admin Data Table Specs
```
Row height: 52px
Header: font-weight 600, text-xs uppercase, --text-muted, sticky
Hover row: bg --bg-overlay
Selected row: bg primary-100
Actions column: Edit (blue icon) + Delete (red icon), visible on row hover
Pagination: bottom, 10/25/50 per page selector
Empty state: centered icon + message + action button
```

---

*Design system aligned with PRD v1.0 and Architecture v1.0.*
*All tokens, components, and patterns are implementation-ready for Angular 21 + SCSS.*
