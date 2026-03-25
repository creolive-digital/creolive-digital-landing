# EPIC-06 — Blog Module

**Status:** Ready for Development
**Priority:** P1 — Should Have
**Effort:** M (Medium)
**Phase:** 1
**Depends On:** EPIC-01, EPIC-02, EPIC-04, EPIC-05

---

## Goal

Build a fully functional blog module — both the public-facing blog section and the admin blog management interface — enabling CREOLIVE DIGITAL to publish thought leadership content that drives SEO and builds trust with potential clients.

---

## Why This Matters

A blog is not just content — it is an SEO engine. Every published article increases organic search visibility, positions CREOLIVE DIGITAL as an authority in AI and digital development, and keeps visitors on the site longer. For a company selling innovation, the blog must demonstrate that innovation in its writing.

---

## User Stories

### US-06-01 — Blog Landing Page (Public)
**As a** website visitor,
**I want** to browse all published blog posts on a dedicated blog page,
**So that** I can find articles relevant to my interests and learn from CREOLIVE DIGITAL's expertise.

**Acceptance Criteria:**
- [ ] Public route: `/blog`
- [ ] Page title: "Insights & Articles" (or from SiteSettings)
- [ ] Hero banner: simple — blog page title + subtitle, dark gradient background
- [ ] Tag filter bar: horizontal scrollable list of all tags — "All" (default) + each unique tag
- [ ] Active tag filter: primary bg + white text
- [ ] Grid layout:
  - Desktop: 3-column card grid
  - Tablet: 2-column
  - Mobile: 1-column
- [ ] `BlogCardComponent` (EPIC-02) used for each post
- [ ] Only `IsPublished = true` posts shown, ordered by `PublishedAt` descending
- [ ] Pagination: "Load More" button (loads 6 more via `page` + `pageSize` query params)
- [ ] Skeleton loading: 6 placeholder cards on initial load
- [ ] Empty state: "No articles yet. Check back soon!" with blog icon
- [ ] Page meta tags: `<title>Blog | CREOLIVE DIGITAL</title>`, `<meta name="description">`

---

### US-06-02 — Blog Post Detail Page (Public)
**As a** website visitor,
**I want** to read a full blog article on its own page,
**So that** I can consume the content in a readable, distraction-free format.

**Acceptance Criteria:**
- [ ] Route: `/blog/:slug`
- [ ] `GET /api/v1/blog/:slug` — fetches single published post by slug
- [ ] 404 page shown if slug not found or post is not published
- [ ] Layout:
  - Content column: centered, max-width 720px, comfortable reading margins
  - Right rail (desktop only): sticky "Table of Contents" + "Related Posts" widget
- [ ] Hero: full-width thumbnail image, post title overlay (gradient text protection)
- [ ] Meta bar: author avatar + name, published date, estimated read time (calculated from content word count), tag list
- [ ] Article body: renders HTML content from database (safely sanitized via Angular `DomSanitizer`)
- [ ] Typography: optimized for reading — body text-lg (18px), line-height 1.8, max-width 68ch
- [ ] Code blocks: monospace font, syntax-highlighted background
- [ ] Images in content: responsive (max-width 100%), rounded corners
- [ ] Social share bar: share buttons for LinkedIn, X (Twitter), copy link — anchored below title
- [ ] "Related Posts" section at bottom: 3 posts from same tag
- [ ] Back to blog link: top-left breadcrumb
- [ ] SEO meta tags: `<title>{post.title} | CREOLIVE DIGITAL</title>`, Open Graph tags (og:title, og:image, og:description), `<link rel="canonical">`

---

### US-06-03 — Blog Admin — Post List
**As an** admin user,
**I want** to see all blog posts in a manageable list,
**So that** I can quickly find, edit, and manage the publication status of any post.

**Acceptance Criteria:**
- [ ] Route: `/admin/blog`
- [ ] Table columns: Thumbnail, Title, Tags, Status (Published/Draft), Published Date, Actions
- [ ] Status badge: green "Published" / yellow "Draft"
- [ ] Filter by status: All / Published / Draft dropdown
- [ ] Search by title (client-side filter on loaded data)
- [ ] "New Post" button → navigates to `/admin/blog/new`
- [ ] Edit icon → navigates to `/admin/blog/edit/:id`
- [ ] Delete: confirmation dialog → `DELETE /api/v1/admin/blog/{id}`
- [ ] Quick publish/unpublish toggle in the table row (PATCH endpoint)
- [ ] Pagination: 10 per page

---

