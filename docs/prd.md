# Product Requirements Document (PRD)
## CREOLIVE DIGITAL — Company Landing Website

**Version:** 1.0
**Date:** 2026-03-25
**Status:** Draft
**Prepared by:** Business Analyst

---

## 1. Project Overview

**Company:** CREOLIVE DIGITAL
**Tagline:** *Where Imagination Becomes Real*
**Project Type:** Company Landing Website with Admin Panel (CMS-driven)
**Phase:** 1 of 2

CREOLIVE DIGITAL is an AI-powered web application design and development company that also delivers UI/UX design for web and mobile platforms. The goal of this project is to build a professional, high-performance landing website that attracts leads, showcases the company's work, and reflects the brand's modern and vibrant identity.

---

## 2. Objectives

| # | Objective |
|---|-----------|
| 1 | Generate qualified leads through a compelling CTA and contact form |
| 2 | Showcase portfolio and past work to build credibility |
| 3 | Build brand awareness for CREOLIVE DIGITAL |
| 4 | Drive visitors to book a discovery call / consultation |
| 5 | Provide a fully dynamic, admin-managed content experience |

---

## 3. Target Audience

| Segment | Description |
|---------|-------------|
| Startups | Early-stage companies building their first digital product |
| SMEs | Small-to-medium businesses wanting to digitize operations |
| Enterprises | Larger organizations needing AI-integrated solutions |
| Solopreneurs | Individual entrepreneurs with a product idea |

---

## 4. Services Offered (Phase 1)

1. **AI-Powered Web Application Design & Development**
   End-to-end design and development of intelligent web applications powered by AI.

2. **UI/UX Design for Web & Mobile**
   User-centered design for web platforms and mobile applications (iOS & Android).

> **Note:** Services are dynamic and extensible via the admin panel for future additions.

---

## 5. Scope

### 5.1 In Scope — Phase 1

- Public-facing landing website (responsive: web & mobile)
- Dark mode / Light mode toggle
- Dynamic content management via Admin Panel
- Blog section
- Lead capture contact form
- Social media footer links
- SEO-ready structure

### 5.2 Out of Scope — Phase 1 (Deferred to Phase 2)

- AI-powered chatbot / virtual assistant
- AI project cost estimator
- Smart lead qualification / scoring
- Personalized content by visitor type
- Multilingual support

---

## 6. Site Structure & Pages

All navigation menu items are **dynamic** and manageable from the admin panel.

### 6.1 Public Landing Page Sections

| # | Section | Description |
|---|---------|-------------|
| 1 | **Hero** | Full-width banner with headline, tagline, and primary CTA button |
| 2 | **About Us** | Company story, mission, and vision |
| 3 | **Services** | Dynamic cards for each service offered |
| 4 | **Portfolio / Work Showcase** | Dynamic project gallery with category filters |
| 5 | **Why Choose Us** | Key value propositions and differentiators |
| 6 | **Testimonials** | Client reviews and feedback (dynamic) |
| 7 | **Blog / Articles** | Latest posts for SEO and thought leadership |
| 8 | **Contact / Book a Call** | Lead capture form + map/location (optional) |
| 9 | **Footer** | Logo, nav links, social icons, copyright |

### 6.2 Admin Panel (Basic — Phase 1)

| Module | Capabilities |
|--------|-------------|
| Navigation | Add, edit, reorder, show/hide menu items |
| Services | Add, edit, delete service entries (title, description, icon, image) |
| Portfolio | Add, edit, delete portfolio items (title, category, images, description, link) |
| Testimonials | Add, edit, delete client testimonials |
| Blog | Create, edit, publish/unpublish blog posts (title, content, image, date, tags) |
| Contact Info | Update email, phone, address, map link |
| Social Media | Manage social media platform links |
| General Settings | Update site logo, tagline, CTA text, favicon |

---

## 7. Functional Requirements

### 7.1 Landing Page

| ID | Requirement |
|----|-------------|
| FR-01 | The site must be fully responsive across desktop, tablet, and mobile |
| FR-02 | Dark mode / Light mode toggle must persist via user preference (localStorage) |
| FR-03 | Hero section must display headline, tagline, and a "Let's Build Together" CTA button |
| FR-04 | Services section must render dynamically from the database |
| FR-05 | Portfolio section must support category filtering and be fully dynamic |
| FR-06 | Testimonials section must display dynamically managed client reviews |
| FR-07 | Blog section must display the latest published posts with title, thumbnail, date, and excerpt |
| FR-08 | Contact form must capture: Name, Email, Phone, Service Interested In, Budget Range, Project Description, Preferred Contact Method |
| FR-09 | Contact form submissions must be stored in the database and accessible via the admin panel |
| FR-10 | Footer must display social media icons with links to: Facebook, YouTube, LinkedIn, TikTok, X (Twitter) |
| FR-11 | Navigation menu items must be rendered dynamically from the database |
| FR-12 | All sections must have smooth scroll navigation |

### 7.2 Admin Panel

