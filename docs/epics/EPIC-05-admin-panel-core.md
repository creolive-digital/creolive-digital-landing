# EPIC-05 — Admin Panel Core (CMS)

**Status:** Ready for Development
**Priority:** P0 — Must Have
**Effort:** XL (Extra Large)
**Phase:** 1
**Depends On:** EPIC-01, EPIC-02, EPIC-04

---

## Goal

Build the complete Basic CMS admin panel that gives CREOLIVE DIGITAL full control over every dynamic element of the public landing page — navigation, services, portfolio, testimonials, social media links, and site settings — all from a secure, user-friendly web interface.

---

## Why This Matters

The entire website is dynamic by design. Without the admin panel, content cannot be changed after launch. Every service update, portfolio addition, or setting change would require a developer. The admin panel is what makes the website a living product rather than a static page.

---

## User Stories

### US-05-01 — Admin Shell Layout
**As an** admin user,
**I want** a clean, consistent admin panel layout,
**So that** I can navigate between all management modules quickly and efficiently.

**Acceptance Criteria:**
- [ ] `AdminLayoutComponent` created with sidebar + top bar + content area
- [ ] Sidebar: 240px wide, always-dark background (`#001429`), CREOLIVE DIGITAL logo top
- [ ] Sidebar nav items: Dashboard, Navigation, Services, Portfolio, Testimonials, Social Media, Site Settings
- [ ] Active sidebar item: primary blue background + white text
- [ ] Sidebar collapses to icon-only (64px) on tablet, hides on mobile (drawer)
- [ ] Top bar: 64px height, page title (dynamic per route), breadcrumb, user avatar + logout dropdown
- [ ] Content area: scrollable, padded (--space-8), `--bg-base` background (theme-aware)
- [ ] Mobile: hamburger icon in top bar opens sidebar as drawer overlay
- [ ] Admin panel theme: respects user's light/dark mode toggle (sidebar stays dark regardless)

---

### US-05-02 — Dashboard Overview
**As an** admin user,
**I want** a dashboard showing key stats at a glance,
**So that** I can quickly see the state of the site without navigating each module.

**Acceptance Criteria:**
- [ ] Stats cards row: Total Services, Total Portfolio Items, Total Blog Posts, Unread Leads
- [ ] Each stat card: icon, number, label, colored accent
- [ ] Unread Leads card: red badge if unread count > 0
- [ ] Recent Contact Submissions table: latest 5 leads (name, email, service, date, read status)
- [ ] "View All Leads" link from the table
- [ ] Quick action buttons: "Add Service", "Add Portfolio Item", "Write Blog Post"
- [ ] Data fetched from: `GET /api/v1/admin/dashboard` (dedicated summary endpoint)

---

### US-05-03 — Navigation Manager
**As an** admin user,
**I want** to add, edit, reorder, and show/hide navigation menu items,
**So that** the website header always shows exactly the links I want visitors to see.