### US-06-04 — Blog Admin — Create & Edit Post
**As an** admin user,
**I want** to write and publish blog posts using a rich text editor,
**So that** I can create high-quality, formatted content without knowing HTML.

**Acceptance Criteria:**
- [ ] Route: `/admin/blog/new` and `/admin/blog/edit/:id`
- [ ] Full-page editor layout (maximizes writing space)
- [ ] **Fields:**
  - Title (text input, required, ≤ 150 chars)
  - Slug (auto-generated from title, editable, unique validation)
  - Excerpt (textarea, ≤ 300 chars — used in cards and SEO meta description)
  - Thumbnail (image upload via FileUploadComponent)
  - Content (rich text editor — see below)
  - Tags (multi-select tag input — type to create new or select existing)
  - Published At (date-time picker — defaults to now)
  - IsPublished (toggle: Save as Draft / Publish)
- [ ] **Rich Text Editor requirements:**
  - Bold, Italic, Underline
  - H2, H3 headings
  - Ordered + unordered lists
  - Blockquote
  - Inline code + code block
  - Link insertion
  - Image insertion (upload via file upload module, inserts URL into content)
  - Word count display
- [ ] Auto-save draft every 60 seconds (saves to `localStorage` as backup, not to server)
- [ ] "Save Draft" button: saves without publishing (`IsPublished = false`)
- [ ] "Publish" button: saves and publishes (`IsPublished = true`, sets `PublishedAt` if not set)
- [ ] Slug uniqueness validated server-side on save (returns 422 if duplicate)
- [ ] Success: toast + redirect to `/admin/blog`
- [ ] "Preview" button: opens `/blog/:slug` in a new tab (even if draft — temp preview token)

---

### US-06-05 — Blog API Endpoints (Backend)
**As a** backend developer,
**I want** all blog API endpoints implemented with correct public/admin access controls,
**So that** the frontend can fetch and manage blog data securely.

**Acceptance Criteria:**
- [ ] `GET /api/v1/blog` — public; returns published posts only; supports `?page`, `?pageSize`, `?tag` query params
- [ ] `GET /api/v1/blog/:slug` — public; returns single published post; 404 if not found or draft
- [ ] `GET /api/v1/admin/blog` — admin; returns all posts (published + draft); supports `?status`, `?page`, `?pageSize`
- [ ] `GET /api/v1/admin/blog/:id` — admin; returns single post by ID (for edit form)
- [ ] `POST /api/v1/admin/blog` — admin; creates new post
- [ ] `PUT /api/v1/admin/blog/:id` — admin; updates post
- [ ] `DELETE /api/v1/admin/blog/:id` — admin; deletes post (also removes thumbnail from filesystem)
- [ ] `PATCH /api/v1/admin/blog/:id/publish` — admin; toggles `IsPublished`
- [ ] `GET /api/v1/blog/tags` — public; returns all unique tags with post count
- [ ] Slug uniqueness enforced at DB level (unique index on `BlogPosts.Slug`)
- [ ] Read time calculated server-side: `ceil(wordCount / 200)` minutes, stored in response
- [ ] Related posts: 3 posts sharing at least one tag, excluding current post

---

## SEO Considerations for Blog

| Element | Implementation |
|---------|---------------|
| URL structure | `/blog/post-title-slug` — clean, readable |
| Canonical URL | `<link rel="canonical" href="https://creolive.digital/blog/{slug}">` |
| Open Graph | og:title, og:description, og:image (thumbnail), og:type=article |
| Twitter Card | summary_large_image card type |
| Structured Data | `Article` JSON-LD schema on post detail page |
| Sitemap | `/sitemap.xml` includes all published blog URLs (EPIC-08) |

---

## Dependencies

| Dependency | Type |
|------------|------|
| EPIC-01, 02, 04, 05 complete | Prerequisite |
| Rich text editor package (e.g. `ngx-quill` or `@tiptap/angular`) | Package |
| `DomSanitizer` configured for trusted HTML | Angular Core |

---

## Definition of Done

- [ ] Blog landing page renders all published posts with filters
- [ ] Blog post detail page renders full content with correct typography
- [ ] SEO meta tags and OG tags present on every blog page
- [ ] Admin can create, edit, publish, unpublish, and delete posts
- [ ] Rich text editor produces clean HTML stored in DB
- [ ] Slug auto-generation and uniqueness validation work
- [ ] Related posts shown at bottom of article
- [ ] `/blog` route excluded from admin AuthGuard — publicly accessible
- [ ] Lighthouse SEO ≥ 95 on blog post page
- [ ] Code reviewed and merged to `develop`
