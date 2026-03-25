# EPIC-07 — Contact & Lead Management

**Status:** Ready for Development
**Priority:** P0 — Must Have
**Effort:** S (Small)
**Phase:** 1
**Depends On:** EPIC-01, EPIC-02, EPIC-04, EPIC-05

---

## Goal

Ensure every contact form submission from the public landing page is captured, stored, and surfaced to the admin in a clear lead management view — with email notifications so no enquiry is ever missed.

---

## Why This Matters

Lead capture is the primary business objective of the entire website. A contact form that submits to a black hole, or an admin who doesn't know a new lead arrived, directly costs the business revenue. This epic closes the loop between visitor interest and business response.

---

## User Stories

### US-07-01 — Contact Form Submission (Public)
**As a** potential client,
**I want** to submit my project enquiry through the contact form,
**So that** CREOLIVE DIGITAL can reach out to discuss my project.

**Acceptance Criteria:**
- [ ] Contact form (built in EPIC-03, US-03-09) submits to `POST /api/v1/contact`
- [ ] Request payload: `{ fullName, email, phone, serviceId, budgetRange, message, preferredContact }`
- [ ] Server-side validation via FluentValidation:
  - fullName: required, 2–100 chars
  - email: required, valid format
  - phone: required, 10–20 chars
  - serviceId: required, must exist in Services table
  - budgetRange: required, one of allowed enum values
  - message: required, 10–2000 chars
  - preferredContact: required, one of (Email, Phone, WhatsApp)