| ID | Requirement |
|----|-------------|
| FR-13 | Admin panel must be secured with authentication (username + password) |
| FR-14 | Admin must be able to add, edit, delete, and reorder navigation menu items |
| FR-15 | Admin must be able to manage all portfolio entries including images, categories, and descriptions |
| FR-16 | Admin must be able to manage all service entries |
| FR-17 | Admin must be able to manage blog posts with publish/unpublish capability |
| FR-18 | Admin must be able to view all contact form submissions |
| FR-19 | Admin must be able to update social media links |
| FR-20 | Admin must be able to update general site settings (logo, tagline, CTA label) |

---

## 8. Non-Functional Requirements

| ID | Requirement |
|----|-------------|
| NFR-01 | Page load time must be under 3 seconds on a standard broadband connection |
| NFR-02 | Website must score 90+ on Google Lighthouse (Performance, Accessibility, SEO) |
| NFR-03 | All pages must be SEO-friendly with meta tags, OG tags, and semantic HTML |
| NFR-04 | The system must support future scalability without major architectural changes |
| NFR-05 | Admin panel must be accessible only via authenticated sessions (JWT-based) |
| NFR-06 | All form data must be validated on both client and server side |
| NFR-07 | The website must support both HTTP and HTTPS (SSL required on Contabo) |

---

## 9. Design Requirements

| Attribute | Specification |
|-----------|--------------|
| Style | Modern & Vibrant |
| Theme | Dark Mode + Light Mode (user toggle) |
| Primary Color | Blue — `#0052A5` |
| Accent Color 1 | Lime Green — `#8DC63F` |
| Accent Color 2 | Red — `#ED1C24` |
| Neutral | White — `#FFFFFF` |
| Logo Assets | `full.png` (horizontal), `full-l.png` (light bg), `mini.png` (icon only) |
| Typography | Modern sans-serif (to be finalized in UI design phase) |
| Imagery | Placeholder images in Phase 1; replaced with real assets post-production |

---

## 10. Technology Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Angular 21 |
| Backend | ASP.NET Core Web API |
| Database | Microsoft SQL Server (MS SQL) |
| Authentication | JWT (JSON Web Tokens) |
| Hosting | Contabo VPS (existing server) |
| File Storage | Server-side storage (Contabo) |

---

## 11. Contact Form — Field Specifications

| Field | Type | Required |
|-------|------|----------|
| Full Name | Text | Yes |
| Email Address | Email | Yes |
| Phone Number | Tel | Yes |
| Service Interested In | Dropdown (dynamic from services) | Yes |
| Budget Range | Dropdown (e.g., < $1K, $1K–$5K, $5K–$10K, $10K+) | Yes |
| Project Description / Message | Textarea | Yes |
| Preferred Contact Method | Radio (Email / Phone / WhatsApp) | Yes |

---

## 12. Social Media Links

| Platform | Admin Manageable |
|----------|-----------------|
| Facebook | Yes |
| YouTube | Yes |
| LinkedIn | Yes |
| TikTok | Yes |
| X (Twitter) | Yes |

---

## 13. Primary CTA

> **"Let's Build Together"**

Used across: Hero section, Services section, Why Choose Us section, and sticky/floating CTA on mobile.

---

## 14. Assumptions

- Brand assets (logo files) are finalized and available in `/data/`
- Contabo server is already provisioned and accessible
- Admin panel is an internal tool (not publicly listed)
- No e-commerce or payment integration is required in Phase 1
- Blog will support basic text, images, and tags (no video embeds in Phase 1)

---

## 15. Risks & Mitigations

| Risk | Mitigation |
|------|-----------|
| Scope creep during development | Strictly follow Phase 1 scope; defer new features to Phase 2 |
| Performance on image-heavy portfolio | Implement lazy loading and image optimization |
| Security of admin panel | JWT auth + input validation + HTTPS enforcement |
| Content not ready at launch | All sections use dynamic placeholders until real content is added via admin |

---

## 16. Milestones (Phase 1)

| # | Milestone | Deliverable |
|---|-----------|-------------|
| 1 | Requirements Finalized | This PRD (approved) |
| 2 | UI/UX Design | Wireframes + High-fidelity mockups (web & mobile) |
| 3 | Frontend Development | Angular 21 responsive landing page |
| 4 | Backend Development | ASP.NET Core API + MS SQL database |
| 5 | Admin Panel | Basic CMS admin panel |
| 6 | Integration & Testing | Full end-to-end testing |
| 7 | Deployment | Live on Contabo server |

---

## 17. Future Enhancements (Phase 2)

- AI Chatbot / Virtual Assistant on the landing page
- AI-powered project cost estimator
- Smart lead qualification and scoring
- Personalized visitor experience
- Multilingual support
- Advanced blog features (video embeds, newsletter subscription)
- Analytics dashboard in admin panel
- Lead management (view, filter, export inquiries)

---

*Document prepared for CREOLIVE DIGITAL — Phase 1 Landing Website Project.*
*All requirements subject to review and sign-off before development begins.*