**Acceptance Criteria:**
- [ ] List view: all nav items in a sortable drag-and-drop list (showing label, href, visible status, actions)
- [ ] Drag-and-drop reorder: updates `SortOrder` — `PUT /api/v1/admin/navigation/reorder` on drop
- [ ] Add button opens slide-over panel with form: Label (text), Href (text, e.g. #services), IsVisible (toggle)
- [ ] Edit button opens same panel pre-filled
- [ ] Delete button: confirmation dialog → `DELETE /api/v1/admin/navigation/{id}`
- [ ] Visibility toggle inline (without opening edit panel): `PATCH /api/v1/admin/navigation/{id}/visibility`
- [ ] Changes reflect on public site immediately (no cache delay)
- [ ] Validation: Label required, Href required (must start with # or /)
- [ ] Max 10 nav items enforced (validation error if exceeded)

**API Endpoints:**
- `GET /api/v1/admin/navigation` — all items (including hidden)
- `POST /api/v1/admin/navigation` — create
- `PUT /api/v1/admin/navigation/{id}` — update
- `DELETE /api/v1/admin/navigation/{id}` — delete
- `PUT /api/v1/admin/navigation/reorder` — bulk reorder `[{id, sortOrder}]`
- `PATCH /api/v1/admin/navigation/{id}/visibility` — toggle

---

### US-05-04 — Services Manager
**As an** admin user,
**I want** to create, edit, and manage services displayed on the landing page,
**So that** the services section always reflects our current offerings.

**Acceptance Criteria:**
- [ ] List view: table with columns — icon, title, active status, sort order, actions (edit/delete)
- [ ] Add / Edit panel: Title, Description (textarea), Icon Class (text with icon preview), Image (file upload — from EPIC-07 file module), SortOrder (number), IsActive (toggle)
- [ ] Icon preview: renders selected Lucide icon class name live in panel
- [ ] Image upload: drag-and-drop or file picker, preview thumbnail after upload
- [ ] Delete: confirmation dialog, removes item
- [ ] Drag-and-drop reorder in list view
- [ ] Toggle active/inactive inline
- [ ] Character limits: Title ≤ 80 chars, Description ≤ 500 chars
- [ ] All changes immediately visible on public site

**API Endpoints:**
- `GET /api/v1/admin/services` — all (inc. inactive)
- `POST /api/v1/admin/services` — create
- `PUT /api/v1/admin/services/{id}` — update
- `DELETE /api/v1/admin/services/{id}` — delete
- `PUT /api/v1/admin/services/reorder` — bulk reorder

---

### US-05-05 — Portfolio Manager
**As an** admin user,
**I want** to add and manage portfolio items with multiple images and categories,
**So that** the portfolio showcase always reflects our best and latest work.

**Acceptance Criteria:**
- [ ] List view: grid of portfolio thumbnails with title, category, active status, edit/delete overlay on hover
- [ ] Category management sub-section: list of categories with add/edit/delete (name, slug auto-generated)
- [ ] Add / Edit portfolio item form:
  - Title (text)
  - Category (dropdown from categories)
  - Description (rich text — basic: bold, italic, bullet list)
  - Thumbnail image (upload, required)
  - Additional images gallery (multi-upload, up to 10 images, reorderable)
  - Project URL (optional, opens in new tab)
  - SortOrder (number)
  - IsActive (toggle)
- [ ] Thumbnail upload: instant preview after selection
- [ ] Gallery images: drag-and-drop reorder, individual delete
- [ ] Delete portfolio item: confirmation dialog, also deletes associated images from filesystem
- [ ] Filter by category in list view
- [ ] Character limits: Title ≤ 100 chars, Description ≤ 2000 chars

**API Endpoints:**
- `GET /api/v1/admin/portfolio` — all items
- `POST /api/v1/admin/portfolio` — create (multipart/form-data)
- `PUT /api/v1/admin/portfolio/{id}` — update
- `DELETE /api/v1/admin/portfolio/{id}` — delete
- `POST /api/v1/admin/portfolio/{id}/images` — add images
- `DELETE /api/v1/admin/portfolio/{id}/images/{imageId}` — remove image
- `PUT /api/v1/admin/portfolio/{id}/images/reorder` — reorder gallery
- `GET/POST/PUT/DELETE /api/v1/admin/portfolio/categories` — category CRUD

---

### US-05-06 — Testimonials Manager
**As an** admin user,
**I want** to add and manage client testimonials,
**So that** the testimonials section builds credibility with genuine social proof.

**Acceptance Criteria:**
- [ ] List view: table — client name, company, rating, active status, actions
- [ ] Add / Edit form: Client Name, Company, Message (textarea), Rating (1–5 star picker), Client Image (upload, optional), SortOrder, IsActive
- [ ] Star rating picker: interactive 5-star component in the form
- [ ] Client image: circular preview after upload
- [ ] Delete: confirmation dialog
- [ ] Drag-and-drop reorder
- [ ] Toggle active inline
- [ ] Character limits: Message ≤ 600 chars

**API Endpoints:**
- `GET/POST/PUT/DELETE /api/v1/admin/testimonials`
- `PUT /api/v1/admin/testimonials/reorder`

---

### US-05-07 — Social Media Manager
**As an** admin user,
**I want** to update the social media platform links shown in the footer and contact section,
**So that** our social profiles are always up to date without touching code.

**Acceptance Criteria:**
- [ ] List of 5 platforms: Facebook, YouTube, LinkedIn, TikTok, X (pre-seeded, not deletable)
- [ ] Each platform: Platform name (read-only), icon (auto), URL (editable text input), IsActive toggle
- [ ] Save button updates all at once (`PUT /api/v1/admin/social-media/bulk`)
- [ ] URL validation: must be valid URL format
- [ ] IsActive = false hides the icon from the public site footer
- [ ] Icon preview shown next to each platform name

**API Endpoints:**
- `GET /api/v1/admin/social-media`
- `PUT /api/v1/admin/social-media/bulk` — update all platforms at once

---

### US-05-08 — Site Settings Manager
**As an** admin user,
**I want** to update general site settings — logo, tagline, CTA text, contact info, and stats,
**So that** I can keep the site content fresh without developer involvement.

**Acceptance Criteria:**
- [ ] Settings form organized in tabs: General, Hero, Contact Info, Stats
- [ ] **General tab:** Site Title, Tagline, Favicon (upload), Logo Light (upload), Logo Dark (upload), CTA Button Text
- [ ] **Hero tab:** Hero Headline, Hero Sub-headline, Hero background style (gradient/image toggle), Background image upload (if image selected)
- [ ] **Contact Info tab:** Email, Phone, Address, Google Maps Embed URL
- [ ] **Stats tab:** Projects Count, Clients Count, Years Experience, Satisfaction Rate (%)
- [ ] Logo uploads: image preview shown immediately after upload
- [ ] Save button per tab (not global — reduces accidental overwrites)
- [ ] Success toast on save: "Settings updated successfully"
- [ ] Changes on Hero, General reflect immediately on public site

**API Endpoints:**
- `GET /api/v1/admin/settings` — fetch all settings
- `PUT /api/v1/admin/settings` — update all (single JSON body)

---

### US-05-09 — File Upload Module
**As an** admin user,
**I want** to upload images through all admin forms reliably and securely,
**So that** I can attach visuals to services, portfolio items, testimonials, and settings.

**Acceptance Criteria:**
- [ ] `FileUploadComponent` reusable — accepts `accept` (image types), `maxSizeMb`, `multiple`, `preview`
- [ ] Drag-and-drop zone + "Browse files" button
- [ ] File type client-side validation: only jpg, png, webp, gif accepted
- [ ] File size client-side validation: max 5MB per file
- [ ] Upload progress bar shown during upload
- [ ] `POST /api/v1/admin/upload` (multipart/form-data) called
- [ ] Server-side validation: MIME type check, extension whitelist, max 5MB, GUID filename rename
- [ ] Server returns `{ originalUrl, thumbnailUrl }` — stored in database
- [ ] On upload error: clear error message shown in upload zone
- [ ] Uploaded image preview shown immediately in form
- [ ] Delete button on preview clears the uploaded file

**API Endpoints:**
- `POST /api/v1/admin/upload` — single or multi-file upload

---

## Admin Data Table — Standard Pattern

All list views must follow this consistent data table pattern:

| Feature | Specification |
|---------|--------------|
| Row height | 52px |
| Sortable columns | Click header to sort asc/desc |
| Search/filter | Text search input above table |
| Pagination | 10 / 25 / 50 per page selector |
| Loading state | Skeleton rows (3–5) |
| Empty state | Centered icon + message + primary action button |
| Row hover | Background: `--bg-overlay` |
| Actions | Edit (blue) + Delete (red) icons, visible on row hover |
| Bulk delete | Checkbox column + bulk delete button (with confirmation) |
| Responsive | Horizontal scroll on mobile if needed |

---

## Dependencies

| Dependency | Type |
|------------|------|
| EPIC-01 complete | Prerequisite |
| EPIC-02 complete (form components, toasts) | Prerequisite |
| EPIC-04 complete (JWT auth) | Prerequisite |
| `@ng-dnd/core` or `@angular/cdk/drag-drop` | Package (drag-and-drop) |
| `ngx-quill` or similar for rich text | Package |

---

## Definition of Done

- [ ] All 7 admin modules (Nav, Services, Portfolio, Testimonials, Social Media, Settings, File Upload) fully functional
- [ ] Dashboard shows live stats
- [ ] All CRUD operations work and reflect on public site immediately
- [ ] Drag-and-drop reorder works and persists
- [ ] File uploads work (image appears in preview, stored in filesystem, URL saved in DB)
- [ ] All forms validate correctly (client + server)
- [ ] Error states handled gracefully (API down, validation failures)
- [ ] Admin panel is fully usable on tablet (iPad)
- [ ] No public-facing endpoint returns admin-only data
- [ ] JWT auth enforced on every admin endpoint (verified with Postman — 401 without token)
- [ ] Code reviewed and merged to `develop`