- [ ] On success (201): response `{ message: "Thank you! We'll be in touch within 24 hours." }`
- [ ] On validation error (422): response with field-level error messages — Angular form shows inline errors
- [ ] On rate limit exceeded (429): `{ message: "Too many submissions. Please wait 10 minutes." }`
- [ ] Rate limiting: max 3 submissions per IP per 10 minutes
- [ ] Honeypot field: hidden `<input name="website">` — if filled, return 200 (silently discard, don't store)
- [ ] Submission stored in `ContactSubmissions` table with `IsRead = false`, `SubmittedAt = now`

---

### US-07-02 — Admin Email Notification
**As an** admin user,
**I want** to receive an email immediately when a new lead submits the contact form,
**So that** I can respond quickly and not miss any enquiry.

**Acceptance Criteria:**
- [ ] On successful contact submission: email sent to admin address from `SiteSettings.ContactEmail`
- [ ] Email subject: `New Lead: {fullName} — {serviceInterested}`
- [ ] Email body (HTML template):
  - CREOLIVE DIGITAL logo header
  - "You have a new project enquiry" heading
  - All form fields presented in a clean table
  - "View in Admin Panel" CTA button — links to `/admin/leads/{id}`
  - Footer: sent by CREOLIVE DIGITAL website
- [ ] Email sent asynchronously (does not delay API response to visitor)
- [ ] If email send fails: log error server-side, but do NOT fail the contact submission (lead still saved)
- [ ] SMTP credentials from environment variables (never hardcoded)
- [ ] `MailKit` NuGet package used for SMTP sending

---

### US-07-03 — Leads List (Admin)
**As an** admin user,
**I want** to view all contact form submissions in a sortable, filterable list,
**So that** I can manage and respond to every enquiry systematically.

**Acceptance Criteria:**
- [ ] Admin route: `/admin/leads`
- [ ] Table columns: Name, Email, Phone, Service Interested, Budget, Submitted Date, Status (Read/Unread), Actions
- [ ] Unread rows: bold text + blue-left border accent
- [ ] Read rows: normal weight, muted
- [ ] Unread count badge in sidebar nav item ("Leads [3]")
- [ ] Filter by status: All / Unread / Read
- [ ] Filter by service: dropdown of all services
- [ ] Sort by: Submitted Date (default desc), Name, Budget
- [ ] Search: by name or email (client-side on loaded data)
- [ ] Pagination: 10 per page
- [ ] Click row or "View" button → opens lead detail panel (slide-over)
- [ ] Mark as Read inline action (eye icon button)
- [ ] Delete lead: confirmation dialog → `DELETE /api/v1/admin/leads/{id}`
- [ ] Bulk actions: select multiple → mark as read / delete (with confirmation)
- [ ] "Export CSV" button: downloads all filtered leads as `.csv` file

---

### US-07-04 — Lead Detail View (Admin)
**As an** admin user,
**I want** to view the full details of a contact submission,
**So that** I have all information needed to respond to the enquiry.

**Acceptance Criteria:**
- [ ] Slide-over panel (right side, 480px width) opens when clicking a lead
- [ ] Displays all submitted fields clearly: Name, Email, Phone, Service, Budget, Message, Preferred Contact, Submitted At
- [ ] "Mark as Read" button (if unread) — calls `PATCH /api/v1/admin/leads/{id}/read`
- [ ] Opening the lead automatically marks it as read
- [ ] Quick action links: `mailto:{email}` button, `tel:{phone}` button
- [ ] "Delete Lead" button at bottom (red, with confirmation)
- [ ] Close button (Escape key also closes)

---

### US-07-05 — Backend Lead Endpoints
**As a** backend developer,
**I want** all contact and lead API endpoints implemented,
**So that** both the public submission and admin management flows work correctly.

**Acceptance Criteria:**
- [ ] `POST /api/v1/contact` — public; validates, saves, sends email notification, returns 201
- [ ] `GET /api/v1/admin/leads` — admin; supports `?status`, `?serviceId`, `?page`, `?pageSize`, `?sortBy`
- [ ] `GET /api/v1/admin/leads/{id}` — admin; returns single lead detail
- [ ] `PATCH /api/v1/admin/leads/{id}/read` — admin; sets `IsRead = true`
- [ ] `DELETE /api/v1/admin/leads/{id}` — admin; deletes lead
- [ ] `GET /api/v1/admin/leads/export` — admin; returns CSV stream with all leads (or filtered subset)
- [ ] `GET /api/v1/admin/dashboard/unread-count` — admin; returns `{ unreadCount: N }` for sidebar badge
- [ ] Rate limiter applied specifically to `POST /api/v1/contact` (3/10min per IP, separate policy)
- [ ] Honeypot check in handler: if `Website` field populated, return 200 without saving

---

## Email Template Spec

```
Subject: New Lead: {fullName} — {serviceInterested}

─────────────────────────────────────────
[CREOLIVE DIGITAL Logo]
─────────────────────────────────────────
You have a new project enquiry

Name:               {fullName}
Email:              {email}
Phone:              {phone}
Service Interested: {serviceInterested}
Budget Range:       {budgetRange}
Preferred Contact:  {preferredContact}
Submitted At:       {submittedAt}

Message:
{message}

─────────────────────────────────────────
[View in Admin Panel →]  (button, primary blue)
─────────────────────────────────────────
Sent automatically by CREOLIVE DIGITAL website
```

---

## Budget Range Enum Values

| Value (stored) | Display Label |
|----------------|--------------|
| `under-1k` | Under $1,000 |
| `1k-5k` | $1,000 – $5,000 |
| `5k-10k` | $5,000 – $10,000 |
| `10k-25k` | $10,000 – $25,000 |
| `25k-plus` | $25,000+ |
| `discuss` | Prefer to discuss |

---

## Dependencies

| Dependency | Type |
|------------|------|
| EPIC-01, 02, 03, 04, 05 complete | Prerequisite |
| SMTP server configured on Contabo | Infrastructure |
| `MailKit` NuGet package | Package |
| `CsvHelper` NuGet package (for CSV export) | Package |

---

## Definition of Done

- [ ] Contact form submits successfully and returns correct success message
- [ ] Submission appears in admin leads list immediately
- [ ] Admin receives email notification within 30 seconds of submission
- [ ] Unread badge count updates in sidebar
- [ ] Mark as read works (row style changes, badge count decrements)
- [ ] CSV export downloads a valid file with all lead data
- [ ] Rate limiting blocks >3 submissions from same IP in 10 minutes
- [ ] Honeypot: submission with honeypot field filled returns 200 but is not stored
- [ ] Lead deletion works with confirmation
- [ ] Email template renders correctly in Gmail, Outlook, Apple Mail
- [ ] Code reviewed and merged to `develop`
