# CREOLIVE DIGITAL — Epic Index

**Project:** Company Landing Website + Admin Panel (CMS)
**Phase:** 1 of 2
**Total Epics:** 9

---

## Epic Overview

```mermaid
gantt
    title Phase 1 — Delivery Roadmap
    dateFormat  YYYY-MM-DD
    section Foundation
    EPIC-01 Project Foundation       :e1, 2026-03-26, 5d
    EPIC-02 Design System            :e2, after e1, 7d
    section Core Features
    EPIC-04 Auth & Security          :e4, after e1, 4d
    EPIC-03 Public Landing Page      :e3, after e2, 14d
    EPIC-05 Admin Panel Core         :e5, after e4, 14d
    section Modules
    EPIC-06 Blog Module              :e6, after e5, 7d
    EPIC-07 Contact & Leads          :e7, after e5, 5d
    section Launch Prep
    EPIC-08 SEO & Performance        :e8, after e3, 5d
    EPIC-09 Deployment               :e9, after e8, 5d
```

---

## Epic Summary Table

| Epic | Title | Priority | Effort | Depends On | Status |
|------|-------|----------|--------|------------|--------|
| [EPIC-01](./EPIC-01-project-foundation.md) | Project Foundation & Setup | P0 | M | — | Ready |
| [EPIC-02](./EPIC-02-design-system-implementation.md) | Design System & Theming | P0 | M | EPIC-01 | Ready |
| [EPIC-03](./EPIC-03-public-landing-page.md) | Public Landing Page | P0 | L | EPIC-01, 02 | Ready |
| [EPIC-04](./EPIC-04-authentication-security.md) | Authentication & Security | P0 | S | EPIC-01 | Ready |
| [EPIC-05](./EPIC-05-admin-panel-core.md) | Admin Panel Core (CMS) | P0 | XL | EPIC-01, 02, 04 | Ready |
| [EPIC-06](./EPIC-06-blog-module.md) | Blog Module | P1 | M | EPIC-01–05 | Ready |
| [EPIC-07](./EPIC-07-contact-lead-management.md) | Contact & Lead Management | P0 | S | EPIC-01–05 | Ready |
| [EPIC-08](./EPIC-08-seo-performance.md) | SEO & Performance | P1 | S | EPIC-03, 06 | Ready |
| [EPIC-09](./EPIC-09-deployment-infrastructure.md) | Deployment & Infrastructure | P0 | M | All | Ready |

**Effort:** S = Small (≤1 week) · M = Medium (1–2 weeks) · L = Large (2–3 weeks) · XL = Extra Large (3+ weeks)

---

## Dependency Map

```mermaid
graph LR
    E1[EPIC-01<br/>Foundation] --> E2[EPIC-02<br/>Design System]
    E1 --> E4[EPIC-04<br/>Auth]
    E2 --> E3[EPIC-03<br/>Landing Page]
    E2 --> E5[EPIC-05<br/>Admin Panel]
    E4 --> E5
    E5 --> E6[EPIC-06<br/>Blog]
    E5 --> E7[EPIC-07<br/>Leads]
    E3 --> E8[EPIC-08<br/>SEO]
    E6 --> E8
    E8 --> E9[EPIC-09<br/>Deployment]

    style E1 fill:#0052A5,color:#fff
    style E9 fill:#ED1C24,color:#fff
    style E3 fill:#8DC63F,color:#333
```

---

## User Story Count

| Epic | Stories | Key Deliverable |
|------|---------|-----------------|
| EPIC-01 | 7 | Working local dev environment |
| EPIC-02 | 9 | Component library + dark/light theme |
| EPIC-03 | 12 | Live public landing page |
| EPIC-04 | 6 | Secure admin login + JWT |
| EPIC-05 | 9 | Full CMS admin panel |
| EPIC-06 | 5 | Blog system (public + admin) |
| EPIC-07 | 5 | Lead capture + email notification |
| EPIC-08 | 7 | Lighthouse ≥ 90, SEO ready |
| EPIC-09 | 8 | Site live on Contabo VPS |
| **Total** | **68** | |

---

## Phase 2 Backlog (Not In Scope)

- AI Chatbot / Virtual Assistant
- AI Project Cost Estimator
- Smart Lead Qualification & Scoring
- Analytics Dashboard (admin)
- Multilingual Support
- Newsletter Subscription
- Advanced Blog (video embeds)
- Lead Management export & filtering enhancements

---

*All epics derived from PRD v1.0, Architecture v1.0, and Design System v1.0.*
